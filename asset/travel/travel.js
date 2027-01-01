
/* =========================================
   RANSAN HERO JS (UPDATED CLEAN VERSION)
   Slider + Auto Dots + Typing Text
========================================= */
/* -------------------------------
   HERO SLIDER
-------------------------------- */



const slides = document.querySelectorAll('.hero-slide');
const dotsWrap = document.querySelector('.hero-dots');
let current = 0;
let sliderTimer;

/* Festival lock */

window.currentFestivalHero = false;

/* Create dots automatically */
slides.forEach((slide, i) => {
    const dot = document.createElement('span');
    if (i === 0) {
        dot.classList.add('active');
    }
    dot.addEventListener(

        'click',

        function () {

            if (

                window.currentFestivalHero === true

            ) {

                return;

            }

            goSlide(

                i

            );

            restartSlider();

        }

    );
    dotsWrap.appendChild(dot);
});

/* Get all dots after create */
const dots = document.querySelectorAll('.hero-dots span');

/* Show selected slide */
function goSlide(index) {

    slides.forEach(slide => {

        slide.classList.remove(

            'active'

        );

    });

    dots.forEach(dot => {

        dot.classList.remove(

            'active'

        );

    });

    slides[index].classList.add(

        'active'

    );

    dots[index].classList.add(

        'active'

    );

    current = index;

}

/* Auto slide */
function autoSlide() {

    /* Festival active */

    if (

        window.currentFestivalHero

    ) {

        return;

    }

    current++;

    if (

        current >= slides.length

    ) {

        current = 0;

    }

    goSlide(

        current

    );

}

/* Restart timer after manual click */
function restartSlider() {

    clearInterval(

        sliderTimer

    );

    sliderTimer =

        setInterval(

            autoSlide,

            4000

        );

}

/* Start slider */
sliderTimer = setInterval(autoSlide, 4000);

/*--------------------------------
TYPE TEXT EFFECT
--------------------------------*/


const typingText =
    document.getElementById("typingText");

let txtIndex = 0;

let charIndex = 0;

let deleting = false;

function typeLoop() {

    const words =

        window.festivalTypingTexts &&

            window.festivalTypingTexts.length

            ?

            window.festivalTypingTexts

            :

            heroLiveData.typingTexts;

    if (

        !words ||

        !words.length ||

        !typingText

    ) {

        setTimeout(typeLoop, 1000);

        return;

    }

    if (

        txtIndex >= words.length

    ) {

        txtIndex = 0;

    }

    const word =

        words[txtIndex] || "";

    if (!deleting) {

        typingText.textContent =

            word.substring(

                0,

                charIndex

            );

        charIndex++;

        if (

            charIndex >

            word.length

        ) {

            deleting = true;

            setTimeout(

                typeLoop,

                1200

            );

            return;

        }

    }

    else {

        typingText.textContent =

            word.substring(

                0,

                charIndex

            );

        charIndex--;

        if (

            charIndex < 0

        ) {

            deleting = false;

            txtIndex++;

            if (

                txtIndex >=

                words.length

            ) {

                txtIndex = 0;

            }

            charIndex = 0;

        }

    }

    setTimeout(

        typeLoop,

        deleting ? 40 : 90

    );

}

typeLoop();



/*=========================
AUTO SPOTLIGHT
=========================*/

const spotItems =
    heroLiveData.spotlightMessages;

let spot = 0;

const spotlightBox =
    document.getElementById("spotlightBox");

function updateSpotlight() {

    if (!spotlightBox) return;

    spot++;

    if (spot >= spotItems.length) {

        spot = 0;

    }

    spotlightBox.textContent =

        spotItems[spot];

}

setInterval(

    updateSpotlight,

    3000

);

/* Real activity is rendered by home-v11.js, never by the configured demo ticker. */
const badgeTexts = heroLiveData.badgeTexts;

let badgeIndex = 0;

const badgeEl = document.getElementById("badgeText");

setInterval(() => {

    badgeIndex++;

    if (badgeIndex >= badgeTexts.length) {

        badgeIndex = 0;

    }

    badgeEl.style.opacity = 0;

    badgeEl.style.transform = "translateY(10px)";

    setTimeout(() => {

        badgeEl.textContent =

            badgeTexts[badgeIndex];

        badgeEl.style.opacity = 1;

        badgeEl.style.transform =

            "translateY(0)";

    }, 300);

}, 4000);


/* =========================================
   AIRLINE EXPERIENCE MODULE (SAFE ISOLATED)
========================================= */
(function () {

    const rotateEl =
        document.getElementById(
            "rotateText"
        );

    if (!rotateEl) {

        return;

    }

    let destIndex = 0;

    function rotateDestination() {

        let items = [];

        /*
        FESTIVAL MODE
        */

        if (

            activeFestival

            &&

            activeFestival.urgency

            &&

            activeFestival.urgency.length

        ) {

            items =
                activeFestival.urgency;

        }

        /*
        NORMAL MODE
        */

        else {

            items =
                heroLiveData.rotatingDestinations;

        }

        if (!items.length) {

            return;

        }

        rotateEl.style.opacity = 0;

        rotateEl.style.transform =
            "translateY(8px)";

        setTimeout(function () {

            rotateEl.textContent =
                items[destIndex % items.length];

            rotateEl.style.opacity = 1;

            rotateEl.style.transform =
                "translateY(0px)";

        }, 300);

        destIndex++;

        if (

            destIndex >= items.length

        ) {

            destIndex = 0;

        }

    }

    rotateDestination();

    setInterval(

        rotateDestination,

        3000

    );

})();





// =========================
// INLINE TOAST
// =========================
function rsToast(message, error = false) {
    let toast =
        document.getElementById("rsToast");

    if (!toast) {
        toast =
            document.createElement("div");
        toast.id = "rsToast";
        toast.style.position = "fixed";
        toast.style.bottom = "30px";
        toast.style.right = "30px";
        toast.style.padding = "16px 22px";
        toast.style.borderRadius = "14px";
        toast.style.color = "#fff";
        toast.style.fontSize = "14px";
        toast.style.fontWeight = "600";
        toast.style.zIndex = "999999";
        toast.style.boxShadow =
            "0 10px 30px rgba(0,0,0,0.25)";
        toast.style.transition =
            "all .35s ease";
        toast.style.opacity = "0";
        toast.style.transform =
            "translateY(20px)";
        document.body.appendChild(toast);
    }

    toast.style.background =
        error
            ? "linear-gradient(135deg,#ef4444,#dc2626)"
            : "linear-gradient(135deg,#16a34a,#15803d)";

    toast.innerHTML = message;
    toast.style.opacity = "1";
    toast.style.transform =
        "translateY(0px)";

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform =
            "translateY(20px)";
    }, 3500);
}

function rsSuccessPopup() {

    // REMOVE OLD
    document.getElementById("rsSuccessPopup")?.remove();

    // CREATE POPUP
    const popup =
        document.createElement("div");

    popup.id = "rsSuccessPopup";

    popup.innerHTML =
        `
<div class="rs-success-card">

    <div class="rs-success-icon">
        ✓
    </div>

    <div class="rs-success-title">
        Enquiry Submitted
    </div>

    <div class="rs-success-sub">
        Our travel consultant will contact you shortly
    </div>

    <div class="rs-success-mini">
        ✈ Best fares • Instant support • Trusted booking
    </div>

</div>
`;

    document.body.appendChild(popup);

    // AUTO REMOVE
    setTimeout(() => {

        popup.style.opacity = "0";

        popup.style.transform =
            "translate(-50%,-50%) scale(.9)";

        setTimeout(() => {

            popup.remove();

        }, 400);

    }, 3200);

}


// ========================================
// SUCCESS POPUP CSS
// ========================================

const rsSuccessStyle =
    document.createElement("style");

rsSuccessStyle.innerHTML =
    `

#rsSuccessPopup{

    position:fixed;
    top:50%;
    left:50%;
    transform:
    translate(-50%,-50%);

    z-index:9999999;

    animation:
    rsPopupIn .35s ease;

}

.rs-success-card{

    width:340px;
    max-width:90vw;

    background:
    rgba(255,255,255,.92);

    backdrop-filter:
    blur(20px);

    border:
    1px solid rgba(255,255,255,.4);

    border-radius:28px;

    padding:34px 26px;

    text-align:center;

    box-shadow:
    0 25px 70px rgba(0,0,0,.18);

}

.rs-success-icon{

    width:92px;
    height:92px;

    margin:auto auto 20px;

    border-radius:50%;

    background:
    linear-gradient(
    135deg,
    #22c55e,
    #16a34a
    );

    color:#fff;

    display:flex;
    align-items:center;
    justify-content:center;

    font-size:46px;
    font-weight:700;

    box-shadow:
    0 15px 35px rgba(34,197,94,.35);

    animation:
    rsTickPop .5s ease;

}

.rs-success-title{

    font-size:26px;
    font-weight:800;

    color:#111827;

    margin-bottom:10px;

}

.rs-success-sub{

    font-size:15px;
    line-height:1.6;

    color:#4b5563;

    margin-bottom:18px;

}

.rs-success-mini{

    display:inline-block;

    background:
    linear-gradient(
    135deg,
    #eff6ff,
    #dbeafe
    );

    color:#2563eb;

    padding:10px 16px;

    border-radius:999px;

    font-size:13px;
    font-weight:700;

}

@keyframes rsPopupIn{

    from{

        opacity:0;

        transform:
        translate(-50%,-50%)
        scale(.7);

    }

    to{

        opacity:1;

        transform:
        translate(-50%,-50%)
        scale(1);

    }

}

@keyframes rsTickPop{

    from{

        transform:scale(.2);

        opacity:0;

    }

    to{

        transform:scale(1);

        opacity:1;

    }

}

`;

document.head.appendChild(
    rsSuccessStyle
);


// =========================
// SPINNER CSS AUTO INJECT
// =========================
const rsStyle =
    document.createElement("style");
