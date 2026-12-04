
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const newsGrid = document.querySelector(".news-grid");
const noResults = document.getElementById("noResults");

let allNews = [];

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

async function loadJSON(file) {
  const response = await fetch(file);
  if (!response.ok) throw new Error("خطا در دریافت " + file);

  const data = await response.json();
  if (!Array.isArray(data)) throw new Error("ساختار " + file + " اشتباه است");

  return data;
}

// اخبار
function renderNews(news) {
  newsGrid.innerHTML = "";

  if (!news.length) {
    newsGrid.innerHTML = '<p>هنوز خبری منتشر نشده است.</p>';
    noResults.hidden = true;
    return;
  }

  news.forEach(item => {
    const card = document.createElement("article");
    card.className = "news-card";

    const image = item.image
      ? `<img class="news-image" src="${escapeHTML(item.image)}" alt="${escapeHTML(item.title)}">`
      : '<div class="news-image">⚽</div>';

    card.innerHTML = `
      ${image}
      <div class="news-content">
        <span class="category">${escapeHTML(item.category)}</span>
        <h3>${escapeHTML(item.title)}</h3>
        <p>${escapeHTML(item.summary)}</p>
        <span class="date">${escapeHTML(item.date)}</span>
      </div>
    `;

    newsGrid.appendChild(card);
  });

  noResults.hidden = true;
}

// ایجاد بخش‌های جدید
const resultsSection = document.getElementById("results");

const extraSections = document.createElement("div");
extraSections.innerHTML = `
  <section id="fixtures" class="section">
    <div class="section-heading">
      <h2>برنامه مسابقات</h2>
      <span>بازی‌های پیش رو</span>
    </div>
    <div id="fixturesGrid" class="results-grid"></div>
  </section>

  <section id="standings" class="section">
    <div class="section-heading">
      <h2>جدول لیگ</h2>
      <span>رده‌بندی تیم‌ها</span>
    </div>
    <div id="standingsTable"></div>
  </section>

  <section id="scorers" class="section">
    <div class="section-heading">
      <h2>گلزنان و پاسورها</h2>
      <span>آمار بازیکنان</span>
    </div>
    <div id="scorersGrid" class="results-grid"></div>
  </section>
`;

if (resultsSection) {
  resultsSection.insertAdjacentElement("afterend", extraSections);
}

// نتایج مسابقات
async function loadResults() {
  const grid = document.querySelector("#results .results-grid");

  try {
    const results = await loadJSON("results.json");

    if (!results.length) {
      grid.innerHTML = "<p>هنوز نتیجه‌ای ثبت نشده است.</p>";
      return;
    }

    grid.innerHTML = results.map(item => `
      <article class="result-card">
        <h3>${escapeHTML(item.home)} - ${escapeHTML(item.away)}</h3>
        <strong>${escapeHTML(item.homeScore)} : ${escapeHTML(item.awayScore)}</strong>
        <p>${escapeHTML(item.competition)} | ${escapeHTML(item.date)}</p>
      </article>
    `).join("");
  } catch {
    grid.innerHTML = "<p>دریافت نتایج با مشکل مواجه شد.</p>";
  }
}

// برنامه مسابقات
async function loadFixtures() {
  const grid = document.getElementById("fixturesGrid");

  try {
    const fixtures = await loadJSON("fixtures.json");

    if (!fixtures.length) {
      grid.innerHTML = "<p>هنوز مسابقه‌ای ثبت نشده است.</p>";
      return;
    }

    grid.innerHTML = fixtures.map(item => `
      <article class="result-card">
        <h3>${escapeHTML(item.home)} - ${escapeHTML(item.away)}</h3>
        <strong>${escapeHTML(item.time)}</strong>
        <p>${escapeHTML(item.competition)}</p>
        <p>${escapeHTML(item.date)} | ${escapeHTML(item.stadium)}</p>
      </article>
    `).join("");
  } catch {
    grid.innerHTML = "<p>دریافت برنامه مسابقات با مشکل مواجه شد.</p>";
  }
}

// جدول لیگ
async function loadStandings() {
  const container = document.getElementById("standingsTable");

  try {
    const teams = await loadJSON("standings.json");

    if (!teams.length) {
      container.innerHTML = "<p>هنوز جدول لیگی ثبت نشده است.</p>";
      return;
    }

    const sorted = [...teams].sort((a, b) => Number(b.points) - Number(a.points));

    container.innerHTML = `
      <div style="overflow-x:auto">
        <table style="width:100%;border-collapse:collapse;text-align:center;min-width:550px">
          <thead>
            <tr>
              <th>رتبه</th>
              <th>تیم</th>
              <th>بازی</th>
              <th>برد</th>
              <th>مساوی</th>
              <th>باخت</th>
              <th>گل زده</th>
              <th>گل خورده</th>
              <th>امتیاز</th>
            </tr>
          </thead>
          <tbody>
            ${sorted.map((team,index) => `
              <tr>
                <td>${index + 1}</td>
                <td>${escapeHTML(team.team)}</td>
                <td>${escapeHTML(team.played)}</td>
                <td>${escapeHTML(team.won)}</td>
                <td>${escapeHTML(team.drawn)}</td>
                <td>${escapeHTML(team.lost)}</td>
                <td>${escapeHTML(team.goalsFor)}</td>
                <td>${escapeHTML(team.goalsAgainst)}</td>
                <td><strong>${escapeHTML(team.points)}</strong></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  } catch {
    container.innerHTML = "<p>دریافت جدول لیگ با مشکل مواجه شد.</p>";
  }
}

// گلزنان و پاسورها
async function loadScorers() {
  const grid = document.getElementById("scorersGrid");

  try {
    const players = await loadJSON("scorers.json");

    if (!players.length) {
      grid.innerHTML = "<p>هنوز آماری ثبت نشده است.</p>";
      return;
    }

    const sorted = [...players].sort((a,b) => Number(b.goals) - Number(a.goals));

    grid.innerHTML = sorted.map(player => `
      <article class="result-card">
        <h3>${escapeHTML(player.player)}</h3>
        <p>${escapeHTML(player.team)}</p>
        <strong>گل: ${escapeHTML(player.goals)}</strong>
        <p>پاس گل: ${escapeHTML(player.assists)}</p>
      </article>
    `).join("");
  } catch {
    grid.innerHTML = "<p>دریافت آمار بازیکنان با مشکل مواجه شد.</p>";
  }
}

// جست‌وجوی اخبار
function searchNews() {
  const query = searchInput.value.trim().toLowerCase();

  const filtered = allNews.filter(item => {
    const text = [
      item.title,
      item.category,
      item.summary
    ].join(" ").toLowerCase();

    return text.includes(query);
  });

  renderNews(filtered);

  if (query && filtered.length === 0) {
    noResults.hidden = false;
  }
}

if (searchButton) {
  searchButton.addEventListener("click", searchNews);
}

if (searchInput) {
  searchInput.addEventListener("input", searchNews);

  searchInput.addEventListener("keydown", event => {
    if (event.key === "Enter") searchNews();
  });
}

// بارگذاری همه اطلاعات
async function startSite() {
  try {
    allNews = await loadJSON("news.json");
    renderNews(allNews);
  } catch {
    newsGrid.innerHTML = "<p>دریافت اخبار با مشکل مواجه شد.</p>";
  }

  await Promise.all([
    loadResults(),
    loadFixtures(),
    loadStandings(),
    loadScorers()
  ]);
}

startSite();
