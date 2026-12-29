//! Drop-in Tauri v2 OTA Web Bundle module (`src-tauri/src/web_bundle.rs`).
//!
//! Features:
//! - Serves `app_data_dir/web-bundles/<shortSha>/` via a custom `samwad://` protocol
//!   (falling back to embedded `dist/` assets if no OTA bundle is active).
//! - Verifies SHA-256 of `dist-<shortSha>.zip` before extracting.
//! - Automatic boot-failure rollback if `web_bundle_mark_booted` isn't called.
//!
//! Required Cargo.toml dependencies:
//!   reqwest = { version = "0.12", features = ["blocking", "rustls-tls"] }
//!   sha2 = "0.10"
//!   zip = "2.2"
//!   serde = { version = "1", features = ["derive"] }
//!   serde_json = "1"
//!   mime_guess = "2"

use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::fs;
use std::io::{Read, Write};
use std::path::{Path, PathBuf};
use std::time::{Duration, Instant};
use tauri::{AppHandle, Emitter, Manager};

#[derive(Debug, Clone, Serialize, Deserialize, Default)]
#[serde(rename_all = "camelCase")]
pub struct BundleState {
    pub active_sha: String,
    pub active_path: String,
    pub prev_sha: String,
    pub prev_path: String,
    pub pending_sha: String,
    pub boot_verified: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BundleProgress {
    pub stage: String,
    pub downloaded_bytes: u64,
    pub total_bytes: u64,
    pub percent: u8,
}

fn emit_progress(app: &AppHandle, stage: &str, downloaded: u64, total: u64) {
    let percent = if total > 0 {
        ((downloaded.saturating_mul(100)) / total).min(100) as u8
    } else {
        0
    };
    let _ = app.emit(
        "web_bundle_progress",
        BundleProgress {
            stage: stage.to_string(),
            downloaded_bytes: downloaded,
            total_bytes: total,
            percent,
        },
    );
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct BundleStatus {
    pub active_sha: String,
    pub active_path: String,
    pub is_custom_bundle: bool,
}

fn state_file(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir.join("web_bundle_state.json"))
}

fn bundles_root(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app.path().app_data_dir().map_err(|e| e.to_string())?.join("web-bundles");
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    Ok(dir)
}

fn load_state(app: &AppHandle) -> BundleState {
    let Ok(path) = state_file(app) else {
        return BundleState { boot_verified: true, ..Default::default() };
    };
    fs::read_to_string(path)
        .ok()
        .and_then(|s| serde_json::from_str(&s).ok())
        .unwrap_or(BundleState { boot_verified: true, ..Default::default() })
}

fn save_state(app: &AppHandle, st: &BundleState) -> Result<(), String> {
    let path = state_file(app)?;
    let json = serde_json::to_string_pretty(st).map_err(|e| e.to_string())?;
    fs::write(path, json).map_err(|e| e.to_string())
}

/// Called once during Tauri startup before navigating the WebView to run rollback checks.
pub fn resolve_active_bundle_dir(app: &AppHandle) -> Option<PathBuf> {
    let mut st = load_state(app);
    if !st.pending_sha.is_empty() && !st.boot_verified {
        // Roll back to previous known-good bundle (or embedded dist/)
        if !st.prev_path.is_empty() && Path::new(&st.prev_path).join("index.html").is_file() {
            st.active_path = st.prev_path.clone();
            st.active_sha = st.prev_sha.clone();
        } else {
            st.active_path.clear();
            st.active_sha.clear();
        }
        st.pending_sha.clear();
        st.boot_verified = true;
        let _ = save_state(app, &st);
    } else if !st.pending_sha.is_empty() {
        st.boot_verified = false;
        let _ = save_state(app, &st);
    }

    if !st.active_path.is_empty() {
        let p = PathBuf::from(&st.active_path);
        if p.join("index.html").is_file() {
            return Some(p);
        }
    }
    None
}

/// Non-mutating lookup used by the `appbundle` URI scheme handler per request.
pub fn get_active_bundle_dir(app: &AppHandle) -> Option<PathBuf> {
    let st = load_state(app);
    if !st.active_path.is_empty() {
        let p = PathBuf::from(&st.active_path);
        if p.join("index.html").is_file() {
            return Some(p);
        }
    }
    None
}

fn mime_type_for_path(path: &str) -> &'static str {
    let lower = path.to_ascii_lowercase();
    if lower.ends_with(".html") || lower.ends_with(".htm") {
        "text/html; charset=utf-8"
    } else if lower.ends_with(".js") || lower.ends_with(".mjs") {
        "application/javascript; charset=utf-8"
    } else if lower.ends_with(".css") {
        "text/css; charset=utf-8"
    } else if lower.ends_with(".json") {
        "application/json; charset=utf-8"
    } else if lower.ends_with(".svg") {
        "image/svg+xml"
    } else if lower.ends_with(".png") {
        "image/png"
    } else if lower.ends_with(".jpg") || lower.ends_with(".jpeg") {
        "image/jpeg"
    } else if lower.ends_with(".webp") {
        "image/webp"
    } else if lower.ends_with(".ico") {
        "image/x-icon"
    } else if lower.ends_with(".woff2") {
        "font/woff2"
    } else if lower.ends_with(".woff") {
        "font/woff"
    } else if lower.ends_with(".wasm") {
        "application/wasm"
    } else if lower.ends_with(".txt") {
        "text/plain; charset=utf-8"
    } else if lower.ends_with(".mp3") {
        "audio/mpeg"
    } else if lower.ends_with(".wav") {
        "audio/wav"
    } else if lower.ends_with(".ogg") {
        "audio/ogg"
    } else if lower.ends_with(".mp4") {
        "video/mp4"
    } else if lower.ends_with(".pdf") {
        "application/pdf"
    } else {
        "application/octet-stream"
    }
}

