/* Customer-facing Studio — advanced search filters the original Holiday Desk. */
(function(){"use strict";
 const S=window.RanSanStudio;if(!S)return;
 const {e,button,norm,slug,price,basis,image,num,lines}=S,$=id=>document.getElementById(id);
 const dict={
 en:{title:"Find your perfect holiday",sub:"Choose your preferences and jump to matching packages in the Travel Booking Hub.",all:"All trips",domestic:"Domestic",international:"International",destination:"Destination",budget:"Maximum budget (₹)",duration:"Maximum days",travellers:"Travellers",theme:"Trip type",find:"Find matching packages",featured:"Featured destinations",compare:"Compare",wishlist:"Wishlist",recent:"Recently viewed",custom:"Build your own holiday",track:"Track your enquiry",faq:"Frequently asked questions",view:"View itinerary",brochure:"Download brochure",share:"Share on WhatsApp",enquire:"Enquire now",empty:"No matching packages. Change the filters.",select:"Any",name:"Your name",phone:"WhatsApp number",departure:"Departure city",start:"Departure date",end:"Return date",adults:"Adults",children:"Children",hotel:"Hotel category",transport:"Transport",meals:"Meal preference",requires:"Special requirements",consent:"I agree to be contacted about this enquiry.",submit:"Send holiday request",reference:"Reference number",code:"Secure tracking code",check:"Check status",other:"Existing bookings: customer portal"},
 ta:{title:"உங்கள் சிறந்த விடுமுறையைத் தேர்வு செய்யுங்கள்",sub:"எங்கள் பயணத் திட்டங்களைத் தேர்ந்தெடுக்கவும்.",all:"அனைத்தும்",domestic:"உள்நாட்டு",international:"வெளிநாட்டு",destination:"பயண இடம்",budget:"அதிகபட்ச பட்ஜெட் (₹)",duration:"அதிகபட்ச நாட்கள்",travellers:"பயணிகள்",theme:"பயண வகை",find:"திட்டங்களைத் தேடு",featured:"சிறப்பு சுற்றுலா இடங்கள்",compare:"ஒப்பிடு",wishlist:"விருப்பப் பட்டியல்",recent:"சமீபத்தில் பார்த்தவை",custom:"உங்கள் பயணத்தைத் திட்டமிடுங்கள்",track:"உங்கள் கோரிக்கையைக் கண்காணிக்கவும்",faq:"அடிக்கடி கேட்கப்படும் கேள்விகள்",view:"பயண விவரம்",brochure:"விளக்கக் குறிப்பை பதிவிறக்கவும்",share:"WhatsApp பகிர்வு",enquire:"விசாரிக்கவும்",empty:"பொருந்தும் பயணங்கள் இல்லை.",select:"அனைத்தும்",name:"உங்கள் பெயர்",phone:"WhatsApp எண்",departure:"புறப்படும் நகரம்",start:"புறப்படும் தேதி",end:"திரும்பும் தேதி",adults:"பெரியவர்கள்",children:"குழந்தைகள்",hotel:"விடுதி வகை",transport:"போக்குவரத்து",meals:"உணவு விருப்பம்",requires:"சிறப்பு தேவைகள்",consent:"இந்தக் கோரிக்கை தொடர்பாக என்னைத் தொடர்புகொள்ள ஒப்புக்கொள்கிறேன்.",submit:"கோரிக்கை அனுப்பு",reference:"குறிப்பு எண்",code:"பாதுகாப்பு குறியீடு",check:"நிலையைச் சரிபார்",other:"முந்தைய முன்பதிவுகள்: வாடிக்கையாளர் தளம்"},
 hi:{title:"अपनी पसंद की छुट्टी खोजें",sub:"हमारे लाइव हॉलिडे पैकेज चुनें।",all:"सभी यात्राएँ",domestic:"घरेलू",international:"अंतरराष्ट्रीय",destination:"गंतव्य",budget:"अधिकतम बजट (₹)",duration:"अधिकतम दिन",travellers:"यात्री",theme:"यात्रा प्रकार",find:"पैकेज खोजें",featured:"विशेष गंतव्य",compare:"तुलना",wishlist:"पसंदीदा",recent:"हाल में देखे गए",custom:"अपनी छुट्टी बनाएँ",track:"अपनी पूछताछ ट्रैक करें",faq:"अक्सर पूछे जाने वाले प्रश्न",view:"यात्रा कार्यक्रम",brochure:"ब्रोशर डाउनलोड",share:"WhatsApp पर साझा करें",enquire:"पूछताछ करें",empty:"कोई उपयुक्त पैकेज नहीं मिला।",select:"कोई भी",name:"आपका नाम",phone:"WhatsApp नंबर",departure:"प्रस्थान शहर",start:"प्रस्थान तिथि",end:"वापसी तिथि",adults:"वयस्क",children:"बच्चे",hotel:"होटल श्रेणी",transport:"परिवहन",meals:"भोजन पसंद",requires:"विशेष आवश्यकताएँ",consent:"मैं इस पूछताछ के संबंध में संपर्क की सहमति देता/देती हूँ।",submit:"यात्रा अनुरोध भेजें",reference:"संदर्भ नंबर",code:"सुरक्षित कोड",check:"स्थिति जाँचें",other:"पुरानी बुकिंग: ग्राहक पोर्टल"}
 };
 const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f;}catch(_){return f;}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(_){}};
 const env=typeof getIndexEnvironment==="function"?getIndexEnvironment():"LIVE",key=k=>"rs-studio-"+env+"-"+k;
 let lang=read("rs-studio-lang","en");if(!dict[lang])lang="en";
 let config=null,media=[],packages=[],selected=new Set(),wishes=new Set(read(key("wish"),[])),recent=read(key("recent"),[]),type="all",filters={},session=null,loading=true,loadError="",hasSearched=false,catalogueFromHub=false;
 const t=k=>dict[lang][k]||dict.en[k]||k;
 // Presentation-only labels. Existing catalogue and request payloads are unchanged.
 const ui={
  en:{contact:"Contact details",journey:"Your journey",preferences:"Travellers & preferences",optional:"Optional",detailed:"Detailed custom request + secure tracking code",quick:"Open holiday enquiry",verify:"Check a secure custom enquiry",checking:"Checking status…",submitting:"Submitting…",requestHint:"Fill in your holiday preferences. After submitting, keep the reference and secure tracking code private."},
  ta:{contact:"தொடர்பு விவரங்கள்",journey:"உங்கள் பயணம்",preferences:"பயணிகள் மற்றும் விருப்பங்கள்",optional:"விருப்பத்திற்கேற்ப",detailed:"விரிவான பயணக் கோரிக்கை மற்றும் பாதுகாப்பு குறியீடு",quick:"பயண விசாரணையைத் திற",verify:"பாதுகாப்பான கோரிக்கையைச் சரிபார்",checking:"நிலையைச் சரிபார்க்கிறது…",submitting:"சமர்ப்பிக்கிறது…",requestHint:"பயண விருப்பங்களை நிரப்புங்கள். அனுப்பிய பின் குறிப்பு எண்ணையும் பாதுகாப்பு குறியீட்டையும் தனிப்பட்டதாக வைத்திருங்கள்."},
  hi:{contact:"संपर्क विवरण",journey:"आपकी यात्रा",preferences:"यात्री और प्राथमिकताएँ",optional:"वैकल्पिक",detailed:"विस्तृत अनुरोध और सुरक्षित ट्रैकिंग कोड",quick:"यात्रा पूछताछ खोलें",verify:"सुरक्षित पूछताछ की स्थिति देखें",checking:"स्थिति जाँची जा रही है…",submitting:"भेजा जा रहा है…",requestHint:"अपनी यात्रा की प्राथमिकताएँ भरें। अनुरोध भेजने के बाद संदर्भ और सुरक्षित ट्रैकिंग कोड निजी रखें।"}
 };
 const u=k=>ui[lang]?.[k]||ui.en[k]||k;
 function uiLabel(tag,cls,key){const n=e(tag,cls,u(key));n.setAttribute("data-rst-copy",key);return n;}
 function icon(name){const n=e("i","fa-solid "+name);n.setAttribute("aria-hidden","true");return n;}
 function themedHeading(title,sub,symbol){
  const h=e("div","rst-heading rst-theme-heading"),badge=e("span","rst-theme-icon"),copy=e("div","rst-heading-copy");
  badge.append(icon(symbol));copy.append(e("h2","",title));if(sub)copy.append(e("p","",sub));h.append(badge,copy);return h;
 }
 // Play once per section; content stays visible even without an observer.
 function animateExplorer(){if(!host||typeof IntersectionObserver!=="function"||window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)return;
  try{const observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){entry.target.classList.add("rst-entered");observer.unobserve(entry.target);}}},{threshold:.12});
   for(const id of ["rstFinder","rsStudioCustom","rsStudioTrack","rstFAQ"]){const n=$(id);if(n)observer.observe(n);}
  }catch(_){}
 }
 const host=$("rsStudio"),detail=$("rsStudioPackagePage");
 if(!host&&!detail)return;if(host)host.lang=lang;
 // Keep the original homepage counter targets as the business-supplied baseline.
 const originalMetrics=Array.from(document.querySelectorAll("[data-rs-metric]")).map(card=>{
   const el=card.querySelector(".rs-refresh-counter");
   return el?{el,key:card.dataset.rsMetric,target:el.dataset.target,suffix:el.dataset.suffix,final:el.querySelector(".rs-refresh-final")?.textContent}:null;
 }).filter(Boolean);
 function link(label,href,cls="rst-btn rst-secondary"){const a=e("a",cls,label);a.href=S.navigation(href);return a;}
 function track(event,p){try{if(!config?.analytics||sessionStorage.getItem("rs-studio-analytics")!=="yes")return;session=session||sessionStorage.getItem("rs-studio-session")||S.id();sessionStorage.setItem("rs-studio-session",session);S.post("studioEvent",{event,slug:p?slug(p):"all",session}).catch(()=>{});}catch(_){}}
 function viewed(p){const k=slug(p);recent=[k,...recent.filter(x=>x!==k)].slice(0,8);save(key("recent"),recent);track("package_view",p);if(host)renderSaved();}
 function wa(p){track("whatsapp_click",p);const n=config?.contact?.phone||"918148610567";window.open("https://wa.me/"+n+"?text="+encodeURIComponent("Hi RanSan Travels, I am interested in "+p.package_name+". "+S.publicRoute(p)),"_blank","noopener");}
 function useEnquiry(p){if(typeof rsOpenLeadPopup==="function"){rsOpenLeadPopup(p);return;}location.href=S.home("rsStudioCustom","studioPackage="+encodeURIComponent(slug(p)));}
 function openDetails(p){viewed(p);if(typeof rsOpenPackageModal==="function"){rsOpenPackageModal(p);return;}if(detail){$("rstPageItinerary")?.scrollIntoView({behavior:"smooth"});return;}location.href=S.route(p,config);}
 function card(p){const item=e("article","rst-card"),photo=e("img","rst-photo");photo.src=image(p.image);photo.alt=media.find(x=>x.url===p.image)?.alt||p.city+" holiday";photo.loading="lazy";photo.addEventListener("error",()=>{if(!photo.dataset.fallback){photo.dataset.fallback="1";photo.src=S.image(S.logo);}});
 const overlay=e("div","rst-card-body");const tags=e("div","rst-tags");tags.append(e("span","rst-tag",p.package_type||"Holiday"),e("span","rst-tag violet",p.theme||"Travel"));
 const h=e("h3","",p.package_name),meta=e("p","rst-meta",p.days+" / "+p.nights+" • "+p.city),cost=e("strong","rst-price",price(p)),basisText=e("small","rst-muted",basis(p)+" · airfare/train excluded unless quoted");
 const actions=e("div","rst-actions");actions.append(button(t("view"),()=>openDetails(p)),link("Back to Holiday Desk",S.home("package")),button(t("brochure"),()=>S.brochure(p,config),"rst-btn rst-secondary"),button(t("share"),()=>wa(p),"rst-btn rst-green"),button(t("enquire"),()=>useEnquiry(p),"rst-btn rst-green"));
 const controls=e("div","rst-actions"),heart=button(wishes.has(slug(p))?"♥ "+t("wishlist"):"♡ "+t("wishlist"),()=>{const k=slug(p);wishes.has(k)?wishes.delete(k):wishes.add(k);save(key("wish"),[...wishes]);renderResults();renderSaved();if(host)renderFeatured();else heart.textContent=wishes.has(k)?"♥ "+t("wishlist"):"♡ "+t("wishlist");},"rst-btn rst-secondary"),compare=button(selected.has(slug(p))?"✓ "+t("compare"):"+ "+t("compare"),()=>{const k=slug(p);if(selected.has(k))selected.delete(k);else if(selected.size<3)selected.add(k);else{setNotice("Compare up to three packages.");return;}renderResults();renderCompare();if(host)renderFeatured();},"rst-btn rst-secondary");
 heart.setAttribute("aria-pressed",String(wishes.has(slug(p))));compare.setAttribute("aria-pressed",String(selected.has(slug(p))));controls.append(heart);if(host)controls.append(compare);
 overlay.append(tags,h,meta,cost,basisText,actions,controls);item.append(photo,overlay);return item;}
 function setNotice(v){const n=$("rstNotice");if(n)n.textContent=v;}
 function heading(title,sub){const n=e("div","rst-heading");n.append(e("h2","",title));if(sub)n.append(e("p","",sub));return n;}
 function field(label,control){const n=e("label","rst-field");n.append(e("span","",label),control);return n;}
 function sel(options,value){const n=e("select");for(const [v,l] of options){const o=e("option","",l);o.value=v;n.append(o);}n.value=value||"";return n;}
 function input(type,name,placeholder="",value=""){const n=e("input");n.type=type;n.name=name;n.placeholder=placeholder;n.value=value;return n;}
 function packageType(p){const value=norm(p.package_type);if(value==="domestic"||value==="international")return value;return typeof rsPackageTypeForFilter==="function"?rsPackageTypeForFilter(p):value;}
 function eligible(){return packages.filter(p=>type==="all"||packageType(p)===type);}
 function matching(){return packages.filter(p=>S.matches(p,{...filters,type},packageType));}
 function renderResults(){const out=$("rstResults");if(!out)return;out.replaceChildren();
  const find=$("rstFind");if(find)find.disabled=loading;
  if(loading){setNotice("Loading current holiday packages…");return;}
  if(loadError){setNotice(loadError);return;}
  if(!hasSearched){setNotice(eligible().length+" packages available · choose preferences and search the Travel Booking Hub.");return;}
  const matched=matching();
  setNotice(matched.length+" matching "+(matched.length===1?"package":"packages")+" in the Travel Booking Hub"+(filters.people?" · non-group prices require a traveller-specific quote":""));
  out.append(button("View matching packages in Booking Hub",()=>goToHub(false),"rst-btn rst-secondary"));
 }
 function goToHub(apply=true){
  if(typeof rsApplyExplorerFilters!=="function"){setNotice("The Travel Booking Hub could not be initialized. Refresh the page and try again.");return;}
  if(apply)rsApplyExplorerFilters({...filters,type},packages);
  const panel=$("rsPanel2"),target=$("rstHubFilterNotice")||$("package");
  if(panel&&!panel.classList.contains("open")){
   const trigger=document.querySelector('[aria-controls="rsPanel2"]');if(trigger)trigger.click();else if(typeof rsToggleV3==="function")rsToggleV3(2);
  }
  const scroll=()=>{const node=target&&!target.hidden?target:$("package");if(node){node.scrollIntoView({block:"start",behavior:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});}};
  if(typeof window.requestAnimationFrame==="function")window.requestAnimationFrame(scroll);else scroll();
 }
 function showResults(){hasSearched=true;renderResults();goToHub();}
 function resetFinder(){hasSearched=false;filters={};type="all";renderFinder();renderResults();}
 function syncHubTools(){
  const toolbar=$("rstHubTools");if(!toolbar)return;
  toolbar.replaceChildren();
  for(const [label,n,target] of [[t("compare"),selected.size,"rstCompare"],[t("wishlist"),wishes.size,"rstWishlist"],[t("recent"),recent.length,"rstRecent"]]){
   if(n)toolbar.append(button(label+" ("+n+")",()=>$(target)?.scrollIntoView({block:"start",behavior:"smooth"}),"rst-hub-tool"));
  }
  toolbar.hidden=!toolbar.children.length;
  document.querySelectorAll("#rsPackageContainer .rst-hub-card-tools").forEach(row=>{
   const k=row.dataset.packageSlug,w=row.querySelector('[data-rst-action="wishlist"]'),c=row.querySelector('[data-rst-action="compare"]');
   if(w){w.textContent=(wishes.has(k)?"♥ ":"♡ ")+t("wishlist");w.setAttribute("aria-pressed",String(wishes.has(k)));}
   if(c){c.textContent=(selected.has(k)?"✓ ":"+ ")+t("compare");c.setAttribute("aria-pressed",String(selected.has(k)));}
  });
 }
 function attachHubCards(rows){
  if(!host||!Array.isArray(rows))return;
  const cards=Array.from(document.querySelectorAll("#rsPackageContainer .rs-package-card"));
  cards.forEach((node,i)=>{
   const p=rows[i],body=node.querySelector(".rs-card-body-v3");if(!p||!body)return;
   const previous=body.querySelector(".rst-hub-card-tools");if(previous)previous.remove();
   const row=e("div","rst-hub-card-tools");row.dataset.packageSlug=slug(p);
   const href=link("Package page",S.route(p),"rst-hub-tool");
   const brochure=button(t("brochure"),()=>S.brochure(p,config),"rst-hub-tool");
   const heart=button(t("wishlist"),()=>{const k=slug(p);wishes.has(k)?wishes.delete(k):wishes.add(k);save(key("wish"),[...wishes]);renderSaved();syncHubTools();},"rst-hub-tool");heart.setAttribute("data-rst-action","wishlist");
   const compare=button(t("compare"),()=>{const k=slug(p);if(selected.has(k))selected.delete(k);else if(selected.size<3)selected.add(k);else{const status=$("rstHubCompareStatus");if(status)status.textContent="Compare up to three packages. Deselect one first.";return;}const status=$("rstHubCompareStatus");if(status)status.textContent="";renderCompare();syncHubTools();},"rst-hub-tool");compare.setAttribute("data-rst-action","compare");
   const share=button(t("share"),()=>wa(p),"rst-hub-tool rst-hub-share");row.append(href,brochure,heart,compare,share);body.append(row);
  });syncHubTools();
 }
 function renderFinder(){const container=$("rstFinder");container.replaceChildren();container.append(themedHeading(t("title"),t("sub"),"fa-compass"));
  const types=e("div","rst-tabs");for(const k of ["all","domestic","international"]){const b=button(t(k),()=>{if(type===k)return;type=k;hasSearched=false;renderFinder();renderResults();},"rst-tab"+(type===k?" active":""));b.setAttribute("aria-pressed",String(type===k));types.append(b);}container.append(types);
  const form=e("form","rst-fields rst-finder-fields");const scope=eligible(),unique=key=>[...new Set(scope.map(p=>norm(p[key])).filter(Boolean))].sort();
  const choices=(key)=>[["",t("select")],...unique(key).map(v=>[v,scope.find(p=>norm(p[key])===v)[key]])];
  const items=[["destination",t("destination"),choices("city")],["budget",t("budget"),[["",t("select")],...["15000","30000","50000","100000"].map(v=>[v,S.money(v)])]],["days",t("duration"),[["",t("select")],...["3","5","7","14"].map(v=>[v,v+" days"])]],["people",t("travellers"),[["",t("select")],...["1","2","3","4","5","6","8","10"].map(v=>[v,v])]],["theme",t("theme"),choices("theme")]];
  const controls={};
  for(const [k,label,opts] of items){
   // A destination or theme from the previous trip type must never leave a stale invisible filter selected.
   if(!opts.some(([v])=>v===filters[k]))filters[k]="";
   const n=sel(opts,filters[k]);n.name=k;controls[k]=n;n.addEventListener("change",()=>{filters[k]=n.value;hasSearched=false;renderResults();});form.append(field(label,n));
  }
  const find=e("button","rst-btn rst-primary",t("find"));find.type="submit";find.id="rstFind";find.disabled=loading;
  const actions=e("div","rst-finder-actions");actions.append(find,button("Clear filters",()=>{if(typeof rsResetPackageFilters==="function")rsResetPackageFilters();resetFinder();},"rst-btn rst-secondary"));form.append(actions);
  form.addEventListener("submit",ev=>{ev.preventDefault();for(const [k,n] of Object.entries(controls))filters[k]=n.value||"";showResults();});container.append(form);
  const featured=e("div","rst-featured-shortcuts");featured.id="rstFeatured";container.append(featured);renderFeatured();
 }
 function renderFeatured(){const out=$("rstFeatured");if(!out)return;out.replaceChildren();const ids=config?.featured||Object.keys(S.featured),seen=new Set(),row=e("div","rst-shortcuts");
  for(const id of ids){const p=packages.find(p=>slug(p)===id)||packages.find(p=>norm(p.city)===id);if(!p||seen.has(norm(p.city)))continue;seen.add(norm(p.city));
   row.append(button(p.city,()=>{type=["domestic","international"].includes(packageType(p))?packageType(p):"all";filters={destination:norm(p.city)};renderFinder();showResults();},"rst-shortcut"));
  }
  if(row.children.length)out.append(e("span","rst-shortcut-label",t("featured")),row);
 }
 function renderCompare(){const out=$("rstCompare");out.replaceChildren();if(!selected.size){syncHubTools();return;}out.append(heading(t("compare")+" ("+selected.size+"/3)"));const table=e("table","rst-compare-table"),p=packages.filter(p=>selected.has(slug(p)));for(const [label,fn] of [["Package",x=>x.package_name],["Price",x=>price(x)+" "+basis(x)],["Duration",x=>x.days+" / "+x.nights],["Hotel",x=>config?.seo?.pages?.find(i=>i.slug===slug(x))?.hotel||"Confirm hotel in quotation"],["Inclusions",x=>x.included||x.includes||"Request details"],["Tour type",x=>x.theme]]){const tr=e("tr");tr.append(e("th","",label));p.forEach(x=>tr.append(e("td","",fn(x))));table.append(tr);}const wrap=e("div","rst-scroll");wrap.append(table);out.append(wrap,button("Clear comparison",()=>{selected.clear();renderCompare();renderResults();syncHubTools();},"rst-btn rst-secondary"));}
 function renderSaved(){for(const [name,collection,label] of [["rstWishlist",wishes,t("wishlist")],["rstRecent",recent,t("recent")]]){const out=$(name);if(!out)continue;out.replaceChildren();const list=packages.filter(p=>[...collection].includes(slug(p)));if(!list.length)continue;out.append(heading(label));const row=e("div","rst-saved");list.forEach(p=>{const b=button(p.package_name,()=>openDetails(p),"rst-btn rst-secondary");row.append(b);});out.append(row,button("Clear",()=>{if(name==="rstWishlist"){wishes.clear();save(key("wish"),[]);}else{recent=[];save(key("recent"),[]);}renderSaved();renderResults();syncHubTools();},"rst-btn rst-secondary"));}syncHubTools();}
 function renderFAQ(out){if(!out||(!config&&detail))return;
  const opened=new Set(Array.from(out.querySelectorAll(".rst-faq")).filter(n=>n.open).map(n=>n.querySelector("summary")?.textContent));
  out.replaceChildren(out.id==="rstFAQ"?themedHeading(t("faq"),"","fa-circle-question"):heading(t("faq")));
  const faq=config?.faq||[],filtered=faq.filter(f=>f.lang===lang);
  const chosen=filtered.length?filtered:faq.filter(f=>f.lang==="en");
  const groups=new Map();for(const f of chosen){const category=f.category||"General";if(!groups.has(category))groups.set(category,[]);groups.get(category).push(f);}
  for(const [category,items] of groups){if(out.id==="rstFAQ"&&groups.size>1)out.append(e("h3","rs11-faq-category",category));for(const f of items){const d=e("details","rst-faq"),summary=e("summary","",f.q);d.open=opened.has(f.q);d.append(summary,e("p","",f.a));out.append(d);}}
 }
 function applyPublicConfig(){if(!config)return;window.RanSanStudioContact=config.contact;
 document.querySelectorAll("a[href]").forEach(a=>{const href=String(a.getAttribute("href")||"");if(/^tel:\+?918148610567$/i.test(href))a.href="tel:+"+config.contact.phone;else if(/^mailto:support@ransantravels\.com$/i.test(href))a.href="mailto:"+config.contact.email;else if(/^https:\/\/wa\.me\/918148610567(?:[?/]|$)/i.test(href))a.href=href.replace("918148610567",config.contact.phone);});
 const customSubmit=$("rstCustomSubmit");if(customSubmit){const gateClosed=env==="LIVE"&&!config.liveEnquiries;customSubmit.disabled=gateClosed||customSubmit.getAttribute("aria-busy")==="true";const note=$("rstCustomGate"),advanced=$("rstAdvancedCustom");if(advanced){advanced.hidden=gateClosed;if(gateClosed)advanced.open=false;}if(note)note.textContent=gateClosed?"For personalised holidays, use the existing enquiry form. Secure online custom requests are not enabled yet.":"";}if(!detail){const seo=config.seo;document.title=seo.title;for(const [selector,value] of [['meta[name="description"]',seo.description],['meta[property="og:title"]',seo.title],['meta[property="og:description"]',seo.description],['meta[property="og:image"]',S.publicImage(seo.image)],['meta[name="twitter:title"]',seo.title],['meta[name="twitter:description"]',seo.description],['meta[name="twitter:image"]',S.publicImage(seo.image)]]){document.querySelector(selector)?.setAttribute("content",value);}}
 // The original, business-supplied cards stay visible. Only a verified
 // published Studio configuration overrides their original numerical targets.
 document.documentElement.classList.toggle("rst-unverified",!config.stats?.verified);
 for(const metric of originalMetrics){
  const {el,key}=metric;if(!["travelers","fleet","reviews"].includes(key))continue;
  const verified=config.stats?.verified&&Number.isFinite(Number(config.stats[key]));
  const target=verified?String(config.stats[key]):metric.target,suffix=verified?(key==="reviews"?"%":"+") : metric.suffix;
  el.dataset.target=target;el.dataset.suffix=suffix;
  const f=el.querySelector(".rs-refresh-final");if(f)f.textContent=verified?Number(target).toLocaleString("en-IN")+suffix:metric.final;
 }
 window.RanSanStatistics?.init();
 if(config.stats?.verified)document.querySelectorAll("[data-rst-verified-claim=travelers]").forEach(n=>n.textContent=Number(config.stats.travelers).toLocaleString("en-IN")+"+ Happy Travelers");
 const banner=$("rstCampaign");if(banner){banner.replaceChildren();for(const c of config.campaigns||[]){const row=e("div","rst-campaign");row.append(e("strong","",c.title),e("p","",c.message));if(c.link)row.append(link("Explore offer",c.link));banner.append(row);}}
 // The homepage already contains full location and footer contact sections.
 const contact=detail&&$("rstContact");if(contact){contact.replaceChildren(e("p","",config.contact.locations+" · "+config.contact.email),link("WhatsApp","https://wa.me/"+config.contact.phone,"rst-btn rst-green"));}
 }
 function custom(){
  const out=$("rsStudioCustom");out.replaceChildren(themedHeading(t("custom"),"Need a personalised itinerary? Use our existing Holiday Desk enquiry.","fa-route"));
  const quick=e("div","rst-actions rst-custom-actions"),quickButton=button(u("quick"),()=>{const q=new URLSearchParams(location.search).get("studioPackage"),p=packages.find(x=>slug(x)===q)||packages.find(x=>norm(x.city)===q);if(typeof rsOpenLeadPopup==="function")rsOpenLeadPopup(p||{customEnquiry:true,package_name:S.featured[q]||""});else location.href=S.home("package");},"rst-btn rst-primary");quickButton.setAttribute("data-rst-copy","quick");quick.append(quickButton);out.append(quick);
  const advanced=e("details","rst-disclosure");advanced.id="rstAdvancedCustom";advanced.hidden=env==="LIVE"&&!config?.liveEnquiries;advanced.append(uiLabel("summary","","detailed"));
  const form=e("form","rst-form rst-request-form"),intro=uiLabel("p","rst-request-intro","requestHint"),fields={};
  function group(key,cls,symbol){const box=e("fieldset","rst-request-group "+cls),legend=e("legend","rst-request-legend"),grid=e("div","rst-fields");legend.append(icon(symbol),uiLabel("span","",key));box.append(legend,grid);form.append(box);return grid;}
  let grid;const make=(k,control,required=true)=>{control.name=k;control.required=required;fields[k]=control;const label=field(t(k),control);if(required)label.classList.add("rst-required");else if(k==="requires"){label.children[0].append(uiLabel("small","rst-optional","optional"));}grid.append(label);};
  form.append(intro);grid=group("contact","rst-group-contact","fa-address-card");
  make("name",input("text","name"));fields.name.autocomplete="name";make("phone",input("tel","phone","+91"));fields.phone.autocomplete="tel";
  grid=group("journey","rst-group-journey","fa-map-location-dot");
  make("departure",input("text","departure"));make("destination",input("text","destination"));make("start",input("date","start"));make("end",input("date","end"));
  grid=group("preferences","rst-group-preferences","fa-people-group");
  make("adults",input("number","adults","",2));fields.adults.min=1;fields.adults.max=30;make("children",input("number","children","",0));fields.children.min=0;fields.children.max=30;
  make("hotel",sel([["3-star","3-star"],["4-star","4-star"],["5-star","5-star"],["Budget","Budget"],["Flexible","Flexible"]],"3-star"));
  make("transport",sel([["Flight","Flight"],["Train","Train"],["Private cab","Private cab"],["Flexible","Flexible"]],"Flexible"));
  make("meals",sel([["Breakfast","Breakfast"],["All meals","All meals"],["Flexible","Flexible"]],"Flexible"));make("budget",input("number","budget","15000"));fields.budget.min=1;
  const noteGroup=e("div","rst-request-notes");grid=noteGroup;const req=e("textarea");req.rows=4;make("requires",req,false);form.append(noteGroup);
  const hidden=input("text","website");hidden.tabIndex=-1;hidden.autocomplete="off";hidden.hidden=true;const agree=input("checkbox","consent"),consent=e("label","rst-consent");agree.required=true;consent.append(agree,e("span","",t("consent")));
  const submit=e("button","rst-btn rst-primary",t("submit"));submit.type="submit";submit.id="rstCustomSubmit";submit.disabled=env==="LIVE"&&!config?.liveEnquiries;
  const feedback=e("div","rst-feedback rst-request-feedback");feedback.setAttribute("role","status");const footer=e("div","rst-request-footer");footer.append(consent,submit);form.append(hidden,footer,feedback);
  const gate=e("p","rst-muted");gate.id="rstCustomGate";if(submit.disabled)gate.textContent="For personalised holidays, use the existing enquiry form. Secure online custom requests are not enabled yet.";advanced.append(form);out.append(gate,advanced);
 let requestId,secret;let busy=false;form.addEventListener("submit",async ev=>{ev.preventDefault();if(busy||env==="LIVE"&&!config?.liveEnquiries)return;try{if(!form.reportValidity())return;requestId=requestId||S.id();secret=secret||S.id();busy=true;submit.disabled=true;submit.setAttribute("aria-busy","true");feedback.dataset.state="busy";feedback.textContent=u("submitting");const data=Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value]));data.requirements=data.requires;delete data.requires;const r=await S.post("studioCustomLead",{...data,website:hidden.value,requestId,trackingCode:secret,contactConsent:agree.checked});feedback.dataset.state="success";feedback.replaceChildren(e("strong","","Enquiry submitted — "+r.bookingId),e("p","","Keep your secure tracking code private: "+secret),e("p","","WhatsApp acknowledgement: "+r.acknowledgement),button("Copy reference and code",async()=>{try{await navigator.clipboard.writeText(r.bookingId+"\n"+secret);}catch(_){feedback.append(e("p","","Copy the reference and code above manually."));}}));$("rstRef").value=r.bookingId;$("rstCode").value=secret;$("rstTrackerDetails").open=true;feedback.append(button("Track this enquiry",()=>{$("rstTrackerDetails").open=true;$("rsStudioTrack").scrollIntoView({block:"start",behavior:"smooth"});},"rst-btn rst-secondary"));form.reset();requestId=secret=null;}catch(err){feedback.dataset.state="error";feedback.textContent=err.message+" If the request timed out, retry the same form rather than submitting another enquiry.";}finally{busy=false;submit.removeAttribute("aria-busy");submit.disabled=env==="LIVE"&&!config?.liveEnquiries;}});
 const q=new URLSearchParams(location.search).get("studioPackage");if(q){const p=packages.find(p=>slug(p)===q);if(p)fields.destination.value=p.package_name;else if(S.featured[q])fields.destination.value=S.featured[q];}
 }
 function trackingTimeline(status){
  const wrap=e("div","rs11-timeline"),list=e("ol","");
  const normalized=norm(status),stages=["Enquiry received","Requirements / follow-up","Quotation or payment preparation","Booking confirmed","Journey completed"];
  const current={new:0,processing:1,"follow up":1,called:1,"whatsapp sent":1,"proposal pending":2,"payment pending":2,"driver pending":2,confirmed:3,completed:4}[normalized];
  wrap.append(e("strong","","Current status: "+status));
  if(current!==undefined){for(const [i,label] of stages.entries()){const item=e("li",i===current?"current":i===0?"recorded":"pending",label);if(i===current)item.setAttribute("aria-current","step");list.append(item);}wrap.append(list,e("small","","The highlighted step reflects your recorded status; other steps are indicative."));}
  return wrap;
 }
 function tracker(){
  const out=$("rsStudioTrack");out.replaceChildren(themedHeading(t("track"),"Existing bookings and new secure custom requests use different verification.","fa-shield-halved"));
  const details=e("details","rst-disclosure");details.id="rstTrackerDetails";details.append(uiLabel("summary","","verify"),e("p","rst-muted rst-tracker-hint","Enter the PKG reference and 32-character private code displayed after submitting the detailed custom request. Ordinary Holiday Desk enquiries do not receive this code."));
  const form=e("form","rst-fields rst-tracker-form"),ref=input("text","reference","PKG…"),code=input("password","code","32-character code");
  ref.id="rstRef";code.id="rstCode";ref.required=code.required=true;ref.autocapitalize="characters";ref.spellcheck=false;code.spellcheck=false;code.autocomplete="off";
  const b=e("button","rst-btn rst-primary",t("check"));b.type="submit";const status=e("p","rst-feedback");status.setAttribute("role","status");form.append(field(t("reference"),ref),field(t("code"),code),b,status);
  form.addEventListener("submit",async ev=>{ev.preventDefault();if(b.disabled)return;b.disabled=true;b.setAttribute("aria-busy","true");status.dataset.state="busy";status.textContent=u("checking");try{const r=await S.post("studioTrack",{reference:ref.value.trim().toUpperCase(),code:code.value.trim()});status.dataset.state="success";status.replaceChildren(trackingTimeline(r.status));}catch(err){status.dataset.state="error";status.textContent=err.message;}finally{b.disabled=false;b.removeAttribute("aria-busy");}});
  details.append(form);const portal=link(t("other"),S.pagePath(env==="TEST"?"customer-test.html":"customer.html"),"rst-btn rst-secondary rst-portal-link");out.append(portal,details);
 }
 function language(container,rerender){const n=sel([["en","English"],["ta","தமிழ்"],["hi","हिन्दी"]],lang);n.setAttribute("aria-label","Language");n.addEventListener("change",()=>{lang=n.value;save("rs-studio-lang",lang);if(host)host.lang=lang;rerender();});container.append(n);}
 function mount(){host.replaceChildren();const bar=e("div","rst-top");bar.append(e("div","rst-brand","RanSan Holiday Explorer"));language(bar,()=>{renderFinder();renderResults();renderFeatured();renderCompare();renderSaved();attachHubCards(window.RanSanStudioHubPackages);renderFAQ($("rstFAQ")); // don't destroy partially completed custom / tracking forms
 for(const [id,head] of [["rsStudioCustom","custom"],["rsStudioTrack","track"]]){
  const sec=$(id);if(!sec)continue;const h=sec.querySelector("h2");if(h)h.textContent=t(head);
  sec.querySelectorAll(".rst-field").forEach(label=>{const control=label.querySelector("input,select,textarea");if(control){const k=control.name;const span=label.querySelector("span");if(span&&dict[lang][k]){span.textContent=t(k);if(k==="requires")span.append(uiLabel("small","rst-optional","optional"));}}});
  const submit=sec.querySelector('button[type="submit"]');if(submit)submit.textContent=t(id==="rsStudioCustom"?"submit":"check");
  const agree=sec.querySelector(".rst-consent span");if(agree)agree.textContent=t("consent");
  sec.querySelectorAll("[data-rst-copy]").forEach(n=>n.textContent=u(n.getAttribute("data-rst-copy")));
  const portal=sec.querySelector(".rst-portal-link");if(portal)portal.textContent=t("other");
 }});
 host.append(bar);for(const [id,cls] of [["rstCampaign",""],["rstFinder","rst-panel rst-themed rst-theme-finder"],["rstNotice","rst-results-notice"],["rstResults","rst-result-actions"],["rstCompare","rst-panel rst-compare"],["rstWishlist","rst-section"],["rstRecent","rst-section"],["rsStudioCustom","rst-panel rst-themed rst-theme-custom"],["rsStudioTrack","rst-panel rst-themed rst-theme-track"],["rstFAQ","rst-panel rst-themed rst-theme-faq"]]){const n=e("section",cls);n.id=id;host.append(n);}
 $("rstNotice").setAttribute("role","status");$("rstNotice").setAttribute("tabindex","-1");renderFinder();renderFeatured();renderResults();renderCompare();renderSaved();custom();tracker();renderFAQ($("rstFAQ"));animateExplorer();if(location.hash==="#rsStudioCustom")window.requestAnimationFrame?.(()=>$("rsStudioCustom")?.scrollIntoView({block:"start"}));
 const analytics=e("div","rst-privacy");analytics.append(e("span","","Optional anonymous visit and package interaction counts (no contact details)."),button("Allow analytics",()=>{try{sessionStorage.setItem("rs-studio-analytics","yes");track("visit");analyticsStatus.textContent="Analytics allowed for this session.";}catch(_){analyticsStatus.textContent="Browser storage is unavailable. Analytics remains disabled.";}},"rst-btn rst-secondary"),button("Decline",()=>{try{sessionStorage.setItem("rs-studio-analytics","no");}catch(_){}analyticsStatus.textContent="Analytics disabled."},"rst-btn rst-secondary"));const analyticsStatus=e("span","rst-muted");analytics.append(analyticsStatus);host.append(analytics);
  for(const [slot,id] of [["rs11CampaignSlot","rstCampaign"],["rs11TrackSlot","rsStudioTrack"],["rs11FaqSlot","rstFAQ"]]){const x=$(slot),node=$(id);if(x&&node)x.append(node);}
  $("rs11PrivacySlot")?.append(analytics);
  if($("rs11TrackSlot")){const advanced=e("details","rs11-advanced-finder");advanced.append(e("summary","","Advanced package finder"));const f=$("rstFinder");if(f){f.before(advanced);advanced.append(f,$("rstNotice"),$("rstResults"));}}
  if(location.hash==="#rsStudioCustom"&&window.RanSanHomeV11)window.RanSanHomeV11.action("custom");
  if(["#rsStudioTrack","#rstFAQ"].includes(location.hash))window.requestAnimationFrame?.(()=>$(location.hash.slice(1))?.scrollIntoView({block:"start"}));
  applyPublicConfig();track("visit");}
 function page(){const key=detail.dataset.slug||new URLSearchParams(location.search).get("package");const p=packages.find(p=>slug(p)===key)||packages.find(p=>norm(p.city)===key);const live=$("rstPageLive");if(!live)return;live.replaceChildren();if(p){viewed(p);const quote=detail.querySelector(".rst-actions .rst-primary");if(quote)quote.href=S.home("rsStudioCustom","studioPackage="+encodeURIComponent(slug(p)));const meta=config?.seo?.pages?.find(x=>x.slug===slug(p));const itineraryHead=heading("Itinerary");itineraryHead.id="rstPageItinerary";live.append(card(p),itineraryHead,...lines(p.itinerary).map((x,i)=>e("p","rst-day","Day "+(i+1)+" · "+x)),heading("Inclusions"),e("p","",p.included||p.includes||"Confirm in final quotation"),heading("Exclusions"),e("p","",p.excluded||"Confirm in final quotation"));if(meta?.title)document.title=meta.title;
 if(meta){for(const [selector,val] of [['meta[name="description"]',meta.description],['meta[property="og:title"]',meta.title],['meta[property="og:description"]',meta.description],['meta[property="og:image"]',meta.image?S.publicImage(meta.image):""]])if(val)document.querySelector(selector)?.setAttribute("content",val);}}else if(!detail.dataset.service)live.append(e("p","rst-feedback","No active matching package is currently published. Ask our team for a custom quotation."),link("Request a custom holiday",S.home("rsStudioCustom"),"rst-btn rst-primary"));renderFAQ($("rstPageFaq"));applyPublicConfig();}
 // Receive the same active data as the existing booking hub. Render as
 // soon as that response arrives; SEO/FAQ configuration must not block search.
 function receiveCatalogue(rows,fromHub=false){
  if(!Array.isArray(rows))throw Error("Invalid catalogue response");
  packages=rows.filter(p=>p&&typeof p==="object"&&p.package_name&&norm(p.status)!=="hide");
  if(fromHub)catalogueFromHub=true;loading=false;loadError="";
  if(host){renderFinder();renderResults();renderCompare();renderSaved();attachHubCards(window.RanSanStudioHubPackages);const q=new URLSearchParams(location.search).get("studioPackage"),pkg=packages.find(x=>slug(x)===q);if(pkg||S.featured[q]){const dest=$("rsStudioCustom")?.querySelector('[name="destination"]');if(dest&&!dest.value)dest.value=pkg?pkg.package_name:S.featured[q];}}else page();
 }
 window.addEventListener("rs:studio-packages",ev=>{if(Array.isArray(ev.detail))receiveCatalogue(ev.detail,true);});
 window.addEventListener("rs:studio-hub-rendered",ev=>attachHubCards(ev.detail));
 window.addEventListener("rs:studio-hub-filter-reset",()=>{if(host)resetFinder();});
 window.addEventListener("rs:studio-package-view",ev=>{if(ev.detail)viewed(ev.detail);});
 window.addEventListener("rs:studio-whatsapp",()=>track("whatsapp_click"));
 document.addEventListener("click",ev=>{const a=ev.target?.closest?.("a[href]");if(a&&/^https:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(a.href))track("whatsapp_click");});
 // The public snapshot also drives reviews. A failed component must not suppress
 // the remaining parts of the homepage or leave the loading message in place.
 let reading=false,queued=false,loadedAt=0,reviewOK=false;
 function failedReviews(){
  const status=$("rs11ReviewSummary"),retry=$("rs14RetryReviews");
  if(status){status.hidden=false;status.textContent=reviewOK?"The latest reviews could not be refreshed.":"Traveler reviews are temporarily unavailable."}
  if(retry)retry.hidden=false;
 }
 function receiveConfig(r){
  if(!r?.config || (r.env&&r.env!==env))throw Error("Invalid Studio snapshot");
  if(host&&window.RanSanHomeV11){
   try{window.RanSanHomeV11.updatePublic(r);reviewOK=true;const status=$("rs11ReviewSummary");
    if(status&&$("rs11ReviewCards")?.children.length)status.hidden=true;
   }catch(err){failedReviews();console.warn("Review display could not refresh.",err)}
  }
  const changed=JSON.stringify(config)!==JSON.stringify(r.config);config=r.config;media=r.media||[];
  if(!changed)return;
  if(host){applyPublicConfig();renderFAQ($("rstFAQ"));renderFeatured();track("visit");}else if(!loading)page();
 }
 async function loadPublic(){
  if(reading){queued=true;return}
  reading=true;
  const retry=$("rs14RetryReviews");if(retry)retry.disabled=true;
  let timer;
  try{
   const deadline=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("Studio timed out")),25000)});
   const r=await Promise.race([S.get("studioPublic"),deadline]);
   if(!r?.config||(r.env&&r.env!==env))throw Error("Studio content missing");
   loadedAt=Date.now();
   try{receiveConfig(r)}catch(e){console.warn("Website content could not refresh.",e)}
  }catch(_){if(host)failedReviews()}
  finally{clearTimeout(timer);reading=false;if(retry)retry.disabled=false;if(queued){queued=false;loadPublic()}}
 }
 // Begin the request independently of the Holiday Desk's rendering.
 loadPublic();
 if(host){
  setInterval(()=>{if(!document.hidden)loadPublic()},60000);
  $("rs14RetryReviews")?.addEventListener("click",loadPublic);
  window.addEventListener("storage",ev=>{if(ev.key==="rs-studio-published-"+env)loadPublic()});
  document.addEventListener?.("visibilitychange",()=>{if(!document.hidden&&Date.now()-loadedAt>5000)loadPublic()});
  window.addEventListener("pageshow",ev=>{if(ev.persisted)loadPublic()});
  mount();attachHubCards(window.RanSanStudioHubPackages);
 }
 S.get("getTourPackages").then(r=>{if(!catalogueFromHub)receiveCatalogue(r.data);}).catch(()=>{if(loading){loading=false;loadError="Catalogue unavailable. Please refresh or contact RanSan Travels.";if(host){renderFinder();renderResults();}else page();}});
})();
