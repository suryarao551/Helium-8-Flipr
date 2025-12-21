// frontend/web/loader.js
window.MAPS_LOADER = (function () {
  function setDiag(msg) {
    const el = document.getElementById("diag");
    if (el) el.textContent = msg;
  }

  function showFatal(msg) {
    const box = document.getElementById("fatal");
    const m = document.getElementById("fatalMsg");
    if (m) m.textContent = msg;
    if (box) box.style.display = "flex";
    setDiag("FAILED: " + msg);
  }

  function hideFatal() {
    const box = document.getElementById("fatal");
    if (box) box.style.display = "none";
  }

  function load() {
    const cfg = window.APP_CONFIG || {};
    const key = cfg.GOOGLE_MAPS_API_KEY;
    const v = cfg.GOOGLE_MAPS_VERSION || "weekly";
    const libs = (cfg.GOOGLE_MAPS_LIBRARIES || ["places"]).join(",");

    if (!key) {
      showFatal("Missing API key in config.js");
      return Promise.reject(new Error("Missing key"));
    }

    if (window.google?.maps) {
      hideFatal();
      setDiag("Google Maps already loaded.");
      return Promise.resolve();
    }

    setDiag("Loading Google Maps JS…");

    return new Promise((resolve, reject) => {
      const cb = "__gm_cb_" + Math.random().toString(16).slice(2);
      window[cb] = () => {
        hideFatal();
        setDiag("Google Maps loaded OK.");
        resolve();
        try { delete window[cb]; } catch (_) {}
      };

      const s = document.createElement("script");
      s.async = true;
      s.defer = true;
      s.onerror = () => {
        const msg = "Script failed to load. Check network, key restrictions, or blocked by browser.";
        showFatal(msg);
        reject(new Error(msg));
      };

      s.src =
        `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}` +
        `&v=${encodeURIComponent(v)}` +
        (libs ? `&libraries=${encodeURIComponent(libs)}` : "") +
        `&callback=${encodeURIComponent(cb)}`;

      document.head.appendChild(s);

      // If callback never fires -> likely key/billing/referrer. [web:68]
      setTimeout(() => {
        if (!window.google?.maps) {
          const msg =
            "Google Maps did not initialize. Most common: RefererNotAllowedMapError, BillingNotEnabledMapError, InvalidKeyMapError. Open DevTools Console.";
          showFatal(msg);
          reject(new Error(msg));
        }
      }, 9000);
    });
  }

  return { load, setDiag, showFatal };
})();
