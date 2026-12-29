package com.geeksman.coreui.push;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.database.sqlite.SQLiteDatabase;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.os.Build;
import android.util.Log;
import androidx.core.app.NotificationCompat;
import java.io.BufferedReader;
import java.io.File;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.Map;
import java.util.TimeZone;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Handles incoming data-only FCM push payloads when the app is backgrounded or killed:
 * fetches latest Samwad thread/messages from the ERP API, persists them into the
 * local Capacitor SQLite database, and displays a local Android notification.
 */
public final class SamwadBackgroundSyncHandler {
    private static final String TAG = "SamwadBgSync";
    private static final String CHANNEL_CHAT = "geeksman_chat";
    private static final int CONNECT_TIMEOUT_MS = 5000;
    private static final int READ_TIMEOUT_MS = 8000;
    private static final Pattern PREFIX_PATTERN = Pattern.compile("^(tkt|ord|po|room|ticket|thr)-");
    private static final Pattern CONV_QUERY_PATTERN = Pattern.compile("conversation_id=([^&]+)");

    private SamwadBackgroundSyncHandler() {}

    public static void handleDataMessage(Context context, Map<String, String> data) {
        if (context == null || data == null || data.isEmpty()) return;
        if (!isSamwadPush(data)) return;

        String cleanThreadId = extractThreadId(data);
        if (!cleanThreadId.isEmpty()) {
            syncThreadAndMessages(context, cleanThreadId);
        }

        if (!isSilentEvent(data)) {
            showLocalNotification(context, data, cleanThreadId);
        }
    }

    public static boolean isSamwadPush(Map<String, String> data) {
        if (data == null || data.isEmpty()) return false;
        String type = safeLower(data.get("type"));
        if (type.startsWith("samwad_")) return true;
        String route = safeLower(firstNonEmpty(data.get("route"), data.get("link"), data.get("url")));
        if (route.contains("/samwad") || route.contains("/chat/")) return true;
        return !firstNonEmpty(data.get("thread_id"), data.get("conversation_id")).isEmpty();
    }

    public static boolean isSilentEvent(Map<String, String> data) {
        if (data == null) return true;
        String type = safeLower(data.get("type"));
        if ("silent_sync".equals(type)
            || "samwad_silent_sync".equals(type)
            || "samwad_thread_read".equals(type)
            || "samwad_message_updated".equals(type)
            || "samwad_message_deleted".equals(type)) {
            return true;
        }
        String silentFlag = safeLower(firstNonEmpty(data.get("is_silent_sync"), data.get("silent_sync")));
        if ("true".equals(silentFlag) || "1".equals(silentFlag)) {
            return true;
        }
        String title = safeTrim(data.get("title"));
        String body = safeTrim(data.get("body"));
        return title.isEmpty() && body.isEmpty();
    }

    public static String cleanThreadId(String rawId) {
        if (rawId == null) return "";
        return PREFIX_PATTERN.matcher(rawId.trim()).replaceFirst("");
    }

    public static String extractThreadId(Map<String, String> data) {
        if (data == null) return "";
        String direct = firstNonEmpty(data.get("thread_id"), data.get("conversation_id"));
        if (!direct.isEmpty()) {
            return cleanThreadId(direct);
        }

        String metadataRaw = safeTrim(data.get("metadata"));
        if (!metadataRaw.isEmpty()) {
            try {
                JSONObject meta = new JSONObject(metadataRaw);
                String fromMeta = firstNonEmpty(
                    meta.optString("thread_id", ""),
                    meta.optString("conversation_id", ""),
                    meta.optString("entity_id", "")
                );
                if (!fromMeta.isEmpty()) {
                    return cleanThreadId(fromMeta);
                }
            } catch (Exception ignored) {
                // Ignore malformed metadata JSON
            }
        }

        String rawUrl = firstNonEmpty(data.get("route"), data.get("link"), data.get("url"));
        if (!rawUrl.isEmpty()) {
            Matcher m = CONV_QUERY_PATTERN.matcher(rawUrl);
            if (m.find() && m.group(1) != null) {
                try {
                    return cleanThreadId(URLDecoder.decode(m.group(1), StandardCharsets.UTF_8.name()));
                } catch (Exception ignored) {
                    return cleanThreadId(m.group(1));
                }
            }
            int threadsIdx = rawUrl.indexOf("/threads/");
            if (threadsIdx >= 0) {
                String tail = rawUrl.substring(threadsIdx + "/threads/".length());
                return cleanThreadId(stripQueryAndSlash(tail));
            }
            int chatIdx = rawUrl.indexOf("/chat/");
            if (chatIdx >= 0) {
                String tail = rawUrl.substring(chatIdx + "/chat/".length());
                return cleanThreadId(stripQueryAndSlash(tail));
            }
        }
        return "";
    }

