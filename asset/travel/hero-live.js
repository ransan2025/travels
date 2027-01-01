
let activeFestival = null;
window.festivalCTA = null;
window.festivalTicker = null;
window.festivalUrgency = null;
window.festivalCountdownTimer = null;
window.festivalTypingTexts = null;

document.addEventListener(

    "DOMContentLoaded",

    function () {

        buildHeroLive();

    }

);

function buildHeroLive() {

    document.getElementById(

        "heroLiveTicker"

    ).innerHTML = `

<div class="hero-live-wrap">

<div class="hero-live-badge">

<span class="hero-live-dot">

</span>

LIVE

</div>

<div

class="hero-live-message"

id="heroLiveMessage">

</div>

<div class="hero-live-rating">

${heroLiveData.stars}

${heroLiveData.rating}

</div>

</div>

`;

    rotateHeroLive();

    setInterval(

        rotateHeroLive,

        4000

    );

}

let heroIndex = 0;

function rotateHeroLive() {

    const box = document.getElementById(

        "heroLiveMessage"

    );

    const source =

        window.festivalTicker ||

        heroLiveData.items;

    if (!box || !source.length) return;
    heroIndex = heroIndex % source.length;
    const item = source[heroIndex];

    box.style.opacity = 0;

    box.style.transform = "translateY(8px)";

    setTimeout(function () {

        box.className =

            "hero-live-message " +

            item.color;

        box.innerHTML = `

${item.icon}

${item.text}

`;

        box.style.opacity = 1;

        box.style.transform = "translateY(0px)";

    }, 300);

    heroIndex++;

    if (heroIndex >= source.length) {

        heroIndex = 0;

    }

}

document.addEventListener(

    "DOMContentLoaded",

    function () {

        buildTrustTicker();

    });

function buildTrustTicker() {
    if (!document.getElementById("heroTrustTicker")) return;

    document.getElementById(

        "heroTrustTicker"

    ).innerHTML = `

<div class="hero-trust-wrap">

<div

id="heroTrustMessage"

class="hero-trust-message">

</div>

</div>

`;

    rotateTrust();

    setInterval(

        rotateTrust,

        5000

    );

}

let trustIndex = 0;

function rotateTrust() {

    const box =

        document.getElementById(

            "heroTrustMessage"

        );

    if (!box || !heroLiveData.trustBar.length) return;
    trustIndex = trustIndex % heroLiveData.trustBar.length;
    const item = heroLiveData.trustBar[trustIndex];

    box.style.opacity = 0;

    box.style.transform = "translateY(8px)";

    setTimeout(function () {

        box.className =

            "hero-trust-message " +

            item.color;

        box.innerHTML = `

${item.icon}

${item.text}

`;

        box.style.opacity = 1;

        box.style.transform = "translateY(0px)";

    }, 300);

    trustIndex++;

    if (

        trustIndex >=

        heroLiveData.trustBar.length

    ) {

        trustIndex = 0;

    }

}

document.addEventListener(

    "DOMContentLoaded",

    function () {

        loadGreeting();

    }

);

