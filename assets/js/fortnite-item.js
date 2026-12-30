(() => {
const status=document.querySelector("#item-status"),content=document.querySelector("#item-content"),errorBox=document.querySelector("#item-error"),button=document.querySelector(".language-toggle");
let lang="en",catalogItems=[],priceHistory={},currentItem=null,currentOffer=null;
try{const saved=localStorage.getItem("cosmetic-tracker-language");if(saved==="ru"||saved==="en")lang=saved;}catch(e){}
const blocked=new Set(["pickaxe","wrap"]);
const historical={CID_703_Athena_Commando_M_Cyclone:{price:1500,date:"2020-04-27",bundle:false}};
const words={
en:{loading:"Loading item details…",notFound:"Item not found, or this cosmetic category is not shown in this catalogue.",error:"Could not load item details. Check your connection and try again.",unknown:"Not confirmed",type:"Type",rarity:"Rarity",series:"Series",set:"Set",introduced:"First introduced",added:"Added to game data",price:"Current Item Shop price",method:"How to get it",current:"Currently listed in the Item Shop",bundle:"Included in a current offer",unknownMethod:"The original acquisition method could not be verified from the available data.",individual:"Individual offer",bundlePrice:"Bundle offer",description:"Description",variants:"Styles and variants",source:"Data source",shop:"Open official Item Shop",back:"← Fortnite cosmetics",buttonBack:"Back to catalogue",disclaimer:"The price shown is the current shop snapshot only. It is not a historical or guaranteed future price.",pageTitle:"Fortnite cosmetic | Cosmetic Tracker",offerItems:"Included in this shop offer",relatedSet:"More cosmetics from this set",noStyles:"No style information was provided for this item.",noOfferItems:"The provider did not return the offer contents.",priceUnknown:"Price not provided",variantsLabel:"variants",option:"Option",setUnknown:"No set information",types:{outfit:"Outfit",backpack:"Back bling",emote:"Emote",glider:"Glider",contrail:"Contrail",loadingscreen:"Loading screen",music:"Music",spray:"Spray",toy:"Toy",emoji:"Emoji",banner:"Banner",shoe:"Shoes",pet:"Pet",sidekick:"Sidekick",instrument:"Instrument",car:"Car",vehicle:"Vehicle"}},
ru:{loading:"Загружаем сведения о предмете…",notFound:"Предмет не найден или его категория не отображается в этом каталоге.",error:"Не удалось загрузить сведения. Проверь подключение и попробуй ещё раз.",unknown:"Не подтверждено",type:"Тип",rarity:"Редкость",series:"Серия",set:"Набор",introduced:"Впервые добавлен",added:"Добавлен в игровые данные",price:"Текущая цена в магазине",method:"Как получить",current:"Сейчас представлен в магазине предметов",bundle:"Входит в текущее предложение",unknownMethod:"Первоначальный способ получения не удалось подтвердить по доступным данным.",individual:"Отдельное предложение",bundlePrice:"Цена набора",description:"Описание",variants:"Стили и варианты",source:"Источник данных",shop:"Открыть официальный магазин",back:"← Косметика Fortnite",buttonBack:"Назад в каталог",disclaimer:"Показана только цена текущего магазина. Это не историческая цена и не гарантия будущей стоимости.",pageTitle:"Косметика Fortnite | Cosmetic Tracker",offerItems:"Входит в это предложение магазина",relatedSet:"Другие предметы из этого набора",noStyles:"Источник не предоставил сведения о стилях этого предмета.",noOfferItems:"Источник не вернул состав предложения.",priceUnknown:"Цена не указана",variantsLabel:"вариантов",option:"Вариант",setUnknown:"Нет данных о наборе",types:{outfit:"Облик",backpack:"Украшение на спину",emote:"Эмоция",glider:"Дельтаплан",contrail:"След",loadingscreen:"Экран загрузки",music:"Музыка",spray:"Граффити",toy:"Игрушка",emoji:"Эмодзи",banner:"Знамя",shoe:"Обувь",pet:"Питомец",sidekick:"Компаньон",instrument:"Инструмент",car:"Машина",vehicle:"Транспорт"}}
};
const safe=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const typeOf=x=>String(x?.type?.value||x?.type?.backendValue||x?.type||"other").toLowerCase().replace(/[^a-z]/g,"");
const label=x=>x?.displayValue||x?.value||x||"";
const setOf=x=>x?.set?.value||x?.set?.name||"";
const date=v=>{if(!v)return words[lang].unknown;const d=new Date(v);return Number.isNaN(d.getTime())?safe(v):d.toLocaleDateString(lang==="ru"?"ru-RU":"en-US",{year:"numeric",month:"long",day:"numeric"});};
const imageOf=x=>x?.images?.featured||x?.images?.icon||x?.images?.smallIcon||"";
const priceText=offer=>{const p=offer?.price;if(p===null||p===undefined)return words[lang].priceUnknown;return Number(p).toLocaleString(lang==="ru"?"ru-RU":"en-US")+" V-Bucks";};
function sectionTitle(id,title){const el=document.querySelector("#"+id);el.textContent=title;}
function renderItem(item,offer){
const t=words[lang],image=imageOf(item),isOutfit=typeOf(item)==="outfit";
document.documentElement.lang=lang;document.title=(item.name||t.pageTitle)+" | Cosmetic Tracker";
const og=document.querySelector('meta[property="og:title"]');if(og)og.content=(item.name||t.pageTitle)+" | Cosmetic Tracker";
document.querySelector(".back-link").textContent=t.back;button.textContent=lang==="en"?"RU":"EN";
button.setAttribute("aria-label",lang==="en"?"Switch language to Russian":"Переключить язык на английский");
document.querySelector("#official-shop-link").textContent=t.shop+" ↗";
document.querySelectorAll(".tracker-actions .button-quiet").forEach(a=>a.textContent=t.buttonBack);
document.querySelector("#item-name").textContent=item.name||t.unknown;
document.querySelector("#item-description").textContent=item.description||t.unknown;
document.querySelector("#item-kicker").textContent="FORTNITE · "+(t.types[typeOf(item)]||label(item.type)||"COSMETIC").toUpperCase();
document.querySelector("#item-art").innerHTML=image?'<img src="'+safe(image)+'" alt="'+safe(item.name)+'" referrerpolicy="no-referrer">':'<span>✦</span>';
document.querySelector("#item-badges").innerHTML='<span class="item-badge">'+safe(t.types[typeOf(item)]||label(item.type)||t.unknown)+'</span><span class="item-badge">'+safe(label(item.rarity)||t.unknown)+'</span>'+(item.series?.value?'<span class="item-badge">'+safe(item.series.value)+'</span>':"");
const history=historical[item.id]||priceHistory[item.id]||null;
const activeOffer=offer&&offer.price!==null&&offer.price!==undefined?offer:null;
const chosenPrice=activeOffer||history;
const price=chosenPrice?(chosenPrice.bundle?t.bundlePrice:t.individual)+" · "+priceText(chosenPrice)+(chosenPrice.date?" · "+chosenPrice.date:""):t.unknown;
const acquisition=activeOffer?(activeOffer.bundle?t.bundle+(activeOffer.name?" — "+activeOffer.name:""):t.current):history?(lang==="ru"?"Последнее зафиксированное появление в магазине: "+history.date+". Это историческая цена, не текущая.":"Last recorded Item Shop appearance: "+history.date+". This is a historical price, not a current offer."):t.unknownMethod;
const state=document.querySelector("#item-acquisition");state.textContent=acquisition+" · "+price;state.classList.toggle("warning",!offer);
const rows=[[t.type,t.types[typeOf(item)]||label(item.type)||t.unknown],[t.rarity,label(item.rarity)||t.unknown],[t.series,label(item.series)||t.unknown],[t.set,setOf(item)||t.unknown],[t.introduced,item.introduction?.text||t.unknown],[t.added,date(item.added)]];
document.querySelector("#item-details").innerHTML=rows.map(([k,v])=>'<div class="detail-row"><b>'+safe(k)+'</b><span>'+safe(v)+'</span></div>').join("");
sectionTitle("offer-items-title",t.offerItems);sectionTitle("related-set-title",t.relatedSet);
const variants=Array.isArray(item.variants)?item.variants:[];
const variantCount=variants.reduce((n,v)=>n+(Array.isArray(v.options)?v.options.length:0),0);
const variantHeading=lang==="ru"?"Стили и варианты ("+variantCount+")":"Styles and variants ("+variantCount+")";
document.querySelector("#item-variants-section h2").textContent=variantHeading;
const variantHtml=variants.map((v,i)=>{const opts=Array.isArray(v.options)?v.options:[];return '<article class="variant-card"><h3>'+safe(v.channel||v.name||t.option+" "+(i+1))+'</h3><div class="variant-options">'+opts.map(o=>{const im=o.image||o.previewImage||o.previewImages?.[0];return '<div class="variant-option">'+(im?'<img src="'+safe(im)+'" alt="" loading="lazy">':"")+'<span>'+safe(o.name||o.tag||o.value||t.option)+'</span></div>';}).join("")+'</div></article>';}).join("");
document.querySelector("#item-variants").innerHTML=variants.length?variantHtml:'<p class="catalog-source">'+safe(t.noStyles)+'</p>';
document.querySelector("#item-variants-section").hidden=!variants.length;
const offerItems=offer?.items||[];
document.querySelector("#item-offer-items").innerHTML=offerItems.length?offerItems.filter(x=>x.id!==item.id).map(x=>'<a class="related-item" href="item.html?id='+encodeURIComponent(x.id)+'">'+(imageOf(x)?'<img src="'+safe(imageOf(x))+'" alt="" loading="lazy">':'<span class="related-placeholder">✦</span>')+'<span>'+safe(x.name||t.unknown)+'</span></a>').join(""):'<p class="catalog-source">'+safe(t.noOfferItems)+'</p>';
document.querySelector("#item-offer-section").hidden=!offer?.bundle;
const setName=setOf(item),related=catalogItems.filter(x=>x.id!==item.id&&setName&&setOf(x)===setName).slice(0,30);
document.querySelector("#item-related").innerHTML=related.map(x=>'<a class="related-item" href="item.html?id='+encodeURIComponent(x.id)+'">'+(imageOf(x)?'<img src="'+safe(imageOf(x))+'" alt="" loading="lazy">':'<span class="related-placeholder">✦</span>')+'<span>'+safe(x.name)+'</span></a>').join("");
document.querySelector("#item-related-section").hidden=!related.length;
const note=document.createElement("p");note.className="catalog-source";note.textContent=t.disclaimer;document.querySelector("#item-details").appendChild(note);
content.hidden=false;status.hidden=true;errorBox.hidden=true;
}
async function load(){
const id=new URLSearchParams(location.search).get("id");
if(!id){status.hidden=true;errorBox.hidden=false;errorBox.textContent=words[lang].notFound;return;}
status.innerHTML='<span class="catalog-spinner"></span><span>'+safe(words[lang].loading)+'</span>';
try{
const results=await Promise.allSettled([
fetch("../../data/fortnite-cosmetics.json",{cache:"no-store"}),
fetch("https://fortnite-api.com/v2/shop?language="+lang,{cache:"no-store"}),
fetch("../../data/fortnite-price-history.json",{cache:"force-cache"})
]);
if(results[0].status!=="fulfilled")throw Error("catalogue snapshot unavailable");
const a=results[0].value;
if(!a.ok)throw Error("cosmetics snapshot "+a.status);
const catalog=await a.json();
let shopData=null,historyData=null;
if(results[1].status==="fulfilled"&&results[1].value.ok){try{shopData=await results[1].value.json();}catch(e){}}
if(results[2].status==="fulfilled"&&results[2].value.ok){try{historyData=await results[2].value.json();}catch(e){}}
priceHistory=historyData?.items||{};
if(catalog.status!==200||!Array.isArray(catalog.data))throw Error("invalid response");
catalogItems=catalog.data.filter(x=>x?.id&&!blocked.has(typeOf(x)));
const item=catalogItems.find(x=>x.id===id);
if(!item){status.hidden=true;errorBox.hidden=false;errorBox.textContent=words[lang].notFound;return;}
let offer=null;
for(const entry of shopData?.data?.entries||[]){
const products=[...(entry.brItems||[]),...(entry.tracks||[]),...(entry.instruments||[]),...(entry.cars||[])].filter(x=>x?.id&&!blocked.has(typeOf(x)));
if(products.some(x=>x.id===id)){offer={price:entry.finalPrice??entry.price??entry.prices?.finalPrice??null,bundle:products.length>1||!!entry.bundle?.name,name:entry.bundle?.name||entry.devName||"",items:products};break;}
}
currentItem=item;currentOffer=offer;renderItem(item,offer);
}catch(e){status.hidden=true;errorBox.hidden=false;errorBox.textContent=words[lang].error;}
}
button.addEventListener("click",()=>{lang=lang==="en"?"ru":"en";try{localStorage.setItem("cosmetic-tracker-language",lang);}catch(e){}load();});
load();
})();