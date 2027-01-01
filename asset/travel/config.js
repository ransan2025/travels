/*
=================================
RanSan Global Configuration
=================================

IMPORTANT:

Apps Script Web App URL must be
maintained ONLY in this file.

Whenever a new Apps Script deployment
is created, update API_URL below only.
=================================
*/

const RS_CONFIG = {

    API_URL:
        "https://script.google.com/macros/s/AKfycbzbhBQQgLznmnf6uRK6TcWk1cApxRTY6b-pXSPlc8HhNnYrIdbGHf2OWwi4fniEhwly/exec"

};


/*=========================================
GLOBAL API URL HELPER
=========================================*/

/*
Returns the central RanSan Apps Script URL.

Other JavaScript files should use:

    getRanSanApiUrl()

instead of storing their own Apps Script URL.
*/

function getRanSanApiUrl() {

    const url =
        String(
            RS_CONFIG.API_URL ||
            ""
        ).trim();


    if (!url) {

        throw new Error(
            "RanSan API URL is not configured."
        );

    }


    return url;

}


/*=========================================
INDEX ENVIRONMENT
=========================================*/

// Default Environment

const DEFAULT_ENV =
    "live";


// Read saved environment

const INDEX_ENV = (() => {
    // file:// storage can be isolated per HTML file. Carry the chosen TEST/LIVE
    // environment across local navigation, but never accept a public URL override.
    try {
        if (typeof location !== "undefined" && location.protocol === "file:") {
            const requested = new URLSearchParams(location.search).get("rsEnv");
            if (requested === "TEST" || requested === "LIVE") return requested;
        }
        const saved = localStorage.getItem("INDEX_ENV");
        return saved === "TEST" || saved === "LIVE" ? saved : DEFAULT_ENV;
    } catch (_) { return DEFAULT_ENV; }
})();


/*=========================================
LEGACY / INDEX API
=========================================*/

/*
Preserved for compatibility with existing
index/dashboard code that may already call:

    getApi("actionName")
*/

function getApi(
    action
) {

    return (
        getRanSanApiUrl() +
        "?action=" +
        encodeURIComponent(
            action || ""
        ) +
        "&env=" +
        encodeURIComponent(
            INDEX_ENV
        )
    );

}


/*=========================================
ENVIRONMENT HELPERS
=========================================*/

function setIndexEnvironment(
    env
) {

    env =
        String(
            env || ""
        )
            .trim()
            .toUpperCase();


    if (
        env !== "LIVE" &&
        env !== "TEST"
    ) {

        return;

    }


    try { localStorage.setItem("INDEX_ENV", env); } catch (_) {}
    if (location.protocol === "file:") {
        const target = new URL(location.href);
        target.searchParams.set("rsEnv", env);
        location.replace(target.href);
    } else { location.reload(); }

}


function getIndexEnvironment() {

    return INDEX_ENV;

}


/*=========================================
API URL BUILDER
=========================================*/

/*
Examples:

    getApiUrl()

Returns:
    https://.../exec?env=LIVE


    getApiUrl("getDashboardKPI")

Returns:
    https://.../exec?action=getDashboardKPI&env=LIVE
*/

function getApiUrl(
    action = ""
) {

    let url =
        getRanSanApiUrl();


    if (action) {

        url +=
            "?action=" +
            encodeURIComponent(
                action
            );

    }


    url +=
        (
            url.includes("?")
                ? "&"
                : "?"
        ) +
        "env=" +
        encodeURIComponent(
            getIndexEnvironment()
        );


    return url;

}


/*=========================================
API FETCH HELPER
=========================================*/

function apiFetch(
    action = "",
    options = {}
) {

    return fetch(
        getApiUrl(
            action
        ),
        options
    );

}