// Business calendar uses IST regardless of the visitor's computer timezone.
// Select the same recurring interval for banner, hero image, timer and progress.
const RS_FESTIVAL_IST_OFFSET = 330 * 60000;
function rsFestivalDate(year,month,day,hour=0,minute=0,second=0,ms=0) {
    year=Number(year);month=Number(month);day=Number(day);
    const date=new Date(Date.UTC(year,month-1,day,hour,minute,second,ms));
    if(date.getUTCFullYear()!==year||date.getUTCMonth()!==month-1||date.getUTCDate()!==day||
       !Number.isFinite(date.getTime())) return NaN;
    return date.getTime()-RS_FESTIVAL_IST_OFFSET;
}
function rsFestivalWindow(event,now=Date.now()) {
    const time=Number(now);
    const year=new Date(time+RS_FESTIVAL_IST_OFFSET).getUTCFullYear();
    const sm=Number(event.startMonth),sd=Number(event.startDay),em=Number(event.endMonth),ed=Number(event.endDay);
    const hour=event.expiryHour==null||event.expiryHour===""?23:Number(event.expiryHour);
    const minute=event.expiryMinute==null||event.expiryMinute===""?59:Number(event.expiryMinute);
    if(!Number.isInteger(hour)||hour<0||hour>23||!Number.isInteger(minute)||minute<0||minute>59)return null;
    const crosses=(em*100+ed)<(sm*100+sd);
    for (const y of [year-1,year,year+1]) {
        const start=rsFestivalDate(y,sm,sd);
        const end=rsFestivalDate(y+(crosses?1:0),em,ed,hour,minute,59,999);
        if(Number.isFinite(start)&&Number.isFinite(end)&&time>=start&&time<=end)return {start,end};
    }
    return null;
}
function isFestivalActive(event,now=Date.now()) {
    return event.enabled!==false && !!rsFestivalWindow(event,now);
}
function rsSelectFestival(now=Date.now()) {
    return (heroLiveData.specialEvents||[]).filter(e=>isFestivalActive(e,now))
        .sort((a,b)=>(b.priority||0)-(a.priority||0))[0]||null;
}
function loadGreeting() {

    const now = new Date();

    const day = now.getDay();

    const hour = now.getHours();

    const month = now.getMonth() + 1;

    const date = now.getDate();

    /*=====================
    CHECK SPECIAL EVENTS
    =====================*/

    const special = rsSelectFestival();

    if (special) {

        if (activeFestival && activeFestival!==special) resetHeroTheme();
        activeFestival = special;

        renderGreeting(special);

        applyFestivalTheme(

            special

        );

        return;

    }

    /* Reset Festival */

    resetHeroTheme();

    /* Continue Normal Greeting */

    /*=====================
    NORMAL GREETINGS
    =====================*/

    let timeSlot = "";

    if (hour >= 5 && hour < 12) {

        timeSlot = "morning";

    }

    else if (hour >= 12 && hour < 17) {

        timeSlot = "afternoon";

    }

    else if (hour >= 17 && hour < 21) {

        timeSlot = "evening";

    }

    else {

        timeSlot = "night";

    }

    const item =

        heroLiveData.greetings.find(

            g =>

                g.days.includes(day)

                &&

                (

                    g.times.includes("all")

                    ||

                    g.times.includes(timeSlot)

                )

        );

    if (item) {

        resetHeroTheme();

        renderGreeting(item);

    }

}

function applyFestivalColors(event) {

    document.documentElement.style.setProperty(

        "--festival-primary",

        event.primaryColor ||

        "#1565c0"

    );

    document.documentElement.style.setProperty(

        "--festival-secondary",

        event.secondaryColor ||

        "#2e7d32"

    );

    document.documentElement.style.setProperty(

        "--festival-accent",

        event.accentColor ||

        "#ffd700"

    );

    document.documentElement.style.setProperty(

        "--festival-text",

        event.textColor ||

        "#ffffff"

    );

    document.documentElement.style.setProperty(

        "--festival-overlay",

        event.overlay ||

        "rgba(0,0,0,.45)"

    );

}

function applyFestivalOverlay(event) {

    document.documentElement.style.setProperty(

        "--hero-overlay-1",

        event.overlay1 ||

        "rgba(0,0,0,.72)"

    );

    document.documentElement.style.setProperty(

        "--hero-overlay-2",

        event.overlay2 ||

        "rgba(0,0,0,.45)"

    );

    document.documentElement.style.setProperty(

        "--hero-overlay-3",

        event.overlay3 ||

        "rgba(0,0,0,.15)"

    );

}

let rsFestivalProgressRefreshTimer = null;
function applyFestivalTheme(event) {

    updateFestivalBadge(event);

    updateFestivalOffer(event);

    updateFestivalCTA(event);

    updateFestivalHero(event);

    applyFestivalColors(event);

    applyFestivalOverlay(event);

    updateFestivalTicker(event);

    updateFestivalUrgency(event);

    startFestivalCountdown(event);


    updateFestivalProgress(event);

    updateFestivalTyping(event);

    updateFestivalRibbon(event);


    clearInterval(rsFestivalProgressRefreshTimer);
    rsFestivalProgressRefreshTimer = setInterval(function () {

        if (!isFestivalActive(event) || rsSelectFestival()!==event) loadGreeting();
        else updateFestivalProgress(event);

    }, 60000);

    document.body.setAttribute(

        "data-theme",

        event.theme

    );

    document.documentElement.style.setProperty(

        "--festival-accent",

        event.themeColor ||

        "#0d6efd"

    );

    document.documentElement.style.setProperty(

        "--festival-primary",

        event.primaryColor

    );

    document.documentElement.style.setProperty(

        "--festival-secondary",

        event.secondaryColor

    );

    const zone =

        document.getElementById(

            "festivalZone"

        );

    if (zone) {

        zone.classList.add(

            "festival-active"

        );

    }

    const progressWrap =

        document.getElementById(

            "festivalProgressWrap"

        );

    if (progressWrap) {

        progressWrap.style.display = "block";

    }

}

