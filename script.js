/* NaijaNews — Currents API (упрощённая версия) */

const API_KEY = "3GPCAdOlHfKRZITEtWXy5mzEJeTY6CwWcki0ZkbgO7AUDmcm";
const BASE_URL = "https://api.currentsapi.services/v1";
const COUNTRY = "NG";
const DEFAULT_LANG = "en";
const MAX_ARTICLES = 10;
const NO_IMAGE = "https://placehold.co/400x200?text=No+Image";

const $ = id => document.getElementById(id);
const newsType = $("newsType");
const newsDetails = $("newsdetails");
const newsQuery = $("newsQuery");

// ID ссылки в navbar -> [категория Currents, заголовок]
const CATEGORIES = {
    general: ["general", "General News"],
    business: ["business", "Business"],
    sport: ["sports", "Sports"],
    technology: ["technology", "Technology"],
    entertainment: ["entertainment", "Entertainment"]
};

/* ---------- Helpers ---------- */

function escapeHtml(text = "") {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML.replace(/"/g, "&quot;");
}

function getSource(url) {
    try {
        return new URL(url).hostname.replace(/^www\./, "");
    } catch {
        return "Unknown source";
    }
}

/* ---------- Load & show news ---------- */

async function loadNews(title, endpoint, params = {}) {
    newsType.innerHTML = `<h4 class="mb-3">${escapeHtml(title)}</h4>`;
    newsDetails.innerHTML = `<p class="text-muted mt-3">Loading news...</p>`;

    const query = new URLSearchParams({
        country: COUNTRY,
        page_size: MAX_ARTICLES,
        ...params
    });

    try {
        const response = await fetch(`${BASE_URL}/${endpoint}?${query}`, {
            headers: { Authorization: `Bearer ${API_KEY}` }
        });
        const data = await response.json();

        if (!response.ok || data.status === "error") {
            throw new Error(data.message || data.msg || `HTTP Error ${response.status}`);
        }

        showNews(data.news || []);
    } catch (error) {
        console.error("Error fetching news:", error);
        newsDetails.innerHTML = `
            <div class="col-12">
                <p class="text-danger mt-3">Failed to load news: ${escapeHtml(error.message)}</p>
            </div>`;
    }
}

function showNews(articles) {
    if (!articles.length) {
        newsDetails.innerHTML = `
            <div class="col-12">
                <p class="text-muted mt-3">No news found.</p>
            </div>`;
        return;
    }

    newsDetails.innerHTML = articles.map(news => {
        const title = news.title || "Untitled";
        const published = news.published
            ? new Date(news.published).toLocaleString()
            : "Date unavailable";

        return `
            <div class="col-6 col-md-4 col-lg-3">
                <div class="card h-100">
                    <img class="card-img-top"
                         src="${escapeHtml(news.image || NO_IMAGE)}"
                         alt="${escapeHtml(title)}"
                         onerror="this.onerror=null;this.src='${NO_IMAGE}'">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${escapeHtml(title)}</h5>
                        <p class="text-primary mb-1">${escapeHtml(news.author || getSource(news.url))}</p>
                        <p class="text-muted small">${escapeHtml(published)}</p>
                        <p class="card-text flex-grow-1">${escapeHtml(news.description || "No description available.")}</p>
                        <a class="btn btn-dark mt-auto"
                           href="${escapeHtml(news.url || "#")}"
                           target="_blank" rel="noopener noreferrer">Read more</a>
                    </div>
                </div>
            </div>`;
    }).join("");
}

/* ---------- Actions ---------- */

const loadHeadlines = () =>
    loadNews("Headlines", "latest-news", { language: DEFAULT_LANG, category: "general" });

function searchNews() {
    const query = newsQuery.value.trim();
    if (!query) return newsQuery.focus();

    loadNews(`Search: ${query}`, "search", {
        keywords: query,
        language: $("language")?.value || DEFAULT_LANG
    });
}

/* ---------- Events ---------- */

for (const [id, [category, title]] of Object.entries(CATEGORIES)) {
    $(id)?.addEventListener("click", event => {
        event.preventDefault();
        loadNews(title, "latest-news", { language: DEFAULT_LANG, category });
    });
}

$("searchBtn")?.addEventListener("click", searchNews);

newsQuery?.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        event.preventDefault();
        searchNews();
    }
});

$("brand")?.addEventListener("click", event => {
    event.preventDefault();
    newsQuery.value = "";
    loadHeadlines();
});

window.addEventListener("load", loadHeadlines);

