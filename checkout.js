(() => {
 const c=window.FARAA_CONFIG||{},db=window.supabase?.createClient(c.SUPABASE_URL,c.SUPABASE_ANON_KEY);
 const form=document.getElementById("checkoutForm"),msg=document.getElementById("checkoutMsg"),gameSel=document.getElementById("gameSelect"),pkgSel=document.getElementById("packageSelect"),method=document.getElementById("paymentMethod");
 if(!db){msg.textContent="Supabase is not configured in config.js.";form.hidden=true;return;}
 let games=[],packages=[],settings={};
 const esc=s=>String(s??"").replace(/[&<>"']/g,x=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]));
 async function init(){
  const {data:{session}}=await db.auth.getSession();if(!session){location.href="login.html";return;}
  const [g,p,s]=await Promise.all([db.from("games").select("id,name").eq("active",true).order("sort_order"),db.from("packages").select("id,game_id,name,price_lkr").eq("active",true).order("price_lkr"),db.from("store_settings").select("key,value")]);
  if(g.error||p.error||s.error){msg.textContent=(g.error||p.error||s.error).message;return;}
  games=g.data||[];packages=p.data||[];settings=Object.fromEntries((s.data||[]).map(x=>[x.key,x.value]));
  gameSel.innerHTML=games.map(x=>`<option value="${x.id}">${esc(x.name)}</option>`).join("");
  const selected=sessionStorage.getItem("faraa_selected_game");if(selected){const match=games.find(x=>x.name===selected);if(match)gameSel.value=match.id;}
  renderPackages();renderPayment();
 }
 function renderPackages(){const list=packages.filter(p=>p.game_id===gameSel.value);pkgSel.innerHTML=list.map(p=>`<option value="${p.id}">${esc(p.name)} — LKR ${Number(p.price_lkr).toFixed(2)}</option>`).join("");if(!list.length)pkgSel.innerHTML='<option value="">No packages available — contact support</option>';}
 function renderPayment(){const bank=method.value==="Bank Transfer";document.getElementById("paymentTitle").textContent=bank?"Bank transfer details":"Binance USDT — TRC20";const lines=bank?[settings.bank_name,settings.bank_holder?"Account holder: "+settings.bank_holder:"",settings.bank_account?"Account number: "+settings.bank_account:"",settings.bank_branch?"Branch: "+settings.bank_branch:""]:[settings.trc20_address];document.getElementById("paymentDetails").textContent=lines.filter(Boolean).join("\n")||"Payment details have not been configured yet. Please contact support before paying.";}
 gameSel.onchange=renderPackages;method.onchange=renderPayment;
 form.onsubmit=async e=>{e.preventDefault();msg.textContent="Submitting your order…";const {data:{session}}=await db.auth.getSession();if(!session){location.href="login.html";return;}
  const game=games.find(x=>x.id===gameSel.value),pkg=packages.find(x=>x.id===pkgSel.value),file=document.getElementById("receiptFile").files[0];
  if(!game||!pkg){msg.textContent="Please select an available game package.";return;}
  if(!file||file.size>5*1024*1024){msg.textContent="Choose a receipt file smaller than 5 MB.";return;}
  const allowed=["image/jpeg","image/png","image/webp","application/pdf"];if(!allowed.includes(file.type)){msg.textContent="Unsupported receipt format.";return;}
  const ext=(file.name.split(".").pop()||"file").toLowerCase().replace(/[^a-z0-9]/g,"");const path=session.user.id+"/"+crypto.randomUUID()+"."+ext;
  const up=await db.storage.from("payment-receipts").upload(path,file,{contentType:file.type,upsert:false});if(up.error){msg.textContent=up.error.message;return;}
  const row={user_id:session.user.id,game:game.name,package_name:pkg.name,player_id:document.getElementById("playerId").value.trim(),payment_method:method.value,amount_lkr:Number(pkg.price_lkr),payment_reference:document.getElementById("paymentReference").value.trim()||null,receipt_path:path,status:"Pending"};
  const ins=await db.from("orders").insert(row);if(ins.error){await db.storage.from("payment-receipts").remove([path]);msg.textContent=ins.error.message;return;}
  msg.textContent="Order submitted successfully. You can track it in My Orders.";form.reset();renderPackages();renderPayment();
 };
 init();
})();