function updateFestivalBadge(event) {

    const badge =

        document.getElementById(

            "badgeText"

        );

    if (!badge) return;

    badge.innerHTML =

        `
${event.icon}

${event.badge}
`;

}

function updateFestivalOffer(event) {

    const rotate =

        document.getElementById(

            "rotateText"

        );

    if (rotate) {

        rotate.innerHTML =

            event.offer;

    }

    const offer =

        document.getElementById(

            "festivalOffer"

        );

    if (offer) {

        offer.classList.add(

            "active"

        );

        offer.innerHTML =

            `

<span>${event.icon}</span>

<span>${event.offer}</span>

`;

    }

}

function resetFestivalOffer() {

    const offer =

        document.getElementById(

            "festivalOffer"

        );

    if (!offer) return;

    offer.classList.remove(

        "active"

    );

    offer.innerHTML = "";

}

function resetHeroTheme() {
    clearInterval(rsFestivalProgressRefreshTimer);
    clearInterval(festivalTimer);
    clearInterval(urgencyTimer);
    clearInterval(progressTimer);

    /* Festival inactive */

    activeFestival = null;

    window.currentFestivalHero = null;

    /* Remove theme */

    document.body.removeAttribute(

        "data-theme"

    );

    /* Reset badge */

    const badge =

        document.getElementById(

            "badgeText"

        );

    if (

        badge

        &&

        heroLiveData.badgeTexts

    ) {

        badge.innerHTML =

            heroLiveData.badgeTexts[0];

    }

    /* Remove offer */

    const offer =

        document.getElementById(

            "festivalOffer"

        );

    if (offer) {

        offer.innerHTML = "";

        offer.classList.remove(

            "active"

        );

    }



    /* Reset rotating text */

    const rotate =

        document.getElementById(

            "rotateText"

        );

    if (

        rotate

        &&

        heroLiveData.rotatingDestinations

    ) {

        if (

            rotate

            &&

            heroLiveData.rotatingDestinations.length

        ) {

            rotate.textContent =

                heroLiveData.rotatingDestinations[0];

        }

    }

    resetFestivalHero();
    window.festivalCTA = null;
    updatePrimaryCTA();

    document.documentElement.style.setProperty(

        "--festival-primary",

        "#1565c0"

    );

    document.documentElement.style.setProperty(

        "--festival-secondary",

        "#2e7d32"

    );

    document.documentElement.style.setProperty(

        "--festival-accent",

        "#ffd700"

    );

    document.documentElement.style.setProperty(

        "--festival-text",

        "#ffffff"

    );

    document.documentElement.style.setProperty(

        "--festival-overlay",

        "rgba(0,0,0,.45)"

    );

    document.documentElement.style.setProperty(

        "--hero-overlay-1",

        "rgba(0,0,0,.72)"

    );

    document.documentElement.style.setProperty(

        "--hero-overlay-2",

        "rgba(0,0,0,.45)"

    );

    document.documentElement.style.setProperty(

        "--hero-overlay-3",

        "rgba(0,0,0,.15)"

    );

    document.documentElement.style.setProperty(

        "--festival-accent",

        "#0d6efd"

    );

    window.festivalTicker = null;

    heroIndex = 0;

    rotateHeroLive();

    window.festivalUrgency = null;

    clearInterval(

        window.festivalCountdownTimer

    );

    const box =

        document.getElementById(

            "festivalCountdown"

        );

    if (box) {

        box.classList.remove(

            "active"

        );

        box.innerHTML = "";

    }

    window.festivalTypingTexts = null;

    resetFestivalRibbon();


    document.documentElement.style.setProperty(

        "--festival-primary",

        "#ff9800"

    );

    document.documentElement.style.setProperty(

        "--festival-secondary",

        "#ff5722"

    );

    const zone =

        document.getElementById(

            "festivalZone"

        );

    if (zone) {

        zone.classList.remove(

            "festival-active"

        );

    }

    const progressWrap =

        document.getElementById(

            "festivalProgressWrap"

        );

    if (progressWrap) {

        progressWrap.style.display = "none";

    }

    const fill =

        document.getElementById(

            "festivalProgressFill"

        );

    if (fill) {

        fill.style.width = "0%";

    }

    const txt =

        document.getElementById(

            "festivalProgressText"

        );

    if (txt) {

        txt.innerHTML = "";

    }

}

