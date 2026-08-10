// Local OCR LLM - capa nativa.
//
// Toda la logica de OCR vive en el frontend compartido; aqui solo se registran
// los plugins que dan acceso a red, disco, dialogos y almacenamiento.
//
// El plugin `http` es imprescindible: WebView2 aplica la politica CORS del
// navegador a `fetch`, y LM Studio no responde con los cabeceras necesarias
// para el origen `tauri.localhost`. Este plugin ejecuta la peticion desde
// Rust, igual que CapacitorHttp hace en Android.

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .run(tauri::generate_context!())
        .expect("error al arrancar Local OCR LLM");
}
