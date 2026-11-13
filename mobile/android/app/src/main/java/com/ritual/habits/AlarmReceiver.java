package com.ritual.habits;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** The scheduled alarm: notify what's due, roll the widget over at midnight, set the next alarm. */
public class AlarmReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent intent) {
        CheckinScheduler.notifyDue(c);
        RitualWidget.updateAll(c);
        CheckinScheduler.schedule(c);
    }
}
