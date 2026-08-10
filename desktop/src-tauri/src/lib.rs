// Local OCR LLM - capa nativa.
//
// Toda la logica de OCR vive en el frontend compartido; aqui solo se registran
// los plugins que dan acceso a red, disco, dialogos y almacenamiento.
//
// El plugin `http` es imprescindible: WebView2 aplica la politica CORS del
// navegador a `fetch`, y LM Studio no responde con las cabeceras necesarias
// para el origen `tauri.localhost`. Este plugin ejecuta la peticion desde
// Rust, igual que CapacitorHttp hace en Android.

/// Abre una URL en el navegador predeterminado del sistema.
///
/// Se implementa como comando propio en lugar de usar `tauri-plugin-opener`
/// porque este ultimo fallaba en silencio en Windows: la promesa se resolvia
/// sin abrir nada y sin lanzar error, de modo que el boton parecia inerte.
///
/// Solo se aceptan URLs http(s). Cualquier otro esquema se rechaza para no
/// convertir este comando en un lanzador arbitrario de programas si algun dia
/// la URL llegara desde contenido no confiable.
#[tauri::command]
fn open_external(url: String) -> Result<(), String> {
    let permitido = url.starts_with("https://") || url.starts_with("http://");
    if !permitido {
        return Err(format!("Esquema no permitido: {url}"));
    }
    open::that_detached(&url).map_err(|e| format!("No se pudo abrir el navegador: {e}"))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_http::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![open_external])
        .run(tauri::generate_context!())
        .expect("error al arrancar Local OCR LLM");
}