rsStyle.innerHTML =
    `
.rs-btn-loader{
    width:16px;
    height:16px;
    border:2px solid rgba(255,255,255,.35);
    border-top:2px solid #fff;
    border-radius:50%;
    display:inline-block;
    animation:rsSpin .7s linear infinite;
    margin-right:8px;
    vertical-align:middle;
}
@keyframes rsSpin{
    100%{
        transform:rotate(360deg);
    }
}
`;
document.head.appendChild(rsStyle);










/* =========================================
GLOBAL
========================================= */

let rsAllPackages = [];

let rsCurrentCategory = "all";
let rsCurrentDestination = "all";
let rsExplorerCriteria = null;
let rsHubCatalogueLoaded = false;

/* =========================================
LOAD PACKAGES
========================================= */



async function rsLoadPackages() {

    try {

        const response =
            await apiFetch("getTourPackages",{cache:"no-store"});

        const result =
            await response.json();

        if (
            result.success &&
            result.data
        ) {

            rsAllPackages =
                result.data;
            rsHubCatalogueLoaded = true;

            rsFilterPackages();
            window.dispatchEvent(new CustomEvent("rs:studio-packages", {detail:rsAllPackages}));

        }

    }

    catch (err) {

        console.error(err);

    }

}

/* =========================================
RENDER
========================================= */

// Group offers use the existing public Badge and People columns. No private
// supplier costs or new sheet columns are needed for these public prices.
function rsIsGroupOffer(pkg) {
    return String(pkg.badge || "").trim().toLowerCase() === "group price" &&
        Number.isInteger(Number(pkg.people)) && Number(pkg.people) > 0;
}
function rsGroupPriceBasis(pkg) {
    var n = Number(pkg.people);
    return n === 2 ? "per couple (2 adults)" : "for " + n + " adults";
}
function rsGroupPriceNote(pkg) {
    return rsIsGroupOffer(pkg) ? '<div class="rs-group-price-note">' +
        rsPublicAttr(rsGroupPriceBasis(pkg)) +
        ' · *Excluding airfare/train fares. Subject to availability.</div>' : "";
}
// Clear timers owned by old card DOM before search/filter results are replaced.
let rsPackageTimers = [];
function rsPackageInterval(fn, delay) {
    const id = setInterval(fn, delay);
    rsPackageTimers.push([id, "interval"]);
    return id;
}
function rsPackageTimeout(fn, delay) {
    const id = setTimeout(() => {
        rsPackageTimers = rsPackageTimers.filter(t => t[0] !== id);
        fn();
    }, delay);
    rsPackageTimers.push([id, "timeout"]);
    return id;
}
function rsPackageClearInterval(id) {
    clearInterval(id);
    rsPackageTimers = rsPackageTimers.filter(t => t[0] !== id);
}
function rsClearPackageTimers() {
    rsPackageTimers.forEach(([id, kind]) => {
        if (kind === "interval") window.clearInterval(id);
        else window.clearTimeout(id);
    });
    rsPackageTimers = [];
}

function rsRenderPackages(data) {
    rsClearPackageTimers();



    const container =
        document.getElementById(
            "rsPackageContainer"
        );

    if (!data.length) {

        container.innerHTML = '<div class="rs-package-empty" role="status">No matching holiday packages. Try another filter or clear the search. <button type="button" onclick="rsResetPackageFilters()">Clear filters</button></div>';
        rsNotifyStudioHub(data);
        return;

    }

    let html = "";

    data.forEach(pkg => {

        /* =====================================
        THEME
        ===================================== */

        const theme =
            String(pkg.theme || "").trim().toLowerCase();

        const themeData =
            rsGetThemeData(pkg.theme);

        const offerData =
            rsGetOfferText(
                pkg.offer_ends
            );

        /* =====================================
        DYNAMIC GRADIENT
        ===================================== */

        let gradient =
            "linear-gradient(135deg,#2563eb,#7c3aed)";

        if (theme.includes("honeymoon")) {

            gradient =
                "linear-gradient(135deg,#ec4899,#db2777)";

        }

        else if (theme.includes("luxury")) {

            gradient =
                "linear-gradient(135deg,#f59e0b,#ea580c)";

        }

        else if (theme.includes("family")) {

            gradient =
                "linear-gradient(135deg,#10b981,#059669)";

        }

        else if (theme.includes("adventure")) {

            gradient =
                "linear-gradient(135deg,#2563eb,#0891b2)";

        }

        /* =====================================
        HTML
        ===================================== */

        html += `

<div
class="rs-package-card"
style="--cardGradient:${gradient};"
data-theme="${rsPublicAttr(theme.replace(/\s/g, '-'))}"
>

    <!-- =====================================
    IMAGE
    ====================================== -->

    <div class="rs-package-image-wrap">

        <!-- IMAGE -->

        <img
            src="${rsPublicAttr(rsPublicImage(pkg.image))}"
            alt="${rsPublicAttr(pkg.package_name)}"
        >

        <!-- MAIN BADGE -->

        <div class="
            rs-package-badge
            ${(pkg.badge || "")
                .toLowerCase()
                .replace(/\s/g, '-')}
        ">

            ${rsGetBadgeIcon(pkg.badge)}

            ${pkg.badge || "Popular"}

        </div>


    </div>

    <!-- =====================================
    BODY
    ====================================== -->

    <div class="rs-card-body-v3">

        <!-- TITLE -->

        <h4 class="rs-package-title">

            ${pkg.package_name}

        </h4>

        <!-- CITY -->

<div class="rs-package-location">

    📍 ${pkg.city}

    <span class="rs-location-dot">
        •
    </span>

    ${pkg.rating ? "⭐ " + rsPublicAttr(pkg.rating) : (rsIsGroupOffer(pkg) ? "On request" : "⭐ 4.8")}

</div>

        <!-- THEME + SEASON -->

<div class="rs-meta-row">

    <div class="
        rs-theme-pill
        ${themeData.class}
    ">

        <span>
            ${themeData.icon}
        </span>

        ${pkg.theme || "Premium"}

    </div>

    <div class="rs-mini-duration">

        ☀️ ${rsPublicAttr(String(pkg.days || "").replace(/D$/i,""))}D

    </div>

    <div class="rs-mini-duration rs-night">

        🌙 ${rsPublicAttr(String(pkg.nights || "").replace(/N$/i,""))}N

    </div>

</div>
        <!-- AI SUMMARY -->

<div
    class="rs-ai-summary-line"
    data-highlights="${rsPublicAttr(pkg.ai_highlights)}"
>

    <span class="rs-ai-icon">

        ✨

    </span>

    <span class="rs-ai-text">

        ${rsGetAISummary(pkg)}

    </span>

</div>





        <!-- =====================================
        PRICE BOX
        ====================================== -->

        <div class="rs-glass-price-box">

            ${pkg.old_price
                ?
                `
                <div class="rs-card-old-price">

                    ₹${Number(pkg.old_price)
                    .toLocaleString()}

                </div>
                `
                :
                ""
            }

            <div class="rs-card-price-row">

                <!-- PRICE -->

                <div class="rs-card-price-pill">

                    <span class="rs-price-icon">

                        ✨

                    </span>

                    <span class="rs-card-price">

                        ${rsIsGroupOffer(pkg) ? '<small class="rs-group-starting">Starting from</small>' : ""}
                        ₹${Number(pkg.amount)
                .toLocaleString()}

                    </span>

                </div>

                <!-- SAVE -->

                ${pkg.old_price
                ?
                `
                    <div class="rs-save-pill">

                        ${Math.round(
                    (
                        (
                            Number(pkg.old_price)
                            -
                            Number(pkg.amount)
                        )
                        /
                        Number(pkg.old_price)
                    ) * 100
                )}% OFF

                    </div>
                    `
                :
                ""
            }

            </div>


            ${rsGroupPriceNote(pkg)}

            <!-- LIVE VIEWING -->

<div
    class="
        rs-live-status
        ${rsGetUrgencyClass(
                Number(pkg.slots_left || 0)
            )}
    "

    data-group-price="${rsIsGroupOffer(pkg) ? "1" : "0"}"
    data-viewing="0"

    data-booked="
        ${Number(pkg.weekly_booked || 0)}
    "

    data-slots="
        ${Number(pkg.slots_left || 0)}
    "

    data-offer="${pkg.offer_ends || ''}"

    data-theme="${rsPublicAttr(pkg.theme)}"
>

    <span class="rs-live-dot"></span>

    <span class="rs-live-status-text">

        Enquire for available dates

    </span>

</div>

        </div>

        <!-- =====================================
        BUTTONS
        ====================================== -->

        <div class="rs-package-btn-row">

            <!-- VIEW -->

            <button
                class="
                    rs-modern-btn
                    rs-view-btn
                "
                onclick='rsOpenPackageModal(${rsPublicAttr(JSON.stringify(pkg))})'
            >

                👁 View Details

            </button>

            <!-- WHATSAPP -->

<button
    class="
        rs-modern-btn
        rs-wa-btn
    "
    onclick='rsOpenLeadPopup(${rsPublicAttr(JSON.stringify(pkg))})'
>

    <span
        class="rs-wa-btn-text"
        data-group-price="${rsIsGroupOffer(pkg) ? "1" : "0"}"
        data-slots="${Number(pkg.slots_left || 0)}"
    >

        💬 WhatsApp

    </span>

</button>

        </div>

    </div>

</div>

`;

    });

    container.innerHTML = html;
    container.scrollLeft = 0;

    rsStartLiveStatusRotation();

    rsStartWhatsappRotation();

    rsStartAISummaryRotation();
    rsNotifyStudioHub(data);

}


/* =========================================
WHATSAPP BUTTON ROTATION
========================================= */

function rsStartWhatsappRotation() {

    const buttons =
        document.querySelectorAll(
            ".rs-wa-btn-text"
        );

    buttons.forEach(btn => {
        if (btn.dataset.groupPrice === "1") return;

        const slots =
            Number(btn.dataset.slots);

        let messages = [

            "💬 WhatsApp",

            "💬 Check availability"

        ];

        let index = 0;

        rsPackageInterval(() => {
            if (document.documentElement.classList.contains("rs-package-modal-open")) return;

            btn.classList.add(
                "rs-wa-changing"
            );

            rsPackageTimeout(() => {

                index++;

                if (index >= messages.length) {

                    index = 0;

                }

                btn.innerHTML =
                    messages[index];

                btn.classList.remove(
                    "rs-wa-changing"
                );

            }, 250);

        }, 3000);

    });

}

