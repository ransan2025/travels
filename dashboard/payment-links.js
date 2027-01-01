/* RanSan payment requests • open from Collections, a payment or a reminder. */
(() => {
 "use strict";
 const el=(tag,cls="",text="")=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n};
 const button=(title,fn,cls="")=>{const b=el("button","r23-btn "+cls,title);b.type="button";b.addEventListener("click",fn);return b};
 const money=amount=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",minimumFractionDigits:0}).format(amount/100);
 const when=stamp=>new Date(stamp).toLocaleString("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"})+" IST";
 const mode=()=>String(typeof DASHBOARD_ENV!=="undefined"?DASHBOARD_ENV:sessionStorage.getItem("env")||"").trim().toUpperCase();
 const modal=el("dialog","r23-modal"),head=el("header","r23-head"),copy=el("div"),title=el("h2","","Payment links");
 const close=button("×",()=>modal.close(),"r23-close");close.setAttribute("aria-label","Close payment links");
 const envBadge=el("span","r23-chip"),body=el("div","r23-body"),notice=el("div","r23-note");
 title.id="r23Title";modal.setAttribute("aria-labelledby",title.id);notice.setAttribute("role","status");
 copy.append(el("small","","RANSAN TRAVELS  /  COLLECTIONS"),title);head.append(copy,envBadge,close);
 modal.append(head,notice,body);document.body.append(modal);
 let booking=null,env="",busy=false,sequence=0,refreshNeeded=false;
 modal.addEventListener("keydown",event=>{if(event.key==="Escape")event.stopPropagation()});
 modal.addEventListener("close",()=>{
   sequence++;busy=false;body.replaceChildren();booking=null;
   if(refreshNeeded){
    refreshNeeded=false;
    if(typeof loadDashboardData==="function")Promise.resolve(loadDashboardData()).catch(()=>{});
    if(document.getElementById("collectionsModal")?.classList.contains("active"))window.RanSanCollections?.refresh();
   }
 });
 function say(msg,warn=false){
   notice.textContent=msg;notice.dataset.warn=String(warn);notice.hidden=!msg;
   if(msg)modal.scrollTop=0;
 }
 function open(row){
   if(busy)return;
   env=mode();envBadge.textContent=env;envBadge.dataset.state=env;
   booking=row?{sheet:row._sheet||row.sheet||row.sourceSheet,bookingId:String(row["Booking ID"]||row.bookingId||row.BookingID||"").trim()}:null;
   title.textContent=booking?"Payment request":"Payment links";
   if(!modal.open)modal.showModal();
   run(booking?"list":"recent");
 }
 async function run(op,info={}){
   if(busy)return;
   const seq=++sequence;
   busy=true;body.inert=true;body.setAttribute("aria-busy","true");
   say("");
   if(op==="list"||op==="recent")body.replaceChildren();
   const loader=el("div","r23-loader",({check:"Checking Razorpay…",send:"Submitting WhatsApp request…",generate:"Checking the outstanding balance…",cancel:"Cancelling this link…"})[op]||"Reading payment records…");
   loader.setAttribute("role","status");body.prepend(loader);modal.scrollTop=0;
   const controller=new AbortController(),deadline=setTimeout(()=>controller.abort(),55000);
   try{
    const token=sessionStorage.getItem("rsWebsiteToken");
    if(!token||env!==mode()||sessionStorage.getItem("env")?.toUpperCase()!==env)throw Error("Sign in as an administrator for "+env+" to manage payment links.");
    const res=await fetch(getRanSanApiUrl(),{method:"POST",signal:controller.signal,cache:"no-store",headers:{"Content-Type":"text/plain;charset=utf-8"},
      body:JSON.stringify({action:"rsPaymentAdmin",op,env,websiteToken:token,...booking,...info})});
    const data=await res.json();
    if(seq!==sequence)return;
    if(!res.ok||!data.success||data.env!==env||env!==mode())throw Error(data.message||"Refresh this window to verify the result.");
    body.replaceChildren();say(data.message||"");
    if(op==="recent")recent(data.links);
    else{
     refreshNeeded=refreshNeeded||op==="check"||data.history.some(r=>r.status==="PAID");
     draw(data);
    }
   }catch(err){
    if(seq!==sequence)return;
    body.replaceChildren(button("Refresh status",()=>run(booking?"list":"recent")));
    say((err instanceof SyntaxError||err instanceof TypeError?"Connection interrupted.":err.message)+" Check status before repeating an action.",true);
   }finally{
    clearTimeout(deadline);
    if(seq===sequence){loader.remove();busy=false;body.inert=false;body.setAttribute("aria-busy","false");}
   }
 }
 const chip=v=>{const n=el("span","r23-chip",v);n.dataset.state=v;return n};
 function recent(rows){
   const search=el("input","r23-input");search.type="search";search.placeholder="Search by booking ID, service or status";search.setAttribute("aria-label",search.placeholder);
   const results=el("div","r23-history");
   function filter(){
    results.replaceChildren();
    const matching=rows.filter(r=>[r.bookingId,r.sheet,r.status].join(" ").toLowerCase().includes(search.value.trim().toLowerCase()));
    for(const row of matching){
     const b=button("",()=>open(row),"r23-entry"),info=el("span");
     info.append(el("strong","",row.bookingId),el("small","",row.sheet+" · "+when(row.created)));
     b.append(info,chip(row.status),el("strong","",money(row.amount)+"  ›"));results.append(b);
    }
    if(!matching.length)results.append(el("p","","No matching links. Use the 🔗 button on a booking in Collections to generate one."));
   }
   body.append(search,results);search.addEventListener("input",filter);filter();
 }
 function draw(data){
   const current=data.current,nav=el("div","r23-actions"),heading=el("div","r23-identity");
   heading.append(el("strong","",data.name),el("span","",data.bookingId+" · "+booking.sheet));
   nav.append(button("All links",()=>open()),button("Refresh",()=>run("list")));
   const summary=el("div","r23-summary");
   for(const [key,label] of [["total","Booking total"],["paid","Amount paid"],["balance","Outstanding"]]){
    const item=el("div");item.append(el("small","",label),el("strong","",Number.isSafeInteger(data[key])?money(data[key]):"Check sheet"));summary.append(item);
   }
   body.append(nav,heading,summary);
   if(!data.consistent)body.append(el("p","r23-prompt","Check the total, paid amount and outstanding balance in the booking sheet before collecting payment."));
   if(current){
    const details=el("section","r23-card"),field=el("input","r23-input"),actions=el("div","r23-actions");
    field.readOnly=true;field.value=current.url;field.setAttribute("aria-label","Individual payment URL");
    const cancel=button("Cancel Link",()=>{
     const box=el("div","r23-prompt");
     box.append(el("strong","","Disable this payment link?"),el("p","","New checkouts will be blocked. An already opened Razorpay checkout may still complete. This does not issue a refund."),
       button("Keep link",()=>{box.remove();cancel.disabled=false}),button("Disable link",()=>run("cancel",{id:current.id,confirmed:true}),"danger"));
     cancel.disabled=true;actions.after(box);box.scrollIntoView({block:"nearest"});
    },"danger");
    const copyLink=button("Copy Link",async()=>{
      try{await navigator.clipboard.writeText(current.url);say("Private payment link copied.");}
      catch(_){field.focus();field.select();say("The link is selected. Use Copy on your device.");}
    });
    if(!current.processing)actions.append(copyLink);
    actions.append(button("Check Payment",()=>run("check",{id:current.id}),"accent"),cancel);
    details.append(el("h3","","Private link · 24 hours"),el("p","","Expires "+when(current.expires)+". Share only with the intended customer."),field,actions);
    const preview=el("details","r23-preview");preview.open=true;
    preview.append(el("summary","","WhatsApp preview"),el("pre","",current.text));
    details.append(preview);
    if(!current.to)details.append(el("p","","Configure WhatsApp in Setup to send from this screen."));
    else if(!current.whatsapp||current.whatsapp==="rejected"){
      const consent=el("label","r23-confirm"),check=el("input");check.type="checkbox";
      consent.append(check,el("span","",env==="TEST"?"I confirm one TEST message to the Setup testing number "+current.to+".":"The customer agreed to this request. Send to the booking number "+current.to+"."));
      const send=button("Send via WhatsApp",()=>{if(check.checked)run("send",{id:current.id,confirmed:true,consent:true,preview:current.preview})},"green");
      send.disabled=true;check.addEventListener("change",()=>send.disabled=!check.checked);
      details.append(consent,send);
    }else details.append(el("p","","WhatsApp · "+current.whatsapp+". Check provider history for delivery. Duplicate sends are blocked."));
    if(current.processing){
      field.remove();preview.remove();
      details.replaceChildren(el("h3","","Checking a previous payment"),el("p","","Check Payment before requesting money again. A payment has started or needs review."),actions);
    }
    body.append(details);
   }else if(data.available){
    body.append(el("p","","Generate one private link for the current balance. Creating a link does not send a message."),button("Generate Payment Link",()=>run("generate"),"accent"));
   }else if(data.consistent)body.append(el("p","","No new link available. Check the balance, contact details and any payment awaiting review."));
   const history=el("section","r23-history");history.append(el("h3","","Payment History"));
   for(const r of data.history){
    const card=el("article","r23-card"),row=el("div","r23-actions");
    row.append(chip(r.status),el("strong","",money(r.amount)));
    if(r.status!=="ACTIVE"&&r.order)row.append(button("Check Payment",()=>run("check",{id:r.id})));
    card.append(row,el("small","","Created "+when(r.created)+" · Until "+when(r.expires)));
    if(r.order)card.append(el("p","","Razorpay · "+r.gateway+(r.checked?" · Checked "+when(r.checked):"")),
     el("small","",[r.order,r.payment,r.transaction].filter(Boolean).join("  /  ")));
    if(r.review)card.append(el("p","r23-prompt",r.review));
    const log=el("details");log.append(el("summary","","Request activity"));
    for(const e of r.events.slice().reverse())log.append(el("p","",when(e.at)+" · "+e.what+" · "+e.by));
    card.append(log);history.append(card);
   }
   if(data.transactions.length)history.append(el("h3","","Recorded transactions"));
   for(const t of data.transactions){
    const item=el("div","r23-card");item.append(el("strong","",money(t.amount)+" · "+t.mode),el("small","",[t.id,t.date,t.ref].filter(Boolean).join("  /  ")));history.append(item);
   }
   if(!data.history.length&&!data.transactions.length)history.append(el("p","","No payment activity yet."));
   body.append(history);
 }
 function bind(id,row){const b=document.getElementById(id);if(b)b.onclick=()=>open(row);}
 document.getElementById("r23All")?.addEventListener("click",()=>open());
 window.RanSanPayLinks={open,bind};
})();
