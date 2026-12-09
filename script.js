
const API_KEY = "3GPCAdOlHfKRZITEtWXy5mzEJeTY6CwWcki0ZkbgO7AUDmcm";

// ВСТАВЬ СВОЙ КЛЮЧ с newsapi.org
var API_URL = "https://newsapi.org/v2/everything";
var PAGE_SIZE = 20;


var KEYWORDS = {
  general:       { en: "news",          es: "noticias",        fr: "actualités" },
  business:      { en: "business",      es: "negocios",        fr: "économie" },
  sport:         { en: "sports",        es: "deportes",        fr: "sport" },
  technology:    { en: "technology",    es: "tecnología",      fr: "technologie" },
  entertainment: { en: "entertainment", es: "entretenimiento", fr: "divertissement" }
};

var TITLES = {
  general: "General",
  business: "Business",
  sport: "Sports",
  technology: "Technology",
  entertainment: "Entertainment"
};

var currentCategory = "general";

var newsType = document.getElementById("newsType");
var newsDetails = document.getElementById("newsdetails");
var queryInput = document.getElementById("newsQuery");
var searchBtn = document.getElementById("searchBtn");
var languageSelect = document.getElementById("language");
var sortSelect = document.getElementById("sortBy");

function esc(text) {
  var div = document.createElement("div");
  div.textContent = text == null ? "" : text;
  return div.innerHTML;
}

function buildQuery(searchText) {
  if (searchText) return searchText;

  var words = KEYWORDS[currentCategory];
  var lang = languageSelect.value;

  if (lang && words[lang]) return words[lang];

  // "All languages": ищем по слову на всех языках сразу
  return Object.keys(words).map(function (k) { return words[k]; }).join(" OR ");
}

function showMessage(text, type) {
  newsDetails.innerHTML =
    '<div class="col-12"><div class="alert alert-' + (type || "info") + '">' +
    esc(text) + "</div></div>";
}

function setActiveLink(category) {
  document.querySelectorAll(".navbar-nav .nav-link").forEach(function (a) {
    a.classList.toggle("active", a.id === category);
  });
}

function renderArticles(articles) {
  if (!articles.length) {
    showMessage("Ничего не найдено. Попробуй другой язык или запрос.", "warning");
    return;
  }

  newsDetails.innerHTML = articles.map(function (a) {
    var img = a.urlToImage
      ? '<img src="' + esc(a.urlToImage) + '" class="card-img-top" alt="" ' +
        'onerror="this.style.display=\'none\'">'
      : "";
    var date = a.publishedAt ? new Date(a.publishedAt).toLocaleString() : "";
    var source = a.source && a.source.name ? a.source.name : "";

    return (
      '<div class="col-md-6 col-lg-4 mb-4">' +
        '<div class="card h-100">' +
          img +
          '<div class="card-body d-flex flex-column">' +
            '<h5 class="card-title">' + esc(a.title) + "</h5>" +
            '<p class="card-text">' + esc(a.description || "") + "</p>" +
            '<p class="text-muted small mt-auto mb-2">' + esc(source) +
              (source && date ? " · " : "") + esc(date) + "</p>" +
            '<a href="' + esc(a.url) + '" target="_blank" rel="noopener" ' +
              'class="btn btn-dark btn-sm">Читать</a>' +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }).join("");
}

function loadNews(searchText) {
  var params = new URLSearchParams({
    q: buildQuery(searchText),
    sortBy: sortSelect.value,
    pageSize: PAGE_SIZE,
    apiKey: API_KEY
  });

  // Язык добавляем, только если выбран конкретный
  if (languageSelect.value) params.set("language", languageSelect.value);

  newsType.innerHTML = '<h4 class="mb-3">' +
    (searchText ? "Результаты: " + esc(searchText) : TITLES[currentCategory]) + "</h4>";
  showMessage("Загрузка...", "secondary");

  fetch(API_URL + "?" + params.toString())
    .then(function (res) { return res.json(); })
    .then(function (data) {
      if (data.status !== "ok") {
        throw new Error(data.message || "Ошибка API");
      }
      renderArticles(data.articles || []);
    })
    .catch(function (err) {
      showMessage("Не удалось загрузить новости: " + err.message, "danger");
    });
}

function openCategory(category) {
  currentCategory = category;
  queryInput.value = "";
  setActiveLink(category);
  loadNews("");
}

function runSearch() {
  var text = queryInput.value.trim();
  if (!text) {
    loadNews("");
    return;
  }
  setActiveLink("");
  loadNews(text);
}

// Клики по жанрам
Object.keys(KEYWORDS).forEach(function (category) {
  document.getElementById(category).addEventListener("click", function (e) {
    e.preventDefault();
    openCategory(category);
  });
});

document.getElementById("brand").addEventListener("click", function (e) {
  e.preventDefault();
  openCategory("general");
});

// Поиск: кнопка и Enter (без перезагрузки страницы)
searchBtn.addEventListener("click", runSearch);
document.querySelector(".search-box").addEventListener("submit", function (e) {
  e.preventDefault();
  runSearch();
});

// Смена языка или сортировки перезагружает текущую ленту
languageSelect.addEventListener("change", runSearch);
sortSelect.addEventListener("change", runSearch);

openCategory("general");