function rsGetBadgeIcon(badge) {

    badge = (badge || "").toLowerCase();

    if (badge.includes("best")) {
        return "🏆";
    }

    if (badge.includes("trending")) {
        return "🔥";
    }

    if (badge.includes("honeymoon")) {
        return "💖";
    }

    if (badge.includes("luxury")) {
        return "✨";
    }

    if (badge.includes("family")) {
        return "👨‍👩‍👧";
    }

    return "⭐";

}

function rsGetThemeData(theme) {

    theme =
        String(theme || "").trim().toLowerCase();

    if (theme.includes("honeymoon")) {

        return {
            icon: "💖",
            class: "rs-theme-honeymoon"
        };

    }

    if (theme.includes("luxury")) {

        return {
            icon: "✨",
            class: "rs-theme-luxury"
        };

    }

    if (theme.includes("family")) {

        return {
            icon: "👨‍👩‍👧",
            class: "rs-theme-family"
        };

    }

    if (theme.includes("adventure")) {

        return {
            icon: "🏔️",
            class: "rs-theme-adventure"
        };

    }

    if (theme.includes("beach")) {

        return {
            icon: "🏖️",
            class: "rs-theme-beach"
        };

    }

    return {
        icon: "🌍",
        class: "rs-theme-default"
    };

}



/* =========================================
AI SMART SUMMARY
========================================= */

/* =========================================
SMART AI SUMMARY
========================================= */

function rsGetAISummary(pkg) {

    if (!pkg.ai_highlights) {

        return "Luxury curated travel experience";

    }

    const items =
        pkg.ai_highlights
            .split("|")
            .map(i => i.trim())
            .slice(0, 2);

    const cleanItems =
        items.map(item => {

            return item.replace(
                /[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu,
                ""
            ).trim();

        });

    return cleanItems.join(" • ");

}

/* =========================================
AI SUMMARY ROTATOR
========================================= */

/* =========================================
AI SUMMARY ROTATOR
========================================= */

function rsStartAISummaryRotation() {

    const summaries =
        document.querySelectorAll(
            ".rs-ai-summary-line"
        );

    summaries.forEach(summary => {

        const raw =
            summary.dataset.highlights;

        if (!raw) return;

        /* =====================================
        CLEAN ITEMS
        ===================================== */

        let items =
            raw.split("|")
                .map(i => {

                    return i.replace(
                        /[\p{Emoji_Presentation}\p{Extended_Pictographic}]/gu,
                        ""
                    ).trim();

                });

        /* =====================================
        SMART PRIORITY ORDER
        ===================================== */

        const priorityKeywords = [

            "villa",
            "water",
            "private",
            "dinner",
            "cruise",
            "safari",
            "beach",
            "pool",
            "luxury"

        ];

        items.sort((a, b) => {

            const aPriority =
                priorityKeywords.some(
                    k => a.toLowerCase().includes(k)
                );

            const bPriority =
                priorityKeywords.some(
                    k => b.toLowerCase().includes(k)
                );

            return bPriority - aPriority;

        });

        if (items.length <= 1) return;

        let index = 0;

        const textEl =
            summary.querySelector(
                ".rs-ai-text"
            );

        let paused = false;

        /* =====================================
        PAUSE ON HOVER
        ===================================== */

        summary.addEventListener(
            "mouseenter",
            () => paused = true
        );

        summary.addEventListener(
            "mouseleave",
            () => paused = false
        );

        /* =====================================
        TYPING EFFECT
        ===================================== */

        function typeText(text) {

            textEl.innerHTML = "";

            let i = 0;

            const typing =
                rsPackageInterval(() => {

                    textEl.innerHTML +=
                        text.charAt(i);

                    i++;

                    if (i >= text.length) {

                        rsPackageClearInterval(typing);

                    }

                }, 30);

        }

        /* =====================================
        AUTO CHANGE
        ===================================== */

        rsPackageInterval(() => {

            if (paused || document.documentElement.classList.contains("rs-package-modal-open")) return;

            index++;

            if (index >= items.length) {

                index = 0;

            }

            /* =====================================
            SHIMMER + FADE
            ===================================== */

            summary.classList.add(
                "rs-ai-changing"
            );

            rsPackageTimeout(() => {

                typeText(items[index]);

                summary.classList.remove(
                    "rs-ai-changing"
                );

            }, 350);

        }, 3500);

    });

}

/* =========================================
URGENCY COLOR
========================================= */

function rsGetUrgencyClass(slots) {
    return "rs-urgency-low";
}

/* =========================================
AI LIVE STATUS
========================================= */

function rsGetLiveStatus(theme) {

    theme =
        String(theme || "").trim().toLowerCase();

    if (theme.includes("honeymoon")) {

        return "couples viewing now";

    }

    if (theme.includes("family")) {

        return "families exploring now";

    }

    if (theme.includes("luxury")) {

        return "luxury travellers viewing";

    }

    if (theme.includes("adventure")) {

        return "adventure lovers exploring";

    }

    if (theme.includes("beach")) {

        return "beach lovers viewing";

    }

    return "travellers viewing now";

}

/* =========================================
ULTRA PREMIUM LIVE STATUS
========================================= */

function rsStartLiveStatusRotation() {

    const boxes =
        document.querySelectorAll(
            ".rs-live-status"
        );

    boxes.forEach(box => {
        if (box.dataset.groupPrice === "1") return;

        let viewing =
            Number(box.dataset.viewing);

        const booked =
            Number(box.dataset.booked);

        const slots =
            Number(box.dataset.slots);

        const offer =
            box.dataset.offer;

        const theme =
            box.dataset.theme;

        const aiStatus =
            rsGetLiveStatus(theme);

        /* =========================
        BUILD MESSAGES
        ========================= */

        let messages = [];

        /* VIEWING */

        messages.push(
            "Ask us about current availability"
        );

        /* OFFER */

        if (offer) {

            const offerData =
                rsGetOfferText(offer);

            messages.push(
                offerData.text
            );

        }

        let index = 0;

        let typingInterval;

        let paused = false;

        const textWrap =
            box.querySelector(
                ".rs-live-status-text"
            );

        /* =========================
        TYPEWRITER
        ========================= */

        function typeText(text) {

            rsPackageClearInterval(
                typingInterval
            );

            textWrap.innerHTML = "";

            let i = 0;

            typingInterval =
                rsPackageInterval(() => {

                    textWrap.innerHTML =
                        text.substring(0, i);

                    i++;

                    if (i > text.length) {

                        rsPackageClearInterval(
                            typingInterval
                        );

                    }

                }, 30);

        }

        /* =========================
        START FIRST
        ========================= */

        typeText(messages[index]);

        /* =========================
        AUTO ROTATE
        ========================= */

        rsPackageInterval(() => {

            if (paused || document.documentElement.classList.contains("rs-package-modal-open")) return;

            index++;

            if (index >= messages.length) {

                index = 0;

            }

            /* FADE */

            box.classList.add(
                "fade"
            );

            rsPackageTimeout(() => {

                typeText(
                    messages[index]
                );

                box.classList.remove(
                    "fade"
                );

            }, 250);

        }, 3500);

        /* =========================
        PAUSE HOVER
        ========================= */

        box.addEventListener(
            "mouseenter",
            () => paused = true
        );

        box.addEventListener(
            "mouseleave",
            () => paused = false
        );

    });

}

/* =========================================
OFFER TEXT
========================================= */

/* =========================================
OFFER TEXT
========================================= */

/* =========================================
SMART OFFER TEXT
========================================= */

function rsGetOfferText(dateString) {

    if (!dateString) {

        return {
            text: "🔥 Limited Time Offer",
            class: "rs-offer-hot"
        };

    }

    const today =
        new Date();

    const offerDate =
        new Date(dateString);

    today.setHours(0, 0, 0, 0);

    offerDate.setHours(0, 0, 0, 0);

    const diffTime =
        offerDate - today;

    const diffDays =
        Math.ceil(
            diffTime /
            (1000 * 60 * 60 * 24)
        );

    /* =====================================
    EXPIRED
    ===================================== */

    if (diffDays <= 0) {

        return {
            text: "⚠ Offer Ending Today",
            class: "rs-offer-danger"
        };

    }

    /* =====================================
    TOMORROW
    ===================================== */

    if (diffDays === 1) {

        return {
            text: "⏳ Ends Tomorrow",
            class: "rs-offer-danger"
        };

    }

    /* =====================================
    2-7 DAYS
    ===================================== */

    if (diffDays <= 7) {

        return {
            text: `🔥 Ends In ${diffDays} Days`,
            class: "rs-offer-hot"
        };

    }

    /* =====================================
    8-30 DAYS
    ===================================== */

    if (diffDays <= 30) {

        return {
            text: "⚡ Limited Time Deal",
            class: "rs-offer-warm"
        };

    }

    /* =====================================
    LONG FUTURE
    ===================================== */

    return {

        text: "🎉 Early Bird Offer",

        class: "rs-offer-cool"

    };

}

/* =========================================
CLOSE MODAL
========================================= */

/* =========================================
SLIDER
========================================= */

function rsSlidePackages(direction) {
    const container = document.getElementById("rsPackageContainer");
    if (!container) return;
    const card = container.querySelector(".rs-package-card");
    if (!card) return;
    const gap = parseFloat(getComputedStyle(container).columnGap) || 16;
    const amount = card.getBoundingClientRect().width + gap;
    container.scrollBy({left: direction * amount, behavior: "smooth"});
}

/* =========================================
SEARCH
========================================= */

// Destination, theme and search are independent filters applied together.
function rsPackageNormalize(value) {
    return String(value ?? "").trim().toLowerCase();
}
function rsPackageTypeForFilter(pkg) {
    const type = rsPackageNormalize(pkg.package_type);
    if (type === "domestic" || type === "international") return type;
    const city = rsPackageNormalize(pkg.city);
    if (["munnar","tirupati","kodaikanal","coonoor","alleppey"].includes(city)) return "domestic";
    return rsPackageNormalize(rsPublicPackageType(city));
}
function rsNotifyStudioHub(rows) {
    window.RanSanStudioHubPackages = rows;
    window.dispatchEvent(new CustomEvent("rs:studio-hub-rendered",{detail:rows}));
}
function rsClearExplorerCriteria(notify = true) {
    const hadCriteria = !!rsExplorerCriteria;
    rsExplorerCriteria = null;
    if (hadCriteria && notify) window.dispatchEvent(new CustomEvent("rs:studio-hub-filter-reset"));
}
function rsSyncPackageButtons(selector, value) {
    document.querySelectorAll(selector).forEach(b => {
        const active = rsPackageNormalize(b.getAttribute?.("data-rs-filter")) === value;
        b.classList.toggle("active", active);
        b.setAttribute("aria-pressed", String(active));
    });
}
function rsPackageSearchChanged() {
    rsClearExplorerCriteria();
    rsFilterPackages();
}
function rsApplyExplorerFilters(criteria, fallbackRows) {
    // The explorer sends criteria, not another catalogue grid. Use the
    // existing Hub renderer and only borrow its already validated data
    // while the first Hub request is still pending.
    if (!rsHubCatalogueLoaded && Array.isArray(fallbackRows)) rsAllPackages = fallbackRows;
    rsExplorerCriteria = {...criteria};
    rsCurrentDestination = criteria.type || "all";
    rsCurrentCategory = criteria.theme || "all";
    const input = document.getElementById("rsPackageSearch");
    if (input) input.value = criteria.destination || "";
    rsSyncPackageButtons("#rsPanel2 .rs-destination-switch button", rsCurrentDestination);
    rsSyncPackageButtons("#rsPanel2 .rs-package-filter .rs-filter-btn", rsCurrentCategory);
    return rsFilterPackages();
}
function rsFilterPackages() {
    const input = document.getElementById("rsPackageSearch");
    const search = rsPackageNormalize(input && input.value);
    const category = rsPackageNormalize(rsCurrentCategory);
    const destination = rsPackageNormalize(rsCurrentDestination);
    const filtered = rsAllPackages.filter(pkg => {
        const matchesSearch = [pkg.package_name, pkg.city, pkg.theme].some(v => rsPackageNormalize(v).includes(search));
        return matchesSearch &&
            (category === "all" || rsPackageNormalize(pkg.theme) === category) &&
            (destination === "all" || rsPackageTypeForFilter(pkg) === destination) &&
            (!rsExplorerCriteria || !window.RanSanStudio || window.RanSanStudio.matches(pkg,rsExplorerCriteria,rsPackageTypeForFilter));
    });
    const notice = document.getElementById("rstHubFilterNotice");
    const label = document.getElementById("rstHubFilterLabel");
    if (notice) notice.hidden = !rsExplorerCriteria;
    if (label && rsExplorerCriteria) {
        const c = rsExplorerCriteria;
        const terms = [c.type !== "all" && c.type, c.destination, c.theme, c.budget && "≤ ₹"+Number(c.budget).toLocaleString("en-IN"), c.days && "≤ "+c.days+" days", c.people && c.people+" travellers"].filter(Boolean);
        label.textContent = "Holiday Explorer · "+filtered.length+" matching packages"+(terms.length?" · "+terms.join(" · "):"")+(c.people?" · non-group rates require a traveller-specific quote":"");
    }
    rsRenderPackages(filtered);
    return filtered;
}
function rsPackageDestination(type, btn) {
    rsClearExplorerCriteria();
    rsCurrentDestination = rsPackageNormalize(type);
    document.querySelectorAll("#rsPanel2 .rs-destination-switch button").forEach(b => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
    });
    rsFilterPackages();
}
function rsPackageCategory(category, btn) {
    rsClearExplorerCriteria();
    rsCurrentCategory = rsPackageNormalize(category);
    document.querySelectorAll("#rsPanel2 .rs-package-filter .rs-filter-btn").forEach(b => {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
    });
    rsFilterPackages();
}
function rsResetPackageFilters() {
    rsClearExplorerCriteria();
    const input = document.getElementById("rsPackageSearch");
    if (input) input.value = "";
    rsCurrentDestination = rsCurrentCategory = "all";
    for (const selector of ["#rsPanel2 .rs-destination-switch button", "#rsPanel2 .rs-package-filter .rs-filter-btn"]) {
        document.querySelectorAll(selector).forEach((b,i) => {
            b.classList.toggle("active", i === 0);
            b.setAttribute("aria-pressed", String(i === 0));
        });
    }
    rsFilterPackages();
}

