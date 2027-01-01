/* =====================================================
INLINE EXPAND JS
===================================================== */
function rsToggleV3(id) {
    for (let i = 1; i <= 4; i++) {
        let wrap =
            document.querySelectorAll(
                ".rs-service-wrap-item-v3"
            )[i - 1];
        let panel =
            document.getElementById(
                "rsPanel" + i
            );
        let arrow =
            document.getElementById(
                "rsArrow" + i
            );
        if (i === id) {
            panel.classList.toggle("open");
            wrap.classList.toggle("active");
            arrow.innerText =
                panel.classList.contains("open")
                    ? "−"
                    : "+";
        } else {
            panel.classList.remove("open");
            wrap.classList.remove("active");
            arrow.innerText = "+";
        }
    }
}
let rsModeType = "air";
/* =====================================================
TAB SWITCH
===================================================== */
function rsModeV3(el, type) {
    rsModeType = type;
    rsCloseCityChoices();
    if (type === "air") rsUpdateRouteHint();
    if(typeof rs11DrawRoutes==="function")rs11DrawRoutes();
    document.querySelectorAll(".rs-tab-v3")
        .forEach(btn =>
            btn.classList.remove("active"));
    el.classList.add("active");
    // Hide all forms
    document.getElementById(
        "airFields"
    ).style.display = "none";
    document.getElementById(
        "trainFields"
    ).style.display = "none";
    document.getElementById(
        "busFields"
    ).style.display = "none";
    // Show selected form
    if (type === "air") {
        document.getElementById(
            "airFields"
        ).style.display = "block";
    }
    if (type === "train") {
        document.getElementById(
            "trainFields"
        ).style.display = "block";
    }
    if (type === "bus") {
        document.getElementById(
            "busFields"
        ).style.display = "block";
    }
}

const SCRIPT_URL = getApiUrl();


