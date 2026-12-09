// Spaceflight News API: ключ не нужен, CORS открыт, работает и на localhost, и на GitHub Pages
var API_BASE = "https://api.spaceflightnewsapi.net/v4/";

var TITLES = {
  articles: "Articles",
  blogs: "Blogs",
  reports: "Reports"
};

var currentType = "articles";
var currentSearch = "";
var offset = 0;
var requestId = 0;

var newsType = document.getElementById("newsType");
var newsDetails = document.getElementById("newsdetails");
var queryInput = document.getElementById("newsQuery");
var searchBtn = document.getElementById("searchBtn");
var perPageSelect = document.getElementById("perPage");
var sortSelect = document.getElementById("sortBy");

// Кнопка "Load more" создаётся скриптом сразу после списка новостей
var moreWrap = document.createElement("div");
moreWrap.className = "text-center mb-4";
newsDetails.after(moreWrap);

function esc(text) {
  var div = document.createElement("div");
  div.textContent = text == null ? "" : text;
  return div.innerHTML;
}

function safeUrl(url) {
  return /^https?:\/\//i.test(url || "") ? url : "#";
}

function showMessage(text, type) {
  newsDetails.innerHTML =
    '<div class="col-12"><div class="alert alert-' + (type || "info") + '">' +
    esc(text) + "</div></div>";
  moreWrap.innerHTML = "";
}

function setActiveLink(type) {
  document.querySelectorAll(".navbar-nav .nav-link").forEach(function (a) {
    a.classList.toggle("active", a.id === type);
  });
}

function cardHtml(item) {
  var img = item.image_url
    ? '<img src="' + esc(item.image_url) + '" class="card-img-top" alt="" ' +
      'onerror="this.style.display=\'none\'">'
    : "";
  var date = item.published_at ? new Date(item.published_at).toLocaleDateString() : "";

  return (
    '<div class="col-md-6 col-lg-4 mb-4">' +
      '<div class="card h-100">' +
        img +
        '<div class="card-body d-flex flex-column">' +
          '<h5 class="card-title">' + esc(item.title) + "</h5>" +
          '<p class="card-text">' + esc(item.summary || "") + "</p>" +
          '<p class="text-muted small mt-auto mb-2">' + esc(item.news_site) +
            (item.news_site && date ? " · " : "") + esc(date) + "</p>" +
          '<a href="' + esc(safeUrl(item.url)) + '" target="_blank" rel="noopener" ' +
            'class="btn btn-dark btn-sm">Read more</a>' +
        "</div>" +
      "</div>" +
    "</div>"
  );
}

// append = true: добавить к уже показанным (кнопка Load more)
function loadNews(append) {
  var myRequest = ++requestId;
  var limit = perPageSelect.value;

  if (!append) {
    offset = 0;
    showMessage("Loading...", "secondary");
  }

  var params = new URLSearchParams({
    limit: limit,
    offset: offset,
    ordering: sortSelect.value
  });
  if (currentSearch) params.set("search", currentSearch);

  fetch(API_BASE + currentType + "/?" + params.toString())
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (data) {
      if (myRequest !== requestId) return; // пришёл устаревший ответ

      var items = data.results || [];

      newsType.innerHTML = '<h4 class="mb-3">' +
        (currentSearch ? "Search: " + esc(currentSearch) + " · " : "") +
        TITLES[currentType] + " (" + data.count + ")</h4>";

      if (!append) newsDetails.innerHTML = "";
      if (!items.length && !append) {
        showMessage("Nothing found. Try another search.", "warning");
        return;
      }

      newsDetails.insertAdjacentHTML("beforeend", items.map(cardHtml).join(""));

      offset += items.length;
      moreWrap.innerHTML = data.next
        ? '<button type="button" class="btn btn-dark" id="moreBtn">Load more</button>'
        : "";
      var moreBtn = document.getElementById("moreBtn");
      if (moreBtn) moreBtn.addEventListener("click", function () {
        moreBtn.disabled = true;
        loadNews(true);
      });
    })
    .catch(function (err) {
      if (myRequest !== requestId) return;
      showMessage("Could not load news: " + err.message, "danger");
    });
}

function openType(type) {
  currentType = type;
  currentSearch = "";
  queryInput.value = "";
  setActiveLink(type);
  loadNews(false);
}

function runSearch() {
  currentSearch = queryInput.value.trim();
  loadNews(false);
}

// Клики по разделам
Object.keys(TITLES).forEach(function (type) {
  document.getElementById(type).addEventListener("click", function (e) {
    e.preventDefault();
    openType(type);
  });
});

document.getElementById("brand").addEventListener("click", function (e) {
  e.preventDefault();
  openType("articles");
});

// Поиск: кнопка и Enter (без перезагрузки страницы)
searchBtn.addEventListener("click", runSearch);
document.querySelector(".search-box").addEventListener("submit", function (e) {
  e.preventDefault();
  runSearch();
});

// Смена сортировки или количества перезагружает ленту
perPageSelect.addEventListener("change", function () { loadNews(false); });
sortSelect.addEventListener("change", function () { loadNews(false); });

openType("articles");
openCategory("general");