function updateFestivalCTA(event) {

    window.festivalCTA = {

        text: event.cta,

        link: "#book",

        icon: event.icon,

        subtitle: event.subtitle,

        pill: event.pill,

        color: "festival"

    };

    updatePrimaryCTA();

}

function updateFestivalUrgency(event) {

    if (event.urgency) {

        window.festivalUrgency =

            event.urgency;

    }

    else {

        window.festivalUrgency = null;

    }

}

function updateFestivalTicker(event) {

    if (!event.liveTicker) {

        window.festivalTicker = null;

        return;

    }

    window.festivalTicker = event.liveTicker;

    heroIndex = 0;

    rotateHeroLive();

}

/*=================================
FESTIVAL HERO IMAGE
=================================*/

let rsNormalHeroBackground = null;
let rsNormalHeroSlide = 0;
function updateFestivalHero(event) {
    if (!event.heroImage || !isFestivalActive(event)) {resetFestivalHero();return;}
    const slides=document.querySelectorAll(".hero-slide");
    if (!slides.length) return;
    if(rsNormalHeroBackground===null){
        rsNormalHeroBackground=slides[0].style.backgroundImage;
        rsNormalHeroSlide=Math.max(0,Array.from(slides).findIndex(slide=>slide.classList.contains("active")));
    }
    window.currentFestivalHero=true;
    slides[0].style.backgroundImage="url("+JSON.stringify(String(event.heroImage))+")";
    if(typeof goSlide==="function")goSlide(0);
    else slides.forEach((slide,i)=>slide.classList.toggle("active",i===0));
    document.getElementById("home")?.classList.add("rs12-festival-hero");
}
function resetFestivalHero() {
    window.currentFestivalHero=false;
    const slides=document.querySelectorAll(".hero-slide");
    const hadFestival=rsNormalHeroBackground!==null;
    if(slides.length&&hadFestival){
        slides[0].style.backgroundImage=rsNormalHeroBackground;
        if(typeof goSlide==="function")goSlide(Math.min(rsNormalHeroSlide,slides.length-1));
        else slides.forEach((slide,i)=>slide.classList.toggle("active",i===rsNormalHeroSlide));
    }
    rsNormalHeroBackground=null;
    document.getElementById("home")?.classList.remove("rs12-festival-hero");
}



const offer =

    document.getElementById(

        "festivalOffer"

    );

if (

    offer

    &&

    activeFestival

) {

    offer.innerHTML =

        activeFestival.offer;

}

function renderGreeting(item) {

const badge =

item.badge

?

`

<span class="hero-special-badge">

<span class="live-dot"></span>

${item.icon}

${item.badge}

</span>

`

:

`

<span class="hero-normal-badge">

${heroLiveData.badgeTexts[0]}

</span>

`;


    const offer =

        item.offer

            ?

            `

<div class="hero-offer-pill">

🔥 ${item.offer}

</div>

`

            :

            "";

    document.getElementById(

        "heroGreetingCard"

    ).innerHTML =

        `

<div class="hero-greeting-card">

${badge}

<div class="greet-top">

${item.icon}

${item.title}

</div>

<div class="greet-bottom">

${item.message}

</div>



</div>

`;



}

let titleIndex = 0;

const heroTitle = document.getElementById("heroTitle");

function updateHeroTitle() {

    titleIndex = titleIndex % heroLiveData.heroTitles.length;
    const item = heroLiveData.heroTitles[titleIndex];

    heroTitle.innerHTML =

        `

${item.before}

<span>

${item.highlight}

</span>

`;

    titleIndex++;

    if (titleIndex >= heroLiveData.heroTitles.length) {

        titleIndex = 0;

    }

}

updateHeroTitle();

setInterval(updateHeroTitle, 5000);


/********************************
HERO CTA
********************************/

const primaryCTA =
    document.getElementById("ctaPrimary");

const secondaryCTA =
    document.getElementById("ctaSecondary");

const whatsappCTA =
    document.getElementById("ctaWhatsapp");

/*************************
STATIC BUTTONS
*************************/

