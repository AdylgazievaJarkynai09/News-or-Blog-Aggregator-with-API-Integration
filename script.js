const API_KEY = "c8dc8cb7d9622d3ad5e73635dd1150d2";
const COUNTRY = "ng";
const LANG = "en";
const BASE_URL = "https://gnews.io/api/v4";
const MAX_ARTICLES = 10;

const newsType = document.getElementById("newsType");
const newsDetails = document.getElementById("newsdetails");
const newsQuery = document.getElementById("newsQuery");
const searchBtn = document.getElementById("searchBtn");
const brand = document.getElementById("brand");

// id ссылки в навбаре -> [категория GNews, заголовок]
const CATEGORIES = {
  general: ["general", "General News"],
  business: ["business", "Business"],
  sport: ["sports", "Sports"],
  technology: ["technology", "Technology"],
  entertainment: ["entertainment", "Entertainment"],
};

function buildUrl(path, params) {
  const query = new URLSearchParams({ ...params, apikey: API_KEY, max: MAX_ARTICLES });
  for (const [key, value] of [...query]) {
    if (!value) query.delete(key);
  }
  return `${BASE_URL}/${path}?${query}`;
}

function escapeHtml(text = "") {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

async function loadNews(title, url) {
  newsType.innerHTML = `<h4 class="mb-3">${escapeHtml(title)}</h4>`;
  newsDetails.innerHTML = `<p class="text-muted mt-3">Загрузка...</p>`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    if (!response.ok) {
      const msg = Array.isArray(data.errors)
        ? data.errors.join(", ")
        : `HTTP ${response.status}`;
      throw new Error(msg);
    }

    showNews(data.articles || []);
  } catch (error) {
    console.error("Error fetching news:", error);
    newsDetails.innerHTML = `<p class="text-danger mt-3">Не удалось загрузить новости: ${escapeHtml(error.message)}</p>`;
  }
}

function showNews(articles) {
  if (!articles.length) {
    newsDetails.innerHTML = `<p class="text-muted mt-3">Ничего не найдено</p>`;
    return;
  }

  newsDetails.innerHTML = articles
    .map(
      (news) => `
      <div class="col-sm-6 col-md-4 col-lg-3 mt-3">
        <div class="card h-100">
          <img class="card-img-top" src="${news.image || "https://placehold.co/400x200"}"
               alt="News Image" onerror="this.src='https://placehold.co/400x200'">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title">${escapeHtml(news.title)}</h5>
            <p class="text-primary mb-1">${escapeHtml(news.source.name)}</p>
            <p class="text-muted small">${new Date(news.publishedAt).toLocaleString()}</p>
            <p class="text-muted flex-grow-1">${escapeHtml(news.description || "")}</p>
            <a class="btn btn-dark mt-auto" href="${news.url}" target="_blank" rel="noopener">Read more</a>
          </div>
        </div>
      </div>`
    )
    .join("");
}

// Клик по категориям в бургер-меню
for (const [id, [category, title]] of Object.entries(CATEGORIES)) {
  const el = document.getElementById(id);
  if (!el) continue;

  el.addEventListener("click", (e) => {
    e.preventDefault();
    loadNews(
      title,
      buildUrl("top-headlines", { country: COUNTRY, lang: LANG, category })
    );
  });
}

// Поиск: ключевое слово + язык + сортировка
if (searchBtn) {
  searchBtn.addEventListener("click", () => {
    const q = (newsQuery.value || "").trim();
    if (!q) return;

    const language = document.getElementById("language")?.value || "";
    const sortBy = document.getElementById("sortBy")?.value || "publishedAt";

    const url = buildUrl("search", {
      q,
      lang: language || LANG,
      country: COUNTRY,
      sortby: sortBy,
    });

    loadNews(`Search: ${q}`, url);
  });
}

// Enter в поле поиска
if (newsQuery) {
  newsQuery.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      searchBtn?.click();
    }
  });
}

// Клик по логотипу — сброс к общей ленте
if (brand) {
  brand.addEventListener("click", (e) => {
    e.preventDefault();
    newsQuery.value = "";
    loadNews(
      "Headlines",
      buildUrl("top-headlines", { country: COUNTRY, lang: LANG, category: "general" })
    );
  });
}

// Стартовая загрузка
window.addEventListener("load", () => {
  loadNews(
    "Headlines",
    buildUrl("top-headlines", { country: COUNTRY, lang: LANG, category: "general" })
  );
});
