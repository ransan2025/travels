/* Public website content helpers. Existing hero-data.js is the offline fallback. */
function rsPublicAttr(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, c => ({
        "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
    })[c]);
}
// Resolve packaged images from the actual asset directory, even when the
// homepage is opened directly as file:///D:/.../index.html.
const rsPublicRoot = (() => {
    try { return new URL("../../", document.currentScript.src); }
    catch (_) { return new URL("./", location.href); }
})();
function rsPublicImage(value) {
    if (window.RanSanStudio) return window.RanSanStudio.image(value);
    const fallback = new URL("asset/travel/ransan-logo.png",rsPublicRoot).href;
    const raw = String(value || "").trim();
    if (!raw) return fallback;
    try {
        if (/^\/?asset\/[A-Za-z0-9_./% -]+$/i.test(raw) && !/(?:^|\/)\.{1,2}(?:\/|$)|%2e|%2f|%5c/i.test(raw)) {
            return new URL(raw.replace(/^\//,""),rsPublicRoot).href;
        }
        const url = new URL(raw, location.href);
        if (url.protocol !== "https:" && !(url.origin === location.origin && url.protocol === "http:")) return fallback;
        if (["ransangroups.com","www.ransangroups.com","travels.ransangroups.com"].includes(url.hostname.toLowerCase()) &&
            (!url.pathname || url.pathname === "/")) return fallback;
        return url.href;
    } catch (_) { return fallback; }
}
function rsPublicPackageType(city) {
    const c = String(city || "").trim().toLowerCase();
    if (["kashmir","goa","ooty","andaman"].includes(c)) return "Domestic";
    if (["maldives","dubai","singapore","bali","thailand","europe"].includes(c)) return "International";
    return "Uncategorized";
}
(function () {
    "use strict";
    // Preserve object and array references captured by the original hero animators.
    function apply(target, source) {
        Object.keys(target).forEach(key => {
            if (!Object.prototype.hasOwnProperty.call(source,key)) return;
            const value = source[key];
            if (Array.isArray(target[key]) && Array.isArray(value)) target[key].splice(0,target[key].length,...value);
            else if (target[key] && typeof target[key] === "object" && value && typeof value === "object") apply(target[key],value);
            else target[key] = value;
        });
    }
    document.addEventListener("DOMContentLoaded", async () => {
        try {
            const controller = new AbortController();
            const timer = setTimeout(()=>controller.abort(),10000);
            let result;
            try {
                const response = await apiFetch("getWebsiteHero", {cache:"no-store",signal:controller.signal});
                if (!response.ok) return;
                result = await response.json();
            } finally { clearTimeout(timer); }
            if (result.success && result.data && typeof result.data === "object") {
                apply(heroLiveData,result.data);
                document.dispatchEvent(new CustomEvent("rs:hero-settings-updated"));
            }
        } catch (_) {
            // The bundled content continues working when Apps Script is unavailable.
        }
    });
    // Failed dynamically loaded catalogue images get a local fallback instead of a broken icon.
    document.addEventListener("error", event => {
        const img = event.target;
        if (!(img instanceof HTMLImageElement)) return;
        if (!img.closest(".rs-package-card, .rs-rental-modern-card, .rsr-card, .rs-package-image-wrap, #rsPremiumModal, #rsFullscreenGallery, #rsRentalModal, #rsrFullscreenGallery") &&
            !["rsModalHeroImage","rsFullscreenImage","rsRentalModalImage","rsrFullscreenImage","rsGalleryLightboxImage"].includes(img.id)) return;
        const fallback = new URL("asset/travel/ransan-logo.png", location.href).href;
        if (img.src !== fallback) img.src = fallback;
    }, true);
})();