/* =========================================
WHATSAPP
========================================= */

function rsPackageWhatsApp(message) {
    window.dispatchEvent(new CustomEvent("rs:studio-whatsapp", {detail:null}));

    const mobile =
        window.RanSanStudioContact?.phone || "918148610567";

    const url =
        `https://wa.me/${mobile}?text=${encodeURIComponent(message)}`;

    window.open(
        url,
        "_blank"
    );

}

/* =========================================
AUTO LOAD
========================================= */

rsLoadPackages();


/* =========================================
OPEN PREMIUM PACKAGE MODAL
========================================= */

window.rsSelectedPackage = null;

let rsPackageScroll = null;
let rsPackageOpener = null;

function rsShowPackageOverlay(modal) {
    if (!rsPackageScroll) {
        rsPackageScroll = {x: window.scrollX, y: window.scrollY};
        rsPackageOpener = document.activeElement;
        document.body.style.setProperty("--rs-package-scroll-top", -rsPackageScroll.y + "px");
        document.documentElement.classList.add("rs-package-modal-open");
    }
    modal.classList.add("active");
    modal.scrollTop = 0;
    const scrollArea = modal.querySelector(".rsx-modal-scroll");
    if (scrollArea) scrollArea.scrollTop = 0;
    const close = modal.querySelector(".rsx-close-btn");
    if (close) close.focus({preventScroll:true});
}

