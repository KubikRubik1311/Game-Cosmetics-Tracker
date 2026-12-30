(() => {
  const apiBase = "https://fortnite-api.com/v2/cosmetics/br";
  const grid = document.querySelector("#cosmetic-grid");
  if (!grid) return;
  const search = document.querySelector("#cosmetic-search");
  const typeSelect = document.querySelector("#cosmetic-type");
  const raritySelect = document.querySelector("#cosmetic-rarity");
  const count = document.querySelector("#catalog-count");
  const status = document.querySelector("#catalog-status");
  const loadMore = document.querySelector("#load-more");
  const pageSize = 36;
  let items = [];
  let visibleLimit = pageSize;
  let language = document.documentElement.lang === "ru" ? "ru" : "en";
  let requestToken = 0;
  const text = {
    en: {
      catalogKicker:"LIVE DATA CATALOGUE",catalogTitle:"Fortnite cosmetics",
      catalogIntro:"Browse the public cosmetics catalogue. Search by name and narrow results by type or rarity.",
      searchPlaceholder:"Search cosmetics...",typeLabel:"Type",allTypes:"All types",rarityLabel:"Rarity",allRarities:"All rarities",
      loading:"Loading the catalogue…",loadMore:"Load more",sourceLabel:"Data source:",
      sourceNotice:"Independent, unofficial data service. Fortnite and its assets belong to Epic Games. Cosmetic Tracker is not affiliated with or endorsed by Epic Games.",
      feedback:"Suggest a correction or feature",empty:"No cosmetics match these filters.",failed:"The catalogue could not be loaded. The data service may be temporarily unavailable. Check your connection and try again.",
      retry:"Try again",results:"items",unknown:"Unclassified",nameMissing:"Unnamed cosmetic",typeNames:{outfit:"Outfit",backpack:"Back bling",pickaxe:"Pickaxe",emote:"Emote",glider:"Glider",wrap:"Wrap",contrail:"Contrail",loadingscreen:"Loading screen",music:"Music",spray:"Spray",toy:"Toy",emoji:"Emoji",banner:"Banner"}
    },
    ru: {
      catalogKicker:"КАТАЛОГ С ЖИВЫМИ ДАННЫМИ",catalogTitle:"Косметика Fortnite",
      catalogIntro:"Изучай открытый каталог косметики. Ищи предметы по названию и фильтруй по типу и редкости.",
      searchPlaceholder:"Поиск косметики...",typeLabel:"Тип",allTypes:"Все типы",rarityLabel:"Редкость",allRarities:"Все редкости",
      loading:"Загружаем каталог…",loadMore:"Загрузить ещё",sourceLabel:"Источник данных:",
      sourceNotice:"Независимый неофициальный сервис данных. Fortnite и игровые материалы принадлежат Epic Games. Cosmetic Tracker не связан с Epic Games и не одобрен компанией.",
      feedback:"Предложить исправление или функцию",empty:"По этим фильтрам ничего не найдено.",failed:"Каталог не загрузился. Сервис данных может быть временно недоступен. Проверь подключение и попробуй снова.",
      retry:"Повторить",results:"предметов",unknown:"Не указано",nameMissing:"Без названия",typeNames:{outfit:"Облик",backpack:"Украшение на спину",pickaxe:"Кирка",emote:"Эмоция",glider:"Дельтаплан",wrap:"Обёртка",contrail:"След",loadingscreen:"Экран загрузки",music:"Музыка",spray:"Граффити",toy:"Игрушка",emoji:"Эмодзи",banner:"Знамя"}
    }
  };
  const safe = value => String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  const typeValue = item => String(item?.type?.value || "other").toLowerCase();
  const rarityValue = item => String(item?.rarity?.value || "unknown").toLowerCase();
  const displayName = item => item?.name || item?.id || text[language].nameMissing;
  const displayType = item => item?.type?.displayValue || text[language].typeNames[typeValue(item)] || text[language].unknown;
  const displayRarity = item => item?.rarity?.displayValue || text[language].unknown;
  const imageFor = item => item?.images?.featured || item?.images?.icon || item?.images?.small || "";
  function applyTranslations(){
    const t=text[language];
    document.querySelectorAll("[data-i18n]").forEach(el=>{const key=el.dataset.i18n;if(t[key])el.textContent=t[key];});
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{const key=el.dataset.i18nPlaceholder;if(t[key])el.placeholder=t[key];});
    if(typeSelect.options.length) typeSelect.options[0].textContent=t.allTypes;
    if(raritySelect.options.length) raritySelect.options[0].textContent=t.allRarities;
    loadMore.textContent=t.loadMore;
  }
  function filteredItems(){
    const query=(search.value||"").trim().toLocaleLowerCase(language==="ru"?"ru":"en");
    return items.filter(item=>{
      const name=displayName(item).toLocaleLowerCase(language==="ru"?"ru":"en");
      const id=String(item.id||"").toLowerCase();
      return (!query||name.includes(query)||id.includes(query)) &&
        (typeSelect.value==="all"||typeValue(item)===typeSelect.value) &&
        (raritySelect.value==="all"||rarityValue(item)===raritySelect.value);
    });
  }
  function render(){
    const t=text[language];
    const results=filteredItems();
    const shown=results.slice(0,visibleLimit);
    count.textContent=results.length.toLocaleString()+" "+t.results;
    grid.innerHTML=shown.map(item=>{
      const image=imageFor(item);
      const rarity=rarityValue(item);
      return '<article class="cosmetic-card"><div class="cosmetic-art rarity-'+safe(rarity)+'">'+(image?'<img src="'+safe(image)+'" alt="'+safe(displayName(item))+'" loading="lazy" referrerpolicy="no-referrer">':'<span class="cosmetic-placeholder">✦</span>')+'</div><div class="cosmetic-card-info"><h3>'+safe(displayName(item))+'</h3><div class="cosmetic-meta"><span>'+safe(displayType(item))+'</span><span class="rarity-label">'+safe(displayRarity(item))+'</span></div></div></article>';
    }).join("");
    status.hidden=results.length>0;
    status.classList.remove("catalog-error");
    if(!results.length)status.textContent=items.length?t.empty:t.failed;
    loadMore.hidden=results.length<=visibleLimit;
  }
  function populateFilters(){
    const t=text[language];
    const types=[...new Set(items.map(typeValue))].sort();
    const rarities=[...new Set(items.map(rarityValue))].sort();
    const previousType=typeSelect.value,previousRarity=raritySelect.value;
    typeSelect.innerHTML='<option value="all">'+safe(t.allTypes)+'</option>'+types.map(v=>'<option value="'+safe(v)+'">'+safe(t.typeNames[v]||v.replace(/_/g," "))+'</option>').join("");
    raritySelect.innerHTML='<option value="all">'+safe(t.allRarities)+'</option>'+rarities.map(v=>'<option value="'+safe(v)+'">'+safe(v.replace(/_/g," "))+'</option>').join("");
    if(types.includes(previousType))typeSelect.value=previousType;
    if(rarities.includes(previousRarity))raritySelect.value=previousRarity;
  }
  async function load(){
    const token=++requestToken;
    items=[];visibleLimit=pageSize;grid.innerHTML="";
    status.hidden=false;status.classList.remove("catalog-error");
    status.innerHTML='<span class="catalog-spinner"></span><span>'+safe(text[language].loading)+'</span>';
    try{
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),15000);
      let response;
      try{response=await fetch(apiBase+"?language="+encodeURIComponent(language),{headers:{Accept:"application/json"},signal:controller.signal});}
      finally{clearTimeout(timeout);}
      if(!response.ok)throw new Error("HTTP "+response.status);
      const payload=await response.json();
      if(token!==requestToken)return;
      if(payload.status!=="success"||!Array.isArray(payload.data))throw new Error("Unexpected API response");
      items=payload.data;
      populateFilters();render();
      if(!items.length){status.hidden=false;status.textContent=text[language].empty;}
    }catch(error){
      if(token!==requestToken)return;
      status.hidden=false;status.classList.add("catalog-error");
      status.innerHTML='<span>'+safe(text[language].failed)+'</span> <button type="button" class="catalog-retry">'+safe(text[language].retry)+'</button>';
      status.querySelector(".catalog-retry")?.addEventListener("click",load);
      count.textContent="—";
    }
  }
  [search,typeSelect,raritySelect].forEach(el=>el.addEventListener(el===search?"input":"change",()=>{visibleLimit=pageSize;render();}));
  loadMore.addEventListener("click",()=>{visibleLimit+=pageSize;render();});
  window.addEventListener("tracker-language-change",event=>{
    const next=event.detail?.language==="ru"?"ru":"en";
    if(next===language)return;
    language=next;applyTranslations();load();
  });
  applyTranslations();
  load();
})();