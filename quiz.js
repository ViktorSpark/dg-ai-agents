/* Floating AI questionnaire: 10 questions + custom answer + contacts + email summary. */
(() => {
  "use strict";

  const EMAIL = "vicktorspark@yandex.ru";
  const STORAGE_KEY = "dgQuizState";
  const RETURN_KEY = "dgQuizReturn";

  const QUESTIONS = [
    {
      id: "size",
      title: "Сколько человек в компании?",
      type: "single",
      options: ["1–15", "16–50", "51–99", "100–500", "500+"],
    },
    {
      id: "tasks",
      title: "Какие задачи хотите ускорить?",
      hint: "Можно выбрать несколько",
      type: "multi",
      options: [
        "Заявки",
        "КП и продажи",
        "Счета и оплаты",
        "Финансы",
        "Отчёты",
        "Клиентская база",
        "Коммуникации",
        "Аналитика",
        "Планирование",
        "Другое",
      ],
    },
    {
      id: "routine",
      title: "Где сейчас больше всего рутины?",
      hint: "Можно выбрать несколько",
      type: "multi",
      options: [
        "Почта и мессенджеры",
        "Excel и таблицы",
        "1С",
        "CRM",
        "Документы",
        "Звонки",
        "Отчёты",
        "Другое",
      ],
    },
    {
      id: "systems",
      title: "Какие системы уже используете?",
      hint: "Можно выбрать несколько",
      type: "multi",
      options: [
        "1С",
        "CRM / Битрикс24",
        "Google Sheets",
        "Excel",
        "Банк",
        "Телефония",
        "MAX",
        "ВКонтакте",
        "Другое",
      ],
    },
    {
      id: "priority",
      title: "Что важнее в первую очередь?",
      type: "single",
      options: ["Скорость", "Точность", "Прозрачность", "Снизить нагрузку", "Рост продаж"],
    },
    {
      id: "data",
      title: "Есть ли ограничения по данным?",
      type: "single",
      options: ["Только локальный контур", "Облако в РФ", "Гибрид", "Пока не знаем"],
    },
    {
      id: "users",
      title: "Кто будет пользоваться агентом?",
      hint: "Можно выбрать несколько",
      type: "multi",
      options: ["Руководитель", "Продажи", "Бухгалтерия", "Поддержка", "Операторы", "Вся команда"],
    },
    {
      id: "timeline",
      title: "Какой срок пилота комфортен?",
      type: "single",
      options: ["1–2 недели", "2–4 недели", "1–2 месяца", "Обсудим"],
    },
    {
      id: "budget",
      title: "Какой бюджет на интеграцию рассматриваете?",
      type: "single",
      options: ["до 45 тыс. ₽", "45–120 тыс. ₽", "150–300 тыс. ₽", "300–500 тыс. ₽", "больше 500 тыс. ₽", "Обсудим"],
    },
    {
      id: "start",
      title: "Как быстро хотите начать?",
      type: "single",
      options: ["На этой неделе", "В течение месяца", "В следующем квартале", "Пока изучаем"],
    },
  ];

  const root = document.createElement("div");
  root.innerHTML = `
    <button class="quiz-fab" id="quizFab" type="button" aria-label="Пройти опрос: подобрать сценарий" title="Пройти опрос — подобрать сценарий">
      <span class="quiz-fab-mark">AI</span>
      <span class="quiz-fab-text">опрос</span>
    </button>

    <div class="quiz-modal" id="quizModal" role="dialog" aria-modal="true" aria-labelledby="quizTitle">
      <div class="quiz-card">
        <div class="quiz-head">
          <div>
            <div class="quiz-kicker">DG DAMIR GROUP · AI</div>
            <div class="quiz-title" id="quizTitle">Подберём сценарий</div>
          </div>
          <button class="quiz-close" id="quizClose" type="button" aria-label="Закрыть опрос">×</button>
        </div>

        <div class="quiz-progress">
          <div class="quiz-progress-bar"><div class="quiz-progress-fill" id="quizProgressFill"></div></div>
          <div class="quiz-count" id="quizCount">01 / 10</div>
        </div>

        <div class="quiz-body" id="quizBody"></div>

        <div class="quiz-footer" id="quizFooter">
          <button class="quiz-btn quiz-btn-ghost" id="quizBack" type="button">← Назад</button>
          <button class="quiz-btn quiz-btn-primary" id="quizNext" type="button" disabled>Далее →</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(root);

  const fab = document.getElementById("quizFab");
  const modal = document.getElementById("quizModal");
  const closeBtn = document.getElementById("quizClose");
  const bodyEl = document.getElementById("quizBody");
  const footer = document.getElementById("quizFooter");
  const backBtn = document.getElementById("quizBack");
  const nextBtn = document.getElementById("quizNext");
  const progressFill = document.getElementById("quizProgressFill");
  const countEl = document.getElementById("quizCount");

  const answers = {};
  let customAnswers = {};
  let contactState = {
    name: "",
    company: "",
    phone: "",
    email: "",
    consent: false,
  };
  let step = 0;
  let singleTimer = null;

  function isContactStep() {
    return step >= QUESTIONS.length;
  }

  function currentQuestion() {
    return QUESTIONS[step];
  }

  function hasAnswer(question) {
    const value = answers[question.id];
    const custom = (customAnswers[question.id] || "").trim();
    if (question.type === "multi") {
      return (Array.isArray(value) && value.length > 0) || Boolean(custom);
    }
    return Boolean(value) || Boolean(custom);
  }

  function selectedClass(question, option) {
    const value = answers[question.id];
    if (question.type === "multi") {
      return Array.isArray(value) && value.includes(option) ? " is-selected" : "";
    }
    return value === option ? " is-selected" : "";
  }

  function saveState() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          step,
          answers,
          customAnswers,
          contact: contactState,
          savedAt: Date.now(),
        })
      );
    } catch (error) {
      /* localStorage can be unavailable or full. */
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const state = JSON.parse(raw);
      if (!state || typeof state !== "object") return null;
      if (state.savedAt && Date.now() - state.savedAt > 24 * 60 * 60 * 1000) {
        localStorage.removeItem(STORAGE_KEY);
        return null;
      }
      return state;
    } catch (error) {
      return null;
    }
  }

  function applyState(state) {
    Object.keys(answers).forEach((key) => delete answers[key]);
    Object.assign(answers, state.answers || {});
    customAnswers = state.customAnswers || {};
    contactState = {
      name: "",
      company: "",
      phone: "",
      email: "",
      consent: false,
      ...(state.contact || {}),
    };
    step = Math.min(QUESTIONS.length, Math.max(0, Number(state.step) || 0));
  }

  function updateProgress() {
    const total = QUESTIONS.length;
    const shown = Math.min(step + 1, total);
    if (progressFill) progressFill.style.width = `${(shown / total) * 100}%`;
    if (countEl) {
      countEl.textContent = isContactStep()
        ? "Контакты"
        : `${String(step + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    }
  }

  function updateChips() {
    const question = currentQuestion();
    if (!question) return;
    bodyEl.querySelectorAll(".quiz-chip").forEach((chip) => {
      chip.classList.toggle("is-selected", selectedClass(question, chip.dataset.value).includes("is-selected"));
    });
    if (nextBtn) nextBtn.disabled = !hasAnswer(question);
  }

  function renderQuestion() {
    const question = currentQuestion();
    if (!question) return;

    bodyEl.innerHTML = `
      <h3 class="quiz-question">${question.title}</h3>
      ${question.hint ? `<p class="quiz-hint">${question.hint}</p>` : ""}
      <div class="quiz-chips">
        ${question.options
          .map(
            (option) => `
              <button class="quiz-chip${selectedClass(question, option)}" type="button" data-value="${option}">
                ${option}
              </button>
            `
          )
          .join("")}
      </div>
      <div class="quiz-custom">
        <label for="quizCustom">Свой вариант</label>
        <input id="quizCustom" type="text" placeholder="Если не нашли подходящий вариант...">
      </div>
    `;

    const customInput = bodyEl.querySelector("#quizCustom");
    if (customInput) {
      customInput.value = customAnswers[question.id] || "";
      customInput.addEventListener("input", () => {
        const value = customInput.value.trim();
        customAnswers[question.id] = customInput.value;

        if (question.type === "single" && value) {
          delete answers[question.id];
          updateChips();
        } else if (nextBtn) {
          nextBtn.disabled = !hasAnswer(question);
        }

        saveState();
      });
    }

    bodyEl.querySelectorAll(".quiz-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        const value = chip.dataset.value;

        if (question.type === "multi") {
          const current = Array.isArray(answers[question.id]) ? answers[question.id] : [];
          const index = current.indexOf(value);
          if (index >= 0) current.splice(index, 1);
          else current.push(value);
          answers[question.id] = current;
          updateChips();
          saveState();
          return;
        }

        answers[question.id] = value;
        customAnswers[question.id] = "";
        if (customInput) customInput.value = "";
        updateChips();
        saveState();

        clearTimeout(singleTimer);
        const targetStep = step;
        singleTimer = setTimeout(() => {
          if (step === targetStep && answers[question.id] === value) next();
        }, 260);
      });
    });

    if (footer) footer.style.display = "flex";
    if (backBtn) backBtn.disabled = step === 0;
    if (nextBtn) {
      nextBtn.disabled = !hasAnswer(question);
      nextBtn.textContent = step === QUESTIONS.length - 1 ? "К контактам →" : "Далее →";
    }
  }

  function contactValues() {
    const value = (id) => {
      const el = document.getElementById(id);
      return el ? el.value.trim() : "";
    };
    return {
      name: value("quizName"),
      company: value("quizCompany"),
      phone: value("quizPhone"),
      email: value("quizEmail"),
    };
  }

  function buildSummary(contact = contactValues()) {
    const lines = [];
    lines.push("Анкета с сайта DG DAMIR GROUP");
    lines.push(`Дата: ${new Date().toLocaleString("ru-RU")}`);
    lines.push("");
    lines.push(`Имя: ${contact.name || "—"}`);
    lines.push(`Компания: ${contact.company || "—"}`);
    lines.push(`Телефон / MAX: ${contact.phone || "—"}`);
    lines.push(`Email: ${contact.email || "—"}`);
    lines.push("");
    lines.push("Ответы:");

    QUESTIONS.forEach((question, index) => {
      const value = answers[question.id];
      const custom = (customAnswers[question.id] || "").trim();
      const selected = Array.isArray(value) ? value.join(", ") : value || "";

      lines.push(`${index + 1}. ${question.title}`);
      if (selected) lines.push(`   ${selected}`);
      if (custom) lines.push(`   Свой вариант: ${custom}`);
      if (!selected && !custom) lines.push("   —");
    });

    return lines.join("\n");
  }

  function renderContact() {
    bodyEl.innerHTML = `
      <h3 class="quiz-question">Куда отправить подбор?</h3>
      <p class="quiz-hint">Оставьте контакты — вернёмся с предложением по вашему сценарию.</p>
      <form class="quiz-contact" id="quizContactForm">
        <div class="quiz-field">
          <label for="quizName">Имя</label>
          <input id="quizName" name="name" type="text" placeholder="Как к вам обращаться" required>
        </div>
        <div class="quiz-field">
          <label for="quizCompany">Компания</label>
          <input id="quizCompany" name="company" type="text" placeholder="Название компании" required>
        </div>
        <div class="quiz-field">
          <label for="quizPhone">Телефон / MAX</label>
          <input id="quizPhone" name="phone" type="tel" placeholder="+7 ..." required>
        </div>
        <div class="quiz-field">
          <label for="quizEmail">Email</label>
          <input id="quizEmail" name="email" type="email" placeholder="you@company.ru" required>
        </div>
        <label class="quiz-consent">
          <input id="quizConsent" type="checkbox" required>
          <span>Согласен на обработку персональных данных и с <a href="privacy.html?from=quiz" target="_blank" rel="noopener">политикой конфиденциальности</a></span>
        </label>
        <div class="quiz-actions">
          <button class="quiz-btn quiz-btn-ghost" type="button" id="quizContactBack">← Назад</button>
          <button class="quiz-btn quiz-btn-primary" type="submit">Отправить анкету</button>
          <button class="quiz-btn quiz-btn-ghost" type="button" id="quizCopy">Скопировать ответы</button>
        </div>
        <p class="quiz-status" id="quizStatus"></p>
        <pre class="quiz-summary" id="quizSummary"></pre>
      </form>
    `;

    if (footer) footer.style.display = "none";
    updateProgress();

    const nameEl = document.getElementById("quizName");
    const companyEl = document.getElementById("quizCompany");
    const phoneEl = document.getElementById("quizPhone");
    const emailEl = document.getElementById("quizEmail");
    const consentEl = document.getElementById("quizConsent");

    nameEl.value = contactState.name || "";
    companyEl.value = contactState.company || "";
    phoneEl.value = contactState.phone || "";
    emailEl.value = contactState.email || "";
    consentEl.checked = Boolean(contactState.consent);

    const syncContact = () => {
      contactState = {
        name: nameEl.value.trim(),
        company: companyEl.value.trim(),
        phone: phoneEl.value.trim(),
        email: emailEl.value.trim(),
        consent: consentEl.checked,
      };
      saveState();
    };

    [nameEl, companyEl, phoneEl, emailEl].forEach((el) => el.addEventListener("input", syncContact));
    consentEl.addEventListener("change", syncContact);

    const privacyLink = bodyEl.querySelector('a[href^="privacy.html"]');
    if (privacyLink) {
      privacyLink.addEventListener("click", () => {
        syncContact();
        try {
          localStorage.setItem(RETURN_KEY, "1");
        } catch (error) {
          /* ignore */
        }
      });
    }

    const form = document.getElementById("quizContactForm");
    const contactBack = document.getElementById("quizContactBack");
    const copyBtn = document.getElementById("quizCopy");
    const summaryEl = document.getElementById("quizSummary");
    const statusEl = document.getElementById("quizStatus");

    contactBack.addEventListener("click", () => {
      saveState();
      step = QUESTIONS.length - 1;
      render();
    });

    copyBtn.addEventListener("click", async () => {
      const text = buildSummary();
      summaryEl.textContent = text;
      summaryEl.classList.add("is-visible");
      statusEl.textContent = "Ответы готовы.";

      try {
        await navigator.clipboard.writeText(text);
        statusEl.textContent = "Ответы скопированы.";
      } catch (error) {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
        statusEl.textContent = "Ответы скопированы.";
      }
    });

    const submitBtn = form.querySelector('button[type="submit"]');

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      syncContact();
      const contact = contactValues();
      const text = buildSummary(contact);
      summaryEl.textContent = text;
      summaryEl.classList.add("is-visible");

      const subject = `Анкета с сайта DG DAMIR GROUP — ${contact.company || "компания"}`;

      submitBtn.disabled = true;
      submitBtn.textContent = "Отправляем…";
      statusEl.textContent = "Отправляем анкету…";
      statusEl.dataset.state = "progress";

      try {
        if (!window.DGForm) throw new Error("Форма не подключена");

        await window.DGForm.send(
          {
            name: contact.name,
            company: contact.company,
            phone: contact.phone,
            email: contact.email,
            answers: text,
            _replyto: contact.email,
          },
          subject
        );

        statusEl.textContent =
          "Анкета отправлена. Спасибо! Свяжемся с вами — обычно в течение рабочего дня.";
        statusEl.dataset.state = "success";
        submitBtn.textContent = "Отправлено";
        form.querySelectorAll("input, textarea, select").forEach((el) => {
          el.disabled = true;
        });
        form.querySelectorAll(".quiz-btn").forEach((el) => {
          if (el !== submitBtn) el.disabled = true;
        });

        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch (error) {
          /* ignore */
        }
      } catch (error) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Отправить анкету";
        statusEl.textContent =
          "Не удалось отправить с сайта. Открываем почтовый клиент — или скопируйте ответы.";
        statusEl.dataset.state = "error";

        window.setTimeout(() => {
          if (window.DGForm) {
            window.DGForm.mailto(subject, text);
          } else {
            window.location.href =
              `mailto:${EMAIL}` +
              `?subject=${encodeURIComponent(subject)}` +
              `&body=${encodeURIComponent(text)}`;
          }
        }, 600);
      }
    });
  }

  function render() {
    clearTimeout(singleTimer);
    updateProgress();

    if (isContactStep()) {
      renderContact();
      return;
    }

    renderQuestion();
  }

  function next() {
    clearTimeout(singleTimer);
    saveState();
    if (step < QUESTIONS.length) {
      step += 1;
      render();
    }
  }

  function back() {
    clearTimeout(singleTimer);
    saveState();
    if (step > 0) {
      step -= 1;
      render();
    }
  }

  function openQuiz() {
    clearTimeout(singleTimer);
    const state = loadState();

    if (state) {
      applyState(state);
    } else {
      step = 0;
      Object.keys(answers).forEach((key) => delete answers[key]);
      customAnswers = {};
      contactState = { name: "", company: "", phone: "", email: "", consent: false };
    }

    modal.classList.add("is-open");
    document.body.classList.add("quiz-open");
    render();
    closeBtn.focus();
  }

  function closeQuiz() {
    clearTimeout(singleTimer);
    saveState();
    modal.classList.remove("is-open");
    document.body.classList.remove("quiz-open");
    fab.focus();
  }

  fab.addEventListener("click", openQuiz);
  closeBtn.addEventListener("click", closeQuiz);
  backBtn.addEventListener("click", back);
  nextBtn.addEventListener("click", next);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeQuiz();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal.classList.contains("is-open")) closeQuiz();
  });

  const contactSection = document.getElementById("contact");
  if (contactSection && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        fab.classList.toggle("is-hidden", entry.isIntersecting);
      },
      { threshold: 0.15 }
    );
    observer.observe(contactSection);
  }

  // Return from the privacy page: reopen the saved form at the contact step.
  const params = new URLSearchParams(window.location.search);
  const shouldReturn = params.get("quiz") === "return" || localStorage.getItem(RETURN_KEY) === "1";
  if (shouldReturn) {
    try {
      localStorage.removeItem(RETURN_KEY);
    } catch (error) {
      /* ignore */
    }
    openQuiz();
  }
})();