function rsOpenPackageModal(pkg) {
    window.dispatchEvent(new CustomEvent("rs:studio-package-view", {detail:pkg}));

    const modal = document.getElementById("rsPremiumModal");
    if (!modal) return;
    // Keep the overlay attached to body (including on cached/older index pages).
    if (modal.parentNode !== document.body) document.body.appendChild(modal);

    /* =====================================
    HERO
    ===================================== */

    document.getElementById(
        "rsModalHeroImage"
    ).src = rsPublicImage(pkg.image);
    document.getElementById("rsModalHeroImage").alt = pkg.package_name || "Holiday package";

    document.getElementById(
        "rsModalTitle"
    ).innerHTML =
        `${pkg.category_icon || "🌍"} ${pkg.package_name}`;

    document.getElementById(
        "rsModalCity"
    ).innerHTML =
        `
📍 ${pkg.city}
&nbsp;&nbsp;•&nbsp;&nbsp;
${pkg.rating ? "⭐ " + rsPublicAttr(pkg.rating) : (rsIsGroupOffer(pkg) ? "On request" : "⭐ 4.8")}
&nbsp;&nbsp;•&nbsp;&nbsp;
🕒 ${rsPublicAttr(String(pkg.days||"").replace(/D$/i,""))}D/${rsPublicAttr(String(pkg.nights||"").replace(/N$/i,""))}N
`;

    /* =====================================
    ULTRA PREMIUM DESCRIPTION SYSTEM
    ===================================== */

    let description =
        pkg.description || "";

    /* =====================================
    AUTO KEYWORD HIGHLIGHT
    ===================================== */

    const keywordMap = {

        "Beach":
            "🏖️ Beach",

        "Luxury":
            "✨ Luxury",

        "Adventure":
            "🪂 Adventure",

        "Island":
            "🌴 Island",

        "Dinner":
            "🍽️ Dinner",

        "Resort":
            "🏨 Resort",

        "Water Sports":
            "🤿 Water Sports",

        "Sunset":
            "🌅 Sunset",

        "Cruise":
            "🛳️ Cruise",

        "Temple":
            "🛕 Temple"

    };

    /* APPLY KEYWORD COLORS */

    Object.keys(keywordMap)
        .forEach(word => {

            const colored =
                `
<span class="rsx-keyword">

${keywordMap[word]}

</span>
`;

            description =
                description.replaceAll(
                    word,
                    colored
                );

        });

    /* =====================================
    AI SUMMARY CHIPS
    ===================================== */

    let aiSummaryHTML = "";

    const aiChips = [];

    /* AUTO GENERATE */

    if (
        description.includes("Beach")
    ) {
        aiChips.push(
            "🏖️ Beach Escape"
        );
    }

    if (
        description.includes("Luxury")
    ) {
        aiChips.push(
            "✨ Luxury Stay"
        );
    }

    if (
        description.includes("Adventure")
    ) {
        aiChips.push(
            "🪂 Adventure Trip"
        );
    }

    if (
        description.includes("Water")
    ) {
        aiChips.push(
            "🤿 Water Activities"
        );
    }

    if (
        description.includes("Island")
    ) {
        aiChips.push(
            "🌴 Island Experience"
        );
    }

    if (
        description.includes("Dinner")
    ) {
        aiChips.push(
            "🍽️ Romantic Dining"
        );
    }

    /* RENDER CHIPS */

    aiChips.forEach(chip => {

        aiSummaryHTML +=
            `
<div class="rsx-ai-summary-chip">

    ${chip}

</div>
`;

    });




    /* =====================================
    RENDER
    ===================================== */

    document.getElementById(
        "rsModalDescription"
    ).innerHTML =
        `



        
<div class="rsx-description-wrap">

    <!-- FLOATING PARTICLES -->

    <div class="rsx-particle p1"></div>
    <div class="rsx-particle p2"></div>
    <div class="rsx-particle p3"></div>

    <!-- CARD -->

    <div class="rsx-description-card">

        <!-- ICON -->

        <div class="rsx-description-icon">

            ✨

        </div>

        <!-- TITLE -->

        <div class="rsx-description-title">

            Experience Overview

        </div>




        <!-- AI CHIPS -->

        <div class="rsx-ai-summary-wrap">

            ${aiSummaryHTML}

        </div>



        

        <!-- TYPEWRITER TEXT -->

        <div
            class="rsx-description-text rsx-typewriter"
            id="rsTypewriterText"
        >

            ${description}

        </div>

        <!-- FADE -->

        <div class="rsx-fade-overlay"></div>

        <!-- READ MORE -->

        <button
            class="rsx-readmore-btn"
            id="rsReadMoreBtn"
        >

            Read More

        </button>

    </div>

</div>
`;

    /* =====================================
    READ MORE
    ===================================== */

    setTimeout(() => {

        const text =
            document.getElementById(
                "rsTypewriterText"
            );

        const btn =
            document.getElementById(
                "rsReadMoreBtn"
            );

        if (!text || !btn) return;

        btn.onclick = function () {

            text.classList.toggle(
                "rsx-expand"
            );

            btn.innerText =
                text.classList.contains(
                    "rsx-expand"
                )
                    ? "Show Less"
                    : "Read More";

        };

    }, 300);

    /* =====================================
    PRICE
    ===================================== */

    document.getElementById(
        "rsStickyPrice"
    ).innerHTML =
        `
₹${Number(pkg.amount).toLocaleString()}
`;

    /* =====================================
    WHATSAPP
    ===================================== */

    /* =====================================
    STICKY BUTTON
    ===================================== */

    document.getElementById(
        "rsStickyWhatsapp"
    ).onclick = function () {

        rsOpenLeadPopup(pkg);

    };

    /* =====================================
    AI HIGHLIGHTS
    ===================================== */

    let aiHTML = "";

    if (pkg.ai_highlights) {

        pkg.ai_highlights
            .split("|")
            .forEach(item => {

                aiHTML +=
                    `
<div class="rsp-ai-chip">
✨ ${item}
</div>

`;

            });




    }

    document.getElementById(
        "rsAIHighlights"
    ).innerHTML = aiHTML;


    /* =====================================
    LIVE BOOKING FEED
    ===================================== */

    // Use only catalogue-provided figures; the booking feed must not fabricate
    // customers or spawn a fresh interval every time the modal is opened.
    const feed = ["Contact RanSan Travels to confirm availability for your travel dates."];
    document.getElementById("rsLiveBookingFeed").innerHTML = feed.map(text =>
        '<div class="rs-live-feed-card"><div class="rs-live-feed-content"><div class="rs-live-feed-title">'+
        rsPublicAttr(text)+'</div></div></div>').join("");

    /* =====================================
AI MATCH SCORE
===================================== */


    const theme =
        (pkg.theme || "")
            .toLowerCase();

    let aiTag =
        "Perfect For Premium Travelers";

    if (theme.includes("honeymoon")) {


        aiTag =
            "Perfect For Couples";

    }

    else if (theme.includes("family")) {


        aiTag =
            "Great For Families";

    }

    else if (theme.includes("adventure")) {


        aiTag =
            "Best For Adventure Lovers";

    }

    else if (theme.includes("luxury")) {


        aiTag =
            "Ultra Luxury Experience";

    }

    else if (theme.includes("beach")) {


        aiTag =
            "Relaxing Beach Escape";

    }

    /* RENDER */

    document.getElementById(
        "rsAIMatchWrap"
    ).innerHTML =
        `
<div class="rs-ai-match-card">

    <!-- LEFT -->

    <div class="rs-ai-match-left">

        <div class="rs-ai-match-ring">

            <div class="rs-ai-match-inner">

                ✦

            </div>

        </div>

    </div>

    <!-- RIGHT -->

    <div class="rs-ai-match-right">

        <div class="rs-ai-match-title">

            Trip style suggestion

        </div>

        <div class="rs-ai-match-subtitle">

            ${aiTag}

        </div>

        <div class="rs-ai-match-tags">

            <span>✨ Package theme</span>

            

            

        </div>

    </div>

</div>
`;

    /* =====================================
    INCLUDED
    ===================================== */

    let includedHTML = "";

    if (pkg.included) {

        pkg.included
            .split("|")
            .forEach(item => {

                includedHTML +=
                    `
<div class="rsp-chip rsp-included">
    ✅ ${item}
</div>
`;

            });

    }

    document.getElementById(
        "rsIncludedWrap"
    ).innerHTML = includedHTML;

    /* =====================================
    EXCLUDED
    ===================================== */

    let excludedHTML = "";

    if (pkg.excluded) {

        pkg.excluded
            .split("|")
            .forEach(item => {

                excludedHTML +=
                    `
<div class="rsp-chip rsp-excluded">
    ❌ ${item}
</div>
`;

            });

    }

    document.getElementById(
        "rsExcludedWrap"
    ).innerHTML = excludedHTML;

    /* =====================================
    ITINERARY
    ===================================== */

    /* =========================================
    PREMIUM ITINERARY TIMELINE
    ========================================= */

    let timelineHTML = "";

    const itinerary =
        (pkg.itinerary || "")
            .split("|");

    const dayColors = [

        "#2563eb",
        "#7c3aed",
        "#db2777",
        "#ea580c",
        "#059669",
        "#0891b2"

    ];

    itinerary.forEach((item, index) => {

        if (!item.trim()) return;

        // =====================================
        // AUTO ICON DETECT
        // =====================================

        let icon = "✈️";

        const text =
            item.toLowerCase();

        if (text.includes("water"))
            icon = "🤿";

        else if (text.includes("beach"))
            icon = "🏖️";

        else if (text.includes("shopping"))
            icon = "🛍️";

        else if (text.includes("dinner"))
            icon = "🍽️";

        else if (text.includes("departure"))
            icon = "🛫";

        else if (text.includes("arrival"))
            icon = "🏨";

        else if (text.includes("leisure"))
            icon = "🌴";

        else if (text.includes("temple"))
            icon = "🛕";

        else if (text.includes("safari"))
            icon = "🦁";

        else if (text.includes("cruise"))
            icon = "🛳️";

        // =====================================
        // DAY COLOR
        // =====================================

        const color =
            dayColors[
            index % dayColors.length
            ];

        timelineHTML +=
            `
<div class="rsp-tour-row">

    <!-- LEFT -->

    <div class="rsp-tour-left">

        <div
            class="rsp-tour-day"
            style="
                background:${color};
            "
        >

            Day ${index + 1}

        </div>

        <div
            class="rsp-tour-line"
            style="
                background:${color}22;
            "
        ></div>

    </div>

    <!-- RIGHT -->

    <div class="rsp-tour-right">

        <div
            class="rsp-tour-card"
            style="
                border-color:${color}20;
            "
        >

            <div
                class="rsp-tour-icon"
                style="
                    background:${color}15;
                "
            >

                ${icon}

            </div>

            <div class="rsp-tour-content">

<div class="rsp-tour-title">

    ${index === 0
                ? "Arrival Experience"

                :

                item.toLowerCase().includes("water")
                    ? "Water Adventure"

                    :

                    item.toLowerCase().includes("beach")
                        ? "Beach Experience"

                        :

                        item.toLowerCase().includes("shopping")
                            ? "Shopping Time"

                            :

                            item.toLowerCase().includes("dinner")
                                ? "Luxury Dining"

                                :

                                item.toLowerCase().includes("departure")
                                    ? "Departure Journey"

                                    :

                                    item.toLowerCase().includes("leisure")
                                        ? "Relax & Leisure"

                                        :

                                        item.toLowerCase().includes("temple")
                                            ? "Temple Visit"

                                            :

                                            item.toLowerCase().includes("cruise")
                                                ? "Cruise Experience"

                                                :

                                                "Tour Activity"
            }

</div>

                <div class="rsp-tour-desc">

                    ${item.trim()}

                </div>

            </div>

        </div>

    </div>

</div>
`;

    });

    document.getElementById(
        "rsTimeline"
    ).innerHTML = timelineHTML;


    /* =====================================
    2026 ULTRA PREMIUM PRICE
    ===================================== */

    const oldPrice =
        pkg.old_price
            ? Number(pkg.old_price)
            : 0;

    const newPrice =
        Number(pkg.amount);

    const savings =
        oldPrice > newPrice
            ? oldPrice - newPrice
            : 0;

    /* =====================================
    LIVE VIEW COUNTER
    ===================================== */

    const slots = Number(pkg.slots_left || 0);

    let urgencyClass =
        "rsp-pill-green";

    if (slots <= 5) {
        urgencyClass =
            "rsp-pill-orange";
    }

    if (slots <= 2) {
        urgencyClass =
            "rsp-pill-red";
    }
    /* =====================================
    COUNTDOWN
    ===================================== */

    let countdownHTML = "";

    if (pkg.offer_ends) {

        const endDate =
            new Date(pkg.offer_ends);

        const now =
            new Date();

        const diff =
            endDate - now;

        if (diff > 0) {

            const days =
                Math.floor(
                    diff / (1000 * 60 * 60 * 24)
                );

            const hours =
                Math.floor(
                    (diff / (1000 * 60 * 60)) % 24
                );

            const minutes =
                Math.floor(
                    (diff / (1000 * 60)) % 60
                );

            countdownHTML =
                `
        <div class="rsp-info-pill rsp-pill-yellow">

            ⏰ Ends in ${days}d ${hours}h ${minutes}m

        </div>
        `;
        }
    }

    /* =====================================
    RENDER
    ===================================== */

    document.getElementById(
        "rsStickyPrice"
    ).innerHTML =
        `
<div class="rsp-price-box">

    <!-- TOP -->

    <div class="rsp-price-top">

        ${savings > 0
            ?
            `
            <div class="rsp-save-badge">

                SAVE ₹${savings.toLocaleString()}

            </div>
            `
            :
            ""
        }

        ${oldPrice
            ?
            `
            <div class="rsp-old-price">

                ₹${oldPrice.toLocaleString()}

            </div>
            `
            :
            ""
        }

    </div>

    <!-- MAIN PRICE -->

    ${rsIsGroupOffer(pkg) ? '<div class="rs-group-starting">Starting from</div>' : ""}
    <div class="rsp-new-price">

        ₹${newPrice.toLocaleString()}

    </div>

    <!-- SUB -->

    ${rsGroupPriceNote(pkg)}
    <div class="rsp-price-sub">
        <div class="rsp-info-pill rsp-pill-blue">Request availability</div>
        ${countdownHTML}

    </div>

</div>
`;

    /* =====================================
    GALLERY
    ===================================== */

    let galleryHTML = "";

    window.rsGalleryImages = [];

    if (pkg.gallery_images) {

        window.rsGalleryImages =
            pkg.gallery_images
                .split(",");

        window.rsGalleryImages
            .forEach((img, index) => {

                galleryHTML +=
                    `
<img
    src="${rsPublicAttr(rsPublicImage(img.trim()))}"
    alt="Holiday package gallery image ${index + 1}"
    class="rs-gallery-image"
    onclick="rsOpenFullscreenGallery(${index})"
>
`;

            });

    }

    document.getElementById(
        "rsGallery"
    ).innerHTML = galleryHTML;

    rsShowPackageOverlay(modal);



}


