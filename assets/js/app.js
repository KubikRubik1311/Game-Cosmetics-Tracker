const searchInput = document.querySelector("#game-search");
const filterButtons = [...document.querySelectorAll("[data-filter]")];
const gameCards = [...document.querySelectorAll(".game-card")];
const emptyState = document.querySelector("#empty-state");
const menuButton = document.querySelector(".menu-toggle");
const header = document.querySelector(".site-header");
const languageButton = document.querySelector(".language-toggle");

let activeFilter = "all";
function readSavedLanguage() {
  try {
    const saved = localStorage.getItem("cosmetic-tracker-language");
    return saved === "ru" || saved === "en" ? saved : "en";
  } catch (error) {
    return "en";
  }
}
function saveLanguage(value) {
  try { localStorage.setItem("cosmetic-tracker-language", value); } catch (error) {}
}
let language = readSavedLanguage();

const translations = {
  en: {
    nav: ["Games", "Features", "Community", "About"],
    headerAction: "Get involved",
    eyebrow: ["INDEPENDENT GAMING PROJECT", "THE LIBRARY", "MADE FOR COLLECTORS", "THE COMMUNITY", "ABOUT THIS PROJECT"],
    heroTitle: "Your games.<br><span class=\"gradient-text\">Every cosmetic.</span><br>One place.",
    heroCopy: "Explore item collections, follow cosmetic updates and keep track of the things you care about — across multiple games.",
    explore: "Explore games", what: "What is this?", heroNote: "Built for players, shaped by the community.",
    gamesTitle: "Choose your game<span class=\"accent-dot\">.</span>",
    gamesCopy: "The platform is designed to grow. Pick a game to explore its tracker.",
    search: "Find a game...", filters: ["All games", "Available trackers", "In development"],
    first: "FIRST TRACKER", battle: "BATTLE ROYALE", inDev: "IN DEVELOPMENT", cosmetics: "Cosmetics",
    fortniteDesc: "Outfits, emotes, pickaxes, gliders and item shop history.", follow: "Follow development",
    later: "COMING LATER", tactical: "TACTICAL FPS", weaponSkins: "Player cosmetics", planned: "PLANNED",
    valorantDesc: "Player cards, sprays and player titles.",
    csCategory: "Items & finishes", counter: "COUNTER-STRIKE", csDesc: "Community and profile cosmetics are not connected yet.",
    rocketCategory: "Car customisation", soccer: "SOCCER meets CARS", rocketDesc: "Decals, wheels, bodies, boosts and more.",
    plannedTracker: "Planned tracker", empty: "No games match that search. Try another name.",
    featuresTitle: "More than a list<span class=\"accent-dot\">.</span>",
    featureTitles: ["Discover", "Track", "Connect"],
    featureText: [
      "Find cosmetics, browse categories and explore collections without digging through scattered pages.",
      "Follow item appearances and updates where reliable public data is available.",
      "Share feedback, suggest features and help shape the next game trackers."
    ],
    communityTitle: "Built with players.<br><span class=\"gradient-text\">Improved together.</span>",
    communityText: "Have an idea, spotted an issue or want to suggest a game? Send feedback directly to the project team. Community features may be added as the project grows.",
    feedback: "Send feedback", feedbackNote: "Project feedback and suggestions are welcome.",
    aboutTitle: "Independent by design<span class=\"accent-dot\">.</span>",
    aboutText: "Cosmetic Tracker was created by Danya as an independent project within the Danya Hub ecosystem. It is a free, non-commercial fan-made project and is not affiliated with, endorsed by, or sponsored by Epic Games, Riot Games, Valve, Psyonix or any game publisher. All game names and related marks belong to their respective owners. Portions of the materials used are trademarks and/or copyrighted works of Epic Games, Inc. All rights reserved by Epic. This material is not official and is not endorsed by Epic.",
    footerCopy: "An independent project created by Danya within the Danya Hub ecosystem.",
    footerAbout: "About", footerCommunity: "Community", footerContact: "Contact",
    docTitle: "Cosmetic Tracker — Game cosmetics, in one place",
    description: "Track game cosmetics, explore item collections and follow updates across your favourite games. An independent project created by Danya within the Danya Hub ecosystem."
  },
  ru: {
    nav: ["Игры", "Возможности", "Сообщество", "О проекте"],
    headerAction: "Присоединиться",
    eyebrow: ["НЕЗАВИСИМЫЙ ИГРОВОЙ ПРОЕКТ", "КАТАЛОГ ИГР", "ДЛЯ КОЛЛЕКЦИОНЕРОВ", "СООБЩЕСТВО", "О ПРОЕКТЕ"],
    heroTitle: "Твои игры.<br><span class=\"gradient-text\">Вся косметика.</span><br>В одном месте.",
    heroCopy: "Изучай коллекции предметов, следи за обновлениями косметики и отслеживай то, что тебе интересно, сразу в нескольких играх.",
    explore: "Выбрать игру", what: "О проекте", heroNote: "Создано для игроков и развивается вместе с ними.",
    gamesTitle: "Выбери игру<span class=\"accent-dot\">.</span>",
    gamesCopy: "Платформа будет расширяться. Выбери игру, чтобы перейти к её трекеру.",
    search: "Найти игру...", filters: ["Все игры", "Доступные трекеры", "В разработке"],
    first: "ПЕРВЫЙ ТРЕКЕР", battle: "КОРОЛЕВСКАЯ БИТВА", inDev: "В РАЗРАБОТКЕ", cosmetics: "Косметика",
    fortniteDesc: "Облики, эмоции, кирки, дельтапланы и история магазина.",
    follow: "Следить за разработкой", later: "ПОЗЖЕ", tactical: "ТАКТИЧЕСКИЙ ШУТЕР",
    weaponSkins: "Косметика игроков", planned: "В ПЛАНАХ",
    valorantDesc: "Карточки игроков, граффити и звания.",
    csCategory: "Предметы и отделки", counter: "COUNTER-STRIKE",
    csDesc: "Отделки оружия, наклейки, кейсы и коллекции.",
    rocketCategory: "Кастомизация машин", soccer: "ФУТБОЛ НА МАШИНАХ",
    rocketDesc: "Декали, колёса, кузова, ускорители и многое другое.",
    plannedTracker: "Трекер в планах", empty: "Игры не найдены. Попробуй другое название.",
    featuresTitle: "Больше, чем список<span class=\"accent-dot\">.</span>",
    featureTitles: ["Находи", "Отслеживай", "Участвуй"],
    featureText: [
      "Находи косметику, просматривай категории и изучай коллекции в одном месте.",
      "Следи за появлением предметов и обновлениями там, где доступны надёжные открытые данные.",
      "Оставляй отзывы, предлагай функции и помогай развивать трекеры новых игр."
    ],
    communityTitle: "Создано для игроков.<br><span class=\"gradient-text\">Развиваем вместе.</span>",
    communityText: "Есть идея, заметил ошибку или хочешь предложить игру? Отправь отзыв команде проекта. По мере развития могут появиться дополнительные функции сообщества.",
    feedback: "Отправить отзыв", feedbackNote: "Мы открыты к отзывам и предложениям.",
    aboutTitle: "Независимый проект<span class=\"accent-dot\">.</span>",
    aboutText: "Cosmetic Tracker создан Даней как самостоятельный проект в экосистеме Danya Hub. Это бесплатный некоммерческий фанатский проект, не связанный с Epic Games, Riot Games, Valve, Psyonix или другими издателями игр и не одобренный ими. Названия игр и связанные с ними обозначения принадлежат соответствующим правообладателям. Часть используемых материалов является товарными знаками и/или объектами авторского права Epic Games, Inc. Все права принадлежат Epic. Этот материал не является официальным и не одобрен Epic.",
    footerCopy: "Независимый проект, созданный Даней в экосистеме Danya Hub.",
    footerAbout: "О проекте", footerCommunity: "Сообщество", footerContact: "Контакты",
    docTitle: "Cosmetic Tracker — косметика из игр в одном месте",
    description: "Отслеживай игровую косметику, изучай коллекции и следи за обновлениями в разных играх. Независимый проект Дани в экосистеме Danya Hub."
  }
};

