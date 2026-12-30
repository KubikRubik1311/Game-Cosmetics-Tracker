(() => {
  const grid=document.querySelector("#cosmetic-grid"); if(!grid)return;
  const $=s=>document.querySelector(s);
  const search=$("#cosmetic-search"),type=$("#cosmetic-type"),rarity=$("#cosmetic-rarity"),series=$("#cosmetic-series"),obtain=$("#cosmetic-obtain"),price=$("#cosmetic-price"),count=$("#catalog-count"),status=$("#catalog-status"),more=$("#load-more");
  const setsGrid=$("#cosmetic-sets"),bundlesGrid=$("#cosmetic-bundles"),setsWrap=$("#sets-section"),bundlesWrap=$("#bundles-section");
  const pageSize=48,blocked=new Set(["pickaxe","wrap"]); let items=[],shopMap=new Map(),historyMap=new Map(),bundles=[],limit=pageSize,lang=(document.documentElement.lang==="ru"?"ru":"en"),token=0,shopAvailable=false;
  const api="https://fortnite-api.com/v2/cosmetics",historyApi="../../data/fortnite-price-history.json",shopApi="https://fortnite-api.com/v2/shop";
  const words={
   en:{loading:"Loading the full catalogue and current offers…",failed:"The catalogue source is temporarily unavailable.",shopWarning:"Catalogue loaded, but current shop offers could not be refreshed. Historical prices are still shown where available.",retry:"Try again",empty:"No items match these filters.",results:"items",more:"Load more",search:"Search by name or ID…",types:"All types",rarities:"All rarities",series:"All series",sets:"All sets",availability:"Any availability",price:"Any price",shop:"In current shop",notShop:"Not in current shop",hasPrice:"Price available",noPrice:"No recorded shop price",historical:"Last recorded",bundlePrice:"Bundle price",newest:"Newest additions",setTitle:"Cosmetic sets",setIntro:"Sets are grouped from the set information supplied with each cosmetic.",bundleTitle:"Current shop bundles",bundleIntro:"Bundles currently listed in the Item Shop, with their displayed offer price.",noBundles:"No current bundles were returned.",bundle:"Bundle",itemPrice:"Current offer",noPriceText:"Price not provided",details:"View item →",added:"Added",source:"Fortnite-API is an independent, unofficial data provider, not an Epic Games API. Prices reflect the current shop snapshot only.",typesMap:{outfit:"Outfit",backpack:"Back bling",emote:"Emote",glider:"Glider",contrail:"Contrail",loadingscreen:"Loading screen",music:"Music",spray:"Spray",toy:"Toy",emoji:"Emoji",banner:"Banner",shoe:"Shoes",pet:"Pet",sidekick:"Sidekick",instrument:"Instrument",car:"Car",vehicle:"Vehicle"}},
   ru:{loading:"Загружаем полный каталог и актуальные предложения…",failed:"Источник каталога временно недоступен.",shopWarning:"Каталог загружен, но актуальные предложения магазина получить не удалось. Где возможно, показаны исторические цены.",retry:"Повторить",empty:"По этим фильтрам ничего не найдено.",results:"предметов",more:"Загрузить ещё",search:"Поиск по названию или ID…",types:"Все типы",rarities:"Все редкости",series:"Все серии",sets:"Все наборы",availability:"Любое наличие",price:"Любая цена",shop:"В текущем магазине",notShop:"Сейчас не в магазине",hasPrice:"Цена указана",noPrice:"Нет цены в истории магазина",historical:"Последняя цена",bundlePrice:"Цена набора",newest:"Сначала новые",setTitle:"Комплекты косметики",setIntro:"Предметы сгруппированы по названию набора из игровых данных.",bundleTitle:"Наборы в магазине сейчас",bundleIntro:"Наборы, которые сейчас выставлены в магазине, с указанной ценой предложения.",noBundles:"Источник не вернул текущие наборы.",bundle:"Набор",itemPrice:"Текущая цена",noPriceText:"Цена не указана",details:"Открыть предмет →",added:"Добавлен",source:"Fortnite-API — независимый неофициальный источник, не API Epic Games. Цены показывают только текущий срез магазина.",typesMap:{outfit:"Облик",backpack:"Украшение на спину",emote:"Эмоция",glider:"Дельтаплан",contrail:"След",loadingscreen:"Экран загрузки",music:"Музыка",spray:"Граффити",toy:"Игрушка",emoji:"Эмодзи",banner:"Знамя",shoe:"Обувь",pet:"Питомец",sidekick:"Компаньон",instrument:"Инструмент",car:"Машина",vehicle:"Транспорт"}}
  };
  const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const typeOf=x=>String(x?.type?.value||x?.type?.backendValue||x?.type||"other").toLowerCase().replace(/[^a-z]/g,"");
  const rarityOf=x=>String(x?.rarity?.value||x?.rarity?.backendValue||x?.rarity||"unknown").toLowerCase().replace(/[^a-z]/g,"");
  const setOf=x=>x?.set?.value||x?.set?.name||"";
  const seriesOf=x=>x?.series?.value||x?.series?.name||"";
  const addedOf=x=>{const v=x?.added; if(!v)return 0; const n=typeof v==="number"?(v<1e12?v*1000:v):Date.parse(v);return Number.isFinite(n)?n:0;};
  const imageOf=x=>x?.images?.featured||x?.images?.icon||x?.images?.smallIcon||"";
  const money=n=>Number.isFinite(Number(n))?Number(n).toLocaleString(lang==="ru"?"ru-RU":"en-US"):"";
  const label=x=>x?.displayValue||x?.value||x||"";
  function translate(){
    const t=words[lang]; document.documentElement.lang=lang;
    $("#cosmetic-search").placeholder=t.search;
    $("#catalog-title").textContent=lang==="ru"?"Косметика Fortnite":"Fortnite cosmetics";
    $("#sets-title").textContent=t.setTitle;$("#sets-intro").textContent=t.setIntro;
    $("#bundles-title").textContent=t.bundleTitle;$("#bundles-intro").textContent=t.bundleIntro;
    $("#catalog-source-note").textContent=t.source;
    const setFirst=(el,s)=>{if(el?.options.length)el.options[0].textContent=s;};
    setFirst(type,t.types);setFirst(rarity,t.rarities);setFirst(series,t.series);setFirst($("#cosmetic-set"),t.sets);setFirst(obtain,t.availability);setFirst(price,t.price);
    more.textContent=t.more;
    $("#cosmetic-type-label").textContent=lang==="ru"?"Тип":"Type";
    $("#cosmetic-rarity-label").textContent=lang==="ru"?"Редкость":"Rarity";
    $("#cosmetic-series-label").textContent=lang==="ru"?"Серия":"Series";
    $("#cosmetic-set-label").textContent=lang==="ru"?"Набор":"Set";
    $("#cosmetic-obtain-label").textContent=lang==="ru"?"Наличие":"Availability";
    $("#cosmetic-price-label").textContent=lang==="ru"?"Цена":"Price";
    if(obtain.options.length>2){obtain.options[1].textContent=t.shop;obtain.options[2].textContent=t.notShop;}
    if(price.options.length>2){price.options[1].textContent=t.hasPrice;price.options[2].textContent=t.noPrice;}
    document.querySelectorAll(".language-toggle").forEach(b=>b.textContent=lang==="ru"?"EN":"RU");
  }
  function populate(el,vals,first){const old=el.value,uniq=[...new Set(vals.filter(Boolean))].sort((a,b)=>a.localeCompare(b,lang));el.innerHTML='<option value="all">'+safe(first)+'</option>'+uniq.map(v=>'<option value="'+safe(v)+'">'+safe(v)+'</option>').join("");if(uniq.includes(old))el.value=old;}
  function buildShop(data){
    shopMap=new Map();bundles=[];
    for(const entry of data?.entries||[]){
      const products=[...(entry.brItems||[]),...(entry.tracks||[]),...(entry.instruments||[]),...(entry.cars||[])];
      const offerPrice=entry.finalPrice??entry.price??entry.prices?.finalPrice??null;
      const isBundle=!!(entry.bundle?.name||entry.bundle===true||products.length>1);
      if(isBundle&&products.some(p=>!blocked.has(typeOf(p))))bundles.push({name:entry.bundle?.name||entry.devName||entry.offerTag?.text||words[lang].bundle,price:offerPrice,image:entry.newDisplayAsset?.renderImages?.[0]?.image||entry.bundle?.image||products.find(p=>!blocked.has(typeOf(p)))?.images?.featured||"",items:products.filter(p=>p?.id&&!blocked.has(typeOf(p)))});
      for(const p of products){if(!p?.id||blocked.has(typeOf(p)))continue;if(!shopMap.has(p.id))shopMap.set(p.id,{price:offerPrice,bundle:isBundle,bundleName:entry.bundle?.name||"",date:data.date||null});}
    }
  }
  function renderSets(){
    const t=words[lang],groups=new Map();
    items.forEach(x=>{const name=setOf(x);if(name){if(!groups.has(name))groups.set(name,[]);groups.get(name).push(x);}});
    const list=[...groups.entries()].sort((a,b)=>a[0].localeCompare(b[0],lang));
    setsGrid.innerHTML=list.map(([name,arr])=>'<button class="set-card" type="button" data-set="'+safe(name)+'"><span class="set-card-name">'+safe(name)+'</span><span class="set-card-count">'+arr.length+' '+t.results+'</span></button>').join("");
    setsWrap.hidden=!list.length;
    setsGrid.querySelectorAll("[data-set]").forEach(b=>b.addEventListener("click",()=>{const sel=$("#cosmetic-set");sel.value=b.dataset.set;limit=pageSize;render();$("#catalog-title").scrollIntoView({behavior:"smooth",block:"start"});}));
  }
  function renderBundles(){
    const t=words[lang];
    bundlesGrid.innerHTML=bundles.map(b=>'<article class="bundle-card">'+(b.image?'<img src="'+safe(b.image)+'" alt="" loading="lazy">':'<div class="bundle-placeholder">✦</div>')+'<div class="bundle-info"><h3>'+safe(b.name)+'</h3><p>'+safe(b.items.map(x=>x.name).filter(Boolean).join(" · "))+'</p><strong>'+(b.price!==null&&b.price!==undefined?money(b.price)+" V-Bucks":t.noPriceText)+'</strong></div></article>').join("");
    bundlesWrap.hidden=!bundles.length;
  }
  function filtered(){
    const t=words[lang],q=(search.value||"").trim().toLocaleLowerCase(lang),set=$("#cosmetic-set").value;
    return items.filter(x=>{const s=shopMap.get(x.id),h=historyMap.get(x.id),hay=[x.name,x.id,x.description,setOf(x),seriesOf(x)].join(" ").toLocaleLowerCase(lang);
      return (!q||hay.includes(q))&&(type.value==="all"||typeOf(x)===type.value)&&(rarity.value==="all"||rarityOf(x)===rarity.value)&&(series.value==="all"||seriesOf(x)===series.value)&&(set==="all"||setOf(x)===set)&&(obtain.value==="all"||(obtain.value==="shop"?!!s:!s))&&(price.value==="all"||(price.value==="yes"?(s?.price!==null&&s?.price!==undefined)||!!h:((s?.price===null||s?.price===undefined)&&!h)));
    });
  }
  function render(){
    const t=words[lang],found=filtered(),shown=found.slice(0,limit);count.textContent=found.length.toLocaleString()+" "+t.results;const progress=$("#catalog-progress");if(progress)progress.textContent=(lang==="ru"?"Загружено: ":"Loaded: ")+items.length.toLocaleString()+" / 22 970";
    grid.innerHTML=shown.map(x=>{const img=imageOf(x),s=shopMap.get(x.id),h=historyMap.get(x.id),added=addedOf(x),set=setOf(x),priceText=s?(s.bundle?t.bundlePrice+": ":t.itemPrice+": ")+(s.price!==null&&s.price!==undefined?money(s.price)+" V-Bucks":t.noPriceText):h?(h.bundle?t.bundlePrice+": ":t.historical+": ")+money(h.price)+" V-Bucks · "+h.date:t.noPrice;
      return '<a class="cosmetic-card" href="item.html?id='+encodeURIComponent(x.id)+'"><div class="cosmetic-art rarity-'+safe(rarityOf(x))+'">'+(img?'<img src="'+safe(img)+'" alt="'+safe(x.name)+'" loading="lazy" referrerpolicy="no-referrer">':'<span>✦</span>')+'</div><div class="cosmetic-card-info"><h3>'+safe(x.name)+'</h3><div class="cosmetic-meta"><span>'+safe(t.typesMap[typeOf(x)]||label(x.type))+'</span><span class="rarity-label">'+safe(label(x.rarity))+'</span></div>'+(set?'<p class="cosmetic-set-name">'+safe(set)+'</p>':'')+'<p class="cosmetic-price">'+safe(priceText)+'</p>'+(added?'<p class="cosmetic-added">'+safe(t.added)+': '+new Date(added).toLocaleDateString(lang==="ru"?"ru-RU":"en-US")+'</p>':'')+'<span class="cosmetic-open">'+safe(t.details)+'</span></div></a>';
    }).join("");
    status.hidden=found.length>0&&!items.length;status.classList.remove("catalog-error");if(!found.length)status.textContent=t.empty;else if(!shopAvailable){status.hidden=false;status.textContent=t.shopWarning;}more.hidden=found.length<=limit;
  }
  async function load(){
    const id=++token;items=[];shopMap=new Map();historyMap=new Map();bundles=[];limit=pageSize;grid.innerHTML="";status.hidden=false;status.classList.remove("catalog-error");status.textContent=words[lang].loading;count.textContent="—";
    try{
      const catalogueResponse=await fetch(api+"?language="+lang,{cache:"no-store"});if(!catalogueResponse.ok)throw Error("catalogue "+catalogueResponse.status);const data=await catalogueResponse.json();const [shopResult,historyResult]=await Promise.allSettled([fetch(shopApi+"?language="+lang,{cache:"no-store"}),fetch(historyApi,{cache:"force-cache"})]);
      if(id!==token)return;if(data.status!==200||!Array.isArray(data.data))throw Error("invalid catalogue payload");let shopData=null,historyData=null;if(shopResult.status==="fulfilled"&&shopResult.value.ok){try{shopData=await shopResult.value.json();}catch(error){}}if(historyResult.status==="fulfilled"&&historyResult.value.ok){try{historyData=await historyResult.value.json();}catch(error){}}shopAvailable=shopData?.status===200&&Array.isArray(shopData.data?.entries);if(shopAvailable)buildShop(shopData.data);historyMap=new Map(Object.entries(historyData?.items||{}));
      const unique=new Map();for(const x of data.data){if(!x?.id||!x?.name||blocked.has(typeOf(x)))continue;if(!unique.has(x.id))unique.set(x.id,x);}items=[...unique.values()].sort((a,b)=>addedOf(b)-addedOf(a));
      const t=words[lang];populate(type,items.map(typeOf),t.types);populate(rarity,items.map(rarityOf),t.rarities);populate(series,items.map(seriesOf),t.series);populate($("#cosmetic-set"),items.map(setOf),t.sets);
      translate();renderSets();renderBundles();render();
    }catch(e){if(id!==token)return;status.hidden=false;status.classList.add("catalog-error");status.innerHTML=safe(words[lang].failed)+' <button type="button" class="catalog-retry">'+safe(words[lang].retry)+'</button>';status.querySelector("button").addEventListener("click",load);count.textContent="—";}
  }
  [search,type,rarity,series,$("#cosmetic-set"),obtain,price].forEach(el=>el.addEventListener(el===search?"input":"change",()=>{limit=pageSize;render();}));
  more.addEventListener("click",()=>{limit+=pageSize;render();});
  window.addEventListener("tracker-language-change",e=>{const next=e.detail?.language==="ru"?"ru":"en";if(next!==lang){lang=next;translate();load();}});
  translate();load();
})();