/* =====================================
FULLSCREEN GALLERY
===================================== */

window.rsGalleryIndex = 0;

/* OPEN */

function rsOpenFullscreenGallery(index) {

    window.rsGalleryIndex =
        index;

    const modal =
        document.getElementById(
            "rsFullscreenGallery"
        );

    modal.classList.add(
        "active"
    );

    rsRenderFullscreenImage();

}

/* CLOSE */

function rsCloseFullscreenGallery() {

    document.getElementById(
        "rsFullscreenGallery"
    ).classList.remove(
        "active"
    );

}

/* RENDER */

function rsRenderFullscreenImage() {

    const img =
        document.getElementById(
            "rsFullscreenImage"
        );

    const counter =
        document.getElementById(
            "rsFullscreenCounter"
        );

    if (
        !window.rsGalleryImages
        ||
        !window.rsGalleryImages.length
    ) return;

    img.src =
        rsPublicImage(window.rsGalleryImages[window.rsGalleryIndex].trim());

    counter.innerHTML =
        `
${window.rsGalleryIndex + 1}
/
${window.rsGalleryImages.length}
`;

}

/* NEXT */

function rsNextGalleryImage() {

    window.rsGalleryIndex++;

    if (
        window.rsGalleryIndex
        >=
        window.rsGalleryImages.length
    ) {

        window.rsGalleryIndex = 0;

    }

    rsRenderFullscreenImage();

}

/* PREV */

function rsPrevGalleryImage() {

    window.rsGalleryIndex--;

    if (
        window.rsGalleryIndex < 0
    ) {

        window.rsGalleryIndex =
            window.rsGalleryImages.length - 1;

    }

    rsRenderFullscreenImage();

}

/* =====================================
KEYBOARD SUPPORT
===================================== */

document.addEventListener(
    "keydown",
    function (e) {

        const gallery =
            document.getElementById(
                "rsFullscreenGallery"
            );

        if (
            !gallery.classList.contains(
                "active"
            )
        ) return;

        if (e.key === "ArrowRight") {

            rsNextGalleryImage();

        }

        if (e.key === "ArrowLeft") {

            rsPrevGalleryImage();

        }

        if (e.key === "Escape") {

            e.preventDefault();
            rsCloseFullscreenGallery();

        }

    }
);

/* =====================================
MOBILE SWIPE
===================================== */

let rsTouchStartX = 0;

let rsTouchEndX = 0;

const rsGallery =
    document.getElementById(
        "rsFullscreenGallery"
    );

if (rsGallery) {

    rsGallery.addEventListener(
        "touchstart",
        e => {

            rsTouchStartX =
                e.changedTouches[0].screenX;

        }
    );

    rsGallery.addEventListener(
        "touchend",
        e => {

            rsTouchEndX =
                e.changedTouches[0].screenX;

            rsHandleSwipe();

        }
    );

}

function rsHandleSwipe() {

    if (
        rsTouchEndX
        <
        rsTouchStartX - 50
    ) {

        rsNextGalleryImage();

    }

    if (
        rsTouchEndX
        >
        rsTouchStartX + 50
    ) {

        rsPrevGalleryImage();

    }

}


/* =========================================
CLOSE PREMIUM MODAL
========================================= */

function rsClosePackageModal() {
    const modal = document.getElementById("rsPremiumModal");
    if (!modal || !modal.classList.contains("active")) return;
    modal.classList.remove("active");
    const scroll = rsPackageScroll;
    rsPackageScroll = null;
    document.documentElement.classList.remove("rs-package-modal-open");
    document.body.style.removeProperty("--rs-package-scroll-top");
    if (scroll) {
        const style = document.documentElement.style;
        const prior = style.scrollBehavior;
        style.scrollBehavior = "auto";
        window.scrollTo(scroll.x, scroll.y);
        style.scrollBehavior = prior;
    }
    if (rsPackageOpener && rsPackageOpener.isConnected) rsPackageOpener.focus({preventScroll:true});
    rsPackageOpener = null;
}
document.addEventListener("keydown", function(e) {
    if (e.defaultPrevented) return;
    const modal = document.getElementById("rsPremiumModal");
    if (!modal || !modal.classList.contains("active")) return;
    if (["rsFullscreenGallery","rsLeadOverlay"].some(id => {
        const child = document.getElementById(id);
        return child && child.classList.contains("active");
    })) return; // nested overlay has its own controls
    if (e.key==="Escape") { e.preventDefault(); rsClosePackageModal(); }
    if (e.key==="Tab") {
        const list = Array.from(modal.querySelectorAll("button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex='0']")).filter(n=>n.getClientRects().length);
        if (!list.length) return;
        if (e.shiftKey && (document.activeElement===list[0] || !modal.contains(document.activeElement))) { e.preventDefault(); list[list.length-1].focus(); }
        else if (!e.shiftKey && (document.activeElement===list[list.length-1] || !modal.contains(document.activeElement))) { e.preventDefault(); list[0].focus(); }
    }
});

/* =========================================
CLICK OUTSIDE TO CLOSE
========================================= */

document.addEventListener(
    "click",
    function (e) {

        const modal =
            document.getElementById(
                "rsPremiumModal"
            );

        if (
            e.target === modal
        ) {
            rsClosePackageModal();
        }

    }
);

/* =========================================
CURRENT PACKAGE
========================================= */

let rsCurrentPackage = null;

/* =========================================
OPEN LEAD POPUP
2026 AI UX VERSION
========================================= */

function rsOpenLeadPopup(pkg) {

    /* STORE PACKAGE */

    window.rsCurrentPackage =
        pkg || {};

    window.rsSelectedPackage =
        pkg || {};

    /* PACKAGE */

    const packageField = document.getElementById("rsLeadPackage");
    packageField.readOnly = !pkg.customEnquiry;
    packageField.placeholder = pkg.customEnquiry ? "Preferred destination / holiday" : "Package";
    packageField.value = pkg.package_name || "";

    /* =====================================
    AUTO MONTH
    ===================================== */

    const months = [

        "January", "February", "March",
        "April", "May", "June",
        "July", "August", "September",
        "October", "November", "December"

    ];

    const preferredDate=window.RanSanHomeV11?.preferredHolidayDate();
    const requestedDate=preferredDate?new Date(preferredDate+"T12:00:00"):new Date();
    const currentMonth=months[Number.isFinite(requestedDate.getTime())?requestedDate.getMonth():new Date().getMonth()];

    document.getElementById(
        "rsLeadMonth"
    ).value =
        currentMonth;

    /* =====================================
    DEFAULT TRAVELLERS
    ===================================== */

    document.getElementById(
        "rsLeadAdults"
    ).value = rsIsGroupOffer(pkg) ? String(pkg.people) : "2";

    document.getElementById(
        "rsLeadChild"
    ).value = "0";

    document.getElementById(
        "rsLeadInfant"
    ).value = "0";

    /* =====================================
    SMART BUDGET
    ===================================== */

    let budget =
        "₹50K - ₹1L";

    const amount =
        parseInt(
            (
                pkg.amount || "0"
            ).toString()
                .replace(/\D/g, '')
        );

    if (amount >= 200000) {

        budget = "₹2L+";

    }

    else if (amount >= 100000) {

        budget = "₹1L - ₹2L";

    }

    else if (amount <= 50000) {

        budget = "Under ₹50K";

    }

    document.getElementById(
        "rsLeadBudget"
    ).value =
        budget;

    /* =====================================
    DYNAMIC CTA
    ===================================== */

    const btn =
        document.getElementById(
            "rsLeadSubmitBtn"
        );

    let cta =
        "🚀 Get Personalized Quote";

    const packageName =
        (
            pkg.package_name || ""
        ).toLowerCase();

    if (
        packageName.includes(
            "maldives"
        )
    ) {

        cta =
            "💕 Get Honeymoon Quote";

    }

    else if (
        packageName.includes(
            "dubai"
        )
    ) {

        cta =
            "🔥 Unlock Dubai Deals";

    }

    else if (
        packageName.includes(
            "bali"
        )
    ) {

        cta =
            "🌴 Get Bali Offers";

    }

    btn.innerHTML = cta;

    /* =====================================
    REAL LIVE SEATS
    ===================================== */

    document.getElementById(
        "rsSeatsLeft"
    ).innerHTML =

        "Confirm availability";

    /* =====================================
    REAL VIEWING COUNT
    ===================================== */

    document.getElementById("rsViewingCount").textContent = "Request current availability";

    /* =====================================
    AI MONTH RECOMMENDATION
    ===================================== */

    let recommendation =
        "✨ Best travel deals available this season.";

    if (
        packageName.includes("maldives")
    ) {

        recommendation =
            "☀️ Best time for Maldives is Nov–April with crystal clear beaches.";

    }

    else if (
        packageName.includes("bali")
    ) {

        recommendation =
            "🌴 Bali is highly recommended between April–October.";

    }

    else if (
        packageName.includes("dubai")
    ) {

        recommendation =
            "🏙️ Dubai luxury season starts from November.";

    }

    document.getElementById(
        "rsAiRecommendation"
    ).innerHTML =
        recommendation;

    /* =====================================
    PERSONA DETECTION
    ===================================== */

    let persona =
        "🧠 Family Vacation Explorer";

    if (
        packageName.includes("honeymoon") ||
        packageName.includes("maldives")
    ) {

        persona =
            "💕 Romantic Luxury Traveler";

    }

    else if (
        packageName.includes("bali")
    ) {

        persona =
            "🌴 Relaxation & Nature Traveler";

    }

    else if (
        packageName.includes("dubai")
    ) {

        persona =
            "🔥 Premium Lifestyle Traveler";

    }

    document.getElementById(
        "rsTravelerPersona"
    ).innerHTML =
        persona;

    /* =====================================
    AI SCORE
    ===================================== */

    document.getElementById("rsAiScoreFill").style.width = "0%";
    document.getElementById("rsAiScoreText").textContent = "Personalised quotation";

    /* =====================================
    OPEN POPUP
    ===================================== */

    document.getElementById(
        "rsLeadOverlay"
    ).classList.add(
        "active"
    );

    /* =====================================
    FOCUS
    ===================================== */

    setTimeout(() => {

        document.getElementById(
            "rsLeadName"
        ).focus();

    }, 200);

    /* =====================================
    START FUNCTIONS
    ===================================== */

    rsStartUrgencyTimer(
        pkg.offer_ends
    );

    rsTypingEffect();

}

