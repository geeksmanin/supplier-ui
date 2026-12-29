package com.geeksmanos.samvad;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/**
 * WebBundlePlugin
 *
 * Manages local OTA web bundle extraction, SHA-256 verification, atomic switching,
 * and automatic boot-failure rollback on Android Capacitor WebView.
 */
@CapacitorPlugin(name = "WebBundle")
public class WebBundlePlugin extends Plugin {
    private static final String PREF_NAME = "GeeksmanWebBundle";
    private static final String KEY_ACTIVE_SHA = "active_sha";
    private static final String KEY_ACTIVE_PATH = "active_path";
    private static final String KEY_PREV_SHA = "prev_sha";
    private static final String KEY_PREV_PATH = "prev_path";
    private static final String KEY_PENDING_SHA = "pending_sha";
    private static final String KEY_BOOT_VERIFIED = "boot_verified";
    private static final String KEY_APK_VERSION_CODE = "apk_version_code";
    private static final String BUNDLES_DIR = "web-bundles";

    private static final ExecutorService executor = Executors.newSingleThreadExecutor();

    private static long getInstalledVersionCode(Context context) {
        try {
            PackageInfo pInfo = context.getPackageManager().getPackageInfo(context.getPackageName(), 0);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                return pInfo.getLongVersionCode();
            }
            @SuppressWarnings("deprecation")
            long code = pInfo.versionCode;
            return code;
        } catch (Exception ignored) {
            return -1L;
        }
    }

    /**
     * Resolves the local filesystem directory for the active OTA web bundle,
     * rolling back automatically if the previous pending bundle failed to boot.
     */
    public static String resolveActiveBundlePath(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        long currentVersionCode = getInstalledVersionCode(context);
        long savedVersionCode = prefs.getLong(KEY_APK_VERSION_CODE, -1L);
        if (currentVersionCode > 0 && savedVersionCode != currentVersionCode) {
            prefs.edit()
                .remove(KEY_ACTIVE_PATH)
                .remove(KEY_ACTIVE_SHA)
                .remove(KEY_PREV_PATH)
                .remove(KEY_PREV_SHA)
                .remove(KEY_PENDING_SHA)
                .putBoolean(KEY_BOOT_VERIFIED, true)
                .putLong(KEY_APK_VERSION_CODE, currentVersionCode)
                .apply();
            return null;
        }
        String activePath = prefs.getString(KEY_ACTIVE_PATH, null);
        String pendingSha = prefs.getString(KEY_PENDING_SHA, null);
        boolean bootVerified = prefs.getBoolean(KEY_BOOT_VERIFIED, true);

        if (pendingSha != null && !pendingSha.isEmpty() && !bootVerified) {
            // Previous pending OTA bundle never called markBundleBooted() — roll back
            String prevPath = prefs.getString(KEY_PREV_PATH, null);
            String prevSha = prefs.getString(KEY_PREV_SHA, "");
            SharedPreferences.Editor ed = prefs.edit();
            if (prevPath != null && new File(prevPath, "index.html").isFile()) {
                ed.putString(KEY_ACTIVE_PATH, prevPath);
                ed.putString(KEY_ACTIVE_SHA, prevSha);
            } else {
                ed.remove(KEY_ACTIVE_PATH);
                ed.remove(KEY_ACTIVE_SHA);
            }
            ed.remove(KEY_PENDING_SHA);
            ed.putBoolean(KEY_BOOT_VERIFIED, true);
            ed.apply();
            activePath = prefs.getString(KEY_ACTIVE_PATH, null);
        } else if (pendingSha != null && !pendingSha.isEmpty()) {
            // Mark boot_verified=false until JS calls markBundleBooted()
            prefs.edit().putBoolean(KEY_BOOT_VERIFIED, false).apply();
        }

        if (activePath != null && new File(activePath, "index.html").isFile()) {
            return activePath;
        }
        return null;
    }

    @PluginMethod
    public void getStatus(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        String activeSha = prefs.getString(KEY_ACTIVE_SHA, "");
        String activePath = prefs.getString(KEY_ACTIVE_PATH, "");
        boolean isCustom = activePath != null && !activePath.isEmpty() && new File(activePath, "index.html").isFile();

        JSObject ret = new JSObject();
        ret.put("activeSha", isCustom ? activeSha : "");
        ret.put("activePath", isCustom ? activePath : "");
        ret.put("isCustomBundle", isCustom);
        call.resolve(ret);
    }

    @PluginMethod
    public void markBundleBooted(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        prefs.edit()
            .remove(KEY_PENDING_SHA)
            .putBoolean(KEY_BOOT_VERIFIED, true)
            .apply();
        call.resolve();
    }

    @PluginMethod
    public void downloadAndStageBundle(PluginCall call) {
        String urlStr = call.getString("url", "");
        String expectedSha = call.getString("sha256", "").trim().toLowerCase();
        if (urlStr == null || urlStr.isEmpty() || expectedSha.isEmpty()) {
            call.reject("url and sha256 are required");
            return;
        }

        executor.execute(() -> {
            File tmpZip = null;
            try {
                String shortSha = expectedSha.length() >= 12 ? expectedSha.substring(0, 12) : expectedSha;
                File bundlesRoot = new File(getContext().getFilesDir(), BUNDLES_DIR);
                if (!bundlesRoot.exists()) {
                    bundlesRoot.mkdirs();
                }

                File targetDir = new File(bundlesRoot, shortSha);
                // Already staged on disk?
                if (new File(targetDir, "index.html").isFile()) {
                    activateStagedDir(expectedSha, targetDir);
                    JSObject ret = new JSObject();
                    ret.put("sha256", expectedSha);
                    ret.put("path", targetDir.getAbsolutePath());
                    ret.put("cached", true);
                    call.resolve(ret);
                    return;
                }

                tmpZip = File.createTempFile("bundle-" + shortSha + "-", ".zip", getContext().getCacheDir());
                emitProgress("downloading", 0, 0);
                String actualSha = downloadFileWithSha256(urlStr, tmpZip, (downloaded, total) -> emitProgress("downloading", downloaded, total));
                emitProgress("verifying", tmpZip.length(), tmpZip.length());
                if (!actualSha.equalsIgnoreCase(expectedSha)) {
                    throw new IOException("SHA-256 mismatch: expected " + expectedSha + ", got " + actualSha);
                }

                emitProgress("extracting", tmpZip.length(), tmpZip.length());
                File stagingDir = new File(bundlesRoot, shortSha + ".staging");
                deleteRecursive(stagingDir);
                unzipSafely(tmpZip, stagingDir);

                if (!new File(stagingDir, "index.html").isFile()) {
                    deleteRecursive(stagingDir);
                    throw new IOException("Extracted bundle missing index.html");
                }

                deleteRecursive(targetDir);
                if (!stagingDir.renameTo(targetDir)) {
                    throw new IOException("Failed to finalize bundle directory");
                }

                activateStagedDir(expectedSha, targetDir);
                pruneOldBundles(bundlesRoot);
                emitProgress("ready", tmpZip.length(), tmpZip.length());

                JSObject ret = new JSObject();
                ret.put("sha256", expectedSha);
                ret.put("path", targetDir.getAbsolutePath());
                ret.put("cached", false);
                call.resolve(ret);
            } catch (Exception e) {
                call.reject("Bundle download/stage failed: " + e.getMessage(), e);
            } finally {
                if (tmpZip != null && tmpZip.exists()) {
                    //noinspection ResultOfMethodCallIgnored
                    tmpZip.delete();
                }
            }
        });
    }

    @PluginMethod
    public void applyAndReload(PluginCall call) {
        SharedPreferences prefs = getContext().getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        String activePath = prefs.getString(KEY_ACTIVE_PATH, null);
        if (activePath == null || !new File(activePath, "index.html").isFile()) {
            call.reject("No valid staged bundle to apply");
            return;
        }
        getActivity().runOnUiThread(() -> {
            if (getBridge() != null) {
                getBridge().setServerBasePath(activePath);
            }
            call.resolve();
        });
    }

    private void activateStagedDir(String sha256, File targetDir) {
        SharedPreferences prefs = getContext().getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        String curPath = prefs.getString(KEY_ACTIVE_PATH, null);
        String curSha = prefs.getString(KEY_ACTIVE_SHA, "");

        SharedPreferences.Editor ed = prefs.edit();
        if (curPath != null && !curPath.equals(targetDir.getAbsolutePath())) {
            ed.putString(KEY_PREV_PATH, curPath);
            ed.putString(KEY_PREV_SHA, curSha);
        }
        ed.putString(KEY_ACTIVE_PATH, targetDir.getAbsolutePath());
        ed.putString(KEY_ACTIVE_SHA, sha256);
        ed.putString(KEY_PENDING_SHA, sha256);
        ed.putBoolean(KEY_BOOT_VERIFIED, true);
        ed.apply();
    }

    private void pruneOldBundles(File bundlesRoot) {
        SharedPreferences prefs = getContext().getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        String activePath = prefs.getString(KEY_ACTIVE_PATH, "");
        String prevPath = prefs.getString(KEY_PREV_PATH, "");
        File[] children = bundlesRoot.listFiles();
        if (children == null) return;
        for (File f : children) {
            String abs = f.getAbsolutePath();
            if (!abs.equals(activePath) && !abs.equals(prevPath)) {
                deleteRecursive(f);
            }
        }
    }

    private interface ProgressListener {
        void onProgress(long downloadedBytes, long totalBytes);
    }

    private void emitProgress(String stage, long downloadedBytes, long totalBytes) {
        int percent = totalBytes > 0 ? (int) Math.min(100, (downloadedBytes * 100L) / totalBytes) : 0;
        JSObject ev = new JSObject();
        ev.put("stage", stage);
        ev.put("downloadedBytes", downloadedBytes);
        ev.put("totalBytes", totalBytes);
        ev.put("percent", percent);
        notifyListeners("bundleDownloadProgress", ev);
    }

    private static String downloadFileWithSha256(String urlStr, File destFile, ProgressListener listener) throws Exception {
        URL url = new URL(urlStr);
        HttpURLConnection conn = (HttpURLConnection) url.openConnection();
        conn.setConnectTimeout(15000);
        conn.setReadTimeout(60000);
        conn.setInstanceFollowRedirects(true);
        int code = conn.getResponseCode();
        if (code < 200 || code >= 300) {
            throw new IOException("HTTP " + code + " downloading bundle");
        }

        long totalBytes = conn.getContentLengthLong();
        long downloadedBytes = 0;
        long lastEmitMs = 0;

        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        try (InputStream in = new BufferedInputStream(conn.getInputStream());
             FileOutputStream out = new FileOutputStream(destFile)) {
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) != -1) {
                digest.update(buf, 0, n);
                out.write(buf, 0, n);
                downloadedBytes += n;
                long now = System.currentTimeMillis();
                if (listener != null && (now - lastEmitMs >= 150 || (totalBytes > 0 && downloadedBytes >= totalBytes))) {
                    lastEmitMs = now;
                    listener.onProgress(downloadedBytes, totalBytes);
                }
            }
        } finally {
            conn.disconnect();
        }

        byte[] hash = digest.digest();
        StringBuilder sb = new StringBuilder(hash.length * 2);
        for (byte b : hash) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }

    private static void unzipSafely(File zipFile, File destDir) throws IOException {
        if (!destDir.exists()) {
            destDir.mkdirs();
        }
        String canonicalDest = destDir.getCanonicalPath() + File.separator;
        try (ZipInputStream zis = new ZipInputStream(new BufferedInputStream(new FileInputStream(zipFile)))) {
            ZipEntry entry;
            byte[] buf = new byte[16384];
            while ((entry = zis.getNextEntry()) != null) {
                File outFile = new File(destDir, entry.getName());
                String canonicalOut = outFile.getCanonicalPath();
                if (!canonicalOut.startsWith(canonicalDest)) {
                    throw new IOException("Blocked zip path traversal: " + entry.getName());
                }
                if (entry.isDirectory()) {
                    outFile.mkdirs();
                } else {
                    File parent = outFile.getParentFile();
                    if (parent != null && !parent.exists()) {
                        parent.mkdirs();
                    }
                    try (FileOutputStream fos = new FileOutputStream(outFile)) {
                        int n;
                        while ((n = zis.read(buf)) != -1) {
                            fos.write(buf, 0, n);
                        }
                    }
                }
                zis.closeEntry();
            }
        }
    }

    private static void deleteRecursive(File file) {
        if (file == null || !file.exists()) return;
        if (file.isDirectory()) {
            File[] children = file.listFiles();
            if (children != null) {
                for (File child : children) {
                    deleteRecursive(child);
                }
            }
        }
        //noinspection ResultOfMethodCallIgnored
        file.delete();
    }
}
