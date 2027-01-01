/* RanSan Travels: independent, viewport-aware count-up animations.
   Final values in the HTML remain available without JavaScript. */
(function () {
    "use strict";
    const selector = "#why-ransan .rs-counter[data-target], #about .rs-counter[data-target]";
    const counters = new Map();
    const format = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
    const motion = typeof window.matchMedia === "function" ?
        window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    const frame = window.requestAnimationFrame ?
        cb => window.requestAnimationFrame(cb) : cb => setTimeout(() => cb(performance.now()), 16);
    let scheduled = false, retry = null, observer = null, initialized = false;

    function display(item, value) {
        const text = format.format(value) + item.suffix;
        if (item.node.textContent !== text) item.node.textContent = text;
    }
    function stop(item, replay) {
        item.generation++;
        display(item, item.target);
        item.node.classList.toggle("rs-count-complete", !replay);
        item.state = replay ? "idle" : "done";
    }
    function start(item) {
        item.state = "running";
        const generation = ++item.generation;
        item.node.classList.remove("rs-count-complete");
        display(item, 0);
        let startTime;
        const duration = 1900;
        function animate(time) {
            if (item.generation !== generation || item.state !== "running") return;
            if (startTime === undefined) startTime = time;
            const progress = Math.min(1, Math.max(0, (time - startTime) / duration));
            // Slow enough to visibly count; smoothly decelerates to the exact result.
            const eased = 1 - (1 - progress) ** 2;
            display(item, Math.min(item.target, Math.floor(item.target * eased)));
            if (progress < 1) frame(animate);
            else { display(item, item.target); item.state = "done"; item.node.classList.add("rs-count-complete"); }
        }
        frame(animate);
    }
    function scan() {
        scheduled = false;
        if (document.visibilityState === "hidden") return;
        const height = window.innerHeight || document.documentElement.clientHeight;
        const width = window.innerWidth || document.documentElement.clientWidth;
        let waitForReveal = false;
        for (const item of counters.values()) {
            if (motion && motion.matches) {
                if (item.state !== "done") stop(item, false);
                continue;
            }
            const rect = item.node.getBoundingClientRect();
            const outside = rect.bottom <= 0 || rect.top >= height || rect.right <= 0 || rect.left >= width;
            if (outside || !rect.width || !rect.height) {
                if (item.state !== "idle") stop(item, true);
                continue;
            }
            if (item.state !== "idle" || rect.top >= height - 12 || rect.bottom <= 12) continue;
            // The existing page fades in each parent section. Wait for it to
            // become visible, so an animation cannot finish behind that reveal.
            const section = item.node.closest("#why-ransan, #about");
            if (section) {
                const style = window.getComputedStyle(section);
                if (style.visibility === "hidden" || Number(style.opacity) < .35) {
                    waitForReveal = true;
                    continue;
                }
            }
            start(item);
        }
        if (waitForReveal && retry === null) {
            retry = setTimeout(() => { retry = null; schedule(); }, 120);
        }
    }
    function schedule() {
        if (scheduled) return;
        scheduled = true;
        frame(scan);
    }
    function init() {
        if (!initialized) {
            initialized = true;
            if (typeof window.IntersectionObserver === "function") {
                observer = new window.IntersectionObserver(schedule, { threshold: [0, .15, .5] });
            }
            // Scroll & resize are a fallback even when IntersectionObserver
            // is unavailable or the reveal animation changes the geometry.
            window.addEventListener("scroll", schedule, { passive: true });
            window.addEventListener("resize", schedule, { passive: true });
            window.addEventListener("load", schedule, { once: true });
            window.addEventListener("pageshow", schedule);
            document.addEventListener("visibilitychange", schedule);
            document.addEventListener("transitionend", e => {
                if (e.target.id === "why-ransan" || e.target.id === "about") schedule();
            });
            const onMotionChange = () => {
                for (const item of counters.values()) stop(item, !(motion && motion.matches));
                schedule();
            };
            if (motion) {
                if (motion.addEventListener) motion.addEventListener("change", onMotionChange);
                else if (motion.addListener) motion.addListener(onMotionChange);
            }
        }
        for (const node of document.querySelectorAll(selector)) {
            if (counters.has(node)) continue;
            const target = Number(node.getAttribute("data-target"));
            if (!Number.isFinite(target) || target < 0) continue;
            const suffix = node.getAttribute("data-suffix") || "";
            counters.set(node, { node, target, suffix, state:"idle", generation:0 });
            if (observer) observer.observe(node);
        }
        schedule();
    }
    window.RanSanStatistics = { init };
    // Deferred scripts execute after the HTML parses; do not wait for other
    // third-party scripts or the core travel bundle to finish initializing.
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
    else init();
})();