// =========================
// SEND ENQUIRY
// =========================
async function rsSendWhatsapp(btn) {
    // =========================
    // BUTTON LOADER
    // =========================
    const originalText =
        btn ? btn.innerHTML : "Send Enquiry";
    if (btn) {
        btn.disabled = true;
        btn.innerHTML =
            `
<span class="rs-btn-loader"></span>
<span>Sending Enquiry...</span>
`;
    }
    let payload = {};

    // =========================
    // AIR
    // =========================
    if (rsModeType === "air") {

        payload = {

            action: "saveEnquiry",

            sheet: "Air",

            type: "air",

            data: {

                "Customer Name":
                    document.getElementById("rsCustomerName").value.trim(),

                "Phone":
                    document.getElementById("rsMobile").value.trim(),

                "From":
                    document.getElementById("rsAirFrom").value.trim(),

                "To":
                    document.getElementById("rsAirTo").value.trim(),

                "Travel Date":
                    document.getElementById("rsAirDate").value,

                "Adult":
                    document.getElementById("rsAdult").value,

                "Child":
                    document.getElementById("rsChild").value,

                "Infant":
                    document.getElementById("rsInfant").value,

                "Notes":
                    document.getElementById("rsNotes").value,

                "Source":
                    "Website"

            }

        };

    }

    // =========================
    // TRAIN
    // =========================
    else if (rsModeType === "train") {

        payload = {

            action: "saveEnquiry",

            sheet: "Train",

            type: "train",

            data: {

                "Customer Name":
                    document.getElementById("rsTrainCustomerName").value.trim(),

                "Phone":
                    document.getElementById("rsTrainMobile").value.trim(),

                "From":
                    document.getElementById("rsTrainFrom").value.trim(),

                "To":
                    document.getElementById("rsTrainTo").value.trim(),

                "Travel Date":
                    document.getElementById("rsTrainDate").value,

                "Class":
                    document.getElementById("rsTrainClass").value,

                "Passengers":
                    document.getElementById("rsTrainPassenger").value,

                "Notes":
                    document.getElementById("rsTrainNotes").value,

                "Source":
                    "Website"

            }

        };

    }

    // =========================
    // BUS
    // =========================
    else if (rsModeType === "bus") {

        payload = {

            action: "saveEnquiry",

            sheet: "Bus",

            type: "bus",

            data: {

                "Customer Name":
                    document.getElementById("rsBusCustomerName").value.trim(),

                "Phone":
                    document.getElementById("rsBusMobile").value.trim(),

                "From":
                    document.getElementById("rsBusFrom").value.trim(),

                "To":
                    document.getElementById("rsBusTo").value.trim(),

                "Travel Date":
                    document.getElementById("rsBusDate").value,

                "Class":
                    document.getElementById("rsBusClass").value,

                "Passengers":
                    document.getElementById("rsBusPassenger").value,

                "Notes":
                    document.getElementById("rsBusNotes").value,

                "Source":
                    "Website"

            }

        };

    }

    if (rsModeType === "air") {

        if (!payload.data["Customer Name"]) {

            rsToast("Enter Customer Name", true);

            btn.disabled = false;

            btn.innerHTML = originalText;

            return;

        }

        if (!payload.data["Phone"]) {

            rsToast("Enter Mobile Number", true);

            btn.disabled = false;

            btn.innerHTML = originalText;

            return;

        }

        if (!payload.data["From"]) {

            rsToast("Enter From City", true);

            btn.disabled = false;

            btn.innerHTML = originalText;

            return;

        }

        if (!payload.data["To"]) {

            rsToast("Enter Destination", true);

            btn.disabled = false;

            btn.innerHTML = originalText;

            return;

        }

        if (rsModeType === "train") {

            if (!payload.data["Customer Name"]) {

                rsToast("Enter Customer Name", true);

                btn.disabled = false;
                btn.innerHTML = originalText;
                return;

            }

            if (!payload.data["Phone"]) {

                rsToast("Enter Mobile Number", true);

                btn.disabled = false;
                btn.innerHTML = originalText;
                return;

            }

            if (!payload.data["From"]) {

                rsToast("Enter From Station", true);

                btn.disabled = false;
                btn.innerHTML = originalText;
                return;

            }

            if (!payload.data["To"]) {

                rsToast("Enter Destination", true);

                btn.disabled = false;
                btn.innerHTML = originalText;
                return;

            }

        }

    }

    if (rsModeType === "train") {

        if (!payload.data["Customer Name"]) {

            rsToast("Enter Customer Name", true);

            btn.disabled = false;
            btn.innerHTML = originalText;
            return;

        }

        if (!payload.data["Phone"]) {

            rsToast("Enter Mobile Number", true);

            btn.disabled = false;
            btn.innerHTML = originalText;
            return;

        }

        if (!payload.data["From"]) {

            rsToast("Enter From Station", true);

            btn.disabled = false;
            btn.innerHTML = originalText;
            return;

        }

        if (!payload.data["To"]) {

            rsToast("Enter Destination", true);

            btn.disabled = false;
            btn.innerHTML = originalText;
            return;

        }

    }

    if (rsModeType === "bus") {

        if (!payload.data["Customer Name"]) {

            rsToast("Enter Customer Name", true);

            btn.disabled = false;

            btn.innerHTML = originalText;

            return;

        }

        if (!payload.data["Phone"]) {

            rsToast("Enter Mobile Number", true);

            btn.disabled = false;

            btn.innerHTML = originalText;

            return;

        }

        if (!payload.data["From"]) {

            rsToast("Enter Boarding Place", true);

            btn.disabled = false;

            btn.innerHTML = originalText;

            return;

        }

        if (!payload.data["To"]) {

            rsToast("Enter Destination", true);

            btn.disabled = false;

            btn.innerHTML = originalText;

            return;

        }

    }

    const journey=document.getElementById("rs11Journey"),returnDate=document.getElementById("rs11ReturnDate");
    if(journey&&journey.value==="return"){
        if(!returnDate.value||!payload.data["Travel Date"]||returnDate.value<payload.data["Travel Date"]){
            rsToast("Choose a valid return date on or after departure",true);
            if(btn){btn.disabled=false;btn.innerHTML=originalText;}return;
        }
        payload.data["Notes"]=(payload.data["Notes"]?payload.data["Notes"]+" | ":"")+"Round trip; Return date: "+returnDate.value;
    }

    try {

        payload.env = getIndexEnvironment();

        const response = await fetch(getApiUrl(), {

            method: "POST",

            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },

            body: JSON.stringify(payload)

        });
        const result = await response.json();


        // =========================
        // SUCCESS
        // =========================
        if (result.success) {
            rsToast(
                "✅ Enquiry Submitted Successfully"
            );

            rsSuccessPopup();
            const ref=document.getElementById("rs11TicketReference");
            if(ref&&result.bookingId){ref.hidden=false;ref.textContent="Enquiry reference: "+result.bookingId+" — keep this for follow-up. This is not a confirmed ticket.";}
            if(journey)journey.value="oneway";
            if(returnDate)returnDate.value="";
            document.getElementById("rs11ReturnWrap")?.setAttribute("hidden","");

            // RESET FORM
            document.getElementById("rsCustomerName").value = "";

            document.getElementById("rsMobile").value = "";

            document.getElementById("rsAirFrom").value = "";

            document.getElementById("rsAirTo").value = "";
            rsCloseCityChoices();
            rsUpdateRouteHint();

            document.getElementById("rsAirDate").value = "";

            document.getElementById("rsAdult").value = "1";

            document.getElementById("rsChild").value = "0";

            document.getElementById("rsInfant").value = "0";

            document.getElementById("rsNotes").value = "";

            if (rsModeType === "train") {

                document.getElementById("rsTrainCustomerName").value = "";

                document.getElementById("rsTrainMobile").value = "";

                document.getElementById("rsTrainFrom").value = "";

                document.getElementById("rsTrainTo").value = "";

                document.getElementById("rsTrainDate").value = "";

                document.getElementById("rsTrainClass").value = "";

                document.getElementById("rsTrainPassenger").value = "1";

                document.getElementById("rsTrainNotes").value = "";

            }

            if (rsModeType === "bus") {

                document.getElementById("rsBusCustomerName").value = "";

                document.getElementById("rsBusMobile").value = "";

                document.getElementById("rsBusFrom").value = "";

                document.getElementById("rsBusTo").value = "";

                document.getElementById("rsBusDate").value = "";

                document.getElementById("rsBusClass").value = "";

                document.getElementById("rsBusPassenger").value = "1";

                document.getElementById("rsBusNotes").value = "";

            }


        }
        // =========================
        // ERROR
        // =========================
        else {
            rsToast(
                "❌ " + (
                    result.error ||
                    "Submission failed"
                ),
                true
            );
        }
    }
    catch (err) {
        console.error(err);
        rsToast(
            "❌ Network error",
            true
        );
    }

    // =========================
    // RESET BUTTON
    // =========================
    if (btn) {
        btn.disabled = false;
        btn.innerHTML = originalText;
    }
}