function setLanguage(nextLanguage) {
  language = nextLanguage;
  const t = translations[language];
  document.documentElement.lang = language;
  document.title = t.docTitle;
  document.querySelector('meta[name="description"]')?.setAttribute("content", t.description);
  document.querySelectorAll(".main-nav a").forEach((el, i) => el.textContent = t.nav[i]);
  document.querySelector(".header-link").innerHTML = t.headerAction + ' <span aria-hidden="true">↗</span>';
  document.querySelector(".hero .eyebrow").innerHTML = '<span class="live-dot"></span> ' + t.eyebrow[0];
  document.querySelector(".hero h1").innerHTML = t.heroTitle;
  document.querySelector(".hero-copy").textContent = t.heroCopy;
  document.querySelector(".hero-actions .button-primary").innerHTML = t.explore + " <span>↘</span>";
  document.querySelector(".hero-actions .button-quiet").textContent = t.what;
  document.querySelector(".hero-note").innerHTML = '<span class="note-line"></span> ' + t.heroNote;
  document.querySelector(".section-heading .eyebrow").textContent = t.eyebrow[1];
  document.querySelector(".section-heading h2").innerHTML = t.gamesTitle;
  document.querySelector(".section-copy").textContent = t.gamesCopy;
  searchInput.placeholder = t.search;
  searchInput.setAttribute("aria-label", t.search);
  filterButtons.forEach((button, i) => button.textContent = t.filters[i]);
  const cards = language === "ru" ? [
    ["КАТАЛОГ ДОСТУПЕН","КОРОЛЕВСКАЯ БИТВА","КАТАЛОГ ДОСТУПЕН","Библиотека косметики","Облики, эмоции, кирки, дельтапланы и история магазина.","Открыть каталог"],
    ["КАТАЛОГ ДОСТУПЕН","ТАКТИЧЕСКИЙ ШУТЕР","КАТАЛОГ ДОСТУПЕН","Косметика игроков","Карточки игроков, граффити и звания.","Открыть каталог"],
    ["АГЕНТЫ ДОСТУПНЫ","COUNTER-STRIKE","АГЕНТЫ ДОСТУПНЫ","Агенты игроков","63 модели персонажей. Предметы, связанные с оружием, не включены.","Открыть каталог агентов"],
    ["КАТАЛОГ ДОСТУПЕН","ФУТБОЛ НА МАШИНАХ","КАТАЛОГ ДОСТУПЕН","Кастомизация машин","Кузова, декали, колёса, ускорители и другое.","Открыть каталог"],
    ["ВНЕШНИЙ УКАЗАТЕЛЬ","КОРОЛЕВСКАЯ БИТВА","ВНЕШНИЙ УКАЗАТЕЛЬ","Облики легенд","1 886 обликов 26 персонажей во внешнем справочнике.","Открыть указатель"],
    ["ЧАСТИЧНЫЕ ДАННЫЕ","ГЕРОЙСКИЙ ШУТЕР","ЧАСТИЧНЫЕ ДАННЫЕ","Облики героев","Доступно 250 обликов героев; полный каталог ещё в разработке.","Открыть частичный каталог"],
    ["ПОЗЖЕ","КОРОЛЕВСКАЯ БИТВА","В РАЗРАБОТКЕ","Каталог одежды","Ищем отдельный проверенный источник одежды и костюмов.","Следить за обновлениями"],
    ["КАТАЛОГ ДОСТУПЕН","ПЕСОЧНИЦА","КАТАЛОГ ДОСТУПЕН","Скины и аксессуары","Скины, плащи и модели носимых украшений.","Открыть каталог"],
    ["ПОЗЖЕ","ТАКТИЧЕСКИЙ ШУТЕР","В РАЗРАБОТКЕ","Косметика оперативников","Ищем проверенные данные об обликах и аксессуарах.","Следить за обновлениями"],
    ["КАТАЛОГ ДОСТУПЕН","MOBA","КАТАЛОГ ДОСТУПЕН","Облики чемпионов","Каталог обликов чемпионов с поиском и фильтрами.","Открыть каталог"],
    ["КАТАЛОГ ДОСТУПЕН","MOBA","КАТАЛОГ ДОСТУПЕН","Косметика героев","Курьеры, варды, насмешки и оформление профиля.","Открыть каталог"],
    ["КАТАЛОГ ДОСТУПЕН","КОРОЛЕВСКАЯ ВЕЧЕРИНКА","КАТАЛОГ ДОСТУПЕН","Костюмы и украшения","Костюмы, цвета, узоры, эмоции и косметика профиля.","Открыть каталог"]
  ] : [
    ["CATALOGUE LIVE","BATTLE ROYALE","CATALOGUE LIVE","Cosmetics library","Outfits, emotes, pickaxes, gliders and item shop history.","Open catalogue"],
    ["CATALOGUE LIVE","TACTICAL FPS","CATALOGUE LIVE","Player cosmetics","Player cards, sprays and player titles.","Open catalogue"],
    ["AGENTS LIVE","COUNTER-STRIKE","AGENTS LIVE","Player agents","63 player character agents. No weapon-related items are included.","Open agent catalogue"],
    ["CATALOGUE LIVE","SOCCER MEETS CARS","CATALOGUE LIVE","Car customisation","Car bodies, decals, wheels, boosts and more.","Open catalogue"],
    ["LEGEND SKIN INDEX","HERO BATTLE ROYALE","EXTERNAL INDEX","Legend skins","1,886 character skins across 26 legends in an external reference index.","Open skin index"],
    ["PARTIAL DATA","HERO SHOOTER","PARTIAL DATA","Hero skins","250 hero skins available; full catalogue still in development.","Open partial catalogue"],
    ["COMING LATER","BATTLE ROYALE","IN DEVELOPMENT","Clothing & outfits","Looking for a dedicated verified clothing and outfit source.","Follow updates"],
    ["CATALOGUE LIVE","SANDBOX","CATALOGUE LIVE","Skins & accessories","Skins, capes and wearable models.","Open catalogue"],
    ["COMING LATER","TACTICAL FPS","IN DEVELOPMENT","Operator cosmetics","Looking for verified operator outfits and accessories.","Follow updates"],
    ["CATALOGUE LIVE","MOBA","CATALOGUE LIVE","Champion skins","Champion skin catalogue with search and filters.","Open catalogue"],
    ["CATALOGUE LIVE","MOBA","CATALOGUE LIVE","Hero cosmetics","Couriers, wards, taunts and profile cosmetics.","Open catalogue"],
    ["CATALOGUE LIVE","PARTY ROYALE","CATALOGUE LIVE","Costumes & cosmetics","Costumes, colours, patterns, emotes and profile cosmetics.","Open catalogue"]
  ];
  gameCards.forEach((card, i) => {
    const d = cards[i];
    if (!d) return;
    card.dataset.status = ["CATALOGUE LIVE", "AGENTS LIVE", "PARTIAL DATA", "EXTERNAL INDEX", "КАТАЛОГ ДОСТУПЕН", "АГЕНТЫ ДОСТУПНЫ", "ЧАСТИЧНЫЕ ДАННЫЕ", "ВНЕШНИЙ УКАЗАТЕЛЬ"].includes(d[2]) ? "available" : "planned";
    card.querySelector(".visual-label").textContent = d[0];
    card.querySelector(".visual-caption").textContent = d[1];
    const status = card.querySelector(".status");
    status.textContent = d[2];
    status.classList.toggle("status-live", card.dataset.status === "available" && !d[2].includes("PARTIAL") && !d[2].includes("ЧАСТИЧНЫЕ") && !d[2].includes("EXTERNAL") && !d[2].includes("ВНЕШНИЙ"));
    status.classList.toggle("status-planned", card.dataset.status === "planned");
    status.classList.toggle("status-progress", d[2].includes("PARTIAL") || d[2].includes("ЧАСТИЧНЫЕ") || d[2].includes("EXTERNAL") || d[2].includes("ВНЕШНИЙ"));
    card.querySelector(".card-link").classList.toggle("muted-link", card.dataset.status === "planned");
    card.querySelector(".game-category").textContent = d[3];
    card.querySelector(".game-info p").textContent = d[4];
    card.querySelector(".card-link").innerHTML = d[5] + " <span>↗</span>";
  });
  emptyState.textContent = t.empty;
  document.querySelector(".features-section .eyebrow").textContent = t.eyebrow[2];
  document.querySelector(".features-section h2").innerHTML = t.featuresTitle;
  document.querySelectorAll(".feature h3").forEach((el, i) => el.textContent = t.featureTitles[i]);
  document.querySelectorAll(".feature p").forEach((el, i) => el.textContent = t.featureText[i]);
  document.querySelector(".community-copy .eyebrow").textContent = t.eyebrow[3];
  document.querySelector(".community-copy h2").innerHTML = t.communityTitle;
  document.querySelector(".community-copy p").textContent = t.communityText;
  document.querySelector(".community-copy .button").innerHTML = t.feedback + " <span>↗</span>";
  document.querySelector(".placeholder-note").textContent = t.feedbackNote;
  document.querySelector(".about-section .eyebrow").textContent = t.eyebrow[4];
  document.querySelector(".about-section h2").innerHTML = t.aboutTitle;
  document.querySelector(".about-section p").textContent = t.aboutText;
  document.querySelector(".footer-copy").textContent = t.footerCopy;
  const footerLinks = document.querySelectorAll(".footer-links a");
  [t.footerAbout, t.footerCommunity, t.footerContact].forEach((v, i) => footerLinks[i].textContent = v);
  languageButton.textContent = language === "en" ? "RU" : "EN";
  languageButton.setAttribute("aria-label", language === "en" ? "Переключить язык на русский" : "Switch language to English");
  saveLanguage(language);
  updateGames();
}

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
languageButton?.addEventListener("click", () => setLanguage(language === "en" ? "ru" : "en"));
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
setLanguage(language);
