(() => {
const status=document.querySelector("#item-status"),content=document.querySelector("#item-content"),errorBox=document.querySelector("#item-error"),button=document.querySelector(".language-toggle");
let lang="en";
try{const saved=localStorage.getItem("cosmetic-tracker-language");if(saved==="ru"||saved==="en")lang=saved;}catch(e){}
const blocked=new Set(["pickaxe","wrap"]);
const words={
en:{loading:"Loading item details…",notFound:"Item not found, or this cosmetic category is not shown in this catalogue.",error:"Could not load item details. Check your connection and try again.",unknown:"Not confirmed",type:"Type",rarity:"Rarity",series:"Series",set:"Set",introduced:"First introduced",added:"Added to game data",price:"Current Item Shop price",method:"How to get it",current:"Currently listed in the Item Shop",bundle:"Included in a bundle",notCurrent:"Not listed in the current Item Shop",unknownMethod:"The original acquisition method could not be verified from the available data.",individual:"Individual offer",bundlePrice:"Bundle offer",description:"Description",variants:"Selectable variant groups",source:"Data source",shop:"Open official Item Shop",back:"← Fortnite cosmetics",buttonBack:"Back to catalogue",disclaimer:"The price shown is the current shop snapshot only. It is not a historical or guaranteed future price.",pageTitle:"Fortnite cosmetic | Cosmetic Tracker"},
ru:{loading:"Загружаем сведения о предмете…",notFound:"Предмет не найден или его категория не отображается в этом каталоге.",error:"Не удалось загрузить сведения. Проверь подключение и попробуй ещё раз.",unknown:"Не подтверждено",type:"Тип",rarity:"Редкость",series:"Серия",set:"Набор",introduced:"Впервые добавлен",added:"Добавлен в игровые данные",price:"Текущая цена в магазине",method:"Как получить",current:"Сейчас представлен в магазине предметов",bundle:"Входит в набор",notCurrent:"Сейчас не представлен в магазине",unknownMethod:"Первоначальный способ получения не удалось подтвердить по доступным данным.",individual:"Отдельное предложение",bundlePrice:"Предложение набора",description:"Описание",variants:"Группы вариантов внешнего вида",source:"Источник данных",shop:"Открыть официальный магазин",back:"← Косметика Fortnite",buttonBack:"Назад в каталог",disclaimer:"Показана только цена текущего магазина. Это не историческая цена и не гарантия будущей стоимости.",pageTitle:"Косметика Fortnite | Cosmetic Tracker"}
};
const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const typeOf=x=>String(x.type?.value||x.type?.backendValue||x.type||"other").toLowerCase().replace(/[^a-z]/g,"");
const label=x=>x?.displayValue||x?.value||x||"";
const date=v=>{if(!v)return words[lang].unknown;const d=new Date(v);return Number.isNaN(d.getTime())?safe(v):d.toLocaleDateString(lang==="ru"?"ru-RU":"en-US",{year:"numeric",month:"long",day:"numeric"});};
function renderItem(item,shop){
const t=words[lang],image=item.images?.featured||item.images?.icon||item.images?.smallIcon||"";
document.documentElement.lang=lang;
document.title=(item.name||t.pageTitle)+" | Cosmetic Tracker";
document.querySelector('meta[property="og:title"]').content=(item.name||t.pageTitle)+" | Cosmetic Tracker";
document.querySelector(".back-link").textContent=t.back;
button.textContent=lang==="en"?"RU":"EN";
button.setAttribute("aria-label",lang==="en"?"Switch language to Russian":"Переключить язык на английский");
document.querySelector("#official-shop-link").textContent=t.shop+" ↗";
document.querySelectorAll(".tracker-actions .button-quiet").forEach(a=>a.textContent=t.buttonBack);
document.querySelector("#item-name").textContent=item.name||t.unknown;
document.querySelector("#item-description").textContent=item.description||t.unknown;
document.querySelector("#item-kicker").textContent="FORTNITE · "+(label(item.type)||"COSMETIC").toUpperCase();
document.querySelector("#item-art").innerHTML=image?'<img src="'+safe(image)+'" alt="'+safe(item.name)+'" referrerpolicy="no-referrer">':'<span>✦</span>';
document.querySelector("#item-badges").innerHTML='<span class="item-badge">'+safe(label(item.type)||t.unknown)+'</span><span class="item-badge">'+safe(label(item.rarity)||t.unknown)+'</span>'+(item.series?.value?'<span class="item-badge">'+safe(item.series.value)+'</span>':"");
const rawPrice=shop?.price??shop?.finalPrice??null;const price=rawPrice!==null&&rawPrice!==undefined?Number(rawPrice).toLocaleString(lang==="ru"?"ru-RU":"en-US"):"";
const priceLabel=shop?(shop.bundle?t.bundlePrice:t.individual)+(price?" · "+price+" V-Bucks":" · "+t.unknown):t.unknown;
const acquisition=shop?(shop.bundle?t.bundle+" — "+(shop.bundleName||""):t.current):t.unknownMethod;
const state=document.querySelector("#item-acquisition");state.textContent=acquisition;state.classList.toggle("warning",!shop);
const rows=[
[t.price,priceLabel],
[t.type,label(item.type)||t.unknown],
[t.rarity,label(item.rarity)||t.unknown],
[t.series,label(item.series)||t.unknown],
[t.set,item.set?.value||t.unknown],
[t.introduced,item.introduction?.text||t.unknown],
[t.added,date(item.added)],
[t.variants,Array.isArray(item.variants)?String(item.variants.length):t.unknown]
];
document.querySelector("#item-details").innerHTML=rows.map(([k,v])=>'<div class="detail-row"><b>'+safe(k)+'</b><span>'+safe(v)+'</span></div>').join("");
const note=document.createElement("p");note.className="catalog-source";note.textContent=t.disclaimer;document.querySelector("#item-details").appendChild(note);
content.hidden=false;status.hidden=true;errorBox.hidden=true;
}
async function load(){
const id=new URLSearchParams(location.search).get("id");
if(!id){status.hidden=true;errorBox.hidden=false;errorBox.textContent=words[lang].notFound;return;}
status.innerHTML='<span class="catalog-spinner"></span><span>'+safe(words[lang].loading)+'</span>';
try{
const [a,b]=await Promise.all([fetch("https://fortnite-api.com/v2/cosmetics/br?language="+lang,{cache:"no-store"}),fetch("https://fortnite-api.com/v2/shop?language="+lang,{cache:"no-store"})]);
if(!a.ok)throw new Error("cosmetics "+a.status);
const catalog=await a.json(),shopData=b.ok?await b.json():null;
if(catalog.status!==200||!Array.isArray(catalog.data))throw new Error("invalid response");
const item=catalog.data.find(x=>x.id===id&&!blocked.has(typeOf(x)));
if(!item){status.hidden=true;errorBox.hidden=false;errorBox.textContent=words[lang].notFound;return;}
let offer=null;
for(const entry of shopData?.data?.entries||[]){
const products=[...(entry.brItems||[]),...(entry.tracks||[]),...(entry.instruments||[]),...(entry.cars||[])];
if(products.some(x=>x.id===id&&!blocked.has(typeOf(x)))){offer={price:entry.finalPrice??entry.price??entry.prices?.finalPrice??null,bundle:products.length>1||!!entry.bundle?.name,bundleName:entry.bundle?.name||""};break;}
}
renderItem(item,offer);
}catch(e){status.hidden=true;errorBox.hidden=false;errorBox.textContent=words[lang].error;}
}
button.addEventListener("click",()=>{lang=lang==="en"?"ru":"en";try{localStorage.setItem("cosmetic-tracker-language",lang);}catch(e){}load();});
load();
})();