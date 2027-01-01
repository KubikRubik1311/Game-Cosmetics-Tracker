(() => {
  const root = document.querySelector(".minecraft-catalog");
  if (!root) return;
  const grid = document.querySelector("#minecraft-grid");
  const status = document.querySelector("#minecraft-status");
  const search = document.querySelector("#minecraft-search");
  const count = document.querySelector("#minecraft-count");
  const more = document.querySelector("#minecraft-more");
  const tabs = [...document.querySelectorAll(".minecraft-tab")];
  const api = "https://mosaicary.com/api/";
  const words = {
    en: {
      loading:"Loading catalogue…", failed:"Could not load this category. Try again.", retry:"Retry",
      search:"Search by name…", skins:"Skins", capes:"Capes", wearables:"Wearable 3D models",
      more:"Load more", loadingMore:"Loading…", none:"No items found.", items:"items",
      download:"Download PNG", downloadModel:"Download model", downloading:"Preparing…",
      downloadError:"Download failed. Please try again.", author:"By", licence:"Licence",
      intro:"Choose a category. More entries load as you browse.", end:"You've reached the end of this category."
    },
    ru: {
      loading:"Загружаем каталог…", failed:"Не удалось загрузить эту категорию. Попробуй ещё раз.", retry:"Повторить",
      search:"Поиск по названию…", skins:"Скины", capes:"Плащи", wearables:"Носимые 3D-модели",
      more:"Загрузить ещё", loadingMore:"Загрузка…", none:"Ничего не найдено.", items:"предметов",
      download:"Скачать PNG", downloadModel:"Скачать модель", downloading:"Подготовка…",
      downloadError:"Не удалось скачать файл. Попробуй ещё раз.", author:"Автор", licence:"Лицензия",
      intro:"Выбери категорию. Остальные предметы подгружаются по мере просмотра.", end:"Это все предметы в этой категории."
    }
  };
  let language = document.documentElement.lang === "ru" ? "ru" : "en";
  let kind = "skins";
  let nextUrl = null;
  let total = 0;
  let loaded = 0;
  let busy = false;
  let requestNo = 0;
  let debounce = null;
  const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const t = () => words[language];
  function endpoint(query) {
    const params = new URLSearchParams({per:"36"});
    if (kind === "skins") { params.set("sort","popular"); if(query) params.set("q",query); return api+"skins?"+params; }
    if (kind === "capes") { params.set("grouped","1"); if(query) params.set("q",query); return api+"capes?"+params; }
    params.set("category","wearables"); params.set("sort","popular"); if(query) params.set("q",query);
    return api+"bbmodels?"+params;
  }
  function itemList(payload) {
    if (kind === "skins") return payload.skins || [];
    if (kind === "capes") return payload.capes || [];
    return payload.models || [];
  }
  function imageFor(item) {
    if (kind === "skins") return item.picture || item.render || "";
    if (kind === "capes") return item.picture || "";
    return item.preview || "";
  }
  function fileFor(item) {
    if (kind === "skins") return item.png || api+"skins/"+encodeURIComponent(item.id)+".png";
    if (kind === "capes") return item.png || api+"capes/"+encodeURIComponent(item.id)+".png";
    return item.file || api+"models/"+encodeURIComponent(item.id)+"/file";
  }
  function renderItems(items, append) {
    if (!append) grid.innerHTML = "";
    const html = items.map(item => {
      const img = imageFor(item);
      const author = item.by || item.author?.name || (kind==="capes" && item.source==="mojang" ? "Mojang" : "");
      const license = item.license ? " · "+t().licence+": "+item.license : "";
      const meta = [author ? t().author+": "+author : "", item.category || item.format || "", license].filter(Boolean).join(" · ");
      const isModel = kind === "wearables";
      const btnText = isModel ? t().downloadModel : t().download;
      const preview = img ? '<img loading="lazy" src="'+esc(img)+'" alt="" '+(kind==="capes"?'class="minecraft-cape-preview"':'')+' onerror="this.parentElement.classList.add(\'no-image\');this.remove()">' : '<span>MC</span>';
      const page = item.page ? '<a class="minecraft-item-source" href="'+esc(item.page)+'" target="_blank" rel="noopener noreferrer">Source ↗</a>' : "";
      return '<article class="simple-item-card"><div class="simple-item-art '+(kind==="capes"?'cape-art':'')+'">'+preview+'</div><div class="simple-item-info"><h3>'+esc(item.name)+'</h3><p>'+esc(meta)+'</p><div class="minecraft-card-actions"><button type="button" class="simple-download-button" data-file="'+esc(fileFor(item))+'" data-name="'+esc(item.name)+'" data-ext="'+(isModel?'model':'png')+'">'+esc(btnText)+'</button>'+page+'</div></div></article>';
    }).join("");
    grid.insertAdjacentHTML("beforeend",html);
    if (!loaded && !items.length) grid.innerHTML = '<p class="simple-empty">'+esc(t().none)+'</p>';
  }
  function updateCount() {
    count.textContent = total.toLocaleString(language==="ru"?"ru-RU":"en-US")+" "+t().items;
  }
  function setStatus(message, show=true) { status.textContent=message; status.hidden=!show; }
  async function load(reset=false) {
    if (reset) {
      requestNo++;
      busy=false;
      nextUrl = null; total=0; loaded=0; grid.innerHTML="";
      more.hidden=true;
    } else if (busy) return;
    const token = requestNo;
    const url = reset || !nextUrl ? endpoint(search.value.trim()) : nextUrl;
    busy=true; more.disabled=true; more.textContent=t().loadingMore;
    if (!loaded) setStatus(t().loading);
    try {
      const response=await fetch(url,{headers:{Accept:"application/json"}});
      if(!response.ok) throw new Error("HTTP "+response.status);
      const payload=await response.json();
      if(token!==requestNo) return;
      const items=itemList(payload);
      if(!Array.isArray(items)) throw new Error("Unexpected API response");
      total=Number(payload.total)||items.length;
      nextUrl=payload.next||null;
      renderItems(items,loaded>0);
      loaded+=items.length;
      updateCount();
      if(!loaded) setStatus(t().none);
      else setStatus("",false);
      more.hidden=!nextUrl;
      if(!nextUrl && loaded) more.textContent=t().end;
    } catch(error) {
      if(token!==requestNo) return;
      setStatus(t().failed+" ");
      const retry=document.createElement("button");
      retry.type="button"; retry.className="catalog-retry"; retry.textContent=t().retry;
      retry.addEventListener("click",()=>load(loaded===0));
      status.appendChild(retry);
      more.hidden=true;
    } finally {
      if(token===requestNo){busy=false;more.disabled=false;if(nextUrl)more.textContent=t().more;}
    }
  }
  function switchKind(next) {
    if(kind===next) return;
    kind=next;
    tabs.forEach(tab=>{const active=tab.dataset.kind===kind;tab.classList.toggle("is-active",active);tab.setAttribute("aria-selected",String(active));});
    load(true);
  }
  async function download(button) {
    const original=button.textContent;
    button.disabled=true;button.textContent=t().downloading;
    try {
      const response=await fetch(button.dataset.file);
      if(!response.ok) throw new Error("HTTP "+response.status);
      const blob=await response.blob();
      const url=URL.createObjectURL(blob);
      const link=document.createElement("a");
      const safe=(button.dataset.name||"minecraft-item").replace(/[^a-z0-9_-]+/gi,"-").replace(/^-+|-+$/g,"").slice(0,60)||"minecraft-item";
      link.href=url;link.download=safe+(button.dataset.ext==="model"?".bbmodel":".png");
      document.body.appendChild(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(url),2000);
    } catch(error) {
      button.textContent=t().downloadError;
      setTimeout(()=>{button.textContent=original;button.disabled=false;},2500);
      return;
    }
    button.textContent=original;button.disabled=false;
  }
  tabs.forEach(tab=>tab.addEventListener("click",()=>switchKind(tab.dataset.kind)));
  more.addEventListener("click",()=>load(false));
  grid.addEventListener("click",event=>{const button=event.target.closest("[data-file]");if(button)download(button);});
  search.addEventListener("input",()=>{
    clearTimeout(debounce);
    requestNo++;
    busy=false;
    debounce=setTimeout(()=>load(true),300);
  });
  function updateLanguage(next) {
    language=next;
    search.placeholder=t().search;
    document.querySelector("#minecraft-catalog-intro").textContent=t().intro;
    tabs.forEach(tab=>{tab.textContent=t()[tab.dataset.kind];});
    more.textContent=t().more;
    grid.querySelectorAll("[data-file]").forEach(button=>button.textContent=button.dataset.ext==="model"?t().downloadModel:t().download);
    updateCount();
  }
  window.addEventListener("tracker-language-change",event=>updateLanguage(event.detail.language));
  updateLanguage(language);
  load(true);
})();
