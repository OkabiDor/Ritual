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

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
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

    /**
     * POSTs JSON to the computer Ritual syncs with, on the local network (src/lib/sync.ts).
     * Native because the app's page is https and may not call http addresses itself.
     * Resolves { status, body }; rejects with a message when the computer can't be reached.
     */
    @PluginMethod
    public void httpPost(PluginCall call) {
        String url = call.getString("url", "");
        String body = call.getString("body", "");
        if (!url.startsWith("http://")) {
            call.reject("Not a sync address: " + url);
            return;
        }
        new Thread(() -> {
            HttpURLConnection c = null;
            try {
                c = (HttpURLConnection) new URL(url).openConnection();
                c.setConnectTimeout(5000);
                c.setReadTimeout(15000);
                c.setRequestMethod("POST");
                c.setDoOutput(true);
                c.setRequestProperty("Content-Type", "application/json; charset=utf-8");
                byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
                c.setFixedLengthStreamingMode(bytes.length);
                try (OutputStream out = c.getOutputStream()) {
                    out.write(bytes);
                }
                int status = c.getResponseCode();
                InputStream in = status >= 400 ? c.getErrorStream() : c.getInputStream();
                ByteArrayOutputStream buf = new ByteArrayOutputStream();
                if (in != null) {
                    try (InputStream r = in) {
                        byte[] chunk = new byte[8192];
                        int n;
                        while ((n = r.read(chunk)) != -1) buf.write(chunk, 0, n);
                    }
                }
                JSObject r = new JSObject();
                r.put("status", status);
                r.put("body", new String(buf.toByteArray(), StandardCharsets.UTF_8));
                call.resolve(r);
            } catch (java.net.SocketTimeoutException e) {
                call.reject("The computer didn't answer. Check that it's on the same Wi-Fi and that sync is on there.");
            } catch (Exception e) {
                call.reject("Couldn't reach the computer. Check that it's on the same Wi-Fi and that sync is on there.");
            } finally {
                if (c != null) c.disconnect();
            }
        }).start();
    }
}
