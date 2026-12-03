(() => {
 const c=window.FARAA_CONFIG||{}, client=window.supabase;
 const ready=c.SUPABASE_URL?.startsWith("https://") && c.SUPABASE_ANON_KEY && !c.SUPABASE_URL.includes("YOUR-PROJECT");
 const db=ready&&client?client.createClient(c.SUPABASE_URL,c.SUPABASE_ANON_KEY):null;
 const grid=document.getElementById("gameGrid"), search=document.getElementById("gameSearch");
 document.getElementById("year").textContent=new Date().getFullYear();
 const support=document.getElementById("supportLink"); if(c.WHATSAPP)support.href="https://wa.me/"+c.WHATSAPP;
 let games=[];
 function card(g){const el=document.createElement("a");el.className="game-card";el.href="checkout.html";el.innerHTML=`<span class="game-icon">${escapeHtml(g.icon||"🎮")}</span><strong>${escapeHtml(g.name)}</strong><small>VIEW PACKAGES →</small>`;el.addEventListener("click",()=>sessionStorage.setItem("faraa_selected_game",g.name));return el;}
 function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));}
 function render(){grid.innerHTML="";const q=(search.value||"").toLowerCase();const filtered=games.filter(g=>g.name.toLowerCase().includes(q));if(!filtered.length){grid.innerHTML='<p class="muted">No games found. Please contact support.</p>';return;}filtered.forEach(g=>grid.appendChild(card(g)));}
 async function init(){if(!db){grid.innerHTML='<p class="muted">Store setup is not complete. Please configure config.js.</p>';return;}
  const {data,error}=await db.from("games").select("id,name,icon").eq("active",true).order("sort_order").order("name");
  if(error){grid.innerHTML='<p class="muted">Could not load games. Please try again later.</p>';return;}games=data||[];render();}
 search.addEventListener("input",render);init();
})();