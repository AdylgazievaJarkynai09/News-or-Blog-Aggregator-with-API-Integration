
const API_KEY = "3GPCAdOlHfKRZITEtWXy5mzEJeTY6CwWcki0ZkbgO7AUDmcm";
const BASE_URL = "https://api.currentsapi.services/v1";

const $ = id => document.getElementById(id);

const newsType = $("newsType");
const newsDetails = $("newsdetails");
const newsQuery = $("newsQuery");

const COUNTRY = "NG";
const LANGUAGE = "en";
const MAX_ARTICLES = 10;
const NO_IMAGE = "https://placehold.co/400x200?text=No+Image";

// News categories
const CATEGORIES = {
    general: ["general", "General News"],
    business: ["business", "Business"],
    sport: ["sports", "Sports"],
    technology: ["technology", "Technology"],
    entertainment: ["entertainment", "Entertainment"]
};

// Load news from API
async function loadNews(title, endpoint, params = {}) {
    newsType.textContent = title;
    newsDetails.innerHTML = "<p>Loading news...</p>";

    const query = new URLSearchParams({
        apiKey: API_KEY,
        country: COUNTRY,
        page_size: MAX_ARTICLES,
        ...params
    });

    try {
        const response = await fetch(`${BASE_URL}/${endpoint}?${query}`);
        const data = await response.json();

        if (!response.ok || data.status === "error") {
            throw new Error(data.message || "Failed to load news");
        }

        showNews(data.news || []);

    } catch (error) {
        console.error(error);
        newsDetails.innerHTML = `
            <p class="text-danger">Failed to load news.</p>`;
    }
}

// Display news cards
function showNews(articles) {
    if (!articles.length) {
        newsDetails.innerHTML = "<p>No news found.</p>";
        return;
    }

    newsDetails.innerHTML = articles.map(news => `
        <div class="col-6 col-md-4 col-lg-3">
            <div class="card h-100">
                <img class="card-img-top"
                     src="${news.image || NO_IMAGE}"
                     alt="News image"
                     onerror="this.onerror=null;this.src='${NO_IMAGE}'">

                <div class="card-body d-flex flex-column">
                    <h5 class="card-title">${news.title || "Untitled"}</h5>

                    <p class="text-primary">
                        ${news.author || new URL(news.url).hostname}
                    </p>

                    <p class="text-muted small">
                        ${news.published
                            ? new Date(news.published).toLocaleDateString()
                            : "Date unavailable"}
                    </p>

                    <p class="card-text flex-grow-1">
                        ${news.description || "No description available."}
                    </p>

                    <a href="${news.url || "#"}"
                       class="btn btn-dark mt-auto"
                       target="_blank"
                       rel="noopener noreferrer">
                        Read more
                    </a>
                </div>
            </div>
        </div>
    `).join("");
}

// Load headlines
function loadHeadlines() {
    loadNews("Headlines", "latest-news", {
        language: LANGUAGE,
        category: "general"
    });
}

// Search news
function searchNews() {
    const query = newsQuery.value.trim();

    if (!query) return;

    loadNews(`Search: ${query}`, "search", {
        keywords: query,
        language: $("language")?.value || LANGUAGE
    });
}

// Category buttons
Object.entries(CATEGORIES).forEach(([id, [category, title]]) => {
    $(id)?.addEventListener("click", event => {
        event.preventDefault();

        loadNews(title, "latest-news", {
            language: LANGUAGE,
            category
        });
    });
});

// Search button
$("searchBtn")?.addEventListener("click", searchNews);

// Search using Enter
newsQuery?.addEventListener("keydown", event => {
    if (event.key === "Enter") {
        event.preventDefault();
        searchNews();
    }
});

// Return to homepage
$("brand")?.addEventListener("click", event => {
    event.preventDefault();
    newsQuery.value = "";
    loadHeadlines();
});

// Load news when page opens
window.addEventListener("load", loadHeadlines);


