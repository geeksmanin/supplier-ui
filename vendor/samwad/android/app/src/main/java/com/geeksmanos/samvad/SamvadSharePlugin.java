package com.geeksmanos.samvad;

import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.util.Base64;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.Set;
import org.json.JSONObject;

@CapacitorPlugin(name = "SamvadShare")
public class SamvadSharePlugin extends Plugin {

    private static final String SHARE_CACHE_DIR = "samvad_share";
    private static final int CONNECT_TIMEOUT_MS = 10000;
    private static final int READ_TIMEOUT_MS = 20000;

    @PluginMethod
    public void isAvailable(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("available", true);
        Context ctx = getContext();
        if (ctx != null) {
            PackageManager pm = ctx.getPackageManager();
            ret.put("whatsappInstalled", isPackageInstalled(pm, "com.whatsapp"));
            ret.put("whatsappBusinessInstalled", isPackageInstalled(pm, "com.whatsapp.w4b"));
        }
        call.resolve(ret);
    }

    @PluginMethod
    public void share(PluginCall call) {
        final String text = call.getString("text", "");
        final String title = call.getString("title", "Share");
        final String targetPackage = call.getString("targetPackage", "");
        final boolean copyTextToClipboard = Boolean.TRUE.equals(call.getBoolean("copyTextToClipboard", false));
        final JSArray filesArray = call.getArray("files");

        final Context ctx = getContext();
        if (ctx == null || getActivity() == null) {
            call.reject("Android context unavailable");
            return;
        }

        new Thread(() -> {
            try {
                File shareDir = new File(ctx.getCacheDir(), SHARE_CACHE_DIR);
                if (!shareDir.exists()) {
                    shareDir.mkdirs();
                }
                cleanupOldShareFiles(shareDir);

                ArrayList<Uri> uris = new ArrayList<>();
                ArrayList<String> mimeTypes = new ArrayList<>();
                String authority = ctx.getPackageName() + ".fileprovider";

                if (filesArray != null) {
                    for (int i = 0; i < filesArray.length(); i++) {
                        JSONObject item = filesArray.optJSONObject(i);
                        if (item == null) continue;

                        String base64Data = item.optString("base64", "");
                        String fileUrl = item.optString("url", "");
                        String mimeType = item.optString("mimeType", "application/octet-stream");
                        String rawName = item.optString("fileName", "");

                        String safeName = sanitizeFileName(rawName, i, mimeType);
                        File outFile = new File(shareDir, System.currentTimeMillis() + "_" + i + "_" + safeName);

                        boolean wrote = false;
                        if (!base64Data.isEmpty()) {
                            wrote = writeBase64ToFile(base64Data, outFile);
                        } else if (!fileUrl.isEmpty() && (fileUrl.startsWith("http://") || fileUrl.startsWith("https://"))) {
                            wrote = downloadUrlToFile(fileUrl, outFile);
                        }

                        if (wrote && outFile.exists() && outFile.length() > 0) {
                            Uri contentUri = FileProvider.getUriForFile(ctx, authority, outFile);
                            uris.add(contentUri);
                            mimeTypes.add(mimeType != null && !mimeType.isEmpty() ? mimeType : "application/octet-stream");
                        }
                    }
                }

                final String cleanText = text != null ? text : "";
                if (uris.isEmpty() && cleanText.trim().isEmpty()) {
                    call.reject("Nothing to share");
                    return;
                }

                getActivity().runOnUiThread(() -> {
                    try {
                        boolean textCopied = false;
                        boolean shouldCopyText = !cleanText.trim().isEmpty() && !uris.isEmpty() && (
                            copyTextToClipboard ||
                            "com.whatsapp.w4b".equals(targetPackage) ||
                            uris.size() > 1
                        );
                        if (shouldCopyText) {
                            ClipboardManager clipboard = (ClipboardManager) ctx.getSystemService(Context.CLIPBOARD_SERVICE);
                            if (clipboard != null) {
                                clipboard.setPrimaryClip(ClipData.newPlainText("Samvad Message", cleanText));
                                textCopied = true;
                            }
                        }

                        Intent shareIntent = buildShareIntent(cleanText, uris, mimeTypes);
                        String usedPackage = "";

                        if (targetPackage != null && !targetPackage.isEmpty() && isPackageInstalled(ctx.getPackageManager(), targetPackage)) {
                            shareIntent.setPackage(targetPackage);
                            usedPackage = targetPackage;
                            try {
                                getActivity().startActivity(shareIntent);
                            } catch (ActivityNotFoundException ex) {
                                shareIntent.setPackage(null);
                                usedPackage = "";
                                getActivity().startActivity(Intent.createChooser(shareIntent, title));
                            }
                        } else {
                            getActivity().startActivity(Intent.createChooser(shareIntent, title));
                        }

                        JSObject ret = new JSObject();
                        ret.put("shared", true);
                        ret.put("fileCount", uris.size());
                        ret.put("targetPackage", usedPackage);
                        ret.put("textCopiedToClipboard", textCopied);
                        call.resolve(ret);
                    } catch (Exception e) {
                        call.reject("Failed to launch share intent: " + e.getMessage(), e);
                    }
                });
            } catch (Exception e) {
                call.reject("Failed to prepare shared files: " + e.getMessage(), e);
            }
        }).start();
    }

