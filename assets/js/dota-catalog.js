(() => {
  const root = document.querySelector("[data-dota-catalog]");
  if (!root) return;
  const grid = document.querySelector("#dota-grid");
  const status = document.querySelector("#dota-status");
  const search = document.querySelector("#dota-search");
  const category = document.querySelector("#dota-category");
  const count = document.querySelector("#dota-count");
  const base = "https://raw.githubusercontent.com/ByMykel/dota-api/main/public/api/en/";
  const sources = [
    ["couriers.json","Courier","Курьеры"],
    ["wards.json","Ward","Варды"],
    ["taunts.json","Taunt","Насмешки"],
    ["loading_screens.json","Loading Screen","Экраны загрузки"],
    ["hud_skins.json","Hud Skin","Оформление HUD"],
    ["announcers.json","Announcer","Дикторы"],
    ["music.json","Music","Музыка"],
    ["cursor_packs.json","Cursor Pack","Курсоры"],
    ["terrains.json","Terrain","Ландшафты"],
    ["effects.json","Effect","Эффекты"]
  ];
  let items = [];
  let language = document.documentElement.lang === "ru" ? "ru" : "en";
  const labels = {
    en: {loading:"Loading selected Dota 2 cosmetics…",failed:"The source is temporarily unavailable. Try again.",search:"Search cosmetics…",all:"All categories",none:"No items match this search.",items:"items",rarity:"Rarity not listed",hero:"Hero"},
    ru: {loading:"Загружаем выбранную косметику Dota 2…",failed:"Источник временно недоступен. Попробуй ещё раз.",search:"Поиск косметики…",all:"Все категории",none:"По этому запросу ничего не найдено.",items:"предметов",rarity:"Редкость не указана",hero:"Герой"}
  };
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  async function load() {
    status.hidden = false;
    status.textContent = labels[language].loading;
    grid.innerHTML = "";
    try {
      const responses = await Promise.all(sources.map(async ([file,type,ru]) => {
        const response = await fetch(base + file, {cache:"no-cache"});
        if (!response.ok) throw new Error(file + " HTTP " + response.status);
        const data = await response.json();
        return data.map(item => ({...item, category:type, categoryRu:ru}));
      }));
      items = responses.flat().filter(item => item && item.name && item.image);
      if (!items.length) throw new Error("No cosmetic records");
      fillCategories();
      status.hidden = true;
      render();
    } catch (error) {
      status.hidden = false;
      status.textContent = labels[language].failed;
    }
  }
  function fillCategories() {
    const previous = category.value;
    category.innerHTML = '<option value="">' + esc(labels[language].all) + '</option>';
    for (const [file,type,ru] of sources) {
      const option = document.createElement("option");
      option.value = type;
      option.textContent = language === "ru" ? ru : type;
      category.appendChild(option);
    }
    category.value = previous;
  }
  function render() {
    const q = search.value.trim().toLocaleLowerCase();
    const filtered = items.filter(item => (!category.value || item.category === category.value) &&
      (!q || [item.name,item.description,item.category,item.categoryRu,...(item.heroes || []).map(h=>h.name)].join(" ").toLocaleLowerCase().includes(q)));
    count.textContent = filtered.length.toLocaleString() + " " + labels[language].items;
    if (!filtered.length) {
      grid.innerHTML = '<p class="catalog-status">' + esc(labels[language].none) + '</p>';
      return;
    }
    grid.innerHTML = filtered.map(item => {
      const heroNames = (item.heroes || []).map(h=>h.name).filter(Boolean).join(", ");
      return '<article class="cosmetic-card">' +
        '<div class="cosmetic-art"><img src="' + esc(item.image) + '" alt="' + esc(item.name) + '" loading="lazy"></div>' +
        '<div class="cosmetic-card-info"><h3>' + esc(item.name) + '</h3>' +
        '<div class="cosmetic-meta"><span>' + esc(language === "ru" ? item.categoryRu : item.category) + '</span><span>' + esc(item.rarity?.name || labels[language].rarity) + '</span></div>' +
        (heroNames ? '<p class="cosmetic-added">' + esc(labels[language].hero) + ': ' + esc(heroNames) + '</p>' : '') +
        (item.created_at ? '<p class="cosmetic-added">' + esc(item.created_at) + '</p>' : '') +
        '</div></article>';
    }).join("");
  }
  function updateLanguage() {
    language = document.documentElement.lang === "ru" ? "ru" : "en";
    search.placeholder = labels[language].search;
    fillCategories();
    if (items.length) render();
    else status.textContent = labels[language].loading;
  }
  search.addEventListener("input", render);
  category.addEventListener("change", render);
  window.addEventListener("tracker-language-change", updateLanguage);
  search.placeholder = labels[language].search;
  load();
})();