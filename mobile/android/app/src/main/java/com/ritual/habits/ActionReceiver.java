package com.ritual.habits;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Buttons on notifications and on the widget: answer a check-in ("Yes"/"No") or snooze it,
 * without opening the app. The app picks these up the next time it opens.
 */
public class ActionReceiver extends BroadcastReceiver {
    private static final String ANSWER = "com.ritual.habits.ANSWER";
    private static final String SNOOZE = "com.ritual.habits.SNOOZE";

    static PendingIntent answer(Context c, String habitId, String dueKey, String answer) {
        Intent i = new Intent(c, ActionReceiver.class).setAction(ANSWER)
            .putExtra("habitId", habitId).putExtra("dueKey", dueKey).putExtra("answer", answer);
        return PendingIntent.getBroadcast(c, (ANSWER + habitId + dueKey + answer).hashCode(), i, CheckinScheduler.flags());
    }

    static PendingIntent snooze(Context c, String habitId, String dueKey) {
        Intent i = new Intent(c, ActionReceiver.class).setAction(SNOOZE)
            .putExtra("habitId", habitId).putExtra("dueKey", dueKey);
        return PendingIntent.getBroadcast(c, (SNOOZE + habitId + dueKey).hashCode(), i, CheckinScheduler.flags());
    }

    @Override
    public void onReceive(Context c, Intent intent) {
        String habitId = intent.getStringExtra("habitId");
        String dueKey = intent.getStringExtra("dueKey");
        if (habitId == null || dueKey == null) return;
        if (ANSWER.equals(intent.getAction())) {
            String answer = intent.getStringExtra("answer");
            if (answer != null) RitualStore.answer(c, habitId, dueKey, answer);
        } else if (SNOOZE.equals(intent.getAction())) {
            RitualStore.snooze(c, habitId, dueKey);
        }
        CheckinScheduler.cancel(c, habitId);
        CheckinScheduler.refresh(c);
        MainActivity.pendingChanged();
    }
}
