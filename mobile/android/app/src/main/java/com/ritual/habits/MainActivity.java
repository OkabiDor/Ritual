package com.ritual.habits;

import android.content.Intent;
import android.os.Bundle;

import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    /** Habit id of the check-in to ask when opening from a widget row or notification. */
    static final String EXTRA_ASK = "ask";

    private static MainActivity current;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(RitualAndroidPlugin.class);
        super.onCreate(savedInstanceState);
        current = this;
        takeAsk(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        if (takeAsk(intent)) pendingChanged();
    }

    @Override
    public void onDestroy() {
        if (current == this) current = null;
        super.onDestroy();
    }

    private boolean takeAsk(Intent intent) {
        String id = intent == null ? null : intent.getStringExtra(EXTRA_ASK);
        if (id == null) return false;
        intent.removeExtra(EXTRA_ASK);
        RitualStore.setAsk(this, id);
        return true;
    }

    /** Tells the page that something is waiting for it (see useAndroidPending in src/lib/android.ts). */
    static void pendingChanged() {
        MainActivity a = current;
        Bridge b = a == null ? null : a.getBridge();
        if (b != null) a.runOnUiThread(() -> b.triggerDocumentJSEvent("ritualpending"));
    }
}
