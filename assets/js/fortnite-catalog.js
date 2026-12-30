(() => {
  const grid=document.querySelector("#cosmetic-grid");
  if(!grid)return;
  const search=document.querySelector("#cosmetic-search");
  const typeSelect=document.querySelector("#cosmetic-type");
  const raritySelect=document.querySelector("#cosmetic-rarity");
  const seriesSelect=document.querySelector("#cosmetic-series");
  const obtainSelect=document.querySelector("#cosmetic-obtain");
  const priceSelect=document.querySelector("#cosmetic-price");
  const count=document.querySelector("#catalog-count");
  const status=document.querySelector("#catalog-status");
  const loadMore=document.querySelector("#load-more");
  const pageSize=48;
  let items=[],shopMap=new Map(),visibleLimit=pageSize;
  let language=document.documentElement.lang==="ru"?"ru":"en";
  let requestToken=0;
  const API="https://fortnite-api.com/v2/cosmetics/br";
  const SHOP="https://fortnite-api.com/v2/shop";
  const blockedTypes=new Set(["pickaxe","wrap"]);
  const text={
    en:{shopKicker:"EPIC GAMES · OFFICIAL",shopTitle:"Fortnite Item Shop",shopIntro:"Open the live Fortnite shop directly on the official Epic Games website. View current offers, item details and prices there.",shopOpenPage:"Open shop page",shopOfficial:"Official Epic Games shop ↗",catalogKicker:"LIVE COMMUNITY CATALOGUE",catalogTitle:"Fortnite cosmetics",catalogIntro:"Open an individual item page for details, current shop price and verified acquisition information.",searchPlaceholder:"Search by name or ID...",typeLabel:"Type",allTypes:"All types",rarityLabel:"Rarity",allRarities:"All rarities",seriesLabel:"Series",allSeries:"All series",obtainLabel:"Availability",allObtain:"All availability",inShop:"In current shop",notInShop:"Not in current shop",priceLabel:"Price",allPrices:"Any price",hasPrice:"Price available",noPrice:"No current price",loading:"Loading cosmetics and current shop…",loadMore:"Load more",empty:"No cosmetics were returned by the provider.",noMatches:"No cosmetics match these filters.",failed:"The cosmetics provider could not be reached. Check your connection and try again.",retry:"Try again",results:"items",unknown:"Unknown",nameMissing:"Unnamed cosmetic",inShopPrice:"Current shop",noCurrentPrice:"No current shop price",bundlePrice:"Bundle price",individualPrice:"Item price",shopNow:"Available in Item Shop now",notAvailable:"Not listed in the current Item Shop",methodUnknown:"Original acquisition method is not confirmed",introduced:"First introduced",openDetails:"View item page →",sourceLabel:"Data source:",sourceNotice:"Fortnite-API is an independent, unofficial data provider, not an Epic Games API. Prices reflect the current shop snapshot only.",feedback:"Suggest a correction or feature",typeNames:{outfit:"Outfit",backpack:"Back bling",emote:"Emote",glider:"Glider",contrail:"Contrail",loadingscreen:"Loading screen",music:"Music",spray:"Spray",toy:"Toy",emoji:"Emoji",banner:"Banner",shoe:"Shoes",pet:"Pet",sidekick:"Sidekick",instrument:"Instrument",car:"Car",vehicle:"Vehicle",mic:"Microphone",guitar:"Guitar",bass:"Bass",drums:"Drums"}},
    ru:{shopKicker:"EPIC GAMES · ОФИЦИАЛЬНО",shopTitle:"Магазин Fortnite",shopIntro:"Открой актуальный магазин Fortnite прямо на официальном сайте Epic Games. Там доступны текущие предложения, сведения о предметах и цены.",shopOpenPage:"Страница магазина",shopOfficial:"Официальный магазин Epic Games ↗",catalogKicker:"ЖИВОЙ КАТАЛОГ СООБЩЕСТВА",catalogTitle:"Косметика Fortnite",catalogIntro:"Открывай отдельные страницы предметов: характеристики, актуальная цена и подтверждённый способ получения.",searchPlaceholder:"Поиск по названию или ID...",typeLabel:"Тип",allTypes:"Все типы",rarityLabel:"Редкость",allRarities:"Все редкости",seriesLabel:"Серия",allSeries:"Все серии",obtainLabel:"Наличие",allObtain:"Любое наличие",inShop:"В текущем магазине",notInShop:"Сейчас не в магазине",priceLabel:"Цена",allPrices:"Любая цена",hasPrice:"Цена указана",noPrice:"Нет текущей цены",loading:"Загружаем косметику и текущий магазин…",loadMore:"Загрузить ещё",empty:"Источник не вернул предметы.",noMatches:"По этим фильтрам ничего не найдено.",failed:"Не удалось связаться с источником каталога. Проверь подключение и попробуй ещё раз.",retry:"Повторить",results:"предметов",unknown:"Неизвестно",nameMissing:"Без названия",inShopPrice:"Текущий магазин",noCurrentPrice:"Сейчас цены в магазине нет",bundlePrice:"Цена набора",individualPrice:"Цена предмета",shopNow:"Сейчас доступен в магазине",notAvailable:"Сейчас не представлен в магазине",methodUnknown:"Первоначальный способ получения не подтверждён",introduced:"Впервые добавлен",openDetails:"Открыть страницу предмета →",sourceLabel:"Источник данных:",sourceNotice:"Fortnite-API — независимый неофициальный источник, не API Epic Games. Цены показывают только текущий срез магазина.",feedback:"Предложить исправление или функцию",typeNames:{outfit:"Облик",backpack:"Украшение на спину",emote:"Эмоция",glider:"Дельтаплан",contrail:"След",loadingscreen:"Экран загрузки",music:"Музыка",spray:"Граффити",toy:"Игрушка",emoji:"Эмодзи",banner:"Знамя",shoe:"Обувь",pet:"Питомец",sidekick:"Компаньон",instrument:"Инструмент",car:"Машина",vehicle:"Транспорт",mic:"Микрофон",guitar:"Гитара",bass:"Бас-гитара",drums:"Барабаны"}}
  };
  const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const typeOf=x=>String(x.type?.value||x.type?.backendValue||x.type||"other").toLowerCase().replace(/[^a-z]/g,"");
  const rarityOf=x=>String(x.rarity?.value||x.rarity?.backendValue||x.rarity||"unknown").toLowerCase().replace(/[^a-z]/g,"");
  const imageOf=x=>x.images?.featured||x.images?.icon||x.images?.smallIcon||x.images?.other||"";
  const labelOf=x=>x.type?.displayValue||x.type?.value||x.type||"Other";
  const rarityLabel=x=>x.rarity?.displayValue||x.rarity?.value||x.rarity||"Unknown";
  const seriesOf=x=>x.series?.value||x.series?.name||"";
  const shopInfo=x=>shopMap.get(x.id)||null;
  const money=n=>Number.isFinite(Number(n))?Number(n).toLocaleString():"";
  function translations(){
    const t=text[language];
    document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(t[k])el.textContent=t[k];});
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>{const k=el.dataset.i18nPlaceholder;if(t[k])el.placeholder=t[k];});
    const options=[[typeSelect,t.allTypes],[raritySelect,t.allRarities],[seriesSelect,t.allSeries],[obtainSelect,t.allObtain],[priceSelect,t.allPrices]];
    options.forEach(([select,label])=>{if(select.options.length)select.options[0].textContent=label;});
    loadMore.textContent=t.loadMore;
  }
  function filtered(){
    const q=(search.value||"").trim().toLocaleLowerCase(language);
    return items.filter(x=>{
      const s=shopInfo(x),series=seriesOf(x);
      const hay=[x.name,x.id,x.description,series,x.set?.value].join(" ").toLocaleLowerCase(language);
      return (!q||hay.includes(q))&&(typeSelect.value==="all"||typeOf(x)===typeSelect.value)&&(raritySelect.value==="all"||rarityOf(x)===raritySelect.value)&&(seriesSelect.value==="all"||series===seriesSelect.value)&&(obtainSelect.value==="all"||(obtainSelect.value==="shop"?!!s:!s))&&(priceSelect.value==="all"||(priceSelect.value==="yes"?!!s:!s));
    });
  }
  function render(){
    const t=text[language],found=filtered(),shown=found.slice(0,visibleLimit);
    count.textContent=found.length.toLocaleString()+" "+t.results;
    grid.innerHTML=shown.map(x=>{
      const image=imageOf(x),art=image?'<img src="'+safe(image)+'" alt="'+safe(x.name||t.nameMissing)+'" loading="lazy" referrerpolicy="no-referrer">':'<span class="cosmetic-placeholder">✦</span>';
      const series=seriesOf(x),s=shopInfo(x),price=s?(s.bundle? t.bundlePrice:t.individualPrice)+": "+money(s.finalPrice)+" V-Bucks":t.noCurrentPrice;
      return '<a class="cosmetic-card" href="item.html?id='+encodeURIComponent(x.id)+'" aria-label="'+safe(t.openDetails+' '+x.name)+'"><div class="cosmetic-art rarity-'+safe(rarityOf(x))+'">'+art+'</div><div class="cosmetic-card-info"><h3>'+safe(x.name||t.nameMissing)+'</h3><div class="cosmetic-meta"><span>'+safe(t.typeNames[typeOf(x)]||labelOf(x))+'</span><span class="rarity-label">'+safe(rarityLabel(x))+'</span></div>'+(series?'<p>'+safe(series)+'</p>':"")+'<p class="cosmetic-price">'+safe(price)+'</p><span class="cosmetic-open">'+safe(t.openDetails)+'</span></div></a>';
    }).join("");
    status.hidden=found.length>0;
    status.classList.remove("catalog-error");
    if(!found.length)status.textContent=items.length?t.noMatches:t.empty;
    loadMore.hidden=found.length<=visibleLimit;
  }
  function populate(select,values,firstLabel){
    const old=select.value,unique=[...new Set(values.filter(Boolean))].sort((a,b)=>String(a).localeCompare(String(b),language));
    select.innerHTML='<option value="all">'+safe(firstLabel)+'</option>'+unique.map(v=>'<option value="'+safe(v)+'">'+safe(v)+'</option>').join("");
    if(unique.includes(old))select.value=old;
  }
  function filters(){
    const t=text[language];
    populate(typeSelect,items.map(typeOf),t.allTypes);
    populate(raritySelect,items.map(rarityOf),t.allRarities);
    populate(seriesSelect,items.map(seriesOf),t.allSeries);
    translations();
  }
  function buildShopMap(data){
    shopMap=new Map();
    for(const entry of data?.entries||[]){
      const products=entry.brItems||[];
      for(const product of products){
        if(!product?.id||blockedTypes.has(typeOf(product)))continue;
        if(!shopMap.has(product.id))shopMap.set(product.id,{finalPrice:entry.finalPrice,regularPrice:entry.regularPrice,bundle:products.length>1||!!entry.bundle?.name,bundleName:entry.bundle?.name||"",date:data.date||null});
      }
    }
  }
  async function load(){
    const token=++requestToken;items=[];shopMap=new Map();visibleLimit=pageSize;grid.innerHTML="";
    status.hidden=false;status.classList.remove("catalog-error");status.innerHTML='<span class="catalog-spinner"></span><span>'+safe(text[language].loading)+'</span>';
    count.textContent="—";
    try{
      const [cosmeticsResponse,shopResponse]=await Promise.all([
        fetch(API+"?language="+(language==="ru"?"ru":"en"),{headers:{Accept:"application/json"},cache:"no-store"}),
        fetch(SHOP+"?language="+(language==="ru"?"ru":"en"),{headers:{Accept:"application/json"},cache:"no-store"})
      ]);
      if(!cosmeticsResponse.ok)throw new Error("Cosmetics HTTP "+cosmeticsResponse.status);
      const payload=await cosmeticsResponse.json();
      const shopPayload=shopResponse.ok?await shopResponse.json():null;
      if(token!==requestToken)return;
      if(payload.status!==200||!Array.isArray(payload.data))throw new Error("Unexpected cosmetics response");
      if(shopPayload?.status===200)buildShopMap(shopPayload.data);
      items=payload.data.filter(x=>x&&x.id&&x.name&&x.type&&x.rarity&&!blockedTypes.has(typeOf(x)));
      filters();render();
    }catch(error){
      if(token!==requestToken)return;
      status.hidden=false;status.classList.add("catalog-error");
      status.innerHTML='<span>'+safe(text[language].failed)+'</span> <button type="button" class="catalog-retry">'+safe(text[language].retry)+'</button>';
      status.querySelector("button")?.addEventListener("click",load);
      count.textContent="—";
    }
  }
  [search,typeSelect,raritySelect,seriesSelect,obtainSelect,priceSelect].forEach(el=>el.addEventListener(el===search?"input":"change",()=>{visibleLimit=pageSize;render();}));
  loadMore.addEventListener("click",()=>{visibleLimit+=pageSize;render();});
  window.addEventListener("tracker-language-change",e=>{
    const next=e.detail?.language==="ru"?"ru":"en";
    if(next!==language){language=next;translations();load();}
  });
  translations();load();
})();