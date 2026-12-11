/* ============ 3D MODEL VIEWER (3D plan, phase 2) ============
   Lazy-loads the self-hosted model-viewer vendor script and builds the
   configured <model-viewer> element for the detail card (E12). The 934 KB
   vendor script is never a blocking tag in index.html: it is injected on
   demand the first time a detail card opens, and the promise is cached, so
   later opens never re-inject it. Until the custom element is defined the
   element below is an inert unknown tag, so the card keeps showing its 2D
   sprite. The DOM is touched only through createElement and setAttribute,
   never innerHTML. The Draco decoder is self-hosted under assets/vendor/draco/
   (the viewer defaults to a gstatic.com CDN, which the no-third-party rule
   forbids). */
window.PM = window.PM || {};
(function(P){
  var VENDOR = "assets/vendor/model-viewer.min.js";
  var DRACO = "assets/vendor/draco/";
  var loading = null;

  // Points the viewer at the self-hosted Draco decoder before any model loads.
  // The vendor script's UMD wrapper replaces the global with a plain exports
  // object, so the static setter lives on the class it exports under the same
  // name: self.ModelViewerElement.ModelViewerElement.dracoDecoderLocation = ...
  function useLocalDraco(){
    try {
      var MV = self.ModelViewerElement;
      var cls = MV && MV.ModelViewerElement;
      if (cls && "dracoDecoderLocation" in cls) cls.dracoDecoderLocation = DRACO;
    } catch (e) { /* viewer not defined yet — the setter runs on next open */ }
  }

  // Injects the vendor script once; the promise is cached so later opens don't
  // re-inject it. On a failed injection the cache is cleared, so the next open
  // may retry.
  function load(){
    if (typeof document === "undefined" || !document.head) return Promise.reject(new Error("no DOM"));
    if (!loading){
      loading = new Promise(function(resolve, reject){
        var s = document.createElement("script");
        s.addEventListener("load", function(){ resolve(); });
        s.addEventListener("error", function(){
          loading = null;
          reject(new Error("model-viewer script failed to load"));
        });
        s.src = VENDOR;
        document.head.appendChild(s);
      }).then(function(){ useLocalDraco(); });
    }
    return loading;
  }

  // The viewer only rotates on its own while animations are on (the setting,
  // or the device's reduced-motion preference). Drag-to-rotate (camera-controls)
  // always stays, so the model is still fully explorable.
  function autoRotateOn(){
    return !P.settings || P.settings.get("animations") !== false;
  }

  // Builds the configured viewer for one dex number, or null when there is no DOM.
  // Attribute set matches 3d-test.html, the working reference page.
  function viewer(dex, name){
    if (typeof document === "undefined" || !document.createElement) return null;
    var url = (P.data && P.data.modelUrl) ? P.data.modelUrl(dex) : "";
    if (!url) return null;
    var v = document.createElement("model-viewer");
    v.setAttribute("camera-controls", "");
    if (autoRotateOn()){
      v.setAttribute("auto-rotate", "");
      v.setAttribute("rotation-per-second", "24deg");
    }
    v.setAttribute("interaction-prompt", "none");
    v.setAttribute("touch-action", "none");
    v.setAttribute("shadow-intensity", "1");
    v.setAttribute("exposure", "0.8");
    v.setAttribute("alt", P.t("detail.model3d.alt", { name: name || "" }));
    // src is set only here, when the card opens — never before, and never a
    // remote URL: models are self-hosted like the sprites.
    v.setAttribute("src", url);
    return v;
  }

  P.model3d = {
    load: load,
    viewer: viewer,
    autoRotate: autoRotateOn
  };
})(window.PM);
