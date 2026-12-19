#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::process::Command;

#[tauri::command]
fn run_shell_command(command: String) -> Result<String, String> {
    let output = if cfg!(target_os = "windows") {
        Command::new("powershell.exe")
            .args(["-NoProfile", "-NonInteractive", "-Command", &command])
            .output()
    } else {
        Command::new("bash").args(["-c", &command]).output()
    }
    .map_err(|e| e.to_string())?;

    let stdout = String::from_utf8_lossy(&output.stdout);
    let stderr = String::from_utf8_lossy(&output.stderr);
    Ok(format!("{}{}", stdout, stderr))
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
        .invoke_handler(tauri::generate_handler![
            run_shell_command,
            save_provider_credential,
            get_provider_credential,
            has_provider_credential,
            delete_provider_credential
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