function rsRefreshStaticHeroCTA() {
if (secondaryCTA) {

    secondaryCTA.href =
        heroLiveData.cta.secondary.link;

    secondaryCTA.textContent =

        heroLiveData.cta.secondary.icon +

        " " +

        heroLiveData.cta.secondary.text;

}

if (whatsappCTA) {

    whatsappCTA.href =
        heroLiveData.cta.whatsapp.link;

    whatsappCTA.textContent =

        heroLiveData.cta.whatsapp.icon +

        " " +

        String(heroLiveData.cta.whatsapp.text).replace(/Live Assistant/gi,"WhatsApp assistance");

}
}
rsRefreshStaticHeroCTA();

/*************************
PRIMARY ROTATION
*************************/

/********************************
PRIMARY CTA
********************************/

const primaryItems = heroLiveData.cta.primary;

let primaryIndex = 0;

function updatePrimaryCTA() {

    if (!primaryCTA) return;

    /*************************
    FESTIVAL MODE
    *************************/

    if (window.festivalCTA) {

        primaryCTA.href =
            window.festivalCTA.link;

        primaryCTA.innerHTML = `

        <div class="cta-main">

            ${window.festivalCTA.icon}

            ${window.festivalCTA.text}

        </div>

        <div class="cta-sub">

<span class="cta-pill festival">

${String(window.festivalCTA.pill||"").replace(/Instant Booking/gi,"Request Booking")}

${window.festivalCTA.subtitle}

</span>

        </div>

        `;

        primaryCTA.classList.remove(

            "blue",
            "purple",
            "orange",
            "green",
            "teal",
            "festival"

        );

        primaryCTA.classList.add(

            window.festivalCTA.color ||

            "festival"

        );

        return;

    }

    /*************************
    NORMAL MODE
    *************************/

    primaryIndex = primaryIndex % primaryItems.length;
    const item = primaryItems[primaryIndex];

    primaryCTA.href =

        item.link;

    primaryCTA.innerHTML = `

    <div class="cta-main">

        ${item.icon}

        ${item.text}

    </div>

    <div class="cta-sub">

        <span class="cta-pill">

            ${String(item.pill||"").replace(/Instant Booking/gi,"Request Booking")}

            ${item.subtitle}

        </span>

    </div>

    `;

    primaryCTA.classList.remove(

        "blue",
        "purple",
        "orange",
        "green",
        "teal",
        "festival"

    );

    if (item.color) {

        primaryCTA.classList.add(

            item.color

        );

    }

    primaryIndex++;

    if (

        primaryIndex >=

        primaryItems.length

    ) {

        primaryIndex = 0;

    }

}

/************************
START
************************/

updatePrimaryCTA();

setInterval(
    updatePrimaryCTA,
    5000
);

function getCountdownTitle(event, days, totalHours) {

    if (totalHours <= 1) {

        return "🚨 Final Hour";

    }

    if (totalHours <= 6) {

        return "🔥 Ending Soon";

    }

    if (totalHours <= 24) {

        return "⚡ Last Day Sale";

    }

    if (days <= 7) {

        return "🎁 Limited Time Offer";

    }

    if (days <= 15) {

        return "🎉 Festival Live";

    }

    return event.countdownText ||

        "🎉 Festival Coming Soon";

}

let festivalTimer = null;

function startFestivalCountdown(event) {

    const box=document.getElementById("festivalCountdown");
    clearInterval(festivalTimer);
    if (!box) return;
    box.innerHTML="";
    if (!event.countdown) return;

    const tick=function () {
        const period=rsFestivalWindow(event);
        if(!period || rsSelectFestival()!==event){
            clearInterval(festivalTimer);
            loadGreeting();
            return;
        }
        const diff=Math.max(0,period.end-Date.now());
        const totalHours =
            Math.floor(diff / 3600000);

        const days =
            Math.floor(
                diff /
                (1000 * 60 * 60 * 24)
            );

        const hours =
            Math.floor(

                (
                    diff %
                    (1000 * 60 * 60 * 24)
                )

                /

                (1000 * 60 * 60)

            );

        const mins =
            Math.floor(

                (
                    diff %
                    (1000 * 60 * 60)
                )

                /

                (1000 * 60)

            );

        const secs =
            Math.floor(

                (
                    diff %
                    (1000 * 60)
                )

                /

                1000

            );

        updateCountdownColor(

            box,

            days,

            totalHours

        );

        const dynamicTitle =

            getCountdownTitle(

                event,

                days,

                totalHours

            );

        box.innerHTML =

            `

<div class="festival-count-title">

${dynamicTitle}

</div>


<div class="festival-count-grid">

<div class="festival-pill day">

<div class="festival-num">

${days}

</div>

<div class="festival-label">

DAYS

</div>

</div>

<div class="festival-pill hour">

<div class="festival-num">

${hours}

</div>

<div class="festival-label">

HRS

</div>

</div>

<div class="festival-pill minute">

<div class="festival-num">

${mins}

</div>

<div class="festival-label">

MIN

</div>

</div>

<div class="festival-pill second">

<div class="festival-num">

${secs}

</div>

<div class="festival-label">

SEC

</div>

</div>

</div>

`;

    };
    tick();
    if(activeFestival===event)festivalTimer=setInterval(tick,1000);

}

