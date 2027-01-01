/* RanSan V21: homepage orchestration. Reuses existing booking, quote and catalogue APIs. */
(function(){
"use strict";
const $=id=>document.getElementById(id),S=window.RanSanStudio;
const text=(tag,value,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;n.textContent=value;return n};
const scroll=node=>node?.scrollIntoView({behavior:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches?"auto":"smooth",block:"start"});
let defaultGallery=null;
let config=null,lastActivity="",lastReview="",lastGallery="",estimate=null,holidayDate="",calculatedKey="";
function openPanel(n){const panel=$("rsPanel"+n);if(!panel)return null;if(!panel.classList.contains("open"))document.querySelector('[aria-controls="rsPanel'+n+'"]')?.click();return panel}
function ticket(mode){const p=openPanel(1);p?.querySelector(".rs-tab-v3[onclick*=\"'"+mode+"'\"]")?.click();scroll(p)}
function quote(service,message){if(typeof openPremiumQuote!=="function")return;openPremiumQuote();const s=$("pqService"),m=$("pqMessage");if(s&&Array.from(s.options).some(o=>o.value===service))s.value=service;if(m)m.value=message}
function holiday(type){openPanel(2);if(type){const b=$("rsPanel2")?.querySelector('[data-rs-filter="'+type+'"]');b?.click()}scroll($("rsPanel2"))}
function rental(type){openPanel(3);if(type&&$("rs11RentalTrip"))$("rs11RentalTrip").value=type;scroll($("rsPanel3"))}
function phone(){return config?.contact?.phone||window.RanSanStudioContact?.phone||"918148610567"}
function field(id){return String($(id)?.value||"").trim()}
function safeLink(url){try{const u=new URL(url);return u.protocol==="https:"&&!u.username&&!u.password?u.href:""}catch(_){return ""}}
function closeNav(except=null){document.querySelectorAll(".rs11-nav-drop[open]").forEach(d=>{if(d!==except)d.open=false})}
function galleryFilter(category="all"){
 const root=$("gallery"),grid=$("rs11Gallery");if(!root||!grid)return;
 root.querySelectorAll(".rs-gallery-filters [data-filter]").forEach(f=>{const active=f.dataset.filter===category;f.classList.toggle("active",active);f.setAttribute("aria-pressed",String(active))});
 let visible=0;grid.querySelectorAll(".gallery-card").forEach(c=>{const show=category==="all"||c.classList.contains(category);c.hidden=!show;if(show)visible++});
 const empty=$("rs12GalleryEmpty");if(empty)empty.hidden=visible>0;
}
function galleryCard(item,index){
 const kind={fleet:["fleet","RanSan fleet"],customer:["customer","Customer experience"],office:["office","RanSan office / team"],inspiration:["destination","Destination inspiration"]}[item.kind]||["destination","Destination inspiration"];
 const card=text("article","","gallery-card photo "+kind[0]+(index===0?" large rs-gallery-featured":index===4?" wide":""));
 card.dataset.galleryTitle=item.title;card.dataset.galleryType=kind[1];
 const overlay=text("div","","gallery-overlay"),top=text("div","","rs-gallery-card-top"),btn=text("button","","rs-gallery-view-btn");
 btn.type="button";btn.setAttribute("aria-label","View "+item.title+" image");const icon=text("i","","fa-solid fa-expand");icon.setAttribute("aria-hidden","true");btn.append(icon);
 top.append(text("span",item.kind==="inspiration"?"Inspiration":"RanSan photo","gallery-badge"),btn);
 const copy=text("div","","rs-gallery-overlay-copy");copy.append(text("span",kind[1].toUpperCase(),"rs-gallery-card-kicker"),text("h3",item.title),text("p",item.alt));
 overlay.append(top,copy);card.append(photo(item.url,item.alt),overlay);return card;
}
function photo(src,alt){const img=document.createElement("img");img.alt=alt;img.loading="lazy";img.src=S.image(src);img.addEventListener("error",()=>{if(!img.dataset.fallback){img.dataset.fallback="1";img.src=S.image(S.logo)}},{once:true});return img}
function reviewLink(label,url){
 const href=safeLink(url);
 if(!href)return null;
 const a=text("a",label,"rst-btn rst-secondary");
 a.href=href;a.target="_blank";a.rel="noopener noreferrer";return a;
}
function initials(name){
 const words=String(name).trim().split(/\s+/);
 return [words[0],words.length>1?words[words.length-1]:""].map(w=>Array.from(w)[0]||"").join("").toUpperCase();
}
function googleReviewLink(link){
 const href=safeLink(link);if(!href)return false;
 const h=new URL(href).hostname;
 return /(^|\.)(google\.com|google\.co\.in|g\.page|maps\.app\.goo\.gl|maps\.google\.com|share\.google)$/.test(h)||
  (h==="goo.gl"&&new URL(href).pathname.startsWith("/maps/"));
}
function reviewMonth(date){
 const value=String(date||"").trim();
 const m=value.match(/^(\d{4})-(0[1-9]|1[0-2])(?:-\d{2}(?:T.*)?)?$/);
 return m?new Date(+m[1],+m[2]-1,1).toLocaleDateString("en-IN",{month:"long",year:"numeric"}):value;
}
function reviewBadge(rev,rows,cfg){
 const rating=$("rs13GoogleRating"),trust=$("rs13ReviewTrust"),count=Number(cfg.stats?.travelers);
 const hasCount=Number.isFinite(count)&&count>0,verified=cfg.stats?.verified===true;
 const travelers=hasCount?count.toLocaleString("en-IN")+"+ Happy Travelers":"";
 if(trust){
  trust.hidden=!hasCount;
  trust.textContent=hasCount?(verified?"🏆 Trusted by ":"🏆 Business-reported · ")+travelers:"";
 }
 if(!rating)return;
 const total=Number(rev.ratingCount),score=Number(rev.rating);
 const google=rev.ratingVerified===true&&score>0&&score<=5&&Number.isInteger(total)&&total>0&&googleReviewLink(rev.googleProfile);
 rating.hidden=!google&&!rows.length;rating.replaceChildren();
 if(rating.hidden)return;
 const average=google?score:rows.reduce((sum,r)=>sum+Number(r.rating),0)/rows.length;
 const n=google?total:rows.length;
 const label=n.toLocaleString("en-IN")+(google?" Google":" published")+" review"+(n===1?"":"s");
 const stars=text("span","★★★★★","rs13-rating-stars");
 stars.setAttribute("aria-hidden","true");stars.style?.setProperty?.("--rs14-stars",(average*20)+"%");
 const value=text("strong",average.toFixed(1));value.setAttribute("aria-label",average.toFixed(1)+" out of 5");
 // A Google link is distinct from a calculated average of Studio reviews.
 const profile=googleReviewLink(rev.googleProfile)?rev.googleProfile:"";
 const link=reviewLink("",profile||"https://www.google.com/maps/search/?api=1&query=RanSan+Travels+Porur+Chennai");
 const g=document.createElement("img");
 link.className="rs15-google-mark";
 link.title=google?"Open "+label:profile?"View RanSan on Google":"Find RanSan Travels on Google Maps";
 link.setAttribute("aria-label",link.title);
 g.src=S.localPath?S.localPath("asset/travel/google-icon.svg"):S.image("asset/travel/google-icon.svg");
 g.alt="Google";link.append(g);
 rating.dataset.origin=google?"google":"ransan";
 rating.append(link);
 rating.title=google?label:"Average of "+label+" on RanSan";
 rating.append(value,stars,text("small",google&&verified&&hasCount?travelers:label));
}
function storyCard(x){
 const card=text("article","","rs11-review-card"),person=text("div","","rs11-review-person");
 const avatar=text("span",initials(x.name),"rs11-review-avatar");avatar.setAttribute("aria-hidden","true");
 if(x.photo&&x.photoConsent===true){
  const img=document.createElement("img");img.alt="";img.loading="lazy";
  img.addEventListener("error",()=>img.replaceWith(avatar),{once:true});img.src=S.image(x.photo);person.append(img);
 }else person.append(avatar);
 const who=text("div","","rs15-author"),meta=[x.location,reviewMonth(x.date)].filter(Boolean).join(" · ");
 who.append(text("strong",x.name),text("small","✓ Verified review","rs15-verified"));
 if(meta)who.append(text("small",(x.location?"📍 ":"")+meta,"rs15-place"));
 if(x.sourceType==="direct")who.append(text("small","Direct feedback","rs15-source"));
 else{
  const google=googleReviewLink(x.sourceUrl),link=reviewLink("",x.sourceUrl);
  link.className="rs15-source";
  if(google){
   const img=document.createElement("img");img.src=S.image("asset/travel/google-icon.svg");img.alt="";link.append(img);
  }
  link.append(text("span",google?"Google Review":"Original review ↗"));who.append(link);
 }
 person.append(who);
 const score=Number(x.rating),stars=text("div","★".repeat(Math.round(score))+"☆".repeat(5-Math.round(score)),"rs11-stars");
 stars.setAttribute("role","img");stars.setAttribute("aria-label",score+" out of 5");stars.title=score+"/5";
 const heading=text("div","","rs18-story-heading");
 const mark=text("span","","rs18-quote-mark");
 mark.setAttribute("aria-hidden","true");
 const value=text("span",score.toFixed(1),"rs18-score");
 stars.append(value);
 heading.append(mark,stars);
 const message=String(x.text),body=text("blockquote",message,"rs15-words");
 body.setAttribute("dir","auto");
 card.append(heading,body);
 if(Array.from(message).length>250){
  const excerpt=Array.from(message).slice(0,245).join("").trimEnd()+"…";
  body.textContent=excerpt;
  const toggle=text("button","Read more","rs15-read");toggle.type="button";toggle.setAttribute("aria-expanded","false");
  toggle.addEventListener("click",()=>{
   const open=toggle.getAttribute("aria-expanded")!=="true";
   toggle.setAttribute("aria-expanded",String(open));body.textContent=open?message:excerpt;
   toggle.textContent=open?"Show less":"Read more";
  });
  card.append(toggle);
 }
 card.append(person);return card;
}
// One scrollable row. Keep a fractional position so browser rounding never
// discards small moves on high-refresh-rate displays.
let refreshStories;
function bindStories(){
 if(refreshStories)return;
 const cards=$("rs11ReviewCards"),bar=$("rs15StoryBar"),controls=$("rs15StoryControls");
 const pause=$("rs15Pause"),hint=$("rs15StoryHint"),wrap=$("rs15StoryWindow");
 if(!bar||!cards||!controls||!pause||!hint||!wrap)return;
 const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)");
 // Only a reader action pauses playback. Reduced motion uses infrequent
 // instant page changes instead of a continuously moving row.
 let paused=false,visible=true,frame=0,timer=0,previous=0,position=0,direction=1,limit=0;
 const canPlay=()=>limit>=2&&visible&&!paused&&!document.hidden;
 function edges(){
  wrap.classList.toggle("rs15-left",cards.scrollLeft>3);
  wrap.classList.toggle("rs15-right",cards.scrollLeft<limit-3);
 }
 function animate(now){
  frame=0;
  if(!canPlay())return;
  const delta=previous?Math.min(64,now-previous):32;
  previous=now;
  position+=direction*delta*.034;
  if(position>=limit){position=limit;direction=-1}
  if(position<=0){position=0;direction=1}
  cards.scrollLeft=position;
  frame=requestAnimationFrame(animate);
 }
 function restart(){
  if(frame)cancelAnimationFrame(frame);
  if(timer)clearTimeout(timer);
  frame=0;timer=0;previous=0;position=cards.scrollLeft;
  if(!canPlay())return;
  if(position>=limit-1)direction=-1;
  if(position<=1)direction=1;
  if(reduced?.matches){
   timer=setTimeout(()=>{
    timer=0;
    if(!canPlay())return;
    stepCard(1);restart();
   },6500);
  }else frame=requestAnimationFrame(animate);
 }
 function measure(){
  limit=cards.children.length>1&&cards.clientWidth>0?Math.max(0,cards.scrollWidth-cards.clientWidth):0;
  controls.hidden=limit<2;cards.tabIndex=controls.hidden?-1:0;
  pause.textContent=paused?"▶ Play":"Ⅱ Pause";
  pause.setAttribute("aria-label",paused?"Play automatic scrolling":"Pause automatic scrolling");
  hint.textContent=controls.hidden?"Feedback shared by our travelers.":paused?"Use the arrows, swipe or press Play.":"Use Pause anytime you want more time to read.";
  edges();restart();
 }
 function stop(){if(!paused){paused=true;measure()}}
 function stepCard(by){
  if(!limit||cards.children.length<2)return;
  const step=cards.children[1].offsetLeft-cards.children[0].offsetLeft;
  const x=cards.scrollLeft;
  const dest=by>0?(x>=limit-2?0:Math.min(limit,x+step)):(x<=2?limit:Math.max(0,x-step));
  cards.scrollTo({left:dest,behavior:reduced?.matches?"instant":"smooth"});
 }
 pause.addEventListener("click",()=>{
  paused=!paused;
  if(!paused){
   // Stop any arrow animation, then resume immediately even if the pointer
   // stays over the reviews. No hover flag or delayed timer can override Play.
   cards.scrollTo({left:cards.scrollLeft,behavior:"instant"});
   visible=true;
  }
  measure();
 });
 $("rs15Prev").addEventListener("click",()=>{stop();stepCard(-1)});
 $("rs15Next").addEventListener("click",()=>{stop();stepCard(1)});
 cards.addEventListener("scroll",edges,{passive:true});
 cards.addEventListener("focusin",stop);
 cards.addEventListener("keydown",stop);
 // Scrolling the page past the reviews should never count as a manual swipe.
 let touch=null;
 cards.addEventListener("pointerdown",ev=>{
  if(ev.pointerType==="touch"||ev.pointerType==="pen")touch=[ev.clientX,ev.clientY];
  else stop();
 },{passive:true});
 cards.addEventListener("pointermove",ev=>{
  if(!touch)return;
  const dx=Math.abs(ev.clientX-touch[0]),dy=Math.abs(ev.clientY-touch[1]);
  if(Math.max(dx,dy)<6)return;
  touch=null;if(dx>dy)stop();
 },{passive:true});
 for(const event of ["pointerup","pointercancel"])cards.addEventListener(event,()=>{touch=null});
 cards.addEventListener("wheel",ev=>{if(Math.abs(ev.deltaX)>Math.abs(ev.deltaY))stop()},{passive:true});
 document.addEventListener("visibilitychange",measure);
 window.addEventListener("pageshow",measure);
 window.addEventListener("load",measure);
 reduced?.addEventListener?.("change",restart);
 // The empty row is display:none until Studio returns. Start observing the
 // visible wrapper only after cards exist, then remeasure on entry or resize.
 let watching=false;
 const observer=typeof IntersectionObserver==="function"?new IntersectionObserver(entries=>{
  visible=entries[entries.length-1].isIntersecting;measure();
 }):null;
 if(typeof ResizeObserver==="function")new ResizeObserver(measure).observe(cards);
 else window.addEventListener("resize",measure);
 refreshStories=()=>{
  bar.hidden=!cards.children.length;cards.scrollLeft=0;direction=1;
  cards.dataset.stories=String(cards.children.length);
  if(observer&&!watching&&cards.children.length>1){watching=true;observer.observe(wrap)}
  measure();
  if(cards.children.length>1&&limit<2)requestAnimationFrame(measure);
 };
 refreshStories();
}
function renderReviews(cfg){
 const rev=cfg.reviews||{},summary=$("rs11ReviewSummary"),cards=$("rs11ReviewCards"),links=$("rs11ReviewLinks");
 const key=JSON.stringify([rev,cfg.stats,phone()]);
 if($("rs14RetryReviews"))$("rs14RetryReviews").hidden=true;
 if(key===lastReview&&cards?.children?.length)return;
 const rows=(Array.isArray(rev.items)?rev.items:[]).filter(x=>x&&x.verified===true&&
   String(x.name||"").trim()&&String(x.text||"").trim()&&Number(x.rating)>=1&&Number(x.rating)<=5&&
   (x.sourceType==="direct"||safeLink(x.sourceUrl)));
 reviewBadge(rev,rows,cfg);
 if(!summary||!cards||!links)return;
 const badges=$("rs15ReviewBadges");
 if(badges){
  badges.hidden=!rows.length;
  $("rs15LocationBadge").hidden=!rows.some(x=>x.location);
  $("rs15MonthBadge").hidden=!rows.some(x=>x.date);
 }
 cards.replaceChildren(...rows.map(storyCard));
 const actions=[reviewLink("View Google Reviews",rev.googleProfile),reviewLink("Write a Review",rev.googleWrite)].filter(Boolean);
 const feedback=reviewLink("Share your travel feedback","https://wa.me/"+phone()+"?text="+encodeURIComponent("Hello RanSan Travels, I would like to share feedback about my journey."));
 if(feedback){feedback.id="rs12ShareReview";actions.push(feedback)}
 links.replaceChildren(...actions);
 summary.hidden=rows.length>0;
 summary.textContent=rows.length?"":actions.length>1?"Read more feedback or share your own experience below.":"Have you traveled with RanSan? Share your experience with our team.";
 if(refreshStories)refreshStories();else bindStories();
 lastReview=key;
}
function updatePublic(r){
 config=r?.config||config;if(!config)return;
 const activity=r?.activity,activityKey=JSON.stringify(activity||null);
 if(lastActivity!==activityKey){lastActivity=activityKey;const p=$("rs11ActualActivity");if(p){p.replaceChildren();if(activity?.verified===true&&Number.isFinite(activity.enquiries)&&Number.isFinite(activity.confirmed)){const grid=text("div","","rs11-activity-grid");for(const [value,label] of [[activity.enquiries,"Enquiries received"],[activity.confirmed,"Confirmed / completed"]]){const item=text("div","","rs11-activity-item");item.append(text("strong",Number(value).toLocaleString("en-IN")),text("span",label));grid.append(item)}p.append(grid,text("small","Requests created in the last 7 days · as of "+new Date(activity.asOf).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})));}else p.append(text("span","Ask our travel desk for current availability."))}}
 const note=$("rs11TrustNote");if(note)note.textContent=(config.stats?.verified?"Verified business statistics.":"Business-reported figures; verification pending.")+" Online assistance available 24/7.";
 renderReviews(config);
 const list=Array.isArray(config.gallery)?config.gallery.filter(x=>x.url&&x.approved).slice(0,6):[],galleryKey=JSON.stringify(list);
 if(galleryKey!==lastGallery){lastGallery=galleryKey;const area=$("rs11Gallery");
  if(area&&!defaultGallery)defaultGallery=Array.from(area.children).map(x=>x.cloneNode(true));
  if(area){
   if(list.length)area.replaceChildren(...list.map(galleryCard));
   else if(defaultGallery?.length)area.replaceChildren(...defaultGallery.map(x=>x.cloneNode(true)));
   galleryFilter($("gallery")?.querySelector(".rs-gallery-filters .active")?.dataset.filter||"all");
  }
  const img=$("rs11AboutPhoto"),about=list.find(x=>x.kind==="office"),figure=$("rs12AboutOffice");
  if(img&&figure){figure.hidden=!about;if(about){img.src=S.image(about.url);img.alt=about.alt||"RanSan office or team";}else img.removeAttribute("src")}
 }

}
window.addEventListener("rs:studio-public",ev=>updatePublic(ev.detail));
function openPhoto(figure){const img=figure.querySelector("img"),dialog=$("rs11GalleryDialog");if(!img||!dialog)return;$("rs11GalleryDialogImage").src=img.src;$("rs11GalleryDialogImage").alt=img.alt;$("rs11GalleryDialogCaption").textContent=[figure.dataset.galleryType,figure.dataset.galleryTitle].filter(Boolean).join(" · ")||img.alt;dialog.showModal?.()}
function rentalRequest(){const type=field("rs11RentalTrip"),pickup=field("rs11RentalPickup"),drop=field("rs11RentalDrop"),date=field("rs11RentalDate"),p=field("rs11RentalPeople");if(!pickup||!drop||!date||!p||Number(p)<1){window.rsToast?.("Enter pickup, drop, date and travellers",true);return}quote(type==="Airport transfer"?"Airport Transfer":"Car Rental",["Trip: "+type,"Pickup: "+pickup,"Drop: "+drop,"Travel date: "+date,"Travellers: "+p,"Please confirm vehicle capacity, availability and final fare."].join("\n"))}
function baseKey(){return ["rsFareVehicle","rsFareKm","rsFareDays"].map(field).join("|")}
const extrasIds=["rs11FareDriver","rs11FareToll","rs11FareParking"];
function extraValues(){return extrasIds.map(i=>{const raw=field(i),n=Number(raw||0);return Number.isFinite(n)&&n>=0&&n<=1000000&&!$(i)?.validity?.badInput?Math.round(n*100)/100:NaN})}
function getEstimate(){
 if(calculatedKey!==baseKey())return null;
 const result=$("rsFareResult"),amount=Number(result?.dataset.baseFare);
 if(!result?.querySelector(".rs-fare-price")||!Number.isFinite(amount)||amount<=0)return null;
 const extras=extraValues();if(extras.some(x=>!Number.isFinite(x)))return null;
 const sel=$("rsFareVehicle"),vehicle=sel?.selectedOptions?.[0]?.dataset.vehicle||sel?.selectedOptions?.[0]?.textContent||"Vehicle";
 const usage=String(sel?.value||"").toLowerCase().includes("/day")?field("rsFareDays")+" day(s)":field("rsFareKm")+" km";
 return {base:amount,extra:extras,total:Math.round((amount+extras.reduce((a,b)=>a+b,0))*100)/100,vehicle,rate:sel?.value||"",usage,trip:field("rs11FareTrip"),from:field("rs11FareFrom"),to:field("rs11FareTo")}
}
function fareMoney(n){return Number(n).toLocaleString("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2,minimumFractionDigits:0})}
function estimateText(v){return ["RanSan Travels · Fare estimate","Vehicle: "+v.vehicle,"Rate: "+v.rate,"Usage: "+v.usage,"Trip: "+v.trip,"Pickup: "+(v.from||"not entered"),"Drop: "+(v.to||"not entered"),"Base: "+fareMoney(v.base),"Driver allowance: "+fareMoney(v.extra[0]),"Toll: "+fareMoney(v.extra[1]),"Parking: "+fareMoney(v.extra[2]),"Estimated total: "+fareMoney(v.total),"Subject to vehicle availability and confirmed minimum-distance / other charges."].join("\n")}
function syncEstimate(){
 estimate=getEstimate();const wrap=$("rs11FareExtras"),btn=$("rsFareEnquireBtn"),total=$("rs11FareTotal");
 if(!wrap)return;
 const baseValid=calculatedKey===baseKey()&&Number($("rsFareResult")?.dataset.baseFare)>0,invalid=baseValid&&extraValues().some(x=>!Number.isFinite(x));
 wrap.hidden=!baseValid;if(btn)btn.disabled=!estimate;
 if(invalid){total.textContent="Enter valid non-negative amounts for driver allowance, toll and parking (up to ₹10,00,000 each).";wrap.querySelectorAll("button").forEach(x=>x.disabled=true);return}
 wrap.querySelectorAll("button").forEach(x=>x.disabled=!estimate);
 if(estimate){for(const [id,value] of [["rs13FareBase",estimate.base],["rs13FareDriverValue",estimate.extra[0]],["rs13FareTollValue",estimate.extra[1]],["rs13FareParkingValue",estimate.extra[2]]]){const n=$(id);if(n)n.textContent=fareMoney(value)}total.textContent="Estimated total: "+fareMoney(estimate.total);}
}
// A click on Prepare only builds a local preview. Each reviewed request has one
// idempotency key, including after an ambiguous network failure.
let deskDraft=null, deskBusy=false, deskStage="details";
function deskMobile(value) {
 const raw=String(value==null?"":value).trim();
 if(raw.length>32||!/^\+?[\d ().\u00a0\u202f\u2007\u2010\u2011\u2013-]+$/.test(raw))return "";
 const digits=raw.replace(/\D/g,"");
 if(!raw.startsWith("+")&&/^0?[6-9]\d{9}$/.test(digits))return "91"+digits.slice(-10);
 const n=raw.startsWith("+")?digits:digits.replace(/^00/,"");
 if(/^910?[6-9]\d{9}$/.test(n))return "91"+n.slice(-10);
 if((raw.startsWith("+")||digits.startsWith("00"))&&!n.startsWith("91")&&/^[1-9]\d{7,14}$/.test(n))return n;
 return "";
}
// Use the same canonical values as WebsiteStudio.gs for preview, send and lookup.
// Never substitute LIVE for a missing or unrecognized environment.
function deskMode(value){
 const mode=String(value??"").trim().toUpperCase();
 return mode==="TEST"||mode==="LIVE"?mode:"";
}
function currentDeskMode(){
 try{return deskMode(getIndexEnvironment())}catch(_){return ""}
}
function deskKey(value){
 if(typeof value!=="string")return "";
 const key=value.trim().toLowerCase().replace(/^desk-/,"");
 if(!/^(?:[a-f0-9]{32}|[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12})$/.test(key))return "";
 return key.replace(/-/g,"");
}
function deskValues(form){
 const fields=new FormData(form),get=key=>String(fields.get(key)||"").trim();
 const selected=form.elements.service.selectedOptions[0];
 const service=selected?.textContent.trim()||"",mobile=deskMobile(get("phone"));
 return {serviceId:get("service"),service,name:get("name"),phone:mobile?"+"+mobile:"",email:get("email"),
  message:get("message").replace(/\r\n?/g,"\n"),website:get("website"),
  contactConsent:form.elements.consent.checked===true&&fields.has("consent")};
}
function deskStageShow(stage,title,hint){
 deskStage=stage;
 const dialog=$("rs13OnlineDialog");
 dialog.dataset.stage=stage;
 $("rs13OnlineTitle").textContent=title;
 $("rs14RequestHint").textContent=hint;
 $("rs13OnlineFeedback").textContent="";
 $("rs13OnlineContinue").hidden=true;
 $("rs13OnlineContinue").removeAttribute("href");
 for(const [name,pane,step] of [["details","rs15Details","rs15StepDetails"],["review","rs15Review","rs15StepReview"],["receipt","rs15Receipt","rs15StepFinish"]]){
  $(pane).hidden=stage!==name;
  $(step).setAttribute("aria-current",stage===name?"step":"false");
  $(step).dataset.done=String(stage==="receipt"&&name!=="receipt"||stage==="review"&&name==="details");
 }
 dialog.scrollTop=0;
 if(dialog.open)$("rs13OnlineTitle").focus({preventScroll:true});
}
function deskEdit(){
 if(deskBusy)return;
 const label=$("rs21Consent"),mode=currentDeskMode();
 if(label&&label.dataset.mode&&label.dataset.mode!==mode)$("rs13OnlineForm").elements.consent.checked=false;
 if(label)label.dataset.mode=mode;
 if(label)label.textContent=mode==="TEST"
  ?"I agree to save this test enquiry and send both WhatsApp messages to the testing number in Setup."
  :"I agree that RanSan may store this enquiry, share it with the team, send me a WhatsApp acknowledgement and contact me about this request.";
 deskStageShow("details","How can we help?",currentDeskMode()==="TEST"
  ?"TEST · Use sample details. Both WhatsApp messages go only to the testing number."
  :"Add your details, then review before sending.");
 $("rs15Count").textContent=$("rs13OnlineForm").elements.message.value.length+" / 650";
}
function openOnline(service){
 const d=$("rs13OnlineDialog"),form=$("rs13OnlineForm");if(!d||!form)return;
 if(!deskBusy){
  if(deskStage==="receipt"){form.reset();deskDraft=null;deskReceipt=null}
  form.elements.service.value=service||"other";
  deskEdit();
 }
 if(!d.open)d.showModal();
 d.scrollTop=0;
}
function deskLink(reference=""){
 const link=$("rs13OnlineContinue");link.hidden=true;
 if(!deskDraft||deskDraft.env!=="LIVE"||currentDeskMode()!=="LIVE"){
  link.removeAttribute("href");return;
 }
 const v=deskDraft.data;
 const lines=["👋 *Hello RanSan Online Services*",...(reference?["🎫 *Reference*  "+reference]:[]),
  "","💻 *"+v.service+"*","👤 "+v.name,"📱 "+v.phone,...(v.email?["✉️ "+v.email]:[]),
  "","📝 *My request*",...v.message.split("\n").map(line=>"> "+line),
  "","🙏 Please let me know what documents I need, how much it will cost and how long it will take."];
 link.href="https://wa.me/"+phone()+"?text="+encodeURIComponent(lines.join("\n"));
 link.textContent=reference?"Contact the team on WhatsApp ↗":"Open WhatsApp instead ↗";
 link.hidden=false;
}
function prepareOnline(event){
 event.preventDefault();
 if(deskBusy||deskStage!=="details")return;
 const form=event.currentTarget;
 if(!form.reportValidity())return;
 const data=deskValues(form);
 if(!data.serviceId||!data.service)return deskFieldError("service");
 if(!data.name||data.name.length>100||/[\u0000<>\r\n]/.test(data.name))return deskFieldError("name");
 if(!data.phone)return deskFieldError("phone");
 if(data.email&&(data.email.length>120||!/^[^\s@<>\u0000]+@[^\s@<>\u0000]+\.[^\s@<>\u0000]+$/.test(data.email)))return deskFieldError("email");
 if(!data.message||data.message.length>650||/[\u0000<>]/.test(data.message))return deskFieldError("message");
 if(!data.contactConsent)return deskFieldError("consent");
 if(data.website){$("rs13OnlineFeedback").textContent=deskErrors.blocked;return}
 const env=currentDeskMode(),test=env==="TEST";
 const consentMode=$("rs21Consent")?.dataset.mode;
 if(!env||(consentMode&&consentMode!==env)){
  deskEdit();$("rs13OnlineFeedback").textContent=deskErrors.environment;return;
 }
 if(!deskDraft||env!==deskDraft.env||JSON.stringify(data)!==JSON.stringify(deskDraft.data)){
  const id=deskKey(S.id());
  if(!id){$("rs13OnlineFeedback").textContent=deskErrors.requestId;return}
  deskDraft={data,env,id};
 }
 $("rs15Avatar").textContent=initials(data.name);
 $("rs15Service").textContent=data.service;
 $("rs15Name").textContent=data.name;
 $("rs15Phone").textContent=data.phone;
 $("rs15Email").textContent=data.email;
 $("rs15Message").textContent=data.message;
 $("rs15Send").textContent=deskDraft.checkFirst?"Check receipt":test?"Send both test messages":"Send enquiry →";
 $("rs15Destination").textContent=test?"🧪 TEST · Two real WhatsApp messages will go only to the testing number in Setup. The admin notification and customer acknowledgement are labelled separately.":"We’ll send the enquiry to our team and request a WhatsApp acknowledgement for you. This does not confirm a booking.";
 deskStageShow("review","Review your enquiry",deskDraft.checkFirst?"Check whether your previous attempt reached the desk.":"Check your contact details and message before sending.");
 deskLink();
}
function deskLock(busy){
 deskBusy=busy;
 const form=$("rs13OnlineForm");
 form.setAttribute("aria-busy",String(busy));
 $("rs15Edit").disabled=busy;
 $("rs15Send").disabled=busy;
 $("rs16Check").disabled=busy;
 form.querySelectorAll("[data-rs13-close]").forEach(node=>node.disabled=busy);
}
// Parse JSON only. Some older deployments wrap the receipt in data/result,
// or encode the entire document a second time. Never render raw server text.
function deskReadReply(raw,draft){
 let packet=raw;
 const key=deskKey(draft.id),mode=deskMode(draft.env);
 if(!key||!mode)return {code:"environment"};
 let wrapped=false;
 for(let layer=0;layer<6;layer++){
  if(typeof packet==="string"){
   const value=packet.trim().replace(/^\)\]\}',?\s*/,"").trim();
   if(!value)return {code:"empty"};
   if(value.startsWith("<"))return {code:/accounts\.google|sign in|authorization|access denied/i.test(value)?"access":"deployment"};
   try{packet=JSON.parse(value)}catch(_){return {code:"format"}}
   continue;
  }
  if(!packet||typeof packet!=="object"||Array.isArray(packet))return {code:"format"};
  if(packet.success===false){
   if(packet.code==="details")return {code:"deployment"};
   if(typeof packet.code==="string"&&Object.prototype.hasOwnProperty.call(deskErrors,packet.code))return {code:packet.code};
   if(/too many|please wait/i.test(packet.message||""))return {code:"limited"};
   return {code:"deployment"};
  }
  // A gateway may use its own requestId outside the actual desk receipt.
  // A nested receipt must establish its own identity and mode.
  if(packet.env!=null&&deskMode(packet.env)!==mode)return {code:"receiptMode"};
  if(packet.reference!=null){
   const reference=String(packet.reference).trim().toUpperCase();
   const status=String(packet.status||"").trim().toLowerCase();
   if(packet.success!==true||!packet.env||!/^ONL-[A-F0-9]{12}$/.test(reference))return {code:"incomplete"};
   const id=deskKey(packet.requestId);
   if(packet.requestId!=null&&id!==key)return {code:"receiptKey"};
   if(!id&&(wrapped||![16,17].includes(Number(packet.deskVersion))))return {code:"incomplete"};
   if(draft.reference&&reference!==draft.reference)return {code:"receiptKey"};
   if(!Object.prototype.hasOwnProperty.call(deskOutcomes,status))return {code:"incomplete"};
   // A TEST notification requires a receipt explicitly marked by the new backend.
   // Legacy simulations may be displayed, but never presented as real sends.
   if(mode==="TEST"){
    if(status==="simulated"){
     if(packet.testWhatsApp===true)return {code:"receiptStatus"};
    }else if(packet.testWhatsApp!==true||!(Number(packet.deskVersion)>=20)||!id){
     return {code:"receiptStatus"};
    }
   }else if(status==="simulated"||packet.testWhatsApp===true)return {code:"receiptStatus"};
   const pair=packet.notifications;
   if(pair!=null){
    if(!id||!(Number(packet.deskVersion)>=21)||pair.admin!==status||status==="simulated"||typeof pair.customer!=="string"||
      !(Object.prototype.hasOwnProperty.call(deskStatusLabels,pair.customer)))return {code:"receiptStatus"};
    return {reference,status,notifications:{admin:pair.admin,customer:pair.customer}};
   }
   if(Number(packet.deskVersion)>=21)return {code:"receiptStatus"};
   return {reference,status};
  }
  const next=packet.data??packet.result??packet.receipt??packet.response;
  if(next==null)return {code:"incomplete"};
  wrapped=true;packet=next;
 }
 return {code:"format"};
}
const deskStatusLabels={
 accepted:"Provider accepted",rejected:"Provider declined",pending:"Processing",
 unconfirmed:"Unconfirmed","not configured":"Setup required","opted out":"Opted out"
};
const deskUncertain=new Set(["network","timeout","empty","format","incomplete","receiptMode","receiptKey","receiptStatus","busy","storage"]);
async function deskPost(draft,readOnly=false){
 const env=deskMode(draft.env),requestId=deskKey(draft.id);
 if(!env||currentDeskMode()!==env)return {code:"environment"};
 if(!requestId)return {code:"requestId"};
 const action=readOnly?"studioOnlineReceipt":"studioOnlineEnquiry";
 let endpoint;
 try{
  const url=new URL(getRanSanApiUrl());
  if(url.searchParams.has("env")&&deskMode(url.searchParams.get("env"))!==env)return {code:"environment"};
  // Give the send and the read independent URLs. Private IDs stay in the POST body.
  url.searchParams.set("env",env);
  url.searchParams.set("action",action);
  url.searchParams.set("_rs",String(Date.now()));
  endpoint=url.href;
 }catch(_){return {code:"deployment"}}
 // The request identity must not be overwritten by a form field.
 const body={...(readOnly?{}:{...draft.data,confirmed:true,ackConsent:draft.data.contactConsent===true}),action,env,deskVersion:21,requestId};
 if(!readOnly&&env==="TEST")body.testWhatsApp=true;
 const controller=new AbortController();
 const deadline=setTimeout(()=>controller.abort(),readOnly?12000:55000);
 try{
  const response=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},
   body:JSON.stringify(body),cache:"no-store",redirect:"follow",signal:controller.signal});
  if(response.status===401||response.status===403)return {code:"access"};
  if(response.status===404||response.status===410)return {code:"deployment"};
  if(!response.ok)return {code:"network"};
  return deskReadReply(await response.text(),draft);
 }catch(err){
  return {code:err.name==="AbortError"?"timeout":"network"};
 }finally{clearTimeout(deadline)}
}
const deskOutcomes={
 accepted:["Enquiry received","Your request is saved. The WhatsApp provider accepted the team notification. Delivery is still unconfirmed."],
 "not configured":["Request saved","Your enquiry is in the RanSan inbox. The desk’s WhatsApp connection needs setup."],
 rejected:["Request saved","The WhatsApp provider declined the notification. You can contact the team using the link below."],
 pending:["Request saved","The WhatsApp notification is being processed. Check its status below."],
 unconfirmed:["Request saved","WhatsApp has not confirmed the notification. Your request is in our inbox."],
 simulated:["TEST simulation recorded","This receipt is from a simulation. No WhatsApp message was sent. If this is a new enquiry, deploy the updated Apps Script before testing again."]
};
const deskTestOutcomes={
 accepted:["TEST request accepted","The WhatsApp provider accepted the notification for the testing number. Check that phone to confirm delivery."],
 "not configured":["TEST enquiry saved","No WhatsApp message was sent. Check the TEST Setup sheet’s Environment, Mobile Number and API settings."],
 rejected:["TEST enquiry saved","The WhatsApp provider rejected the test notification. Check the API settings and the testing number in TEST Setup."],
 pending:["TEST enquiry saved","The test notification is processing. Check status to refresh this receipt without sending again."],
 unconfirmed:["TEST enquiry saved","The provider did not confirm the notification. Check the testing phone before sending a new enquiry."],
 simulated:deskOutcomes.simulated
};
const deskErrors={
 service:"Select the online service you need.",
 name:"Enter your name in plain text using up to 100 characters.",
 phone:"Enter a 10-digit Indian mobile number or an international number with its country code, such as +44.",
 email:"Check your email address or leave it blank.",
 message:"Enter a request of up to 650 characters without angle brackets.",
 consent:"Confirm permission to store your request and contact you about it.",
 blocked:"Clear any automatic website entry and try again with autofill off.",
 confirmation:"Please review your enquiry again before sending.",
 requestId:"Please reload this page to prepare a new request.",
 environment:"The service desk mode could not be confirmed. Check the site’s TEST or LIVE setting and reload the page.",
 limited:"The enquiry limit was reached. Please wait before trying again.",
 deployment:"The service desk API is unavailable or out of date. Please use the WhatsApp link or contact the team.",
 access:"The service desk API is asking for sign-in. Please contact the team on WhatsApp.",
 storage:"The RanSan inbox is temporarily unavailable. Your details are still here. Please retry.",
 busy:"The desk is busy. Please try again in a moment.",
 mismatch:"This reference belongs to a different enquiry. Edit the details and prepare a fresh request.",
 missing:"No saved request was found yet. Retry with the same details to reuse this enquiry ID.",
 timeout:"The desk took too long to respond. Check your receipt before trying again.",
 network:"We could not reach the desk. Check your connection, then check the receipt.",
 empty:"No receipt arrived from the service desk. Check receipt looks up this request without sending it again. (RS18-01)",
 format:"The service desk response was not valid JSON. Use Check receipt or contact the desk with code RS18-02.",
 incomplete:"The service desk did not return a complete receipt. Use Check receipt or contact the desk with code RS18-03.",
 receiptMode:"The reply came from a different service mode. Use Check receipt before sending again. (RS19-MODE)",
 receiptKey:"The desk returned another enquiry’s receipt. Use Check receipt to look up your original enquiry. (RS19-ID)",
 receiptStatus:"The notification status conflicts with the selected mode. Please check the receipt with the desk. (RS19-STATUS)"
};
function deskFieldError(field){
 const input=$("rs13OnlineForm").elements[field];
 $("rs13OnlineFeedback").textContent=deskErrors[field];
 input.focus();
 input.setCustomValidity(deskErrors[field]);
 input.reportValidity();
 input.setCustomValidity("");
}
let deskReceipt=null;
function deskShowReceipt(result,draft){
 const test=draft.env==="TEST";
 let [title,description]=(test?deskTestOutcomes:deskOutcomes)[result.status];
 const pair=result.notifications,box=$("rs21NotificationResults");
 if(box){box.replaceChildren();box.hidden=!pair;}
 if(pair){
  title=test?"TEST enquiry saved":"Enquiry received";
  for(const [role,label] of [["admin","Team notification"],["customer","Customer acknowledgement"]]){
   const line=text("div","","rs21-delivery");
   line.dataset.status=pair[role];
   line.append(text("span",label),text("strong",deskStatusLabels[pair[role]]));
   box?.append(line);
  }
  description=test?"Both messages are addressed only to the number in TEST Setup.":"This confirms your enquiry. Your booking still needs confirmation from our team.";
  if(pair.customer==="opted out")description+=" WhatsApp acknowledgements are disabled for this number.";
  if(Object.values(pair).includes("accepted"))description+=" Provider acceptance does not confirm delivery.";
  if(test&&Object.values(pair).includes("not configured"))description+=" Check the TEST Setup number and API settings.";
 }else if(result.status!=="simulated"){
  description+=" This receipt covers only the team notification.";
 }
 deskReceipt={id:draft.id,env:draft.env,reference:result.reference};
 $("rs15Reference").textContent=result.reference;
 const accepted=pair?Object.values(pair).every(s=>s==="accepted"):result.status==="accepted";
 $("rs15ReceiptIcon").textContent=result.status==="simulated"?"T":accepted?"✓":"i";
 $("rs15Outcome").textContent=description;
 $("rs16Check").hidden=pair?Object.values(pair).every(s=>s==="accepted"||s==="opted out"):result.status!=="pending";
 deskStageShow("receipt",title,test?"Saved in TEST only. No LIVE record was created.":"Keep this reference for your follow-up.");
 if(draft.env==="LIVE"&&[result.status,pair?.customer].some(s=>["not configured","rejected","unconfirmed"].includes(s))){
  const a=$("rs13OnlineContinue");
  a.href="https://wa.me/"+phone()+"?text="+encodeURIComponent("Hello RanSan, please check my online enquiry "+result.reference+".");
  a.hidden=false;a.textContent="Ask the team on WhatsApp ↗";
 }
 $("rs13OnlineForm").reset();
 for(const key of ["Avatar","Name","Phone","Email","Service","Message"])$("rs15"+key).textContent="";
 deskDraft=null;
}
async function checkOnline(){
 if(deskBusy||!deskReceipt||deskStage!=="receipt")return;
 deskLock(true);
 try{
  const result=await deskPost(deskReceipt,true);
  if(result.reference===deskReceipt.reference)deskShowReceipt(result,deskReceipt);
  else $("rs13OnlineFeedback").textContent="Your enquiry is already saved. The status check is temporarily unavailable.";
 }finally{deskLock(false)}
}
async function sendOnline(){
 if(deskBusy||deskStage!=="review"||!deskDraft)return;
 const draft=deskDraft,{data,env}=draft;
 if(env!==currentDeskMode()){
  deskEdit();$("rs13OnlineFeedback").textContent=deskErrors.environment;return;
 }
 if(JSON.stringify(deskValues($("rs13OnlineForm")))!==JSON.stringify(data)){
  deskEdit();$("rs13OnlineFeedback").textContent="Your details changed. Please prepare the enquiry again.";return;
 }
 const send=$("rs15Send"),feedback=$("rs13OnlineFeedback");
 deskLock(true);$("rs13OnlineContinue").hidden=true;
 try{
  const checking=!!draft.checkFirst;
  send.textContent=checking?"Checking…":env==="TEST"?"Sending tests…":"Sending…";
  feedback.textContent=checking?"Looking up the existing request…":"Please wait while we confirm your reference.";
  let result=await deskPost(draft,checking);
  if(!checking&&deskUncertain.has(result.code)){
   // Only read the reservation here. A failed response may follow a successful send.
   feedback.textContent="Checking whether the desk already saved your request…";
   const receipt=await deskPost(draft,true);
   if(receipt.reference||["deployment","access","receiptKey","receiptMode","receiptStatus"].includes(receipt.code))result=receipt;
   else if(receipt.code==="missing"&&!["busy","storage"].includes(result.code))result=receipt;
  }
  if(result.reference){deskShowReceipt(result,draft);return}
  if(["service","name","phone","email","message","consent"].includes(result.code)){
   deskStageShow("details","Check your enquiry","Your details are saved in this form.");
   deskFieldError(result.code);
   return;
  }
  draft.checkFirst=deskUncertain.has(result.code);
  if(result.code==="mismatch"){
   // Do not mint a second ID on a conflicting reply. Only changed details
   // explicitly reviewed by the customer can create another enquiry.
   deskStageShow("details","Review your enquiry","An earlier request used this reference.");
   feedback.textContent=deskErrors.mismatch;
   return;
  }
  send.textContent=draft.checkFirst?"Check receipt":env==="TEST"?"Retry test":"Retry enquiry";
  feedback.textContent=deskErrors[result.code]||deskErrors.network;
  if(env==="TEST")feedback.textContent="TEST · "+feedback.textContent.split(" Please use")[0].split(" Please contact")[0];
  deskLink();
  feedback.scrollIntoView?.({block:"nearest"});
 }finally{deskLock(false)}
}
function bindOnline(){
 const form=$("rs13OnlineForm");if(!form)return;
 form.addEventListener("submit",prepareOnline);
 form.addEventListener("input",()=>{
  if(deskStage!=="details"&&!deskBusy)deskEdit();
  $("rs13OnlineFeedback").textContent="";
  $("rs15Count").textContent=form.elements.message.value.length+" / 650";
 });
 $("rs15Edit").addEventListener("click",deskEdit);
 $("rs15Send").addEventListener("click",sendOnline);
 $("rs16Check").addEventListener("click",checkOnline);
 $("rs13OnlineDialog").addEventListener("cancel",event=>{if(deskBusy)event.preventDefault()});
 $("rs13OnlineDialog").addEventListener("close",()=>$("rs13OnlineContinue").removeAttribute("href"));
}
function action(name,node){switch(name){
 case "air":case "train":case "bus":ticket(name);break;
 case "holiday":holiday("all");break;case "domestic":case "international":holiday(name);break;
 case "custom":openPanel(2);scroll($("rsStudioCustom"));break;
 case "online":scroll(openPanel(4));break;case "rental":rental();break;case "local":rental("Local");break;case "outstation":rental("Outstation");break;
 case "airport":rental("Airport transfer");quote("Airport Transfer","Airport transfer request: please share flight number, date, pickup / drop and passengers.");break;
 case "corporate":quote("Corporate Travel","Corporate travel request: company, route, date, passengers and vehicle requirements.");break;
 case "wedding":quote("Car Rental","Wedding transportation: venue, date, guest count, pickup and drop requirements.");break;
 case "group":quote("Holiday Package","Group tour: destination, departure city, travel dates and group size.");break;
 case "rental-request":rentalRequest();break;
 case "fare":scroll($("fare-calculator"));break;case "track":scroll($("rsStudioTrack")||$("rs11TrackSlot"));break;
 case "portal":location.href=S.pagePath(typeof getIndexEnvironment==="function"&&getIndexEnvironment()==="TEST"?"customer-test.html":"customer.html");break;
 case "route-map":{const a=field("rs11FareFrom"),b=field("rs11FareTo");if(!a||!b){window.rsToast?.("Enter pickup and drop",true);return}window.open("https://www.google.com/maps/dir/?api=1&origin="+encodeURIComponent(a)+"&destination="+encodeURIComponent(b)+"&travelmode=driving","_blank","noopener");break}
 case "fare-pdf":{const v=getEstimate();if(v)S.download(S.pdf("Vehicle fare estimate",[["Estimate",estimateText(v).split("\n")]]),"RanSan_Fare_Estimate.pdf");break}
 case "fare-wa":{const v=getEstimate();if(v)window.open("https://wa.me/"+phone()+"?text="+encodeURIComponent(estimateText(v)),"_blank","noopener");break}
 case "load-map":{const frame=$("officeMap");if(frame?.dataset.src){frame.hidden=false;frame.src=frame.dataset.src;const p=$("rs12MapPlaceholder");if(p)p.hidden=true;else if(node)node.hidden=true}break}
 case "close-photo":$("rs11GalleryDialog")?.close();break;
}}
document.addEventListener("click",ev=>{
 const online=ev.target.closest?.("[data-rs13-online]");if(online){ev.preventDefault();openOnline(online.dataset.rs13Online);return}
 const dismiss=ev.target.closest?.("[data-rs13-close]");if(dismiss){if(!deskBusy)$("rs13OnlineDialog")?.close();return}
 const summary=ev.target.closest?.("details.rs11-nav-drop > summary");
 if(summary){const drop=summary.parentElement,wasOpen=drop.open;ev.preventDefault();closeNav();drop.open=!wasOpen;return}
 const node=ev.target.closest?.("[data-rs11-action]");
 if(node){ev.preventDefault();closeNav();action(node.dataset.rs11Action,node);return}
 const filter=ev.target.closest?.("#gallery .rs-gallery-filters [data-filter]");
 if(filter){galleryFilter(filter.dataset.filter);return}
 const button=ev.target.closest?.("#rs11Gallery .rs-gallery-view-btn");
 if(button){const card=button.closest(".gallery-card");if(card)openPhoto(card);return}
 if(!ev.target.closest?.(".rs11-nav-drop"))closeNav();
});
document.addEventListener("keydown",ev=>{
 const filter=ev.target.closest?.("#gallery .rs-gallery-filters [data-filter]");
 if(filter&&(ev.key==="Enter"||ev.key===" ")){ev.preventDefault();galleryFilter(filter.dataset.filter)}
 if(ev.key==="Escape"){const active=document.activeElement?.closest?.("details.rs11-nav-drop");closeNav();active?.querySelector("summary")?.focus()}
});
document.addEventListener("DOMContentLoaded",()=>{
 document.querySelectorAll(".rs11-nav-drop").forEach(d=>d.addEventListener("toggle",()=>{if(d.open)closeNav(d)}));
 galleryFilter("all");
 bindOnline();
 bindStories();
 // Cross-page links from the HTML sitemap open the requested existing booking panel.
 const requested=new URLSearchParams(location.search).get("service");
 const permitted=["air","train","bus","holiday","domestic","international","custom","rental","local","outstation","airport","online","fare","track","portal"];
 if(permitted.includes(requested))setTimeout(()=>action(requested),100);
 else if(location.hash==="#rsStudio"||location.hash==="#package")setTimeout(()=>holiday("all"),100);

 const res=$("rsFareResult");if(res&&typeof MutationObserver==="function"){new MutationObserver(()=>setTimeout(syncEstimate,0)).observe(res,{childList:true,subtree:true,characterData:true});}
 ["rsFareVehicle","rsFareKm","rsFareDays","rs11FareTrip","rs11FareFrom","rs11FareTo","rs11FareDriver","rs11FareToll","rs11FareParking"].forEach(i=>$(i)?.addEventListener("input",()=>{if(["rsFareVehicle","rsFareKm","rsFareDays"].includes(i)){estimate=null;calculatedKey="";if(res)delete res.dataset.baseFare;syncEstimate()}else syncEstimate()}));
 $("rsFareCalculateBtn")?.addEventListener("click",()=>{calculatedKey=baseKey();setTimeout(syncEstimate,0)});
 $("rsFareVehicle")?.addEventListener("change",()=>{calculatedKey="";if(res)delete res.dataset.baseFare;syncEstimate()});
 extrasIds.forEach(i=>$(i)?.addEventListener("change",syncEstimate));
 // Two major actions; keep the festival primary CTA and route configured by CMS.
 const primary=$("ctaPrimary");if(primary&&typeof MutationObserver==="function"){const sanitize=()=>{const p=primary.querySelector(".cta-pill");if(p&&/instant booking/i.test(p.textContent))p.textContent=p.textContent.replace(/instant booking/gi,"Request Booking")};new MutationObserver(sanitize).observe(primary,{childList:true,subtree:true});sanitize()}
 $("rs11HolidayDate")?.addEventListener("change",()=>{holidayDate=field("rs11HolidayDate");const custom=$("rsStudioCustom")?.querySelector('[name="start"]');if(custom&&holidayDate)custom.value=holidayDate;});
});
window.RanSanHomeV11={updatePublic,action,preferredHolidayDate:()=>holidayDate,estimate:getEstimate,estimateText};
})();