/// Serves files from the staged OTA bundle directory (if active) or falls back
/// to the embedded `frontendDist` assets compiled into the Tauri binary.
pub fn handle_appbundle_protocol(
    app: &AppHandle,
    request: tauri::http::Request<Vec<u8>>,
) -> tauri::http::Response<Vec<u8>> {
    let raw_path = request.uri().path().trim_start_matches('/');
    if raw_path.split('/').any(|seg| seg == "..") {
        return tauri::http::Response::builder()
            .status(403)
            .body(b"Forbidden".to_vec())
            .unwrap();
    }

    let rel_path = if raw_path.is_empty() { "index.html" } else { raw_path };
    let is_spa_route = !rel_path.contains('.');

    if let Some(bundle_dir) = get_active_bundle_dir(app) {
        let candidate = bundle_dir.join(rel_path);
        let (target_file, resolved_name) = if candidate.is_file() {
            (candidate, rel_path)
        } else if is_spa_route {
            (bundle_dir.join("index.html"), "index.html")
        } else {
            (candidate, rel_path)
        };

        if target_file.is_file() {
            if let Ok(bytes) = fs::read(&target_file) {
                let cache_ctrl = if resolved_name == "index.html" {
                    "no-store, no-cache, must-revalidate"
                } else {
                    "public, max-age=31536000, immutable"
                };
                return tauri::http::Response::builder()
                    .status(200)
                    .header("Content-Type", mime_type_for_path(resolved_name))
                    .header("Cache-Control", cache_ctrl)
                    .body(bytes)
                    .unwrap();
            }
        }
    }

    // Fallback to embedded frontendDist assets
    let resolver = app.asset_resolver();
    if let Some(asset) = resolver.get(rel_path.to_string()) {
        let cache_ctrl = if rel_path == "index.html" {
            "no-store, no-cache, must-revalidate"
        } else {
            "public, max-age=31536000, immutable"
        };
        return tauri::http::Response::builder()
            .status(200)
            .header("Content-Type", mime_type_for_path(rel_path))
            .header("Cache-Control", cache_ctrl)
            .body(asset.bytes)
            .unwrap();
    }

    if is_spa_route {
        if let Some(index_asset) = resolver.get("index.html".to_string()) {
            return tauri::http::Response::builder()
                .status(200)
                .header("Content-Type", "text/html; charset=utf-8")
                .header("Cache-Control", "no-store, no-cache, must-revalidate")
                .body(index_asset.bytes)
                .unwrap();
        }
    }

    tauri::http::Response::builder()
        .status(404)
        .body(b"Not Found".to_vec())
        .unwrap()
}

#[tauri::command]
pub fn web_bundle_status(app: AppHandle) -> BundleStatus {
    let st = load_state(&app);
    let is_custom = !st.active_path.is_empty() && Path::new(&st.active_path).join("index.html").is_file();
    BundleStatus {
        active_sha: if is_custom { st.active_sha } else { String::new() },
        active_path: if is_custom { st.active_path } else { String::new() },
        is_custom_bundle: is_custom,
    }
}

#[tauri::command]
pub fn web_bundle_mark_booted(app: AppHandle) -> Result<(), String> {
    let mut st = load_state(&app);
    st.pending_sha.clear();
    st.boot_verified = true;
    save_state(&app, &st)
}

