(() => {
  const grid=document.querySelector("#cosmetic-grid");
  if(!grid)return;
  const search=document.querySelector("#cosmetic-search");
  const typeSelect=document.querySelector("#cosmetic-type");
  const raritySelect=document.querySelector("#cosmetic-rarity");
  const count=document.querySelector("#catalog-count");
  const status=document.querySelector("#catalog-status");
  const loadMore=document.querySelector("#load-more");
  const pageSize=48;
  let items=[],visibleLimit=pageSize;
  let language=document.documentElement.lang==="ru"?"ru":"en";
  let requestToken=0;
  const API="https://fortnite-api.com/v2/cosmetics/br";
  const text={
    en:{shopKicker:"EPIC GAMES · OFFICIAL",shopTitle:"Fortnite Item Shop",shopIntro:"Open the live Fortnite shop directly on the official Epic Games website. View current offers, item details and prices there.",shopOpenPage:"Open shop page",shopOfficial:"Official Epic Games shop ↗",catalogKicker:"LIVE COMMUNITY CATALOGUE",catalogTitle:"Fortnite cosmetics",catalogIntro:"Browse Battle Royale cosmetics with images, search and filters.",searchPlaceholder:"Search cosmetics...",typeLabel:"Type",allTypes:"All types",rarityLabel:"Rarity",allRarities:"All rarities",loading:"Loading cosmetics from the data provider…",loadMore:"Load more",empty:"No cosmetics were returned by the provider.",noMatches:"No cosmetics match these filters.",failed:"The cosmetics provider could not be reached. Check your connection and try again.",retry:"Try again",results:"items",unknown:"Unspecified",nameMissing:"Unnamed cosmetic",media:"Image",video:"Video",source:"Data provider",typeNames:{outfit:"Outfit",backpack:"Back bling",pickaxe:"Pickaxe",emote:"Emote",glider:"Glider",wrap:"Wrap",contrail:"Contrail",loadingscreen:"Loading screen",music:"Music",spray:"Spray",toy:"Toy",emoji:"Emoji",banner:"Banner"}},
    ru:{shopKicker:"EPIC GAMES · ОФИЦИАЛЬНО",shopTitle:"Магазин Fortnite",shopIntro:"Открой актуальный магазин Fortnite прямо на официальном сайте Epic Games. Там доступны текущие предложения, сведения о предметах и цены.",shopOpenPage:"Страница магазина",shopOfficial:"Официальный магазин Epic Games ↗",catalogKicker:"ЖИВОЙ КАТАЛОГ СООБЩЕСТВА",catalogTitle:"Косметика Fortnite",catalogIntro:"Каталог косметики «Королевской битвы» с изображениями, поиском и фильтрами.",searchPlaceholder:"Поиск косметики...",typeLabel:"Тип",allTypes:"Все типы",rarityLabel:"Редкость",allRarities:"Все редкости",loading:"Загружаем предметы из источника данных…",loadMore:"Загрузить ещё",empty:"Источник не вернул предметы.",noMatches:"По этим фильтрам ничего не найдено.",failed:"Не удалось связаться с источником каталога. Проверь подключение и попробуй ещё раз.",retry:"Повторить",results:"предметов",unknown:"Не указано",nameMissing:"Без названия",media:"Изображение",video:"Видео",source:"Источник данных",typeNames:{outfit:"Облик",backpack:"Украшение на спину",pickaxe:"Кирка",emote:"Эмоция",glider:"Дельтаплан",wrap:"Обёртка",contrail:"След",loadingscreen:"Экран загрузки",music:"Музыка",spray:"Граффити",toy:"Игрушка",emoji:"Эмодзи",banner:"Знамя"}}
  };
  const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const typeOf=x=>String(x.type?.value||x.type?.backendValue||x.type||"other").toLowerCase().replace(/[^a-z]/g,"");
  const rarityOf=x=>String(x.rarity?.value||x.rarity?.backendValue||x.rarity||"unknown").toLowerCase().replace(/[^a-z]/g,"");
  const imageOf=x=>x.images?.featured||x.images?.icon||x.images?.smallIcon||x.images?.other||"";
  const labelOf=x=>x.type?.displayValue||x.type?.value||x.type||"Other";
  const rarityLabel=x=>x.rarity?.displayValue||x.rarity?.value||x.rarity||"Unknown";
  function translations(){
    const t=text[language];
    document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(t[k])el.textContent=t[k];});
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{const k=el.dataset.i18nPlaceholder;if(t[k])el.placeholder=t[k];});
    if(typeSelect.options.length)typeSelect.options[0].textContent=t.allTypes;
    if(raritySelect.options.length)raritySelect.options[0].textContent=t.allRarities;
    loadMore.textContent=t.loadMore;
  }
  function filtered(){
    const q=(search.value||"").trim().toLocaleLowerCase(language);
    return items.filter(x=>(!q||String((x.name||"")+" "+(x.id||"")).toLocaleLowerCase(language).includes(q))&&(typeSelect.value==="all"||typeOf(x)===typeSelect.value)&&(raritySelect.value==="all"||rarityOf(x)===raritySelect.value));
  }
  function render(){
    const t=text[language],found=filtered(),shown=found.slice(0,visibleLimit);
    count.textContent=found.length.toLocaleString()+" "+t.results;
    grid.innerHTML=shown.map(x=>{
      const image=imageOf(x);
      const art=image?'<img src="'+safe(image)+'" alt="'+safe(x.name||t.nameMissing)+'" loading="lazy" referrerpolicy="no-referrer">':'<span class="cosmetic-placeholder">✦</span>';
      const series=x.series?.value||x.series?.name||"";
      const set=x.set?.value||x.set?.name||"";
      const description=x.description||"";
      return '<article class="cosmetic-card"><div class="cosmetic-art rarity-'+safe(rarityOf(x))+'">'+art+'</div><div class="cosmetic-card-info"><h3>'+safe(x.name||t.nameMissing)+'</h3><div class="cosmetic-meta"><span>'+safe(text[language].typeNames[typeOf(x)]||labelOf(x))+'</span><span class="rarity-label">'+safe(rarityLabel(x))+'</span></div>'+(series?'<p>'+safe(series)+'</p>':"")+(set?'<p>'+safe(set)+'</p>':"")+(description?'<p>'+safe(description)+'</p>':"")+'</div></article>';
    }).join("");
    status.hidden=found.length>0;
    status.classList.remove("catalog-error");
    if(!found.length)status.textContent=items.length?t.noMatches:t.empty;
    loadMore.hidden=found.length<=visibleLimit;
  }
  function filters(){
    const t=text[language],types=[...new Set(items.map(typeOf))].sort(),rarities=[...new Set(items.map(rarityOf))].sort();
    const oldType=typeSelect.value,oldRarity=raritySelect.value;
    typeSelect.innerHTML='<option value="all">'+safe(t.allTypes)+'</option>'+types.map(v=>'<option value="'+safe(v)+'">'+safe(t.typeNames[v]||v)+'</option>').join("");
    raritySelect.innerHTML='<option value="all">'+safe(t.allRarities)+'</option>'+rarities.map(v=>'<option value="'+safe(v)+'">'+safe(v)+'</option>').join("");
    if(types.includes(oldType))typeSelect.value=oldType;
    if(rarities.includes(oldRarity))raritySelect.value=oldRarity;
  }
  async function load(){
    const token=++requestToken;items=[];visibleLimit=pageSize;grid.innerHTML="";
    status.hidden=false;status.classList.remove("catalog-error");status.innerHTML='<span class="catalog-spinner"></span><span>'+safe(text[language].loading)+'</span>';
    count.textContent="—";
    try{
      const response=await fetch(API+"?language="+(language==="ru"?"ru":"en"),{headers:{Accept:"application/json"},cache:"no-store"});
      if(!response.ok)throw new Error("HTTP "+response.status);
      const payload=await response.json();
      if(token!==requestToken)return;
      if(payload.status!==200||!Array.isArray(payload.data))throw new Error("Unexpected API response");
      items=payload.data.filter(x=>x&&x.id&&x.name&&x.type&&x.rarity);
      filters();render();
    }catch(error){
      if(token!==requestToken)return;
      status.hidden=false;status.classList.add("catalog-error");
      status.innerHTML='<span>'+safe(text[language].failed)+'</span> <button type="button" class="catalog-retry">'+safe(text[language].retry)+'</button>';
      status.querySelector("button")?.addEventListener("click",load);
      count.textContent="—";
    }
  }
  [search,typeSelect,raritySelect].forEach(el=>el.addEventListener(el===search?"input":"change",()=>{visibleLimit=pageSize;render();}));
  loadMore.addEventListener("click",()=>{visibleLimit+=pageSize;render();});
  window.addEventListener("tracker-language-change",e=>{
    const next=e.detail?.language==="ru"?"ru":"en";
    if(next!==language){language=next;translations();load();}
  });
  translations();load();
})();