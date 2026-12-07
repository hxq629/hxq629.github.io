/* ============================================================
   NEXUS / interaction layer
   No dependencies. Small enough to read in one sitting.
   ============================================================ */

(function () {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const root = document.documentElement;
  const body = document.body;

  /* ----------------------------------------------------------
     Theme
     ---------------------------------------------------------- */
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
      window.dispatchEvent(new CustomEvent("themechange", { detail: { theme: next } }));
    });
  }
  syncThemeUI();

  /* ----------------------------------------------------------
     Clock — Asia/Shanghai
     ---------------------------------------------------------- */
  const clockNodes = $$(".js-clock");
  const timeFmt = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  });
  const fullTimeFmt = new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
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

  /* ----------------------------------------------------------
     Role rotator
     ---------------------------------------------------------- */
  const roleText = $(".role-text");
  const roles = ["全栈开发者", "设计工程师", "独立构建者", "开源贡献者"];
  let roleIndex = 0;

  if (roleText && !reduceMotion) {
    setInterval(() => {
      roleText.classList.add("is-leaving");
      setTimeout(() => {
        roleIndex = (roleIndex + 1) % roles.length;
        roleText.textContent = roles[roleIndex];
        roleText.classList.remove("is-leaving");
        roleText.classList.add("is-entering");
        setTimeout(() => roleText.classList.remove("is-entering"), 450);
      }, 340);
    }, 3600);
  }

  /* ----------------------------------------------------------
     Header + mobile navigation
     ---------------------------------------------------------- */
  const header = $("#siteHeader");
  const menuBtn = $("#menuBtn");
  const mobileNav = $("#mobileNav");
  const mobileLinks = $$("a", mobileNav || document.createElement("div"));

  function setMenu(open) {
    body.classList.toggle("nav-open", open);
    if (menuBtn) {
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
    }
    if (mobileNav) mobileNav.setAttribute("aria-hidden", String(!open));
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", () => setMenu(!body.classList.contains("nav-open")));
  }
  mobileLinks.forEach((link) => link.addEventListener("click", () => setMenu(false)));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && body.classList.contains("nav-open")) setMenu(false);
  });

  let lastScroll = 0;
  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", y > 24);
    lastScroll = y;
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 900 && body.classList.contains("nav-open")) setMenu(false);
  });

  /* ----------------------------------------------------------
     Active nav section
     ---------------------------------------------------------- */
  const navLinks = $$("[data-nav]");
  const sections = ["about", "focus", "writing", "contact"]
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (navLinks.length && sections.length && "IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.dataset.nav === id);
          });
        });
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* ----------------------------------------------------------
     Reveal on scroll
     ---------------------------------------------------------- */
  const revealNodes = $$(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealNodes.forEach((node) => node.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    revealNodes.forEach((node) => revealObserver.observe(node));
  }

  /* ----------------------------------------------------------
     Scroll progress
     ---------------------------------------------------------- */
  const progressBar = $("#progressBar");
  let progressTicking = false;

  function updateProgress() {
    progressTicking = false;
    if (!progressBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
  }

  if (progressBar) {
    window.addEventListener(
      "scroll",
      () => {
        if (!progressTicking) {
          progressTicking = true;
          requestAnimationFrame(updateProgress);
        }
      },
      { passive: true }
    );
    updateProgress();
  }

  /* ----------------------------------------------------------
     Counter animation
     ---------------------------------------------------------- */
  const counters = $$("[data-count]");
  if (counters.length && "IntersectionObserver" in window && !reduceMotion) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const node = entry.target;
          const raw = Number(node.dataset.count);
          observer.unobserve(node);
          if (!Number.isFinite(raw) || raw <= 0) return;
          const duration = 1100;
          const start = performance.now();
          function frame(now) {
            const t = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - t, 3);
            node.textContent = String(Math.round(raw * eased));
            if (t < 1) requestAnimationFrame(frame);
          }
          requestAnimationFrame(frame);
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((counter) => counterObserver.observe(counter));
  }

  /* ----------------------------------------------------------
     Spotlight on cards
     ---------------------------------------------------------- */
  $$(".focus-card").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    });
  });

  /* ----------------------------------------------------------
     Custom cursor
     ---------------------------------------------------------- */
  if (finePointer && !reduceMotion) {
    const dot = $(".cursor-dot");
    const ring = $(".cursor-ring");
    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let ringX = mouseX;
    let ringY = mouseY;
    let visible = false;

    window.addEventListener(
      "pointermove",
      (event) => {
        mouseX = event.clientX;
        mouseY = event.clientY;
        if (!visible) {
          visible = true;
          body.classList.add("cursor-ready");
        }
        if (dot) dot.style.transform = `translate(${mouseX}px, ${mouseY}px) translate(-50%, -50%)`;
      },
      { passive: true }
    );

    document.addEventListener("pointerleave", () => {
      visible = false;
      body.classList.remove("cursor-ready");
    });

    const interactive = "a, button, input, .focus-card, .post-row, .featured-post, .portrait";
    document.addEventListener("pointerover", (event) => {
      if (event.target.closest(interactive)) body.classList.add("cursor-hover");
    });
    document.addEventListener("pointerout", (event) => {
      if (event.target.closest(interactive)) body.classList.remove("cursor-hover");
    });

    (function cursorLoop() {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      if (ring) ring.style.transform = `translate(${ringX}px, ${ringY}px) translate(-50%, -50%)`;
      requestAnimationFrame(cursorLoop);
    })();
  }

  /* ----------------------------------------------------------
     Copy email
     ---------------------------------------------------------- */
  const copyEmail = $(".copy-email");
  const toast = $("#toast");
  let toastTimer;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  if (copyEmail) {
    copyEmail.addEventListener("click", async () => {
      const email = copyEmail.dataset.email || "";
      if (!email || email.includes("__")) {
        showToast("邮箱待配置 · 请先通过 GitHub 联系");
        return;
      }
      try {
        await navigator.clipboard.writeText(email);
        showToast("邮箱已复制到剪贴板");
      } catch (error) {
        showToast(email);
      }
    });
  }

  /* ----------------------------------------------------------
     Command palette
     ---------------------------------------------------------- */
  const cmdTrigger = $("#cmdTrigger");
  const cmdModal = $("#commandModal");
  const cmdInput = $("#commandInput");
  const cmdList = $("#commandList");
  const cmdItems = $$("a", cmdList || document.createElement("div"));
  let cmdOpen = false;
  let selectedIndex = -1;

  function visibleItems() {
    return cmdItems.filter((item) => !item.classList.contains("hidden"));
  }

  function selectItem(index) {
    const items = visibleItems();
    if (!items.length) return;
    selectedIndex = (index + items.length) % items.length;
    items.forEach((item, i) => item.classList.toggle("is-selected", i === selectedIndex));
    items[selectedIndex].scrollIntoView({ block: "nearest" });
  }

  function openCommand() {
    if (!cmdModal) return;
    cmdOpen = true;
    body.classList.add("cmd-open");
    cmdModal.classList.add("is-open");
    cmdModal.setAttribute("aria-hidden", "false");
    if (cmdInput) {
      cmdInput.value = "";
      setTimeout(() => cmdInput.focus(), 40);
    }
    cmdItems.forEach((item) => item.classList.remove("hidden", "is-selected"));
    selectedIndex = -1;
  }

  function closeCommand() {
    if (!cmdModal) return;
    cmdOpen = false;
    body.classList.remove("cmd-open");
    cmdModal.classList.remove("is-open");
    cmdModal.setAttribute("aria-hidden", "true");
    if (cmdTrigger) cmdTrigger.focus();
  }

  if (cmdTrigger) cmdTrigger.addEventListener("click", openCommand);

  if (cmdModal) {
    $$("[data-close-cmd]").forEach((node) => node.addEventListener("click", closeCommand));
    cmdItems.forEach((item) => item.addEventListener("click", closeCommand));
  }

  document.addEventListener("keydown", (event) => {
    const isMac = navigator.platform.toUpperCase().includes("MAC");
    const modifier = isMac ? event.metaKey : event.ctrlKey;
    if (modifier && event.key.toLowerCase() === "k") {
      event.preventDefault();
      cmdOpen ? closeCommand() : openCommand();
      return;
    }
    if (!cmdOpen) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeCommand();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      selectItem(selectedIndex + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      selectItem(selectedIndex - 1);
    } else if (event.key === "Enter") {
      const items = visibleItems();
      if (items.length) {
        event.preventDefault();
        items[Math.max(0, selectedIndex)].click();
      }
    }
  });

  if (cmdInput) {
    cmdInput.addEventListener("input", () => {
      const query = cmdInput.value.trim().toLowerCase();
      cmdItems.forEach((item) => {
        const haystack = (item.dataset.search || item.textContent).toLowerCase();
        item.classList.toggle("hidden", Boolean(query) && !haystack.includes(query));
      });
      selectedIndex = -1;
      const items = visibleItems();
      items.forEach((item) => item.classList.remove("is-selected"));
      if (query && !items.length) {
        if (!cmdList.querySelector(".command-empty")) {
          const empty = document.createElement("span");
          empty.className = "command-empty";
          empty.textContent = "没有找到匹配项";
          cmdList.appendChild(empty);
        }
      } else {
        const empty = cmdList.querySelector(".command-empty");
        if (empty) empty.remove();
      }
    });
  }

  /* ----------------------------------------------------------
     Particles
     ---------------------------------------------------------- */
  const canvas = $("#particleCanvas");

  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let nodes = [];
    let rafId = 0;
    let running = true;
    let palette = readPalette();
    const pointer = { x: -9999, y: -9999, active: false };

    function readPalette() {
      const styles = getComputedStyle(root);
      const mint = styles.getPropertyValue("--mint-rgb").trim() || "99, 242, 200";
      const blue = styles.getPropertyValue("--blue").trim() || "#86a8ff";
      const light = root.dataset.theme === "light";
      return {
        mint,
        blue,
        node: light ? `rgba(${mint}, 0.5)` : `rgba(${mint}, 0.72)`,
        line: light ? `rgba(${mint}, 0.12)` : `rgba(${mint}, 0.18)`,
        blueLine: light ? `rgba(49, 93, 224, 0.08)` : `rgba(134, 168, 255, 0.12)`,
        glow: light ? `rgba(${mint}, 0.05)` : `rgba(${mint}, 0.11)`
      };
    }

    function nodeCount() {
      const area = width * height;
      return Math.max(26, Math.min(86, Math.round(area / 22000)));
    }

    function createNodes() {
      nodes = Array.from({ length: nodeCount() }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.5 + 0.6,
        phase: Math.random() * Math.PI * 2,
        pulse: Math.random() * 0.012 + 0.004
      }));
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createNodes();
      if (reduceMotion) draw();
    }

    function draw() {
      if (!width || !height) return;
      ctx.clearRect(0, 0, width, height);

      const maxDist = width < 700 ? 105 : 135;

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > maxDist) continue;
          const alpha = 1 - dist / maxDist;
          ctx.beginPath();
          ctx.strokeStyle = (i + j) % 7 === 0 ? palette.blueLine : palette.line;
          ctx.globalAlpha = alpha * 0.65;
          ctx.lineWidth = 0.6;
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      nodes.forEach((node) => {
        node.phase += node.pulse;
        const radius = node.r + Math.sin(node.phase) * 0.35;

        if (node.r > 1.4) {
          const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, radius * 8);
          gradient.addColorStop(0, palette.glow);
          gradient.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(node.x, node.y, radius * 8, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = 1;
        ctx.fillStyle = palette.node;
        ctx.beginPath();
        ctx.arc(node.x, node.y, Math.max(0.4, radius), 0, Math.PI * 2);
        ctx.fill();
      });

      // Pointer constellation
      if (pointer.active) {
        nodes.forEach((node) => {
          const dx = node.x - pointer.x;
          const dy = node.y - pointer.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > 180) return;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${palette.mint}, ${(1 - dist / 180) * 0.25})`;
          ctx.lineWidth = 0.7;
          ctx.moveTo(node.x, node.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        });
      }

      ctx.globalAlpha = 1;
    }

    function step() {
      if (!running) return;
      nodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < -20) node.x = width + 20;
        if (node.x > width + 20) node.x = -20;
        if (node.y < -20) node.y = height + 20;
        if (node.y > height + 20) node.y = -20;

        if (pointer.active) {
          const dx = node.x - pointer.x;
          const dy = node.y - pointer.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 150 && dist > 0.1) {
            const force = (150 - dist) / 150;
            node.x += (dx / dist) * force * 0.35;
            node.y += (dy / dist) * force * 0.35;
          }
        }
      });
      draw();
      rafId = requestAnimationFrame(step);
    }

    canvas.addEventListener(
      "pointermove",
      (event) => {
        const rect = canvas.getBoundingClientRect();
        pointer.x = event.clientX - rect.left;
        pointer.y = event.clientY - rect.top;
        pointer.active = true;
      },
      { passive: true }
    );
    canvas.addEventListener("pointerleave", () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    });

    window.addEventListener("themechange", () => {
      palette = readPalette();
      if (reduceMotion) draw();
    });

    window.addEventListener("resize", () => {
      clearTimeout(canvas._resizeTimer);
      canvas._resizeTimer = setTimeout(resize, 180);
    });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(rafId);
      } else if (!reduceMotion) {
        running = true;
        rafId = requestAnimationFrame(step);
      }
    });

    resize();
    if (!reduceMotion) {
      rafId = requestAnimationFrame(step);
    } else {
      draw();
    }
  }

  /* ----------------------------------------------------------
     Misc
     ---------------------------------------------------------- */
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
