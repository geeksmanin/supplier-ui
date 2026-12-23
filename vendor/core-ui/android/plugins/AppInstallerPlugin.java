package com.geeksmanos.samvad;

import android.content.Context;
import android.content.Intent;
import android.content.pm.InstallSourceInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;

/**
 * AppInstallerPlugin
 *
 * Native Capacitor plugin that launches the Android Package Installer
 * for a downloaded APK file using FileProvider (required for Android 7+).
 *
 * Registration: Add @CapacitorPlugin to MainActivity via registerPlugin(AppInstallerPlugin.class)
 */
@CapacitorPlugin(name = "AppInstaller")
public class AppInstallerPlugin extends Plugin {

    @PluginMethod
    public void getInstallSource(PluginCall call) {
        JSObject ret = new JSObject();
        String installerPackage = "";
        try {
            Context ctx = getContext();
            if (ctx != null) {
                PackageManager pm = ctx.getPackageManager();
                String pkgName = ctx.getPackageName();
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    InstallSourceInfo info = pm.getInstallSourceInfo(pkgName);
                    if (info != null && info.getInstallingPackageName() != null) {
                        installerPackage = info.getInstallingPackageName();
                    }
                } else {
                    @SuppressWarnings("deprecation")
                    String legacyInstaller = pm.getInstallerPackageName(pkgName);
                    if (legacyInstaller != null) {
                        installerPackage = legacyInstaller;
                    }
                }
            }
        } catch (Exception ignored) {
            installerPackage = "";
        }
        ret.put("installerPackage", installerPackage);
        ret.put("isPlayStore", "com.android.vending".equals(installerPackage));
        call.resolve(ret);
    }

    @PluginMethod
    public void installApk(PluginCall call) {
        String filePath = call.getString("filePath");

        if (filePath == null || filePath.isEmpty()) {
            call.reject("filePath is required");
            return;
        }

        try {
            // Strip file:// prefix if present
            if (filePath.startsWith("file://")) {
                filePath = filePath.substring(7);
            }

            File apkFile = new File(filePath);
            if (!apkFile.exists()) {
                call.reject("APK file not found at: " + filePath);
                return;
            }

            Uri apkUri;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) {
                // Android 7+ requires FileProvider for install intents
                String authority = getContext().getPackageName() + ".fileprovider";
                apkUri = FileProvider.getUriForFile(getContext(), authority, apkFile);
            } else {
                apkUri = Uri.fromFile(apkFile);
            }

            Intent installIntent = new Intent(Intent.ACTION_VIEW);
            installIntent.setDataAndType(apkUri, "application/vnd.android.package-archive");
            installIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

            getContext().startActivity(installIntent);
            call.resolve();
        } catch (Exception e) {
            call.reject("Failed to launch APK installer: " + e.getMessage(), e);
        }
    }
}