/* =========================================
CLOSE
========================================= */

function rsCloseLeadPopup() {

    document
        .getElementById(
            "rsLeadOverlay"
        )
        .classList.remove("active");

}

/* =========================================
SUBMIT LEAD
========================================= */

async function rsSubmitLead() {

    /* =========================================
    BUTTON
    ========================================= */

    const btn =
        document.querySelector(
            ".rs-lead-submit"
        );

    /* PREVENT DOUBLE CLICK */

    if (btn.disabled) {
        return;
    }

    /* =========================================
    GET VALUES
    ========================================= */

    const name =
        document.getElementById(
            "rsLeadName"
        ).value.trim();

    let phone =
        document.getElementById(
            "rsLeadPhone"
        ).value
            .replace(/\D/g, '');

    /* AUTO ADD +91 */

    if (
        phone.length === 10
    ) {

        phone = "91" + phone;

    }

    const payload = {

        action: "saveEnquiry",

        env: getIndexEnvironment(),


        sheet: "Travel_Leads",

        type: "travel_leads",

        data: {

            "Customer Name": document.getElementById("rsLeadName").value.trim(),

            "Phone": document.getElementById("rsLeadPhone").value.trim(),

            "Package": document.getElementById("rsLeadPackage").value.trim(),

            "Travel Month": document.getElementById("rsLeadMonth").value,

            "Adults": document.getElementById("rsLeadAdults").value,

            "Child": document.getElementById("rsLeadChild").value,

            "Infant": document.getElementById("rsLeadInfant").value,

            "Budget": document.getElementById("rsLeadBudget").value,

            "Source": "Website",

            "Notes": window.RanSanHomeV11?.preferredHolidayDate()? "Preferred departure: "+window.RanSanHomeV11.preferredHolidayDate()+" (availability to be confirmed)":""

        }

    };

    /* =========================================
    VALIDATION
    ========================================= */

    if (!payload.data["Package"] && !document.getElementById("rsLeadPackage").readOnly) {
        rsShowToast("Please enter your preferred holiday destination", "error");
        return;
    }

    if (!payload.data["Customer Name"]) {

        rsShowToast("Please enter your name", "error");
        return;

    }

    if (!payload.data["Phone"]) {

        rsShowToast("Please enter mobile number", "error");
        return;

    }

    if (!payload.data["Package"]) {

        rsShowToast("Package not selected", "error");
        return;

    }

    /* =========================================
    LOADING UI
    ========================================= */

    btn.innerHTML =
        "⏳ Submitting...";

    btn.disabled = true;

    rsShowToast(
        "Submitting your travel request...",
        "success"
    );

    btn.style.opacity = "0.7";

    try {

        /* =====================================
        API CALL
        ===================================== */
        // Pass current environment
        payload.env = getIndexEnvironment();

        const response = await fetch(

            getApiUrl(),

            {

                method: "POST",

                headers: {
                    "Content-Type": "text/plain;charset=utf-8"
                },

                body: JSON.stringify(payload)

            }

        );

        /* =====================================
        RESPONSE VALIDATION
        ===================================== */

        if (!response.ok) {

            throw new Error(
                "Server Error"
            );

        }

        const result =
            await response.json();

        btn.innerHTML =
            "✅ Submitted";

        console.log(
            "Lead Response:",
            result
        );

        /* =====================================
        SUCCESS
        ===================================== */

        if (result.success) {

            /* SUCCESS TOAST */

            rsShowToast(
                "✨ AI Travel Plan Request Submitted Successfully",
                "success"
            );

            /* OPTIONAL MICRO SUCCESS */

            setTimeout(() => {

                rsShowToast(
                    "📲 Travel expert will contact you shortly"
                );

            }, 1200);

            /* CLOSE POPUP */

            setTimeout(() => {

                rsCloseLeadPopup();

            }, 1800);

            /* RESET FORM */

            document.getElementById(
                "rsLeadName"
            ).value = "";

            document.getElementById(
                "rsLeadPhone"
            ).value = "";

        }

        else {

            console.log(result);

            rsShowToast(
                result.error ||
                "Something went wrong",
                "error"
            );

        }

    }

    catch (err) {

        console.log(
            "Lead Error:",
            err
        );

        rsShowToast(
            "Network error. Please try again.",
            "error"
        );

    }

    finally {

        /* =====================================
        RESET BUTTON
        ===================================== */

        btn.innerHTML =
            "🚀 Get Personalized Quote";

        btn.disabled = false;

        btn.style.opacity = "1";

    }

}

/* =========================================
SHOW TOAST
========================================= */

function rsShowToast(
    message,
    type = "success"
) {

    const toast =
        document.getElementById(
            "rsToast"
        );

    const text =
        document.getElementById(
            "rsToastText"
        );

    const icon =
        document.getElementById(
            "rsToastIcon"
        );

    text.innerHTML = message;

    /* SUCCESS */

    if (type === "success") {

        icon.innerHTML = "✅";

        icon.style.background =
            "linear-gradient(135deg,#10b981,#059669)";

    }

    /* ERROR */

    else {

        icon.innerHTML = "❌";

        icon.style.background =
            "linear-gradient(135deg,#ef4444,#dc2626)";

    }

    toast.classList.add(
        "active"
    );

    setTimeout(() => {

        toast.classList.remove(
            "active"
        );

    }, 3000);

}


function rsStartUrgencyTimer(
    offerEnds
) {

    const timer = document.getElementById("rsUrgencyTimer");
    clearInterval(window.rsUrgencyInterval);
    window.rsUrgencyInterval = null;
    if (!timer) return;
    timer.textContent = "Confirm current availability";
    const end = offerEnds ? new Date(offerEnds).getTime() : NaN;
    if (!Number.isFinite(end)) return;

    window.rsUrgencyInterval =
        setInterval(() => {

            const now =
                new Date().getTime();

            const distance =
                end - now;

            if (distance <= 0) {

                timer.innerHTML =
                    "⚠️ Offer Expired";

                clearInterval(
                    window.rsUrgencyInterval
                );

                return;

            }

            const days =
                Math.floor(
                    distance /
                    (1000 * 60 * 60 * 24)
                );

            const hours =
                Math.floor(
                    (
                        distance %
                        (1000 * 60 * 60 * 24)
                    ) /
                    (1000 * 60 * 60)
                );

            timer.innerHTML =
                `🔥 Offer expires in ${days}d ${hours}h`;

        }, 1000);

}

function rsTypingEffect() {

    const typing =
        document.getElementById(
            "rsAiTyping"
        );

    typing.style.display =
        "flex";

    setTimeout(() => {

        typing.innerHTML =
            "✅ AI advisor ready with personalized travel quote";

    }, 4000);

}

/* =========================================
ANIMATED COUNTER
========================================= */

// Counter logic is independent of the core travel/booking script.
function rsInitCounters() {
    if (window.RanSanStatistics) window.RanSanStatistics.init();
}

/* =====================================
LOAD FARE VEHICLES
===================================== */

async function rsLoadFareVehicles2026() {

    try {

        const response =
            await apiFetch("getCarRentals")

        const result =
            await response.json();

        if (!result.success) return;

        const select =
            document.getElementById(
                "rsFareVehicle"
            );

        select.innerHTML =
            `<option value="">
                Select Vehicle
            </option>`;

        result.data.forEach(car => {

            select.innerHTML += `

            <option

                value="${rsPublicAttr(car.price)}"

                data-vehicle="${rsPublicAttr(car.vehicle_name)}"

            >

                ${car.vehicle_name}
                •
                ${car.price}

            </option>

            `;

        });

    }

    catch (err) {

        console.log(
            "Fare Vehicle Load Error",
            err
        );

    }

}

/* =====================================
FARE CALCULATOR 2026
===================================== */

