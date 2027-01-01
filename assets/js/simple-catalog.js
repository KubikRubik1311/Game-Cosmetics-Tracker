(() => {
  const root = document.querySelector("[data-catalog]");
  if (!root) return;
  const grid = document.querySelector("#catalog-grid");
  const status = document.querySelector("#catalog-status");
  const search = document.querySelector("#catalog-search");
  const filter = document.querySelector("#catalog-filter");
  const count = document.querySelector("#catalog-count");
  const words = {
    en: {loading:"Loading catalogue…",failed:"Could not load this catalogue right now.",retry:"Try again",search:"Search by name…",all:"All categories",items:"items",download:"Download skin",downloading:"Preparing…",downloadError:"Could not download this skin. Try again.",noImage:"Preview unavailable",none:"No items match this search.",source:"Independent community data source. Not affiliated with or endorsed by the game publisher."},
    ru: {loading:"Загружаем каталог…",failed:"Не удалось загрузить каталог. Попробуй позже.",retry:"Повторить",search:"Поиск по названию…",all:"Все категории",items:"предметов",download:"Скачать скин",downloading:"Подготовка…",downloadError:"Не удалось скачать скин. Попробуй ещё раз.",none:"По этому запросу ничего не найдено.",source:"Независимый общественный источник данных. Проект не связан с издателем игры и не одобрен им."}
  };
  let language = document.documentElement.lang === "ru" ? "ru" : "en";
  let items = [];
  let categories = [];
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const localCategory = value => {
    if (language !== "ru") return value;
    const map = {"Player Card":"Карточка игрока","Spray":"Граффити","Player Title":"Звание игрока","Player Skin":"Скин игрока","Legend Skin":"Облик легенды","Banner":"Баннер","Emote":"Эмоция","Quip":"Реплика","Body":"Кузов","Decal":"Декаль","Wheels":"Колёса","Boost":"Ускоритель","Goal Explosion":"Взрыв ворот","Trail":"След","Antenna":"Антенна","Topper":"Украшение на крышу","Player Banner":"Баннер игрока","Engine Audio":"Звук двигателя","Paint Finish":"Покрытие","Full Costume":"Полный костюм","Upper Costume":"Верх костюма","Lower Costume":"Низ костюма","Colour":"Цвет","Pattern":"Узор","Faceplate":"Лицевая панель","Emote":"Эмоция","Emoticon":"Эмодзи","Nameplate":"Табличка имени","Nickname":"Прозвище","Phrase":"Фраза","Punchline":"Финальная реплика","Victory Podium":"Пьедестал победы","Skins ·":"Облики","Sprays":"Граффити","Victory Poses":"Победные позы","Highlight Intros":"Вступления","Player Icons":"Значки игроков","Player Skin":"Скин игрока"};
    return map[value] || value;
  };
  function render() {
    const t = words[language];
    const query = search.value.trim().toLocaleLowerCase();
    const selected = filter.value;
    const shown = items.filter(item => (!selected || item.category === selected) &&
      (!query || item.name.toLocaleLowerCase().includes(query) || item.category.toLocaleLowerCase().includes(query)));
    count.textContent = shown.length.toLocaleString(language === "ru" ? "ru-RU" : "en-US") + " " + t.items;
    grid.innerHTML = shown.map(item => {
      const imageUrl = item.imageUrl || item.image || "";
      const image = imageUrl ? '<img loading="lazy" src="' + esc(imageUrl) + '" alt="' + esc(item.name) + '" onerror="this.parentElement.classList.add(\'no-image\');this.remove()">' : "";
      const meta = [localCategory(item.category), item.quality].filter(Boolean).map(esc).join(" · ");
      const download = root.dataset.downloadBase && item.id
        ? '<button type="button" class="simple-download-button" data-skin-download="' + esc(item.id) + '" data-skin-name="' + esc(item.name) + '">' + esc(t.download) + '</button>'
        : "";
      return '<article class="simple-item-card"><div class="simple-item-art' + (image ? "" : " no-image") + '">' + image + (image ? "" : '<span>' + esc(t.noImage) + '</span>') + '</div><div class="simple-item-info"><h3>' + esc(item.name) + '</h3><p>' + meta + '</p>' + download + '</div></article>';
    }).join("");
    if (!shown.length) { grid.innerHTML = '<p class="simple-empty">' + esc(t.none) + '</p>'; }
  }
  async function load() {
    status.hidden = false;
    status.textContent = words[language].loading;
    try {
      const response = await fetch(root.dataset.catalog, {cache:"no-store"});
      if (!response.ok) throw new Error("HTTP " + response.status);
      const payload = await response.json();
      if (!Array.isArray(payload.items) || !payload.items.length) throw new Error("Empty catalogue");
      items = payload.items;
      categories = [...new Set(items.map(item => item.category).filter(Boolean))].sort();
      filter.innerHTML = '<option value="">' + esc(words[language].all) + '</option>' + categories.map(category => '<option value="' + esc(category) + '">' + esc(localCategory(category)) + '</option>').join("");
      status.hidden = true;
      render();
    } catch (error) {
      status.hidden = false;
      status.innerHTML = esc(words[language].failed) + ' <button type="button" class="catalog-retry" id="simple-retry">' + esc(words[language].retry) + '</button>';
      document.querySelector("#simple-retry")?.addEventListener("click", load);
    }
  }
  function updateLanguage(next) {
    language = next;
    search.placeholder = words[language].search;
    const selected = filter.value;
    filter.innerHTML = '<option value="">' + esc(words[language].all) + '</option>' + categories.map(category => '<option value="' + esc(category) + '">' + esc(localCategory(category)) + '</option>').join("");
    filter.value = selected;
    render();
  }
  grid.addEventListener("click", async event => {
    const button = event.target.closest("[data-skin-download]");
    if (!button || !root.dataset.downloadBase) return;
    const id = button.dataset.skinDownload;
    const original = button.textContent;
    button.disabled = true;
    button.textContent = words[language].downloading;
    try {
      const response = await fetch(root.dataset.downloadBase + encodeURIComponent(id) + ".png");
      if (!response.ok) throw new Error("HTTP " + response.status);
      const blob = await response.blob();
      if (!blob.type.includes("image/png")) throw new Error("Unexpected skin file");
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const safeName = (button.dataset.skinName || "minecraft-skin").replace(/[^a-z0-9_-]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "minecraft-skin";
      link.href = objectUrl;
      link.download = safeName + ".png";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    } catch (error) {
      button.textContent = words[language].downloadError;
      setTimeout(() => { button.textContent = original; button.disabled = false; }, 2500);
      return;
    }
    button.textContent = original;
    button.disabled = false;
  });
  search.addEventListener("input", render);
  filter.addEventListener("change", render);
  window.addEventListener("tracker-language-change", event => updateLanguage(event.detail.language));
  search.placeholder = words[language].search;
  load();
})();