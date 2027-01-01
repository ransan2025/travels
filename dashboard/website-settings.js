/* Website content administration. Every write is independently authorized by Apps Script. */
(function () {
    "use strict";
    const $ = id => document.getElementById(id);
    const panel = $("wsPanel"), status = $("wsStatus"), dialog = $("wsRecordDialog");
    const env = String(sessionStorage.getItem("env") || "LIVE").toUpperCase();
    const token = sessionStorage.getItem("rsWebsiteToken");
    const clone = value => JSON.parse(JSON.stringify(value));
    const defaults = clone(heroLiveData);
    const names = {
        rating:"Ticker rating",stars:"Rating stars",items:"Live hero ticker",trustBar:"Trust ticker",
        greetings:"Daily greetings",specialEvents:"Festival & seasonal campaigns",brand:"Brand defaults",
        badgeTexts:"Rotating hero badges",heroTitles:"Hero headlines",typingTexts:"Typing animation",
        rotatingDestinations:"Rotating destinations",spotlightMessages:"Spotlight messages",liveStats:"Live booking stats",
        cta:"Call-to-action buttons",seasonalMessages:"Seasonal messages",trustMetrics:"Trust metric defaults"
    };
    const unused = new Set(["brand","seasonalMessages","trustMetrics"]);
    const labels = key => String(key).replace(/_/g," ").replace(/([a-z])([A-Z])/g,"$1 $2").replace(/^./,s=>s.toUpperCase());
    let model = null, draft = null, tab = "hero", heroSection = "items", heroDirty = false, catalogDirty = false, busy = false, selected = null;
    const catalogView = { packages:{search:"",filter:"All"}, rentals:{search:"",filter:"All"} };
    let opener = null;
    $("wsHeroCount").textContent = Object.keys(names).length;
    $("wsEnv").textContent=env+" environment";
    $("wsEnv").classList.toggle("test",env==="TEST");

    const el = (tag,cls,text) => {
        const n=document.createElement(tag);
        if(cls)n.className=cls;
        if(text!==undefined)n.textContent=String(text);
        return n;
    };
    function btn(text,handler,cls="ws-secondary") {
        const b=el("button",cls,text);b.type="button";b.addEventListener("click",handler);return b;
    }
    // One operation at a time. Progress is estimated until a real server response
    // arrives; 100% is only shown after the local workspace has updated.
    const operationDialog = $("wsOperationDialog");
    const operationKinds = {
        studio: ["Website Studio","Saving or processing your request…","Studio request completed"],
        whatsapp: ["WhatsApp offers","Processing the offer request…","WhatsApp request processed"],
        load: ["Preparing your workspace","Loading website settings…","Settings loaded"],
        publish: ["Publishing website content","Saving hero and campaign content…","Website content published"],
        savePackage: ["Saving holiday package","Saving package details…","Package saved"],
        saveRental: ["Saving car rental","Saving vehicle details…","Vehicle saved"],
        deletePackage: ["Deleting holiday package","Removing package from catalogue…","Package deleted"],
        deleteRental: ["Deleting car rental","Removing vehicle from catalogue…","Vehicle deleted"]
    };
    let operation = null, operationTimer = null, operationCloseTimer = null, toastTimer = null, toastHost = null;
    function clearToast() {
        clearTimeout(toastTimer);
        if(toastHost) toastHost.replaceChildren();
        toastHost = null;
    }
    function showToast(message, state) {
        clearToast();
        let host = $("wsToastHost");
        if(dialog.open) {
            host = dialog.querySelector(".ws-toast-in-dialog");
            if(!host) {
                host = el("div","ws-toast-stack ws-toast-in-dialog");
                host.setAttribute("aria-hidden","true");
                dialog.append(host);
            }
        }
        if(!host)return;
        const toast = el("div","ws-toast "+state);
        const icon = el("span","ws-toast-icon",state==="success"?"✓":"!");
        toast.append(icon,el("span","ws-toast-message",message));
        host.replaceChildren(toast);toastHost=host;
        toastTimer=setTimeout(clearToast,state==="success"?3200:5200);
    }
    function progress(value, stage) {
        $("wsOperationRing").style.setProperty("--ws-progress",value+"%");
        $("wsOperationRing").setAttribute("aria-valuenow",String(value));
        $("wsOperationPercent").textContent=value+"%";
        $("wsOperationStep1").dataset.state=stage===1?"active":stage==="error"?"error":"done";
        $("wsOperationStep2").dataset.state=stage===2?"active":stage===3?"done":"pending";
    }
    function beginOperation(kind) {
        clearTimeout(operationCloseTimer);clearInterval(operationTimer);clearToast();
        const content=operationKinds[kind]||operationKinds.load;
        operation={content,focus:document.activeElement,result:null,stage:1};
        $("wsOperationTitle").textContent=content[0];
        $("wsOperationMessage").textContent=content[1];
        $("wsOperationHint").textContent="Waiting for the server response.";
        progress(8,1);
        if(!operationDialog.open)operationDialog.showModal();
        document.body.classList.add("ws-operation-open");
        const started=Date.now();
        operationTimer=setInterval(()=>{
            if(!operation||operation.stage!==1)return;
            // Bounded, asymptotic estimate — never imply the request has completed.
            progress(Math.min(86,Math.round(8+78*(1-Math.exp(-(Date.now()-started)/4300)))),1);
        },160);
    }
    function operationResponseReceived() {
        if(!operation)return;
        clearInterval(operationTimer);operation.stage=2;
        $("wsOperationMessage").textContent="Updating your workspace…";
        $("wsOperationHint").textContent="Server response received.";
        progress(92,2);
    }
    function finishOperation(state,text) {
        if(!operation)return;
        clearInterval(operationTimer);
        operation.result={state,message:state==="success"?operation.content[2]:"Operation failed. See the details below."};
        if(state==="success") {
            operation.stage=3;
            $("wsOperationMessage").textContent=operation.content[2];
            $("wsOperationHint").textContent="Workspace is up to date.";
            progress(100,3);
        } else {
            operation.stage="error";
            $("wsOperationMessage").textContent="Unable to complete request";
            $("wsOperationHint").textContent="Review the error and try again.";
            $("wsOperationStep1").dataset.state="error";
            $("wsOperationStep2").dataset.state="pending";
        }
    }
    function endOperation() {
        clearInterval(operationTimer);
        if(!operation)return;
        const current=operation;
        const close=()=>{
            if(operation!==current)return;
            if(operationDialog.open)operationDialog.close();
            document.body.classList.remove("ws-operation-open");
            operation=null;
            const focus=current.focus;
            if(focus&&focus.isConnected&&!focus.disabled&&(!dialog.open||dialog.contains(focus)))focus.focus({preventScroll:true});
            else if(!dialog.open) {
                const fallback=panel.querySelector(".ws-search")||$("wsRefresh");
                if(fallback&&!fallback.disabled)fallback.focus({preventScroll:true});
            }
            if(current.result)showToast(current.result.message,current.result.state);
        };
        // Keep a very brief confirmation frame after a successful update.
        if(current.result?.state==="success")operationCloseTimer=setTimeout(close,220);
        else close();
    }
    operationDialog.addEventListener("cancel",e=>e.preventDefault());
    function setStatus(text, state="") {
        status.textContent=text; status.className="ws-status "+state;
        const modalStatus = $("wsModalStatus");
        if (dialog.open && modalStatus) {
            modalStatus.hidden = false;
            modalStatus.textContent=text;
            modalStatus.className="ws-status "+state;
        }
        if(state==="success"||state==="error"){
            if(operation)finishOperation(state,text);
            else showToast(state==="error"?text:"Changes saved",state);
        }
    }
    const norm = value => String(value ?? "").trim().toLowerCase();
    function tone(value) {
        const v=norm(value);
        if (["active","available","published","yes","live"].includes(v)) return "green";
        if (["domestic","sedan","standard"].includes(v)) return "blue";
        if (["international","suv","luxury","premium","content"].includes(v)) return "violet";
        if (["limited","draft","test"].includes(v)) return "amber";
        if (["hidden","hide","unavailable","inactive"].includes(v)) return "red";
        if (["mpv","tempo traveller","fleet"].includes(v)) return "teal";
        return "slate";
    }
    function pill(text, color, isStatus=false) {
        const n=el("span","ws-pill"+(isStatus?" status":""),text || "Not set");
        n.dataset.tone=color || tone(text);
        return n;
    }
    function summaryCards(items) {
        const grid=el("div","ws-summary");
        for (const {label,number,color,icon,key} of items) {
            const card=el("div","ws-summary-card");card.dataset.tone=color;
            const i=el("span","ws-summary-icon",icon);i.setAttribute("aria-hidden","true");
            const body=el("div"),value=el("strong","",number);if(key)value.id=key;body.append(value,el("small","",label));
            card.append(i,body);grid.append(card);
        }
        return grid;
    }
    function updateEditIndicator() {
        const indicator = $("wsEditIndicator");
        if (indicator) {
            indicator.replaceChildren(pill(catalogDirty?"Unsaved changes":"Editing record",catalogDirty?"amber":"slate",true));
        }
    }
    function isDirty(){ return heroDirty || catalogDirty || !!window.RanSanStudioAdmin?.dirty; }
    const confirmDialog = $("wsConfirmDialog");
    let confirmation = null;
    function finishConfirmation(answer) {
        if(!confirmation)return;
        const pending=confirmation;confirmation=null;
        if(confirmDialog.open)confirmDialog.close();
        if(pending.focus?.isConnected && !pending.focus.disabled)pending.focus.focus({preventScroll:true});
        pending.resolve(answer);
    }
    $("wsConfirmCancel").addEventListener("click",()=>finishConfirmation(false));
    $("wsConfirmAccept").addEventListener("click",()=>finishConfirmation(true));
    confirmDialog.addEventListener("cancel",event=>{event.preventDefault();finishConfirmation(false);});
    confirmDialog.addEventListener("click",event=>{
        if(event.target!==confirmDialog)return;
        const r=confirmDialog.getBoundingClientRect();
        if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)finishConfirmation(false);
    });
    confirmDialog.addEventListener("close",()=>{if(confirmation&&!confirmDialog.open)finishConfirmation(false);});
    function askConfirm(message, settings={}) {
        if(confirmation || busy)return Promise.resolve(false);
        confirmDialog.dataset.tone=settings.tone||"amber";
        $("wsConfirmTitle").textContent=settings.title||"Confirm changes";
        $("wsConfirmMessage").textContent=message;
        $("wsConfirmEnv").textContent=env==="TEST"?"TEST environment":"LIVE environment";
        $("wsConfirmIcon").textContent=settings.tone==="danger"?"!":settings.tone==="green"?"✓":"?";
        $("wsConfirmAccept").textContent=settings.label||"Confirm";
        return new Promise(resolve=>{
            confirmation={resolve,focus:document.activeElement};
            try {confirmDialog.showModal();$("wsConfirmCancel").focus({preventScroll:true});}
            catch(_){finishConfirmation(false);}
        });
    }
    function confirmDiscard(){return !isDirty()||askConfirm("Discard your unpublished changes?",{title:"Discard changes?",label:"Discard",tone:"danger"});}
    window.addEventListener("beforeunload", e=>{if (isDirty()){e.preventDefault();e.returnValue="";}});
    async function request(action, payload={}) {
        const response=await fetch(getRanSanApiUrl(),{
            method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},
            body:JSON.stringify({action,env,websiteToken:token,...payload}),cache:"no-store",redirect:"follow"
        });
        if (!response.ok) throw new Error("Server returned HTTP "+response.status);
        const result=await response.json();
        if (!result.success) throw new Error(result.message || result.error || "Apps Script did not accept the request. Deploy the updated script first.");
        operationResponseReceived();
        return result;
    }
    let controlsBeforeLock = new WeakMap();
    function lock(value, kind) {
        busy=value;
        $("wsWorkspace").setAttribute("aria-busy",String(value));
        dialog.setAttribute("aria-busy", String(value));
        // Capture the operation's focus before the controls become disabled.
        if(value)beginOperation(kind);
        if(value)controlsBeforeLock=new WeakMap();
        document.querySelectorAll(".ws-tabs button, #wsRefresh, #wsPanel button, #wsPanel input, #wsPanel select, #wsPanel textarea, #wsRecordDialog button, #wsRecordDialog input, #wsRecordDialog select, #wsRecordDialog textarea").forEach(n=>{
            if(value){controlsBeforeLock.set(n,n.disabled);n.disabled=true;}
            else if(controlsBeforeLock.has(n))n.disabled=controlsBeforeLock.get(n);
        });
        if(!value)endOperation();
    }
    function refreshCounts() {
        $("wsPackageCount").textContent=model.catalogs.packages.rows.length;
        $("wsRentalCount").textContent=model.catalogs.rentals.rows.length;
    }
    function fail(error) { setStatus(error.message||String(error),"error"); }
    async function load() {
        if (busy||(isDirty()&&!(await confirmDiscard()))||busy)return;
        lock(true,"load");setStatus("Loading settings and catalogue records…");
        try {
            model=await request("websiteGetAdmin");
            draft=clone(model.hero.data || defaults);heroDirty=false;catalogDirty=false;window.RanSanStudioAdmin?.reset();closeRecordDialog();
            refreshCounts();render();setStatus(model.hero.data?"Published content loaded.":"Using the original hero-data.js defaults until you publish a change.","success");
        }catch(e){fail(e);}finally{lock(false);}
    }
    async function selectTab(next){
        if (busy||next===tab)return;
        if(catalogDirty && !(await askConfirm("Discard the unsaved catalogue edit?",{title:"Unsaved catalogue changes",label:"Discard",tone:"danger"})))return;
        catalogDirty=false;closeRecordDialog();tab=next;
        $("wsWorkspace").dataset.tab=next;
        document.querySelectorAll(".ws-tabs button").forEach(b=>{b.classList.toggle("active",b.dataset.tab===next);b.setAttribute("aria-pressed",String(b.dataset.tab===next));});
        render();
    }
    document.querySelectorAll(".ws-tabs button").forEach(b=>b.addEventListener("click",()=>selectTab(b.dataset.tab)));
    $("wsRefresh").addEventListener("click",load);

    function field(label, value, onChange, opt={}) {
        const container=el("label","ws-field"+(opt.wide?" wide":""));
        container.append(el("span","",label));
        let input;
        if(opt.options){
            input=el("select");for(const val of opt.options){const o=el("option","",val||"Select…");o.value=val;input.append(o);}
            input.value=String(value??"");
            if(input.value!==String(value??"") && value){const o=el("option","",value);o.value=value;input.append(o);input.value=value;}
        } else if(typeof value==="boolean"){
            input=el("input");input.type="checkbox";input.checked=value;
        } else if(opt.long||String(value??"").length>150){
            input=el("textarea");input.value=value??"";input.rows=3;
        } else {
            input=el("input");input.type=typeof value==="number"?"number":"text";input.value=value??"";
            if(input.type==="number")input.step="1";
        }
        if (label.endsWith(" *")) input.setAttribute("aria-required","true");
        const updateValue=()=>onChange(input.type==="checkbox"?input.checked:input.type==="number"?Number(input.value):input.value);
        input.addEventListener("input",updateValue);
        if(opt.options)input.addEventListener("change",updateValue);
        container.append(input);
        if(opt.hint)container.append(el("small","",opt.hint));
        return container;
    }
    function recursive(value,template,change,key) {
        if(Array.isArray(value)) {
            const box=el("div","ws-array"),list=el("div");box.append(list);
            const min=["specialEvents","seasonalMessages"].includes(key)?0:1;
            function draw(){
                list.replaceChildren();
                value.forEach((item,index)=>{
                    const details=el("details","ws-array-item");
                    details.dataset.accent=["violet","blue","teal","amber","rose","cyan"][index%6];
                    const titleOf=v=>typeof v==="object"&&v?(v.title||v.text||v.before||v.label||v.icon||"Item"):String(v);
                    const summary=el("summary"),summaryTitle=el("span","ws-array-title",titleOf(item));
                    summary.append(el("span","ws-array-index",index+1),summaryTitle);
                    let badge=null;
                    if (item && typeof item==="object" && Object.prototype.hasOwnProperty.call(item,"enabled")) {
                        badge=pill(item.enabled?"Active":"Hidden",item.enabled?"green":"red",true);summary.append(badge);
                    }
                    details.append(summary);
                    const body=el("div","ws-array-body");
                    body.append(recursive(item,template[0],v=>{
                        value[index]=v;summaryTitle.textContent=titleOf(v);
                        if(badge){badge.textContent=v.enabled?"Active":"Hidden";badge.dataset.tone=v.enabled?"green":"red";}
                        change(value);
                    },key));
                    const actions=el("div","ws-row ws-array-controls");
                    actions.append(btn("Move up",()=>{if(index>0){[value[index-1],value[index]]=[value[index],value[index-1]];change(value);draw();}},"ws-small"),
                      btn("Move down",()=>{if(index<value.length-1){[value[index+1],value[index]]=[value[index],value[index+1]];change(value);draw();}},"ws-small"),
                      btn("Duplicate",()=>{value.splice(index+1,0,clone(item));change(value);draw();},"ws-small"),
                      btn("Remove",async()=>{if(value.length>min&&await askConfirm("Remove this item from the draft?",{title:"Remove item?",label:"Remove",tone:"danger"})){value.splice(index,1);change(value);draw();}},"ws-danger"));
                    body.append(actions);details.append(body);list.append(details);
                });
            }
            draw();box.append(btn("+ Add item",()=>{value.push(clone(template[0]));change(value);draw();list.lastElementChild.open=true;}));return box;
        }
        if(value && typeof value==="object"){
            const box=el("div","ws-object");
            Object.keys(value).forEach(k=>{
                const child=recursive(value[k],template[k],v=>{value[k]=v;change(value);},k);
                if (value[k]&&typeof value[k]==="object"){
                    const outer=el("fieldset","ws-fieldset");outer.append(el("legend","",labels(k)),child);box.append(outer);
                } else box.append(child);
            });
            return box;
        }
        return field(labels(key),value,change,{long:typeof value==="string"&&/message|offer|description/i.test(key),hint:key==="heroImage"?"HTTPS image address":key==="link"?"HTTPS link or #section":key==="days"?"0 = Sunday, 6 = Saturday":undefined});
    }
    function renderHero(){
        panel.replaceChildren();
        const head=el("div","ws-row between"),copy=el("div","ws-section-heading");
        copy.append(el("h2","","Hero & live website content"),el("p","","Publish changes to the selected environment. The original JS remains the fallback."));
        const badges=el("div","ws-row");
        badges.append(pill(model.hero.data?"Published":"Original defaults",model.hero.data?"green":"violet",true));
        const dirtyBadge=pill("Unpublished edits","amber",true);
        dirtyBadge.id="wsHeroDirty";dirtyBadge.hidden=!heroDirty;badges.append(dirtyBadge);
        head.append(copy,badges);panel.append(head);
        const eventCount=Array.isArray(draft.specialEvents)?draft.specialEvents.filter(event=>event.enabled !== false).length:0;
        panel.append(summaryCards([
            {label:"Content groups",number:Object.keys(names).length,color:"violet",icon:"✦"},
            {label:"Live ticker items",number:Array.isArray(draft.items)?draft.items.length:0,color:"blue",icon:"↗",key:"wsLiveItemCount"},
            {label:"Enabled campaigns",number:eventCount,color:"amber",icon:"✧",key:"wsCampaignCount"}
        ]));
        const top=el("div","ws-row ws-toolbar");
        const select=el("select","ws-select ws-hero-select");
        select.setAttribute("aria-label","Hero content group");
        Object.keys(names).forEach(k=>{const o=el("option","",names[k]);o.value=k;select.append(o);});
        select.value=heroSection;select.addEventListener("change",()=>{heroSection=select.value;renderHero();});
        top.append(select,btn("Reset section to original",async()=>{if(await askConfirm("Restore this section from hero-data.js?",{title:"Reset content section?",label:"Reset section"})){draft[heroSection]=clone(defaults[heroSection]);heroDirty=true;renderHero();}}));
        panel.append(top);
        if(unused.has(heroSection))panel.append(el("p","ws-hint","This group exists in hero-data.js but is not currently rendered by the supplied live-page scripts. Changes are stored for future use."));
        const editor=el("div","ws-editor"),editorHead=el("div","ws-row between");
        editorHead.append(el("h3","",names[heroSection]));
        if(Array.isArray(draft[heroSection])) {
            const itemCount=pill(draft[heroSection].length+" items","violet");itemCount.id="wsHeroSectionCount";editorHead.append(itemCount);
        }
        editor.append(editorHead,recursive(draft[heroSection],defaults[heroSection],v=>{
            draft[heroSection]=v;heroDirty=true;
            dirtyBadge.hidden=false;
            $("wsLiveItemCount").textContent=Array.isArray(draft.items)?draft.items.length:0;
            $("wsCampaignCount").textContent=Array.isArray(draft.specialEvents)?draft.specialEvents.filter(event=>event.enabled!==false).length:0;
            const sectionCount=$("wsHeroSectionCount");if(sectionCount&&Array.isArray(v))sectionCount.textContent=v.length+" items";
        },heroSection));panel.append(editor);
        const actions=el("div","ws-actions");
        actions.append(btn("Discard hero edits",async()=>{if(await askConfirm("Discard unpublished hero edits?",{title:"Discard hero edits?",label:"Discard",tone:"danger"})){draft=clone(model.hero.data||defaults);heroDirty=false;renderHero();}}),
            btn("Publish hero content",async()=>{
                if(busy)return;
                if(!(await askConfirm("Publish this hero content to "+env+"?",{title:"Publish website content?",label:"Publish",tone:"green"})))return;
                lock(true,"publish");setStatus("Publishing hero content…");
                try{
                    const result=await request("websiteSaveHero",{hero:draft,revision:model.hero.revision});
                    model.hero=result.hero;draft=clone(result.hero.data);heroDirty=false;renderHero();setStatus("Hero content published. New website visits will load the updated content.","success");
                }catch(e){fail(e);}finally{lock(false);}
            },"ws-main"));panel.append(actions);
    }

    const longFields=new Set(["Description","Includes","WhatsApp_Message","whatsapp_message","Gallery","Itinerary","Included","Excluded","AI_Highlights","features","Why_Choose","Demand_Trend","AI_Tags"]);
    const optionFields={Package_Type:["","Domestic","International"],Status:["Active","Hide"],Popular:["","Yes","No"],popular:["","YES","NO"],availability:["Available","Limited","Unavailable","unavailable"]};
    const required=new Set(["Package_Name","City","Amount","Image","vehicle_name","category","price","image","city","Package_Type"]);
    function defaultFields(kind,headers) {
        const data=Object.fromEntries(headers.map(h=>[h,""]));
        if(kind==="packages")Object.assign(data,{Status:"Active",Package_Type:"Domestic",Popular:"No"});
        else Object.assign(data,{availability:"Available",popular:"NO"});
        return data;
    }
    function thumb(url,alt){
        const img=el("img","ws-thumb");img.alt=alt;img.loading="lazy";
        if(/^https:\/\//i.test(url)||/^asset\/travel\//i.test(url))img.src=url;
        else img.src="asset/travel/ransan-logo.png";
        img.addEventListener("error",()=>{if(!img.dataset.fallback){img.dataset.fallback="1";img.src="asset/travel/ransan-logo.png";}});
        return img;
    }
    async function studioExecute(action,payload) {
        if(busy)throw Error("Another operation is running.");
        lock(true,action==="studioSend"?"whatsapp":"studio");setStatus("Processing Website Studio request…");
        try{const result=await request(action,payload);setStatus("Studio request completed.","success");return result;}
        catch(error){fail(error);throw error;}finally{lock(false);}
    }
    function pricingOptions(){
        return {
                env,user:sessionStorage.getItem("username"),records:model.catalogs.packages.rows,pricingDefaults:model.pricingDefaults,
                onConfirm:askConfirm,
                onLoadPricing:async()=>{const r=await request("studioAdminRead");return r.modules.Pricing||[];},
                onSavePricing:(drafts,versions)=>studioExecute("studioSavePricing",{records:Object.entries(drafts).map(([id,data])=>({id,data,version:versions[id]||""}))}),
                onSend:async(payload)=>{
                    if(busy)throw Error("Another operation is running.");
                    lock(true,"whatsapp");setStatus("Processing WhatsApp offer request…");
                    try {const response=await request("websiteSendOfferWhatsApp",payload);setStatus(env==="TEST"?"WhatsApp simulation completed. Nothing was sent.":"WhatsApp request processed. Review the individual results.","success");return response;}
                    catch(error){fail(error);throw error;}finally{lock(false);}
                },
                onReview:async(template,fields)=>{
                    if(busy)return;
                    const name=norm(template.name);
                    const matches=model.catalogs.packages.rows.filter(r=>norm(r.fields.Package_Name)===name);
                    if(matches.length>1){setStatus("Multiple matching catalogue records. Edit the desired package manually.","error");return;}
                    const existing=matches[0]||null;
                    if(existing&&!(await askConfirm("Review changes to the existing package “"+template.name+"”? Its existing record will be updated only after Save.",{title:"Review existing package",label:"Open editor"})))return;
                    // Keep existing gallery, availability, rating and promotional data
                    // on a matching record; adjust its group-price content on Save.
                    if(existing)fields={
                        Package_Name:fields.Package_Name,City:fields.City,Amount:fields.Amount,
                        Days:fields.Days,Nights:fields.Nights,People:fields.People,Image:fields.Image,
                        Package_Type:"Domestic",Badge:"Group price",Theme:fields.Theme,Pickup:fields.Pickup,
                        Description:fields.Description,Includes:fields.Includes,Itinerary:fields.Itinerary,
                        Included:fields.Included,Excluded:fields.Excluded,AI_Highlights:fields.AI_Highlights,
                        WhatsApp_Message:fields.WhatsApp_Message
                    };
                    if(tab!=="packages")await selectTab("packages");
                    await openRecord("packages",existing,fields);
                }
            };
    }
    function renderCatalog() {
        const kind=tab, catalog=model.catalogs[kind], isPkg=kind==="packages";
        panel.replaceChildren();
        const title=el("div","ws-row between"), heading=el("div","ws-section-heading");
        heading.append(el("h2","",isPkg?"Holiday packages":"Premium car rentals"),
          el("p","",isPkg?"Assign each package to Domestic or International. Hide a package to unpublish without deleting it.":"Update vehicle details, rates and availability without editing the sheet."));
        title.append(heading,btn(isPkg?"+ Add package":"+ Add vehicle",()=>openRecord(kind,null),"ws-main"));
        panel.append(title);
        const count=(key,value)=>catalog.rows.filter(record=>norm(record.fields[key])===norm(value)).length;
        panel.append(summaryCards(isPkg?[
            {label:"Domestic",number:count("Package_Type","Domestic"),color:"blue",icon:"⌂"},
            {label:"International",number:count("Package_Type","International"),color:"violet",icon:"✈"},
            {label:"Active",number:count("Status","Active"),color:"green",icon:"✓"},
            {label:"Hidden",number:count("Status","Hide"),color:"red",icon:"−"}
        ]:[
            {label:"Available",number:count("availability","Available"),color:"green",icon:"✓"},
            {label:"Limited",number:count("availability","Limited"),color:"amber",icon:"◷"},
            {label:"Unavailable",number:count("availability","Unavailable"),color:"red",icon:"−"}
        ]));
        if(isPkg && window.RanSanPackageTools) {
            const toolkit=el("div","ws-pricing-host");
            panel.append(toolkit);
            window.RanSanPackageTools.mount(toolkit,pricingOptions());
        }
        const view=catalogView[kind];
        const tools=el("div","ws-row ws-toolbar"), search=el("input","ws-search");search.type="search";search.placeholder="Search "+(isPkg?"packages":"vehicles")+"…";search.setAttribute("aria-label",search.placeholder);search.value=view.search;
        tools.append(search);
        const filter=el("select","ws-select");filter.style.maxWidth="230px";filter.setAttribute("aria-label","Filter catalogue");
        for(const f of isPkg?["All","Domestic","International","Uncategorized"]:["All","Available","Limited","Unavailable"]){const o=el("option","",f);o.value=f;filter.append(o);}
        filter.value=view.filter;
        tools.append(filter);panel.append(tools);
        const tableWrap=el("div","ws-table-wrap"),table=el("table","ws-table"),head=el("thead"),hr=el("tr");
        (isPkg?["Package / destination","Trip type","Price","Status","Actions"]:["Vehicle","Category","Rate","Availability","Actions"]).forEach(x=>hr.append(el("th","",x)));head.append(hr);table.append(head);const body=el("tbody");table.append(body);tableWrap.append(table);panel.append(tableWrap);
        const footer=el("div","ws-table-footer"), countLabel=el("span");
        footer.append(countLabel);panel.append(footer);
        function rows(){
            body.replaceChildren();const query=search.value.trim().toLowerCase();
            view.search=search.value;view.filter=filter.value;
            const items=catalog.rows.filter(record=>{
                const f=record.fields;return Object.values(f).join(" ").toLowerCase().includes(query)&&
                    (filter.value==="All"||String(isPkg?f.Package_Type:f.availability).toLowerCase()===filter.value.toLowerCase());
            });
            items.forEach(record=>{
                const f=record.fields,tr=el("tr"),first=el("td"),item=el("div","ws-item"),desc=el("div");
                desc.append(el("strong","",isPkg?f.Package_Name:f.vehicle_name),el("div","ws-hint",f[isPkg?"City":"city"]));
                item.append(thumb(f[isPkg?"Image":"image"],f[isPkg?"Package_Name":"vehicle_name"]),desc);first.append(item);tr.append(first);
                const category=el("td");
                category.append(pill(isPkg?f.Package_Type:f.category));
                const rate=el("td","ws-price"),raw=String((isPkg?f.Amount:f.price)??"").trim();
                const label=isPkg&&raw&&!/^₹/.test(raw)?"₹"+raw:raw||"—";
                rate.append(el("span","wst-rate-pill "+(isPkg?(norm(f.Package_Type)==="international"?"international":"domestic"):"rental"),label));
                tr.append(category,rate);
                const stat=el("td");stat.append(pill(isPkg?f.Status:f.availability,undefined,true));tr.append(stat);
                const actions=el("td"),buttons=el("div","ws-row");
                buttons.append(btn("Edit",()=>openRecord(kind,record),"ws-small"),
                    btn("Delete",()=>deleteRecord(kind,record),"ws-danger ws-small"));actions.append(buttons);tr.append(actions);body.append(tr);
            });
            if(!items.length){const tr=el("tr"),td=el("td","ws-empty","No matching records.");td.colSpan=5;tr.append(td);body.append(tr);}
            countLabel.textContent="Showing "+items.length+" of "+catalog.rows.length+" "+(isPkg?"packages":"vehicles");
        }
        search.addEventListener("input",rows);filter.addEventListener("change",rows);rows();
    }
    function closeRecordDialog(restoreFocus=false) {
        const target=opener;
        if(dialog.open)dialog.close();
        document.body.classList.remove("ws-modal-open");
        dialog.replaceChildren();
        selected=null;opener=null;
        if(restoreFocus && target && target.isConnected)target.focus();
    }
    async function cancelRecord() {
        if(busy)return;
        if(catalogDirty&&!(await askConfirm("Discard the unsaved catalogue edit?",{title:"Unsaved catalogue changes",label:"Discard",tone:"danger"})))return;
        catalogDirty=false;closeRecordDialog(true);
    }
    dialog.addEventListener("cancel",event=>{event.preventDefault();cancelRecord();});
    dialog.addEventListener("click",event=>{
        // Native backdrop clicks target the dialog; the inner panel covers its content.
        if(event.target===dialog){
            const bounds=dialog.getBoundingClientRect();
            if(event.clientX<bounds.left||event.clientX>bounds.right||event.clientY<bounds.top||event.clientY>bounds.bottom)cancelRecord();
        }
    });
    async function openRecord(kind,record,prefill){
        if(busy)return;
        if(catalogDirty&&!(await askConfirm("Discard the unsaved catalogue edit?",{title:"Unsaved catalogue changes",label:"Discard",tone:"danger"})))return;
        opener=document.activeElement;
        selected={record,fields:record?clone(record.fields):defaultFields(kind,model.catalogs[kind].headers)};
        if(prefill)Object.keys(selected.fields).forEach(key=>{if(Object.prototype.hasOwnProperty.call(prefill,key))selected.fields[key]=prefill[key];});
        if(kind==="packages"&&selected.fields.Package_Type==="Uncategorized")selected.fields.Package_Type="";
        catalogDirty=Boolean(prefill);renderRecord(kind,selected);
        if(catalogDirty)updateEditIndicator();
        dialog.dataset.kind=kind;
        if(!dialog.open)dialog.showModal();
        document.body.classList.add("ws-modal-open");
        const first=dialog.querySelector("input:not([type=checkbox]),select,textarea");
        if(first)first.focus({preventScroll:true});
    }

    // Group headers without changing their names, types, values or sheet positions.
    const packageGroups=[
        ["Package details",["Package_Name","City","Package_Type","Days","Nights","People","Description","Theme","Pickup"]],
        ["Pricing & visibility",["Amount","Old_Price","Status","Popular","Badge","Rating","Slots_Left","Weekly_Booked","Offer_Ends"]],
        ["Images & itinerary",["Image","Gallery","Includes","Itinerary","Included","Excluded","AI_Highlights"]],
        ["Customer messaging",["WhatsApp_Message"]]
    ];
    const rentalGroups=[
        ["Vehicle details",["vehicle_name","category","city","seats","transmission","fuel","features","Trip_Type"]],
        ["Rates & availability",["price","availability","popular","badge","offer_ends","slots_left","Match_Score","Availability_Percentage","viewers_today","bookings_today"]],
        ["Images & highlights",["image","Gallery","Why_Choose","Demand_Trend","AI_Tags"]],
        ["Customer messaging",["whatsapp_message"]]
    ];
    function renderRecord(kind,selectedRecord){
        const isPkg=kind==="packages", data=selectedRecord.fields, record=selectedRecord.record;
        const recordName=record?(isPkg?data.Package_Name:data.vehicle_name):"";
        dialog.replaceChildren();
        const editor=el("div","ws-modal");editor.id="wsRecordEditor";
        const header=el("header","ws-modal-head");
        const icon=el("div","ws-modal-icon",isPkg?"✈":"🚘");icon.setAttribute("aria-hidden","true");
        const heading=el("div","ws-modal-title");
        const title=el("h2","",record?"Edit "+(recordName||"record"):"Add "+(isPkg?"package":"vehicle"));title.id="wsRecordTitle";
        const badgeRow=el("div","ws-row");
        badgeRow.append(pill(isPkg?"Holiday package":"Car rental",isPkg?"amber":"teal"),pill(env+" environment",env==="TEST"?"amber":"green",true));
        if(record)badgeRow.append(pill(isPkg?data.Status:data.availability,undefined,true));
        heading.append(title,badgeRow);
        const close=btn("×",cancelRecord,"ws-modal-close");close.setAttribute("aria-label","Close editor");
        header.append(icon,heading,close);editor.append(header);

        const body=el("div","ws-modal-body");
        if(isPkg&&norm(data.Badge)==="group price")body.append(el("p","ws-hint","Group-price offer: Amount is the total customer price for the number in People, not a per-person fare. Keep Badge = Group price to show the starting price and airfare/train exclusion. Set Status to Active only after confirming rates, photo, itinerary and availability."));
        const keys=model.catalogs[kind].headers.slice();
        const used=new Set();
        function group(heading, groupKeys) {
            const available=groupKeys.filter(key=>keys.includes(key)&&!used.has(key));
            if(!available.length)return;
            const section=el("section","ws-modal-section");
            section.append(el("h3","",heading));
            const fields=el("div","ws-fields");
            for(const key of available){
                used.add(key);
                fields.append(field(labels(key)+(required.has(key)?" *":""),data[key]??"",value=>{
                    data[key]=value;catalogDirty=true;updateEditIndicator();
                },{
                    options:optionFields[key],long:longFields.has(key),wide:longFields.has(key)||["Image","image"].includes(key),
                    hint:key.toLowerCase()==="offer_ends"?"ISO date/time or YYYY-MM-DD (existing value is preserved unless edited)":
                        key==="Gallery"?"Comma-separated HTTPS image URLs":key==="price"?"Examples: ₹14/km or 3500/Day":
                        key==="Days"?"Use the existing format, e.g. 5D":key==="Nights"?"Use the existing format, e.g. 4N":undefined
                }));
            }
            section.append(fields);body.append(section);
        }
        for(const [name, groupKeys] of (isPkg?packageGroups:rentalGroups))group(name,groupKeys);
        group("Additional fields",keys);
        editor.append(body);

        const footer=el("footer","ws-modal-footer");
        const modalStatus=el("p","ws-status");modalStatus.id="wsModalStatus";modalStatus.hidden=true;
        modalStatus.setAttribute("role","status");modalStatus.setAttribute("aria-live","polite");
        const actionRow=el("div","ws-row");
        const indicator=el("div","ws-modal-indicator");indicator.id="wsEditIndicator";
        indicator.append(pill("Editing record","slate",true));
        const buttons=el("div","ws-modal-action-buttons");
        buttons.append(btn("Cancel",cancelRecord),btn("Save to "+env,async()=>{
            if(busy)return;
            if([...required].some(k=>Object.prototype.hasOwnProperty.call(data,k)&&!String(data[k]||"").trim())){
                setStatus("Complete the required fields marked *.","error");return;
            }
            lock(true,kind==="packages"?"savePackage":"saveRental");setStatus("Saving catalogue record…");
            try{
                const result=await request("websiteSaveCatalog",{catalog:kind,row:record?record.row:0,version:record?record.version:"",fields:data});
                model.catalogs[kind]=result.catalog;catalogDirty=false;closeRecordDialog();refreshCounts();renderCatalog();
                setStatus("Catalogue saved. The public website will use the updated sheet data on its next load.","success");
                const focus=panel.querySelector(".ws-search");if(focus)focus.focus({preventScroll:true});
            }catch(e){fail(e);}finally{lock(false);}
        },"ws-main"));
        actionRow.append(indicator,buttons);footer.append(modalStatus,actionRow);editor.append(footer);
        dialog.append(editor);
    }
    async function deleteRecord(kind,record) {
        if(busy)return;
        if(catalogDirty&&!(await askConfirm("Discard the unsaved edit first?",{title:"Unsaved changes",label:"Discard",tone:"danger"})))return;
        const name=record.fields.Package_Name||record.fields.vehicle_name;
        if(!(await askConfirm("Permanently delete “"+name+"” from the "+env+" catalogue? Existing booking rows will not be changed.",{title:"Delete catalogue record?",label:"Delete",tone:"danger"})))return;
        lock(true,kind==="packages"?"deletePackage":"deleteRental");setStatus("Deleting catalogue record…");
        try{
            const result=await request("websiteDeleteCatalog",{catalog:kind,row:record.row,version:record.version});
            model.catalogs[kind]=result.catalog;catalogDirty=false;closeRecordDialog();refreshCounts();renderCatalog();setStatus("Catalogue record deleted.","success");
        }catch(e){fail(e);}finally{lock(false);}
    }
    function render(){if(!model)return;if(tab==="hero")renderHero();else if(["packages","rentals"].includes(tab))renderCatalog();else if(window.RanSanStudioAdmin)window.RanSanStudioAdmin.mount(panel,{tab,env,model,defaults,request,execute:studioExecute,confirm:askConfirm,pricingOptions});else panel.replaceChildren(el("p","ws-status error","Website Studio files are missing. Upload the new dashboard assets."));}
    if(String(sessionStorage.getItem("role")||"").trim().toLowerCase()!=="admin"||!token){
        setStatus("Administrator login required. Sign in again after deploying the updated Apps Script.","error");
        panel.append(btn("Sign in again",()=>{sessionStorage.clear();location.replace("login.html");},"ws-main"));
        return;
    }
    load();
})();
