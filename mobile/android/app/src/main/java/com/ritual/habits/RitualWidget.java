package com.ritual.habits;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.os.Bundle;
import android.text.SpannableStringBuilder;
import android.text.Spanned;
import android.text.style.ForegroundColorSpan;
import android.view.View;
import android.widget.RemoteViews;

import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.List;
import java.util.Locale;

/**
 * Home-screen widget: today's rituals with their status and this week's progress, without
 * opening the app. Yes/No rituals that aren't done get a button to complete them right there;
 * tapping a ritual opens the app to answer it. Shows as many rituals as fit its height.
 */
public class RitualWidget extends AppWidgetProvider {
    private static final int DONE = 0xFF3FAC4A; // --done in src/styles.css
    private static final int MISSED = 0xFFDE3B3D; // --missed
    private static final int ACCENT = 0xFFC9661B; // --accent, a little darker to read on the card
    private static final int MUTED = 0xFF5A6857; // --muted-foreground
    private static final int FAINT = 0xFFCFC8B8;

    @Override
    public void onUpdate(Context c, AppWidgetManager mgr, int[] ids) {
        for (int id : ids) render(c, mgr, id);
        CheckinScheduler.schedule(c); // keeps the midnight roll-over alarm set
    }

    @Override
    public void onAppWidgetOptionsChanged(Context c, AppWidgetManager mgr, int id, Bundle options) {
        render(c, mgr, id);
    }

    static void updateAll(Context c) {
        AppWidgetManager mgr = AppWidgetManager.getInstance(c);
        int[] ids = mgr.getAppWidgetIds(new ComponentName(c, RitualWidget.class));
        for (int id : ids) render(c, mgr, id);
    }

    /** A ritual shown today, with its result so far. */
    private static final class Row {
        final JSONObject habit;
        final RitualStore.DayResult result;
        final Calendar time;

        Row(JSONObject habit, RitualStore.DayResult result, Calendar time) {
            this.habit = habit;
            this.result = result;
            this.time = time;
        }
    }

    private static void render(Context c, AppWidgetManager mgr, int widgetId) {
        Calendar now = Calendar.getInstance();
        String today = RitualStore.dateKey(now);
        List<JSONObject> entries = RitualStore.entries(c);

        List<Row> rows = new ArrayList<>();
        for (JSONObject h : RitualStore.habits(c)) {
            RitualStore.DayResult r = RitualStore.dayResult(h, entries, today);
            boolean scheduled = h.optBoolean("active", true) && RitualStore.isScheduled(h, entries, now);
            if (scheduled || r != null) rows.add(new Row(h, r, RitualStore.scheduledOn(h, now)));
        }
        Collections.sort(rows, (a, b) -> a.habit.optString("time").compareTo(b.habit.optString("time")));
        int done = 0;
        for (Row r : rows) if (r.result != null && r.result.done) done++;

        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        v.setTextViewText(R.id.widget_date, new SimpleDateFormat("EEE d MMM", Locale.getDefault()).format(now.getTime()));
        v.setTextViewText(R.id.widget_count, rows.isEmpty() ? "" : done + " / " + rows.size() + " done");
        v.setOnClickPendingIntent(R.id.widget_header, CheckinScheduler.openApp(c, null));
        v.setOnClickPendingIntent(R.id.widget_empty, CheckinScheduler.openApp(c, null));
        v.setOnClickPendingIntent(R.id.widget_more, CheckinScheduler.openApp(c, null));

        // Rows are 46dp; the header and padding take 46dp, and the "+N more" line 18dp.
        int space = heightDp(mgr, widgetId) - 46;
        int shown = rows.size() <= space / 46 ? rows.size() : Math.max(1, (space - 18) / 46);
        v.removeAllViews(R.id.widget_rows);
        for (int i = 0; i < shown; i++) v.addView(R.id.widget_rows, row(c, rows.get(i), entries, now));
        v.setViewVisibility(R.id.widget_empty, rows.isEmpty() ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.widget_more, rows.size() > shown ? View.VISIBLE : View.GONE);
        v.setTextViewText(R.id.widget_more, "+" + (rows.size() - shown) + " more today");
        mgr.updateAppWidget(widgetId, v);
    }

    private static int heightDp(AppWidgetManager mgr, int widgetId) {
        Bundle o = mgr.getAppWidgetOptions(widgetId);
        int h = o == null ? 0 : o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 0); // portrait height
        return h > 0 ? h : 140;
    }

    private static RemoteViews row(Context c, Row row, List<JSONObject> entries, Calendar now) {
        JSONObject h = row.habit;
        String id = h.optString("id");
        String today = RitualStore.dateKey(now);
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_row);
        v.setTextViewText(R.id.row_time, RitualStore.displayTime(h, now));
        v.setTextViewText(R.id.row_question, h.optString("question"));
        v.setTextViewText(R.id.row_week, week(h, entries, now));
        v.setOnClickPendingIntent(R.id.row_root, CheckinScheduler.openApp(c, id));

        boolean yesno = "yesno".equals(h.optString("answerType"));
        boolean doneToday = row.result != null && row.result.done;
        if (yesno && !doneToday) {
            String answer = RitualStore.goalAnswer(h);
            v.setViewVisibility(R.id.row_button, View.VISIBLE);
            v.setTextViewText(R.id.row_button, answer);
            v.setOnClickPendingIntent(R.id.row_button, ActionReceiver.answer(c, id, today, answer));
        } else {
            v.setViewVisibility(R.id.row_button, View.GONE);
        }

        String status;
        int color;
        if (row.result == null) {
            boolean due = !now.before(row.time);
            status = due ? "due" : "";
            color = ACCENT;
        } else if (row.result.done) {
            status = "number".equals(h.optString("answerType")) ? "✓ " + row.result.value : "✓";
            color = DONE;
        } else {
            status = "text".equals(h.optString("answerType")) ? "✗" : row.result.value;
            color = MISSED;
        }
        boolean showStatus = !status.isEmpty() && !(yesno && row.result == null);
        v.setViewVisibility(R.id.row_status, showStatus ? View.VISIBLE : View.GONE);
        v.setTextViewText(R.id.row_status, status);
        v.setTextColor(R.id.row_status, color);
        return v;
    }

    /** This week, Sunday to Saturday, colored like the app's week bar. */
    private static CharSequence week(JSONObject h, List<JSONObject> entries, Calendar now) {
        Calendar d = (Calendar) now.clone();
        d.add(Calendar.DAY_OF_MONTH, -RitualStore.weekday(now));
        String today = RitualStore.dateKey(now);
        SpannableStringBuilder s = new SpannableStringBuilder();
        for (int i = 0; i < 7; i++) {
            String key = RitualStore.dateKey(d);
            RitualStore.DayResult r = RitualStore.dayResult(h, entries, key);
            boolean scheduled = RitualStore.isScheduled(h, entries, d) || r != null;
            boolean pending = key.compareTo(today) >= 0;
            String mark;
            int color;
            if (r != null) {
                mark = "■";
                color = r.done ? DONE : MISSED;
            } else if (scheduled && pending) {
                mark = "□";
                color = MUTED;
            } else if (scheduled) {
                mark = "■";
                color = MISSED;
            } else {
                mark = "·";
                color = FAINT;
            }
            int start = s.length();
            s.append(mark);
            s.setSpan(new ForegroundColorSpan(color), start, s.length(), Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
            if (i < 6) s.append(" ");
            d.add(Calendar.DAY_OF_MONTH, 1);
        }
        return s;
    }
}
