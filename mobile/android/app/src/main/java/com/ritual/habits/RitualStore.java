package com.ritual.habits;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

/**
 * The app's copy of the habits, kept for the widget and for notifications while the app is closed.
 * The web app (src/lib/habits.ts) is the source of truth and sends everything here on each change
 * (RitualAndroidPlugin.sync). Answers given on the widget or a notification, and snoozes, are also
 * queued as "pending" until the web app takes them (takePending), so nothing gets lost.
 *
 * The small pieces of logic below mirror src/lib/habits.ts: dateKey, meetsGoal, dayResult,
 * habitTimes, dueSlot/dueOccurrence and the "scheduled" rule from weekProgress.
 */
final class RitualStore {
    static final int SNOOZE_MINUTES = 15; // same as SNOOZE_MINUTES in src/lib/snooze.ts

    private static final String PREFS = "ritual";
    private static final String HABITS = "habits";
    private static final String ENTRIES = "entries";
    private static final String SNOOZES = "snoozes";
    private static final String QUOTES = "quotes";
    private static final String PENDING_ENTRIES = "pendingEntries";
    private static final String PENDING_SNOOZES = "pendingSnoozes";
    private static final String ASK = "ask";
    private static final String NOTIFIED = "notified";

    private RitualStore() {}

    private static SharedPreferences prefs(Context c) {
        return c.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    private static JSONArray array(Context c, String key) {
        try {
            return new JSONArray(prefs(c).getString(key, "[]"));
        } catch (JSONException e) {
            return new JSONArray();
        }
    }

    private static JSONObject object(Context c, String key) {
        try {
            return new JSONObject(prefs(c).getString(key, "{}"));
        } catch (JSONException e) {
            return new JSONObject();
        }
    }

    // ---- Data from the web app -------------------------------------------------------------

    /** Saves what the web app sent, keeping widget/notification answers it hasn't taken yet. */
    static synchronized void sync(Context c, String habits, String entries, String snoozes, String quotes) {
        JSONArray all;
        JSONObject sn;
        try {
            all = new JSONArray(entries);
        } catch (JSONException e) {
            all = new JSONArray();
        }
        try {
            sn = new JSONObject(snoozes);
        } catch (JSONException e) {
            sn = new JSONObject();
        }
        Set<String> ids = new HashSet<>();
        for (int i = 0; i < all.length(); i++) {
            JSONObject e = all.optJSONObject(i);
            if (e != null) ids.add(e.optString("id"));
        }
        JSONArray pending = array(c, PENDING_ENTRIES);
        for (int i = 0; i < pending.length(); i++) {
            JSONObject e = pending.optJSONObject(i);
            if (e != null && !ids.contains(e.optString("id"))) all.put(e);
        }
        mergeMax(sn, object(c, PENDING_SNOOZES));
        prefs(c).edit()
            .putString(HABITS, habits)
            .putString(ENTRIES, all.toString())
            .putString(SNOOZES, sn.toString())
            .putString(QUOTES, quotes)
            .apply();
    }

    /** Hands the queued answers, snoozes and widget tap to the web app, and clears the queue. */
    static synchronized JSONObject takePending(Context c) {
        JSONObject r = new JSONObject();
        try {
            r.put("entries", array(c, PENDING_ENTRIES).toString());
            r.put("snoozes", object(c, PENDING_SNOOZES).toString());
            r.put("ask", prefs(c).getString(ASK, ""));
        } catch (JSONException ignored) {
        }
        prefs(c).edit().remove(PENDING_ENTRIES).remove(PENDING_SNOOZES).remove(ASK).apply();
        return r;
    }

    /** The ritual to ask about when the app opens (a widget row or notification was tapped). */
    static void setAsk(Context c, String habitId) {
        prefs(c).edit().putString(ASK, habitId).apply();
    }

    // ---- Answers and snoozes from the widget / notifications --------------------------------

    /** Records an answer for today, like answering the check-in in the app. */
    static synchronized void answer(Context c, String habitId, String dueKey, String answer) {
        JSONObject h = habit(c, habitId);
        if (h == null) return;
        JSONObject e = new JSONObject();
        try {
            e.put("id", UUID.randomUUID().toString().replace("-", "").substring(0, 8));
            e.put("habitId", habitId);
            e.put("dueKey", dueKey);
            e.put("answer", answer);
            e.put("done", meetsGoal(h, answer));
            e.put("at", System.currentTimeMillis());
        } catch (JSONException ignored) {
            return;
        }
        JSONArray all = array(c, ENTRIES).put(e);
        JSONArray pending = array(c, PENDING_ENTRIES).put(e);
        prefs(c).edit().putString(ENTRIES, all.toString()).putString(PENDING_ENTRIES, pending.toString()).apply();
    }

    /** "Remind me in 15 min" from a notification. */
    static synchronized void snooze(Context c, String habitId, String dueKey) {
        long until = System.currentTimeMillis() + SNOOZE_MINUTES * 60_000L;
        String k = habitId + "|" + dueKey;
        JSONObject sn = object(c, SNOOZES);
        JSONObject pending = object(c, PENDING_SNOOZES);
        try {
            sn.put(k, until);
            pending.put(k, until);
        } catch (JSONException ignored) {
        }
        prefs(c).edit().putString(SNOOZES, sn.toString()).putString(PENDING_SNOOZES, pending.toString()).apply();
    }

    private static void mergeMax(JSONObject into, JSONObject from) {
        Iterator<String> it = from.keys();
        while (it.hasNext()) {
            String k = it.next();
            try {
                into.put(k, Math.max(into.optLong(k, 0), from.optLong(k, 0)));
            } catch (JSONException ignored) {
            }
        }
    }

    // ---- Reading ----------------------------------------------------------------------------

    static List<JSONObject> habits(Context c) {
        JSONArray a = array(c, HABITS);
        List<JSONObject> out = new ArrayList<>();
        for (int i = 0; i < a.length(); i++) {
            JSONObject h = a.optJSONObject(i);
            if (h != null) out.add(h);
        }
        return out;
    }

    static JSONObject habit(Context c, String id) {
        for (JSONObject h : habits(c)) if (id.equals(h.optString("id"))) return h;
        return null;
    }

    static List<JSONObject> entries(Context c) {
        JSONArray a = array(c, ENTRIES);
        List<JSONObject> out = new ArrayList<>();
        for (int i = 0; i < a.length(); i++) {
            JSONObject e = a.optJSONObject(i);
            if (e != null) out.add(e);
        }
        return out;
    }

    static long snoozedUntil(Context c, String habitId, String dueKey) {
        return object(c, SNOOZES).optLong(habitId + "|" + dueKey, 0);
    }

    /** Today's quote, shown as the notification text (as on the desktop). */
    static String quote(Context c, String dueKey) {
        return object(c, QUOTES).optString(dueKey, "");
    }

    /** True if this check-in (with its current snooze) hasn't been notified yet. Doesn't mark it. */
    static boolean notYetNotified(Context c, String tag) {
        return !object(c, NOTIFIED).has(tag);
    }

    /** Whether this check-in (with its current snooze) still needed notifying; marks it notified. */
    static synchronized boolean markNotified(Context c, String tag) {
        JSONObject n = object(c, NOTIFIED);
        if (n.has(tag)) return false;
        long now = System.currentTimeMillis();
        JSONObject keep = new JSONObject();
        Iterator<String> it = n.keys();
        while (it.hasNext()) {
            String k = it.next();
            if (n.optLong(k) > now - 3 * 86_400_000L) try { keep.put(k, n.optLong(k)); } catch (JSONException ignored) {}
        }
        try {
            keep.put(tag, now);
        } catch (JSONException ignored) {
        }
        prefs(c).edit().putString(NOTIFIED, keep.toString()).apply();
        return true;
    }

    // ---- Logic mirrored from src/lib/habits.ts ----------------------------------------------

    static String dateKey(Calendar d) {
        return String.format(Locale.US, "%04d-%02d-%02d", d.get(Calendar.YEAR), d.get(Calendar.MONTH) + 1, d.get(Calendar.DAY_OF_MONTH));
    }

    /** 0 = Sunday .. 6 = Saturday, as in JavaScript. */
    static int weekday(Calendar d) {
        return d.get(Calendar.DAY_OF_WEEK) - Calendar.SUNDAY;
    }

    static List<Integer> days(JSONObject h) {
        List<Integer> out = new ArrayList<>();
        JSONArray a = h.optJSONArray("days");
        if (a != null) for (int i = 0; i < a.length(); i++) out.add(a.optInt(i));
        return out;
    }

    /** The habit's check-in times ("HH:MM"), sorted: "times" when it has several, else "time". */
    static List<String> times(JSONObject h) {
        java.util.TreeSet<String> out = new java.util.TreeSet<>();
        JSONArray a = h.optJSONArray("times");
        if (a != null) for (int i = 0; i < a.length(); i++) if (!a.optString(i).isEmpty()) out.add(a.optString(i));
        if (out.isEmpty()) out.add(h.optString("time", "00:00"));
        return new ArrayList<>(out);
    }

    /** The time to show for a habit on the widget: its next check-in today, else its last one. */
    static String displayTime(JSONObject h, Calendar now) {
        List<String> t = times(h);
        for (String x : t) if (!at(now, x).before(now)) return x;
        return t.get(t.size() - 1);
    }

    /** The habit's (first) time on the day of `d`. */
    static Calendar scheduledOn(JSONObject h, Calendar d) {
        return at(d, times(h).get(0));
    }

    /** Time "HH:MM" on the day of `d`. */
    static Calendar at(Calendar d, String hhmm) {
        String[] t = hhmm.split(":");
        Calendar s = (Calendar) d.clone();
        s.set(Calendar.HOUR_OF_DAY, t.length > 0 ? parseInt(t[0]) : 0);
        s.set(Calendar.MINUTE, t.length > 1 ? parseInt(t[1]) : 0);
        s.set(Calendar.SECOND, 0);
        s.set(Calendar.MILLISECOND, 0);
        return s;
    }

    private static int parseInt(String s) {
        try {
            return Integer.parseInt(s.trim());
        } catch (NumberFormatException e) {
            return 0;
        }
    }

    static boolean meetsGoal(JSONObject h, String answer) {
        JSONObject g = h.optJSONObject("goal");
        String type = h.optString("answerType");
        if ("number".equals(type)) {
            double n;
            try {
                n = Double.parseDouble(answer.trim());
            } catch (NumberFormatException e) {
                return false;
            }
            if (Double.isNaN(n) || Double.isInfinite(n)) return false;
            if (g == null || !"number".equals(g.optString("kind"))) return n > 0;
            double target = g.optDouble("target", 0);
            return "atLeast".equals(g.optString("direction")) ? n >= target : n <= target;
        }
        if ("yesno".equals(type)) {
            boolean want = g == null || !"yesno".equals(g.optString("kind")) || g.optBoolean("want", true);
            return "Yes".equals(answer) == want;
        }
        return answer.trim().length() > 0;
    }

    /** The answer that completes a Yes/No habit ("Yes", or "No" when the goal is No). */
    static String goalAnswer(JSONObject h) {
        JSONObject g = h.optJSONObject("goal");
        boolean want = g == null || !"yesno".equals(g.optString("kind")) || g.optBoolean("want", true);
        return want ? "Yes" : "No";
    }

    /** One day's combined result: number answers add up; others use the latest answer. */
    static final class DayResult {
        final String value;
        final boolean done;

        DayResult(String value, boolean done) {
            this.value = value;
            this.done = done;
        }
    }

    static DayResult dayResult(JSONObject h, List<JSONObject> entries, String key) {
        String id = h.optString("id");
        List<JSONObject> updates = new ArrayList<>();
        for (JSONObject e : entries) if (id.equals(e.optString("habitId")) && key.equals(e.optString("dueKey"))) updates.add(e);
        if (updates.isEmpty()) return null;
        Collections.sort(updates, (a, b) -> Long.compare(a.optLong("at"), b.optLong("at")));
        String value;
        if ("number".equals(h.optString("answerType"))) {
            double total = 0;
            for (JSONObject e : updates) {
                try {
                    double n = Double.parseDouble(e.optString("answer").trim());
                    if (!Double.isNaN(n) && !Double.isInfinite(n)) total += n;
                } catch (NumberFormatException ignored) {
                }
            }
            value = BigDecimal.valueOf(total).setScale(3, RoundingMode.HALF_UP).stripTrailingZeros().toPlainString();
        } else {
            value = updates.get(updates.size() - 1).optString("answer");
        }
        return new DayResult(value, meetsGoal(h, value));
    }

    static boolean hasEntry(JSONObject h, List<JSONObject> entries, String key) {
        String id = h.optString("id");
        for (JSONObject e : entries) {
            if (!id.equals(e.optString("habitId"))) continue;
            if (key == null || key.equals(e.optString("dueKey"))) return true;
        }
        return false;
    }

    /**
     * Mirrors dueSlot: the check-in due by `now` and not answered, as { date key, time }, or null.
     * Only the latest time that has passed is due. The day's first time counts as answered by any
     * answer that day; a later time by an answer given since it.
     */
    static String[] dueSlot(JSONObject h, Calendar now, List<JSONObject> entries) {
        if (!h.optBoolean("active", true)) return null;
        List<Integer> days = days(h);
        if (!days.isEmpty() && !days.contains(weekday(now))) return null;
        List<String> times = times(h);
        int i = -1;
        for (int j = 0; j < times.size(); j++) if (!now.before(at(now, times.get(j)))) i = j;
        if (i < 0) return null;
        long slot = at(now, times.get(i)).getTimeInMillis();
        if (slot < h.optLong("createdAt", 0)) return null;
        String key = dateKey(now);
        if (answeredSince(h, entries, key, i == 0 ? Long.MIN_VALUE : slot)) return null;
        if (days.isEmpty() && hasEntryOtherDay(h, entries, key)) return null;
        return new String[] { key, times.get(i) };
    }

    /** Mirrors dueOccurrence: the due check-in's date key, or null. */
    static String dueOccurrence(JSONObject h, Calendar now, List<JSONObject> entries) {
        String[] s = dueSlot(h, now, entries);
        return s == null ? null : s[0];
    }

    /** Whether the habit has an answer for day `key` given at or after `since` (ms). */
    static boolean answeredSince(JSONObject h, List<JSONObject> entries, String key, long since) {
        String id = h.optString("id");
        for (JSONObject e : entries) {
            if (id.equals(e.optString("habitId")) && key.equals(e.optString("dueKey")) && e.optLong("at") >= since) return true;
        }
        return false;
    }

    /** Whether the habit has an answer for a day other than `key` (one-time rituals: done). */
    static boolean hasEntryOtherDay(JSONObject h, List<JSONObject> entries, String key) {
        String id = h.optString("id");
        for (JSONObject e : entries) if (id.equals(e.optString("habitId")) && !key.equals(e.optString("dueKey"))) return true;
        return false;
    }

    /** Mirrors weekProgress's rule for whether a habit counts as scheduled on day `d`. */
    static boolean isScheduled(JSONObject h, List<JSONObject> entries, Calendar d) {
        String key = dateKey(d);
        Calendar created = Calendar.getInstance();
        created.setTimeInMillis(h.optLong("createdAt", 0));
        String createdKey = dateKey(created);
        List<Integer> days = days(h);
        if (days.isEmpty()) {
            String first = null;
            String id = h.optString("id");
            for (JSONObject e : entries) if (id.equals(e.optString("habitId"))) { first = e.optString("dueKey"); break; }
            return key.equals(first != null ? first : createdKey);
        }
        return days.contains(weekday(d)) && key.compareTo(createdKey) >= 0;
    }
}
