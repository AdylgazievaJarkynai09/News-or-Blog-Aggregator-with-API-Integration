
/* ========================================
   NaijaNews — Currents API
   ======================================== */

// Вставь свой Currents API key вместо YOUR_CURRENTS_API_KEY
const API_KEY = "3GPCAdOlHfKRZITEtWXy5mzEJeTY6CwWcki0ZkbgO7AUDmcm";

const BASE_URL = "https://api.currentsapi.services/v1";
const COUNTRY = "NG";
const DEFAULT_LANG = "en";
const MAX_ARTICLES = 10;


/* ========================================
   DOM Elements
   ======================================== */

const newsType = document.getElementById("newsType");
const newsDetails = document.getElementById("newsdetails");
const newsQuery = document.getElementById("newsQuery");
const searchBtn = document.getElementById("searchBtn");
const brand = document.getElementById("brand");

const languageSelect = document.getElementById("language");
const sortSelect = document.getElementById("sortBy");


/* ========================================
   Categories
   ======================================== */

// ID ссылки в navbar -> категория Currents и заголовок

const CATEGORIES = {
    general: ["general", "General News"],
    business: ["business", "Business"],
    sport: ["sports", "Sports"],
    technology: ["technology", "Technology"],
    entertainment: ["entertainment", "Entertainment"]
};


/* ========================================
   Helpers
   ======================================== */

function escapeHtml(text = "") {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}


function buildUrl(endpoint, params = {}) {
    const query = new URLSearchParams();

    for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== "") {
            query.set(key, value);
        }
    }

    return `${BASE_URL}/${endpoint}?${query.toString()}`;
}


function getApiHeaders() {
    return {
        "Authorization": `Bearer ${API_KEY}`
    };
}


/* ========================================
   API Request
   ======================================== */

async function fetchNews(url) {
    const response = await fetch(url, {
        method: "GET",
        headers: getApiHeaders()
    });

    const data = await response.json();

    if (!response.ok || data.status === "error") {
        throw new Error(
            data.message ||
            data.msg ||
            `HTTP Error ${response.status}`
        );
    }

    return data.news || [];
}


/* ========================================
   Load News
   ======================================== */

async function loadNews(title, url) {
    newsType.innerHTML = `
        <h4 class="mb-3">${escapeHtml(title)}</h4>
    `;

    newsDetails.innerHTML = `
        <p class="text-muted mt-3">Loading news...</p>
    `;

    try {
        const articles = await fetchNews(url);

        showNews(articles);

    } catch (error) {
        console.error("Error fetching news:", error);

        newsDetails.innerHTML = `
            <div class="col-12">
                <p class="text-danger mt-3">
                    Failed to load news:
                    ${escapeHtml(error.message)}
                </p>
            </div>
        `;
    }
}


/* ========================================
   Display News
   ======================================== */

function showNews(articles) {
    if (!articles.length) {
        newsDetails.innerHTML = `
            <div class="col-12">
                <p class="text-muted mt-3">
                    No news found.
                </p>
            </div>
        `;
        return;
    }

    newsDetails.innerHTML = articles.map(news => {

        const image = news.image ||
            "https://placehold.co/400x200?text=No+Image";

        const title = news.title || "Untitled";

        const description = news.description || "No description available.";

        const source = news.author || getSourceFromUrl(news.url);

        const published = news.published
            ? new Date(news.published).toLocaleString()
            : "Date unavailable";

        const url = news.url || "#";

        return `
            <div class="col-6 col-md-4 col-lg-3">
                <div class="card h-100">

                    <img
                        class="card-img-top"
                        src="${escapeHtml(image)}"
                        alt="${escapeHtml(title)}"
                        onerror="this.onerror=null;this.src='https://placehold.co/400x200?text=No+Image'"
                    >

                    <div class="card-body d-flex flex-column">

                        <h5 class="card-title">
                            ${escapeHtml(title)}
                        </h5>

                        <p class="text-primary mb-1">
                            ${escapeHtml(source)}
                        </p>

                        <p class="text-muted small">
                            ${escapeHtml(published)}
                        </p>

                        <p class="card-text flex-grow-1">
                            ${escapeHtml(description)}
                        </p>

                        <a
                            class="btn btn-dark mt-auto"
                            href="${escapeHtml(url)}"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            Read more
                        </a>

                    </div>
                </div>
            </div>
        `;

    }).join("");
}


/* ========================================
   Get Source Name
   ======================================== */

function getSourceFromUrl(url) {
    if (!url) {
        return "Unknown source";
    }

    try {
        return new URL(url).hostname.replace(/^www\./, "");
    } catch {
        return "News source";
    }
}


/* ========================================
   Category Navigation
   ======================================== */

for (const [id, [category, title]] of Object.entries(CATEGORIES)) {

    const element = document.getElementById(id);

    if (!element) continue;

    element.addEventListener("click", event => {

        event.preventDefault();

        const url = buildUrl("latest-news", {
            country: COUNTRY,
            language: DEFAULT_LANG,
            category: category,
            page_size: MAX_ARTICLES
        });

        loadNews(title, url);

    });

}


/* ========================================
   Search News
   ======================================== */

function searchNews() {

    const query = (newsQuery.value || "").trim();

    if (!query) {
        newsQuery.focus();
        return;
    }

    const language = languageSelect?.value || DEFAULT_LANG;

    const sortBy = sortSelect?.value || "publishedAt";

    const url = buildUrl("search", {
        keywords: query,
        language: language,
        country: COUNTRY,
        page_size: MAX_ARTICLES
    });

    loadNews(`Search: ${query}`, url);
}


/* ========================================
   Search Button
   ======================================== */

if (searchBtn) {
    searchBtn.addEventListener("click", searchNews);
}


/* ========================================
   Enter Key
   ======================================== */

if (newsQuery) {

    newsQuery.addEventListener("keydown", event => {

        if (event.key === "Enter") {
            event.preventDefault();
            searchNews();
        }

    });

}


/* ========================================
   Brand — Home
   ======================================== */

if (brand) {

    brand.addEventListener("click", event => {

        event.preventDefault();

        newsQuery.value = "";

        const url = buildUrl("latest-news", {
            country: COUNTRY,
            language: DEFAULT_LANG,
            category: "general",
            page_size: MAX_ARTICLES
        });

        loadNews("Headlines", url);

    });

}


/* ========================================
   Initial News
   ======================================== */

window.addEventListener("load", () => {

    const url = buildUrl("latest-news", {
        country: COUNTRY,
        language: DEFAULT_LANG,
        category: "general",
        page_size: MAX_ARTICLES
    });

    loadNews("Headlines", url);

});

