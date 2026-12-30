mod store_update;
mod web_bundle;

use std::process::Command;
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Manager, WebviewWindow, WebviewWindowBuilder, WindowEvent,
};

const DESKTOP_RUNTIME_CONFIG_JSON: &str = include_str!("../desktop-runtime-config.json");

/// Triggers the native OS print dialog for the active webview window.
#[tauri::command]
fn print_window(window: WebviewWindow) -> Result<(), String> {
    window.print().map_err(|e| format!("Failed to print: {e}"))
}

/// Copies one or more local file/image paths to the OS clipboard so they can be
/// pasted together into external apps such as WhatsApp Desktop.
#[tauri::command]
fn share_files_to_clipboard(paths: Vec<String>) -> Result<(), String> {
    if paths.is_empty() {
        return Err("No file paths provided".to_string());
    }

    #[cfg(target_os = "windows")]
    {
        let escaped: Vec<String> = paths
            .iter()
            .map(|p| format!("'{}'", p.replace('\'', "''")))
            .collect();
        let ps_array = escaped.join(", ");
        let script = format!("Set-Clipboard -Path @({ps_array})");

        let status = Command::new("powershell")
            .args(["-NoProfile", "-NonInteractive", "-Command", &script])
            .status()
            .map_err(|e| format!("Failed to invoke PowerShell: {e}"))?;

        if !status.success() {
            return Err("PowerShell Set-Clipboard failed".to_string());
        }
        Ok(())
    }

    #[cfg(not(target_os = "windows"))]
    {
        let _ = paths;
        Err("Multi-file clipboard sharing is only implemented for Windows".to_string())
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_sql::Builder::default().build())
        .register_uri_scheme_protocol("appbundle", |ctx, request| {
            web_bundle::handle_appbundle_protocol(ctx.app_handle(), request)
        })
        .setup(|app| {
            // Run startup rollback check for staged OTA bundles before navigating WebView
            let _ = web_bundle::resolve_active_bundle_dir(app.handle());

            #[cfg(target_os = "windows")]
            let appbundle_origin = "http://appbundle.localhost/";
            #[cfg(not(target_os = "windows"))]
            let appbundle_origin = "appbundle://localhost/";

            #[cfg(not(dev))]
            let init_script = format!(
                "window.__GEEKSMAN_DESKTOP_CONFIG__ = {};\n(function(){{try{{var h=(window.location.hostname||'').toLowerCase();if(h==='tauri.localhost'||window.location.protocol==='tauri:'){{window.location.replace('{}'+(window.location.hash||''));}}}}catch(e){{}}}})();",
                DESKTOP_RUNTIME_CONFIG_JSON.trim(),
                appbundle_origin
            );
            #[cfg(dev)]
            let init_script = format!(
                "window.__GEEKSMAN_DESKTOP_CONFIG__ = {};",
                DESKTOP_RUNTIME_CONFIG_JSON.trim()
            );
            if app.get_webview_window("main").is_none() {
                if let Some(win_cfg) = app.config().app.windows.first().cloned() {
                    WebviewWindowBuilder::from_config(app.handle(), &win_cfg)?
                        .initialization_script(&init_script)
                        .build()?;
                }
            }

            #[cfg(not(dev))]
            if let Some(window) = app.get_webview_window("main") {
                if let Ok(current_url) = window.url() {
                    let host = current_url.host_str().unwrap_or("");
                    if current_url.scheme() == "tauri" || host == "tauri.localhost" {
                        #[cfg(target_os = "windows")]
                        let target_url = "http://appbundle.localhost/";
                        #[cfg(not(target_os = "windows"))]
                        let target_url = "appbundle://localhost/";
                        if let Ok(parsed) = target_url.parse() {
                            let _ = window.navigate(parsed);
                        }
                    }
                }
            }

            let show_i = MenuItem::with_id(app, "show", "Open", true, None::<&str>)?;
            let quit_i = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show_i, &quit_i])?;

            let mut tray_builder = TrayIconBuilder::new()
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "show" => {
                        if let Some(window) = app.get_webview_window("main") {
                            let _ = window.show();
                            let _ = window.set_focus();
                        }
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        if let Some(window) = tray.app_handle().get_webview_window("main") {
                            let _ = window.show();
                            let _ = window.set_focus();
                        }
                    }
                });

            if let Some(icon) = app.default_window_icon() {
                tray_builder = tray_builder.icon(icon.clone());
            }
            tray_builder.build(app)?;

            Ok(())
        })
        .on_window_event(|window, event| {
            // Keep app alive in system tray when user closes the window so FCM/WebSocket notifications continue.
            if let WindowEvent::CloseRequested { api, .. } = event {
                let _ = window.hide();
                api.prevent_close();
            }
        })
        .invoke_handler(tauri::generate_handler![
            print_window,
            share_files_to_clipboard,
            web_bundle::web_bundle_status,
            web_bundle::web_bundle_mark_booted,
            web_bundle::web_bundle_download_and_stage,
            store_update::check_ms_store_update,
            store_update::install_ms_store_update,
            web_bundle::web_bundle_apply_and_reload
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