// ========================================
// LIVE SEARCH FEEL
// ========================================

const rsCities = [

    "Chennai",
    "Dubai",
    "Singapore",
    "Mumbai",
    "Delhi",
    "Bangalore",
    "Hyderabad",
    "Kuala Lumpur",
    "Colombo",
    "Bangkok",
    "Maldives",
    "Sharjah",
    "Abu Dhabi",
    "London",
    "Paris",
    "Toronto",
    "Sydney",
    "Madurai",
    "Coimbatore",
    "Trichy"

];


// ========================================
// Air routing, inline city choices and sample fares.
// These are the existing destination examples, not supplier quotes.
const rsRouteExamples = new Map([
    ["dubai", ["Dubai", "₹18,999", "Nov – Feb"]],
    ["singapore", ["Singapore", "₹22,499", "Dec – Mar"]],
    ["maldives", ["Maldives", "₹24,999", "Oct – Apr"]],
    ["mumbai", ["Mumbai", "₹4,999", ""]],
    ["delhi", ["Delhi", "₹5,999", ""]],
    ["bangkok", ["Bangkok", "₹17,499", ""]]
]);

function rsUpdateRouteHint() {
    const box = document.getElementById("rsAISuggestion");
    const to = document.getElementById("rsAirTo")?.value.trim().toLowerCase();
    const from = document.getElementById("rsAirFrom")?.value.trim().toLowerCase();
    if (!box) return;
    const match = to !== from && rsRouteExamples.get(to);
    box.replaceChildren();
    box.hidden = !match;
    if (!match) return;
    const [city, price, season] = match;
    const card = document.createElement("div");
    card.className = "rs-ai-card";
    function add(tag, cls, value) {
        const el = document.createElement(tag);
        el.className = cls;
        el.textContent = value;
        card.append(el);
    }
    add("strong", "rs-ai-title", "✈  " + city);
    add("span", "rs-ai-price", "Sample fare from " + price);
    if (season) add("span", "rs-ai-meta", "Travel season · " + season);
    add("small", "rs-ai-note", "Ask for a current fare for your departure city and dates.");
    box.append(card);
}
function rsCloseCityChoices() {
    const box = document.getElementById("rsAirSuggest");
    if (box) { box.replaceChildren(); box.style.display = "none"; }
}
function rsInitLiveSearch() {
    const from = document.getElementById("rsAirFrom");
    const to = document.getElementById("rsAirTo");
    const choices = document.getElementById("rsAirSuggest");
    if (!from || !to || !choices) return;
    for (const field of [from, to]) {
        field.addEventListener("input", () => {
            const search = field.value.trim().toLowerCase();
            rsCloseCityChoices();
            rsUpdateRouteHint();
            if (!search || rsCities.some(city => city.toLowerCase() === search)) return;
            const matches = rsCities.filter(city => city.toLowerCase().includes(search));
            if (!matches.length) return;
            choices.style.display = "flex";
            choices.setAttribute("aria-label", field === to ? "Matching destinations" : "Matching departure cities");
            for (const city of matches) {
                const item = document.createElement("button");
                item.type = "button";
                item.className = "rs-air-item";
                item.textContent = city;
                item.addEventListener("click", () => {
                    field.value = city;
                    rsCloseCityChoices();
                    rsUpdateRouteHint();
                    field.focus({preventScroll:true});
                });
                choices.append(item);
            }
        });
        field.addEventListener("change", rsUpdateRouteHint);
        field.addEventListener("keydown", e => {
            if (e.key === "Escape") rsCloseCityChoices();
            if (e.key === "ArrowDown" && choices.firstElementChild) {
                e.preventDefault();
                choices.firstElementChild.focus();
            }
        });
    }
    document.addEventListener("click", e => {
        if (e.target !== from && e.target !== to && !choices.contains(e.target)) rsCloseCityChoices();
    });
    rsUpdateRouteHint();
}
rsInitLiveSearch();

