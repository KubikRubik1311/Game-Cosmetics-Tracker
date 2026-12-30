(() => {
  const grid=document.querySelector("#cosmetic-grid");
  if(!grid)return;
  const search=document.querySelector("#cosmetic-search");
  const typeSelect=document.querySelector("#cosmetic-type");
  const raritySelect=document.querySelector("#cosmetic-rarity");
  const count=document.querySelector("#catalog-count");
  const status=document.querySelector("#catalog-status");
  const loadMore=document.querySelector("#load-more");
  const pageSize=36;
  let items=[],visibleLimit=pageSize;
  let language=document.documentElement.lang==="ru"?"ru":"en";
  let requestToken=0;
  const text={
    en:{catalogKicker:"OUR OWN DATABASE",catalogTitle:"Fortnite cosmetics",catalogIntro:"Browse verified entries from the Cosmetic Tracker community catalogue.",searchPlaceholder:"Search cosmetics...",typeLabel:"Type",allTypes:"All types",rarityLabel:"Rarity",allRarities:"All rarities",loading:"Checking our catalogue…",loadMore:"Load more",empty:"The catalogue is connected, but it has no verified entries yet. Be the first to suggest a cosmetic.",noMatches:"No cosmetics match these filters.",failed:"Our local catalogue could not be loaded. Please try again.",retry:"Try again",results:"items",unknown:"Unspecified",nameMissing:"Unnamed cosmetic",database:"Local project database",media:"Media",video:"Video",typeNames:{outfit:"Outfit",backpack:"Back bling",pickaxe:"Pickaxe",emote:"Emote",glider:"Glider",wrap:"Wrap",contrail:"Contrail",loadingscreen:"Loading screen",music:"Music",spray:"Spray",toy:"Toy",emoji:"Emoji",banner:"Banner"}},
    ru:{catalogKicker:"НАША СОБСТВЕННАЯ БАЗА",catalogTitle:"Косметика Fortnite",catalogIntro:"Проверенные записи из каталога сообщества Cosmetic Tracker.",searchPlaceholder:"Поиск косметики...",typeLabel:"Тип",allTypes:"Все типы",rarityLabel:"Редкость",allRarities:"Все редкости",loading:"Проверяем наш каталог…",loadMore:"Загрузить ещё",empty:"Каталог подключён, но проверенных предметов пока нет. Предложи первый предмет для каталога.",noMatches:"По этим фильтрам ничего не найдено.",failed:"Не удалось загрузить нашу базу. Попробуй ещё раз.",retry:"Повторить",results:"предметов",unknown:"Не указано",nameMissing:"Без названия",database:"Локальная база проекта",media:"Изображение",video:"Видео",typeNames:{outfit:"Облик",backpack:"Украшение на спину",pickaxe:"Кирка",emote:"Эмоция",glider:"Дельтаплан",wrap:"Обёртка",contrail:"След",loadingscreen:"Экран загрузки",music:"Музыка",spray:"Граффити",toy:"Игрушка",emoji:"Эмодзи",banner:"Знамя"}}
  };
  const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const typeOf=x=>String(x.type||"other").toLowerCase();
  const rarityOf=x=>String(x.rarity||"unknown").toLowerCase();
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
    return items.filter(x=>(!q||String(x.name+" "+x.id).toLocaleLowerCase(language).includes(q))&&(typeSelect.value==="all"||typeOf(x)===typeSelect.value)&&(raritySelect.value==="all"||rarityOf(x)===raritySelect.value));
  }
  function render(){
    const t=text[language],found=filtered(),shown=found.slice(0,visibleLimit);
    count.textContent=found.length.toLocaleString()+" "+t.results;
    grid.innerHTML=shown.map(x=>{
      const image=x.imageUrl?'<img src="'+safe(x.imageUrl)+'" alt="'+safe(x.name)+'" loading="lazy" referrerpolicy="no-referrer">':'<span class="cosmetic-placeholder">✦</span>';
      const video=x.videoUrl?'<a class="cosmetic-video-link" href="'+safe(x.videoUrl)+'" target="_blank" rel="noopener noreferrer">'+safe(t.video)+'</a>':"";
      const source='<a class="cosmetic-source-link" href="'+safe(x.sourceUrl)+'" target="_blank" rel="noopener noreferrer">Source</a>';
      return '<article class="cosmetic-card"><div class="cosmetic-art rarity-'+safe(rarityOf(x))+'">'+image+'</div><div class="cosmetic-card-info"><h3>'+safe(x.name||t.nameMissing)+'</h3><div class="cosmetic-meta"><span>'+safe(t.typeNames[typeOf(x)]||x.type)+'</span><span class="rarity-label">'+safe(x.rarity)+'</span></div>'+(x.series?'<p>'+safe(x.series)+'</p>':"")+'<div class="cosmetic-media-links">'+(x.imageUrl?'<span>'+safe(t.media)+'</span>':"")+video+source+'</div></div></article>';
    }).join("");
    status.hidden=found.length>0;
    status.classList.remove("catalog-error");
    if(!found.length){
      if(items.length) status.textContent=t.noMatches;
      else status.innerHTML=safe(t.empty)+' <a class="catalog-empty-link" href="https://github.com/KubikRubik1311/Game-Cosmetics-Tracker/issues/new?template=cosmetic-submission.yml" target="_blank" rel="noopener noreferrer">'+safe(language==="ru"?"Добавить предмет":"Suggest an item")+' ↗</a>';
    }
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
    try{
      const response=await fetch("../../data/fortnite-cosmetics.json?v="+Date.now(),{cache:"no-store"});
      if(!response.ok)throw new Error("HTTP "+response.status);
      const db=await response.json();
      if(token!==requestToken)return;
      if(db.schemaVersion!==1||db.game!=="fortnite"||!Array.isArray(db.items))throw new Error("Invalid local catalogue");
      items=db.items.filter(x=>x&&x.status!=="pending"&&x.id&&x.name&&x.type&&x.rarity&&x.sourceUrl);
      filters();render();
    }catch(e){
      if(token!==requestToken)return;
      status.hidden=false;status.classList.add("catalog-error");
      status.innerHTML='<span>'+safe(text[language].failed)+'</span> <button type="button" class="catalog-retry">'+safe(text[language].retry)+'</button>';
      status.querySelector("button")?.addEventListener("click",load);
      count.textContent="—";
    }
  }
  [search,typeSelect,raritySelect].forEach(el=>el.addEventListener(el===search?"input":"change",()=>{visibleLimit=pageSize;render();}));
  loadMore.addEventListener("click",()=>{visibleLimit+=pageSize;render();});
  window.addEventListener("tracker-language-change",e=>{const next=e.detail?.language==="ru"?"ru":"en";if(next!==language){language=next;translations();render();}});
  translations();load();
})();
