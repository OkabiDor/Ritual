package com.ritual.habits;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import androidx.core.app.NotificationCompat;
import androidx.core.app.NotificationManagerCompat;

import org.json.JSONObject;

import java.util.Calendar;
import java.util.List;

/**
 * Check-in notifications that arrive on time even when Ritual is closed. One alarm is set for
 * the next moment something is due (or midnight, to roll the widget over to the new day). When
 * it goes off, due check-ins are notified and the next alarm is set.
 */
final class CheckinScheduler {
    static final String CHANNEL = "checkins";

    private CheckinScheduler() {}

    /** After any change: drop notifications that were answered, refresh the widget, set the alarm. */
    static void refresh(Context c) {
        cancelAnswered(c);
        RitualWidget.updateAll(c);
        schedule(c);
    }

    static int flags() {
        return PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 23 ? PendingIntent.FLAG_IMMUTABLE : 0);
    }

    /** Opens the app; with a habit id, the app asks that check-in. */
    static PendingIntent openApp(Context c, String habitId) {
        Intent i = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (habitId != null) i.putExtra(MainActivity.EXTRA_ASK, habitId);
        int code = habitId == null ? 1 : ("open|" + habitId).hashCode();
        return PendingIntent.getActivity(c, code, i, flags());
    }

    static void schedule(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        long at = nextAlarm(c, System.currentTimeMillis());
        PendingIntent pi = PendingIntent.getBroadcast(c, 0, new Intent(c, AlarmReceiver.class), flags());
        if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi); // may be a few minutes late
        } else if (Build.VERSION.SDK_INT >= 23) {
            am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } else {
            am.setExact(AlarmManager.RTC_WAKEUP, at, pi);
        }
    }

    /** The next time a check-in becomes due (or its snooze ends), or just after midnight. */
    static long nextAlarm(Context c, long now) {
        Calendar midnight = Calendar.getInstance();
        midnight.setTimeInMillis(now);
        midnight.add(Calendar.DAY_OF_MONTH, 1);
        midnight.set(Calendar.HOUR_OF_DAY, 0);
        midnight.set(Calendar.MINUTE, 0);
        midnight.set(Calendar.SECOND, 5);
        midnight.set(Calendar.MILLISECOND, 0);
        long best = midnight.getTimeInMillis();

        List<JSONObject> entries = RitualStore.entries(c);
        for (JSONObject h : RitualStore.habits(c)) {
            if (!h.optBoolean("active", true)) continue;
            String id = h.optString("id");
            List<Integer> days = RitualStore.days(h);
            if (days.isEmpty() && RitualStore.hasEntry(h, entries, null)) continue; // one-time, answered
            for (int offset = 0; offset <= 7; offset++) {
                Calendar d = Calendar.getInstance();
                d.setTimeInMillis(now);
                d.add(Calendar.DAY_OF_MONTH, offset);
                if (!days.isEmpty() && !days.contains(RitualStore.weekday(d))) continue;
                long s = RitualStore.scheduledOn(h, d).getTimeInMillis();
                if (s < h.optLong("createdAt", 0)) continue;
                String key = RitualStore.dateKey(d);
                if (RitualStore.hasEntry(h, entries, key)) continue;
                long snoozed = RitualStore.snoozedUntil(c, id, key);
                long t = Math.max(s, snoozed);
                if (t <= now) {
                    // Due already: notify right away unless it was (with this snooze).
                    if (!RitualStore.notYetNotified(c, tag(id, key, snoozed))) continue;
                    t = now + 1000;
                }
                best = Math.min(best, t);
                break;
            }
        }
        return best;
    }

    static String tag(String habitId, String key, long snoozed) {
        return habitId + "|" + key + "|" + snoozed;
    }

    static int notificationId(String habitId) {
        return habitId.hashCode();
    }

    /** Posts a notification for each check-in that's due now and wasn't notified yet. */
    static void notifyDue(Context c) {
        ensureChannel(c);
        Calendar now = Calendar.getInstance();
        List<JSONObject> entries = RitualStore.entries(c);
        for (JSONObject h : RitualStore.habits(c)) {
            String key = RitualStore.dueOccurrence(h, now, entries);
            if (key == null) continue;
            String id = h.optString("id");
            long snoozed = RitualStore.snoozedUntil(c, id, key);
            if (snoozed > now.getTimeInMillis()) continue;
            if (!RitualStore.markNotified(c, tag(id, key, snoozed))) continue;
            post(c, h, key);
        }
    }

    private static void post(Context c, JSONObject h, String key) {
        String id = h.optString("id");
        String question = h.optString("question", "Check-in");
        String quote = RitualStore.quote(c, key);
        NotificationCompat.Builder n = new NotificationCompat.Builder(c, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_ritual)
            .setContentTitle(question)
            .setContentText(quote.isEmpty() ? "Tap to answer" : quote)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(quote.isEmpty() ? "Tap to answer" : quote))
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setColor(0xFF1C3D2C)
            .setAutoCancel(true)
            .setContentIntent(openApp(c, id));
        if ("yesno".equals(h.optString("answerType"))) {
            n.addAction(0, "Yes", ActionReceiver.answer(c, id, key, "Yes"));
            n.addAction(0, "No", ActionReceiver.answer(c, id, key, "No"));
        }
        n.addAction(0, "Remind me in " + RitualStore.SNOOZE_MINUTES + " min", ActionReceiver.snooze(c, id, key));
        try {
            NotificationManagerCompat.from(c).notify(notificationId(id), n.build());
        } catch (SecurityException ignored) {
            // Notifications not allowed (Android 13+ permission); the widget still shows it.
        }
    }

    /** Removes notifications for check-ins that are no longer due (answered, snoozed, paused). */
    static void cancelAnswered(Context c) {
        Calendar now = Calendar.getInstance();
        List<JSONObject> entries = RitualStore.entries(c);
        NotificationManagerCompat nm = NotificationManagerCompat.from(c);
        for (JSONObject h : RitualStore.habits(c)) {
            String id = h.optString("id");
            String key = RitualStore.dueOccurrence(h, now, entries);
            if (key == null || RitualStore.snoozedUntil(c, id, key) > now.getTimeInMillis()) nm.cancel(notificationId(id));
        }
    }

    static void cancel(Context c, String habitId) {
        NotificationManagerCompat.from(c).cancel(notificationId(habitId));
    }

    static void ensureChannel(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null || nm.getNotificationChannel(CHANNEL) != null) return;
        NotificationChannel ch = new NotificationChannel(CHANNEL, "Check-ins", NotificationManager.IMPORTANCE_HIGH);
        ch.setDescription("Your rituals' questions, at the times you chose");
        nm.createNotificationChannel(ch);
    }
}
