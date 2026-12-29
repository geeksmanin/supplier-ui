package com.geeksman.coreui.scanner;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.IntentSenderRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.mlkit.vision.documentscanner.GmsDocumentScanner;
import com.google.mlkit.vision.documentscanner.GmsDocumentScannerOptions;
import com.google.mlkit.vision.documentscanner.GmsDocumentScanning;
import com.google.mlkit.vision.documentscanner.GmsDocumentScanningResult;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.util.List;

@CapacitorPlugin(name = "SamvadDocScanner")
public class DocumentScannerPlugin extends Plugin {
    private ActivityResultLauncher<IntentSenderRequest> scannerLauncher;
    private PluginCall pendingCall;

    @Override
    public void load() {
        super.load();
        if (getActivity() != null) {
            scannerLauncher = getActivity().registerForActivityResult(
                new ActivityResultContracts.StartIntentSenderForResult(),
                result -> {
                    PluginCall call = pendingCall;
                    pendingCall = null;
                    if (call == null) return;

                    if (result.getResultCode() == Activity.RESULT_CANCELED) {
                        JSObject ret = new JSObject();
                        ret.put("cancelled", true);
                        ret.put("pages", new JSArray());
                        call.resolve(ret);
                        return;
                    }

                    if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
                        call.reject("Document scan failed with result code " + result.getResultCode());
                        return;
                    }

                    handleScanIntentResult(call, result.getData());
                }
            );
        }
    }

    @PluginMethod
    public void scanDocument(PluginCall call) {
        Activity activity = getActivity();
        if (activity == null || scannerLauncher == null) {
            call.reject("MLKIT_UNAVAILABLE: Activity or launcher unavailable");
            return;
        }

        if (pendingCall != null) {
            call.reject("A document scan is already in progress");
            return;
        }

        int pageLimit = call.getInt("pageLimit", 10);
        if (pageLimit < 1) pageLimit = 1;
        if (pageLimit > 20) pageLimit = 20;

        GmsDocumentScannerOptions options = new GmsDocumentScannerOptions.Builder()
            .setGalleryImportAllowed(true)
            .setPageLimit(pageLimit)
            .setResultFormats(GmsDocumentScannerOptions.RESULT_FORMAT_JPEG)
            .setScannerMode(GmsDocumentScannerOptions.SCANNER_MODE_FULL)
            .build();

        pendingCall = call;
        GmsDocumentScanner scanner = GmsDocumentScanning.getClient(options);
        scanner.getStartScanIntent(activity)
            .addOnSuccessListener(intentSender -> {
                try {
                    scannerLauncher.launch(new IntentSenderRequest.Builder(intentSender).build());
                } catch (Exception e) {
                    pendingCall = null;
                    call.reject("MLKIT_UNAVAILABLE: " + e.getMessage(), e);
                }
            })
            .addOnFailureListener(e -> {
                pendingCall = null;
                call.reject("MLKIT_UNAVAILABLE: " + e.getMessage(), e);
            });
    }

    private void handleScanIntentResult(PluginCall call, Intent data) {
        GmsDocumentScanningResult scanResult = GmsDocumentScanningResult.fromActivityResultIntent(data);
        if (scanResult == null || scanResult.getPages() == null) {
            JSObject ret = new JSObject();
            ret.put("cancelled", true);
            ret.put("pages", new JSArray());
            call.resolve(ret);
            return;
        }

        JSArray pagesArray = new JSArray();
        List<GmsDocumentScanningResult.Page> pages = scanResult.getPages();
        long now = System.currentTimeMillis();

        for (int i = 0; i < pages.size(); i++) {
            Uri imageUri = pages.get(i).getImageUri();
            if (imageUri == null) continue;
            try (InputStream is = getContext().getContentResolver().openInputStream(imageUri)) {
                if (is == null) continue;
                ByteArrayOutputStream baos = new ByteArrayOutputStream();
                byte[] buffer = new byte[8192];
                int read;
                while ((read = is.read(buffer)) != -1) {
                    baos.write(buffer, 0, read);
                }
                String base64 = Base64.encodeToString(baos.toByteArray(), Base64.NO_WRAP);
                JSObject pageObj = new JSObject();
                pageObj.put("base64", base64);
                pageObj.put("mimeType", "image/jpeg");
                pageObj.put("name", "invoice-scan-" + now + "-" + (i + 1) + ".jpg");
                pagesArray.put(pageObj);
            } catch (Exception e) {
                call.reject("Failed to read scanned page: " + e.getMessage(), e);
                return;
            }
        }

        JSObject ret = new JSObject();
        ret.put("cancelled", false);
        ret.put("pages", pagesArray);
        call.resolve(ret);
    }
}
