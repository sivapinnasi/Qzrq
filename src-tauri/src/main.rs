#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use portable_pty::{CommandBuilder, NativePtySystem, PtySize, PtySystem};
use std::io::{Read, Write};
use std::sync::Mutex;
use tauri::{Emitter, State};

struct PtyState {
    writer: Mutex<Option<Box<dyn Write + Send>>>,
}

#[tauri::command]
fn spawn_shell(app: tauri::AppHandle, state: State<PtyState>) -> Result<(), String> {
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

    std::thread::spawn(move || {
        let mut buf = [0u8; 4096];
        while let Ok(n) = reader.read(&mut buf) {
            if n == 0 {
                break;
            }
            let text = String::from_utf8_lossy(&buf[..n]).to_string();
            let _ = app.emit("pty-output", text);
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

fn main() {
    tauri::Builder::default()
        .manage(PtyState {
            writer: Mutex::new(None),
        })
        .invoke_handler(tauri::generate_handler![spawn_shell, write_shell])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
