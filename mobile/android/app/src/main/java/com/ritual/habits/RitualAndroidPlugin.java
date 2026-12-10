package com.ritual.habits;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;

import androidx.activity.result.ActivityResult;

import androidx.core.app.NotificationManagerCompat;

import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

import org.json.JSONObject;

import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** The web app's bridge to Android (src/lib/android.ts). */
@CapacitorPlugin(
    name = "RitualAndroid",
    permissions = @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "notifications")
)
public class RitualAndroidPlugin extends Plugin {
    /** Saves the habits, entries and snoozes, then updates the widget and the next alarm. */
    @PluginMethod
    public void sync(PluginCall call) {
        JSObject quotes = call.getObject("quotes", new JSObject());
        RitualStore.sync(getContext(),
            call.getString("habits", "[]"),
            call.getString("entries", "[]"),
            call.getString("snoozes", "{}"),
            quotes == null ? "{}" : quotes.toString());
        CheckinScheduler.refresh(getContext());
        call.resolve();
    }

    /** Answers from the widget/notifications, snoozes, and the ritual tapped on the widget. */
    @PluginMethod
    public void takePending(PluginCall call) {
        JSONObject p = RitualStore.takePending(getContext());
        JSObject r = new JSObject();
        r.put("entries", p.optString("entries", "[]"));
        r.put("snoozes", p.optString("snoozes", "{}"));
        r.put("ask", p.optString("ask", ""));
        call.resolve(r);
    }

    /** Asks for the notification permission (Android 13+). */
    @PluginMethod
    public void requestNotifications(PluginCall call) {
        if (Build.VERSION.SDK_INT < 33 || getPermissionState("notifications") == PermissionState.GRANTED) {
            resolveNotifications(call);
        } else {
            requestPermissionForAlias("notifications", call, "notificationsCallback");
        }
    }

    @PermissionCallback
    private void notificationsCallback(PluginCall call) {
        resolveNotifications(call);
    }

    private void resolveNotifications(PluginCall call) {
        CheckinScheduler.ensureChannel(getContext());
        JSObject r = new JSObject();
        r.put("granted", NotificationManagerCompat.from(getContext()).areNotificationsEnabled());
        call.resolve(r);
    }

    /**
     * Saves a backup or export: Android's "Save to" screen lets the user pick where (Downloads,
     * Drive...), then the text is written there. Resolves { saved: false } if they cancel.
     */
    @PluginMethod
    public void saveFile(PluginCall call) {
        String name = call.getString("name", "ritual.txt");
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType(call.getString("mime", "text/plain"))
            .putExtra(Intent.EXTRA_TITLE, name);
        startActivityForResult(call, i, "saveFileResult");
    }

    @ActivityCallback
    private void saveFileResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        JSObject r = new JSObject();
        Uri uri = result.getResultCode() == Activity.RESULT_OK && result.getData() != null ? result.getData().getData() : null;
        if (uri == null) {
            r.put("saved", false);
            call.resolve(r);
            return;
        }
        try (OutputStream out = getContext().getContentResolver().openOutputStream(uri, "wt")) {
            if (out == null) throw new java.io.IOException("Can't open " + uri);
            out.write(call.getString("text", "").getBytes(StandardCharsets.UTF_8));
            r.put("saved", true);
            call.resolve(r);
        } catch (Exception e) {
            call.reject("Couldn't save the file: " + e.getMessage());
        }
    }
}