    private static void syncThreadAndMessages(Context context, String cleanThreadId) {
        PushSyncConfigStore.Config cfg = PushSyncConfigStore.load(context);
        if (!cfg.isReadyForSync()) {
            Log.d(TAG, "Skipping background SQLite sync: PushSyncConfig not initialized");
            return;
        }

        try {
            String messagesUrl = cfg.apiBaseUrl + "/samwad/threads/" + cleanThreadId + "/messages?limit=30";
            String messagesJson = fetchJson(messagesUrl, cfg.authToken, cfg.tenantCode);
            JSONArray messages = extractArray(messagesJson);

            String threadUrl = cfg.apiBaseUrl + "/samwad/threads/" + cleanThreadId;
            String threadJson = fetchJson(threadUrl, cfg.authToken, cfg.tenantCode);
            JSONObject threadObj = extractObject(threadJson);

            if ((messages != null && messages.length() > 0) || threadObj != null) {
                persistToSqlite(context, cfg.tenantCode, cfg.userId, cleanThreadId, messages, threadObj);
            }
        } catch (Exception e) {
            Log.w(TAG, "Background Samwad sync failed for thread " + cleanThreadId + ": " + e.getMessage());
        }
    }

    private static String fetchJson(String urlString, String authToken, String tenantCode) throws Exception {
        HttpURLConnection conn = null;
        try {
            URL url = new URL(urlString);
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(CONNECT_TIMEOUT_MS);
            conn.setReadTimeout(READ_TIMEOUT_MS);
            conn.setRequestProperty("Authorization", "Bearer " + authToken);
            conn.setRequestProperty("X-Tenant-Code", tenantCode);
            conn.setRequestProperty("Accept", "application/json");

            int code = conn.getResponseCode();
            if (code < 200 || code >= 300) {
                return null;
            }
            StringBuilder sb = new StringBuilder();
            try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8)
            )) {
                String line;
                while ((line = reader.readLine()) != null) {
                    sb.append(line);
                }
            }
            return sb.toString();
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private static JSONArray extractArray(String rawJson) {
        if (rawJson == null || rawJson.isEmpty()) return null;
        try {
            String trimmed = rawJson.trim();
            if (trimmed.startsWith("[")) {
                return new JSONArray(trimmed);
            }
            JSONObject obj = new JSONObject(trimmed);
            JSONArray dataArr = obj.optJSONArray("data");
            if (dataArr != null) return dataArr;
            JSONArray itemsArr = obj.optJSONArray("items");
            if (itemsArr != null) return itemsArr;
        } catch (Exception ignored) {
            // Fall through
        }
        return null;
    }

    private static JSONObject extractObject(String rawJson) {
        if (rawJson == null || rawJson.isEmpty()) return null;
        try {
            JSONObject obj = new JSONObject(rawJson.trim());
            JSONObject dataObj = obj.optJSONObject("data");
            return dataObj != null ? dataObj : obj;
        } catch (Exception ignored) {
            return null;
        }
    }

    private static void persistToSqlite(
        Context context,
        String tenantCode,
        String userId,
        String cleanThreadId,
        JSONArray messages,
        JSONObject threadObj
    ) {
        String dbFileName = "erp_" + tenantCode.toLowerCase(Locale.ROOT) + "_" + userId.toLowerCase(Locale.ROOT) + "SQLite.db";
        File dbFile = context.getDatabasePath(dbFileName);
        if (dbFile == null || !dbFile.exists()) {
            Log.d(TAG, "Local SQLite DB not initialized yet at " + dbFileName);
            return;
        }

        SQLiteDatabase db = null;
        try {
            db = SQLiteDatabase.openDatabase(dbFile.getAbsolutePath(), null, SQLiteDatabase.OPEN_READWRITE);
            db.beginTransaction();

            if (messages != null) {
                for (int i = 0; i < messages.length(); i++) {
                    JSONObject msg = messages.optJSONObject(i);
                    if (msg == null) continue;
                    String msgId = safeTrim(msg.optString("id", ""));
                    if (msgId.isEmpty()) continue;

                    String senderId = firstNonEmpty(msg.optString("sender_id", ""), msg.optString("senderId", ""));
                    String content = msg.optString("content", "");
                    String createdAt = firstNonEmpty(msg.optString("created_at", ""), nowIsoUtc());
                    msg.put("conversation_id", cleanThreadId);

                    db.execSQL(
                        "INSERT OR REPLACE INTO samwad_messages (id, thread_id, sender_id, content, created_at, payload_json) VALUES (?, ?, ?, ?, ?, ?)",
                        new Object[]{msgId, cleanThreadId, senderId.isEmpty() ? null : senderId, content, createdAt, msg.toString()}
                    );
                    db.execSQL("DELETE FROM samwad_messages_fts WHERE id = ?", new Object[]{msgId});
                    db.execSQL(
                        "INSERT INTO samwad_messages_fts (id, thread_id, content) VALUES (?, ?, ?)",
                        new Object[]{msgId, cleanThreadId, content}
                    );
                }
            }

            if (threadObj != null && !safeTrim(threadObj.optString("id", "")).isEmpty()) {
                String tId = safeTrim(threadObj.optString("id", ""));
                String title = firstNonEmpty(threadObj.optString("title", ""), "Untitled");
                String subtitle = firstNonEmpty(threadObj.optString("last_message_snippet", ""), threadObj.optString("description", ""));
                long lastActivity = parseIsoToMillis(firstNonEmpty(
                    threadObj.optString("last_message_at", ""),
                    threadObj.optString("updated_at", ""),
                    threadObj.optString("created_at", "")
                ));
                int unreadCount = threadObj.optInt("unread_count", 0);

                JSONObject payload = new JSONObject();
                payload.put("id", tId);
                payload.put("type", threadObj.optString("type", ""));
                payload.put("title", title);
                payload.put("subtitle", subtitle);
                payload.put("timestamp", firstNonEmpty(threadObj.optString("last_message_at", ""), threadObj.optString("updated_at", "")));
                payload.put("lastActivityTime", lastActivity);
                payload.put("unreadCount", unreadCount);
                payload.put("status", threadObj.optString("status", ""));
                payload.put("businessCode", threadObj.optString("business_code", ""));
                payload.put("raw", threadObj);

                db.execSQL(
                    "INSERT OR REPLACE INTO samwad_threads (id, title, subtitle, last_activity_time, unread_count, payload_json) VALUES (?, ?, ?, ?, ?, ?)",
                    new Object[]{tId, title, subtitle, lastActivity, unreadCount, payload.toString()}
                );
            }

            db.setTransactionSuccessful();
        } catch (Exception e) {
            Log.w(TAG, "Failed persisting Samwad background sync to SQLite: " + e.getMessage());
        } finally {
            if (db != null) {
                try {
                    if (db.inTransaction()) db.endTransaction();
                } catch (Exception ignored) {}
                try {
                    db.close();
                } catch (Exception ignored) {}
            }
        }
    }

    private static void showLocalNotification(Context context, Map<String, String> data, String cleanThreadId) {
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel existing = manager.getNotificationChannel(CHANNEL_CHAT);
            if (existing == null) {
                NotificationChannel channel = new NotificationChannel(
                    CHANNEL_CHAT,
                    "Chat & Messages",
                    NotificationManager.IMPORTANCE_HIGH
                );
                channel.setDescription("Real-time customer & staff chat messages");
                channel.enableVibration(true);
                channel.enableLights(true);
                channel.setSound(
                    RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION),
                    new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build()
                );
                manager.createNotificationChannel(channel);
            }
        }

        String title = firstNonEmpty(data.get("title"), "संवाद (Samvad)");
        String body = firstNonEmpty(data.get("body"), "You have a new message.");
        String route = firstNonEmpty(
            data.get("route"),
            data.get("link"),
            data.get("url"),
            cleanThreadId.isEmpty() ? "/" : "/chat/" + cleanThreadId
        );

        Intent launchIntent = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        if (launchIntent == null) {
            launchIntent = new Intent(Intent.ACTION_MAIN);
            launchIntent.setPackage(context.getPackageName());
        }
        launchIntent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        launchIntent.putExtra("route", route);
        launchIntent.putExtra("link", route);
        if (!cleanThreadId.isEmpty()) {
            launchIntent.putExtra("thread_id", cleanThreadId);
        }

        int requestCode = !cleanThreadId.isEmpty() ? cleanThreadId.hashCode() : (int) System.currentTimeMillis();
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pendingIntent = PendingIntent.getActivity(context, requestCode, launchIntent, flags);

        int smallIcon = context.getApplicationInfo().icon;
        NotificationCompat.Builder builder = new NotificationCompat.Builder(context, CHANNEL_CHAT)
            .setSmallIcon(smallIcon)
            .setContentTitle(title)
            .setContentText(body)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body))
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setAutoCancel(true)
            .setDefaults(NotificationCompat.DEFAULT_ALL)
            .setContentIntent(pendingIntent);

        int notificationId = !cleanThreadId.isEmpty() ? cleanThreadId.hashCode() : (int) (System.currentTimeMillis() & 0x7fffffff);
        manager.notify(notificationId, builder.build());
    }

    private static String nowIsoUtc() {
        SimpleDateFormat fmt = new SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", Locale.US);
        fmt.setTimeZone(TimeZone.getTimeZone("UTC"));
        return fmt.format(new Date());
    }

    private static long parseIsoToMillis(String iso) {
        if (iso == null || iso.trim().isEmpty()) return System.currentTimeMillis();
        String trimmed = iso.trim();
        for (String pattern : new String[]{
            "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'",
            "yyyy-MM-dd'T'HH:mm:ss'Z'",
            "yyyy-MM-dd'T'HH:mm:ssXXX"
        }) {
            try {
                SimpleDateFormat fmt = new SimpleDateFormat(pattern, Locale.US);
                fmt.setTimeZone(TimeZone.getTimeZone("UTC"));
                Date parsed = fmt.parse(trimmed);
                if (parsed != null) return parsed.getTime();
            } catch (Exception ignored) {
                // Try next format
            }
        }
        return System.currentTimeMillis();
    }

    private static String stripQueryAndSlash(String s) {
        String out = s;
        int q = out.indexOf('?');
        if (q >= 0) out = out.substring(0, q);
        while (out.endsWith("/")) out = out.substring(0, out.length() - 1);
        return out.trim();
    }

    private static String firstNonEmpty(String... values) {
        if (values == null) return "";
        for (String v : values) {
            if (v != null && !v.trim().isEmpty()) return v.trim();
        }
        return "";
    }

    private static String safeTrim(String s) {
        return s == null ? "" : s.trim();
    }

    private static String safeLower(String s) {
        return s == null ? "" : s.trim().toLowerCase(Locale.ROOT);
    }
}
