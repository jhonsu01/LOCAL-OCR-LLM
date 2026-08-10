// Local OCR LLM - capa nativa.
//
// Toda la logica de OCR vive en el frontend compartido; aqui solo se registran
// los plugins que dan acceso a disco, dialogos y almacenamiento persistente.

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_store::Builder::new().build())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .run(tauri::generate_context!())
        .expect("error al arrancar Local OCR LLM");
}
