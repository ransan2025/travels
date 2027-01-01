/* Website Studio sidebar modules. Original catalogue editor and record modals are reused. */
(function(){"use strict";
 const S=window.RanSanStudio;if(!S)return;
 const {e,esc,money,slug,fromRecord}=S,clone=v=>JSON.parse(JSON.stringify(v));
 let state=null,working=null,dirty=false,ctx=null,view=null,tab=null,requestRevision=0;
 const moduleInfo={
  reviews:{icon:"★",label:"Reviews & gallery",steps:["For a public review, copy the link to the specific review. For feedback received directly, choose Direct customer feedback and keep proof of permission privately.","Check each name, rating and review. Approve only genuine feedback that the traveler has agreed to publish. Approve photos separately.","Publish now, then check the public review count below. TEST and LIVE use separate data."]},
  media:{icon:"▧",label:"Media library",steps:["Choose an authorized JPG, PNG or WebP image and enter its name, destination and SEO alt text.","Upload the compressed image, then copy its public URL into a package, hero or fleet image field.","Use Edit details or Replace photo to maintain the library. An image referenced in the website or a backup cannot be deleted."]},
  pricing:{icon:"₹",label:"Private pricing",steps:["Load shared supplier prices before editing; save changes to the private Studio sheet.","Create a quote using confirmed supplier costs, markup, inclusions and validity. Download its customer PDF.","Mark accepted only after real approval; convert to a booking record only after checking availability."]},
  whatsapp:{icon:"✉",label:"Consent-based messaging",steps:["Select a message under WhatsApp templates. Review the sample and save it in the selected environment.","Record customer consent and segment, or opt out a contact.","Prepare a reusable template or a birthday, festival or follow-up draft. Select up to five consented recipients.","TEST campaigns are simulated. The Online Services Desk sends both TEST copies to the configured testing number. Provider acceptance does not confirm delivery."]},
  seo:{icon:"⌕",label:"Search visibility",steps:["Edit homepage and package metadata, photos and PDF links. Choose featured destination shortcuts.","Save draft and publish once reviewed. Published values govern the public settings.","In LIVE, download the static SEO ZIP and deploy it on your hosting server, then validate the sitemap."]},
  campaigns:{icon:"◷",label:"Campaign calendar",steps:["Create a campaign, enter its promotion text and link, set start and expiry in Indian time, and enable it.","Preview on desktop/mobile. Save draft to keep it private; Publish now applies the rules immediately (the banner appears only during its date window).","Use Schedule to publish the entire Studio draft later. The website reads the published content on refresh; opened pages refresh the banner periodically. Draft date badges are not proof of publication."]},
  analytics:{icon:"▥",label:"Opt-in analytics",steps:["Enable optional anonymous analytics and publish. Visitors must choose Allow analytics on the website.","The dashboard shows real recorded events for the last 30 days: approximate consented sessions, package views, WhatsApp clicks and enquiries.","Refresh data to read the latest counts. TEST and LIVE are separate; zero is expected before recorded events arrive."]},
  content:{icon:"≡",label:"Website information",steps:["Add a question, choose English, Tamil or Hindi, then enter its full answer. The public FAQ follows the selected language.","Verify the traveller, fleet and review figures against business records. Verified published values override the original business-supplied animated counters.","Save draft and Publish now, or schedule a future publication. Leave LIVE custom enquiries disabled until the legacy CRM authorization review is complete."]},
  history:{icon:"↶",label:"Recovery & diagnostics",steps:["Review archived configurations and hero snapshots. Download a public configuration backup before important edits.","Restore the required snapshot only after reviewing the version and environment. The current state is backed up first; bookings and payments are not restored.","Inspect the admin activity log. Run health check to test up to 30 catalogue images; failed or timed-out links need review."]}};
 const moduleCounts=()=>({reviews:[["Published reviews",reviewRows(state.config).length],["Gallery images",(working.gallery||[]).length]],media:[["Images",records("Media").length]],pricing:[["Quotes",records("Quotes").length],["Accepted",records("Quotes").filter(r=>r.data.status==="Accepted").length]],whatsapp:[["Opted-in",records("Contacts").filter(r=>r.data.optIn).length],["Templates",records("Templates").length]],seo:[["Page metadata",working.seo.pages.length],["Featured shortcuts",working.featured.length]],campaigns:[["Campaigns",working.campaigns.length],["Enabled in draft",working.campaigns.filter(x=>x.enabled).length]],analytics:[["Published tracking",state.config.analytics?"Enabled":"Off"]],content:[["FAQ entries",working.faq.length],["Trust metrics",working.stats.verified?"Verified in draft":"Original values"]],history:[["Snapshots",records("History").length],["Activity records",records("Audit").length]]}[tab]||[]);
 function sectionIcon(title){return /publish|publication|tracking preference/i.test(title)?"↗":/upload|image|media/i.test(title)?"▧":/quotation|price|calculator/i.test(title)?"₹":/contact|template|message|campaign composer/i.test(title)?"✉":/metadata|seo|featured/i.test(title)?"⌕":/campaign/i.test(title)?"◷":/30 days|analytics/i.test(title)?"▥":/faq|question|content/i.test(title)?"≡":/diagnostics|health/i.test(title)?"✓":/restore|backup|activity/i.test(title)?"↶":"✦";}
 const btn=(label,fn,cls="ws-secondary")=>S.button(label,()=>Promise.resolve().then(fn).catch(error=>message(error.message,true)),cls);
 function message(v,error=false){if(!view)return;const n=view.querySelector(".wst-feedback");if(n){n.textContent=v;n.dataset.state=error?"error":"ok";}}
 function field(label,control){const l=e("label","ws-field"+(control.tagName.toLowerCase()==="textarea"?" wst-wide":""));l.append(e("span","",label),control);return l;}
 function input(value="",type="text"){const n=e("input");n.type=type;n.value=value??"";if(type==="number")n.min="0";return n;}
 function text(value="",rows=3){const n=e("textarea");n.rows=rows;n.value=value??"";return n;}
 function select(values,value=""){const n=e("select");for(const v of values){const opt=e("option","",typeof v==="string"?v:v[1]);opt.value=typeof v==="string"?v:v[0];n.append(opt);}n.value=value;return n;}
 function check(value,label){const l=e("label","wst-check"),n=input("","checkbox");n.checked=!!value;l.append(n,e("span","",label));return {node:l,control:n};}
 function form(title,note){const box=e("section","wst-card"),head=e("header","wst-card-head"),icon=e("span","wst-card-icon",sectionIcon(title)),copy=e("div","wst-card-heading");icon.setAttribute("aria-hidden","true");copy.append(e("h3","",title));if(note)copy.append(e("p","ws-hint",note));head.append(icon,copy);box.append(head);view.append(box);return box;}
 function grid(box){const n=e("div","wst-fields");box.append(n);return n;}
 function bind(box,obj,key,label,type="text",opts){let n=type==="textarea"?text(obj[key]||""):type==="select"?select(opts,obj[key]):input(obj[key],type);n.addEventListener("input",()=>{obj[key]=type==="number"?Number(n.value):n.value;dirty=true;});box.append(field(label,n));return n;}
 function items(box,rows,headline,fn){for(const r of rows){const node=e("div","wst-list-item"),copy=e("div");copy.append(e("strong","",headline(r)),e("small","",r.updated?new Date(r.updated).toLocaleString("en-IN"):""));const actions=e("div","ws-row");fn(r,copy,actions);node.append(copy,actions);box.append(node);}if(!rows.length)box.append(e("p","ws-hint","No saved records yet."));}
 function title(t,note){view.replaceChildren();view.dataset.module=tab;const info=moduleInfo[tab]||moduleInfo.history,head=e("header","wst-module-header"),top=e("div","wst-module-top"),icon=e("span","wst-module-icon",info.icon),copy=e("div","wst-module-copy");icon.setAttribute("aria-hidden","true");
  copy.append(e("h2","",t),e("p","",note||""));
  const badge=e("span","wst-env-pill "+(ctx.env==="TEST"?"test":"live"),ctx.env==="TEST"?"● TEST":"● LIVE");
  top.append(icon,copy,badge);head.append(top);
  const summaries=e("div","wst-module-summary");for(const [label,value] of moduleCounts()){const chip=e("div","wst-summary-chip");chip.append(e("small","",label),e("strong","",String(value)));summaries.append(chip);}
  if(summaries.children.length)head.append(summaries);
  const guide=e("details","wst-help"),steps=e("ol");guide.append(e("summary","","How to use "+info.label));for(const step of info.steps)steps.append(e("li","",step));guide.append(steps);head.append(guide);view.append(head);
  const f=e("p","wst-feedback");f.setAttribute("role","status");f.setAttribute("aria-live","polite");view.append(f);
 }
 function studioDialog(title,description,fill){
  const dialog=e("dialog","wst-preview-dialog wst-dialog"),head=e("header","wst-dialog-head"),icon=e("span","wst-dialog-icon",sectionIcon(title)),copy=e("div"),close=S.button("×",()=>dialog.close(),"wst-dialog-close");close.setAttribute("aria-label","Close dialog");
  const heading=e("h2","",title);heading.id="wst-dialog-title-"+uuid();dialog.setAttribute("aria-labelledby",heading.id);copy.append(heading,e("p","",description));head.append(icon,copy,close);
  const content=e("div","wst-dialog-content"),feedback=e("p","wst-dialog-error");feedback.setAttribute("role","status");dialog.append(head,content,feedback);
  const primary=(label,fn)=>{const b=S.button(label,async()=>{b.disabled=true;feedback.textContent="";try{const completed=await fn();if(completed!==false)dialog.close();}catch(err){feedback.textContent=err.message||String(err);}finally{b.disabled=false;}},"ws-main");return b;};
  fill(content,primary);dialog.addEventListener("close",()=>dialog.remove(),{once:true});document.body.append(dialog);dialog.showModal();return dialog;
 }
 const records=k=>state?.modules?.[k]||[],find=(k,id)=>records(k).find(r=>r.id===id),uuid=()=>S.id();
 async function read(reset=false){state=await ctx.request("studioAdminRead");if(reset||!working){working=clone(state.draft?.data||state.config);dirty=false;}return state;}
 async function write(action,data,reset=false){const r=await ctx.execute(action,data);await read(reset);return r;}
 async function confirm(m,titleText="Confirm changes",label="Confirm",tone="green"){return ctx.confirm(m,{title:titleText,label,tone});}
 function actionRow(box){const n=e("div","ws-row wst-actions");box.append(n);return n;}
 function reviewIssue(x){
  if(!x?.verified)return "Approve the review and confirm permission to publish.";
  if(!String(x.name||"").trim()||!String(x.text||"").trim())return "Enter the customer name and review text.";
  if(!(Number(x.rating)>=1&&Number(x.rating)<=5))return "Enter a rating between 1 and 5.";
  if(x.sourceType!=="direct"){
   try{const link=new URL(x.sourceUrl);if(link.protocol!=="https:"||link.username||link.password)throw Error();}
   catch(_){return "Paste the original HTTPS review link. Choose direct feedback only for a testimonial received directly."}
  }
  if(x.photo&&!x.photoConsent)return "Confirm photo permission or remove the photo.";
  return "";
 }
 function reviewRows(cfg){return (cfg?.reviews?.items||[]).filter(x=>!reviewIssue(x))}
 function reviewSummary(cfg){
  const rows=cfg?.reviews?.items||[],n=reviewRows(cfg).length;
  return n+" ready to publish · "+(rows.length-n)+" private or incomplete";
 }
 function reviewReceipt(body,warn=false){
  const box=view?.querySelector(".wst14-receipt");if(!box)return;
  box.textContent=body;box.dataset.state=warn?"warning":"ok";
  const bottom=view.querySelector(".wst14-bottom");if(bottom){bottom.hidden=false;bottom.textContent=body;bottom.dataset.state=box.dataset.state;}
 }
 async function checkPublicReviews(){
  const currentView=view,environment=ctx.env,expected=reviewRows(state.config);
  const receipt=view?.querySelector(".wst14-receipt");
  if(!receipt)return;
  const token=uuid();receipt.dataset.check=token;
  const active=()=>view===currentView&&view.querySelector(".wst14-receipt")===receipt&&receipt.dataset.check===token;
  reviewReceipt("Checking the "+environment+" homepage feed…");
  let timer;
  try{
   // Request exactly the Studio environment, even if a local homepage is set to the other one.
   const url=new URL(getRanSanApiUrl());
   url.searchParams.set("action","studioPublic");url.searchParams.set("env",environment);
   url.searchParams.set("_",String(Date.now()));
   const wait=new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error("timeout")),20000)});
   const response=await Promise.race([fetch(url.href,{cache:"no-store",redirect:"follow"}).then(r=>{
    if(!r.ok)throw Error();return r.json();
   }),wait]);
   if(!active())return;
   if(!response.success||!response.config||response.env&&response.env!==environment)throw Error();
   const actual=reviewRows(response.config);
   const match=actual.length===expected.length&&expected.every(x=>actual.some(y=>y.id===x.id&&y.name===x.name&&y.text===x.text&&Number(y.rating)===Number(x.rating)&&(y.sourceType||"public")===(x.sourceType||"public")));
   if(!match){reviewReceipt(environment+" returned "+actual.length+" reviews, but the saved publication contains "+expected.length+". Check the active Apps Script deployment and reload this module before changing anything.",true);return}
   const result=environment+" homepage feed confirmed · "+actual.length+" published review"+(actual.length===1?"":"s")+". ";
   const next=actual.length?"":"Approve a genuine review below, then choose Publish now. ";
   const test=environment==="TEST"?"TEST records stay separate from the LIVE website. ":"";
   const mismatch=typeof getIndexEnvironment==="function"&&getIndexEnvironment()!==environment?"This browser’s homepage is using "+getIndexEnvironment()+". ":"";
   reviewReceipt(result+next+test+mismatch,!actual.length||!!mismatch);
  }catch(_){if(active())reviewReceipt("Could not confirm the "+environment+" homepage feed. Retry the check or verify the Apps Script deployment. Your saved content has not been changed by this check.",true)}
  finally{clearTimeout(timer)}
 }
 function saveConfigButtons(box){const row=actionRow(box),date=input("","datetime-local");row.classList.add("wst-publish-actions");
  let saving=false;
  const save=async(publish,schedule=false)=>{
   if(saving)return;
   if(schedule&&!date.value)throw Error("Choose a publication date and time in IST.");
   const at=schedule?new Date(date.value+":00+05:30").toISOString():"";
   if(schedule&&Date.parse(at)<=Date.now())throw Error("Choose a future publication time in IST.");
   const rows=working.reviews?.items||[],invalid=rows.findIndex(x=>x.verified&&reviewIssue(x));
   if(invalid>=0){const reason="Review "+(invalid+1)+". "+reviewIssue(rows[invalid]);reviewReceipt(reason,true);throw Error(reason)}
   if(rows.some(x=>x.sourceType==="direct")&&state.reviewSchema!==2)throw Error("Update WebsiteStudio.gs in the existing Apps Script deployment and reload Website Studio before saving direct feedback.");
   const prompt=schedule?"Schedule these changes for "+date.value.replace("T"," ")+" IST?":"Publish this complete Studio content draft to "+ctx.env+"?";
   const note=tab==="reviews"?" "+reviewSummary(working)+". "+(!reviewRows(working).length?"No review cards will appear in this environment. ":"")+(ctx.env==="TEST"?"TEST will not update the LIVE site.":""):"";
   if(publish&&!await confirm(prompt+note,"Publish Studio content",schedule?"Schedule":"Publish"))return;
   saving=true;try{
    const result=await ctx.execute("studioSaveConfig",{config:working,version:state.draft?.version||"",publish,publishAt:at});
    const saved=result.draft||result.record;if(!saved?.version){await read(true);}else{
     // A subsequent read can be stale while Sheets commits. Use the exact saved revision.
     state.draft=saved;working=clone(saved.data);dirty=false;
     if(Object.prototype.hasOwnProperty.call(result,"published"))state.published=result.published;
     if(Object.prototype.hasOwnProperty.call(result,"scheduled"))state.scheduled=result.scheduled;
     if(result.config)state.config=result.config;else if(publish&&!schedule)state.config=clone(saved.data);
    }
    if(result.reviewSchema)state.reviewSchema=result.reviewSchema;
    if(publish&&!schedule){try{localStorage.setItem("rs-studio-published-"+ctx.env,String(Date.now()))}catch(_){}}
    render();
    const n=reviewRows(state.config).length;
    const status=!publish?"Draft saved. "+(tab==="reviews"?reviewSummary(working)+". The homepage is unchanged.":"You can continue editing or publish now."):
     schedule?"Publication scheduled. The homepage will change at the selected time.":
     tab==="reviews"?ctx.env+" content saved. "+n+" published review"+(n===1?"":"s")+". "+(n===0?"Private drafts remain hidden. ":"")+(ctx.env==="TEST"?"LIVE is unchanged.":""):"Content published.";
    message(status);
    if(tab==="reviews"){
     if(publish&&!schedule)checkPublicReviews();
     else reviewReceipt(status);
    }
   }catch(err){if(/Record changed/i.test(err.message))throw Error("Another session changed this draft, or the stored revision changed. Reload this module, review the latest saved content and reapply your changes. Nothing was overwritten.");throw err;}finally{saving=false;}};
  row.append(btn("Save draft",()=>save(false)),btn("Publish now",()=>save(true),"ws-main"),field("Schedule publication (IST)",date),btn("Schedule",()=>save(true,true)));
  if(state.scheduled)box.append(e("p","ws-hint","Scheduled snapshot: "+new Date(state.scheduled.data.at).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})+" IST. Publishing now replaces/cancels it."));
 }
 function seo(){
  title("SEO Manager","Save public metadata and export real static HTML pages for search engines and social previews.");
  const box=form("Homepage metadata"),g=grid(box);bind(g,working.seo,"title","Page title");bind(g,working.seo,"description","Meta description","textarea");bind(g,working.seo,"image","Social-sharing image URL");bind(g,working.contact,"phone","Public WhatsApp (country code)");bind(g,working.contact,"email","Public email");bind(g,working.contact,"locations","Business locations");
  const pages=form("Package & service SEO","Edit the title, description, hotel label and optional PDF URL for each package. Metadata is published after Save & Publish; deploy the static SEO export to update crawler-visible content.");
  const opts=ctx.model.catalogs.packages.rows.map(r=>fromRecord(r.fields)).map(p=>[slug(p),p.package_name]);opts.push(["car-rental-chennai","Car rental Chennai"],["airport-transfer-chennai","Airport transfer Chennai"]);
  const pick=select(opts,opts[0]?.[0]);pages.append(field("Page",pick));const edit=e("div");pages.append(edit);
  const show=()=>{edit.replaceChildren();const k=pick.value;if(!k)return;let p=working.seo.pages.find(x=>x.slug===k);if(!p){p={slug:k,title:"",description:"",image:"",hotel:"",brochure:""};working.seo.pages.push(p);}
   const g=grid(edit);bind(g,p,"title","SEO title (blank = package name)");bind(g,p,"description","Meta description","textarea");bind(g,p,"image","Cover/social image URL");bind(g,p,"hotel","Hotel category or confirmed hotel name");bind(g,p,"brochure","Optional public PDF brochure URL");
  };pick.addEventListener("change",show);show();
  const featuredBox=form("Featured destination shortcuts","Choose priority destinations or specific active packages. They appear as compact finder shortcuts, not a duplicate card gallery.");
  let featured=working.featured;const candidates=[...Object.keys(S.featured).map(k=>[k,k]),...opts.filter(x=>!["car-rental-chennai","airport-transfer-chennai"].includes(x[0]))];for(const [id,label] of candidates.filter((x,i,a)=>a.findIndex(y=>y[0]===x[0])===i)){const c=check(featured.includes(id),label);c.control.addEventListener("change",()=>{if(c.control.checked){if(!featured.includes(id))featured.push(id);}else featured.splice(featured.indexOf(id),1);dirty=true;});featuredBox.append(c.node);}
  const bottom=form("Publish & export");saveConfigButtons(bottom);bottom.append(btn("Download static SEO deployment ZIP",async()=>{if(dirty)throw Error("Save and publish your content first. Export uses the current published snapshot.");if(ctx.env!=="LIVE")throw Error("Switch to LIVE to export live SEO pages; TEST content must not be indexed.");await window.RanSanStudioSEO.export(ctx.model.catalogs.packages.rows,state.config);message("SEO deployment ZIP generated. Upload its files to the website root.");},"ws-main"));
 }
 function content(){
  title("FAQ & website content","Manage FAQs in English, Tamil and Hindi, public contact details and verified statistics.");
  const b=form("Frequently asked questions"),list=e("div");b.append(list);
  function draw(){list.replaceChildren();working.faq.forEach((f,i)=>{f.category=f.category||"General";const row=e("div","wst-edit-row"),g=grid(row);bind(g,f,"lang","Language","select",[["en","English"],["ta","Tamil"],["hi","Hindi"]]);bind(g,f,"category","Category","select",["Tickets","Holiday packages","Car rentals","Payment & cancellation","Tracking","Customer support","General"].map(x=>[x,x]));bind(g,f,"q","Question");bind(g,f,"a","Answer","textarea");row.append(btn("Remove FAQ",async()=>{if(await confirm("Remove this question from the draft?","Remove FAQ","Remove","danger")){working.faq.splice(i,1);dirty=true;draw();}},"ws-danger"));list.append(row);});}
  draw();b.append(btn("+ Add question",()=>{working.faq.push({lang:"en",q:"",a:"",category:"General"});dirty=true;draw();}));
  const s=form("Verified trust metrics","The original business-supplied counters stay visible. Check the figures against actual records; verified published values replace the original numbers.");
  const g=grid(s);bind(g,working.stats,"travelers","Happy travellers","number");bind(g,working.stats,"fleet","Premium vehicles","number");bind(g,working.stats,"reviews","Positive reviews (%)","number");const c=check(working.stats.verified,"I verified these figures against current records.");c.control.addEventListener("change",()=>{working.stats.verified=c.control.checked;dirty=true;});s.append(c.node);
  const gate=form("Live custom enquiries","TEST remains available. Enable this only after you have secured your existing CRM/customer API endpoints and verified the live workflow.");
  const flag=check(working.liveEnquiries,"Enable the new public custom holiday submission in LIVE");flag.control.addEventListener("change",async()=>{if(flag.control.checked&&!await confirm("Your older CRM API must be reviewed and secured before collecting additional personal details. Confirm the review is complete.","Enable LIVE enquiries?","Enable")){flag.control.checked=false;return;}working.liveEnquiries=flag.control.checked;dirty=true;});gate.append(flag.node);
  const p=form("Publish");saveConfigButtons(p);
 }
 function campaigns(){
  title("Campaign calendar","Schedule promotions or control an existing festival campaign by its exact title. Dates are IST. These badges describe the draft; publish to apply changes.");
  const b=form("Campaigns"),list=e("div");b.append(list);
  const local=iso=>Number.isFinite(Date.parse(iso))?new Date(Date.parse(iso)+19800000).toISOString().slice(0,16):"";
  function draw(){list.replaceChildren();for(const [i,c] of working.campaigns.entries()){const row=e("div","wst-edit-row"),now=Date.now(),status=!c.enabled?"Draft":Date.parse(c.start)>now?"Scheduled":Date.parse(c.end)<=now?"Expired":"Active";const campaignHead=e("div","wst-edit-header");campaignHead.append(e("strong","",c.title||"New campaign"),e("span","wst-pill "+status.toLowerCase(),status));row.append(campaignHead);const g=grid(row);bind(g,c,"title","Campaign name");bind(g,c,"message","Promotion text","textarea");bind(g,c,"link","Offer link (#section or HTTPS)");const h=ctx.model.hero.data?.specialEvents||ctx.defaults?.specialEvents||[];bind(g,c,"heroTitle","Optional existing festival event","select",[["","Banner only"],...h.map(x=>[x.title,x.title])]);
   for(const [key,label] of [["start","Start (IST)"],["end","Expiry (IST)"]]){const n=input(local(c[key]),"datetime-local");n.addEventListener("change",()=>{if(n.value){c[key]=new Date(n.value+":00+05:30").toISOString();dirty=true;draw();}});g.append(field(label,n));}
   const enabled=check(c.enabled,"Enabled");enabled.control.addEventListener("change",()=>{c.enabled=enabled.control.checked;dirty=true;draw();});row.append(enabled.node);
   const acts=actionRow(row);acts.append(btn("Preview",()=>studioDialog("Campaign preview","Preview of the current draft banner. Publish to apply its schedule.",(body)=>{const screen=e("div","wst-preview");screen.append(e("h2","",c.title||"Your campaign"),e("p","",c.message||"Your offer description"));const row=actionRow(body),desktop=S.button("Desktop preview",()=>{screen.classList.remove("mobile");},"ws-secondary"),mobile=S.button("Mobile preview",()=>{screen.classList.add("mobile");},"ws-secondary");row.append(desktop,mobile);body.append(screen);} )),btn("Duplicate",()=>{working.campaigns.splice(i+1,0,{...c,id:uuid(),title:c.title+" copy",enabled:false});dirty=true;draw();}),btn("Remove",async()=>{if(await confirm("Remove this campaign from the draft?","Remove campaign","Remove","danger")){working.campaigns.splice(i,1);dirty=true;draw();}},"ws-danger"));list.append(row);}}
  draw();b.append(btn("+ New campaign",()=>{working.campaigns.push({id:uuid(),title:"",message:"",link:"#rsStudio",heroTitle:"",enabled:false,start:new Date().toISOString(),end:new Date(Date.now()+86400000).toISOString()});dirty=true;draw();}));saveConfigButtons(form("Publication"));
 }
 async function compress(file){if(!file||!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>20*1024*1024)throw Error("Select a JPG, PNG or WebP under 20 MB.");const url=URL.createObjectURL(file);try{const img=new Image();img.src=url;await img.decode();const scale=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement("canvas");c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));const x=c.getContext("2d");x.fillStyle="#ffffff";x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);let jpeg=c.toDataURL("image/jpeg",.82);if(jpeg.length>2000000)jpeg=c.toDataURL("image/jpeg",.6);if(jpeg.length>2000000)throw Error("Image remains too large. Reduce its dimensions.");return {mime:"image/jpeg",base64:jpeg.split(",")[1]};}finally{URL.revokeObjectURL(url);}}
 async function copy(v){if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(v);message("URL copied.");}else{const n=input(v);view.append(n);n.select();if(!document.execCommand("copy"))throw Error("Copy the URL from the input.");n.remove();}}
 function reviews(){
  title("Reviews & gallery","Manage public reviews, direct customer feedback and authorised photos.");
  const diagnostic=form("Homepage publication · "+ctx.env,ctx.env==="TEST"?"This is the TEST environment. Its reviews do not appear on the LIVE site.":"Only approved reviews in this LIVE publication appear on the live website.");
  const receipt=e("p","wst14-receipt");receipt.setAttribute("role","status");receipt.setAttribute("aria-live","polite");
  const actions=actionRow(diagnostic);
  actions.append(btn("Check public reviews",checkPublicReviews));
  if(typeof getIndexEnvironment==="function"&&(location.protocol==="file:"||getIndexEnvironment()===ctx.env)){
   const a=e("a","ws-secondary","Open review section ↗");
   a.href="index.html"+(location.protocol==="file:"?"?rsEnv="+ctx.env:"")+"#reviews";a.rel="noopener noreferrer";a.target="_blank";actions.append(a);
  }
  diagnostic.append(receipt);
  const count=reviewRows(state.config).length;
  reviewReceipt(count+" published review"+(count===1?"":"s")+" in the saved "+ctx.env+" configuration. Use Check public reviews to verify what visitors receive.",count===0);
  if(state.reviewSchema!==2)diagnostic.append(e("p","wst14-alert","Deploy the updated WebsiteStudio.gs and reload Studio to enable direct customer feedback."));
  const model=working.reviews||(working.reviews={items:[],rating:0,ratingCount:0,ratingVerified:false,googleProfile:"",googleWrite:""});working.gallery=working.gallery||[];
  const profile=form("Google review profile","Enter actual links and counts. Mark verified only after checking your Google Business Profile. The Google review count is not the total number of travelers.");const pg=grid(profile);
  for(const [k,l,ty] of [["googleProfile","View Google Reviews URL","text"],["googleWrite","Write a Review URL","text"],["rating","Source rating (0–5)","number"],["ratingCount","Actual review count","number"]]){const n=bind(pg,model,k,l,ty);if(k==="rating"){n.max="5";n.step="0.1"}if(k==="googleProfile"||k==="googleWrite"){n.placeholder="https://…";n.parentElement.append(e("small","wst-field-help",k==="googleProfile"?"Open your actual business listing in Google Maps and copy its Share link, or the link that opens its reviews.":"In your Google Business Profile, use Ask for reviews / Get more reviews and copy the generated review request link."));}}
  profile.append(e("p","ws-hint","Do not use a guessed Google Place ID or another business's URL. Test both links before publishing."));
  function flag(box,obj,k,label){const n=check(obj[k]===true,label);n.control.addEventListener("change",()=>{obj[k]=n.control.checked;dirty=true});box.append(n.node);return n.control}
  flag(profile,model,"ratingVerified","I verified the rating and count from the original profile");
  function mediaSelect(box,obj,key,label){const all=records("Media");const opts=[["","No image"],...all.map(r=>[r.data.url,r.data.name])];if(obj[key]&&!opts.some(o=>o[0]===obj[key]))opts.push([obj[key],"Current image"]);const n=bind(box,obj,key,label,"select",opts);return n}
  const reviewBox=form("Customer review records","Choose the correct source for each testimonial. Imported testimonials remain private until individually approved.");
  const summary=e("p","wst14-draft-count"),reviewList=e("div");
  reviewBox.append(summary,reviewList);
  const updateCount=()=>{summary.textContent=reviewSummary(working)};
  function drawReviews(){
   reviewList.replaceChildren();
   (model.items||[]).forEach((x,i)=>{
    const row=e("div","wst-edit-row"),badge=e("span","wst-pill"),header=e("div","wst14-rowhead");
    header.append(e("strong","","Review "+(i+1)),badge);row.append(header);
    const g=grid(row);
    bind(g,x,"name","Customer display name");
    const number=bind(g,x,"rating","Rating (1–5)","number");number.min="1";number.max="5";
    bind(g,x,"location","Location");bind(g,x,"date","Review date");
    const kind=select([["public","Public review link"],["direct","Direct customer feedback"]],x.sourceType==="direct"?"direct":"public");
    g.append(field("Review source",kind));
    const link=bind(g,x,"sourceUrl","Original review source URL");
    link.placeholder="https://…";
    link.parentElement.append(e("small","wst-field-help","Copy the Share link for this individual public review. The business profile link belongs in the separate Google section."));
    const note=e("p","wst14-direct-note","Use this only for genuine feedback you received directly, such as by WhatsApp or email. Keep evidence and permission privately. Do not paste a private conversation link.");
    g.append(note);
    bind(g,x,"text","Review text","textarea");
    mediaSelect(g,x,"photo","Authorised photo (from Media Manager)");
    flag(g,x,"photoConsent","Permission to publish the customer photograph");
    const approval=flag(g,x,"verified","I checked the original feedback and have permission to publish the display name and review.");
    const issue=e("small","wst-field-help wst14-issue");row.append(issue);
    function sync(){
     const direct=x.sourceType==="direct";
     link.parentElement.hidden=direct;link.disabled=direct;note.hidden=!direct;
     const why=reviewIssue(x);badge.className="wst-pill "+(why?"expired":"active");
     badge.textContent=!x.verified?"Private draft":why?"Needs attention":"Ready to publish";
     issue.textContent=why;issue.hidden=!why;updateCount();
    }
    kind.addEventListener("change",()=>{
     x.sourceType=kind.value;approval.checked=false;x.verified=false;dirty=true;sync();
    });
    for(const el of g.querySelectorAll("input,select,textarea")){
     if(el===kind)continue;
     el.addEventListener("input",sync);el.addEventListener("change",sync);
    }
    sync();
    row.append(btn("Remove review",async()=>{if(await confirm("Remove this review from the draft?","Remove review","Remove","danger")){model.items.splice(i,1);dirty=true;drawReviews()}},"ws-danger"));
    reviewList.append(row);
   });
   updateCount();
  }
  drawReviews();reviewBox.append(btn("+ Add customer review",()=>{if(model.items.length>=40)throw Error("Up to 40 review records.");model.items.push({id:"RV-"+uuid(),name:"",rating:5,location:"",date:"",sourceUrl:"",text:"",photo:"",photoConsent:false,verified:false});dirty=true;drawReviews()}));
  // Reuse the original supplied testimonials only as private, unverified drafts.
  // Never copy their old verified / Google labels or customer photos.
  if(typeof reviewsData!=="undefined"&&Array.isArray(reviewsData.reviews)){
   reviewBox.append(btn("Import previous testimonials as drafts",async()=>{
    if(!(await confirm("Import the old review texts as private drafts? Select the correct source, verify the original feedback and confirm permission for each before publication.","Import old reviews","Import drafts")))return;
    let added=0;model.items=model.items||[];
    for(const r of reviewsData.reviews){
     if(model.items.length>=40)break;
     if(!r.name||!r.review||model.items.some(x=>x.name===r.name&&x.text===r.review))continue;
     model.items.push({id:"RV-"+uuid(),name:String(r.name),rating:Math.max(1,Math.min(5,Number(r.rating)||5)),location:String(r.location||""),date:String(r.month||""),sourceUrl:"",text:String(r.review),photo:"",photoConsent:false,verified:false});added++;
    }
    if(added){dirty=true;drawReviews();}
    message(added?added+" private drafts imported. Choose a source and approve each genuine review before publication.":"No additional draft testimonials to import.");
   }));
  }
  const gb=form("Homepage gallery","Choose up to six photos from Media Manager. Clearly distinguish actual RanSan photos from inspiration.");const gl=e("div");gb.append(gl);
  function drawGallery(){gl.replaceChildren();working.gallery.forEach((x,i)=>{const row=e("div","wst-edit-row"),g=grid(row);const n=mediaSelect(g,x,"url","Media image");n.addEventListener("change",()=>{const item=records("Media").find(r=>r.data.url===n.value);if(item){x.alt=x.alt||item.data.alt;x.title=x.title||item.data.name;dirty=true;drawGallery()}});
   bind(g,x,"title","Caption");bind(g,x,"alt","Image alt text");bind(g,x,"kind","Photo type","select",[["fleet","Actual RanSan fleet"],["customer","Actual customer experience"],["office","Actual office / team"],["inspiration","Destination inspiration"]]);flag(g,x,"approved","Authorised photo and accurate category");
   row.append(btn("Remove photo",async()=>{if(await confirm("Remove this photo from the homepage draft?","Remove photo","Remove","danger")){working.gallery.splice(i,1);dirty=true;drawGallery()}},"ws-danger"));gl.append(row);});}
  drawGallery();gb.append(btn("+ Add gallery photo",()=>{if(working.gallery.length>=6)throw Error("Maximum six homepage photographs.");working.gallery.push({id:"GA-"+uuid(),url:"",title:"",alt:"",kind:"inspiration",approved:false});dirty=true;drawGallery()}));
  const b=form("Publish review & gallery content","Save draft keeps changes private. Publish now updates all approved content for "+ctx.env+".");saveConfigButtons(b);
  const bottomReceipt=e("p","wst14-receipt wst14-bottom");bottomReceipt.setAttribute("role","status");bottomReceipt.hidden=true;b.append(bottomReceipt);
 }
 function media(){
  title("Media Manager","Upload only your own/licensed photographs. Upload creates an anyone-with-link Google Drive image. Some Drive accounts restrict public sharing; use website-hosted images if needed.");
  const b=form("Upload & compress image"),g=grid(b),file=input("","file");file.accept="image/jpeg,image/png,image/webp";const data={name:"",alt:"",category:"Package",destination:""};g.append(field("Select JPG, PNG or WebP",file));for(const [k,l] of [["name","Image name"],["alt","SEO alt text"],["category","Category"],["destination","Destination"]]){const n=input(data[k]);n.addEventListener("input",()=>data[k]=n.value);g.append(field(l,n));}
  b.append(btn("Upload public image",async()=>{if(!data.name||!data.alt)throw Error("Enter an image name and alt text.");if(!await confirm("Upload and make this image accessible to anyone with the link? Confirm you have permission to use it.","Upload public image","Upload"))return;const payload=await compress(file.files[0]);await write("studioUpload",{...data,...payload});render();message("Image uploaded. Copy its URL or edit metadata.");},"ws-main"));
  const images=form("Media library"),search=input("","search");search.placeholder="Search destination or category";images.append(search);const out=e("div","wst-media-grid");images.append(out);
  function draw(){out.replaceChildren();const q=search.value.toLowerCase();for(const r of records("Media").filter(r=>JSON.stringify(r.data).toLowerCase().includes(q))){const card=e("article","wst-media-card"),img=e("img");img.src=S.image(r.data.url)+(r.data.replacedAt?"&v="+encodeURIComponent(r.data.replacedAt):"");img.alt=r.data.alt;img.loading="lazy";img.onerror=()=>{img.alt="Image unavailable — check public Drive sharing";};card.append(img,e("strong","",r.data.name),e("small","",r.data.destination+" · "+r.data.category),e("p","ws-hint",r.data.alt));const url=input(r.data.url);url.readOnly=true;url.addEventListener("click",()=>url.select());card.append(url);const actions=actionRow(card);actions.append(btn("Copy URL",()=>copy(r.data.url)),btn("Edit details",()=>studioDialog("Edit image details","Update image information without changing its public URL.",(body,primary)=>{const d=clone(r.data),g=grid(body);for(const [k,l] of [["name","Name"],["alt","Alt text"],["category","Category"],["destination","Destination"]]){const n=input(d[k]);n.addEventListener("input",()=>d[k]=n.value);g.append(field(l,n));}body.append(primary("Save details",async()=>{await write("studioSaveRecord",{kind:"Media",id:r.id,version:r.version,record:d});render();message("Image details saved.");}));})),btn("Replace photo",()=>studioDialog("Replace public photograph","The existing public URL stays the same. All pages referencing it will show the replacement.",(body,primary)=>{const f=input("","file");f.accept=file.accept;body.append(field("Select replacement (JPG, PNG or WebP)",f),primary("Confirm replacement",async()=>{if(!await confirm("Replace the image at its existing public URL? Every page using it will show the replacement.","Replace public image","Replace"))return false;await write("studioMediaReplace",{id:r.id,version:r.version,confirmed:true,...await compress(f.files[0])});render();message("Image replaced. Drive thumbnail caching may take time to refresh.");}));})),btn("Delete",async()=>{if(!await confirm("Move this image to Drive trash? Images still referenced by the website, drafts or backups are protected.","Delete image","Delete","danger"))return;await write("studioMediaDelete",{id:r.id,version:r.version});render();},"ws-danger"));out.append(card);}if(!out.children.length)out.append(e("p","ws-hint","No matching images."));}
  search.addEventListener("input",draw);draw();
 }
 function quote(){
  title("Pricing & Quotations","Private supplier costs, central shared calculator and branded PDF quotations. Only admins can access this data.");
  const b=form("Shared domestic package calculator");if(window.RanSanPackageTools){window.RanSanPackageTools.mount(b,{...ctx.pricingOptions(),formatOffer:values=>campaign22("promo_offers",values,""),onLoadPricing:loadPricing,onSavePricing:savePricing});}
  const all=records("Quotes"),defaults={name:"",phone:"",packageName:"",travel:"",adults:2,children:0,hotel:0,cab:0,addons:0,adultCost:0,childCost:0,upgrade:0,season:0,markup:18,override:0,hotelCategory:"3-star",supplier:"",inclusions:"",exclusions:"Air/train fare excluded unless quoted.",validUntil:""};
  let editing=null,d=clone(defaults);
  const editor=form("Quotation editor","Supplier data stays private. Enter complete cost assumptions and verified inclusions. Mark accepted only with actual customer acceptance.");
  const body=e("div");editor.append(body);
  function draw(){body.replaceChildren();let g;const groups={name:"Customer & trip",hotel:"Supplier costs",markup:"Selling price",hotelCategory:"Quote details & terms"};for(const [k,l,type] of [["name","Customer name"],["phone","Mobile (+country code)"],["packageName","Package / destination"],["travel","Travel dates"],["adults","Adults","number"],["children","Children","number"],["hotel","Hotel total cost (₹)","number"],["cab","Cab total cost (₹)","number"],["addons","Other net costs (₹)","number"],["adultCost","Adult extra cost per adult","number"],["childCost","Cost per child","number"],["upgrade","Room upgrade cost","number"],["season","Seasonal / peak surcharge (%)","number"],["markup","Markup on cost (%)","number"],["override","Manual price (0 = automatic)","number"],["hotelCategory","Hotel category"],["supplier","Supplier quotation / reference","textarea"],["inclusions","Customer inclusions","textarea"],["exclusions","Customer exclusions","textarea"],["validUntil","Valid through","date"]]){if(groups[k]){body.append(e("h4","wst-form-group",groups[k]));g=grid(body);}const n=type==="textarea"?text(d[k]):input(d[k],type||"text");n.addEventListener("input",()=>{d[k]=type==="number"?Number(n.value):n.value;calc();});g.append(field(l,n));}
   const totals=e("div","wst-kpis");body.append(totals);function calc(){totals.replaceChildren();const net=Math.round((d.hotel+d.cab+d.addons+d.adults*d.adultCost+d.children*d.childCost+d.upgrade)*(1+d.season/100)),price=d.override||Math.max(499,Math.round((net*(1+d.markup/100)+1)/500)*500-1);for(const [k,v] of [["Total net",money(net)],["Selling price",money(price)],["Profit",money(price-net)],["Margin on sales",price?((price-net)/price*100).toFixed(2)+"%":"—"]]){const item=e("div","wst-kpi");item.append(e("small","",k),e("strong","",v));totals.append(item);}}calc();
   const row=actionRow(body);row.append(btn(editing?"Update quote":"Save quotation",async()=>{await write("studioSaveRecord",{kind:"Quotes",id:editing?.id||("QT-"+uuid().slice(0,14).toUpperCase()),version:editing?.version||"",record:d});render();message("Quotation saved.");},"ws-main"),btn("Clear",()=>{editing=null;d=clone(defaults);draw();}));}
  draw();
  const q=form("Saved quotations");items(q,all,r=>r.id+" · "+r.data.name,(r,copy,a)=>{const d=r.data;copy.append(e("span","wst-pill "+(d.status==="Accepted"||d.status==="Converted"?"active":"scheduled"),d.status+" · "+money(d.price)),e("p","ws-hint",d.packageName+(d.bookingId?" · "+d.bookingId:"")));if(d.status==="Draft")a.append(btn("Edit",()=>{editing=r;d=clone(r.data);draw();editor.scrollIntoView({behavior:"smooth"});}));
   a.append(btn("Download PDF",()=>S.download(S.pdf("Quotation "+r.id,[["Customer",d.name+" | "+d.phone],["Holiday",d.packageName+" | "+d.travel+" | "+d.adults+" adults, "+d.children+" children"],["Customer price",money(d.price)+" total · valid until "+(d.validUntil||"reconfirmation")],["Hotel",d.hotelCategory],["Inclusions",d.inclusions],["Exclusions",d.exclusions],["Terms",["50% advance upon confirmed acceptance and availability; balance 7 days before travel, unless agreed otherwise.","Subject to supplier availability and final written confirmation."]],["Contact",state.config.contact.email+" | "+state.config.contact.phone]]),r.id+".pdf")));
   if(d.status==="Draft"){const evidence=input();evidence.placeholder="Customer acceptance reference";a.append(evidence,btn("Mark accepted",async()=>{if(!evidence.value.trim())throw Error("Enter actual customer acceptance evidence.");if(!await confirm("Mark this quotation accepted based on the recorded customer approval?","Accept quotation","Accept"))return;await write("studioQuoteAccept",{id:r.id,version:r.version,evidence:evidence.value,confirmed:true});render();}));}
   if(d.status==="Accepted")a.append(btn("Convert to booking",async()=>{if(!await confirm("Create a Confirmed record in Travel_Leads? This does not collect payment or reserve a supplier. Confirm customer acceptance and service availability.","Convert quotation","Create booking"))return;await write("studioQuoteConvert",{id:r.id,version:r.version,confirmed:true});render();message("Confirmed booking record created in Travel_Leads.");},"ws-main"));
  });
 }
 async function loadPricing(){const r=await ctx.request("studioAdminRead");return r.modules.Pricing||[];}
 async function savePricing(drafts,versions){return ctx.execute("studioSavePricing",{records:Object.entries(drafts).map(([id,data])=>({id,data,version:versions[id]||""}))});}
 const deskLabels={admin:"Admin notification",customer:"Customer acknowledgement"};
 // Website Studio • private message library
 const sample22={
  payment_url:"https://travels.ransangroups.com/pay.html#EXAMPLE",expiry:"19 Jan, 10:30 AM IST",
  name:"Priya",phone:"+91 ••••• •••••",service:"Airport transfer",booking_id:"RS-DEMO-142",
  from:"Chennai",to:"Mumbai",date:"18 Jan",adults:"2",children:"1",infants:"0",class:"AC",passengers:"3",
  package:"Ooty & Coonoor",package_name:"Ooty & Coonoor",month:"January",budget:"₹20,000",travellers:"3",
  vehicle:"Sedan",vehicle_name:"Sedan",category:"Premium",pickup:"18 Jan",drop:"20 Jan",location:"Porur, Chennai",
  journey:"Outstation",km:"250",fare:"4,500",notes:"Window seat preferred",message:"Please call after 4 pm.",
  portal_url:"https://travels.ransangroups.com/customer.html",website:"https://travels.ransangroups.com",
  child:"1",infant:"0",source:"Website",company:"RanSan Travels",request_id:"REQ-DEMO-16",type:"Change dates",
  remarks:"📝 Remarks\nAlternative dates available.\n",reference:"PKG-DEMO-42",tracking_code:"DEMO-CODE",
  tracking_url:"https://travels.ransangroups.com/#rsStudioTrack",seats:"4",transmission:"Automatic",price:"₹18/km",
  total:"₹12,500",paid:"₹5,000",balance:"₹7,500",due_date:"10 Jan",travel_date:"18 Jan",
  due_line:"Payment due on 10 Jan.\n\n",travel_line:"Travel date 18 Jan\n",
  packages_url:"https://travels.ransangroups.com/#package",offers:"🏔️ Ooty & Coonoor\n🌿 Munnar & Alleppey\n🛕 Tirupati\n🌄 Kodaikanal\n🏖️ Goa\n[Calculated prices and highlights appear here]\n"
 };
 function renderCopy22(source,values){
  return source.replace(/\{\{([a-z_]+)\}\}/g,(tag,k)=>Object.prototype.hasOwnProperty.call(values,k)?String(values[k]):tag);
 }
 function campaign22(key,values,fallback){
  const def=state?.messageLibrary?.find(d=>d.key===key);
  return def?.override?renderCopy22(def.override,values):fallback;
 }
 function copyEditor22(def,refresh){
  const env=ctx.env,version=def.version;
  const editor=studioDialog(def.title+" · "+def.role,env+" · "+def.group+" · Saving updates future messages only.",(box,primary)=>{
   const wrap=e("div","rs22-compose"),left=e("div"),right=e("div","rs22-phone");
   const fieldBox=text(def.override||def.body,13),counter=e("small","rs22-count"),chips=e("div","rs22-chips");
   const preview=e("pre","rs22-chat"),err=e("div","rs22-warning");
   err.setAttribute("role","status");
   fieldBox.maxLength=def.key==="login_otp"?100:1600;
   const samples={...sample22,status:def.key==="change_approved"?"APPROVED":"REJECTED"};
   const draft=/^(crm|payment)_/.test(def.key);
   const help=def.note||(def.role==="Admin"?"The team receives this message when an enquiry is saved.":"The customer receives this message after submitting the request.");
   const note=e("p","ws-hint",help);
   if(draft)note.append(e("span","rs22-subnote","Dashboard users get updated presets at their next sign-in. Per-customer edits are preserved."));
   if(def.key!=="secure_payment"&&(def.group==="Payment reminders"||def.key==="crm_payment_reminder"))note.append(e("span","rs22-subnote","Add any payment link only to the individual reminder in the dashboard."));
   function update(){
    const value=fieldBox.value;
    const missing=def.required.filter(k=>!value.includes("{{"+k+"}}"));
    const unknown=value.replace(/\{\{([a-z_]+)\}\}/g,(tag,k)=>def.fields.includes(k)?"":tag);
    err.textContent=!value.trim()?"Enter a message.":missing.length?"Required fields missing · "+missing.map(k=>"{{"+k+"}}").join(" "):
     /[{}]/.test(unknown)?"Check the field names and double braces.":value.length>fieldBox.maxLength?"Shorten this message.":"";
    counter.textContent=value.length+" / "+fieldBox.maxLength;
    preview.textContent=renderCopy22(value,samples)+(def.key==="login_otp"?"\n\nYour OTP is:\n\n*••••••*\n\nValid for 5 minutes.\n\nDo not share this OTP with anyone.":"");
   }
   fieldBox.addEventListener("input",update);
   for(const key of def.fields){
    const tag="{{"+key+"}}",required=def.required.includes(key);
    const b=btn(tag,()=>{
     const a=fieldBox.selectionStart??fieldBox.value.length,z=fieldBox.selectionEnd??a;
     fieldBox.value=fieldBox.value.slice(0,a)+tag+fieldBox.value.slice(z);
     fieldBox.focus();fieldBox.setSelectionRange(a+tag.length,a+tag.length);update();
    },"rs22-token");
    b.title=(required?"Required · ":"")+"Insert "+key.replace(/_/g," ");
    b.dataset.required=String(required);chips.append(b);
   }
   left.append(field("Message text",fieldBox),counter,err);
   if(def.fields.length)left.append(e("p","ws-hint","Click a field to insert it. A dot marks a required field."),chips);
   right.append(e("strong","","WhatsApp preview"),e("small","","Sample details only"),preview);
   wrap.append(left,right);box.append(note,wrap);
   const actions=actionRow(box);
   actions.append(btn("Restore default",()=>{fieldBox.value=def.body;update();fieldBox.focus()}),
    primary(env==="TEST"?"Save in TEST":"Save in LIVE",async()=>{
     update();if(err.textContent)throw Error(err.textContent);
     if(ctx.env!==env||tab!=="whatsapp")throw Error("Reopen WhatsApp in the selected environment.");
     const body=fieldBox.value.trim(),reset=body===def.body;
     const result=await ctx.execute("studioSaveMessageCopy",{key:def.key,body,version,reset});
     const r=result.record;
     Object.assign(def,{version:r.version,override:r.data.body,updated:r.updated,editor:r.data.editor});
     if(draft){
      try{
       const cache=JSON.parse(sessionStorage.getItem("rsWaDrafts22")||"null");
       if(cache?.env===env){cache.templates[def.key]=def.override;sessionStorage.setItem("rsWaDrafts22",JSON.stringify(cache));}
      }catch(_){}
     }
     refresh();message(def.title+" · "+def.role+" saved in "+env+". No message was sent.");
    }));
   box.append(e("small","rs22-subnote","Restore default fills the editor. Save to apply your change."));
   update();
  });
  editor.classList.add("rs22-editor");
 }
 function library22(){
  const defs=state.messageLibrary;
  if(!Array.isArray(defs)){
   form("WhatsApp templates","Install the updated Apps Script files including WhatsAppTemplates.gs and redeploy the same web app to load the template library.");
   return;
  }
  const desk=Object.keys(deskLabels).map(role=>({role:role==="admin"?"Admin":"Customer",group:"Online Services Desk",title:deskLabels[role],desk:role}));
  const all=[...defs,...desk];
  const root=form("WhatsApp templates","Edit the messages RanSan sends or prepares for your team. Changes apply only in "+ctx.env+". Saving a template never sends WhatsApp.");
  const filters=e("div","rs22-filters"),search=input("","search"),role=select(["All recipients","Customer","Admin"],"All recipients");
  const group=select(["All groups",...new Set(all.map(d=>d.group))],"All groups");
  search.placeholder="Flight, OTP, payment…";
  filters.append(field("Search messages",search),field("Message group",group),field("Recipient",role));
  const totals=e("div","rs22-totals"),cards=e("div","rs22-cards");totals.setAttribute("aria-live","polite");
  root.append(filters,totals,cards);
  function refresh(){
   const q=search.value.trim().toLowerCase();
   const displayed=all.filter(d=>(group.value==="All groups"||group.value===d.group)&&(role.value==="All recipients"||role.value===d.role)&&
    [d.group,d.role,d.title,d.key||"",d.override||d.body||""].join(" ").toLowerCase().includes(q));
   cards.replaceChildren();totals.textContent=displayed.length+" of "+all.length+" templates · "+ctx.env;
   if(!displayed.length)cards.append(e("p","ws-hint","No matching templates. Try another name or clear the filters."));
   for(const d of displayed){
    const b=e("div","rs22-tile"),head=e("div","rs22-meta"),copy=e("div","rs22-copy");
    const saved=d.desk?state.deskTemplates?.record:null;
    const changed=d.desk?saved?.data[d.desk]!==undefined&&saved.data[d.desk]!==state.deskTemplates.defaults[d.desk]:!!d.override;
    b.dataset.role=d.role;
    head.append(e("span","rs22-role",d.role),e("span",changed?"rs22-custom":"",changed?"Edited":"Default"));
    const date=d.desk?saved?.updated:d.updated;
    copy.append(head,e("strong","",d.title),e("small","",d.group));
    if(date)copy.append(e("small","",new Date(date).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})+" IST"+(d.editor?" · "+d.editor:"")));
    const edit=btn(d.desk?"Edit pair":"Edit",()=>d.desk?deskTemplateEditor(refresh):copyEditor22(d,refresh));
    edit.setAttribute("aria-label","Edit "+d.title+" · "+d.role);
    b.append(copy,edit);cards.append(b);
   }
  }
  search.addEventListener("input",refresh);group.addEventListener("change",refresh);role.addEventListener("change",refresh);refresh();
  return refresh;
 }
 function deskTemplateEditor(refresh){
  const settings=state.deskTemplates,env=ctx.env;
  if(!settings?.defaults)throw Error("Redeploy the updated Apps Script to edit online service templates.");
  studioDialog("Online service templates",env+" · Changes apply to new enquiries only. Saving never sends a message.",(box,primary)=>{
   const saved=settings.record?.data||settings.defaults,fields={};
   const sample={service:"Document & print support",contact:"👤 Arun\n📱 +91 ••••• •••••",name:"Arun",request:"> Could you print my travel documents?"};
   for(const role of ["admin","customer"]){
    const admin=role==="admin",area=text(saved[role],admin?6:9),preview=e("pre","wst21-preview");
    const section=e("section","wst21-template");
    fields[role]=area;area.maxLength=1600;
    const note=admin?"Keep {{service}}, {{contact}} and {{request}}.":"Keep {{name}} and {{service}}. The acknowledgement excludes private request details.";
    const example=()=>{
     const body=area.value.replace(/\{\{([a-z]+)\}\}/g,(token,k)=>Object.hasOwn(sample,k)?sample[k]:token);
     const reference="🎫 Reference  ONL-EXAMPLE\n🕒 Date and time in India";
     const heading=env==="TEST"?"🧪 TEST · "+deskLabels[role]+"\n":"";
     preview.textContent=heading+(admin?"💬 RanSan Online Services\n"+reference+"\n\n"+body:
      "✨ RanSan Travels · Online Services\n\n"+body+"\n\n"+reference+"\n🟢 Enquiry received\nThis confirms receipt only. Booking confirmation is separate.\n🔐 Never share an OTP or password.\n💬 24/7 online support · Setup number\n💙 RanSan Travels\nA RanSan Group Company");
    };
    area.addEventListener("input",example);example();
    const details=e("details"),toggle=e("summary","","Preview with sample details");
    details.append(toggle,preview);
    section.append(field(deskLabels[role],area),e("p","ws-hint",note),details,
     btn("Restore "+(admin?"admin":"customer")+" default",()=>{area.value=settings.defaults[role];example()}));
    box.append(section);
   }
   box.append(e("p","ws-hint","The reference, timestamp and TEST labels are added automatically."),
    primary("Save both templates",async()=>{
     if(ctx.env!==env||tab!=="whatsapp")throw Error("Reopen the current environment before saving.");
     const result=await ctx.execute("studioDeskTemplates",{templates:{admin:fields.admin.value,customer:fields.customer.value},version:settings.record?.version||""});
     settings.record=result.record;if(typeof refresh==="function")refresh();
     message("Both templates saved for new "+env+" enquiries.");
    }));
  });
 }
 function deskHistory(row,copy){
  const pair=row.data.notifications;
  if(!pair)return;
  const blocks=e("div","wst21-pair");
  const blocked=Object.values(pair).some(s=>s.status==="pending");
  const env=ctx.env;
  for(const role of ["admin","customer"]){
   const item=pair[role],label=deskLabels[role],attempts=item.attempts||[],status=item.status;
   const card=e("div","wst21-lane"),pill=e("span","wst21-status",status==="accepted"?"Provider accepted":status);
   pill.dataset.state=status;
   card.append(e("strong","",label),pill);
   const details=e("details"),summary=e("summary","",attempts.length+" attempt"+(attempts.length===1?"":"s"));
   details.append(summary);
   for(const t of attempts.slice().reverse()){
    const hints=[new Date(t.at).toLocaleString("en-IN",{timeZone:"Asia/Kolkata"})+" IST",t.actor,t.status];
    if(t.http)hints.push("HTTP "+t.http);
    if(t.recipient)hints.push("To ••••"+String(t.recipient).slice(-4));
    details.append(e("p","ws-hint",hints.join(" · ")));
   }
   if(attempts.length)card.append(details);
   if(!blocked&&["rejected","not configured"].includes(status)){
    const trigger=btn("Retry "+(role==="admin"?"admin":"customer"),async()=>{
     const destination=env==="TEST"?"the number in TEST Setup":role==="admin"?"the LIVE desk number":"the customer’s saved number";
     if(!await confirm("Send only the "+label.toLowerCase()+" for "+row.data.reference+" to "+destination+"?",env+" · Retry WhatsApp","Retry message"))return;
     if(ctx.env!==env||tab!=="whatsapp")throw Error("Refresh the history for the current environment.");
     trigger.disabled=true;
     try{
      const result=await write("studioDeskRetry",{id:row.id,version:row.version,role,confirmed:true});
      render();message(label+" · "+result.status,result.status!=="accepted");
     }finally{trigger.disabled=false}
    });
    card.append(trigger);
   }
   if(status==="unconfirmed")card.append(e("small","","Check provider history before any further action."));
   blocks.append(card);
  }
  copy.append(blocks);
 }
 function whatsapp(){
  title("WhatsApp Campaigns","Campaigns require opt-in. TEST campaigns stay simulated. Online service enquiries have separate WhatsApp notifications.");
  const refreshCopies=library22();
  const serviceDesk=form("Online Services Desk",ctx.env==="TEST"?
   "Both WhatsApp copies go only to the testing number in TEST Setup. Each copy is labelled TEST.":
   "The team gets the full enquiry. Consenting customers receive an acknowledgement with the same reference.");
  const actions=actionRow(serviceDesk);
  actions.append(btn("Edit enquiry templates",()=>deskTemplateEditor(refreshCopies),"ws-main"),btn("View message history",()=>history.scrollIntoView({block:"start"})));
  const b=form("Consent & customer segments"),data={name:"",phone:"",segment:"Family",birthday:"",evidence:"",optIn:false};let editing=null;const holder=e("div");b.append(holder);
  function editor(){holder.replaceChildren();const g=grid(holder);for(const [k,l] of [["name","Name"],["phone","Phone (+country code)"],["birthday","Birthday MM-DD (optional)"],["evidence","Consent source/date or opt-out reason"]]){const n=input(data[k]);n.addEventListener("input",()=>data[k]=n.value);g.append(field(l,n));}const seg=select(["Domestic","International","Pilgrimage","Family","Corporate","Other"],data.segment);seg.addEventListener("change",()=>data.segment=seg.value);g.append(field("Segment",seg));const opt=check(data.optIn,"Promotional WhatsApp opt-in confirmed");opt.control.addEventListener("change",()=>data.optIn=opt.control.checked);holder.append(opt.node,btn(editing?"Save contact changes":"Save contact",async()=>{await write("studioSaveRecord",{kind:"Contacts",id:editing?.id||uuid(),version:editing?.version||"",record:data});render();},"ws-main"));}
  editor();items(b,records("Contacts"),r=>r.data.name+" · +"+r.data.phone,(r,copy,a)=>{copy.append(e("span","wst-pill "+(r.data.optIn?"active":"expired"),r.data.segment+" · "+(r.data.optIn?"Opted in":"Excluded")));a.append(btn("Edit",()=>{editing=r;Object.assign(data,clone(r.data));editor();}),btn("Opt out",async()=>{if(!await confirm("Exclude this contact from promotional sends?","Opt out","Exclude","danger"))return;await write("studioSaveRecord",{kind:"Contacts",id:r.id,version:r.version,record:{...r.data,optIn:false,evidence:"Opt-out recorded "+new Date().toISOString()}});render();},"ws-danger"));});
  const templates=form("Message templates"),name=input(),body=text("",6);templates.append(field("Template name",name),field("Message",body));let editingTemplate=null;templates.append(btn("Save template",async()=>{await write("studioSaveRecord",{kind:"Templates",id:editingTemplate?.id||uuid(),version:editingTemplate?.version||"",record:{name:name.value,text:body.value}});render();},"ws-main"));
  items(templates,records("Templates"),r=>r.data.name,(r,copy,a)=>{copy.append(e("p","ws-hint",r.data.text.slice(0,150)));a.append(btn("Edit",()=>{editingTemplate=r;name.value=r.data.name;body.value=r.data.text;}));});
  const send=form("Campaign composer","Select up to five consented recipients. Delivery is shown only when the provider actually verifies it; acceptance is not delivery."),draft=text("",10),segment=select(["All","Domestic","International","Pilgrimage","Family","Corporate","Other"],"All"),template=select([["","Choose template"],...records("Templates").map(r=>[r.id,r.data.name])],"");const ids=new Set(),list=e("div","wst-contact-list");let requestId=uuid();function changed(){requestId=uuid();}
  template.addEventListener("change",()=>{const t=find("Templates",template.value);if(t)draft.value=t.data.text;changed();});send.append(field("Template",template),field("Filter segment",segment),field("Message preview",draft),list);
  function drawRecipients(){list.replaceChildren();for(const r of records("Contacts").filter(r=>r.data.optIn&&(segment.value==="All"||r.data.segment===segment.value))){const c=check(ids.has(r.id),r.data.name+" · +"+r.data.phone);c.control.addEventListener("change",()=>{if(c.control.checked&&ids.size>=5){c.control.checked=false;message("Maximum five recipients per send.",true);return;}c.control.checked?ids.add(r.id):ids.delete(r.id);changed();});list.append(c.node);} }
  segment.addEventListener("change",drawRecipients);draft.addEventListener("input",changed);drawRecipients();const a=actionRow(send);
  a.append(btn("Birthday draft",()=>{const mmdd=new Date(Date.now()+19800000).toISOString().slice(5,10);ids.clear();records("Contacts").filter(r=>r.data.optIn&&r.data.birthday===mmdd).slice(0,5).forEach(r=>ids.add(r.id));segment.value="All";draft.value=campaign22("promo_birthday",{packages_url:S.site+"/#rsStudio"},"🎂 Happy Birthday from RanSan Travels! Wishing you a wonderful year and many memorable journeys. Reply STOP to opt out.");changed();drawRecipients();message(ids.size+" opted-in birthdays today.");}),btn("Festival draft",()=>{draft.value=campaign22("promo_festival",{packages_url:S.site+"/#rsStudio"},"🌟 *RanSan Travels – Seasonal holiday offers*\nDiscover our current packages: "+S.site+"/#rsStudio\nReply with your travel dates for a personalised quotation. Reply STOP to opt out.");changed();}),btn("Pending quotation follow-up",()=>{const pending=records("Quotes").filter(r=>r.data.status==="Draft"),contacts=records("Contacts").filter(r=>r.data.optIn&&pending.some(q=>q.data.phone===r.data.phone));ids.clear();contacts.slice(0,5).forEach(r=>ids.add(r.id));segment.value="All";draft.value=campaign22("promo_followup",{packages_url:S.site+"/#rsStudio"},"👋 Hello from RanSan Travels! Would you like help with your pending holiday quotation? Reply with your preferred dates. Reply STOP to opt out.");changed();drawRecipients();message(ids.size+" opted-in contacts have pending quotes.");}));
  const results=e("div","wst-list");send.append(btn(ctx.env==="TEST"?"Simulate campaign":"Send campaign",async()=>{if(!ids.size||!draft.value.trim())throw Error("Select recipients and prepare a message.");const selected=records("Contacts").filter(r=>ids.has(r.id));if(!await confirm((ctx.env==="TEST"?"Simulate":"Send real WhatsApp messages to")+" "+selected.map(r=>r.data.name+" +"+r.data.phone).join(", ")+"?\nReview the message and current consent.","Confirm WhatsApp campaign",ctx.env==="TEST"?"Simulate":"Send"))return;const response=await ctx.execute("studioSend",{contactIds:[...ids],message:draft.value,template:find("Templates",template.value)?.data.name||"Manual draft",requestId,confirmed:true});results.replaceChildren();for(const r of response.results||[])results.append(e("p","wst-list-item","+"+r.number+" · "+r.status+" · "+r.detail));message(response.pending?"Request already pending; check provider.":ctx.env==="TEST"?"Simulation complete. Nothing sent.":"Request processed. Check each recipient result.");if(!response.pending){ids.clear();changed();drawRecipients();}await read();},"ws-main"),results);
  const history=form("Message history (latest saved requests)","Each message has its own status. Retry a rejected message or correct Setup first. Accepted means the provider took the request. Delivery remains unconfirmed.");
  actionRow(history).append(btn("Refresh history",async()=>{await read();render();view.querySelector(".wst21-history")?.scrollIntoView?.({block:"start"})}));
  history.classList.add("wst21-history");
  items(history,records("Messages").slice().reverse(),r=>r.data.kind+" · "+(r.data.reference||r.id),(r,copy)=>{
   const d=r.data;
   if(d.kind==="Online service enquiry"&&d.customer){
    const c=d.customer,details=e("details"),summary=e("summary","","View enquiry");
    copy.append(e("p","ws-hint",d.notifications?c.service:c.service+" · WhatsApp "+d.status));
    deskHistory(r,copy);
    details.append(summary,e("p","ws-hint",[c.name,"+"+c.phone,c.email].filter(Boolean).join(" · ")),e("p","",c.request));
    details.style.overflowWrap="anywhere";copy.append(details);return;
   }
   if(d.recipient)copy.append(e("p","ws-hint","+"+d.recipient+" · "+d.status));
   for(const x of d.results||[])copy.append(e("p","ws-hint","+"+x.number+" · "+x.status+" · "+x.detail));
  });
 }
 function analytics(){
  title("Website Analytics","Real events aggregated from the website. No page-view numbers are invented. Visit counts are approximate consented sessions, package events are deduplicated.");
  const b=form("Tracking preference");const c=check(working.analytics,"Enable optional anonymous analytics for visitors");c.control.addEventListener("change",()=>{working.analytics=c.control.checked;dirty=true;});b.append(c.node);saveConfigButtons(b);
  const stats=form("Last 30 days"),cut=new Date(Date.now()-30*86400000).toISOString().slice(0,10),arr=records("Analytics").map(r=>r.data).filter(r=>r.day>=cut),tot=event=>arr.filter(r=>r.event===event).reduce((a,r)=>a+r.count,0),g=e("div","wst-kpis");for(const [label,k] of [["Consented visit sessions","visit"],["Package views","package_view"],["WhatsApp clicks","whatsapp_click"],["Enquiries received","enquiry"]]){const box=e("div","wst-kpi");box.append(e("small","",label),e("strong","",tot(k)));g.append(box);}stats.append(g);const map={};arr.filter(x=>x.event==="package_view").forEach(x=>map[x.slug]=(map[x.slug]||0)+x.count);const ranked=Object.entries(map).sort((a,b)=>b[1]-a[1]).slice(0,12),max=ranked[0]?.[1]||1;stats.append(e("h3","","Most viewed packages"));for(const [slug,count] of ranked){const row=e("div","wst-bar-row"),track=e("div","wst-bar"),fill=e("span");fill.style.width=count/max*100+"%";track.append(fill);row.append(e("span","",slug+" · "+count),track);stats.append(row);}if(!ranked.length)stats.append(e("p","ws-hint","No consented package views recorded."));
 }
 function history(){
  title("Backup, activity & diagnostics","Automatically archives previous published Studio configuration and hero versions. Restores are explicit and do not overwrite bookings or payments.");
  const b=form("Restore published configuration");items(b,records("History").slice().reverse(),r=>r.data.kind+" · "+r.data.actor,(r,copy,a)=>a.append(btn("Restore snapshot",async()=>{if(!await confirm("Restore this published "+r.data.kind+" snapshot? The current configuration will first be backed up.","Restore website configuration","Restore","danger"))return;await write("studioRestore",{id:r.id,confirmed:true},true);render();message("Snapshot restored. Refresh the homepage to review.");},"ws-danger")));
  b.append(btn("Download public configuration backup",()=>S.download(new Blob([JSON.stringify({content:state.config,hero:ctx.model.hero.data,catalogues:ctx.model.catalogs},null,2)],{type:"application/json"}),"RanSan_"+ctx.env+"_Website_Backup.json")));
  const audit=form("Admin activity log");items(audit,records("Audit").slice().reverse(),r=>r.data.action+" · "+r.data.actor,(r,copy)=>copy.append(e("p","ws-hint",r.data.ref)));
  const h=form("API & image diagnostics","Checks API reachability and loads at most 30 current catalogue images. External host failures are reported, not automatically deleted.");const out=e("div");h.append(btn("Run health check",async()=>{out.textContent="Checking…";const images=ctx.model.catalogs.packages.rows.map(r=>r.fields.Image).concat(ctx.model.catalogs.rentals.rows.map(r=>r.fields.image)).filter(Boolean).slice(0,30);const res=await Promise.all(images.map(url=>new Promise(resolve=>{const img=new Image();let finished=false;const done=ok=>{if(!finished){finished=true;resolve({url,ok});}};img.onload=()=>done(true);img.onerror=()=>done(false);img.src=S.image(url);setTimeout(()=>done(false),8000);})));out.replaceChildren(e("p","ws-status success","Admin API connected. "+res.filter(x=>x.ok).length+"/"+res.length+" images loaded."));for(const x of res.filter(x=>!x.ok))out.append(e("p","ws-hint","Failed or timed out: "+x.url));}),out);
 }
 function render(){if(!view?.isConnected)return;({seo,content,campaigns,media,reviews,pricing:quote,whatsapp,analytics,history}[tab]||history)();}
 // Payment recovery has its own private settings. It must not read, publish or
 // discard an open website draft just to refresh the status of the timer.
 function paymentSync(root,settings,revision){
  const env=settings.env,other=env==="TEST"?"LIVE":"TEST";
  const visible=()=>root.isConnected&&revision===requestRevision;
  const sameSession=()=>["TEST","LIVE"].includes(env)&&
    String(sessionStorage.getItem("env")||"").toUpperCase()===env;
  const time=ms=>ms?new Date(ms).toLocaleString("en-IN",{
    timeZone:"Asia/Kolkata",day:"numeric",month:"short",year:"numeric",hour:"numeric",minute:"2-digit",second:"2-digit"
  })+" IST":"No run recorded";
  let pending=false;
  root.dataset.module="paymentSync";
  const head=e("header","wst-module-header"),top=e("div","wst-module-top");
  const icon=e("span","wst-module-icon","⟳"),copy=e("div","wst-module-copy");
  icon.setAttribute("aria-hidden","true");
  copy.append(e("h2","","Payment Sync"),e("p","","Check pending Razorpay orders when a customer closes checkout or a confirmation arrives late."));
  top.append(icon,copy,e("span","wst-env-pill "+env.toLowerCase(),"● "+env));
  const scope=e("p","rs24-scope","Manage "+env+" here. To change "+other+", sign in to the dashboard as a "+other+" administrator.");
  head.append(top,scope);
  const feedback=e("div","wst-feedback"),body=e("div","rs24-content");
  feedback.setAttribute("role","status");feedback.setAttribute("aria-live","polite");
  root.replaceChildren(head,feedback,body);
  function tell(text,error=false){
   feedback.dataset.state=error?"error":"ok";
   feedback.textContent=text;
  }
  function statusRow(label,value){
   const line=e("div","rs24-line");line.append(e("span","",label),e("strong","",value));return line;
  }
  function draw(data){
   const {setting,last,serverTime,lastTimer}=data,on=setting.enabled;
   const card=e("section","rs24-control"),intro=e("div","rs24-intro");
   card.dataset.on=String(on);
   intro.append(e("small","rs24-kicker",env+"  /  RAZORPAY"),
     e("h3","","Automatic payment sync"),
     e("p","",on?"The next scheduled run will check pending "+env+" orders.":"Scheduled runs skip "+env+" orders."));
   const toggle=S.button("",()=>change(setting),"rs24-switch");
   toggle.setAttribute("role","switch");toggle.setAttribute("aria-checked",String(on));
   toggle.setAttribute("aria-label",env+" automatic payment sync");
   toggle.title=(on?"Pause ":"Enable ")+env+" sync";
   toggle.append(e("span","rs24-track"),e("strong","",on?"ON":"OFF"));
   const by=setting.changed?"Changed by "+setting.by+" · "+time(setting.changed):
     setting.version==="invalid"?"Saved setting unreadable. Sync is paused until you enable it again.":"Initial setting for "+env;
   card.append(intro,toggle,e("div","rs24-by",by));
   const health=e("section","rs24-health"),tools=e("div","rs24-tools");
   tools.append(e("h3","",env+" sync activity"),S.button("↻ Refresh status",()=>refresh(),"ws-secondary"));
   health.append(tools,statusRow("Shared timer last ran",lastTimer?time(lastTimer):"Waiting for a timer event"));
   if(on&&(!lastTimer||serverTime-lastTimer>900000)){
    health.append(e("p","rs24-warn","No recent timer event. Allow five minutes after installation, then refresh. If still missing, check the syncRanSanPayments trigger in Apps Script."));
   }
   if(last){
    const states={running:"Running",complete:"Completed",limited:"Batch limit reached",error:"Unable to read orders",stopped:"Setting changed"};
    let label=last.state==="running"&&serverTime-last.started>360000?"Completion unconfirmed":states[last.state];
    if(last.failed&&last.state==="complete")label="Completed with errors";
    health.append(statusRow("Last "+env+" run"+(last.timed?" · Timer":" · Manual"),time(last.finished||last.started)),
      statusRow("Run status",label||"Unknown"));
    const totals=e("div","rs24-counts");
    for(const [k,title] of [["checked","Checked"],["posted","Posted"],["review","For review"],["failed","Errors"]]){
     const item=e("div","rs24-counter");item.append(e("span","",title),e("strong","",String(last[k])));totals.append(item);
    }
    health.append(totals);
    if(last.failed||last.state==="error")
      health.append(e("p","rs24-warn","Check "+env+" Setup, Razorpay keys and Apps Script executions. Use Collections → Payment links to inspect individual orders."));
    if(last.review)health.append(e("p","rs24-warn","Check the flagged payments under Collections → Payment links before requesting payment again."));
   }else health.append(statusRow("Last "+env+" run","No run recorded"));
   const help=e("details","rs24-guide"),list=e("ul");
   help.append(e("summary","","What does this switch control?"));
   for(const text of [
    "Keep one time-driven trigger for syncRanSanPayments every five minutes. Both environments use it. The switch does not install or remove triggers.",
    "Each run checks up to 20 pending orders per enabled environment, including delayed payments up to 48 hours after a link expires. Only verified captures can update bookings.",
    "Pausing does not cancel links. Checkout verification, the customer portal and Check Payment continue to work.",
    "Changes take effect when confirmed and stay separate from published website content. The counts above apply to the last run only."
   ])list.append(e("li","",text));
   help.append(list);
   body.replaceChildren(card,health,help);
  }
  function validate(result){
   if(!sameSession()||result.env!==env||typeof result.setting?.enabled!=="boolean"||
      !result.setting.version||!Number.isFinite(result.serverTime))
     throw Error("Could not verify the "+env+" setting. Sign in again and refresh.");
  }
  function problem(err,saving){
   const msg=err?.message||"Connection interrupted.";
   tell((saving?"Confirm the saved state before trying again. ":"")+
     (/Choose a valid booking|Unknown payment action/.test(msg)?"Deploy the updated PaymentLinks.gs to the current web app and refresh.":msg),true);
   body.replaceChildren(S.button("Refresh status",()=>refresh(),"ws-secondary"));
  }
  async function refresh(){
   if(pending||!visible())return;
   pending=true;body.setAttribute("aria-busy","true");tell("Reading "+env+" sync settings…");
   body.replaceChildren();
   let timeout;
   try{
    if(!sameSession())throw Error("Your environment changed. Sign in again.");
    const result=await Promise.race([
     settings.request("rsPaymentAdmin",{op:"syncRead"}),
     new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error("The settings request timed out.")),30000);})
    ]);
    if(!visible())return;
    validate(result);draw(result);tell("");
   }catch(err){if(visible())problem(err,false);}
   finally{clearTimeout(timeout);pending=false;body.setAttribute("aria-busy","false");}
  }
  async function change(setting){
   if(pending||!visible())return;
   const enabled=!setting.enabled,verb=enabled?"Enable":"Pause";
   const prompt=enabled?
     "The next scheduled run can record verified payments against "+(env==="LIVE"?"real LIVE":"TEST")+" bookings. It will also check eligible older orders.":
     "Scheduled recovery will stop for "+env+". Checkout confirmation and manual payment checks stay available.";
   pending=true;
   try{
    const accepted=await settings.confirm(prompt+" The "+other+" setting stays unchanged.",{
     title:verb+" "+env+" payment sync?",label:verb+" "+env+" sync",tone:env==="LIVE"?"danger":enabled?"green":"amber"
    });
    if(!accepted||!visible())return;
    if(!sameSession())throw Error("Your environment changed. Sign in again.");
    const result=await settings.execute("rsPaymentAdmin",{
     op:"syncSave",enabled,version:setting.version,confirmed:true,confirmEnv:env
    });
    if(!visible())return;
    validate(result);
    if(result.setting.enabled!==enabled)throw Error("The requested setting was not confirmed.");
    draw(result);tell(env+" automatic sync "+(enabled?"enabled.":"paused."));
    body.querySelector(".rs24-switch")?.focus({preventScroll:true});
   }catch(err){if(visible())problem(err,true);}
   finally{pending=false;}
  }
  return refresh();
 }
 async function mount(panel,settings){ctx=settings;tab=settings.tab;const seq=++requestRevision;view=e("div","wst-view");panel.replaceChildren(view);
  if(tab==="paymentSync")return paymentSync(view,settings,seq);
  view.append(e("p","ws-status","Loading Website Studio…"));try{await read();if(seq!==requestRevision||!view.isConnected)return;render();}catch(err){if(seq!==requestRevision||!view.isConnected)return;view.replaceChildren(e("p","ws-status error",err.message));}}
 window.RanSanStudioAdmin={mount,get dirty(){return dirty;},reset(){state=null;working=null;dirty=false;requestRevision++;},get pricingCallbacks(){return {onLoadPricing:loadPricing,onSavePricing:savePricing};}};
})();
