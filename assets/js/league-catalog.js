(() => {
  const root = document.querySelector("[data-lol-catalog]");
  if (!root) return;

  const grid = document.querySelector("#lol-skin-grid");
  const status = document.querySelector("#lol-status");
  const search = document.querySelector("#lol-search");
  const championFilter = document.querySelector("#lol-champion");
  const shuffleButton = document.querySelector("#lol-shuffle");
  const count = document.querySelector("#lol-count");

  let language = document.documentElement.lang === "ru" ? "ru" : "en";
  let skins = [];
  let shuffledSkins = [];

  const text = {
    en: {
      loading: "Loading champion skins from Riot Data Dragon…",
      failed: "The Riot data catalogue could not be loaded. Please try again later.",
      retry: "Reload",
      search: "Search skin or champion…",
      allChampions: "All champions",
      shuffle: "Shuffle items",
      price: "Price: not included in the public data source",
      obtain: "Availability and acquisition method are not included in this catalogue. Check the in-game client.",
      source: "Source: Riot Games Data Dragon. The public static data may update after a patch, not instantly.",
      items: "skins",
      noResults: "No skins match this search.",
      base: "Default skin"
    },
    ru: {
      loading: "Загружаем облики чемпионов из Riot Data Dragon…",
      failed: "Не удалось загрузить каталог Riot. Попробуй позже.",
      retry: "Загрузить снова",
      search: "Поиск облика или чемпиона…",
      allChampions: "Все чемпионы",
      shuffle: "Перемешать предметы",
      price: "Цена: в открытом источнике не указана",
      obtain: "Данные о доступности и способе получения в этом каталоге отсутствуют. Проверь игровой клиент.",
      source: "Источник: Riot Games Data Dragon. Открытые данные могут обновляться после патча с задержкой.",
      items: "обликов",
      noResults: "По этому запросу ничего не найдено.",
      base: "Стандартный облик"
    }
  };

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
  }

  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  async function fetchJson(url) {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) throw new Error("HTTP " + response.status);
    return response.json();
  }

  async function loadCatalogue() {
    status.hidden = false;
    status.textContent = text[language].loading;
    grid.innerHTML = "";
    count.textContent = "";

    try {
      const versions = await fetchJson("https://ddragon.leagueoflegends.com/api/versions.json");
      const version = versions[0];
      if (!version) throw new Error("No current Data Dragon version");

      const locale = language === "ru" ? "ru_RU" : "en_US";
      const championList = await fetchJson(
        "https://ddragon.leagueoflegends.com/cdn/" + version + "/data/" + locale + "/champion.json"
      );
      const champions = Object.values(championList.data || {});
      const details = new Array(champions.length);
      let nextIndex = 0;

      async function worker() {
        while (nextIndex < champions.length) {
          const index = nextIndex++;
          const champion = champions[index];
          try {
            const result = await fetchJson(
              "https://ddragon.leagueoflegends.com/cdn/" + version + "/data/" + locale + "/champion/" + champion.id + ".json"
            );
            details[index] = Object.values(result.data || {})[0] || null;
          } catch (error) {
            details[index] = null;
          }
        }
      }

      await Promise.all(Array.from({ length: 8 }, () => worker()));

      skins = [];
      for (const champion of details) {
        if (!champion || !Array.isArray(champion.skins)) continue;
        for (const skin of champion.skins) {
          if (skin.parentSkin) continue;
          skins.push({
            id: champion.id + "-" + skin.num,
            champion: champion.name,
            championId: champion.id,
            name: skin.name === "default" ? champion.name : skin.name,
            number: skin.num,
            isDefault: skin.num === 0,
            image: "https://ddragon.leagueoflegends.com/cdn/img/champion/splash/" + champion.id + "_" + skin.num + ".jpg"
          });
        }
      }

      if (!skins.length) throw new Error("No skin records returned");
      shuffledSkins = shuffle(skins);
      fillChampionFilter(champions);
      status.hidden = true;
      render();
    } catch (error) {
      status.hidden = false;
      status.innerHTML = "<span>" + escapeHtml(text[language].failed) + "</span> <button class='catalog-retry' id='lol-retry' type='button'>" + escapeHtml(text[language].retry) + "</button>";
      document.querySelector("#lol-retry")?.addEventListener("click", loadCatalogue);
    }
  }

  function fillChampionFilter(champions) {
    const previous = championFilter.value;
    championFilter.innerHTML = "<option value=''>" + escapeHtml(text[language].allChampions) + "</option>";
    for (const champion of champions) {
      const option = document.createElement("option");
      option.value = champion.name;
      option.textContent = champion.name;
      championFilter.appendChild(option);
    }
    championFilter.value = previous;
  }

  function render() {
    const words = text[language];
    const query = search.value.trim().toLocaleLowerCase();
    const selectedChampion = championFilter.value;
    const filtered = shuffledSkins.filter(skin => {
      const matchesChampion = !selectedChampion || skin.champion === selectedChampion;
      const matchesSearch = !query ||
        skin.name.toLocaleLowerCase().includes(query) ||
        skin.champion.toLocaleLowerCase().includes(query);
      return matchesChampion && matchesSearch;
    });

    count.textContent = filtered.length.toLocaleString() + " " + words.items;
    if (!filtered.length) {
      grid.innerHTML = "<p class='catalog-status'>" + escapeHtml(words.noResults) + "</p>";
      return;
    }

    grid.innerHTML = filtered.map(skin => `
      <article class="cosmetic-card lol-skin-card">
        <div class="cosmetic-art">
          <img src="${escapeHtml(skin.image)}" alt="${escapeHtml(skin.name)} — ${escapeHtml(skin.champion)}" loading="lazy">
        </div>
        <div class="cosmetic-card-info">
          <h3>${escapeHtml(skin.name)}</h3>
          <div class="cosmetic-meta"><span>${escapeHtml(skin.champion)}</span><span>${skin.isDefault ? escapeHtml(words.base) : "Skin"}</span></div>
          <p class="cosmetic-price">${escapeHtml(words.price)}</p>
          <p class="cosmetic-added">${escapeHtml(words.obtain)}</p>
        </div>
      </article>
    `).join("");
  }

  function updateLanguage() {
    language = document.documentElement.lang === "ru" ? "ru" : "en";
    search.placeholder = text[language].search;
    shuffleButton.textContent = text[language].shuffle;
    if (skins.length) {
      loadCatalogue();
    } else {
      status.textContent = text[language].loading;
    }
  }

  search.addEventListener("input", render);
  championFilter.addEventListener("change", render);
  shuffleButton.addEventListener("click", () => {
    shuffledSkins = shuffle(shuffledSkins);
    render();
  });
  window.addEventListener("tracker-language-change", updateLanguage);

  search.placeholder = text[language].search;
  shuffleButton.textContent = text[language].shuffle;
  loadCatalogue();
})();
