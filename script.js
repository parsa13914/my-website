
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const newsCards = document.querySelectorAll(".news-card");
const noResults = document.getElementById("noResults");

function searchNews() {
  const query = searchInput.value.trim().toLowerCase();
  let visibleCount = 0;

  newsCards.forEach((card) => {
    const text = card.innerText.toLowerCase();
    const matches = text.includes(query);

    card.style.display = matches ? "" : "none";

    if (matches) {
      visibleCount++;
    }
  });

  noResults.hidden = visibleCount !== 0;
}

searchButton.addEventListener("click", searchNews);

searchInput.addEventListener("input", searchNews);

searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    searchNews();
  }
});