    private static Intent buildShareIntent(String text, ArrayList<Uri> uris, ArrayList<String> mimeTypes) {
        Intent intent;
        if (uris.isEmpty()) {
            intent = new Intent(Intent.ACTION_SEND);
            intent.setType("text/plain");
            intent.putExtra(Intent.EXTRA_TEXT, text);
            return intent;
        }

        if (uris.size() == 1) {
            Uri uri = uris.get(0);
            intent = new Intent(Intent.ACTION_SEND);
            intent.setType(mimeTypes.get(0));
            intent.putExtra(Intent.EXTRA_STREAM, uri);
            if (!text.isEmpty()) {
                intent.putExtra(Intent.EXTRA_TEXT, text);
            }
            intent.setClipData(ClipData.newRawUri("", uri));
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            return intent;
        }

        intent = new Intent(Intent.ACTION_SEND_MULTIPLE);
        intent.setType(resolveCommonMimeType(mimeTypes));
        intent.putParcelableArrayListExtra(Intent.EXTRA_STREAM, uris);
        if (!text.isEmpty()) {
            intent.putExtra(Intent.EXTRA_TEXT, text);
        }
        ClipData clipData = ClipData.newRawUri("", uris.get(0));
        for (int i = 1; i < uris.size(); i++) {
            clipData.addItem(new ClipData.Item(uris.get(i)));
        }
        intent.setClipData(clipData);
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        return intent;
    }

    private static String resolveCommonMimeType(ArrayList<String> mimeTypes) {
        if (mimeTypes.isEmpty()) return "*/*";
        Set<String> topLevels = new HashSet<>();
        for (String mt : mimeTypes) {
            int slash = mt.indexOf('/');
            topLevels.add(slash > 0 ? mt.substring(0, slash) : "*");
        }
        if (topLevels.size() == 1) {
            String top = topLevels.iterator().next();
            if (!"*".equals(top)) {
                return top + "/*";
            }
        }
        return "*/*";
    }

    private static boolean writeBase64ToFile(String base64Input, File outFile) {
        try {
            String payload = base64Input;
            int commaIdx = payload.indexOf(',');
            if (payload.startsWith("data:") && commaIdx >= 0) {
                payload = payload.substring(commaIdx + 1);
            }
            byte[] decoded = Base64.decode(payload, Base64.DEFAULT);
            try (FileOutputStream fos = new FileOutputStream(outFile)) {
                fos.write(decoded);
            }
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private static boolean downloadUrlToFile(String urlString, File outFile) {
        HttpURLConnection conn = null;
        try {
            URL url = new URL(urlString);
            conn = (HttpURLConnection) url.openConnection();
            conn.setConnectTimeout(CONNECT_TIMEOUT_MS);
            conn.setReadTimeout(READ_TIMEOUT_MS);
            conn.setInstanceFollowRedirects(true);
            int code = conn.getResponseCode();
            if (code < 200 || code >= 300) {
                return false;
            }
            try (InputStream is = conn.getInputStream(); FileOutputStream fos = new FileOutputStream(outFile)) {
                byte[] buf = new byte[8192];
                int len;
                while ((len = is.read(buf)) > 0) {
                    fos.write(buf, 0, len);
                }
            }
            return true;
        } catch (Exception e) {
            return false;
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private static String sanitizeFileName(String rawName, int index, String mimeType) {
        String name = rawName != null ? rawName.replaceAll("[^a-zA-Z0-9._-]", "_") : "";
        if (name.isEmpty()) {
            String ext = "bin";
            if (mimeType != null && mimeType.contains("/")) {
                String sub = mimeType.substring(mimeType.indexOf('/') + 1).split(";")[0].trim();
                if (!sub.isEmpty() && !"*".equals(sub)) {
                    ext = "jpeg".equals(sub) ? "jpg" : sub;
                }
            }
            name = "attachment_" + (index + 1) + "." + ext;
        }
        return name;
    }

    private static void cleanupOldShareFiles(File dir) {
        File[] files = dir.listFiles();
        if (files == null) return;
        long cutoff = System.currentTimeMillis() - 3600_000L;
        for (File f : files) {
            if (f.isFile() && f.lastModified() < cutoff) {
                //noinspection ResultOfMethodCallIgnored
                f.delete();
            }
        }
    }

    private static boolean isPackageInstalled(PackageManager pm, String packageName) {
        if (pm == null || packageName == null || packageName.isEmpty()) return false;
        try {
            pm.getPackageInfo(packageName, 0);
            return true;
        } catch (PackageManager.NameNotFoundException e) {
            return false;
        }
    }
}
