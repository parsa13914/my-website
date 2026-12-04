
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const newsGrid = document.querySelector(".news-grid");
const noResults = document.getElementById("noResults");

let allNews = [];

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function renderNews(news) {
  newsGrid.innerHTML = "";

  if (news.length === 0) {
    newsGrid.innerHTML =
      '<p class="empty-news">هنوز خبری منتشر نشده است.</p>';
    noResults.hidden = true;
    return;
  }

  news.forEach((item) => {
    const card = document.createElement("article");
    card.className = "news-card";

    const image = item.image
      ? `<img class="news-image" src="${escapeHTML(item.image)}" alt="${escapeHTML(item.title)}">`
      : '<div class="news-image">⚽</div>';

    const title = escapeHTML(item.title);
    const category = escapeHTML(item.category);
    const summary = escapeHTML(item.summary);
    const date = escapeHTML(item.date);

    card.innerHTML = `
      ${image}
      <div class="news-content">
        <span class="category">${category}</span>
        <h3>${title}</h3>
        <p>${summary}</p>
        <span class="date">${date}</span>
      </div>
    `;

    newsGrid.appendChild(card);
  });

  noResults.hidden = true;
}

function searchNews() {
  const query = searchInput.value.trim().toLowerCase();

  const filteredNews = allNews.filter((item) => {
    const text = [
      item.title,
      item.category,
      item.summary
    ].join(" ").toLowerCase();

    return text.includes(query);
  });

  renderNews(filteredNews);

  if (query && filteredNews.length === 0) {
    noResults.hidden = false;
  }
}

async function loadNews() {
  try {
    const response = await fetch("news.json");

    if (!response.ok) {
      throw new Error("خطا در دریافت خبرها");
    }

    allNews = await response.json();

    if (!Array.isArray(allNews)) {
      throw new Error("ساختار فایل خبرها اشتباه است");
    }

    renderNews(allNews);
  } catch (error) {
    newsGrid.innerHTML =
      '<p>دریافت خبرها با مشکل مواجه شد.</p>';
  }
}

searchButton.addEventListener("click", searchNews);
searchInput.addEventListener("input", searchNews);

searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    searchNews();
  }
});

loadNews();
