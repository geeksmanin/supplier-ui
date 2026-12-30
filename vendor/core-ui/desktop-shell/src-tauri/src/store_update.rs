use serde::Serialize;
use tauri::WebviewWindow;

#[derive(Debug, Clone, Serialize)]
pub struct MsStoreUpdateStatus {
    pub update_available: bool,
    pub package_count: usize,
}

/// Checks Microsoft Store natively via `Windows.Services.Store.StoreContext`
/// for pending MSIX package updates on Windows.
#[tauri::command]
pub fn check_ms_store_update(window: WebviewWindow) -> Result<MsStoreUpdateStatus, String> {
    #[cfg(target_os = "windows")]
    {
        use windows::Services::Store::StoreContext;
        use windows::Win32::Foundation::HWND;
        use windows::Win32::UI::Shell::IInitializeWithWindow;
        use windows::core::Interface;

        let context = StoreContext::GetDefault()
            .map_err(|e| format!("StoreContext::GetDefault failed: {e}"))?;

        if let Ok(hwnd) = window.hwnd() {
            if let Ok(init_win) = context.cast::<IInitializeWithWindow>() {
                unsafe {
                    let _ = init_win.Initialize(HWND(hwnd.0));
                }
            }
        }

        let op = context
            .GetAppAndOptionalStorePackageUpdatesAsync()
            .map_err(|e| format!("GetAppAndOptionalStorePackageUpdatesAsync failed: {e}"))?;
        let updates = op
            .get()
            .map_err(|e| format!("Store updates await failed: {e}"))?;
        let count = updates.Size().unwrap_or(0) as usize;

        Ok(MsStoreUpdateStatus {
            update_available: count > 0,
            package_count: count,
        })
    }

    #[cfg(not(target_os = "windows"))]
    {
        let _ = window;
        Ok(MsStoreUpdateStatus {
            update_available: false,
            package_count: 0,
        })
    }
}

/// Triggers native Microsoft Store MSIX download and installation for pending updates.
/// Returns `true` if updates were found and the install flow was triggered.
#[tauri::command]
pub fn install_ms_store_update(window: WebviewWindow) -> Result<bool, String> {
    #[cfg(target_os = "windows")]
    {
        use windows::Services::Store::{StoreContext, StorePackageUpdateState};
        use windows::Win32::Foundation::HWND;
        use windows::Win32::UI::Shell::IInitializeWithWindow;
        use windows::core::Interface;

        let context = StoreContext::GetDefault()
            .map_err(|e| format!("StoreContext::GetDefault failed: {e}"))?;

        if let Ok(hwnd) = window.hwnd() {
            if let Ok(init_win) = context.cast::<IInitializeWithWindow>() {
                unsafe {
                    let _ = init_win.Initialize(HWND(hwnd.0));
                }
            }
        }

        let op = context
            .GetAppAndOptionalStorePackageUpdatesAsync()
            .map_err(|e| format!("GetAppAndOptionalStorePackageUpdatesAsync failed: {e}"))?;
        let updates = op
            .get()
            .map_err(|e| format!("Store updates await failed: {e}"))?;

        if updates.Size().unwrap_or(0) == 0 {
            return Ok(false);
        }

        let install_op = context
            .RequestDownloadAndInstallStorePackageUpdatesAsync(&updates)
            .map_err(|e| format!("RequestDownloadAndInstallStorePackageUpdatesAsync failed: {e}"))?;
        let result = install_op
            .get()
            .map_err(|e| format!("Store install await failed: {e}"))?;

        let state = result.OverallState().unwrap_or(StorePackageUpdateState::Pending);
        Ok(state == StorePackageUpdateState::Completed || state == StorePackageUpdateState::Downloading || state == StorePackageUpdateState::Installing)
    }

    #[cfg(not(target_os = "windows"))]
    {
        let _ = window;
        Ok(false)
    }
}
