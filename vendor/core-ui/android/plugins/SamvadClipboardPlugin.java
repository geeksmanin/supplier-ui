package com.geeksmanos.samvad;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "SamvadClipboard")
public class SamvadClipboardPlugin extends Plugin {

    @PluginMethod
    public void write(PluginCall call) {
        final String text = call.getString("string", "");
        if (getBridge() == null) {
            call.reject("Bridge unavailable");
            return;
        }
        getBridge().executeOnMainThread(() -> {
            try {
                ClipboardManager clipboard = (ClipboardManager) getContext().getSystemService(Context.CLIPBOARD_SERVICE);
                if (clipboard == null) {
                    call.reject("ClipboardManager unavailable");
                    return;
                }
                ClipData clip = ClipData.newPlainText("samvad", text != null ? text : "");
                clipboard.setPrimaryClip(clip);
                call.resolve();
            } catch (Exception e) {
                call.reject("Failed to write clipboard: " + e.getMessage(), e);
            }
        });
    }

    @PluginMethod
    public void read(PluginCall call) {
        if (getBridge() == null) {
            call.reject("Bridge unavailable");
            return;
        }
        getBridge().executeOnMainThread(() -> {
            try {
                ClipboardManager clipboard = (ClipboardManager) getContext().getSystemService(Context.CLIPBOARD_SERVICE);
                JSObject ret = new JSObject();
                ret.put("value", "");
                ret.put("html", "");
                ret.put("type", "text/plain");
                if (clipboard != null && clipboard.hasPrimaryClip()) {
                    ClipData clip = clipboard.getPrimaryClip();
                    if (clip != null && clip.getItemCount() > 0) {
                        ClipData.Item item = clip.getItemAt(0);
                        if (item != null) {
                            CharSequence coerced = item.coerceToText(getContext());
                            if (coerced != null) {
                                ret.put("value", coerced.toString());
                            }
                            String htmlText = item.getHtmlText();
                            if (htmlText != null) {
                                ret.put("html", htmlText);
                            }
                        }
                    }
                }
                call.resolve(ret);
            } catch (Exception e) {
                call.reject("Failed to read clipboard: " + e.getMessage(), e);
            }
        });
    }
}