function updateCountdownColor(
    box,
    days,
    totalHours
) {

    box.classList.remove(

        "count-green",
        "count-yellow",
        "count-orange",
        "count-red",
        "count-blink"

    );

    if (days > 3) {

        box.classList.add(
            "count-green"
        );

    }

    else if (days > 1) {

        box.classList.add(
            "count-yellow"
        );

    }

    else if (totalHours > 6) {

        box.classList.add(
            "count-orange"
        );

    }

    else if (totalHours > 1) {

        box.classList.add(
            "count-red"
        );

    }

    else {

        box.classList.add(
            "count-blink"
        );

    }

}

let urgencyTimer;

function startFestivalUrgency(event) {

    clearInterval(urgencyTimer);

    if (!event.urgency) return;

    const rotate =

        document.getElementById("rotateText");

    if (!rotate) return;

    let i = 0;

    rotate.innerHTML =

        event.urgency[0];

    rotate.style.color =

        event.urgencyColor ||

        "#ff5722";

    urgencyTimer = setInterval(function () {

        i++;

        if (i >= event.urgency.length) {

            i = 0;

        }

        rotate.innerHTML =

            event.urgency[i];

        rotate.style.color =

            event.urgencyColor ||

            "#ff5722";

    }, 3000);

}

let progressTimer;

function updateFestivalProgress(
    event
) {

    const fill = document.getElementById(

        "festivalProgressFill"

    );

    const text = document.getElementById(

        "festivalProgressText"

    );

    if (!fill || !text) {

        return;

    }

    const now=Date.now(), period=rsFestivalWindow(event,now);
    if(!period)return;
    const total=Math.max(1,period.end-period.start);
    const percent=Math.max(0,Math.min(100,(now-period.start)/total*100));

    fill.style.width =

        percent + "%";

    fill.style.background =

        `linear-gradient(

90deg,

${event.primaryColor},

${event.secondaryColor}

)`;

    text.innerHTML =

        Math.round(percent)

        +

        "% Festival Completed";

}

function updateFestivalTyping(event) {

    if (

        event.typingTexts &&

        event.typingTexts.length

    ) {

        window.festivalTypingTexts =

            event.typingTexts;

    }

}

function updateFestivalRibbon(event) {

    const ribbon =

        document.getElementById(
            "festivalRibbon"
        );

    if (!ribbon) return;

    ribbon.innerHTML =

        event.icon +

        " " +

        event.badge;

    ribbon.style.background =

        "linear-gradient(135deg," +

        event.primaryColor +

        "," + event.secondaryColor + ")";

    ribbon.hidden=false;
    ribbon.classList.add("active");

}

function resetFestivalRibbon() {

    const ribbon =

        document.getElementById(
            "festivalRibbon"
        );

    if (!ribbon) return;

    ribbon.classList.remove("active");
    ribbon.hidden=true;

}
// Apply published website content without re-registering the original animation intervals.
document.addEventListener("rs:hero-settings-updated", () => {
    heroIndex = trustIndex = titleIndex = primaryIndex = 0;
    clearInterval(festivalTimer);
    clearInterval(urgencyTimer);
    clearInterval(progressTimer);
    const rating = document.querySelector(".hero-live-rating");
    if (rating) rating.textContent = heroLiveData.stars + " " + heroLiveData.rating;
    rsRefreshStaticHeroCTA();
    resetHeroTheme();
    loadGreeting();
    updateHeroTitle();
    rotateTrust();
    updatePrimaryCTA();
});

// Re-evaluate on an idle tab or after crossing an IST calendar boundary.
setInterval(function(){
    if(rsSelectFestival()!==activeFestival)loadGreeting();
},30000);
document.addEventListener("visibilitychange",function(){
    if(!document.hidden && rsSelectFestival()!==activeFestival)loadGreeting();
});
