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
        Calendar today = Calendar.getInstance();
        today.setTimeInMillis(now);
        for (JSONObject h : RitualStore.habits(c)) {
            if (!h.optBoolean("active", true)) continue;
            String id = h.optString("id");
            List<Integer> days = RitualStore.days(h);
            String todayKey = RitualStore.dateKey(today);
            if (days.isEmpty() && RitualStore.hasEntryOtherDay(h, entries, todayKey)) continue; // one-time, done

            // Due now: notify right away, unless it was (with this snooze); snoozed: when that ends.
            String[] due = RitualStore.dueSlot(h, today, entries);
            if (due != null) {
                long snoozed = RitualStore.snoozedUntil(c, id, due[0]);
                if (snoozed > now) best = Math.min(best, snoozed);
                else if (RitualStore.notYetNotified(c, tag(h, due, snoozed))) best = Math.min(best, now + 1000);
            }
            // The next time still to come (today's later ones, then the next scheduled day's first).
            List<String> times = RitualStore.times(h);
            long createdAt = h.optLong("createdAt", 0);
            search:
            for (int offset = 0; offset <= 7; offset++) {
                Calendar d = Calendar.getInstance();
                d.setTimeInMillis(now);
                d.add(Calendar.DAY_OF_MONTH, offset);
                if (!days.isEmpty() && !days.contains(RitualStore.weekday(d))) continue;
                String key = RitualStore.dateKey(d);
                for (int i = 0; i < times.size(); i++) {
                    long s = RitualStore.at(d, times.get(i)).getTimeInMillis();
                    if (s <= now || s < createdAt) continue;
                    if (i == 0 && RitualStore.answeredSince(h, entries, key, Long.MIN_VALUE)) continue; // answered early
                    best = Math.min(best, s);
                    break search;
                }
            }
        }
        return best;
    }

    /** The "notified" mark of a due check-in (with its time, for rituals asked several times a day). */
    static String tag(JSONObject h, String[] due, long snoozed) {
        String key = RitualStore.times(h).size() > 1 ? due[0] + "@" + due[1] : due[0];
        return tag(h.optString("id"), key, snoozed);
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
            String[] due = RitualStore.dueSlot(h, now, entries);
            if (due == null) continue;
            String key = due[0];
            String id = h.optString("id");
            long snoozed = RitualStore.snoozedUntil(c, id, key);
            if (snoozed > now.getTimeInMillis()) continue;
            if (!RitualStore.markNotified(c, tag(h, due, snoozed))) continue;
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

    /**
     * Removes notifications for check-ins that are no longer due (answered, snoozed, paused), and
     * for rituals that are gone (deleted here, or on the other device and synced).
     */
    static void cancelAnswered(Context c) {
        Calendar now = Calendar.getInstance();
        List<JSONObject> entries = RitualStore.entries(c);
        NotificationManagerCompat nm = NotificationManagerCompat.from(c);
        java.util.Set<Integer> current = new java.util.HashSet<>();
        for (JSONObject h : RitualStore.habits(c)) {
            String id = h.optString("id");
            current.add(notificationId(id));
            String key = RitualStore.dueOccurrence(h, now, entries);
            if (key == null || RitualStore.snoozedUntil(c, id, key) > now.getTimeInMillis()) nm.cancel(notificationId(id));
        }
        if (Build.VERSION.SDK_INT < 23) return;
        NotificationManager m = c.getSystemService(NotificationManager.class);
        if (m == null) return;
        for (android.service.notification.StatusBarNotification n : m.getActiveNotifications()) {
            // Check-ins have no tag; Android's own group summary ("ranker_group") is left alone.
            if (n.getTag() == null && (Build.VERSION.SDK_INT < 26 || CHANNEL.equals(n.getNotification().getChannelId())) && !current.contains(n.getId())) nm.cancel(n.getId());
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
