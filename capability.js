/* Capability detail page: content, prompt animation, tables, charts. */
(() => {
  "use strict";

  const order = window.CAPABILITY_ORDER || [];
  const data = window.CAPABILITIES || {};
  const params = new URLSearchParams(window.location.search);
  const requested = params.get("cap");
  const id = data[requested] ? requested : order[0];
  const cap = data[id];

  if (!cap) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const byId = (id) => document.getElementById(id);

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setText(id, value) {
    const el = byId(id);
    if (el) el.textContent = value;
  }

  function setHtml(id, value) {
    const el = byId(id);
    if (el) el.innerHTML = value;
  }

  /* ------------------------------------------------------------------
     Page content
  ------------------------------------------------------------------ */
  document.title = `${cap.title} — DG DAMIR GROUP`;
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute("content", cap.summary);

  setText("capProgress", `${cap.num} / ${String(order.length).padStart(2, "0")}`);
  setText("capTitle", cap.title);
  setText("capSummary", cap.summary);

  setHtml(
    "capDescription",
    (cap.description || []).map((p) => `<p>${escapeHtml(p)}</p>`).join("")
  );

  setHtml(
    "flowSources",
    (cap.channels || [])
      .map(
        (channel, index) => `
          <div class="source-card">
            <span class="source-index">0${index + 1}</span>
            <strong>${escapeHtml(channel.label)}</strong>
            <small>${escapeHtml(channel.note)}</small>
          </div>
        `
      )
      .join("")
  );

  setText("flowOutput", cap.output);

  setHtml(
    "capAside",
    (cap.aside || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")
  );

  const prefillHref = `index.html?cap=${encodeURIComponent(cap.id)}#contact`;
  const prefillTop = byId("capPrefillTop");
  const prefillBottom = byId("capPrefill");
  if (prefillTop) prefillTop.href = prefillHref;
  if (prefillBottom) prefillBottom.href = prefillHref;

  /* ------------------------------------------------------------------
     Prev / next
  ------------------------------------------------------------------ */
  const index = order.indexOf(cap.id);
  const prevId = order[(index - 1 + order.length) % order.length];
  const nextId = order[(index + 1) % order.length];
  const prev = data[prevId];
  const next = data[nextId];

  const prevLink = byId("prevLink");
  const nextLink = byId("nextLink");

  if (prevLink) {
    if (index > 0 && prev) {
      prevLink.href = `capability.html?cap=${prevId}`;
      prevLink.textContent = `← Назад · ${prev.title}`;
    } else {
      prevLink.href = "index.html#capabilities";
      prevLink.textContent = "← Все возможности";
    }
  }

  if (nextLink) {
    if (index < order.length - 1 && next) {
      nextLink.href = `capability.html?cap=${nextId}`;
      nextLink.textContent = `Далее · ${next.title} →`;
    } else {
      nextLink.href = "index.html?cap=custom#contact";
      nextLink.textContent = "Обсудить ваш сценарий →";
    }
  }

  /* ------------------------------------------------------------------
     Response rendering
  ------------------------------------------------------------------ */
  function renderTable(response) {
    const emphasis = response.emphasisCols || [];
    const head = response.columns
      .map((column) => `<th>${escapeHtml(column)}</th>`)
      .join("");

    const rows = response.rows
      .map(
        (row, rowIndex) => `
          <tr style="--i:${rowIndex}">
            ${row
              .map(
                (cell, cellIndex) =>
                  `<td class="${emphasis.includes(cellIndex) ? "is-strong" : ""}">${escapeHtml(cell)}</td>`
              )
              .join("")}
          </tr>
        `
      )
      .join("");

    return `<div class="table-wrap"><table class="agent-table"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function formatNumber(value) {
    return Number(value).toLocaleString("ru-RU");
  }

  function renderChart(chart) {
    if (!chart || !chart.values || !chart.values.length) return "";

    const width = 600;
    const height = 220;
    const padX = 38;
    const padTop = 30;
    const padBottom = 38;
    const base = height - padBottom;
    const max = Math.max(...chart.values, 1);
    const labels = chart.labels || [];
    const values = chart.values;
    const suffix = chart.suffix || "";

    const grid = [0, 0.25, 0.5, 0.75, 1]
      .map((ratio) => {
        const y = padTop + (1 - ratio) * (base - padTop);
        return `<line class="grid-line" x1="${padX}" y1="${y}" x2="${width - padX}" y2="${y}" />`;
      })
      .join("");

    let body = "";

    if (chart.type === "line") {
      const n = values.length;
      const step = n > 1 ? (width - padX * 2) / (n - 1) : 0;
      const points = values.map((value, i) => {
        const x = padX + i * step;
        const y = padTop + (1 - value / max) * (base - padTop);
        return { x, y, value };
      });

      const path = points
        .map((point, i) => `${i === 0 ? "M" : "L"} ${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
        .join(" ");

      body += `<path class="line" pathLength="1" d="${path}" />`;

      body += points
        .map(
          (point, i) => `
            <circle class="point" cx="${point.x}" cy="${point.y}" r="3.2" style="--i:${i}" />
            <text class="chart-value" x="${point.x}" y="${point.y - 9}">${formatNumber(point.value)}${escapeHtml(suffix)}</text>
            <text class="chart-label" x="${point.x}" y="${height - 16}">${escapeHtml(labels[i] || "")}</text>
          `
        )
        .join("");
    } else {
      const innerWidth = width - padX * 2;
      const barWidth = Math.min(54, (innerWidth / values.length) * 0.54);
      const gap = values.length > 1 ? (innerWidth - barWidth * values.length) / (values.length - 1) : 0;

      body += values
        .map((value, i) => {
          const barHeight = (value / max) * (base - padTop);
          const x = padX + i * (barWidth + gap);
          const y = base - barHeight;

          return `
            <rect class="bar" x="${x}" y="${y}" width="${barWidth}" height="${barHeight}" rx="2" style="--i:${i}" />
            <text class="chart-value" x="${x + barWidth / 2}" y="${y - 8}">${formatNumber(value)}${escapeHtml(suffix)}</text>
            <text class="chart-label" x="${x + barWidth / 2}" y="${height - 16}">${escapeHtml(labels[i] || "")}</text>
          `;
        })
        .join("");
    }

    return `
      <div class="chart">
        <p class="chart-title">${escapeHtml(chart.title || "")}</p>
        <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeHtml(chart.title || "График")}">
          ${grid}
          ${body}
        </svg>
      </div>
    `;
  }

  function renderResponse(response) {
    if (!response) return "";

    let html = "";

    if (response.type === "table") {
      html += renderTable(response);
    } else if (response.type === "text") {
      html += `<div class="agent-text">${(response.lines || [])
        .map((line, i) => `<p class="agent-line" style="--i:${i}">${escapeHtml(line)}</p>`)
        .join("")}</div>`;
    } else if (response.type === "letter") {
      html += `
        <div class="agent-letter">
          <div class="letter-subject">${escapeHtml(response.subject || "Письмо")}</div>
          <div class="letter-body">
            ${(response.lines || [])
              .map((line, i) => `<p class="agent-line" style="--i:${i}">${escapeHtml(line)}</p>`)
              .join("")}
          </div>
        </div>
      `;
    } else if (response.type === "insight") {
      html += `<div class="insight-grid">${(response.items || [])
        .map(
          (item, i) => `
            <div class="insight-item" style="--i:${i}">
              <h4>${escapeHtml(item.title)}</h4>
              <p>${escapeHtml(item.text)}</p>
            </div>
          `
        )
        .join("")}</div>`;
    }

    if (response.chart) {
      html += renderChart(response.chart);
    }

    if (response.status && response.status.steps) {
      html += `<div class="status-steps">${response.status.steps
        .map(
          (step) => `<div class="status-step is-${escapeHtml(step.state)}">${escapeHtml(step.label)}</div>`
        )
        .join("")}</div>`;
    }

    if (response.note) {
      html += `<p class="response-note">${escapeHtml(response.note)}</p>`;
    }

    return html;
  }

  /* ------------------------------------------------------------------
     Prompt typing + response reveal
  ------------------------------------------------------------------ */
  const windowEl = byId("demoWindow");
  const typedPrompt = byId("typedPrompt");
  const cursor = byId("cursor");
  const thinking = byId("thinking");
  const responseContent = byId("responseContent");
  const replayBtn = byId("replayBtn");

  let timer = null;
  let started = false;

  function resetDemo() {
    if (timer) clearTimeout(timer);
    timer = null;
    if (typedPrompt) typedPrompt.textContent = "";
    if (cursor) cursor.style.display = "inline-block";
    if (thinking) thinking.classList.remove("is-visible");
    if (responseContent) {
      responseContent.innerHTML = "";
      responseContent.classList.remove("is-visible");
    }
  }

  function revealResponse() {
    if (thinking) thinking.classList.remove("is-visible");
    if (!responseContent) return;
    responseContent.innerHTML = renderResponse(cap.response);
    requestAnimationFrame(() => {
      responseContent.classList.add("is-visible");
    });
  }

  function showThinkingAndResponse() {
    if (thinking) thinking.classList.add("is-visible");
    timer = setTimeout(revealResponse, prefersReduced ? 0 : 480);
  }

  function playDemo() {
    resetDemo();

    if (!typedPrompt) return;

    if (prefersReduced) {
      typedPrompt.textContent = cap.prompt || "";
      if (cursor) cursor.style.display = "none";
      showThinkingAndResponse();
      return;
    }

    const prompt = cap.prompt || "";
    let position = 0;
    const chunkSize = 2;

    const step = () => {
      position = Math.min(prompt.length, position + chunkSize);
      typedPrompt.textContent = prompt.slice(0, position);

      if (position < prompt.length) {
        timer = setTimeout(step, 12);
      } else {
        if (cursor) cursor.style.display = "none";
        showThinkingAndResponse();
      }
    };

    step();
  }

  if (replayBtn) {
    replayBtn.addEventListener("click", () => {
      started = true;
      playDemo();
    });
  }

  if (windowEl) {
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.some((entry) => entry.isIntersecting);
          if (!visible || started) return;
          started = true;
          playDemo();
          observer.disconnect();
        },
        { threshold: 0.2 }
      );
      observer.observe(windowEl);
    } else {
      playDemo();
    }
  }
})();