function rsQuickRoute(from, to) {
    document.getElementById("rsAirFrom").value = from;
    document.getElementById("rsAirTo").value = to;
    rsCloseCityChoices();
    rsUpdateRouteHint();
    rsToast("✈ Route Selected: " + from + " → " + to);
}
// Save only route pairs on this device; never customer names or phone numbers.
function rs11RouteFields(){return {air:["rsAirFrom","rsAirTo"],train:["rsTrainFrom","rsTrainTo"],bus:["rsBusFrom","rsBusTo"]}[rsModeType]||[]}
function rs11ReadRoutes(){try{return JSON.parse(localStorage.getItem("rs11-saved-routes")||"{}")||{}}catch(_){return {}}}
function rs11DrawRoutes(){const sel=document.getElementById("rs11SavedRoutes");if(!sel)return;sel.replaceChildren(new Option("Choose a saved route",""));(rs11ReadRoutes()[rsModeType]||[]).forEach((r,i)=>sel.add(new Option(r.from+" → "+r.to,String(i))))}
document.addEventListener("DOMContentLoaded",()=>{
 const journey=document.getElementById("rs11Journey"),ret=document.getElementById("rs11ReturnWrap"),sel=document.getElementById("rs11SavedRoutes");
 if(!journey||!ret||!sel)return;
 journey.addEventListener("change",()=>{ret.hidden=journey.value!=="return"});
 rs11DrawRoutes();
 document.getElementById("rs11SaveRoute")?.addEventListener("click",()=>{const ids=rs11RouteFields(),from=document.getElementById(ids[0])?.value.trim(),to=document.getElementById(ids[1])?.value.trim();if(!from||!to){rsToast("Enter both route locations",true);return}const store=rs11ReadRoutes(),routes=(store[rsModeType]||[]).filter(r=>r.from!==from||r.to!==to);store[rsModeType]=[{from,to},...routes].slice(0,8);try{localStorage.setItem("rs11-saved-routes",JSON.stringify(store));rs11DrawRoutes();rsToast("Route saved on this device")}catch(_){rsToast("Local storage unavailable",true)}});
 sel.addEventListener("change",()=>{if(sel.value==="")return;const r=(rs11ReadRoutes()[rsModeType]||[])[Number(sel.value)],ids=rs11RouteFields();if(r&&ids.length){document.getElementById(ids[0]).value=r.from;document.getElementById(ids[1]).value=r.to;if(rsModeType==="air"){rsCloseCityChoices();rsUpdateRouteHint()}}});
});
