#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use portable_pty::{CommandBuilder, NativePtySystem, PtySize, PtySystem};
use std::io::{Read, Write};
use std::sync::{Arc, Mutex};
use tauri::State;

struct PtyState {
    writer: Mutex<Option<Box<dyn Write + Send>>>,
    output: Arc<Mutex<String>>,
}

#[tauri::command]
fn spawn_shell(state: State<PtyState>) -> Result<(), String> {
    if state.writer.lock().map_err(|e| e.to_string())?.is_some() {
        return Ok(());
    }

    let pty_system = NativePtySystem::default();
    let pair = pty_system
        .openpty(PtySize {
            rows: 24,
            cols: 80,
            pixel_width: 0,
            pixel_height: 0,
        })
        .map_err(|e| e.to_string())?;

    let shell = if cfg!(target_os = "windows") {
        "powershell.exe"
    } else {
        "bash"
    };
    let cmd = CommandBuilder::new(shell);
    let _child = pair.slave.spawn_command(cmd).map_err(|e| e.to_string())?;

    let mut reader = pair.master.try_clone_reader().map_err(|e| e.to_string())?;
    let writer = pair.master.take_writer().map_err(|e| e.to_string())?;
    *state.writer.lock().map_err(|e| e.to_string())? = Some(writer);

    let out_buf = Arc::clone(&state.output);
    std::thread::spawn(move || {
        let mut buf = [0u8; 4096];
        while let Ok(n) = reader.read(&mut buf) {
            if n == 0 {
                break;
            }
            let text = String::from_utf8_lossy(&buf[..n]).to_string();
            if let Ok(mut guard) = out_buf.lock() {
                guard.push_str(&text);
            }
        }
    });

    Ok(())
}

#[tauri::command]
fn write_shell(data: String, state: State<PtyState>) -> Result<(), String> {
    if let Some(writer) = state.writer.lock().map_err(|e| e.to_string())?.as_mut() {
        writer.write_all(data.as_bytes()).map_err(|e| e.to_string())?;
        writer.flush().map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
fn read_shell(state: State<PtyState>) -> Result<String, String> {
    let mut guard = state.output.lock().map_err(|e| e.to_string())?;
    let drained = std::mem::take(&mut *guard);
    Ok(drained)
}

#[tauri::command]
fn save_provider_credential(provider: String, secret: String) -> Result<(), String> {
    let entry = keyring::Entry::new("com.sivapinnasi.qzrq", &provider).map_err(|e| e.to_string())?;
    entry.set_password(&secret).map_err(|e| e.to_string())
}

#[tauri::command]
fn get_provider_credential(provider: String) -> Result<Option<String>, String> {
    let entry = keyring::Entry::new("com.sivapinnasi.qzrq", &provider).map_err(|e| e.to_string())?;
    match entry.get_password() {
        Ok(pw) => Ok(Some(pw)),
        Err(keyring::Error::NoEntry) => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}

#[tauri::command]
fn has_provider_credential(provider: String) -> Result<bool, String> {
    let entry = keyring::Entry::new("com.sivapinnasi.qzrq", &provider).map_err(|e| e.to_string())?;
    match entry.get_password() {
        Ok(_) => Ok(true),
        Err(keyring::Error::NoEntry) => Ok(false),
        Err(e) => Err(e.to_string()),
    }
}

#[tauri::command]
fn delete_provider_credential(provider: String) -> Result<(), String> {
    let entry = keyring::Entry::new("com.sivapinnasi.qzrq", &provider).map_err(|e| e.to_string())?;
    match entry.delete_credential() {
        Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
        Err(e) => Err(e.to_string()),
    }
}

fn main() {
    tauri::Builder::default()
        .manage(PtyState {
            writer: Mutex::new(None),
            output: Arc::new(Mutex::new(String::new())),
        })
        .invoke_handler(tauri::generate_handler![
            spawn_shell,
            write_shell,
            read_shell,
            save_provider_credential,
            get_provider_credential,
            has_provider_credential,
            delete_provider_credential
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
