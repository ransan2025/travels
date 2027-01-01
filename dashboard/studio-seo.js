/* Static SEO exporter. Deploy the generated ZIP to your website root.
   It never includes private supplier, contact-consent, quote or analytics records. */
(function(){"use strict";
 const S=window.RanSanStudio;if(!S)return;
 const {esc,slug,lines,site,logo}=S;
 // Public canonicals and sitemap.xml always use the live domain.
 // HTML navigation/assets use the exported file's directory depth.
 function relativePath(raw,prefix=""){
  let path=String(raw||"").replace(/^\/+/, "");
  if(!path||/^[?#]/.test(path))path="index.html"+path;
  if(/^(privacy-policy|terms-and-conditions)\/?$/.test(path))return prefix+path.replace(/\/$/,"")+"/index.html";
  if(/^(?:packages\/[^/]+|car-rental-chennai|airport-transfer-chennai)\/$/.test(path))path+="index.html";
  return prefix+path;
 }
 function relativeHTML(html,prefix=""){
  return html.replace(/(href|src)="(\/(?!\/)[^"]*)"/g,(_,attr,path)=>attr+'="'+relativePath(path,prefix)+'"')
   .replace(/src="https:\/\/travels\.ransangroups\.com\/(asset\/[^"]*)"/g,(_,path)=>'src="'+prefix+path+'"');
 }
 function localFileSelection(){
  return new Promise((resolve,reject)=>{
   const picker=document.createElement("input");picker.type="file";picker.accept=".html,text/html";picker.multiple=true;picker.hidden=true;document.body.append(picker);
   const fail=()=>{picker.remove();reject(Error("Choose the updated project index.html (and optionally sitemap.html) to export SEO pages."));};
   picker.addEventListener("cancel",fail,{once:true});
   picker.addEventListener("change",async()=>{try{const files=Array.from(picker.files||[]),index=files.find(f=>f.name.toLowerCase()==="index.html"),map=files.find(f=>f.name.toLowerCase()==="sitemap.html");if(!index)throw Error("Select the updated index.html from the project root.");resolve({html:await index.text(),sitemapHTML:map?await map.text():""});}catch(err){reject(err);}finally{picker.remove();}},{once:true});
   picker.click();
  });
 }
 async function projectSource(){
  if(S.base.protocol==="file:")return localFileSelection();
  const response=await fetch(S.localPath("index.html"),{cache:"no-store"});if(!response.ok)throw Error("Cannot read the deployed index.html. Upload the Studio update first.");
  return {html:await response.text(),sitemapHTML:null};
 }
 function faqHTML(cfg){return (cfg?.faq||[]).filter(x=>x.lang==="en").map(x=>'<details class="rst-faq"><summary>'+esc(x.q)+'</summary><p>'+esc(x.a)+'</p></details>').join("");}
 function schema(cfg,type,name,url,description,img){const graph=[{"@type":"TravelAgency","name":"RanSan Travels","url":site,"email":cfg.contact.email,"telephone":"+"+cfg.contact.phone,"areaServed":cfg.contact.locations},{"@type":"WebPage","name":name,"url":url,"description":description,"image":img},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":site+"/"},{"@type":"ListItem","position":2,"name":name,"item":url}]}];return JSON.stringify({"@context":"https://schema.org","@graph":graph}).replace(/</g,"\\u003c");}
 function page(p,cfg,opts={}){
  const key=opts.slug||slug(p),canonical=site+(opts.service?"/"+key+"/":"/packages/"+key+"/"),meta=cfg.seo.pages.find(x=>x.slug===key)||{},name=p.package_name||opts.name||"Holiday packages",title=meta.title||name+" | RanSan Travels",description=meta.description||String(p.description||"Explore holidays with RanSan Travels. Request a personalised quotation and check current prices.").slice(0,310),img=S.publicImage(meta.image||p.image||cfg.seo.image),faq=faqHTML(cfg),generic=opts.generic;
  const content='<h1>'+esc(name)+'</h1><p>'+esc(description)+'</p>'+(generic?"":'<img class="rst-photo" src="'+esc(img)+'" alt="'+esc(name)+'" loading="lazy">')+(p.days?'<p><strong>'+esc(p.days+" / "+p.nights+" · "+(p.city||""))+'</strong></p>':"")+(p.itinerary?'<section><h2>Suggested itinerary</h2>'+lines(p.itinerary).map((x,i)=>'<p class="rst-day">Day '+(i+1)+' · '+esc(x)+'</p>').join("")+'</section>':"")+(p.included||p.includes?'<h2>Inclusions</h2><p>'+esc(p.included||p.includes)+'</p>':"")+(p.excluded?'<h2>Exclusions</h2><p>'+esc(p.excluded)+'</p>':"");
  const robots=opts.generic?"noindex,follow":"index,follow,max-image-preview:large";
  return relativeHTML('<!DOCTYPE html><html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(title)+'</title><meta name="description" content="'+esc(description)+'"><meta name="robots" content="'+robots+'"><link rel="canonical" href="'+esc(canonical)+'"><link rel="icon" href="/asset/travel/ransan-logo.png"><meta property="og:type" content="website"><meta property="og:site_name" content="RanSan Travels"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(description)+'"><meta property="og:url" content="'+esc(canonical)+'"><meta property="og:image" content="'+esc(img)+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+esc(title)+'"><meta name="twitter:description" content="'+esc(description)+'"><meta name="twitter:image" content="'+esc(img)+'"><script type="application/ld+json">'+schema(cfg,"WebPage",name,canonical,description,img)+'</script><link rel="stylesheet" href="/asset/travel/studio-public.css?v=9"><script defer src="/asset/travel/config.js?v=9"></script><script defer src="/asset/travel/studio-pages.js?v=7"></script><script defer src="/asset/travel/studio-shared.js?v=9"></script><script defer src="/asset/travel/studio-public.js?v=9"></script></head><body class="rst-page-shell"><header class="rst-page-head"><img src="'+logo+'" alt="RanSan Travels"><a href="/">RanSan Travels</a><a href="/#rsStudio">All holiday packages</a><a href="/#location">Contact</a></header><main class="rst-page" id="rsStudioPackagePage"'+(generic?"":' data-slug="'+esc(key)+'"')+(opts.service?' data-service="true"':"")+'>'+content+'<p class="rst-muted">Itinerary and availability are subject to final confirmation. Airfare/train fare is excluded unless included in your final quotation.</p><div class="rst-actions"><a class="rst-btn rst-primary" href="'+(opts.service?"/#fare-calculator":"/?studioPackage="+esc(key)+"#rsStudioCustom")+'">'+(opts.service?"Get a fare estimate":"Request a quote")+'</a><a class="rst-btn rst-green" href="https://wa.me/'+esc(cfg.contact.phone)+'?text='+encodeURIComponent("Hi RanSan Travels, please share details for "+name)+'">WhatsApp enquiry</a></div><section id="rstPageLive" aria-live="polite"><p class="rst-muted">Loading current offer details…</p></section><section class="rst-panel" id="rstPageFaq"><h2>Frequently asked questions</h2>'+faq+'</section></main><footer class="rst-page-footer" id="rstContact">'+esc(cfg.contact.locations)+' · '+esc(cfg.contact.email)+'</footer></body></html>',opts.service?'../':'../../');
 }
 const services=[
  {slug:"car-rental-chennai",name:"Car Rental in Chennai",description:"Book private car rental, city rides and outstation trips with RanSan Travels in Porur, Chennai. Choose your preferred vehicle and request a fare estimate."},
  {slug:"airport-transfer-chennai",name:"Chennai Airport Transfers",description:"Arrange private airport pickup and drop with RanSan Travels in Chennai. Share your flight details, preferred vehicle, passengers and pickup time for a confirmed quotation."}
 ];
 function sitemap(urls){return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(x=>"  <url><loc>"+esc(x)+"</loc></url>").join("\n")+"\n</urlset>\n";}
 // Sitemap cards are generated from the exact published package rows.
 // Home action links use explicit service routes, never hidden/inactive anchors.
 const sitemapCore=[
  ["Home","Homepage and travel desk","index.html#home","⌂","blue"],
  ["Flight tickets","Open the Flight enquiry form","index.html?service=air#services","✈","blue"],
  ["Train tickets","Open the Train enquiry form","index.html?service=train#services","🚆","teal"],
  ["Bus tickets","Open the Bus enquiry form","index.html?service=bus#services","🚌","amber"],
  ["Domestic holidays","Browse Indian destinations","index.html?service=domestic#services","🏔","teal"],
  ["International holidays","Browse overseas destinations","index.html?service=international#services","🌍","purple"],
  ["Custom holidays","Build your personalised itinerary","index.html?service=custom#rsStudioCustom","☀","amber"],
  ["Premium car rentals","Browse vehicles and request a quote","index.html?service=rental#services","🚘","blue"],
  ["Airport transfers","Request airport pickup or drop","index.html?service=airport#services","🛬","teal"],
  ["Quick fare estimator","Calculate a vehicle estimate","index.html?service=fare#fare-calculator","₹","amber"],
  ["Online services","Online application and document assistance","index.html?service=online#services","▧","purple"],
  ["What we offer","Specialised travel solutions","index.html#offer","✦","blue"]
 ];
 const sitemapSupport=[
  ["About RanSan","Company and travel assistance","index.html#about","👥","purple"],
  ["Traveler reviews","Published customer feedback","index.html#reviews","★","amber"],
  ["Travel gallery","Travel photography and inspiration","index.html#gallery","📷","teal"],
  ["Find us","Chennai and Mumbai offices","index.html#location","📍","blue"],
  ["Track enquiry","Secure enquiry tracking","index.html?service=track#rsStudioTrack","↗","teal"],
  ["Customer portal","View existing customer bookings","index.html?service=portal#rsStudioTrack","🔐","purple"],
  ["Frequently asked questions","Travel and booking information","index.html#rstFAQ","?","amber"],
  ["Privacy policy","Privacy information","privacy-policy/index.html","🔒","blue"],
  ["Terms & conditions","Website and service terms","terms-and-conditions/index.html","▤","blue"]
 ];
 function sitemapHTML(packageLinks,cfg={}){
  const contact=cfg.contact||{},phone=String(contact.phone||"918148610567").replace(/\D/g,"")||"918148610567",email=contact.email||"support@ransantravels.com";
  function destination(title,description,href){
   const name=(title+" "+description+" "+href).toLowerCase();
   const rules=[[/maldives/,"🏝","teal"],[/dubai/,"🏙","purple"],[/singapore/,"🦁","amber"],[/bali/,"🌺","rose"],[/thailand|phuket|pattaya/,"🛕","amber"],[/kashmir|ladakh|shimla|manali/,"🏔","blue"],[/goa/,"🏖","amber"],[/ooty|coonoor/,"🚂","teal"],[/andaman/,"🐠","blue"],[/europe|paris|swiss/,"🏰","purple"],[/munnar|alleppey|kerala/,"🍃","teal"],[/tirupati|pilgrim/,"🙏","amber"],[/kodaikanal/,"🌲","teal"]];
   return rules.find(([pattern])=>pattern.test(name))?.slice(1)||[/Beach|island/i.test(name)?"🌊":"🧳","blue"];
  }
  const card=([title,description,href,symbol,tone,tag],group)=>{
   if(group==="rsStudioSitemap"){[symbol,tone]=destination(title,description,href);tag=tag||(/international/i.test(description)?"International":/domestic/i.test(description)?"Domestic":/guide/i.test(description)?"Destination guide":"Holiday package");}
   else tag=group==="smServices"?"Enquiry desk":group==="smDedicated"?"Service guide":/privacy|terms/i.test(title)?"Legal":/portal|track/i.test(title)?"Customer access":"Information";
   return '<li><a class="sm-card" data-tone="'+esc(tone)+'" href="'+esc(href)+'"><span class="sm-icon" aria-hidden="true">'+esc(symbol)+'</span><span class="sm-card-copy"><span class="sm-pill">'+esc(tag)+'</span><strong>'+esc(title)+'</strong><small>'+esc(description)+'</small></span><span class="sm-arrow" aria-hidden="true">›</span></a></li>';
  };
  const section=(title,subtitle,links,id)=>'<section class="sm-section" data-sm-section id="'+id+'"><div class="sm-section-head"><div><h2>'+esc(title)+'</h2><p>'+esc(subtitle)+'</p></div><span class="sm-section-pill">'+links.length+' '+(links.length===1?"page":"pages")+'</span></div><ul class="sm-grid">'+links.map(x=>card(x,id)).join("")+'</ul></section>';
  const svc=services.map(s=>[s.name,"Dedicated service page",s.slug+"/index.html",s.slug.includes("airport")?"🛬":"🚘","teal"]);
  return '<!DOCTYPE html>\n<html lang="en-IN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Website Sitemap | RanSan Travels</title><meta name="description" content="Explore RanSan Travels booking services, holiday packages, enquiry tracking, reviews and office details."><meta name="robots" content="index,follow"><link rel="canonical" href="'+site+'/sitemap.html"><link rel="icon" href="asset/travel/ransan-logo.png"><link rel="stylesheet" href="asset/travel/sitemap-modern.css?v=13"><script defer src="asset/travel/sitemap-modern.js?v=12"></script></head><body><header class="sm-header"><div class="sm-wrap"><a href="index.html" class="sm-brand"><img src="asset/travel/ransan-logo.png" alt=""><span>RanSan Travels<small>A RanSan Group Company</small></span></a><div class="sm-actions"><a class="sm-btn" href="index.html">← Back to home</a><a class="sm-btn primary" href="index.html?service=air#services">Request booking</a></div></div></header><main class="sm-wrap"><div class="sm-hero"><span class="sm-hero-pill">RanSan Travel Directory</span><h1>Find your next step.</h1><p>Quickly find a travel service, holiday destination, customer support or company information.</p><div class="sm-searchbar" id="smSearchBar" hidden><input id="smSearch" class="sm-search" type="search" aria-label="Search website pages and services" placeholder="Search destinations or services…"><button id="smClear" class="sm-btn" type="button">Clear</button></div><p id="smCount" class="sm-count" role="status" hidden></p></div>'+section("Travel services","Go directly to a booking or enquiry panel.",sitemapCore,"smServices")+section("Holiday packages & destinations","Explore individual travel destinations and package pages.",packageLinks,"rsStudioSitemap")+section("Dedicated service pages","Detailed regional travel information.",svc,"smDedicated")+section("Customer support & company","Access tracking, legal information and support.",sitemapSupport,"smSupport")+'<p id="smEmpty" class="sm-empty" hidden>No matching page. Try a different destination or service.</p><aside class="sm-help"><div><h2>Need travel assistance?</h2><p>Reach the RanSan travel desk in Chennai or Mumbai.</p></div><div class="sm-actions"><a class="sm-btn" href="tel:+'+esc(phone)+'">Call us</a><a class="sm-btn" href="https://wa.me/'+esc(phone)+'" target="_blank" rel="noopener">WhatsApp</a><a class="sm-btn" href="mailto:'+esc(email)+'">Email us</a></div></aside><footer class="sm-footer"><span>© RanSan Travels · All rights reserved</span><a href="index.html#site-footer">Return to website footer ↑</a></footer></main></body></html>';
 }
 async function exportSEO(records,cfg){
  const rows=records.filter(r=>String(r.fields.Status).trim().toLowerCase()==="active").map(r=>S.fromRecord(r.fields)),files={},slugs=[],urls=[site+"/",site+"/sitemap.html",site+"/privacy-policy/",site+"/terms-and-conditions/"];
  for(const p of rows){const key=slug(p);if(slugs.includes(key))throw Error("Two active catalogue records generate the same SEO URL. Rename one package before exporting.");slugs.push(key);files["packages/"+key+"/index.html"]=page(p,cfg);urls.push(site+"/packages/"+key+"/");}
  for(const svc of services){files[svc.slug+"/index.html"]=page({package_name:svc.name,description:svc.description},cfg,{...svc,service:true});urls.push(site+"/"+svc.slug+"/");}
  for(const old of S.known)if(!slugs.includes(old))files["packages/"+old+"/index.html"]=page({package_name:"Holiday option not currently published",description:"Contact RanSan Travels for a current quotation."},cfg,{slug:old,generic:true});
  files["packages/view/index.html"]=page({package_name:"Holiday package details",description:"Discover the current offer from RanSan Travels."},cfg,{slug:"view",generic:true});
  files["asset/travel/studio-pages.js"]="window.RS_STUDIO_PUBLISHED_PAGES="+JSON.stringify(slugs)+";\n";
  files["sitemap.xml"]=sitemap(urls);
  const source=await projectSource(),doc=new DOMParser().parseFromString(source.html,"text/html");if(!doc.getElementById("rsStudio"))throw Error("The deployed index.html is not the Studio version.");
  doc.title=cfg.seo.title;
  doc.querySelectorAll('script[type="application/ld+json"]').forEach(node=>{try{const graph=JSON.parse(node.textContent);for(const item of graph["@graph"]||[]){if(item["@id"]===site+"/#travel-agency"){item.telephone="+"+cfg.contact.phone;item.email=cfg.contact.email;}}node.textContent=JSON.stringify(graph).replace(/</g,"\\u003c");}catch(_){}});
  const oldFAQ=doc.getElementById("rsStudioFAQSchema");if(oldFAQ)oldFAQ.remove();const faqScript=doc.createElement("script");faqScript.id="rsStudioFAQSchema";faqScript.type="application/ld+json";faqScript.textContent=JSON.stringify({"@context":"https://schema.org","@type":"FAQPage","mainEntity":cfg.faq.filter(f=>f.lang==="en").map(f=>({"@type":"Question","name":f.q,"acceptedAnswer":{"@type":"Answer","text":f.a}}))}).replace(/</g,"\\u003c");doc.head.append(faqScript);
  for(const [sel,value] of [['meta[name="description"]',cfg.seo.description],['meta[property="og:title"]',cfg.seo.title],['meta[property="og:description"]',cfg.seo.description],['meta[property="og:image"]',S.publicImage(cfg.seo.image)],['meta[name="twitter:title"]',cfg.seo.title],['meta[name="twitter:description"]',cfg.seo.description],['meta[name="twitter:image"]',S.publicImage(cfg.seo.image)]])doc.querySelector(sel)?.setAttribute("content",value);
  // Add static crawlable package navigation and FAQ text; interactive module replaces it at runtime.
  const host=doc.getElementById("rsStudio");host.replaceChildren();const h=doc.createElement("h2");h.textContent="Explore RanSan holiday packages";host.append(h);const list=doc.createElement("ul");rows.forEach(p=>{const li=doc.createElement("li"),a=doc.createElement("a");a.setAttribute("href",relativePath("/packages/"+slug(p)+"/"));a.textContent=p.package_name;li.append(a);list.append(li);});host.append(list);const f=doc.createElement("section");f.innerHTML="<h2>Frequently asked questions</h2>"+faqHTML(cfg);host.append(f);
  files["index.html"]="<!DOCTYPE html>\n"+relativeHTML(doc.documentElement.outerHTML);
  files["sitemap.html"]=sitemapHTML(rows.map(p=>[p.package_name,[p.city,p.package_type].filter(Boolean).join(" · ")||"Holiday package","packages/"+slug(p)+"/index.html","🧳","blue",/international/i.test(p.package_type||"")?"International":/domestic/i.test(p.package_type||"")?"Domestic":"Holiday package"]),cfg);
  // Keep the installed sitemap assets external so subsequent exports inherit V12 styling.
  if(!window.RanSanPackageTools?.zip)throw Error("Package pricing utility is missing.");S.download(window.RanSanPackageTools.zip(files),"RanSan_SEO_Pages_LIVE.zip");
 }
 window.RanSanStudioSEO={page,services,sitemap,sitemapHTML,export:exportSEO};
})();
