/* ------------------------------------------------------------------
   Отправка форм сайта на vicktorspark@yandex.ru.

   Сайт статический (GitHub Pages), бэкенда нет, поэтому заявки уходят
   через Web3Forms — это форма-сервис с бесплатным тарифом.

   Как подключить (один раз):
   1. Открыть https://web3forms.com
   2. Ввести email vicktorspark@yandex.ru и получить Access Key письмом
   3. Вставить ключ в ACCESS_KEY ниже и закоммитить

   Пока ключ не указан, форма открывает почтовый клиент с готовым письмом.
------------------------------------------------------------------ */
(function () {
  const ACCESS_KEY = "f099d814-6d8a-4169-9b3a-61282657cbc9";
  const ENDPOINT = "https://api.web3forms.com/submit";
  const MAIL = "vicktorspark@yandex.ru";

  function mailto(subject, text) {
    window.location.href =
      `mailto:${MAIL}?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(text)}`;
  }

  async function send(fields, subject) {
    if (!ACCESS_KEY) throw new Error("ACCESS_KEY не задан");

    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        access_key: ACCESS_KEY,
        subject,
        from_name: "Сайт DG DAMIR GROUP",
        botcheck: false,
        ...fields,
      }),
    });

    let data = {};
    try {
      data = await response.json();
    } catch (error) {
      /* сервис ответил не JSON */
    }

    if (!response.ok || data.success !== true) {
      throw new Error(data.message || "Форма недоступна");
    }

    return data;
  }

  window.DGForm = { send, mailto, email: MAIL, ready: Boolean(ACCESS_KEY) };
})();
