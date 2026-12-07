/* ============================================================
   NEXUS / article interactions
   ============================================================ */

(function () {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const root = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Theme */
  const themeToggle = $("#themeToggle");
  const themeMeta = $('meta[name="theme-color"]');

  function syncThemeUI() {
    const isLight = root.dataset.theme === "light";
    if (themeToggle) themeToggle.setAttribute("aria-pressed", String(isLight));
    if (themeMeta) themeMeta.setAttribute("content", isLight ? "#f4f2ea" : "#05080b");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      root.dataset.theme = next;
      try { localStorage.setItem("nexus-theme", next); } catch (e) {}
      syncThemeUI();
    });
  }
  syncThemeUI();

  /* Clock */
  const clockNodes = $$(".js-clock");
  const fullTimeFmt = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });
  const timeFmt = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });

  function tickClock() {
    const now = new Date();
    clockNodes.forEach((node) => {
      const isFull = node.textContent.trim().split(":").length > 2;
      node.textContent = isFull ? fullTimeFmt.format(now) : timeFmt.format(now);
    });
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* Header state */
  const header = $("#siteHeader");
  function onScroll() {
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Reading progress */
  const progress = $("#readingProgress");
  const articleBody = $(".article-body");

  function updateReading() {
    if (!progress || !articleBody) return;
    const rect = articleBody.getBoundingClientRect();
    const start = window.scrollY + rect.top - window.innerHeight * 0.35;
    const end = start + rect.height;
    const ratio = Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)));
    progress.style.transform = `scaleX(${ratio})`;
  }

  if (progress) {
    let ticking = false;
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(() => {
            ticking = false;
            updateReading();
          });
        }
      },
      { passive: true }
    );
    window.addEventListener("resize", updateReading);
    updateReading();
  }

  /* TOC active state */
  const tocLinks = $$(".toc-list a");
  const headings = $$(".article-body h2[id]");

  if (tocLinks.length && headings.length && "IntersectionObserver" in window) {
    const map = new Map();
    tocLinks.forEach((link) => {
      const id = link.getAttribute("href").replace("#", "");
      map.set(id, link);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const link = map.get(entry.target.id);
          if (!link) return;
          if (entry.isIntersecting) {
            tocLinks.forEach((item) => item.classList.remove("is-active"));
            link.classList.add("is-active");
          }
        });
      },
      { rootMargin: "-18% 0px -68% 0px", threshold: 0 }
    );
    headings.forEach((heading) => observer.observe(heading));
  }

  /* Copy buttons for code */
  $$(".code-block").forEach((block) => {
    const head = $(".code-head", block);
    const code = $("pre code", block);
    if (!head || !code || $(".copy-code", head)) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy-code";
    button.textContent = "COPY";
    head.appendChild(button);

    button.addEventListener("click", async () => {
      const text = code.innerText;
      try {
        await navigator.clipboard.writeText(text);
        button.textContent = "COPIED";
      } catch (error) {
        button.textContent = "FAILED";
      }
      setTimeout(() => { button.textContent = "COPY"; }, 1800);
    });
  });

  /* Subtle article reveal */
  if (!reduceMotion && "IntersectionObserver" in window) {
    const items = $$(".article-body > *");
    items.forEach((item) => {
      item.style.opacity = "0";
      item.style.transform = "translateY(14px)";
      item.style.transition = "opacity .7s cubic-bezier(.16,1,.3,1), transform .7s cubic-bezier(.16,1,.3,1)";
    });
    const reveal = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.style.opacity = "1";
          entry.target.style.transform = "translateY(0)";
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.05 }
    );
    items.forEach((item) => reveal.observe(item));
  }

  /* Footer year */
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
