package com.geeksman.coreui.push;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * Capacitor plugin exposing native push-sync configuration storage so the WebView
 * can mirror auth and tenant context into SharedPreferences for background FCM sync.
 */
@CapacitorPlugin(name = "GeeksmanPushSync")
public class GeeksmanPushSyncPlugin extends Plugin {

    @PluginMethod
    public void setSyncConfig(PluginCall call) {
        String authToken = call.getString("authToken", "");
        String tenantCode = call.getString("tenantCode", "");
        String userId = call.getString("userId", "");
        String apiBaseUrl = call.getString("apiBaseUrl", "");

        PushSyncConfigStore.save(getContext(), authToken, tenantCode, userId, apiBaseUrl);

        JSObject ret = new JSObject();
        ret.put("saved", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void clearSyncConfig(PluginCall call) {
        PushSyncConfigStore.clear(getContext());
        JSObject ret = new JSObject();
        ret.put("cleared", true);
        call.resolve(ret);
    }

    @PluginMethod
    public void getSyncConfig(PluginCall call) {
        PushSyncConfigStore.Config cfg = PushSyncConfigStore.load(getContext());
        JSObject ret = new JSObject();
        ret.put("hasToken", !cfg.authToken.isEmpty());
        ret.put("tenantCode", cfg.tenantCode);
        ret.put("userId", cfg.userId);
        ret.put("apiBaseUrl", cfg.apiBaseUrl);
        call.resolve(ret);
    }
}
