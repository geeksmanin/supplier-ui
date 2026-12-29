package com.geeksman.coreui.push;

import android.content.Context;
import android.content.SharedPreferences;

/**
 * Persists authenticated session metadata in SharedPreferences so background
 * native services (such as GeeksmanMessagingService) can authenticate API calls
 * and resolve the scoped local SQLite database even when the WebView is killed.
 */
public final class PushSyncConfigStore {
    public static final String PREF_NAME = "GeeksmanPushSyncConfig";
    private static final String KEY_AUTH_TOKEN = "auth_token";
    private static final String KEY_TENANT_CODE = "tenant_code";
    private static final String KEY_USER_ID = "user_id";
    private static final String KEY_API_BASE_URL = "api_base_url";

    private PushSyncConfigStore() {}

    public static final class Config {
        public final String authToken;
        public final String tenantCode;
        public final String userId;
        public final String apiBaseUrl;

        public Config(String authToken, String tenantCode, String userId, String apiBaseUrl) {
            this.authToken = authToken != null ? authToken.trim() : "";
            this.tenantCode = tenantCode != null ? tenantCode.trim() : "";
            this.userId = userId != null ? userId.trim() : "";
            this.apiBaseUrl = apiBaseUrl != null ? trimTrailingSlashes(apiBaseUrl.trim()) : "";
        }

        public boolean isReadyForSync() {
            return !authToken.isEmpty()
                && !tenantCode.isEmpty()
                && !userId.isEmpty()
                && !apiBaseUrl.isEmpty();
        }
    }

    public static void save(Context context, String authToken, String tenantCode, String userId, String apiBaseUrl) {
        if (context == null) return;
        SharedPreferences prefs = context.getApplicationContext()
            .getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        SharedPreferences.Editor editor = prefs.edit();
        if (authToken != null) editor.putString(KEY_AUTH_TOKEN, authToken.trim());
        if (tenantCode != null) editor.putString(KEY_TENANT_CODE, tenantCode.trim());
        if (userId != null) editor.putString(KEY_USER_ID, userId.trim());
        if (apiBaseUrl != null) editor.putString(KEY_API_BASE_URL, trimTrailingSlashes(apiBaseUrl.trim()));
        editor.apply();
    }

    public static Config load(Context context) {
        if (context == null) return new Config("", "", "", "");
        SharedPreferences prefs = context.getApplicationContext()
            .getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        return new Config(
            prefs.getString(KEY_AUTH_TOKEN, ""),
            prefs.getString(KEY_TENANT_CODE, ""),
            prefs.getString(KEY_USER_ID, ""),
            prefs.getString(KEY_API_BASE_URL, "")
        );
    }

    public static void clear(Context context) {
        if (context == null) return;
        SharedPreferences prefs = context.getApplicationContext()
            .getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        prefs.edit()
            .remove(KEY_AUTH_TOKEN)
            .remove(KEY_USER_ID)
            .apply();
    }

    private static String trimTrailingSlashes(String url) {
        String out = url;
        while (out.endsWith("/")) {
            out = out.substring(0, out.length() - 1);
        }
        return out;
    }
}
