package com.geeksmanos.samvad;

import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * DevServerPlugin
 *
 * Capacitor plugin enabling in-app developer mode and dynamic server URL switching.
 * Stores target server URL in SharedPreferences across app restarts.
 */
@CapacitorPlugin(name = "DevServer")
public class DevServerPlugin extends Plugin {
    private static final String PREF_NAME = "GeeksmanAppConfig";
    private static final String KEY_SERVER_URL = "custom_server_url";

    @Override
    public Boolean shouldOverrideLoad(Uri url) {
        if (url == null) return null;
        String host = url.getHost();
        if (host == null) return null;

        // Custom developer server URL from preferences
        SharedPreferences prefs = getContext().getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        String customUrl = prefs.getString(KEY_SERVER_URL, null);
        if (customUrl != null && !customUrl.trim().isEmpty()) {
            try {
                Uri customUri = Uri.parse(customUrl.trim());
                if (host.equalsIgnoreCase(customUri.getHost())) {
                    return Boolean.FALSE; // Stay inside WebView
                }
            } catch (Exception ignored) {}
        }

        // Production & Staging hostnames
        if (host.equalsIgnoreCase("business.samwad.geeksman.co.in") ||
            host.equalsIgnoreCase("staging.samwad.geeksman.co.in")) {
            return Boolean.FALSE;
        }

        // Local LAN / emulator / loopback
        if (host.startsWith("192.168.") ||
            host.startsWith("10.") ||
            host.matches("^172\\.(1[6-9]|2[0-9]|3[0-1])\\..*") ||
            host.equals("10.0.2.2") ||
            host.equals("localhost") ||
            host.endsWith(".local")) {
            return Boolean.FALSE; // Stay inside WebView
        }

        return null;
    }

    private static String normalizeUrl(String url) {
        if (url == null) return "";
        String trimmed = url.trim();
        while (trimmed.endsWith("/")) {
            trimmed = trimmed.substring(0, trimmed.length() - 1);
        }
        return trimmed;
    }

    private boolean isDefaultServerUrl(String url, String defaultUrl) {
        String normUrl = normalizeUrl(url);
        if (normUrl.isEmpty()) return false;
        String normDefault = normalizeUrl(defaultUrl);
        if (!normDefault.isEmpty() && normUrl.equalsIgnoreCase(normDefault)) {
            return true;
        }
        return normUrl.equalsIgnoreCase("https://business.samwad.geeksman.co.in");
    }

    @PluginMethod
    public void getServerUrl(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        String customUrl = prefs.getString(KEY_SERVER_URL, null);
        String defaultUrl = getBridge() != null ? getBridge().getServerUrl() : "";

        // Self-heal stale production URL stored as custom_server_url
        if (customUrl != null && isDefaultServerUrl(customUrl, defaultUrl)) {
            prefs.edit().remove(KEY_SERVER_URL).apply();
            customUrl = null;
        }

        JSObject ret = new JSObject();
        ret.put("url", (customUrl != null && !customUrl.isEmpty()) ? customUrl : defaultUrl);
        ret.put("defaultUrl", defaultUrl);
        ret.put("isCustom", customUrl != null && !customUrl.isEmpty());
        call.resolve(ret);
    }

    @PluginMethod
    public void setServerUrl(PluginCall call) {
        String url = call.getString("url");
        if (url == null || url.trim().isEmpty()) {
            call.reject("URL cannot be empty");
            return;
        }

        String cleanUrl = url.trim();
        String defaultUrl = getBridge() != null ? getBridge().getServerUrl() : "";
        SharedPreferences prefs = getContext().getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);

        // Selecting production/default URL clears the dev override instead of persisting it
        if (isDefaultServerUrl(cleanUrl, defaultUrl)) {
            prefs.edit().remove(KEY_SERVER_URL).apply();
            String targetUrl = (defaultUrl != null && !defaultUrl.trim().isEmpty()) ? defaultUrl.trim() : cleanUrl;
            if (getActivity() != null) {
                getActivity().runOnUiThread(() -> {
                    if (getBridge() != null && getBridge().getWebView() != null) {
                        getBridge().getWebView().loadUrl(targetUrl);
                    }
                });
            }
            call.resolve();
            return;
        }

        prefs.edit().putString(KEY_SERVER_URL, cleanUrl).apply();

        // Reload the WebView to the new target URL on UI thread
        if (getActivity() != null) {
            getActivity().runOnUiThread(() -> {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    getBridge().getWebView().loadUrl(cleanUrl);
                }
            });
        }

        call.resolve();
    }

    @PluginMethod
    public void resetServerUrl(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        prefs.edit().remove(KEY_SERVER_URL).apply();

        String defaultUrl = getBridge() != null ? getBridge().getServerUrl() : "";
        if (getActivity() != null && defaultUrl != null && !defaultUrl.isEmpty()) {
            getActivity().runOnUiThread(() -> {
                if (getBridge() != null && getBridge().getWebView() != null) {
                    getBridge().getWebView().loadUrl(defaultUrl);
                }
            });
        }

        call.resolve();
    }

    @PluginMethod
    public void dismissSplash(PluginCall call) {
        if (getActivity() instanceof MainActivity) {
            ((MainActivity) getActivity()).dismissGalaxyLoader();
        }
        call.resolve();
    }
}
