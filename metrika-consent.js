(() => {
  "use strict";
  if (window.trafikHubAnalyticsLoaded) return;
  window.trafikHubAnalyticsLoaded = true;
  const key = "trafik_hub_analytics_webvisor_consent_v1";
  const counter = 115241763;
  const get = () => { try { return localStorage.getItem(key); } catch { return null; } };
  const set = value => { try { localStorage.setItem(key, value); } catch {} };
  let running = false;
  function start() {
    if (running) return;
    running = true;
    const queue = window.ym = window.ym || function () {
      (window.ym.a = window.ym.a || []).push(arguments);
    };
    queue.l = Date.now();
    queue(counter, "init", {
      ssr: true, webvisor: true, clickmap: false, ecommerce: false,
      accurateTrackBounce: true, trackLinks: true, disableYtm: true,
      url: location.origin + location.pathname, referrer: document.referrer
    });
    document.querySelectorAll("input, textarea, [contenteditable]").forEach(el => {
      el.classList.add("ym-disable-keys");
      el.classList.add("ym-hide-content");
    });
    const tag = document.createElement("script");
    tag.async = true;
    tag.src = "https://mc.yandex.ru/metrika/tag.js?id=" + counter;
    document.head.append(tag);
  }
  function controls() {
    if (get() === "accepted") start();
    const link = document.createElement("button");
    link.type = "button";
    link.className = "th-analytics-settings";
    link.dataset.analyticsSettings = "";
    link.textContent = "Настройки аналитики";
    (document.querySelector("footer") || document.body).append(link);
    const panel = document.createElement("section");
    panel.className = "th-analytics-panel";
    panel.setAttribute("aria-label", "Настройки аналитики");
    panel.hidden = true;
    panel.innerHTML = '<p>С вашего согласия Яндекс Метрика помогает понять, как пользуются сайтом. Вебвизор записывает действия на странице: клики и прокрутку. Ввод текста скрыт. <a href="/privacy-analytics.html">Подробнее</a></p><div><button type="button" data-choice="accepted">Разрешить аналитику и запись</button><button type="button" data-choice="declined">Отказаться</button></div>';
    document.body.append(panel);
    if (!get()) panel.hidden = false;
    document.addEventListener("click", event => {
      if (!(event.target instanceof Element)) return;
      if (event.target.closest("[data-analytics-settings]")) {
        panel.hidden = false;
        panel.querySelector("button").focus();
      }
    });
    panel.addEventListener("click", event => {
      const value = event.target.closest("[data-choice]")?.dataset.choice;
      if (!value) return;
      set(value);
      panel.hidden = true;
      if (value === "declined" && running) location.reload();
      if (value === "accepted" && get() === "accepted") start();
    });
    window.addEventListener("storage", event => {
      if (event.key === key && event.newValue !== "accepted" && running) location.reload();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", controls);
  else controls();
})();