#[tauri::command]
pub async fn web_bundle_download_and_stage(
    app: AppHandle,
    url: String,
    sha256: String,
) -> Result<BundleStatus, String> {
    let expected = sha256.trim().to_lowercase();
    if url.is_empty() || expected.is_empty() {
        return Err("url and sha256 are required".into());
    }

    tauri::async_runtime::spawn_blocking(move || {
        let short_sha = if expected.len() >= 12 { &expected[..12] } else { &expected };
        let root = bundles_root(&app)?;
        let target_dir = root.join(short_sha);

        if !target_dir.join("index.html").is_file() {
            let tmp_zip = root.join(format!("bundle-{}.tmp.zip", short_sha));
            let mut resp = reqwest::blocking::Client::builder()
                .timeout(Duration::from_secs(60))
                .build()
                .map_err(|e| e.to_string())?
                .get(&url)
                .send()
                .map_err(|e| e.to_string())?;

            if !resp.status().is_success() {
                return Err(format!("HTTP {} downloading bundle", resp.status()));
            }

            let total_bytes = resp.content_length().unwrap_or(0);
            let mut downloaded: u64 = 0;
            let mut last_emit = Instant::now();
            emit_progress(&app, "downloading", 0, total_bytes);

            let mut out_file = fs::File::create(&tmp_zip).map_err(|e| e.to_string())?;
            let mut hasher = Sha256::new();
            let mut buf = [0u8; 16384];
            loop {
                let n = resp.read(&mut buf).map_err(|e| e.to_string())?;
                if n == 0 {
                    break;
                }
                hasher.update(&buf[..n]);
                out_file.write_all(&buf[..n]).map_err(|e| e.to_string())?;
                downloaded += n as u64;
                if last_emit.elapsed() >= Duration::from_millis(150) || (total_bytes > 0 && downloaded >= total_bytes) {
                    last_emit = Instant::now();
                    emit_progress(&app, "downloading", downloaded, total_bytes);
                }
            }
            drop(out_file);

            emit_progress(&app, "verifying", downloaded, total_bytes);
            let actual = hex::encode(hasher.finalize());
            if actual != expected {
                let _ = fs::remove_file(&tmp_zip);
                return Err(format!("SHA-256 mismatch: expected {}, got {}", expected, actual));
            }

            emit_progress(&app, "extracting", downloaded, total_bytes);
            let staging_dir = root.join(format!("{}.staging", short_sha));
            let _ = fs::remove_dir_all(&staging_dir);
            extract_zip_safely(&tmp_zip, &staging_dir)?;
            let _ = fs::remove_file(&tmp_zip);

            if !staging_dir.join("index.html").is_file() {
                let _ = fs::remove_dir_all(&staging_dir);
                return Err("Extracted bundle missing index.html".into());
            }

            let _ = fs::remove_dir_all(&target_dir);
            fs::rename(&staging_dir, &target_dir).map_err(|e| e.to_string())?;
            emit_progress(&app, "ready", downloaded, total_bytes);
        }

        let mut st = load_state(&app);
        let target_str = target_dir.to_string_lossy().to_string();
        if !st.active_path.is_empty() && st.active_path != target_str {
            st.prev_path = st.active_path.clone();
            st.prev_sha = st.active_sha.clone();
        }
        st.active_path = target_str.clone();
        st.active_sha = expected.clone();
        st.pending_sha = expected.clone();
        st.boot_verified = true;
        save_state(&app, &st)?;

        // Prune older bundles except active & prev
        if let Ok(entries) = fs::read_dir(&root) {
            for entry in entries.flatten() {
                let p = entry.path();
                let s = p.to_string_lossy();
                if s != st.active_path && s != st.prev_path {
                    let _ = fs::remove_dir_all(&p);
                }
            }
        }

        Ok(BundleStatus {
            active_sha: expected,
            active_path: target_str,
            is_custom_bundle: true,
        })
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub fn web_bundle_apply_and_reload(app: AppHandle) -> Result<(), String> {
    if let Some(win) = app.get_webview_window("main") {
        #[cfg(target_os = "windows")]
        let target_url = "http://appbundle.localhost/";
        #[cfg(not(target_os = "windows"))]
        let target_url = "appbundle://localhost/";
        let script = format!(
            "if (window.location.hostname !== 'appbundle.localhost') {{ window.location.replace('{}' + (window.location.hash || '')); }} else {{ window.location.reload(); }}",
            target_url
        );
        let _ = win.eval(&script);
    }
    Ok(())
}

fn extract_zip_safely(zip_path: &Path, dest: &Path) -> Result<(), String> {
    fs::create_dir_all(dest).map_err(|e| e.to_string())?;
    let file = fs::File::open(zip_path).map_err(|e| e.to_string())?;
    let mut archive = zip::ZipArchive::new(file).map_err(|e| e.to_string())?;

    for i in 0..archive.len() {
        let mut entry = archive.by_index(i).map_err(|e| e.to_string())?;
        let Some(rel_path) = entry.enclosed_name() else {
            return Err("Blocked zip path traversal".into());
        };
        let out_path = dest.join(rel_path);
        if entry.is_dir() {
            fs::create_dir_all(&out_path).map_err(|e| e.to_string())?;
        } else {
            if let Some(parent) = out_path.parent() {
                fs::create_dir_all(parent).map_err(|e| e.to_string())?;
            }
            let mut out = fs::File::create(&out_path).map_err(|e| e.to_string())?;
            let mut buf = Vec::new();
            entry.read_to_end(&mut buf).map_err(|e| e.to_string())?;
            out.write_all(&buf).map_err(|e| e.to_string())?;
        }
    }
    Ok(())
}
