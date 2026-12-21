(() => {
  "use strict";
  if (window.trafikHubAnalyticsLoaded) return;
  window.trafikHubAnalyticsLoaded = true;
  const key = "trafik_hub_analytics_webvisor_consent_v1";
  const counter = 115241763;
  const noticeKey = "trafik_hub_analytics_notice_v1";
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
    if (get() !== "declined") start();
    const link = document.createElement("a");
    link.href = "/privacy-analytics.html";
    link.className = "th-analytics-settings";
    link.textContent = "Настройки аналитики";
    (document.querySelector("footer") || document.body).append(link);
    const panel = document.createElement("section");
    panel.className = "th-analytics-panel";
    panel.setAttribute("aria-label", "Уведомление об аналитике");
    panel.hidden = true;
    panel.innerHTML = '<p>На сайте используются cookie, Яндекс Метрика и Вебвизор для сбора статистики. <a href="/privacy-analytics.html">Подробнее</a></p><button type="button" data-notice-dismiss>Понятно</button>';
    document.body.append(panel);
    try { panel.hidden = localStorage.getItem(noticeKey) === "seen" || get() === "declined"; }
    catch { panel.hidden = false; }
    document.addEventListener("click", event => {
      if (!(event.target instanceof Element)) return;
      if (event.target.closest("[data-notice-dismiss]")) {
        try { localStorage.setItem(noticeKey, "seen"); } catch {}
        panel.hidden = true;
      }
      const value = event.target.closest("[data-choice]")?.dataset.choice;
      if (value !== "accepted" && value !== "declined") return;
      set(value);
      if (get() !== value) return;
      if (value === "declined" && running) location.reload();
      if (value === "accepted") { start(); location.reload(); }
    });
    window.addEventListener("storage", event => {
      if (event.key === key) location.reload();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", controls);
  else controls();
})();
