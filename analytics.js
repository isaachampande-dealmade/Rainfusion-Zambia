(() => {
  "use strict";
  const id = window.RAINFUSION_ANALYTICS_ID;
  const key = "rainfusion-analytics-consent-v1";
  const validId = typeof id === "string" && /^G-[A-Z0-9]+$/.test(id) && id !== "G-XXXXXXXXXX";
  const banner = document.getElementById("analyticsConsent");
  const status = document.getElementById("analyticsStatus");

  function loadAnalytics() {
    if (!validId || window.rainfusionAnalyticsLoaded) return;
    window.rainfusionAnalyticsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", id, { anonymize_ip: true, send_page_view: true });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.appendChild(script);
    if (status) status.textContent = "Visitor analytics is enabled on this device.";
  }

  function sendSectionView(section) {
    if (window.rainfusionAnalyticsLoaded && typeof window.gtag === "function") {
      window.gtag("event", "page_view", {
        page_title: "RainFusion Zambia — " + section,
        page_location: location.href.split("#")[0] + "#" + encodeURIComponent(section),
        page_path: location.pathname + "#" + encodeURIComponent(section)
      });
    }
  }

  if (!validId) {
    if (status) status.textContent = "Setup required: add your Google Analytics Measurement ID to analytics-config.js.";
    if (banner) banner.hidden = true;
    return;
  }

  const consent = localStorage.getItem(key);
  if (consent === "granted") loadAnalytics();
  if (banner && !consent) banner.hidden = false;

  document.getElementById("analyticsAccept")?.addEventListener("click", () => {
    localStorage.setItem(key, "granted");
    banner.hidden = true;
    loadAnalytics();
  });
  document.getElementById("analyticsDecline")?.addEventListener("click", () => {
    localStorage.setItem(key, "denied");
    banner.hidden = true;
    if (status) status.textContent = "Optional visitor analytics was declined on this device.";
  });
  document.querySelectorAll(".tab[data-page]").forEach(tab => {
    tab.addEventListener("click", () => sendSectionView(tab.dataset.page));
  });
})();
