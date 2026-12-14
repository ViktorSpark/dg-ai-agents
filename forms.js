/* ------------------------------------------------------------------
   Отправка форм сайта на vicktorspark@yandex.ru.

   Сайт статический (GitHub Pages), поэтому отправка идёт через
   FormSubmit: он принимает POST и пересылает письмо. Если сервис
   недоступен — открываем почтовый клиент с готовым письмом.
------------------------------------------------------------------ */
(function () {
  const ENDPOINT = "https://formsubmit.co/ajax/vicktorspark@yandex.ru";
  const MAIL = "vicktorspark@yandex.ru";

  function mailto(subject, text) {
    window.location.href =
      `mailto:${MAIL}?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(text)}`;
  }

  async function send(fields, subject) {
    const body = new URLSearchParams();

    Object.entries(fields).forEach(([key, value]) => {
      if (value === null || value === undefined) return;
      body.append(key, String(value));
    });

    body.append("_subject", subject);
    body.append("_template", "table");
    body.append("_captcha", "false");

    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: body.toString(),
    });

    let data = {};
    try {
      data = await response.json();
    } catch (error) {
      /* сервис ответил не JSON */
    }

    if (!response.ok || String(data.success) === "false") {
      throw new Error(data.message || "Форма недоступна");
    }

    return data;
  }

  window.DGForm = { send, mailto, email: MAIL };
})();
