const searchInput = document.querySelector("#game-search");
const filterButtons = [...document.querySelectorAll("[data-filter]")];
const gameCards = [...document.querySelectorAll(".game-card")];
const emptyState = document.querySelector("#empty-state");
const menuButton = document.querySelector(".menu-toggle");
const header = document.querySelector(".site-header");

let activeFilter = "all";

function updateGames() {
  const query = (searchInput?.value || "").trim().toLowerCase();
  let visible = 0;
  gameCards.forEach((card) => {
    const matchesName = card.dataset.name.toLowerCase().includes(query);
    const matchesFilter = activeFilter === "all" || card.dataset.status === activeFilter;
    const show = matchesName && matchesFilter;
    card.hidden = !show;
    if (show) visible += 1;
  });
  if (emptyState) emptyState.hidden = visible !== 0;
}

searchInput?.addEventListener("input", updateGames);
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("selected", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    updateGames();
  });
});

menuButton?.addEventListener("click", () => {
  const isOpen = header.classList.toggle("menu-open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.textContent = isOpen ? "×" : "☰";
});

document.querySelectorAll(".main-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    header.classList.remove("menu-open");
    menuButton?.setAttribute("aria-expanded", "false");
    if (menuButton) menuButton.textContent = "☰";
  });
});

const year = document.querySelector("#year");
if (year) year.textContent = new Date().getFullYear();

updateGames();