function rsCalculateFare2026() {
    const fareResult = document.getElementById("rsFareResult");
    delete fareResult.dataset.baseFare;

    const vehicle =
        document.getElementById(
            "rsFareVehicle"
        );

    const priceText =
        vehicle.value || "";

    if (!priceText) {

        document.getElementById(
            "rsFareResult"
        ).innerHTML =

            `
        <div class="rs-fare-error">

            Select Vehicle

        </div>
        `;

        return;
    }

    const rate =
        parseFloat(
            priceText.replace(
                /[^0-9.]/g,
                ""
            )
        );

    if (!Number.isFinite(rate) || rate <= 0) {
        document.getElementById("rsFareResult").innerHTML = '<div class="rs-fare-error">Rate unavailable — request a quote</div>';
        return;
    }
    let fare = 0;

    let fareType = "";

    let usageText = "";

    // =====================
    // PER DAY
    // =====================

    if (
        priceText
            .toLowerCase()
            .includes("/day")
    ) {

        const days =
            Number(
                document.getElementById(
                    "rsFareDays"
                ).value
            );

        if (!Number.isFinite(days) || days <= 0) {

            document.getElementById(
                "rsFareResult"
            ).innerHTML =

                `
            <div class="rs-fare-error">

                Enter Rental Days

            </div>
            `;

            return;
        }

        fare =
            rate * days;

        fareType =
            "Per Day";

        usageText =
            `📅 ${days} Day(s)`;

    }

    // =====================
    // PER KM
    // =====================

    else {

        const km =
            Number(
                document.getElementById(
                    "rsFareKm"
                ).value
            );

        if (!Number.isFinite(km) || km <= 0) {

            document.getElementById(
                "rsFareResult"
            ).innerHTML =

                `
            <div class="rs-fare-error">

                Enter Distance

            </div>
            `;

            return;
        }

        fare =
            Math.round(
                km * rate
            );

        fareType =
            "Per KM";

        usageText =
            `📍 ${km} KM`;

    }

    // =====================
    // RESULT
    // =====================

    fareResult.dataset.baseFare = String(fare);
    document.getElementById(
        "rsFareResult"
    ).innerHTML =

        `

    <div class="rs-fare-price-card">

        <div class="rs-fare-price-label">

            Base Vehicle Fare

        </div>

        <div class="rs-fare-price">

            ₹${fare.toLocaleString("en-IN")}

        </div>

    </div>

    <div class="rs-fare-modern-pills">

        <span class="rs-pill vehicle">

            🚘 ${vehicle.options[vehicle.selectedIndex].dataset.vehicle}

        </span>

        <span class="rs-pill rate">

            💰 ${priceText}

        </span>

        <span class="rs-pill type">

            ⚡ ${fareType}

        </span>

    </div>

    <div class="rs-fare-modern-pills">

        <span class="rs-pill distance">

            ${usageText}

        </span>

    </div>

    <div class="rs-transparent-card">

        ✨ Transparent Pricing

    </div>

    <div class="rs-fare-note-modern">

        Toll, Parking & Driver Bata Extra

    </div>

    `;
}

document.addEventListener(

    "DOMContentLoaded",

    () => {

        rsLoadFareVehicles2026();

    }

);

document
    .getElementById(
        "rsFareVehicle"
    )
    .addEventListener(
        "change",
        rsToggleFareMode
    );

/* =========================================
SCROLL REVEAL
========================================= */

const revealElements = document.querySelectorAll(
    '[class*="reveal"]'
);

const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach(entry => {

            if (entry.isIntersecting) {
                entry.target.classList.add("active");
                revealObserver.unobserve(entry.target);
            }

        });
    },
    {
        threshold: 0.15
    }
);

revealElements.forEach(el => {
    // The whole booking hub is an interactive accordion whose height changes.
    // Never fade/translate it at an intersection threshold or its fixed popups
    // and neighbouring sections can blink while scrolling.
    if (el.id === "services" || el.closest && el.closest(".rs-booking-hub-modern")) return;
    revealObserver.observe(el);
});


function openPremiumQuote() {

    document
        .getElementById(
            "premiumQuoteModal"
        )
        .style.display = "flex";

}

function closePremiumQuote() {

    document
        .getElementById(
            "premiumQuoteModal"
        )
        .style.display = "none";

    resetPremiumQuote();

}



async function submitPremiumQuote(event) {
    event?.preventDefault();

    const btn = document.getElementById("premiumSubmitBtn");
    const txt = document.getElementById("premiumBtnText");
    const loader = document.getElementById("premiumLoader");

    btn.disabled = true;
    txt.innerHTML = "Submitting...";
    loader.style.display = "block";

    const payload = {

        action: "saveEnquiry",

        env: getIndexEnvironment(),


        sheet: "Premium_Quote",

        type: "premium_quote",

        data: {

            "Customer Name": document.getElementById("pqName").value.trim(),

            "Phone": document.getElementById("pqPhone").value.trim(),

            "Service": document.getElementById("pqService").value,

            "Travel Month": document.getElementById("pqMonth").value,

            "Travellers": document.getElementById("pqTravellers").value,

            "Message": document.getElementById("pqMessage").value,

            "Source": "Website"

        }

    };

    if (!payload.data["Customer Name"]) {

        alert("Enter Customer Name");

        btn.disabled = false;

        txt.innerHTML = "Get My Custom Quote";

        loader.style.display = "none";

        return;

    }

    if (!payload.data["Phone"]) {

        alert("Enter Mobile Number");

        btn.disabled = false;

        txt.innerHTML = "Get My Custom Quote";

        loader.style.display = "none";

        return;

    }

    try {

        const res = await fetch(getApiUrl(), {

            method: "POST",

            headers: {

                "Content-Type": "text/plain;charset=utf-8"

            },

            body: JSON.stringify(payload)

        });

        const json = await res.json();

        loader.style.display = "none";

        if (json.success) {

            document.querySelectorAll(
                "#premiumQuoteModal input,#premiumQuoteModal select,#premiumQuoteModal textarea,#premiumSubmitBtn"
            ).forEach(el => {

                el.style.display = "none";

            });

            document.getElementById("premiumSuccess").style.display = "block";

            setTimeout(() => {

                closePremiumQuote();

                resetPremiumQuote();

            }, 3000);

        }

    }

    catch (err) {

        loader.style.display = "none";

        txt.innerHTML = "Get My Custom Quote";

        btn.disabled = false;

    }

}

function resetPremiumQuote() {

    pqName.value = "";

    pqPhone.value = "";

    pqService.selectedIndex = 0;

    pqMonth.value = "";

    pqTravellers.value = "";

    pqMessage.value = "";

    document.querySelectorAll(

        "#premiumQuoteModal input,#premiumQuoteModal select,#premiumQuoteModal textarea,#premiumSubmitBtn"

    ).forEach(el => {

        el.style.display = "block";

    });

    document.getElementById(

        "premiumSuccess"

    ).style.display = "none";

    document.getElementById(

        "premiumBtnText"

    ).innerHTML =

        "Get My Custom Quote";

    document.getElementById(

        "premiumSubmitBtn"

    ).disabled = false;

}

function premiumToast(msg) {

    const t =
        document
            .getElementById(
                "premiumToast"
            );

    t.innerHTML = msg;

    t.classList.add(
        "show"
    );

    setTimeout(() => {

        t.classList.remove(
            "show"
        );

    }, 3000);

}


function toggleTravelWidget() {

    const menu =

        document.getElementById(

            "travelWidgetMenu"

        );

    if (

        menu.style.display === "block"

    ) {

        menu.style.display = "none";

    }

    else {

        menu.style.display = "block";

    }

}

function openTravelService(service) {

    document.getElementById(

        "pqService"

    ).value = service;

    document.getElementById(

        "travelWidgetMenu"

    ).style.display = "none";

    openPremiumQuote();

}

window.onclick = function (event) {

    const menu =

        document.getElementById(

            "travelWidgetMenu"

        );

    const widget =

        document.querySelector(

            ".rs-travel-widget"

        );

    if (

        !widget.contains(

            event.target

        )

    ) {

        menu.style.display = "none";

    }

}


function toggleConcierge() {

    const menu =

        document.getElementById(

            "conciergeMenu"

        );

    if (

        menu.style.display == "block"

    ) {

        menu.style.display = "none";

    }

    else {

        menu.style.display = "block";

    }

}

function openTravelService(service) {

    pqService.value = service;

    document.getElementById(

        "conciergeMenu"

    ).style.display = "none";

    openPremiumQuote();

}

const progressCircle =
    document.getElementById(
        "progressCircle"
    );

const backTop =
    document.getElementById(
        "backToTop"
    );

const radius = 45;

const circumference =
    2 * Math.PI * radius;

progressCircle.style.strokeDasharray =
    circumference;

progressCircle.style.strokeDashoffset =
    circumference;

window.addEventListener(

    "scroll",

    function () {

        const scrollTop =
            window.scrollY;

        const docHeight =

            document.documentElement.scrollHeight -

            window.innerHeight;

        const percent =

            scrollTop / docHeight;

        const offset =

            circumference -
            (percent * circumference);

        progressCircle.style.strokeDashoffset =
            offset;

        if (scrollTop > 400) {

            backTop.classList.add(
                "show"
            );

        }

        else {

            backTop.classList.remove(
                "show"
            );

        }

    }

);

function scrollToTop() {

    window.scrollTo({

        top: 0,

        behavior: "smooth"

    });

}

document.addEventListener("DOMContentLoaded", () => {

    if(document.querySelector("[data-rs12-managed-gallery]"))return;
    const filters = document.querySelectorAll(
        ".rs-gallery-filters span"
    );

    const cards = document.querySelectorAll(
        ".gallery-card"
    );

    filters.forEach(filter => {

        filter.addEventListener("click", () => {

            filters.forEach(f =>
                f.classList.remove(
                    "active"
                ));

            filter.classList.add(
                "active"
            );

            const category =
                filter.dataset.filter;

            cards.forEach(card => {

                if (

                    category === "all"

                    ||

                    card.classList.contains(
                        category
                    )

                ) {

                    card.style.display = "block";

                } else {

                    card.style.display = "none";

                }

            });

        });

    });

});
// Live content changes use the existing animation functions, without starting another timer.
document.addEventListener("rs:hero-settings-updated", () => {
    txtIndex = 0; charIndex = 0; deleting = false;
    spot = 0; badgeIndex = 0;
    updateSpotlight();
});


/* Open Holiday Desk from a shared #package link. */
(function () {
    function openHolidayDesk() {
        if (location.hash !== "#package") return;
        const panel = document.getElementById("rsPanel2");
        if (panel && !panel.classList.contains("open") && typeof rsToggleV3 === "function") rsToggleV3(2);
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",openHolidayDesk,{once:true});
    else openHolidayDesk();
    window.addEventListener("hashchange",openHolidayDesk);
})();
