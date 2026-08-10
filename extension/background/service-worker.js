// Al pulsar el icono de la extension se abre el panel lateral.

chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((err) => console.warn("setPanelBehavior:", err));
