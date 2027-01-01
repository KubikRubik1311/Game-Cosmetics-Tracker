(() => {
  const grid=document.querySelector("#ow-grid");
  if(!grid)return;
  const search=document.querySelector("#ow-search");
  const hero=document.querySelector("#ow-hero");
  const rarity=document.querySelector("#ow-rarity");
  const status=document.querySelector("#ow-status");
  const count=document.querySelector("#ow-count");
  const more=document.querySelector("#ow-more");
  let items=[],updatedAt="";
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function render(){
    const q=search.value.trim().toLocaleLowerCase(),h=hero.value,r=rarity.value;
    const shown=items.filter(x=>(!h||x.hero===h)&&(!r||String(x.rarity||"").toLowerCase()===r)&&(!q||String(x.name||"").toLowerCase().includes(q)||String(x.hero||"").toLowerCase().includes(q)));
    const date=updatedAt?new Date(updatedAt).toLocaleDateString():"";
    count.textContent=shown.length+" / "+items.length+" skins"+(date?" · updated "+date:"");
    grid.innerHTML=shown.map(x=>{
      let src=x.imageUrl||"";
      if(src.startsWith("/"))src="https://overhub.gg"+src;
      const image=src?'<img loading="lazy" src="'+esc(src)+'" alt="" onerror="this.parentElement.classList.add(\'no-image\');this.remove()">':"";
      const price=x.shopStatus&&x.shopStatus.price?'<span class="ow-price">'+esc(x.shopStatus.price)+' credits</span>':"";
      const enabled=x.shopStatus&&x.shopStatus.enabled===true?'<span class="ow-available">Available</span>':"";
      return '<article class="ow-card"><div class="ow-art">'+image+(image?"":'<span>OW</span>')+'</div><div class="ow-card-info"><h3>'+esc(x.name||"Unnamed skin")+'</h3><p>'+esc(x.hero||"Hero")+' · '+esc(x.rarity||"")+'</p><div class="ow-card-meta">'+price+enabled+'</div></div></article>';
    }).join("");
    if(!shown.length)grid.innerHTML='<p class="ow-empty">No skins match these filters.</p>';
    more.hidden=true;
  }
  function fillFilters(){
    const heroes=[...new Set(items.map(x=>x.hero).filter(Boolean))].sort();
    const rarities=[...new Set(items.map(x=>String(x.rarity||"").toLowerCase()).filter(Boolean))].sort();
    const oldHero=hero.value,oldRarity=rarity.value;
    hero.innerHTML='<option value="">All heroes</option>'+heroes.map(x=>'<option value="'+esc(x)+'">'+esc(x)+'</option>').join("");
    rarity.innerHTML='<option value="">All rarities</option>'+rarities.map(x=>'<option value="'+esc(x)+'">'+esc(x.charAt(0).toUpperCase()+x.slice(1))+'</option>').join("");
    hero.value=oldHero;rarity.value=oldRarity;
  }
  async function load(){
    status.hidden=false;status.textContent="Loading hero skins…";
    try{
      const response=await fetch("../../data/overwatch-hero-skins.json",{cache:"no-store"});
      if(!response.ok)throw new Error("HTTP "+response.status);
      const data=await response.json();
      if(!Array.isArray(data.items)||!data.items.length)throw new Error("The snapshot is empty");
      items=data.items;updatedAt=data.updatedAt||"";
      fillFilters();render();status.hidden=true;
    }catch(error){
      status.hidden=false;status.textContent="The hero-skin snapshot is not available yet. Try again shortly.";
      let retry=document.querySelector("#ow-retry");
      if(!retry){retry=document.createElement("button");retry.id="ow-retry";retry.className="button button-quiet";retry.type="button";retry.textContent="Retry";retry.addEventListener("click",load);status.append(" ",retry);}
    }
  }
  search.addEventListener("input",render);hero.addEventListener("change",render);rarity.addEventListener("change",render);
  load();
})();