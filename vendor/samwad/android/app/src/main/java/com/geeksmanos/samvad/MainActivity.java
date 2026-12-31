package com.geeksmanos.samvad;

import android.Manifest;
import android.app.AlertDialog;
import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.ActionMode;
import android.view.Menu;
import android.view.MenuItem;
import android.view.ViewGroup;
import android.webkit.PermissionRequest;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import androidx.annotation.NonNull;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebChromeClient;
import com.getcapacitor.BridgeWebViewClient;

public class MainActivity extends BridgeActivity {
    private static final String PREF_NAME = "GeeksmanAppConfig";
    private static final String KEY_SERVER_URL = "custom_server_url";
    private static final String DEFAULT_PROD_URL = "https://business.samwad.geeksman.co.in";
    private static final int REQUEST_CODE_PERMISSIONS = 9921;
    private PermissionRequest pendingPermissionRequest;
    private GalaxyLoaderView galaxyLoaderView;
    private volatile boolean hasCustomLoadCompleted = false;
    private volatile boolean isServerDialogShowing = false;

    private static String normalizeUrl(String url) {
        if (url == null) return "";
        String trimmed = url.trim();
        while (trimmed.endsWith("/")) {
            trimmed = trimmed.substring(0, trimmed.length() - 1);
        }
        return trimmed;
    }

