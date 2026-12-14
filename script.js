/* DG DAMIR GROUP — AI integration landing page */
(() => {
  "use strict";

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------
     Header + mobile navigation
  ------------------------------------------------------------------ */
  const header = document.getElementById("header");
  const menuToggle = document.getElementById("menuToggle");
  const nav = document.getElementById("nav");

  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ------------------------------------------------------------------
     Scroll reveal
  ------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll(".reveal");

  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    revealItems.forEach((item) => observer.observe(item));
  }

  /* ------------------------------------------------------------------
     Pricing
  ------------------------------------------------------------------ */
  const pricingData = {
    micro: {
      integration: [
        { name: "Старт", scope: "1 агент · 1 сценарий · 1 источник данных", price: "45 000 ₽", note: "обучение включено" },
        { name: "Оптимум", scope: "до 3 агентов · 3 сценария · 2 источника данных", price: "75 000 ₽", note: "обучение включено" },
        { name: "Максимум", scope: "до 5 агентов · A2A-сеть · политика безопасности", price: "120 000 ₽", note: "обучение включено" },
      ],
      support: [
        { name: "Базовый", scope: "1 агент · ответы на вопросы · обновления", price: "10 000 ₽", note: "обучение по запросу" },
        { name: "Стандарт", scope: "до 3 агентов · приоритетные обращения", price: "18 000 ₽", note: "обучение по запросу" },
        { name: "Расширенный", scope: "до 5 агентов · развитие сценариев", price: "30 000 ₽", note: "обучение по запросу" },
      ],
    },
    smb: {
      integration: [
        { name: "Старт", scope: "1–3 агента · 2 сценария · 2 источника данных", price: "150 000 ₽", note: "обучение включено" },
        { name: "Оптимум", scope: "до 5 агентов · 5 сценариев · 3 источника · обучение", price: "290 000 ₽", note: "обучение включено" },
        { name: "Максимум", scope: "до 10 агентов · A2A · безопасность · сложные интеграции", price: "450 000 ₽", note: "обучение включено" },
      ],
      support: [
        { name: "Базовый", scope: "до 5 агентов · поддержка операторов", price: "35 000 ₽", note: "обучение по запросу" },
        { name: "Стандарт", scope: "до 15 агентов · приоритет · развитие", price: "60 000 ₽", note: "обучение по запросу" },
        { name: "Расширенный", scope: "до 30 агентов · выделенный контур", price: "95 000 ₽", note: "обучение по запросу" },
      ],
    },
    large: {
      integration: [
        { name: "Старт", scope: "1–3 агента · 2 сценария · 2 источника", price: "Индивидуально", note: "индивидуальный расчёт" },
        { name: "Оптимум", scope: "до 5 агентов · 5 сценариев · 3 источника", price: "Индивидуально", note: "индивидуальный расчёт" },
        { name: "Максимум", scope: "до 10 агентов · A2A · безопасность · сложные интеграции", price: "Индивидуально", note: "индивидуальный расчёт" },
      ],
      support: [
        { name: "Базовый", scope: "поддержка выбранного контура", price: "120 000 ₽", note: "обучение по запросу" },
        { name: "Стандарт", scope: "приоритетные обращения · развитие", price: "200 000 ₽", note: "обучение по запросу" },
        { name: "Расширенный", scope: "выделенная команда · SLA", price: "350 000 ₽", note: "обучение по запросу" },
      ],
    },
    personal: {
      integration: [
        { name: "Мини", scope: "1 агент · 1 сценарий · личные задачи", price: "1 000 ₽", note: "быстрый старт" },
        { name: "Оптимум", scope: "1 агент · 3 сценария · личная база знаний", price: "5 000 ₽", note: "настройка под вас" },
        { name: "Макси", scope: "1 агент · 5 сценариев · расширенная настройка", price: "10 000 ₽", note: "максимум возможностей" },
      ],
      support: [
        { name: "Базовый", scope: "ответы на вопросы · обновления", price: "1 000 ₽", note: "в месяц" },
        { name: "Стандарт", scope: "приоритет · доработки", price: "3 000 ₽", note: "в месяц" },
        { name: "Расширенный", scope: "личный контур · развитие", price: "5 000 ₽", note: "в месяц" },
      ],
    },
  };

  const pricingGrid = document.getElementById("pricingGrid");
  const sizeTabs = document.querySelectorAll(".tab");
  const modeButtons = document.querySelectorAll(".mode");

  function activeSize() {
    const active = document.querySelector(".tab.is-active");
    return active ? active.dataset.size : "micro";
  }

  function activeMode() {
    const active = document.querySelector(".mode.is-active");
    return active ? active.dataset.mode : "integration";
  }

  function renderPricing() {
    if (!pricingGrid) return;
    const size = activeSize();
    const mode = activeMode();
    const items = pricingData[size][mode];
    const priceLabel = mode === "integration" ? "разово" : "в месяц";

    pricingGrid.innerHTML = items
      .map(
        (item) => `
          <article class="price-card">
            <h3>${item.name}</h3>
            <p class="price-scope">${item.scope}</p>
            <div class="price-value">
              ${item.price}
              <small>${priceLabel}</small>
            </div>
            ${item.note ? `<p class="price-card-note">${item.note}</p>` : ""}
          </article>
        `
      )
      .join("");
  }

  sizeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      sizeTabs.forEach((item) => {
        item.classList.remove("is-active");
        item.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      renderPricing();
    });
  });

  modeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      modeButtons.forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      renderPricing();
    });
  });

  renderPricing();

  /* ------------------------------------------------------------------
     Lead form → mailto
  ------------------------------------------------------------------ */
  /* Prefill the request form from a capability link. */
  const query = new URLSearchParams(window.location.search);
  const requestedCapability = query.get("cap");
  const taskField = document.getElementById("task");

  if (taskField && requestedCapability) {
    if (requestedCapability === "custom") {
      taskField.value =
        "Здравствуйте! У нашей компании есть следующая рутинная задача (или любой свой сценарий)...";
    } else if (window.CAPABILITIES && window.CAPABILITIES[requestedCapability]) {
      taskField.value = window.CAPABILITIES[requestedCapability].prefill;
    }
  }

  const form = document.getElementById("leadForm");

  if (form) {
    const submitBtn = document.getElementById("leadSubmit");
    const statusEl = document.getElementById("leadStatus");

    const setStatus = (message, state) => {
      if (!statusEl) return;
      statusEl.textContent = message || "";
      statusEl.dataset.state = state || "";
    };

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!form.reportValidity()) return;

      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const company = String(data.get("company") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const email = String(data.get("email") || "").trim();
      const size = String(data.get("size") || "").trim();
      const task = String(data.get("task") || "").trim();

      const subject = `Заявка на интеграцию ИИ-агента — ${company || "компания"}`;
      const body = [
        "Заявка с сайта DG DAMIR GROUP",
        "",
        `Имя: ${name}`,
        `Компания: ${company}`,
        `Телефон / MAX: ${phone}`,
        `Email: ${email || "—"}`,
        `Размер компании: ${size}`,
        "",
        "Задача:",
        task || "—",
      ].join("\n");

      const fields = {
        name,
        company,
        phone,
        email: email || "—",
        size,
        task: task || "—",
        _replyto: email || undefined,
      };

      submitBtn.disabled = true;
      submitBtn.textContent = "Отправляем…";
      setStatus("Отправляем заявку…", "progress");

      try {
        if (!window.DGForm) throw new Error("Форма не подключена");
        await window.DGForm.send(fields, subject);
        form.reset();
        form.querySelectorAll("[data-prefill]").forEach((el) => {
          el.value = "";
        });
        submitBtn.textContent = "Отправлено";
        setStatus("Заявка отправлена. Ответим в рабочее время — обычно в течение дня.", "success");
        submitBtn.disabled = false;
        setTimeout(() => {
          submitBtn.textContent = "Отправить заявку";
        }, 4000);
      } catch (error) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Отправить заявку";
        setStatus(
          "Не удалось отправить с сайта. Открываем почтовый клиент — или напишите на vicktorspark@yandex.ru.",
          "error"
        );
        window.setTimeout(() => window.DGForm && window.DGForm.mailto(subject, body), 600);
      }
    });
  }

  /* ------------------------------------------------------------------
     Rotating wireframe globe with agent nodes and changing links
  ------------------------------------------------------------------ */
  const canvas = document.getElementById("globe");

  if (canvas) {
    const ctx = canvas.getContext("2d");
    const shell = canvas.closest(".globe-shell");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cx = 0;
    let cy = 0;
    let radius = 0;
    let rotY = 0.8;
    const rotX = -0.34;
    let raf = null;

    const agents = [
      { label: "AI", lat: 18, lon: 10 },
      { label: "CRM", lat: -12, lon: 62 },
      { label: "1C", lat: 38, lon: -42 },
      { label: "FIN", lat: -34, lon: -18 },
      { label: "HR", lat: 8, lon: 124 },
      { label: "DOC", lat: -46, lon: 145 },
      { label: "OPS", lat: 52, lon: 104 },
      { label: "AN", lat: -8, lon: -92 },
    ];

    const connectionSets = [
      [
        [0, 3],
        [1, 4],
        [2, 5],
        [6, 7],
      ],
      [
        [0, 1],
        [2, 4],
        [3, 6],
        [5, 7],
      ],
      [
        [0, 6],
        [1, 2],
        [3, 5],
        [4, 7],
      ],
    ];

    const latLines = [-60, -30, 0, 30, 60];
    const lonLines = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];

    function resize() {
      if (!shell) return;
      const rect = shell.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = width / 2;
      cy = height / 2;
      radius = Math.min(width, height) * 0.365;
    }

    function project(lat, lon) {
      const phi = (lat * Math.PI) / 180;
      const theta = (lon * Math.PI) / 180 + rotY;

      const x0 = Math.cos(phi) * Math.cos(theta);
      const y0 = Math.sin(phi);
      const z0 = Math.cos(phi) * Math.sin(theta);

      const y1 = y0 * Math.cos(rotX) - z0 * Math.sin(rotX);
      const z1 = y0 * Math.sin(rotX) + z0 * Math.cos(rotX);

      const perspective = 1.9 / (1.9 + z1 * 0.65);

      return {
        x: cx + x0 * radius * perspective,
        y: cy - y1 * radius * perspective,
        z: z1,
        scale: perspective,
      };
    }

    function drawSegment(a, b, baseAlpha) {
      const z = (a.z + b.z) / 2;
      const alpha = z < 0 ? baseAlpha : baseAlpha * 0.24;
      ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    function drawGlobe(time) {
      ctx.clearRect(0, 0, width, height);

      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // outer orbit
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.08, 0, Math.PI * 2);
      ctx.stroke();

      // latitude wireframe
      ctx.lineWidth = 0.65;
      latLines.forEach((lat) => {
        for (let lon = 0; lon < 360; lon += 8) {
          const a = project(lat, lon);
          const b = project(lat, lon + 8);
          drawSegment(a, b, 0.3);
        }
      });

      // longitude wireframe
      lonLines.forEach((lon) => {
        for (let lat = -84; lat < 84; lat += 8) {
          const a = project(lat, lon);
          const b = project(lat + 8, lon);
          drawSegment(a, b, 0.24);
        }
      });

      // surface dots
      latLines.forEach((lat) => {
        lonLines.forEach((lon) => {
          const p = project(lat, lon);
          const alpha = p.z < 0 ? 0.42 : 0.08;
          ctx.fillStyle = `rgba(255,255,255,${alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.z < 0 ? 1.15 : 0.8, 0, Math.PI * 2);
          ctx.fill();
        });
      });

      // changing agent links
      const set =
        connectionSets[Math.floor(time / 6800) % connectionSets.length];

      ctx.setLineDash([3, 7]);
      set.forEach(([from, to], index) => {
        const a = project(agents[from].lat, agents[from].lon);
        const b = project(agents[to].lat, agents[to].lon);

        if (a.z > 0.32 || b.z > 0.32) return;

        const depth = Math.max(0, 1 - (a.z + b.z) / 2);
        ctx.strokeStyle = `rgba(255,255,255,${0.16 + depth * 0.28})`;
        ctx.lineWidth = 0.8;
        ctx.lineDashOffset = -time * 0.012;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        const t = (time * 0.00009 + index * 0.24) % 1;
        const px = a.x + (b.x - a.x) * t;
        const py = a.y + (b.y - a.y) * t;
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.beginPath();
        ctx.arc(px, py, 1.7, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.setLineDash([]);

      // agent nodes
      agents.forEach((agent) => {
        const p = project(agent.lat, agent.lon);
        const front = p.z < 0.1;
        const r = Math.max(11, 15 * p.scale);

        ctx.globalAlpha = front ? 1 : 0.18;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(8,8,8,0.94)";
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.88)";
        ctx.lineWidth = 0.9;
        ctx.stroke();

        if (front) {
          ctx.fillStyle = "#ffffff";
          ctx.font = `700 ${Math.max(6, 6.6 * p.scale)}px "SFMono-Regular", Menlo, monospace`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(agent.label, p.x, p.y + 0.5);
        }

        ctx.globalAlpha = 1;
      });
    }

    function frame(time) {
      rotY += 0.00145;
      drawGlobe(time);
      raf = requestAnimationFrame(frame);
    }

    function start() {
      resize();
      if (prefersReduced) {
        drawGlobe(0);
        return;
      }
      if (raf) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(frame);
    }

    if ("ResizeObserver" in window && shell) {
      const observer = new ResizeObserver(() => {
        resize();
        if (prefersReduced) drawGlobe(0);
      });
      observer.observe(shell);
    } else {
      window.addEventListener("resize", () => {
        resize();
        if (prefersReduced) drawGlobe(0);
      });
    }

    document.addEventListener("visibilitychange", () => {
      if (prefersReduced) return;
      if (document.hidden) {
        if (raf) cancelAnimationFrame(raf);
        raf = null;
      } else if (!raf) {
        raf = requestAnimationFrame(frame);
      }
    });

    start();
  }
})();