    private boolean isDefaultServerUrl(String url) {
        String normUrl = normalizeUrl(url);
        if (normUrl.isEmpty()) return false;
        String bridgeDefault = bridge != null ? normalizeUrl(bridge.getServerUrl()) : "";
        if (!bridgeDefault.isEmpty() && normUrl.equalsIgnoreCase(bridgeDefault)) {
            return true;
        }
        return normUrl.equalsIgnoreCase(DEFAULT_PROD_URL);
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        androidx.core.splashscreen.SplashScreen.installSplashScreen(this);
        registerPlugin(AppInstallerPlugin.class);
        registerPlugin(DevServerPlugin.class);
        registerPlugin(SamvadClipboardPlugin.class);
        registerPlugin(SamvadSharePlugin.class);
        registerPlugin(WebBundlePlugin.class);
        super.onCreate(savedInstanceState);

        // Enable edge-to-edge transparent status bar with visible white icons across all Android versions
        android.view.Window window = getWindow();
        androidx.core.view.WindowCompat.setDecorFitsSystemWindows(window, false);
        window.addFlags(android.view.WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);
        window.clearFlags(android.view.WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS);
        window.setStatusBarColor(Color.TRANSPARENT);
        if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.R) {
            android.view.WindowInsetsController controller = window.getInsetsController();
            if (controller != null) {
                // 0 ensures light/white text & icons for dark (#008069) header underneath
                controller.setSystemBarsAppearance(0, android.view.WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS);
            }
        } else if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.M) {
            android.view.View decor = window.getDecorView();
            decor.setSystemUiVisibility(decor.getSystemUiVisibility() & ~android.view.View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR);
        }

        // Mount native GalaxyLoaderView directly over the window with brand green
        galaxyLoaderView = new GalaxyLoaderView(this, "#008069");
        addContentView(galaxyLoaderView, new ViewGroup.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
        ));

        String activeCustomDevUrl = null;

        // Configure WebView styling, navigation interceptor, and load URL
        if (this.bridge != null && this.bridge.getWebView() != null) {
            WebView webView = this.bridge.getWebView();
            webView.setBackgroundColor(Color.WHITE);

            android.webkit.WebSettings webSettings = webView.getSettings();
            webSettings.setDomStorageEnabled(true);
            webSettings.setDatabaseEnabled(true);
            webSettings.setCacheMode(android.webkit.WebSettings.LOAD_DEFAULT);

            setupConnectionErrorHandler();

            // Proactively request microphone & audio permissions on app launch if not yet granted
            if (ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                ActivityCompat.requestPermissions(this, new String[]{
                    Manifest.permission.RECORD_AUDIO,
                    Manifest.permission.MODIFY_AUDIO_SETTINGS
                }, REQUEST_CODE_PERMISSIONS);
            }

            SharedPreferences prefs = getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
            String customUrl = prefs.getString(KEY_SERVER_URL, null);
            if (customUrl != null && !customUrl.trim().isEmpty()) {
                if (isDefaultServerUrl(customUrl)) {
                    // Self-heal stale production URL persisted as custom_server_url
                    prefs.edit().remove(KEY_SERVER_URL).apply();
                } else {
                    activeCustomDevUrl = customUrl.trim();
                    webView.loadUrl(activeCustomDevUrl);
                }
            }

            if (activeCustomDevUrl == null) {
                String activeBundlePath = WebBundlePlugin.resolveActiveBundlePath(this);
                if (activeBundlePath != null) {
                    this.bridge.setServerBasePath(activeBundlePath);
                }
            }
        }

        // Safety watchdog: ensure splash and loader never block the UI for more than 3 seconds
        new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
            dismissGalaxyLoader();
        }, 3000);

        // Dev-server-only watchdog: only fires if a non-production custom dev server failed to commit
        if (activeCustomDevUrl != null) {
            final String watchedDevUrl = activeCustomDevUrl;
            new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
                if (hasCustomLoadCompleted || isFinishing() || isDestroyed()) {
                    return;
                }
                SharedPreferences prefs = getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
                String currentPref = prefs.getString(KEY_SERVER_URL, null);
                if (currentPref != null && !currentPref.trim().isEmpty() && !isDefaultServerUrl(currentPref)) {
                    if (bridge != null && bridge.getWebView() != null) {
                        String currentUrl = bridge.getWebView().getUrl();
                        int progress = bridge.getWebView().getProgress();
                        if (progress < 20 || currentUrl == null || currentUrl.equals("about:blank") || currentUrl.startsWith("data:")) {
                            showServerUnreachableDialog(watchedDevUrl);
                        }
                    }
                }
            }, 6000);
        }
    }

    public void dismissGalaxyLoader() {
        runOnUiThread(() -> {
            if (galaxyLoaderView != null) {
                galaxyLoaderView.dismiss(null);
            }
            if (bridge != null && bridge.getWebView() != null) {
                bridge.getWebView().setBackgroundColor(Color.WHITE);
            }
            try {
                if (bridge != null) {
                    com.getcapacitor.PluginHandle splash = bridge.getPlugin("SplashScreen");
                    if (splash != null && splash.getInstance() != null) {
                        ((com.capacitorjs.plugins.splashscreen.SplashScreenPlugin) splash.getInstance()).hide(null);
                    }
                }
            } catch (Exception ignored) {}
        });
    }

    private boolean isInternalOrDevUrl(Uri uri) {
        if (uri == null) return false;
        String host = uri.getHost();
        if (host == null) return false;

        // Custom developer URL from preferences
        SharedPreferences prefs = getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        String customUrl = prefs.getString(KEY_SERVER_URL, null);
        if (customUrl != null && !customUrl.trim().isEmpty()) {
            try {
                Uri customUri = Uri.parse(customUrl.trim());
                if (host.equalsIgnoreCase(customUri.getHost())) {
                    return true;
                }
            } catch (Exception ignored) {}
        }

        // Production & Staging hostnames
        if (host.equalsIgnoreCase("business.samwad.geeksman.co.in") ||
            host.equalsIgnoreCase("staging.samwad.geeksman.co.in")) {
            return true;
        }

        // Local LAN, loopback, and emulator addresses
        return host.startsWith("192.168.") ||
               host.startsWith("10.") ||
               host.matches("^172\\.(1[6-9]|2[0-9]|3[0-1])\\..*") ||
               host.equals("10.0.2.2") ||
               host.equals("localhost") ||
               host.endsWith(".local");
    }

    private void setupConnectionErrorHandler() {
        if (this.bridge == null || this.bridge.getWebView() == null) return;

        WebView webView = this.bridge.getWebView();
        webView.setWebViewClient(new BridgeWebViewClient(this.bridge) {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (request != null && isInternalOrDevUrl(request.getUrl())) {
                    return false; // Keep inside WebView, DO NOT launch external browser
                }
                return super.shouldOverrideUrlLoading(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, String urlStr) {
                if (urlStr != null && isInternalOrDevUrl(Uri.parse(urlStr))) {
                    return false; // Keep inside WebView
                }
                return super.shouldOverrideUrlLoading(view, urlStr);
            }

            @Override
            public void onPageCommitVisible(WebView view, String url) {
                super.onPageCommitVisible(view, url);
                if (url != null && !url.equals("about:blank") && !url.startsWith("data:")) {
                    hasCustomLoadCompleted = true;
                    dismissGalaxyLoader();
                }
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                if (url != null && !url.equals("about:blank") && !url.startsWith("data:")) {
                    hasCustomLoadCompleted = true;
                    dismissGalaxyLoader();
                }
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                super.onReceivedError(view, request, error);
                if (error != null && error.getDescription() != null && error.getDescription().toString().contains("ERR_ABORTED")) {
                    return;
                }
                if (request != null && request.isForMainFrame()) {
                    runOnUiThread(() -> {
                        dismissGalaxyLoader();
                        handleMainFrameError(view, request.getUrl().toString());
                    });
                }
            }

            @SuppressWarnings("deprecation")
            @Override
            public void onReceivedError(WebView view, int errorCode, String description, String failingUrl) {
                super.onReceivedError(view, errorCode, description, failingUrl);
                if (errorCode == ERROR_UNKNOWN && description != null && description.contains("ERR_ABORTED")) {
                    return;
                }
                String currentUrl = view != null ? view.getUrl() : null;
                if (failingUrl != null && (failingUrl.equals(currentUrl) || currentUrl == null)) {
                    runOnUiThread(() -> {
                        dismissGalaxyLoader();
                        handleMainFrameError(view, failingUrl);
                    });
                }
            }

            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest request, android.webkit.WebResourceResponse errorResponse) {
                super.onReceivedHttpError(view, request, errorResponse);
                if (request != null && request.isForMainFrame() && errorResponse != null && errorResponse.getStatusCode() >= 400) {
                    runOnUiThread(() -> {
                        dismissGalaxyLoader();
                        handleMainFrameError(view, request.getUrl().toString());
                    });
                }
            }

            @Override
            public void onReceivedSslError(WebView view, android.webkit.SslErrorHandler handler, android.net.http.SslError error) {
                // For local development IP addresses using self-signed certs, proceed; otherwise show error
                if (error != null && error.getUrl() != null && isInternalOrDevUrl(Uri.parse(error.getUrl()))) {
                    handler.proceed();
                } else {
                    super.onReceivedSslError(view, handler, error);
                    runOnUiThread(() -> {
                        dismissGalaxyLoader();
                        showServerUnreachableDialog(error != null ? error.getUrl() : "SSL Error");
                    });
                }
            }
        });

        webView.setWebChromeClient(new BridgeWebChromeClient(this.bridge) {
            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                if (request == null) return;

                boolean needsAudio = false;
                boolean needsVideo = false;
                for (String resource : request.getResources()) {
                    if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource)) {
                        needsAudio = true;
                    } else if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(resource)) {
                        needsVideo = true;
                    }
                }

                if (!needsAudio && !needsVideo) {
                    runOnUiThread(() -> request.grant(request.getResources()));
                    return;
                }

                boolean hasAudio = !needsAudio || (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED);
                boolean hasVideo = !needsVideo || (ContextCompat.checkSelfPermission(MainActivity.this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED);

                if (hasAudio && hasVideo) {
                    runOnUiThread(() -> request.grant(request.getResources()));
                } else {
                    pendingPermissionRequest = request;
                    java.util.List<String> perms = new java.util.ArrayList<>();
                    if (needsAudio && !hasAudio) {
                        perms.add(Manifest.permission.RECORD_AUDIO);
                        perms.add(Manifest.permission.MODIFY_AUDIO_SETTINGS);
                    }
                    if (needsVideo && !hasVideo) {
                        perms.add(Manifest.permission.CAMERA);
                    }
                    ActivityCompat.requestPermissions(MainActivity.this, perms.toArray(new String[0]), REQUEST_CODE_PERMISSIONS);
                }
            }
        });
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        if (requestCode == REQUEST_CODE_PERMISSIONS && pendingPermissionRequest != null) {
            boolean audioOk = true;
            for (int i = 0; i < permissions.length; i++) {
                if (Manifest.permission.RECORD_AUDIO.equals(permissions[i]) && grantResults[i] != PackageManager.PERMISSION_GRANTED) {
                    audioOk = false;
                }
            }
            if (audioOk) {
                runOnUiThread(() -> {
                    if (pendingPermissionRequest != null) {
                        pendingPermissionRequest.grant(pendingPermissionRequest.getResources());
                        pendingPermissionRequest = null;
                    }
                });
            } else {
                runOnUiThread(() -> {
                    if (pendingPermissionRequest != null) {
                        pendingPermissionRequest.deny();
                        pendingPermissionRequest = null;
                    }
                });
            }
        }
    }

    private void handleMainFrameError(WebView view, String failedUrl) {
        if (isFinishing() || isDestroyed()) return;

        SharedPreferences prefs = getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        String customUrl = prefs.getString(KEY_SERVER_URL, null);

        // If a non-default custom dev server was configured and failed, show dialog
        if (customUrl != null && !customUrl.trim().isEmpty() && !isDefaultServerUrl(customUrl)) {
            try {
                Uri customUri = Uri.parse(customUrl.trim());
                if (failedUrl != null && customUri.getHost() != null && failedUrl.contains(customUri.getHost())) {
                    showServerUnreachableDialog(failedUrl);
                    return;
                }
            } catch (Exception ignored) {}
        }

        // For production remote URLs, Service Worker (sw.js) or WebView cache handles offline gracefully.
        // We do not show an error dialog or redirect to avoid breaking origin boundary.
    }

    private void showServerUnreachableDialog(String failedUrl) {
        if (isFinishing() || isDestroyed() || isServerDialogShowing) return;

        dismissGalaxyLoader();

        SharedPreferences prefs = getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        String customUrl = prefs.getString(KEY_SERVER_URL, null);
        boolean hasCustom = customUrl != null && !customUrl.trim().isEmpty() && !isDefaultServerUrl(customUrl);
        if (!hasCustom) {
            // Never show Server Unreachable dialog for production users without a custom dev server
            return;
        }

        isServerDialogShowing = true;
        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        builder.setTitle("Server Unreachable");
        builder.setMessage("Could not connect to:\n" + failedUrl + "\n\nIs your local development server running on the network?");

        builder.setPositiveButton("Retry", (dialog, which) -> {
            hasCustomLoadCompleted = false;
            if (bridge != null && bridge.getWebView() != null) {
                bridge.getWebView().reload();
            }
        });

        if (hasCustom) {
            builder.setNeutralButton("Reset Production", (dialog, which) -> {
                prefs.edit().remove(KEY_SERVER_URL).apply();
                String defaultUrl = bridge != null ? bridge.getServerUrl() : DEFAULT_PROD_URL;
                if (bridge != null && bridge.getWebView() != null) {
                    bridge.getWebView().loadUrl(defaultUrl);
                }
            });
        }

        builder.setNegativeButton("Dismiss", null);
        AlertDialog dialog = builder.create();
        dialog.setOnDismissListener(d -> isServerDialogShowing = false);
        dialog.show();
    }

    /**
     * Suppress Android native floating selection ActionMode popup so in-app unified
     * formatting and clipboard action pill handles selection cleanly without UI collision.
     */
    @Override
    public ActionMode onWindowStartingActionMode(ActionMode.Callback callback, int type) {
        if (type == ActionMode.TYPE_FLOATING) {
            ActionMode.Callback emptyCallback = new ActionMode.Callback() {
                @Override
                public boolean onCreateActionMode(ActionMode mode, Menu menu) {
                    return false;
                }
                @Override
                public boolean onPrepareActionMode(ActionMode mode, Menu menu) {
                    return false;
                }
                @Override
                public boolean onActionItemClicked(ActionMode mode, MenuItem item) {
                    return false;
                }
                @Override
                public void onDestroyActionMode(ActionMode mode) {}
            };
            return super.onWindowStartingActionMode(emptyCallback, type);
        }
        return super.onWindowStartingActionMode(callback, type);
    }

    @Override
    public void onActionModeStarted(ActionMode mode) {
        if (mode != null && mode.getType() == ActionMode.TYPE_FLOATING) {
            mode.finish();
        }
        super.onActionModeStarted(mode);
    }
}
