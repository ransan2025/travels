/*=========================================================
CUSTOMER PORTAL
Version : 1.0
=========================================================*/

"use strict";

/*=========================================================
APPLICATION
=========================================================*/

const CustomerPortal = {

    /*---------------------------------------------
    Application
    ---------------------------------------------*/

    appName: "Customer Travel Portal",

    version: "1.0.0",

    debug: true,

    environment: "LIVE",

    apiUrl: "",

    /*---------------------------------------------
    Customer
    ---------------------------------------------*/

    customer: null,

    customerToken: null,

    customerPhone: null,

    customerName: null,

    /*---------------------------------------------
    Booking
    ---------------------------------------------*/

    currentBooking: null,

    bookings: [],

    bookingProgress: {},

    workflow: [],

    /*---------------------------------------------
    Documents
    ---------------------------------------------*/

    documents: [],

    voucher: null,

    invoice: null,

    /*---------------------------------------------
    Payment
    ---------------------------------------------*/

    payment: {

        total: 0,

        paid: 0,

        balance: 0,

        status: "Pending"

    },

    /*---------------------------------------------
    Timeline
    ---------------------------------------------*/

    timeline: [],

    /*---------------------------------------------
    Request
    ---------------------------------------------*/

    customerRequest: "",

    /*---------------------------------------------
    Flags
    ---------------------------------------------*/

    authenticated: false,

    loading: true,

    initialized: false

};

/*=========================================================
DOM CACHE
=========================================================*/

const PortalDOM = {

    loading:

        document.getElementById(
            "portalLoading"
        ),

    auth:

        document.getElementById(
            "portalAuth"
        ),

    dashboard:

        document.getElementById(
            "portalDashboard"
        ),

    header:

        document.getElementById(
            "portalHeader"
        ),

    bookings:

        document.getElementById(
            "myBookingsContainer"
        ),

    details:

        document.getElementById(
            "bookingDetailsContainer"
        )

};

/*=========================================================
CONFIGURATION
=========================================================*/

const PortalConfig = {

    animationDuration: 400,

    loadingDelay: 800,

    defaultCurrency: "₹",

    defaultDateFormat: "DD MMM YYYY",

    supportNumber:

        "+91 9967219563",

    companyName:

        "Travel CRM"

};

/*=========================================================
ICONS
=========================================================*/

const PortalIcons = {

    air: "✈",

    hotel: "🏨",

    driver: "🚖",

    document: "📄",

    visa: "🛂",

    payment: "💳",

    voucher: "🎫",

    insurance: "🧳",

    support: "📞",

    booking: "📋",

    timeline: "🕒",

    completed: "🟢",

    pending: "🔴",

    progress: "🟡"

};

const SERVICE_CONFIG = {

    Flight: {
        icon: "✈",
        color: "#3B82F6"
    },

    Train: {
        icon: "🚆",
        color: "#10B981"
    },

    Bus: {
        icon: "🚌",
        color: "#F59E0B"
    },

    Car: {
        icon: "🚖",
        color: "#8B5CF6"
    },

    Package: {
        icon: "🏖",
        color: "#EC4899"
    },

    "Premium Quote": {
        icon: "💎",
        color: "#FACC15"
    }

};

/*=========================================================
HELPERS
=========================================================*/

function logPortal(...args) {

    if (CustomerPortal.debug) {

        console.log(

            "[Customer Portal]",

            ...args

        );

    }

}

function errorPortal(...args) {

    console.error(

        "[Customer Portal]",

        ...args

    );

}

/*=========================================================
URL PARAMETERS
=========================================================*/

function getPortalParameter(name) {

    const params =

        new URLSearchParams(

            window.location.search

        );

    return params.get(name);

}

/*=========================================================
LOADING
=========================================================*/

function showLoading(message = "Loading your booking...") {

    CustomerPortal.loading = true;

    if (PortalDOM.loading) {

        PortalDOM.loading.classList.remove("hidden");

        const sub = PortalDOM.loading.querySelector(
            ".portalLoadingSub"
        );

        if (sub) {

            sub.innerHTML = message;

        }

    }

}

function hideLoading() {

    CustomerPortal.loading = false;

    if (PortalDOM.loading) {

        PortalDOM.loading.classList.add("hidden");

    }

}

/*=========================================================
AUTH PLACEHOLDER
=========================================================*/

function showAuthPlaceholder() {

    if (PortalDOM.auth) {

        PortalDOM.auth.classList.remove("hidden");

    }

    if (PortalDOM.dashboard) {

        PortalDOM.dashboard.classList.add("hidden");

    }

}

function hideAuthPlaceholder() {

    if (PortalDOM.auth) {

        PortalDOM.auth.classList.add("hidden");

    }

}

/*=========================================================
DASHBOARD
=========================================================*/

function showDashboard() {

    if (PortalDOM.dashboard) {

        PortalDOM.dashboard.classList.remove("hidden");

    }

}

function hideDashboard() {

    if (PortalDOM.dashboard) {

        PortalDOM.dashboard.classList.add("hidden");

    }

}



/*=========================================================
CUSTOMER PORTAL BOOTSTRAP
=========================================================*/

function initCustomerPortal() {

    logPortal(
        "Initializing Portal..."
    );


    if (
        CustomerPortal.initialized
    ) {

        return;

    }


    CustomerPortal.initialized =
        true;


    /*
     * IMPORTANT
     * -----------------------------------------------------
     * Authentication is controlled ONLY by:
     *
     * customer/customer_auth.js
     *
     * customer.js must never:
     *
     * - auto authenticate
     * - create a fake session
     * - show the dashboard automatically
     * - hide the login screen
     *
     * customer.js is responsible only for:
     *
     * - portal rendering
     * - booking rendering
     * - booking detail functions
     * - utility functions
     */


    logPortal(
        "Portal Core Ready"
    );

}


/*=========================================================
APPLICATION START
=========================================================*/

document.addEventListener(
    "DOMContentLoaded",
    function () {

        logPortal(
            CustomerPortal.appName,
            CustomerPortal.version
        );


        /*
         * Initializes only portal core/rendering.
         *
         * Login/session handling is owned by
         * customer_auth.js.
         */

        initCustomerPortal();

    }
);

/*=========================================================
SERVICE ICON MAPPER
=========================================================*/

function getServiceIcon(service) {

    if (!service) {

        return "📋";

    }

    const icons = {

        /*-----------------------------------
        Travel Services
        -----------------------------------*/

        Flight: "✈",

        Air: "✈",

        Train: "🚆",

        Bus: "🚌",

        Car: "🚖",

        Package: "🏖",

        Travel: "🏖",

        "Premium Quote": "💎",

        Premium: "💎",

        Quote: "💎",

        /*-----------------------------------
        Future Services
        -----------------------------------*/

        Visa: "🛂",

        Hotel: "🏨",

        Insurance: "🧳",

        Passport: "📘",

        Cruise: "🚢",

        Forex: "💱"

    };

    return icons[service] || "📋";

}

/*=========================================================
STATUS BADGE MAPPER
=========================================================*/

function getStatusBadge(status) {

    if (!status) {

        return `

        <span class="portalStatusBadge portalStatusGray">

            Unknown

        </span>

        `;

    }

    switch (status) {

        case "New":

            return `

            <span class="portalStatusBadge portalStatusBlue">

                🔵 New

            </span>

            `;

        case "Pending":

            return `

            <span class="portalStatusBadge portalStatusRed">

                🔴 Pending

            </span>

            `;

        case "Called":

            return `

            <span class="portalStatusBadge portalStatusPurple">

                📞 Called

            </span>

            `;

        case "WhatsApp Sent":

            return `

            <span class="portalStatusBadge portalStatusGreen">

                💬 WhatsApp

            </span>

            `;

        case "Follow Up":

            return `

            <span class="portalStatusBadge portalStatusOrange">

                📅 Follow Up

            </span>

            `;

        case "Processing":

            return `

            <span class="portalStatusBadge portalStatusYellow">

                ⚙ Processing

            </span>

            `;

        case "Confirmed":

            return `

            <span class="portalStatusBadge portalStatusGreen">

                ✅ Confirmed

            </span>

            `;

        case "Completed":

            return `

            <span class="portalStatusBadge portalStatusSuccess">

                🎉 Completed

            </span>

            `;

        case "Cancelled":

            return `

            <span class="portalStatusBadge portalStatusRed">

                ❌ Cancelled

            </span>

            `;

        default:

            return `

            <span class="portalStatusBadge portalStatusGray">

                ${status}

            </span>

            `;

    }

}

/*=========================================================
BOOKING ACTION BUTTONS
=========================================================*/

function renderBookingActions(booking) {

    return `

    <div class="bookingActions">

        <button
            class="bookingGlassBtn bookingPrimaryBtn"
            onclick="viewBooking('${booking.bookingId}')">

            👁 View Details

        </button>

        <button
            class="bookingGlassBtn bookingSecondaryBtn"
            onclick="downloadVoucher('${booking.bookingId}')">

            🎫 Voucher

        </button>

        <button
            class="bookingGlassBtn bookingSuccessBtn"
            onclick="payBooking('${booking.bookingId}')">

            💳 Pay

        </button>

    </div>

    `;

}

/*=========================================================
WORKFLOW SUMMARY STRIP
=========================================================*/

function renderWorkflowSummary(progress = {}) {

    const workflowIcons = {

        Ticket: "✈",

        Hotel: "🏨",

        Driver: "🚖",

        Documents: "📄",

        Visa: "🛂",

        "Payment Status": "💳",

        Voucher: "🎫",

        Insurance: "🧳"

    };

    let html = "";

    Object.keys(progress).forEach(step => {

        const value = progress[step] || "";

        let css = "workflowGray";

        switch (value) {

            case "Completed":

            case "Driver Assigned":

            case "Ticket Issued":

            case "Voucher Shared":

            case "Visa Approved":

            case "All Received":

                css = "workflowGreen";
                break;

            case "In Progress":

            case "Processing":

            case "Availability Checking":

            case "Vendor Contacted":

            case "Fare Blocked":

            case "Waiting for Airline Confirmation":

                css = "workflowYellow";
                break;

            case "Partial":

                css = "workflowOrange";
                break;

            case "Refunded":

                css = "workflowBlue";
                break;

            case "Pending":

            case "Driver Not Assigned":

            case "Ticket Not Booked":

            case "Visa Not Applied":

            case "Customer Has Not Submitted":

            case "Voucher Not Created":

                css = "workflowRed";
                break;

        }

        html += `

        <div class="workflowStep">

            <span class="workflowIcon">

                ${workflowIcons[step] || "📌"}

            </span>

            <span class="workflowDot ${css}"></span>

        </div>

        `;

    });

    return `

    <div class="bookingWorkflowSummary">

        ${html}

    </div>

    `;

}

/*=========================================================
BOOKING CARD TEMPLATE
=========================================================*/

/*=========================================================
BOOKING CARD
FINAL ASSEMBLY
=========================================================*/

function renderBookingCard(booking) {

    if (!booking) {

        return "";

    }

    return `

    <div class="customerBookingCard"

         data-booking="${booking.bookingId || ""}">

        <!--========================================
        HEADER
        ========================================-->

        <div class="bookingCardHeader">

            <div class="bookingService">

                ${getServiceIcon(booking.service)}

                <span>

                    ${booking.service || "Booking"}

                </span>

            </div>

            <div>

                ${getStatusBadge(

        booking.status

    )}

            </div>

        </div>

        <!--========================================
        BOOKING ID
        ========================================-->

        <div class="bookingInfoRow">

            <span class="bookingLabel">

                Booking ID

            </span>

            <span class="bookingValue">

                ${booking.bookingId || "-"}

            </span>

        </div>

        <!--========================================
        CUSTOMER
        ========================================-->

        <div class="bookingCustomer">

            👤

            ${booking.customerName || "-"}

        </div>

        <!--========================================
        ROUTE
        ========================================-->

        <div class="bookingRoute">

            📍

            ${booking.route || "-"}

        </div>

        <!--========================================
        DATE
        ========================================-->

        <div class="bookingTravelDate">

            📅

            ${booking.travelDate || "-"}

        </div>

        <!--========================================
        PAYMENT SUMMARY
        ========================================-->

        <div class="bookingPaymentSummary">

            <div class="paymentBox">

                <small>Total</small>

                <strong>

                    ${booking.totalAmount || "₹0"}

                </strong>

            </div>

            <div class="paymentBox">

                <small>Paid</small>

                <strong>

                    ${booking.paidAmount || "₹0"}

                </strong>

            </div>

            <div class="paymentBox">

                <small>Balance</small>

                <strong>

                    ${booking.balanceAmount || "₹0"}

                </strong>

            </div>

        </div>

        <!--========================================
        WORKFLOW
        ========================================-->

        ${renderWorkflowSummary(

        booking.progress || {}

    )}

        <!--========================================
        ACTIONS
        ========================================-->

        ${renderBookingActions(

        booking

    )}

    </div>

    `;

}


/*=========================================================
BOOKING ACTIONS
=========================================================*/

/*====================================================
VIEW BOOKING
Open Booking Details Panel
====================================================*/

function viewBooking(bookingId) {

    if (!bookingId) {

        return;

    }

    /*------------------------------------------
    Find Booking
    ------------------------------------------*/

    const booking =

        (window.customerBookings || [])

            .find(function (item) {

                return String(item.bookingId) === String(bookingId);

            });

    if (!booking) {

        console.warn(

            "Booking not found:",

            bookingId

        );

        return;

    }

    /*------------------------------------------
    Store Current Booking
    ------------------------------------------*/

    window.selectedBooking = booking;
    window.currentModificationBooking = booking;

    /*------------------------------------------
    Highlight Selected Card
    ------------------------------------------*/

    document

        .querySelectorAll(

            ".customerBookingCard"

        )

        .forEach(function (card) {

            card.classList.remove(

                "selectedBooking"

            );

        });

    const selectedCard =

        document.querySelector(

            `.customerBookingCard[data-booking="${bookingId}"]`

        );

    if (selectedCard) {

        selectedCard.classList.add(

            "selectedBooking"

        );

    }

    /*------------------------------------------
    Render Details
    ------------------------------------------*/

    renderBookingDetails(
        booking
    );

    /*------------------------------------------
    Scroll Right Panel to Top
    ------------------------------------------*/

    const rightPanel =

        document.querySelector(

            ".portalRight"

        );

    if (rightPanel) {

        rightPanel.scrollTo({

            top: 0,

            behavior: "smooth"

        });

    }

    /*------------------------------------------
    Update Browser Title (Optional)
    ------------------------------------------*/

    document.title =

        `Booking ${booking.bookingId} - Customer Portal`;

}

function downloadVoucher(bookingId) {

    console.log(

        "Download Voucher",

        bookingId

    );

    // Future
    // Download PDF

}

/*=========================================================
PAY BOOKING
=========================================================*/

/*=========================================================
PAY BOOKING
Open Customer Payment Center
=========================================================*/

function payBooking(
    bookingId
) {

    bookingId =
        String(
            bookingId ||
            ""
        ).trim();


    if (!bookingId) {

        alert(
            "Invalid Booking."
        );

        return;

    }


    const booking =
        CustomerPortal.bookings.find(
            function (
                item
            ) {

                return (
                    String(
                        item.bookingId
                    ) ===
                    bookingId
                );

            }
        );


    if (!booking) {

        alert(
            "Booking not found."
        );

        return;

    }


    const balance =
        Number(
            String(
                booking.balanceAmount ||
                0
            ).replace(
                /[^\d.-]/g,
                ""
            )
        ) || 0;


    if (
        balance <= 0
    ) {

        alert(
            "This booking is already fully paid."
        );

        return;

    }


    /*
     * Store selected booking.
     */

    CustomerPortal.currentBooking =
        booking;


    window.selectedBooking =
        booking;


    /*
     * Open the new Payment Center.
     */

    openCustomerPaymentModal(
        booking.bookingId
    );

}

/*=========================================================
RENDER BOOKINGS LIST
=========================================================*/

function renderBookingList(bookings = []) {

    const container =
        document.getElementById(
            "bookingListContainer"
        );

    /*--------------------------------------
Store Booking List Globally
--------------------------------------*/

    window.customerBookings = bookings;

    const empty =
        document.getElementById(
            "bookingEmpty"
        );

    if (!container) {

        return;

    }

    container.innerHTML = "";

    /*--------------------------------------
    No bookings
    --------------------------------------*/

    if (!bookings.length) {

        if (empty) {

            empty.classList.remove("hidden");

            empty.innerHTML = `

            <div class="portalGlass portalEmptyCard">

                <div class="portalEmptyIcon">

                    📭

                </div>

                <div class="portalEmptyTitle">

                    No Bookings Found

                </div>

                <div class="portalEmptySub">

                    We couldn't find any bookings for this customer.

                </div>

            </div>

            `;

        }

        return;

    }

    if (empty) {

        empty.classList.add("hidden");

    }

    /*--------------------------------------
    Sort Latest First
    --------------------------------------*/

    bookings.sort(function (a, b) {

        return new Date(b.createdDate) -

            new Date(a.createdDate);

    });

    /*--------------------------------------
    Render Cards
    --------------------------------------*/

    bookings.forEach(function (booking, index) {

        const card =
            document.createElement("div");

        card.className =
            "customerBookingCardWrapper";

        card.dataset.booking =
            booking.bookingId;

        card.innerHTML =
            renderBookingCard(booking);

        /*----------------------------------
        Click
        ----------------------------------*/

        card.addEventListener(

            "click",

            function () {

                window.selectedBooking = booking;

                window.currentModificationBooking = booking;

                selectBooking(

                    booking.bookingId

                );

            }

        );

        container.appendChild(card);

    });

    /*--------------------------------------
    Auto Select First Booking
    --------------------------------------*/

    if (bookings.length) {

        window.selectedBooking = bookings[0];

        window.currentModificationBooking = bookings[0];

        selectBooking(

            bookings[0].bookingId

        );

    }

}

/*=========================================================
SELECT BOOKING
=========================================================*/

function selectBooking(bookingId) {

    CustomerPortal.currentBooking =

        CustomerPortal.bookings.find(

            b => b.bookingId === bookingId

        );

    /*--------------------------------------
    Highlight Card
    --------------------------------------*/

    document

        .querySelectorAll(

            ".customerBookingCardWrapper"

        )

        .forEach(card => {

            card.classList.remove(

                "selected"

            );

        });

    const selected =

        document.querySelector(

            `[data-booking="${bookingId}"]`

        );

    if (selected) {

        selected.classList.add(

            "selected"

        );

    }

    /*--------------------------------------
    Render Details
    --------------------------------------*/

    renderBookingDetails(

        CustomerPortal.currentBooking

    );

}

/*=========================================================
RENDER BOOKING DETAILS
Master Renderer
=========================================================*/

function renderBookingDetails(
    booking
) {

    const container =
        document.getElementById(
            "bookingDetailsContainer"
        );


    if (!container) {

        return;

    }


    /* =====================================================
       NO BOOKING SELECTED
       ===================================================== */

    if (!booking) {

        container.innerHTML = `

            <div
                class="
                    portalGlass
                    portalEmptyDetails
                "
            >

                <div class="portalEmptyIcon">
                    📋
                </div>

                <div class="portalEmptyTitle">
                    No Booking Selected
                </div>

                <div class="portalEmptySub">
                    Select a booking from the left panel.
                </div>

            </div>

        `;


        return;

    }


    /* =====================================================
       STORE CURRENT BOOKING
       ===================================================== */

    CustomerPortal.currentBooking =
        booking;


    /* =====================================================
       RENDER COMPLETE BOOKING
       ===================================================== */

    container.innerHTML = `

        ${renderBookingHeader(
        booking
    )}

        ${renderBookingInfo(
        booking
    )}

        ${renderPaymentSummary(
        booking
    )}

        ${renderWorkflowSection(
        booking
    )}

        ${renderDocumentsSection(
        booking
    )}

        ${renderModificationRequestCard(
        booking
    )}

        ${renderNotesSection(
        booking
    )}

        ${renderCustomerPaymentCenter(
        booking
    )}

    `;


    /* =====================================================
       MODIFICATION STATUS
       ===================================================== */

    loadCustomerModificationStatus(
        booking
    );


    /* =====================================================
       CUSTOMER DOCUMENTS
       ===================================================== */

    if (
        window.RanSanCustomerDocuments
    ) {

        window
            .RanSanCustomerDocuments
            .load(
                booking.bookingId
            );

    }


    /* =====================================================
       CUSTOMER PAYMENT STATUS

       IMPORTANT:
       renderCustomerPaymentCenter() has already created:

       #customerUPIPaymentTracking
       #customerPaymentBalanceBox
       #customerPaymentBalanceLabel
       #customerPaymentBalanceValue
       #customerPaymentActionArea

       Therefore status loading MUST happen after
       container.innerHTML has been rendered.
       ===================================================== */

    window.setTimeout(
        function () {

            console.log(
                "[CUSTOMER PAYMENT STATUS] Loading:",
                booking.bookingId
            );


            refreshCustomerUPIPaymentStatus(
                booking.bookingId
            );

        },
        50
    );

}

/*=========================================================
BOOKING HEADER
=========================================================*/

function renderBookingHeader(booking) {

    return `

    <div class="portalGlass bookingHeaderCard">

        <div class="bookingHeaderTop">

            <div class="bookingHeaderLeft">

                <div class="bookingHeaderIcon">

                    ${getServiceIcon(booking.service)}

                </div>

                <div>

                    <div class="bookingHeaderTitle">

                        ${booking.service}

                    </div>

                    <div class="bookingHeaderId">

                        Booking ID

                        <strong>

                            ${booking.bookingId}

                        </strong>

                    </div>

                </div>

            </div>

            <div>

                ${getStatusBadge(booking.status)}

            </div>

        </div>

    </div>

    `;

}

/*=========================================================
BOOKING INFORMATION
=========================================================*/

function renderBookingInfo(booking) {

    return `

<div class="portalGlass portalBookingInfoCard">

    <div class="portalBookingTitle">

        Booking Information

    </div>

    <div class="portalBookingGrid">

        ${bookingInfoRow("Customer", booking.customerName)}

        ${bookingInfoRow("Phone", booking.phone)}

        ${bookingInfoRow("Travel Date", formatPortalDate(booking.travelDate))}

        ${bookingInfoRow("Route", booking.route)}

        ${bookingInfoRow("Created", formatPortalDate(booking.createdDate))}

        ${bookingInfoRow("Assigned To", booking.assignedTo || "-")}

        ${bookingInfoRow("Priority", booking.priority)}

        ${bookingInfoRow("Source", booking.source)}

    </div>

</div>

`;

}

function bookingInfoRow(label, value) {

    return `

<div class="portalBookingRow">

    <div class="portalBookingLabel">

        ${label}

    </div>

    <div class="portalBookingSeparator">

        :

    </div>

    <div class="portalBookingValue">

        ${value || "-"}

    </div>

</div>

`;

}

function formatPortalDate(date) {

    if (!date) return "-";

    const d = new Date(date);

    if (isNaN(d.getTime())) {

        return date;

    }

    return d.toLocaleDateString(

        "en-IN",

        {

            day: "2-digit",

            month: "short",

            year: "numeric"

        }

    );

}



/*=========================================================
PAYMENT SUMMARY
=========================================================*/

function renderPaymentSummary(booking) {

    return `

<div class="portalGlass portalPaymentCard">

    <div class="portalSectionTitle">

        Payment Summary

    </div>

    <div class="portalPaymentGrid">

        <div class="portalPaymentBox">

            <div class="portalPaymentLabel">

                Total Amount

            </div>

            <div class="portalPaymentValue">

                ₹${booking.totalAmount}

            </div>

        </div>

        <div class="portalPaymentBox">

            <div class="portalPaymentLabel">

                Paid Amount

            </div>

            <div class="portalPaymentValue portalPaymentGreen">

                ₹${booking.paidAmount}

            </div>

        </div>

        <div class="portalPaymentBox">

            <div class="portalPaymentLabel">

                Balance

            </div>

            <div class="portalPaymentValue portalPaymentOrange">

                ₹${booking.balanceAmount}

            </div>

        </div>

        <div class="portalPaymentBox">

            <div class="portalPaymentLabel">

                Payment Status

            </div>

            <div class="portalPaymentStatus">

                ${getStatusBadge(booking.paymentStatus)}

            </div>

        </div>

    </div>

</div>

`;

}

/*=========================================================
WORKFLOW
=========================================================*/

function renderWorkflowSection(booking) {

    return `

    <div class="portalGlass workflowCard">

        <h3>

            Booking Progress

        </h3>

        ${renderWorkflowSummary(

        booking.progress || {}

    )}

    </div>

    `;

}

/*=========================================================
DOCUMENTS V1
=========================================================*/

function renderDocumentsSection(
    booking
) {

    const bookingId =
        String(
            booking?.bookingId ||
            ""
        );


    const bookingDomId =
        bookingId.replace(
            /[^a-zA-Z0-9_-]/g,
            "_"
        );


    const safeBooking =
        bookingId
            .replace(
                /\\/g,
                "\\\\"
            )
            .replace(
                /'/g,
                "\\'"
            );


    return `
        <div
            class="
                portalGlass
                portalDocumentsCard
                portalDocumentsV1
            "
        >

            <div class="portalDocumentsHeaderV1">

                <div>

                    <div class="portalSectionTitle">
                        Documents
                    </div>

                    <small>
                        Secure travel documents for this booking
                    </small>

                </div>


                <button
                    type="button"
                    class="portalDocumentsRefreshV1"
                    onclick="
                        window.RanSanCustomerDocuments
                            ?.load('${safeBooking}')
                    "
                >
                    ↻ Refresh
                </button>

            </div>


            <div
                id="portalDocumentsList_${bookingDomId}"
                class="portalDocumentsListV1"
            >

                <div class="portalDocumentsLoadingV1">
                    Loading documents...
                </div>

            </div>

            <!-- =========================================
     CUSTOMER DOCUMENT UPLOAD
     ========================================= -->

<div class="customerDocumentSubmitArea">

    <div class="customerDocumentSubmitHeader">

        <div>

            <strong>
                Submit Your Documents
            </strong>

            <small>
                Aadhaar, PAN, Passport, Visa or other requested travel documents
            </small>

        </div>


        <button
            type="button"
            class="customerDocumentSubmitOpen"
            onclick="
                window.RanSanCustomerDocuments
                    ?.openUpload('${safeBooking}')
            "
        >
            ↑ Upload Document
        </button>

    </div>


    <div
        id="customerDocumentUpload_${bookingDomId}"
        class="customerDocumentUploadPanel"
        hidden
    >

        <div class="customerDocumentUploadNotice">

            <span>
                🔒
            </span>

            <div>

                <strong>
                    Secure Document Upload
                </strong>

                <small>
                    Your document is sent directly to RanSan's private document storage and is not made public.
                </small>

            </div>

        </div>


        <label class="customerDocumentUploadField">

            <span>
                Document Type
            </span>

            <select
                id="customerDocumentType_${bookingDomId}"
            >

                <option value="">
                    Select document
                </option>

                <option value="Aadhaar Card">
                    Aadhaar Card
                </option>

                <option value="PAN Card">
                    PAN Card
                </option>

                <option value="Passport">
                    Passport
                </option>

                <option value="Passport Photo">
                    Passport Photograph
                </option>

                <option value="Customer Visa">
                    Visa
                </option>

                <option value="Address Proof">
                    Address Proof
                </option>

                <option value="Other Customer Document">
                    Other Document
                </option>

            </select>

        </label>


        <label class="customerDocumentUploadField">

            <span>
                Choose File
            </span>

            <input
                id="customerDocumentFile_${bookingDomId}"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
            >

            <small>
                PDF, JPG, PNG or WEBP • Maximum 5 MB
            </small>

        </label>


        <label class="customerDocumentConsent">

            <input
                id="customerDocumentConsent_${bookingDomId}"
                type="checkbox"
            >

            <span>
                I confirm that I am authorized to submit this document to RanSan Travels for processing my booking/travel service.
            </span>

        </label>


        <div
            id="customerDocumentUploadStatus_${bookingDomId}"
            class="customerDocumentUploadStatus"
        ></div>


        <div class="customerDocumentUploadActions">

            <button
                type="button"
                class="customerDocumentUploadCancel"
                onclick="
                    window.RanSanCustomerDocuments
                        ?.closeUpload('${safeBooking}')
                "
            >
                Cancel
            </button>


            <button
                type="button"
                id="customerDocumentUploadBtn_${bookingDomId}"
                class="customerDocumentUploadConfirm"
                onclick="
                    window.RanSanCustomerDocuments
                        ?.upload('${safeBooking}')
                "
            >
                🔒 Upload Securely
            </button>

        </div>

    </div>

</div>

        </div>
    `;



}

/*=========================================================
CUSTOMER NOTES
Separate timeline entries
=========================================================*/

function renderNotesSection(
    booking
) {

    const notes =
        String(
            booking?.notes ||
            ""
        ).trim();


    /* -----------------------------------------------------
       NO NOTES
       ----------------------------------------------------- */

    if (!notes) {

        return `

            <div class="portalGlass notesCard">

                <h3>
                    Notes
                </h3>

                <div class="notesEmptyState">

                    <span>
                        📝
                    </span>

                    <div>

                        <strong>
                            No updates yet
                        </strong>

                        <small>
                            Travel updates from RanSan will appear here.
                        </small>

                    </div>

                </div>

            </div>

        `;

    }


    /* -----------------------------------------------------
       SPLIT EXISTING RANSAN NOTE HISTORY

       Admin CRM already stores note entries using:

       -------------------------

       Preserve that same format.
       ----------------------------------------------------- */

    const entries =
        notes
            .split(
                "-------------------------"
            )
            .map(
                function (
                    item
                ) {

                    return String(
                        item ||
                        ""
                    ).trim();

                }
            )
            .filter(
                Boolean
            );


    /*
     * Latest note first.
     */

    const orderedEntries =
        entries
            .slice()
            .reverse();


    return `

        <div class="portalGlass notesCard">

            <div class="portalNotesHeader">

                <div>

                    <h3>
                        Notes
                    </h3>

                    <small>
                        Updates from your RanSan travel team
                    </small>

                </div>


                <span class="portalNotesCount">

                    ${orderedEntries.length}

                    ${orderedEntries.length === 1
            ? "update"
            : "updates"
        }

                </span>

            </div>


            <div class="notesBody portalNotesTimeline">

                ${orderedEntries
            .map(
                function (
                    note,
                    index
                ) {

                    return renderCustomerNoteEntry(
                        note,
                        index
                    );

                }
            )
            .join("")
        }

            </div>

        </div>

    `;

}



/*=========================================================
RENDER ONE CUSTOMER NOTE
=========================================================*/

function renderCustomerNoteEntry(
    note,
    index
) {

    const lines =
        String(
            note ||
            ""
        )
            .split(
                /\r?\n/
            )
            .map(
                function (
                    line
                ) {

                    return line.trim();

                }
            )
            .filter(
                Boolean
            );


    if (!lines.length) {

        return "";

    }


    /*
     * Your CRM note format normally starts with:
     *
     * date/time + activity
     *
     * or an icon/activity heading.
     */

    const firstLine =
        lines[0] ||
        "Update";


    const remainingLines =
        lines.slice(
            1
        );


    const type =
        getCustomerNoteType(
            note
        );


    return `

        <article
            class="
                portalNoteEntry
                portalNoteEntry${type.className}
            "
        >

            <div class="portalNoteRail">

                <span class="portalNoteIcon">

                    ${type.icon}

                </span>

                ${index <
            Number.MAX_SAFE_INTEGER
            ? `
                            <span class="portalNoteLine"></span>
                        `
            : ""
        }

            </div>


            <div class="portalNoteContent">

                <div class="portalNoteTitle">

                    ${escapeCustomerNoteHtml(
            firstLine
        )}

                </div>


                ${remainingLines.length
            ? `

                            <div class="portalNoteDetails">

                                ${remainingLines
                .map(
                    function (
                        line
                    ) {

                        return `

                                                <div class="portalNoteDetailLine">

                                                    ${escapeCustomerNoteHtml(
                            line
                        )}

                                                </div>

                                            `;

                    }
                )
                .join("")
            }

                            </div>

                        `
            : ""
        }

            </div>

        </article>

    `;

}



/*=========================================================
NOTE TYPE
=========================================================*/

function getCustomerNoteType(
    note
) {

    const value =
        String(
            note ||
            ""
        ).toLowerCase();


    if (
        value.includes(
            "whatsapp"
        )
    ) {

        return {

            icon:
                "💬",

            className:
                "WhatsApp"

        };

    }


    if (
        value.includes(
            "phone"
        ) ||
        value.includes(
            "call"
        )
    ) {

        return {

            icon:
                "📞",

            className:
                "Call"

        };

    }


    if (
        value.includes(
            "follow up"
        ) ||
        value.includes(
            "follow-up"
        )
    ) {

        return {

            icon:
                "📅",

            className:
                "FollowUp"

        };

    }


    if (
        value.includes(
            "payment"
        )
    ) {

        return {

            icon:
                "💳",

            className:
                "Payment"

        };

    }


    if (
        value.includes(
            "booking"
        ) ||
        value.includes(
            "confirmed"
        )
    ) {

        return {

            icon:
                "✈",

            className:
                "Booking"

        };

    }


    return {

        icon:
            "📝",

        className:
            "General"

    };

}



/*=========================================================
SAFE NOTE HTML
=========================================================*/

function escapeCustomerNoteHtml(
    value
) {

    return String(
        value ??
        ""
    )
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}

/*=========================================================
ACTION PANEL
=========================================================*/

function renderBookingActionPanel(booking) {

    return `

    <div class="portalGlass bookingActionCard">

        ${renderBookingActions(booking)}

    </div>

    `;

}

/* =========================================================
   CUSTOMER PAYMENT STATUS CACHE
   ========================================================= */

const customerPaymentStatusCache = {};

/*=========================================================
CUSTOMER PAYMENT CENTER
=========================================================*/

/* =========================================================
   CUSTOMER PAYMENT CENTER
   ---------------------------------------------------------
   FINAL PAYMENT STATE MODEL

   Accounting state:
       booking.balanceAmount

   Transaction state:
       customerPaymentStatusCache[bookingId]

   Priority:
       1. Pending payment
       2. Rejected payment
       3. Posted / verified payment
       4. Fully paid booking
       5. Outstanding / Pay Now
   ========================================================= */

function renderCustomerPaymentCenter(
    booking
) {

    /* =====================================================
       VALIDATE BOOKING
       ===================================================== */

    if (!booking) {

        console.warn(
            "[PAYMENT CENTER] Booking unavailable."
        );

        return "";

    }


    const bookingId =
        String(
            booking.bookingId ||
            ""
        ).trim();


    if (!bookingId) {

        console.warn(
            "[PAYMENT CENTER] Booking ID unavailable."
        );

        return "";

    }


    /* =====================================================
       1. BOOKING ACCOUNTING STATE
       ===================================================== */

    const rawBalance =
        booking.balanceAmount;


    const balanceText =
        rawBalance === null ||
        rawBalance === undefined
            ? ""
            : String(
                rawBalance
            ).trim();


    const parsedBalance =
        balanceText === ""
            ? NaN
            : Number(
                balanceText.replace(
                    /[^\d.-]/g,
                    ""
                )
            );


    const hasValidBalance =
        Number.isFinite(
            parsedBalance
        );


    const balance =
        hasValidBalance
            ? Math.max(
                0,
                parsedBalance
            )
            : null;


    const fullyPaid =
        hasValidBalance &&
        balance <= 0;


    /* =====================================================
       2. PAYMENT TRANSACTION STATE
       ===================================================== */

    const cachedPayment =
        customerPaymentStatusCache[
            bookingId
        ];


    const payment =
        cachedPayment &&
        typeof cachedPayment ===
        "object"
            ? cachedPayment
            : null;


    const paymentStatus =
        String(
            payment?.status ||
            ""
        )
            .trim()
            .toUpperCase()
            .replace(
                /[^A-Z_]/g,
                ""
            );


    /* =====================================================
       DIAGNOSTIC
       ===================================================== */

    console.log(
        "[PAYMENT CENTER] RENDER STATE",
        {

            bookingId:
                bookingId,

            rawBalance:
                rawBalance,

            balance:
                balance,

            fullyPaid:
                fullyPaid,

            cachedPayment:
                cachedPayment ||
                null,

            paymentStatus:
                paymentStatus

        }
    );


    /* =====================================================
       3. TRANSACTION INFORMATION
       ===================================================== */

    const paymentAmount =
        Number(
            payment?.amount ||
            0
        ) || 0;


    const paymentMethodRaw =
        String(
            payment?.method ||
            ""
        )
            .trim()
            .toUpperCase();


    let paymentMethod =
        paymentMethodRaw;


    if (
        paymentMethodRaw ===
        "GPAY"
    ) {

        paymentMethod =
            "Google Pay";

    }

    else if (
        paymentMethodRaw ===
        "PHONEPE"
    ) {

        paymentMethod =
            "PhonePe";

    }

    else if (
        paymentMethodRaw ===
        "RAZORPAY"
    ) {

        paymentMethod =
            "Razorpay";

    }


    const paymentReference =
        String(
            payment?.utr ||
            payment?.reference ||
            payment?.razorpayPaymentId ||
            ""
        ).trim();


    /* =====================================================
       4. TRANSACTION FLAGS
       ===================================================== */

    const paymentProcessing =
        paymentStatus ===
        "PENDING_VERIFICATION";


    const paymentRejected =
        paymentStatus ===
        "REJECTED";


    const paymentPosted =
        paymentStatus ===
        "POSTED" ||
        paymentStatus ===
        "VERIFIED";


    /* =====================================================
       5. DEFAULT PAYMENT CENTER
       ===================================================== */

    let stateClass =
        "";


    let statusLabel =
        "Amount Due";


    let statusValue =
        hasValidBalance
            ? formatCustomerPaymentAmount(
                balance
            )
            : "Checking...";


    let description =
        "Pay your outstanding booking amount securely.";


    let actionHTML =
        "";


    /* =====================================================
       STATE A
       PAYMENT PROCESSING
       ===================================================== */

    if (
        paymentProcessing
    ) {

        console.log(
            "[PAYMENT CENTER] STATE = PAYMENT_PROCESSING",
            bookingId
        );


        stateClass =
            "pending";


        statusLabel =
            "Payment Status";


        statusValue =
            "Payment Processing";


        description =
            "Your payment has been submitted and is awaiting verification.";


        actionHTML = `

            <div
                class="
                    customerPaymentStateCard
                    customerPaymentStateCardPending
                "
            >

                <div
                    class="customerPaymentStateIcon"
                    aria-hidden="true"
                >
                    ⏳
                </div>


                <div
                    class="customerPaymentStateContent"
                >

                    <div
                        class="customerPaymentStateHeading"
                    >

                        <div>

                            <span
                                class="customerPaymentStateEyebrow"
                            >
                                PAYMENT SUBMITTED
                            </span>

                            <strong>
                                Verification in Progress
                            </strong>

                        </div>

                    </div>


                    <p
                        class="customerPaymentStateMessage"
                    >
                        We received your payment reference.
                        RanSan Travels is verifying the payment.
                        Please do not make another payment while
                        verification is in progress.
                    </p>


                    <div
                        class="customerPaymentStateMeta"
                    >

                        ${
                            paymentMethod
                                ? `

                                    <span>
                                        ${escapeCustomerPaymentHTML(
                                            paymentMethod
                                        )}
                                    </span>

                                `
                                : ""
                        }


                        ${
                            paymentAmount > 0
                                ? `

                                    <span>
                                        ${formatCustomerPaymentAmount(
                                            paymentAmount
                                        )}
                                    </span>

                                `
                                : ""
                        }


                        ${
                            paymentReference
                                ? `

                                    <span>
                                        Ref:
                                        ${escapeCustomerPaymentHTML(
                                            paymentReference
                                        )}
                                    </span>

                                `
                                : ""
                        }

                    </div>

                </div>

            </div>

        `;

    }


    /* =====================================================
       STATE B
       PAYMENT REJECTED
       ===================================================== */

    else if (
        paymentRejected
    ) {

        console.log(
            "[PAYMENT CENTER] STATE = REJECTED",
            bookingId
        );


        stateClass =
            "rejected";


        statusLabel =
            "Payment Status";


        statusValue =
            "Payment Rejected";


        description =
            hasValidBalance
                ? "Payment verification was unsuccessful. Your " +
                  formatCustomerPaymentAmount(
                      balance
                  ) +
                  " balance remains outstanding."
                : "Payment verification was unsuccessful. Please review the payment details and try again.";


        actionHTML = `

            <div
                class="
                    customerPaymentStateCard
                    customerPaymentStateCardRejected
                "
            >

                <div
                    class="customerPaymentStateIcon"
                    aria-hidden="true"
                >
                    ✕
                </div>


                <div
                    class="customerPaymentStateContent"
                >

                    <div
                        class="customerPaymentStateHeading"
                    >

                        <div>

                            <span
                                class="customerPaymentStateEyebrow"
                            >
                                VERIFICATION UNSUCCESSFUL
                            </span>

                            <strong>
                                Payment Rejected
                            </strong>

                        </div>


                        ${
                            hasValidBalance
                                ? `

                                    <div
                                        class="customerPaymentStateAmount"
                                    >

                                        <small>
                                            Outstanding
                                        </small>

                                        <strong>
                                            ${formatCustomerPaymentAmount(
                                                balance
                                            )}
                                        </strong>

                                    </div>

                                `
                                : ""
                        }

                    </div>


                    <p
                        class="customerPaymentStateMessage"
                    >
                        The submitted payment reference
                        could not be verified. No payment
                        has been recorded against this booking.
                    </p>


                    <div
                        class="customerPaymentStateMeta"
                    >

                        ${
                            paymentMethod
                                ? `

                                    <span>
                                        ${escapeCustomerPaymentHTML(
                                            paymentMethod
                                        )}
                                    </span>

                                `
                                : ""
                        }


                        ${
                            paymentAmount > 0
                                ? `

                                    <span>
                                        ${formatCustomerPaymentAmount(
                                            paymentAmount
                                        )}
                                    </span>

                                `
                                : ""
                        }


                        ${
                            paymentReference
                                ? `

                                    <span>
                                        Ref:
                                        ${escapeCustomerPaymentHTML(
                                            paymentReference
                                        )}
                                    </span>

                                `
                                : ""
                        }

                    </div>


                    <div
                        class="customerPaymentStateFooter"
                    >

                        <div
                            class="customerPaymentStateHint"
                        >
                            You can submit a new payment
                            for the outstanding balance.
                        </div>


                        <button
                            type="button"
                            id="customerPaymentOpenButton"
                            class="
                                customerPaymentStateButton
                                customerPaymentStateButtonRetry
                            "
                            onclick="
                                openCustomerPaymentModal(
                                    '${escapeCustomerPaymentAttribute(
                                        bookingId
                                    )}'
                                )
                            "
                        >

                            <span>
                                ↻
                            </span>

                            <strong>
                                Pay Again
                            </strong>

                        </button>

                    </div>

                </div>

            </div>

        `;

    }


    /* =====================================================
       STATE C
       PAYMENT POSTED / VERIFIED
       ===================================================== */

    else if (
        paymentPosted
    ) {

        console.log(
            "[PAYMENT CENTER] STATE = POSTED",
            bookingId
        );


        stateClass =
            "paid";


        statusLabel =
            "Payment Status";


        /* -------------------------------------------------
           FULL PAYMENT
           ------------------------------------------------- */

        if (
            fullyPaid
        ) {

            statusValue =
                "Paid in Full";


            description =
                "Your payment has been received, verified and recorded successfully.";


            actionHTML = `

                <div
                    class="
                        customerPaymentStateCard
                        customerPaymentStateCardPaid
                    "
                >

                    <div
                        class="customerPaymentStateIcon"
                        aria-hidden="true"
                    >
                        ✓
                    </div>


                    <div
                        class="customerPaymentStateContent"
                    >

                        <div
                            class="customerPaymentStateHeading"
                        >

                            <div>

                                <span
                                    class="customerPaymentStateEyebrow"
                                >
                                    PAYMENT RECEIVED
                                </span>

                                <strong>
                                    Paid in Full
                                </strong>

                            </div>

                        </div>


                        <p
                            class="customerPaymentStateMessage"
                        >
                            Your payment has been verified
                            and recorded successfully.
                            There is no outstanding balance
                            for this booking.
                        </p>


                        <div
                            class="customerPaymentStateMeta"
                        >

                            ${
                                paymentMethod
                                    ? `

                                        <span>
                                            ${escapeCustomerPaymentHTML(
                                                paymentMethod
                                            )}
                                        </span>

                                    `
                                    : ""
                            }


                            ${
                                paymentAmount > 0
                                    ? `

                                        <span>
                                            ${formatCustomerPaymentAmount(
                                                paymentAmount
                                            )}
                                        </span>

                                    `
                                    : ""
                            }


                            ${
                                paymentReference
                                    ? `

                                        <span>
                                            Ref:
                                            ${escapeCustomerPaymentHTML(
                                                paymentReference
                                            )}
                                        </span>

                                    `
                                    : ""
                            }

                        </div>

                    </div>

                </div>

            `;

        }


        /* -------------------------------------------------
           PARTIAL PAYMENT
           ------------------------------------------------- */

        else {

            statusValue =
                "Payment Received";


            description =
                hasValidBalance
                    ? "Your payment was recorded successfully. " +
                      formatCustomerPaymentAmount(
                          balance
                      ) +
                      " remains outstanding."
                    : "Your payment was verified and recorded successfully.";


            actionHTML = `

                <div
                    class="
                        customerPaymentStateCard
                        customerPaymentStateCardPaid
                    "
                >

                    <div
                        class="customerPaymentStateIcon"
                        aria-hidden="true"
                    >
                        ✓
                    </div>


                    <div
                        class="customerPaymentStateContent"
                    >

                        <div
                            class="customerPaymentStateHeading"
                        >

                            <div>

                                <span
                                    class="customerPaymentStateEyebrow"
                                >
                                    PAYMENT RECEIVED
                                </span>

                                <strong>
                                    Payment Recorded
                                </strong>

                            </div>


                            ${
                                hasValidBalance
                                    ? `

                                        <div
                                            class="customerPaymentStateAmount"
                                        >

                                            <small>
                                                Remaining
                                            </small>

                                            <strong>
                                                ${formatCustomerPaymentAmount(
                                                    balance
                                                )}
                                            </strong>

                                        </div>

                                    `
                                    : ""
                            }

                        </div>


                        <p
                            class="customerPaymentStateMessage"
                        >
                            Your payment has been verified
                            and successfully recorded against
                            this booking.
                        </p>


                        <div
                            class="customerPaymentStateMeta"
                        >

                            ${
                                paymentMethod
                                    ? `

                                        <span>
                                            ${escapeCustomerPaymentHTML(
                                                paymentMethod
                                            )}
                                        </span>

                                    `
                                    : ""
                            }


                            ${
                                paymentAmount > 0
                                    ? `

                                        <span>
                                            ${formatCustomerPaymentAmount(
                                                paymentAmount
                                            )}
                                        </span>

                                    `
                                    : ""
                            }


                            ${
                                paymentReference
                                    ? `

                                        <span>
                                            Ref:
                                            ${escapeCustomerPaymentHTML(
                                                paymentReference
                                            )}
                                        </span>

                                    `
                                    : ""
                            }

                        </div>


                        ${
                            hasValidBalance &&
                            balance > 0
                                ? `

                                    <div
                                        class="customerPaymentStateFooter"
                                    >

                                        <div
                                            class="customerPaymentStateHint"
                                        >
                                            Complete the remaining
                                            booking payment securely.
                                        </div>


                                        <button
                                            type="button"
                                            id="customerPaymentOpenButton"
                                            class="customerPaymentStateButton"
                                            onclick="
                                                openCustomerPaymentModal(
                                                    '${escapeCustomerPaymentAttribute(
                                                        bookingId
                                                    )}'
                                                )
                                            "
                                        >

                                            <span>
                                                💳
                                            </span>

                                            <strong>
                                                Pay Balance
                                            </strong>

                                        </button>

                                    </div>

                                `
                                : ""
                        }

                    </div>

                </div>

            `;

        }

    }


    /* =====================================================
       STATE D
       BOOKING ALREADY FULLY PAID
       ===================================================== */

    else if (
        fullyPaid
    ) {

        console.log(
            "[PAYMENT CENTER] STATE = PAID_IN_FULL",
            bookingId
        );


        stateClass =
            "paid";


        statusLabel =
            "Payment Status";


        statusValue =
            "Paid in Full";


        description =
            "Your booking payment has been completed.";


        actionHTML = `

            <div
                class="
                    customerPaymentStateCard
                    customerPaymentStateCardPaid
                "
            >

                <div
                    class="customerPaymentStateIcon"
                    aria-hidden="true"
                >
                    ✓
                </div>


                <div
                    class="customerPaymentStateContent"
                >

                    <div
                        class="customerPaymentStateHeading"
                    >

                        <div>

                            <span
                                class="customerPaymentStateEyebrow"
                            >
                                PAYMENT COMPLETE
                            </span>

                            <strong>
                                Paid in Full
                            </strong>

                        </div>

                    </div>


                    <p
                        class="customerPaymentStateMessage"
                    >
                        There is no outstanding balance
                        for this booking.
                    </p>

                </div>

            </div>

        `;

    }


    /* =====================================================
       STATE E
       BALANCE UNAVAILABLE
       ===================================================== */

    else if (
        !hasValidBalance
    ) {

        console.log(
            "[PAYMENT CENTER] STATE = BALANCE_UNAVAILABLE",
            bookingId
        );


        statusLabel =
            "Payment Status";


        statusValue =
            "Checking...";


        description =
            "We are loading your latest payment information.";


        actionHTML = `

            <div
                class="
                    customerPaymentStateCard
                    customerPaymentStateCardPending
                "
            >

                <div
                    class="customerPaymentStateIcon"
                    aria-hidden="true"
                >
                    ⏳
                </div>


                <div
                    class="customerPaymentStateContent"
                >

                    <div
                        class="customerPaymentStateHeading"
                    >

                        <div>

                            <strong>
                                Payment information is loading
                            </strong>

                        </div>

                    </div>


                    <p
                        class="customerPaymentStateMessage"
                    >
                        Please wait while we load your
                        latest booking payment information.
                    </p>

                </div>

            </div>

        `;

    }


    /* =====================================================
       STATE F
       OUTSTANDING / PAY NOW
       ===================================================== */

    else {

        console.log(
            "[PAYMENT CENTER] STATE = PAY_NOW",
            {

                bookingId:
                    bookingId,

                paymentStatus:
                    paymentStatus

            }
        );


        statusLabel =
            "Amount Due";


        statusValue =
            formatCustomerPaymentAmount(
                balance
            );


        description =
            "Pay your outstanding booking amount securely.";


        actionHTML = `

            <button
                type="button"
                id="customerPaymentOpenButton"
                class="customerPaymentOpenBtn"
                onclick="
                    openCustomerPaymentModal(
                        '${escapeCustomerPaymentAttribute(
                            bookingId
                        )}'
                    )
                "
            >

                <span>
                    💳
                </span>

                <div>

                    <strong>
                        Pay Now
                    </strong>

                    <small>
                        Google Pay, PhonePe or Razorpay
                    </small>

                </div>

            </button>

        `;

    }


    /* =====================================================
       FINAL PAYMENT CENTER

       IMPORTANT:
       No separate trackingHTML.
       No duplicate transactionMetaHTML.

       Everything is now inside the single state card.
       ===================================================== */

    return `

        <div
            class="
                portalGlass
                customerPaymentCenter
                ${
                    stateClass
                        ? "customerPaymentCenterState-" +
                          stateClass
                        : ""
                }
            "
            data-booking-id="${escapeCustomerPaymentAttribute(
                bookingId
            )}"
            data-payment-status="${escapeCustomerPaymentAttribute(
                paymentStatus ||
                "NONE"
            )}"
        >

            <div
                class="customerPaymentCenterHeader"
            >

                <div
                    class="customerPaymentCenterIntro"
                >

                    <div
                        class="customerPaymentEyebrow"
                    >
                        PAYMENT CENTER
                    </div>


                    <h3>
                        Booking Payment
                    </h3>


                    <p>
                        ${description}
                    </p>

                </div>


                <div
                    class="
                        customerPaymentBalance
                        ${stateClass}
                    "
                >

                    <span>
                        ${statusLabel}
                    </span>

                    <strong>
                        ${statusValue}
                    </strong>

                </div>

            </div>


            <div
                class="customerPaymentActionArea"
            >

                ${actionHTML}

            </div>

        </div>

    `;

}

/* =========================================================
   CUSTOMER UPI VERIFICATION STATUS
   ========================================================= */

/* =========================================================
   LOAD CUSTOMER PAYMENT TRANSACTION STATUS
   ---------------------------------------------------------
   Reads Customer_Payments only.

   This does NOT determine accounting balance.
   Booking balance remains authoritative for accounting.
   ========================================================= */

/* =========================================================
   LOAD CUSTOMER PAYMENT STATUS
   ========================================================= */

async function loadCustomerUPIPaymentStatus(
    bookingId
) {

    bookingId =
        String(
            bookingId ||
            ""
        ).trim();


    if (!bookingId) {

        return null;

    }


    const phone =
        getCustomerPaymentPhone();


    if (!phone) {

        console.error(
            "[PAYMENT STATUS] Customer phone unavailable."
        );

        return null;

    }


    const environment =
        customerPaymentEnvironment();


    console.log(
        "[PAYMENT STATUS] REQUEST",
        {
            bookingId:
                bookingId,

            phone:
                phone,

            environment:
                environment
        }
    );


    try {

        const result =
            await callPortalAPI(
                "getCustomerOnlinePaymentStatus",
                {

                    env:
                        environment,

                    bookingId:
                        bookingId,

                    phone:
                        phone

                }
            );


        console.log(
            "[PAYMENT STATUS] RESPONSE",
            result
        );


        if (
            !result ||
            result.success !== true
        ) {

            console.error(
                "[PAYMENT STATUS] Backend error:",
                result
            );

            return null;

        }


        if (
            result.found !== true ||
            !result.payment
        ) {

            console.log(
                "[PAYMENT STATUS] No payment record found."
            );

            return null;

        }


        const payment =
            result.payment;


        payment.status =
            String(
                payment.status ||
                ""
            )
                .trim()
                .toUpperCase();


        console.log(
            "[PAYMENT STATUS] FOUND",
            {
                bookingId:
                    bookingId,

                status:
                    payment.status,

                method:
                    payment.method,

                amount:
                    payment.amount,

                reference:
                    payment.reference
            }
        );


        return payment;

    }

    catch (
        error
    ) {

        console.error(
            "[PAYMENT STATUS] REQUEST FAILED",
            error
        );


        return null;

    }

}



/* =========================================================
   RENDER CUSTOMER UPI STATUS CARD
   ========================================================= */

function renderCustomerUPIPaymentStatusCard(
    payment
) {

    if (!payment) {

        return "";

    }


    const status =
        String(
            payment.status ||
            ""
        )
            .trim()
            .toUpperCase();


    const amount =
        Number(
            payment.amount ||
            0
        );


    const methodRaw =
        String(
            payment.method ||
            "UPI"
        )
            .trim()
            .toUpperCase();


    let method =
        methodRaw;


    if (
        methodRaw === "GPAY"
    ) {

        method =
            "Google Pay";

    }

    else if (
        methodRaw === "PHONEPE"
    ) {

        method =
            "PhonePe";

    }

    else if (
        methodRaw === "RAZORPAY"
    ) {

        method =
            "Razorpay";

    }


    const utr =
        String(
            payment.utr ||
            payment.reference ||
            ""
        ).trim();


    let icon =
        "⏳";


    let title =
        "Payment Verification Pending";


    let message =
        "We received your payment reference. RanSan Travels is verifying the payment before it is recorded against your booking.";


    let className =
        "pending";


    /* =====================================================
       VERIFIED / POSTED
       ===================================================== */

    if (
        status === "POSTED" ||
        status === "VERIFIED"
    ) {

        icon =
            "✓";


        title =
            "Payment Verified";


        message =
            "Your payment has been verified and recorded successfully.";


        className =
            "verified";

    }


    /* =====================================================
       REJECTED
       ===================================================== */

    else if (
        status === "REJECTED"
    ) {

        icon =
            "✕";


        title =
            "Payment Rejected";


        message =
            "The submitted payment reference could not be verified. The booking balance remains outstanding and you can submit a new payment.";


        className =
            "rejected";

    }


    /* =====================================================
       PENDING VERIFICATION
       ===================================================== */

    else {

        icon =
            "⏳";


        title =
            "Payment Verification Pending";


        message =
            "We received your payment reference. RanSan Travels is verifying the payment before it is recorded against your booking.";


        className =
            "pending";

    }


    return `

        <div
            class="
                customerUPITrackingCard
                ${className}
            "
        >

            <div
                class="customerUPITrackingIcon"
            >
                ${icon}
            </div>


            <div
                class="customerUPITrackingContent"
            >

                <div
                    class="customerUPITrackingEyebrow"
                >
                    PAYMENT STATUS
                </div>


                <strong
                    class="customerUPITrackingTitle"
                >
                    ${title}
                </strong>


                <p>
                    ${message}
                </p>


                <div
                    class="customerUPITrackingMeta"
                >

                    <span>
                        ${escapeCustomerPaymentHTML(
        method
    )}
                    </span>


                    ${amount > 0
            ? `

                                <span>

                                    ${formatCustomerPaymentAmount(
                amount
            )}

                                </span>

                            `
            : ""
        }


                    ${utr
            ? `

                                <span>

                                    Ref:
                                    ${escapeCustomerPaymentHTML(
                utr
            )}

                                </span>

                            `
            : ""
        }

                </div>

            </div>

        </div>

    `;

}



/* =========================================================
   UPDATE CUSTOMER PAYMENT STATUS AREA
   ========================================================= */
/* =========================================================
   UPDATE CUSTOMER PAYMENT STATUS AREA
   ========================================================= */

/* =========================================================
   REFRESH CUSTOMER PAYMENT CENTER
   ========================================================= */

async function refreshCustomerUPIPaymentStatus(
    bookingId
) {

    bookingId =
        String(
            bookingId ||
            ""
        ).trim();


    if (!bookingId) {

        return;

    }


    const payment =
        await loadCustomerUPIPaymentStatus(
            bookingId
        );


    /* =====================================================
       STORE TRANSACTION STATE
       ===================================================== */

    customerPaymentStatusCache[
        bookingId
    ] =
        payment ||
        null;


    /* =====================================================
       CURRENT BOOKING ONLY
       ===================================================== */

    const currentBooking =
        CustomerPortal.currentBooking;


    if (
        !currentBooking ||
        String(
            currentBooking.bookingId ||
            ""
        ).trim() !==
        bookingId
    ) {

        return;

    }


    /* =====================================================
       FIND PAYMENT CENTER FOR THIS BOOKING
       ===================================================== */

    const existingCenter =
        document.querySelector(
            `.customerPaymentCenter[data-booking-id="${CSS.escape(
                bookingId
            )}"]`
        );


    if (!existingCenter) {

        return;

    }


    /* =====================================================
       RENDER CURRENT TRANSACTION STATE
       ===================================================== */

    const holder =
        document.createElement(
            "div"
        );


    holder.innerHTML =
        renderCustomerPaymentCenter(
            currentBooking
        ).trim();


    const newCenter =
        holder.firstElementChild;


    if (!newCenter) {

        return;

    }


    existingCenter.replaceWith(
        newCenter
    );


    console.log(
        "[CUSTOMER PAYMENT] Payment Center updated:",
        {
            bookingId:
                bookingId,

            transactionStatus:
                payment?.status ||
                "NONE",

            bookingBalance:
                currentBooking.balanceAmount
        }
    );

}

function formatCustomerPaymentAmount(
    amount
) {

    return new Intl.NumberFormat(
        "en-IN",
        {
            style:
                "currency",

            currency:
                "INR",

            maximumFractionDigits:
                2
        }
    ).format(
        Number(
            amount ||
            0
        )
    );

}


function escapeCustomerPaymentAttribute(
    value
) {

    return String(
        value ??
        ""
    )
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        );

}

/* =========================================================
   CUSTOMER PAYMENT - SAFE HTML TEXT
   ========================================================= */

function escapeCustomerPaymentHTML(
    value
) {

    return String(
        value === null ||
        value === undefined
            ? ""
            : value
    )
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );

}

/*=========================================================
CUSTOMER PAYMENT MODAL
=========================================================*/

let customerPaymentState =
{
    booking:
        null,

    processing:
        false
};

/* =========================================================
   CUSTOMER DIRECT UPI PAYMENT STATE

   IMPORTANT:
   This state is independent from customerPaymentState.

   The normal Payment Center is closed before the QR screen
   opens. closeCustomerPaymentModal() clears its booking.

   Therefore the UPI transaction must preserve its own
   booking information until the UTR has been submitted.
   ========================================================= */

let customerUPIPaymentState =
{
    booking:
        null,

    bookingId:
        "",

    amount:
        0,

    method:
        "",

    vpa:
        "",

    payeeName:
        "",

    processing:
        false
};


function ensureCustomerPaymentModal() {

    if (
        document.getElementById(
            "customerPaymentModal"
        )
    ) {

        return;

    }


    const modal =
        document.createElement(
            "div"
        );


    modal.id =
        "customerPaymentModal";


    modal.className =
        "customerPaymentModal";


    modal.innerHTML = `

        <div
            class="customerPaymentBackdrop"
            data-payment-close
        ></div>


        <section
            class="customerPaymentDialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="customerPaymentTitle"
        >

            <header class="customerPaymentDialogHeader">

                <div>

                    <div class="customerPaymentEyebrow">
                        SECURE PAYMENT
                    </div>

                    <h3 id="customerPaymentTitle">
                        Complete Payment
                    </h3>

                </div>


                <button
                    type="button"
                    id="customerPaymentClose"
                    class="customerPaymentClose"
                    aria-label="Close payment"
                >
                    ×
                </button>

            </header>


            <div class="customerPaymentDialogBody">

                <div class="customerPaymentBookingSummary">

                    <div>

                        <span>
                            Booking
                        </span>

                        <strong id="customerPaymentBookingId">
                            —
                        </strong>

                    </div>


                    <div>

                        <span>
                            Amount Due
                        </span>

                        <strong id="customerPaymentAmount">
                            ₹0
                        </strong>

                    </div>

                </div>


                <div class="customerPaymentMethodsTitle">

                    <strong>
                        Choose Payment Method
                    </strong>

                    <span>
                        Select your preferred payment option.
                    </span>

                </div>


                <div class="customerPaymentMethods">


                    <button
                        type="button"
                        class="
                            customerPaymentMethod
                            googlePay
                        "
                        onclick="
                            payCustomerUsingUPI(
                                'gpay'
                            )
                        "
                    >

                        <div class="customerPaymentMethodIcon">
                            G
                        </div>

                        <div>

                            <strong>
                                Google Pay
                            </strong>

                            <small>
                                Pay using UPI
                            </small>

                        </div>

                        <span>
                            →
                        </span>

                    </button>


                    <button
                        type="button"
                        class="
                            customerPaymentMethod
                            phonePe
                        "
                        onclick="
                            payCustomerUsingUPI(
                                'phonepe'
                            )
                        "
                    >

                        <div class="customerPaymentMethodIcon">
                            P
                        </div>

                        <div>

                            <strong>
                                PhonePe
                            </strong>

                            <small>
                                Pay using UPI
                            </small>

                        </div>

                        <span>
                            →
                        </span>

                    </button>


                    <button
                        type="button"
                        class="
                            customerPaymentMethod
                            razorpay
                        "
                        onclick="
                            payCustomerUsingRazorpay()
                        "
                    >

                        <div class="customerPaymentMethodIcon">
                            ₹
                        </div>

                        <div>

                            <strong>
                                Razorpay
                            </strong>

                            <small>
                                Card, UPI and supported payment methods
                            </small>

                        </div>

                        <span>
                            →
                        </span>

                    </button>

                </div>


                <div class="customerPaymentSecurity">

                    <span>
                        🔒
                    </span>

                    <div>

                        <strong>
                            Secure payment
                        </strong>

                        <small>
                            RanSan does not store your card or UPI credentials.
                        </small>

                    </div>

                </div>


                <div
                    id="customerPaymentStatus"
                    class="customerPaymentStatus"
                    hidden
                ></div>

            </div>

        </section>

    `;


    document.body.appendChild(
        modal
    );


    document
        .getElementById(
            "customerPaymentClose"
        )
        ?.addEventListener(
            "click",
            closeCustomerPaymentModal
        );


    modal
        .querySelector(
            "[data-payment-close]"
        )
        ?.addEventListener(
            "click",
            closeCustomerPaymentModal
        );

}

/*=========================================================
CUSTOMER PAYMENT PROCESSING
=========================================================*/


/* =========================================================
   CUSTOMER PAYMENT V2
   ========================================================= */


let customerPaymentConfig =
    null;



/* =========================================================
   GOOGLE PAY / PHONEPE
   ========================================================= */

/* =========================================================
   GOOGLE PAY / PHONEPE
   ========================================================= */

async function payCustomerUsingUPI(
    method
) {

    if (
        customerPaymentState.processing
    ) {

        return;

    }


    method =
        String(
            method ||
            ""
        )
            .trim()
            .toLowerCase();


    /* -----------------------------------------------------
       VALIDATE METHOD
       ----------------------------------------------------- */

    if (
        method !== "gpay" &&
        method !== "phonepe"
    ) {

        showCustomerPaymentStatus(
            "Invalid UPI payment method.",
            "error"
        );

        return;

    }


    /* -----------------------------------------------------
       CURRENT BOOKING
       ----------------------------------------------------- */

    const booking =
        customerPaymentState.booking;


    if (!booking) {

        showCustomerPaymentStatus(
            "Booking information is unavailable.",
            "error"
        );

        return;

    }


    customerPaymentState.processing =
        true;


    setCustomerPaymentButtonsDisabled(
        true
    );


    showCustomerPaymentStatus(
        "Preparing secure UPI payment...",
        "loading"
    );


    try {

        /* -------------------------------------------------
           LOAD CONFIG FROM SERVER
           ------------------------------------------------- */

        const config =
            await loadCustomerPaymentConfig(
                booking
            );


        console.log(
            "[CUSTOMER UPI] Payment config =",
            config
        );


        const methodConfig =
            method === "gpay"
                ? config.gpay
                : config.phonepe;


        console.log(
            "[CUSTOMER UPI] Method =",
            method
        );


        console.log(
            "[CUSTOMER UPI] Method config =",
            methodConfig
        );


        /* -------------------------------------------------
           METHOD ENABLED?
           ------------------------------------------------- */

        if (
            !methodConfig ||
            methodConfig.enabled !== true
        ) {

            throw new Error(

                method === "gpay"

                    ? "Google Pay is currently unavailable."

                    : "PhonePe is currently unavailable."

            );

        }


        /* -------------------------------------------------
           VPA AVAILABLE?
           ------------------------------------------------- */

        const vpa =
            String(
                methodConfig.vpa ||
                ""
            ).trim();


        if (!vpa) {

            throw new Error(
                "UPI ID is not configured."
            );

        }


        /* -------------------------------------------------
           AMOUNT
           ------------------------------------------------- */

        const amount =
            Number(
                config.amount ||
                0
            );


        if (
            !Number.isFinite(
                amount
            ) ||
            amount <= 0
        ) {

            throw new Error(
                "Invalid payment amount."
            );

        }


        /* -------------------------------------------------
           RESET PROCESSING STATE
           ------------------------------------------------- */

        customerPaymentState.processing =
            false;


        setCustomerPaymentButtonsDisabled(
            false
        );


        hideCustomerPaymentStatus();


        /* -------------------------------------------------
           CLOSE MAIN PAYMENT CENTER
           -------------------------------------------------

           The UPI workspace is a separate modal.

           Closing the first modal prevents:
           - stacking conflict
           - backdrop conflict
           - mobile scroll conflict
           - focus conflict
           ------------------------------------------------- */

        closeCustomerPaymentModal();


        /* -------------------------------------------------
           OPEN UPI WORKSPACE
           ------------------------------------------------- */

        window.setTimeout(
            function () {

                showCustomerUPIPaymentScreen(
                    {

                        method:
                            method,

                        booking:
                            booking,

                        amount:
                            amount,

                        payeeName:
                            config.payeeName ||
                            "RanSan Travels",

                        vpa:
                            vpa,

                        mobile:
                            String(
                                methodConfig.mobile ||
                                ""
                            ).trim()

                    }
                );

            },
            120
        );

    }

    catch (
    error
    ) {

        console.error(
            "[CUSTOMER UPI]",
            error
        );


        customerPaymentState.processing =
            false;


        setCustomerPaymentButtonsDisabled(
            false
        );


        showCustomerPaymentStatus(

            error &&
                error.message

                ? error.message

                : "Unable to prepare UPI payment.",

            "error"

        );

    }

}



/* =========================================================
   LOAD SERVER PAYMENT CONFIG
   ========================================================= */

async function loadCustomerPaymentConfig(
    booking
) {

    const phone =
        getCustomerPaymentPhone();


    if (!phone) {

        throw new Error(
            "Customer verification is unavailable."
        );

    }


    const result =
        await callPortalAPI(
            "getCustomerPaymentConfig",
            {

                env:
                    customerPaymentEnvironment(),

                bookingId:
                    booking.bookingId,

                phone:
                    phone

            }
        );


    if (
        !result ||
        result.success !== true
    ) {

        throw new Error(
            result?.error ||
            "Unable to load payment configuration."
        );

    }


    customerPaymentConfig =
        result;


    return result;

}



/* =========================================================
   UPI PAYMENT SCREEN
   ========================================================= */

/* =========================================================
   UPI PAYMENT SCREEN
   ========================================================= */

function showCustomerUPIPaymentScreen(
    data
) {

    data =
        data ||
        {};


    const booking =
        data.booking ||
        null;


    const bookingId =
        String(
            booking?.bookingId ||
            data.bookingId ||
            ""
        ).trim();


    const amount =
        Number(
            data.amount ||
            0
        );


    const method =
        String(
            data.method ||
            ""
        )
            .trim()
            .toLowerCase();


    const vpa =
        String(
            data.vpa ||
            ""
        ).trim();


    const payeeName =
        String(
            data.payeeName ||
            "RanSan Travels"
        ).trim();


    /* -----------------------------------------------------
       VALIDATE BEFORE OPENING SCREEN
       ----------------------------------------------------- */

    if (!bookingId) {

        console.error(
            "[CUSTOMER UPI] Booking ID missing."
        );

        return;

    }


    if (
        !Number.isFinite(amount) ||
        amount <= 0
    ) {

        console.error(
            "[CUSTOMER UPI] Invalid amount."
        );

        return;

    }


    if (!vpa) {

        console.error(
            "[CUSTOMER UPI] VPA missing."
        );

        return;

    }


    /* -----------------------------------------------------
       IMPORTANT
       PRESERVE UPI TRANSACTION STATE
       ----------------------------------------------------- */

    customerUPIPaymentState.booking =
        booking;


    customerUPIPaymentState.bookingId =
        bookingId;


    customerUPIPaymentState.amount =
        amount;


    customerUPIPaymentState.method =
        method;


    customerUPIPaymentState.vpa =
        vpa;


    customerUPIPaymentState.payeeName =
        payeeName;


    customerUPIPaymentState.processing =
        false;


    console.log(
        "[CUSTOMER UPI] State saved =",
        {
            bookingId:
                customerUPIPaymentState.bookingId,

            amount:
                customerUPIPaymentState.amount,

            method:
                customerUPIPaymentState.method,

            vpa:
                customerUPIPaymentState.vpa
        }
    );


    /* -----------------------------------------------------
       CREATE MODAL IF REQUIRED
       ----------------------------------------------------- */

    let modal =
        document.getElementById(
            "customerUPIPaymentModal"
        );


    if (!modal) {

        modal =
            document.createElement(
                "div"
            );


        modal.id =
            "customerUPIPaymentModal";


        modal.className =
            "customerUPIPaymentModal";


        modal.innerHTML =
            `

            <div
                class="customerUPIBackdrop"
                onclick="closeCustomerUPIPaymentScreen()"
            ></div>

            <div
                class="customerUPIDialog"
            >

                <div
                    class="customerUPIHeader"
                >

                    <div>

                        <div
                            class="customerPaymentEyebrow"
                        >
                            SECURE UPI PAYMENT
                        </div>

                        <h3
                            id="customerUPITitle"
                        >
                            Pay using UPI
                        </h3>

                    </div>


                    <button
                        type="button"
                        class="customerPaymentClose"
                        onclick="closeCustomerUPIPaymentScreen()"
                    >
                        ×
                    </button>

                </div>


                <div
                    class="customerUPIBody"
                >

                    <div
                        class="customerUPISummary"
                    >

                        <div>

                            <span>
                                Booking
                            </span>

                            <strong
                                id="customerUPIBooking"
                            ></strong>

                        </div>


                        <div>

                            <span>
                                Amount
                            </span>

                            <strong
                                id="customerUPIAmount"
                            ></strong>

                        </div>

                    </div>


                    <div
                        class="customerUPIQRCard"
                    >

                        <div
                            id="customerUPIQR"
                            class="customerUPIQR"
                        ></div>


                        <strong
                            id="customerUPIQRLabel"
                        >
                            Scan using your UPI app
                        </strong>


                        <small>
                            Verify the payee and amount
                            before approving payment.
                        </small>

                    </div>


                    <button
                        type="button"
                        id="customerUPIOpenApp"
                        class="customerUPIOpenApp"
                    >
                        Open UPI App
                    </button>


                    <div
                        class="customerUPIAccount"
                    >

                        <span>
                            Payee UPI ID
                        </span>


                        <div>

                            <strong
                                id="customerUPIVPA"
                            ></strong>


                            <button
                                type="button"
                                onclick="copyCustomerUPIVPA()"
                            >
                                Copy
                            </button>

                        </div>

                    </div>


                    <div
                        class="customerUPIWarning"
                    >

                        <strong>
                            After completing payment
                        </strong>

                        <span>
                            Enter the UPI transaction
                            reference below. Submission
                            does not automatically confirm
                            settlement; RanSan will verify it.
                        </span>

                    </div>


                    <label
                        class="customerUPIUTRField"
                    >

                        <span>
                            UPI Transaction Reference / UTR
                        </span>


                        <input
                            type="text"
                            id="customerUPIUTR"
                            autocomplete="off"
                            maxlength="40"
                            placeholder="Enter transaction reference"
                        >

                    </label>


                    <button
                        type="button"
                        id="customerUPISubmit"
                        class="customerUPISubmit"
                        onclick="submitCustomerUPIConfirmation()"
                    >
                        I Have Paid — Submit Reference
                    </button>


                    <div
                        id="customerUPIStatus"
                        class="customerUPIStatus"
                    ></div>

                </div>

            </div>

            `;


        document.body.appendChild(
            modal
        );

    }


    /* -----------------------------------------------------
       PAYMENT METHOD NAME
       ----------------------------------------------------- */

    const methodName =
        method === "gpay"
            ? "Google Pay"
            : "PhonePe";


    /* -----------------------------------------------------
       BUILD PAYMENT URI
       ----------------------------------------------------- */

    const note =
        "RanSan " +
        bookingId;


    const upiUri =
        buildCustomerUPIURI(
            {

                vpa:
                    vpa,

                payeeName:
                    payeeName,

                amount:
                    amount,

                note:
                    note

            }
        );


    /* -----------------------------------------------------
       STORE SAFE VALUES ON MODAL ALSO
       ----------------------------------------------------- */

    modal.dataset.method =
        method;


    modal.dataset.vpa =
        vpa;


    modal.dataset.amount =
        String(
            amount
        );


    modal.dataset.bookingId =
        bookingId;


    modal.dataset.upiUri =
        upiUri;


    /* -----------------------------------------------------
       UPDATE UI
       ----------------------------------------------------- */

    document.getElementById(
        "customerUPITitle"
    ).textContent =
        "Pay with " +
        methodName;


    document.getElementById(
        "customerUPIBooking"
    ).textContent =
        bookingId;


    document.getElementById(
        "customerUPIAmount"
    ).textContent =
        formatCustomerPaymentAmount(
            amount
        );


    document.getElementById(
        "customerUPIVPA"
    ).textContent =
        vpa;


    document.getElementById(
        "customerUPIQRLabel"
    ).textContent =
        "Scan with " +
        methodName +
        " or another UPI app";


    /* -----------------------------------------------------
       RESET UTR FIELD
       ----------------------------------------------------- */

    const utrInput =
        document.getElementById(
            "customerUPIUTR"
        );


    if (utrInput) {

        utrInput.value =
            "";

    }


    /* -----------------------------------------------------
       RESET SUBMIT BUTTON
       ----------------------------------------------------- */

    const submitButton =
        document.getElementById(
            "customerUPISubmit"
        );


    if (submitButton) {

        submitButton.disabled =
            false;


        submitButton.textContent =
            "I Have Paid — Submit Reference";

    }


    /* -----------------------------------------------------
       RESET STATUS
       ----------------------------------------------------- */

    const status =
        document.getElementById(
            "customerUPIStatus"
        );


    if (status) {

        status.textContent =
            "";


        status.className =
            "customerUPIStatus";

    }


    /* -----------------------------------------------------
       OPEN UPI APP BUTTON
       ----------------------------------------------------- */

    const openButton =
        document.getElementById(
            "customerUPIOpenApp"
        );


    if (openButton) {

        openButton.onclick =
            function () {

                openCustomerUPIApp(
                    upiUri
                );

            };

    }


    /* -----------------------------------------------------
       SHOW MODAL
       ----------------------------------------------------- */

    modal.classList.add(
        "active"
    );


    console.log(
        "[CUSTOMER UPI] Opening payment screen"
    );


    console.log(
        "[CUSTOMER UPI] Booking =",
        bookingId
    );


    console.log(
        "[CUSTOMER UPI] Amount =",
        amount
    );


    console.log(
        "[CUSTOMER UPI] Method =",
        method
    );


    /* -----------------------------------------------------
       RENDER QR
       ----------------------------------------------------- */

    window.requestAnimationFrame(
        function () {

            renderCustomerUPIQRCode(
                upiUri
            );

        }
    );

}



/* =========================================================
   BUILD UPI URI
   ========================================================= */

function buildCustomerUPIURI(
    data
) {

    const params =
        new URLSearchParams();


    params.set(
        "pa",
        data.vpa
    );


    params.set(
        "pn",
        data.payeeName ||
        "RanSan Travels"
    );


    params.set(
        "am",
        Number(
            data.amount ||
            0
        ).toFixed(
            2
        )
    );


    params.set(
        "cu",
        "INR"
    );


    params.set(
        "tn",
        data.note ||
        "RanSan Travels"
    );


    return (
        "upi://pay?" +
        params.toString()
    );

}



/* =========================================================
   QR
   ========================================================= */

/* =========================================================
   RENDER CUSTOMER UPI QR CODE
   ========================================================= */

function renderCustomerUPIQRCode(
    upiUri
) {

    console.log(
        "[CUSTOMER UPI] Rendering QR..."
    );


    console.log(
        "[CUSTOMER UPI] URI =",
        upiUri
    );


    /* -----------------------------------------------------
       FIND QR CONTAINER
       ----------------------------------------------------- */

    const container =
        document.getElementById(
            "customerUPIQR"
        );


    if (!container) {

        console.error(
            "[CUSTOMER UPI] QR container not found."
        );


        return;

    }


    /* -----------------------------------------------------
       CLEAR OLD QR
       ----------------------------------------------------- */

    container.innerHTML =
        "";


    /* -----------------------------------------------------
       CHECK QR LIBRARY
       ----------------------------------------------------- */

    if (
        typeof window.QRCode ===
        "undefined"
    ) {

        console.error(
            "[CUSTOMER UPI] QRCode library is not loaded."
        );


        container.innerHTML =
            `

            <div
                class="customerUPIQRUnavailable"
            >

                QR generator unavailable.

                <br><br>

                Use the
                <strong>Open UPI App</strong>
                button or copy the UPI ID.

            </div>

            `;


        return;

    }


    console.log(
        "[CUSTOMER UPI] QRCode library ready."
    );


    /* -----------------------------------------------------
       VALIDATE URI
       ----------------------------------------------------- */

    if (
        !upiUri ||
        !String(
            upiUri
        ).startsWith(
            "upi://pay?"
        )
    ) {

        console.error(
            "[CUSTOMER UPI] Invalid UPI URI:",
            upiUri
        );


        container.innerHTML =
            `

            <div
                class="customerUPIQRUnavailable"
            >

                Unable to generate payment QR.

            </div>

            `;


        return;

    }


    /* -----------------------------------------------------
       CREATE QR
       ----------------------------------------------------- */

    try {

        new window.QRCode(
            container,
            {

                text:
                    String(
                        upiUri
                    ),

                width:
                    220,

                height:
                    220,

                colorDark:
                    "#000000",

                colorLight:
                    "#ffffff",

                correctLevel:
                    window.QRCode.CorrectLevel.M

            }
        );


        console.log(
            "[CUSTOMER UPI] QR generated successfully."
        );


        /*
         * Diagnostic check after QRCodeJS renders.
         */

        window.setTimeout(
            function () {

                const generated =
                    container.querySelector(
                        "canvas, img, table"
                    );


                if (generated) {

                    console.log(
                        "[CUSTOMER UPI] QR visible element =",
                        generated.tagName
                    );

                }

                else {

                    console.error(
                        "[CUSTOMER UPI] QRCodeJS ran but produced no visible element."
                    );

                }

            },
            100
        );

    }

    catch (
    error
    ) {

        console.error(
            "[CUSTOMER UPI] QR generation failed:",
            error
        );


        container.innerHTML =
            `

            <div
                class="customerUPIQRUnavailable"
            >

                QR could not be generated.

                <br><br>

                Use the
                <strong>Open UPI App</strong>
                button or copy the UPI ID.

            </div>

            `;

    }

}



/* =========================================================
   OPEN UPI APP
   ========================================================= */

function openCustomerUPIApp(
    upiUri
) {

    if (!upiUri) {

        return;

    }


    /*
     * This works best on mobile devices with
     * a registered UPI application.
     */

    window.location.href =
        upiUri;

}



/* =========================================================
   COPY VPA
   ========================================================= */

async function copyCustomerUPIVPA() {

    const modal =
        document.getElementById(
            "customerUPIPaymentModal"
        );


    const vpa =
        modal?.dataset?.vpa ||
        "";


    if (!vpa) {

        return;

    }


    try {

        await navigator.clipboard.writeText(
            vpa
        );


        showCustomerUPIStatus(
            "UPI ID copied.",
            "success"
        );

    }

    catch (
    error
    ) {

        showCustomerUPIStatus(
            "Unable to copy automatically. Please copy the UPI ID manually.",
            "error"
        );

    }

}



/* =========================================================
   SUBMIT UTR
   ========================================================= */

/* =========================================================
   SUBMIT UPI TRANSACTION REFERENCE / UTR
   ========================================================= */

async function submitCustomerUPIConfirmation() {

    const modal =
        document.getElementById(
            "customerUPIPaymentModal"
        );


    if (!modal) {

        return;

    }


    if (
        customerUPIPaymentState.processing
    ) {

        return;

    }


    /* -----------------------------------------------------
       READ BOOKING FROM DEDICATED UPI STATE
       ----------------------------------------------------- */

    const bookingId =
        String(

            customerUPIPaymentState.bookingId ||

            modal.dataset.bookingId ||

            ""

        ).trim();


    const method =
        String(

            customerUPIPaymentState.method ||

            modal.dataset.method ||

            ""

        )
            .trim()
            .toLowerCase();


    const amount =
        Number(

            customerUPIPaymentState.amount ||

            modal.dataset.amount ||

            0

        );


    /* -----------------------------------------------------
       VALIDATE PRESERVED BOOKING
       ----------------------------------------------------- */

    if (!bookingId) {

        console.error(
            "[CUSTOMER UPI SUBMIT] Booking ID unavailable.",
            {
                upiState:
                    customerUPIPaymentState,

                modalBookingId:
                    modal.dataset.bookingId
            }
        );


        showCustomerUPIStatus(
            "Booking information is unavailable. Please close this window and start payment again.",
            "error"
        );


        return;

    }


    if (
        method !== "gpay" &&
        method !== "phonepe"
    ) {

        showCustomerUPIStatus(
            "UPI payment method is unavailable.",
            "error"
        );


        return;

    }


    /* -----------------------------------------------------
       READ UTR
       ----------------------------------------------------- */

    const utr =
        String(
            document.getElementById(
                "customerUPIUTR"
            )?.value ||
            ""
        )
            .trim()
            .replace(
                /\s+/g,
                ""
            );


    if (
        !utr ||
        utr.length < 6 ||
        utr.length > 40
    ) {

        showCustomerUPIStatus(
            "Enter the UPI transaction reference shown by your payment app.",
            "error"
        );


        return;

    }


    /* -----------------------------------------------------
       CUSTOMER PHONE
       ----------------------------------------------------- */

    const phone =
        getCustomerPaymentPhone();


    if (!phone) {

        showCustomerUPIStatus(
            "Customer verification is unavailable. Please sign in again.",
            "error"
        );


        return;

    }


    /* -----------------------------------------------------
       BUTTON
       ----------------------------------------------------- */

    const button =
        document.getElementById(
            "customerUPISubmit"
        );


    if (!button) {

        return;

    }


    customerUPIPaymentState.processing =
        true;


    button.disabled =
        true;


    button.textContent =
        "Submitting...";


    showCustomerUPIStatus(
        "Submitting payment reference...",
        "loading"
    );


    try {

        console.log(
            "[CUSTOMER UPI SUBMIT] Request =",
            {
                bookingId:
                    bookingId,

                method:
                    method,

                amount:
                    amount,

                utr:
                    utr
            }
        );


        /* -------------------------------------------------
           SERVER SUBMISSION
           ------------------------------------------------- */

        const result =
            await callPortalAPI(
                "submitCustomerUPIPayment",
                {

                    env:
                        customerPaymentEnvironment(),

                    bookingId:
                        bookingId,

                    phone:
                        phone,

                    paymentMethod:
                        method,

                    utr:
                        utr

                }
            );


        console.log(
            "[CUSTOMER UPI SUBMIT] Response =",
            result
        );


        if (
            !result ||
            result.success !== true
        ) {

            throw new Error(
                result?.error ||
                result?.message ||
                "Unable to submit payment reference."
            );

        }


        /* -------------------------------------------------
           SUCCESS
           ------------------------------------------------- */

        customerUPIPaymentState.processing =
            false;


        showCustomerUPIStatus(
            "✓ Payment reference submitted successfully. RanSan will verify the payment.",
            "success"
        );

        /* -------------------------------------------------
           UPDATE CUSTOMER PAYMENT CENTER IMMEDIATELY
           ------------------------------------------------- */

        customerPaymentStatusCache[
            bookingId
        ] = {

            paymentRecordId:
                result.paymentRecordId ||
                "",

            bookingId:
                bookingId,

            amount:
                amount,

            method:
                method,

            status:
                "PENDING_VERIFICATION",

            reference:
                utr,

            utr:
                utr

        };


        const currentBooking =
            CustomerPortal.currentBooking;


        if (
            currentBooking &&
            String(
                currentBooking.bookingId ||
                ""
            ).trim() ===
            bookingId
        ) {

            const center =
                document.querySelector(
                    `.customerPaymentCenter[data-booking-id="${CSS.escape(
                        bookingId
                    )}"]`
                );


            if (center) {

                const holder =
                    document.createElement(
                        "div"
                    );


                holder.innerHTML =
                    renderCustomerPaymentCenter(
                        currentBooking
                    ).trim();


                const replacement =
                    holder.firstElementChild;


                if (replacement) {

                    center.replaceWith(
                        replacement
                    );

                }

            }

        }


        button.disabled =
            true;


        button.textContent =
            "Reference Submitted";


        const utrInput =
            document.getElementById(
                "customerUPIUTR"
            );


        if (utrInput) {

            utrInput.disabled =
                true;

        }


        /*
         * IMPORTANT:
         *
         * Do NOT change booking Paid Amount here.
         *
         * Direct UPI payment has only been submitted
         * for verification.
         *
         * Backend status:
         *
         * PENDING_VERIFICATION
         */


        console.log(
            "[CUSTOMER UPI] Reference submitted.",
            {
                bookingId:
                    bookingId,

                paymentRecordId:
                    result.paymentRecordId,

                status:
                    result.status
            }
        );

    }

    catch (
    error
    ) {

        console.error(
            "[CUSTOMER UPI SUBMIT]",
            error
        );


        customerUPIPaymentState.processing =
            false;


        button.disabled =
            false;


        button.textContent =
            "I Have Paid — Submit Reference";


        showCustomerUPIStatus(
            error?.message ||
            "Unable to submit payment reference.",
            "error"
        );

    }

}



/* =========================================================
   UPI STATUS
   ========================================================= */

function showCustomerUPIStatus(
    message,
    type
) {

    const element =
        document.getElementById(
            "customerUPIStatus"
        );


    if (!element) {

        return;

    }


    element.textContent =
        message ||
        "";


    element.className =
        "customerUPIStatus " +
        (
            type ||
            ""
        );

}



/* =========================================================
   CLOSE UPI PAYMENT SCREEN
   ========================================================= */

function closeCustomerUPIPaymentScreen() {

    if (
        customerUPIPaymentState.processing
    ) {

        return;

    }


    const modal =
        document.getElementById(
            "customerUPIPaymentModal"
        );


    if (!modal) {

        return;

    }


    modal.classList.remove(
        "active"
    );


    /* -----------------------------------------------------
       CLEAR QR
       ----------------------------------------------------- */

    const qr =
        document.getElementById(
            "customerUPIQR"
        );


    if (qr) {

        qr.innerHTML =
            "";

    }


    /* -----------------------------------------------------
       RESET UTR INPUT
       ----------------------------------------------------- */

    const input =
        document.getElementById(
            "customerUPIUTR"
        );


    if (input) {

        input.value =
            "";

        input.disabled =
            false;

    }


    /* -----------------------------------------------------
       RESET BUTTON
       ----------------------------------------------------- */

    const button =
        document.getElementById(
            "customerUPISubmit"
        );


    if (button) {

        button.disabled =
            false;


        button.textContent =
            "I Have Paid — Submit Reference";

    }


    /* -----------------------------------------------------
       TRANSACTION FINISHED/CANCELLED
       CLEAR DEDICATED STATE
       ----------------------------------------------------- */

    customerUPIPaymentState.booking =
        null;


    customerUPIPaymentState.bookingId =
        "";


    customerUPIPaymentState.amount =
        0;


    customerUPIPaymentState.method =
        "";


    customerUPIPaymentState.vpa =
        "";


    customerUPIPaymentState.payeeName =
        "";


    customerUPIPaymentState.processing =
        false;


    console.log(
        "[CUSTOMER UPI] Payment screen closed."
    );

}



/* =========================================================
   RAZORPAY
   ========================================================= */

async function payCustomerUsingRazorpay() {

    const booking =
        customerPaymentState.booking;


    if (!booking) {

        showCustomerPaymentStatus(
            "Booking information is unavailable.",
            "error"
        );

        return;

    }


    if (
        customerPaymentState.processing
    ) {

        return;

    }


    if (
        typeof Razorpay ===
        "undefined"
    ) {

        showCustomerPaymentStatus(
            "Razorpay Checkout could not be loaded.",
            "error"
        );

        return;

    }


    customerPaymentState.processing =
        true;


    setCustomerPaymentButtonsDisabled(
        true
    );


    showCustomerPaymentStatus(
        "Creating secure Razorpay order...",
        "loading"
    );


    try {

        const result =
            await callPortalAPI(
                "createCustomerRazorpayOrder",
                {

                    env:
                        customerPaymentEnvironment(),

                    bookingId:
                        booking.bookingId,

                    phone:
                        getCustomerPaymentPhone()

                }
            );


        if (
            !result ||
            result.success !== true
        ) {

            throw new Error(
                result?.error ||
                "Unable to create Razorpay order."
            );

        }


        hideCustomerPaymentStatus();


        const options =
        {

            key:
                result.keyId,

            amount:
                result.amount,

            currency:
                result.currency ||
                "INR",

            name:
                "RanSan Travels",

            description:
                "Booking Payment • " +
                booking.bookingId,

            order_id:
                result.orderId,

            prefill:
            {

                name:
                    String(
                        booking.customer ||
                        booking.customerName ||
                        ""
                    ),

                contact:
                    getCustomerPaymentPhone()

            },

            notes:
            {

                booking_id:
                    booking.bookingId

            },


            handler:
                async function (
                    response
                ) {

                    await completeCustomerRazorpayPaymentV2(
                        booking,
                        result,
                        response
                    );

                },


            modal:
            {

                ondismiss:
                    function () {

                        customerPaymentState.processing =
                            false;


                        setCustomerPaymentButtonsDisabled(
                            false
                        );


                        showCustomerPaymentStatus(
                            "Payment was not completed.",
                            ""
                        );

                    }

            }

        };


        const checkout =
            new Razorpay(
                options
            );


        checkout.on(
            "payment.failed",
            function (
                response
            ) {

                customerPaymentState.processing =
                    false;


                setCustomerPaymentButtonsDisabled(
                    false
                );


                showCustomerPaymentStatus(
                    response?.error?.description ||
                    "Payment failed. Please try again.",
                    "error"
                );

            }
        );


        checkout.open();

    }

    catch (
    error
    ) {

        console.error(
            "[RAZORPAY]",
            error
        );


        customerPaymentState.processing =
            false;


        setCustomerPaymentButtonsDisabled(
            false
        );


        showCustomerPaymentStatus(
            error.message ||
            "Unable to start Razorpay.",
            "error"
        );

    }

}



/* =========================================================
   COMPLETE RAZORPAY
   ========================================================= */

async function completeCustomerRazorpayPaymentV2(
    booking,
    order,
    response
) {

    showCustomerPaymentStatus(
        "Payment received. Verifying securely...",
        "loading"
    );


    try {

        const result =
            await callPortalAPI(
                "verifyCustomerRazorpayPayment",
                {

                    env:
                        customerPaymentEnvironment(),

                    bookingId:
                        booking.bookingId,

                    phone:
                        getCustomerPaymentPhone(),

                    orderId:
                        order.orderId,

                    razorpayPaymentId:
                        response.razorpay_payment_id,

                    razorpayOrderId:
                        response.razorpay_order_id,

                    razorpaySignature:
                        response.razorpay_signature

                }
            );


        if (
            !result ||
            result.success !== true
        ) {

            throw new Error(
                result?.error ||
                "Payment verification failed."
            );

        }


        customerPaymentState.processing =
            false;


        setCustomerPaymentButtonsDisabled(
            false
        );


        showCustomerPaymentStatus(
            "✓ Razorpay payment verified successfully.",
            "success"
        );


        /*
         * Once your existing Payment Recording backend
         * is connected, loadBookings() will reflect the
         * new balance.
         */

        window.setTimeout(
            async function () {

                try {

                    if (
                        typeof loadBookings ===
                        "function"
                    ) {

                        await loadBookings();

                    }

                }

                catch (
                error
                ) {

                    console.warn(
                        "[PAYMENT REFRESH]",
                        error
                    );

                }

            },
            900
        );

    }

    catch (
    error
    ) {

        customerPaymentState.processing =
            false;


        setCustomerPaymentButtonsDisabled(
            false
        );


        showCustomerPaymentStatus(
            error.message ||
            "Unable to verify Razorpay payment.",
            "error"
        );

    }

}



/* =========================================================
   COMMON PAYMENT HELPERS
   ========================================================= */

function getCustomerPaymentPhone() {

    return String(

        window.AuthState?.phone ||

        sessionStorage.getItem(
            "customerPhone"
        ) ||

        ""

    ).trim();

}



function customerPaymentEnvironment() {

    return String(

        window.CUSTOMER_ENV ||

        window.CustomerPortal?.environment ||

        "LIVE"

    )
        .trim()
        .toUpperCase();

}



function setCustomerPaymentButtonsDisabled(
    disabled
) {

    document
        .querySelectorAll(
            "#customerPaymentModal .customerPaymentMethod"
        )
        .forEach(
            function (
                button
            ) {

                button.disabled =
                    disabled;


                button.style.opacity =
                    disabled
                        ? ".52"
                        : "";


                button.style.cursor =
                    disabled
                        ? "wait"
                        : "";

            }
        );

}





/*=========================================================
START RAZORPAY PAYMENT
=========================================================*/

async function startCustomerRazorpayPayment(
    paymentMethod
) {

    if (
        customerPaymentState.processing
    ) {

        return;

    }


    const booking =
        customerPaymentState.booking;


    if (!booking) {

        showCustomerPaymentStatus(
            "Booking information is unavailable.",
            "error"
        );


        return;

    }


    if (
        typeof Razorpay ===
        "undefined"
    ) {

        showCustomerPaymentStatus(
            "Secure payment service could not be loaded. Please refresh and try again.",
            "error"
        );


        return;

    }


    const bookingId =
        String(
            booking.bookingId ||
            ""
        ).trim();


    const phone =
        String(
            window.AuthState?.phone ||
            sessionStorage.getItem(
                "customerPhone"
            ) ||
            ""
        ).trim();


    if (
        !bookingId ||
        !phone
    ) {

        showCustomerPaymentStatus(
            "Unable to verify this booking for payment.",
            "error"
        );


        return;

    }


    customerPaymentState.processing =
        true;


    setCustomerPaymentButtonsDisabled(
        true
    );


    showCustomerPaymentStatus(
        "Creating your secure payment session...",
        "loading"
    );


    try {

        /* =================================================
           CREATE SERVER ORDER
           ================================================= */

        const result =
            await callPortalAPI(
                "createCustomerRazorpayOrder",
                {

                    env:
                        customerPaymentEnvironment(),

                    bookingId:
                        bookingId,

                    phone:
                        phone,

                    paymentMethod:
                        paymentMethod

                }
            );


        if (
            !result ||
            result.success !==
            true
        ) {

            throw new Error(
                result?.error ||
                result?.message ||
                "Unable to create payment order."
            );

        }


        hideCustomerPaymentStatus();


        /* =================================================
           CHECKOUT OPTIONS
           ================================================= */

        const options =
        {

            key:
                result.keyId,

            amount:
                result.amount,

            currency:
                result.currency ||
                "INR",

            name:
                "RanSan Travels",

            description:
                "Booking Payment • " +
                bookingId,

            order_id:
                result.orderId,

            prefill:
            {

                name:
                    String(
                        booking.customer ||
                        booking.customerName ||
                        ""
                    ),

                contact:
                    phone

            },

            notes:
            {

                booking_id:
                    bookingId

            },

            theme:
            {

                color:
                    "#2563eb"

            },


            /* =============================================
               SUCCESS CALLBACK
               ============================================= */

            handler:
                async function (
                    response
                ) {

                    await completeCustomerRazorpayPayment(
                        {

                            booking:
                                booking,

                            paymentMethod:
                                paymentMethod,

                            serverOrderId:
                                result.orderId,

                            response:
                                response

                        }
                    );

                },


            modal:
            {

                ondismiss:
                    function () {

                        customerPaymentState.processing =
                            false;


                        setCustomerPaymentButtonsDisabled(
                            false
                        );


                        showCustomerPaymentStatus(
                            "Payment was not completed.",
                            ""
                        );

                    }

            }

        };


        /*
         * Ask Razorpay Checkout to focus on UPI for
         * the GPay / PhonePe shortcuts.
         *
         * Razorpay still controls which app/provider
         * is available on the customer's device.
         */

        if (
            paymentMethod ===
            "gpay" ||
            paymentMethod ===
            "phonepe"
        ) {

            options.config =
            {

                display:
                {

                    blocks:
                    {

                        upi:
                        {

                            name:
                                paymentMethod ===
                                    "gpay"
                                    ? "Google Pay / UPI"
                                    : "PhonePe / UPI",

                            instruments:
                                [
                                    {

                                        method:
                                            "upi"

                                    }
                                ]

                        }

                    },

                    sequence:
                        [
                            "block.upi"
                        ],

                    preferences:
                    {

                        show_default_blocks:
                            false

                    }

                }

            };

        }


        const checkout =
            new Razorpay(
                options
            );


        checkout.on(
            "payment.failed",
            function (
                response
            ) {

                customerPaymentState.processing =
                    false;


                setCustomerPaymentButtonsDisabled(
                    false
                );


                const description =
                    response?.error?.description ||
                    "Payment failed. Please try again.";


                showCustomerPaymentStatus(
                    description,
                    "error"
                );

            }
        );


        checkout.open();

    }

    catch (
    error
    ) {

        console.error(
            "[CUSTOMER PAYMENT]",
            error
        );


        customerPaymentState.processing =
            false;


        setCustomerPaymentButtonsDisabled(
            false
        );


        showCustomerPaymentStatus(
            error.message ||
            "Unable to start payment.",
            "error"
        );

    }

}



/*=========================================================
VERIFY COMPLETED PAYMENT
=========================================================*/

async function completeCustomerRazorpayPayment(
    data
) {

    showCustomerPaymentStatus(
        "Payment received. Verifying securely...",
        "loading"
    );


    try {

        const phone =
            String(
                window.AuthState?.phone ||
                sessionStorage.getItem(
                    "customerPhone"
                ) ||
                ""
            ).trim();


        const result =
            await callPortalAPI(
                "verifyCustomerRazorpayPayment",
                {

                    env:
                        customerPaymentEnvironment(),

                    bookingId:
                        data.booking.bookingId,

                    phone:
                        phone,

                    orderId:
                        data.serverOrderId,

                    razorpayPaymentId:
                        data.response
                            .razorpay_payment_id,

                    razorpayOrderId:
                        data.response
                            .razorpay_order_id,

                    razorpaySignature:
                        data.response
                            .razorpay_signature,

                    paymentMethod:
                        data.paymentMethod

                }
            );


        if (
            !result ||
            result.success !==
            true
        ) {

            throw new Error(
                result?.error ||
                result?.message ||
                "Payment verification failed."
            );

        }


        customerPaymentState.processing =
            false;


        setCustomerPaymentButtonsDisabled(
            false
        );


        showCustomerPaymentStatus(
            "✓ Payment verified successfully.",
            "success"
        );


        /*
         * Refresh booking data after a short delay.
         *
         * Once the existing RanSan payment ledger is
         * connected server-side, the refreshed balance
         * will automatically reflect the payment.
         */

        window.setTimeout(
            async function () {

                try {

                    if (
                        typeof loadBookings ===
                        "function"
                    ) {

                        await loadBookings();

                    }

                }

                catch (
                error
                ) {

                    console.warn(
                        "[CUSTOMER PAYMENT REFRESH]",
                        error
                    );

                }

            },
            900
        );

    }

    catch (
    error
    ) {

        console.error(
            "[PAYMENT VERIFY]",
            error
        );


        customerPaymentState.processing =
            false;


        setCustomerPaymentButtonsDisabled(
            false
        );


        showCustomerPaymentStatus(
            error.message ||
            "Unable to verify payment.",
            "error"
        );

    }

}



/*=========================================================
PAYMENT ENVIRONMENT
=========================================================*/

function customerPaymentEnvironment() {

    return String(

        window.CUSTOMER_ENV ||

        CustomerPortal?.environment ||

        "LIVE"

    )
        .trim()
        .toUpperCase();

}



/*=========================================================
DISABLE / ENABLE PAYMENT METHODS
=========================================================*/

function setCustomerPaymentButtonsDisabled(
    disabled
) {

    document
        .querySelectorAll(
            "#customerPaymentModal .customerPaymentMethod"
        )
        .forEach(
            function (
                button
            ) {

                button.disabled =
                    disabled;


                button.style.opacity =
                    disabled
                        ? ".52"
                        : "";


                button.style.cursor =
                    disabled
                        ? "wait"
                        : "";

            }
        );

}


function openCustomerPaymentModal(
    bookingId
) {

    const booking =
        CustomerPortal.bookings.find(
            function (
                item
            ) {

                return (
                    String(
                        item.bookingId
                    ) ===
                    String(
                        bookingId
                    )
                );

            }
        );


    if (!booking) {

        return;

    }


    const balance =
        Number(
            String(
                booking.balanceAmount ||
                0
            ).replace(
                /[^\d.-]/g,
                ""
            )
        ) || 0;


    if (
        balance <= 0
    ) {

        return;

    }


    ensureCustomerPaymentModal();


    customerPaymentState.booking =
        booking;


    customerPaymentState.processing =
        false;


    document
        .getElementById(
            "customerPaymentBookingId"
        ).textContent =
        booking.bookingId;


    document
        .getElementById(
            "customerPaymentAmount"
        ).textContent =
        formatCustomerPaymentAmount(
            balance
        );


    hideCustomerPaymentStatus();


    document
        .getElementById(
            "customerPaymentModal"
        )
        ?.classList.add(
            "active"
        );

}



function closeCustomerPaymentModal() {

    if (
        customerPaymentState.processing
    ) {

        return;

    }


    document
        .getElementById(
            "customerPaymentModal"
        )
        ?.classList.remove(
            "active"
        );


    customerPaymentState.booking =
        null;


    hideCustomerPaymentStatus();

}



function showCustomerPaymentStatus(
    message,
    type
) {

    const element =
        document.getElementById(
            "customerPaymentStatus"
        );


    if (!element) {

        return;

    }


    element.hidden =
        false;


    element.className =
        "customerPaymentStatus " +
        (
            type ||
            ""
        );


    element.textContent =
        message;

}



function hideCustomerPaymentStatus() {

    const element =
        document.getElementById(
            "customerPaymentStatus"
        );


    if (!element) {

        return;

    }


    element.hidden =
        true;


    element.textContent =
        "";

}

function renderModificationRequestCard(booking) {

    const bookingId =
        String(
            booking.bookingId || ""
        ).trim();

    return `

    <div class="portalGlass modificationRequestCard">

        <h3>
            Need to Change Something?
        </h3>

        <!-- =========================================
             CUSTOMER MODIFICATION STATUS
        ========================================== -->

        <div
            id="customerModificationStatus_${bookingId}"
            class="customerModificationStatus"
        >

            <div class="customerModificationStatusLoading">
                Checking modification requests...
            </div>

        </div>


        <!-- =========================================
             MODIFICATION BUTTONS
        ========================================== -->

        <div class="modificationGrid">

            ${renderModificationButtons(booking)}

        </div>

    </div>

    `;
}

async function loadCustomerModificationStatus(
    booking
) {

    try {

        const bookingId =
            String(
                booking.bookingId || ""
            ).trim();

        if (!bookingId) {

            return;

        }


        const statusContainer =
            document.getElementById(
                "customerModificationStatus_" +
                bookingId
            );


        if (!statusContainer) {

            return;

        }


        /*
         * Customer phone.
         */

        const phone =
            String(
                booking.phone ||
                window.customerPhone ||
                ""
            )
                .replace(/\D/g, "");


        if (!phone) {

            statusContainer.innerHTML = "";

            return;

        }


        console.log(
            "[CUSTOMER MODIFICATION] Checking status:",
            bookingId
        );


        /*
         * Call Apps Script.
         *
         * IMPORTANT:
         *
         * This action name must exist in your
         * backend doPost / API router.
         */

        const response =
            await callPortalAPI(
                "getCustomerModificationRequests",
                {

                    env:
                        window.CUSTOMER_ENV ||
                        "LIVE",

                    bookingId:
                        bookingId,

                    phone:
                        phone

                }
            );


        console.log(
            "[CUSTOMER MODIFICATION] Status response:",
            response
        );


        if (
            !response ||
            response.success !== true
        ) {

            statusContainer.innerHTML = "";

            return;

        }


        const requests =
            Array.isArray(
                response.requests
            )
                ? response.requests
                : [];


        /*
         * Find requests belonging to this booking.
         */

        const bookingRequests =
            requests.filter(
                function (item) {

                    return (
                        String(
                            item.bookingId ||
                            item["Booking ID"] ||
                            ""
                        ).trim()
                        ===
                        bookingId
                    );

                }
            );


        /*
         * No modification requests.
         */

        if (!bookingRequests.length) {

            statusContainer.innerHTML = "";

            return;

        }


        /*
         * Sort newest first.
         */

        bookingRequests.sort(
            function (a, b) {

                const dateA =
                    new Date(
                        a.requestedDate ||
                        a["Requested Date"] ||
                        0
                    ).getTime();

                const dateB =
                    new Date(
                        b.requestedDate ||
                        b["Requested Date"] ||
                        0
                    ).getTime();

                return dateB - dateA;

            }
        );


        /*
         * Display the latest request.
         */

        const latestRequest =
            bookingRequests[0];


        renderCustomerModificationStatus(
            statusContainer,
            latestRequest
        );


    }

    catch (error) {

        console.error(
            "[CUSTOMER MODIFICATION] Failed to load status:",
            error
        );


        const bookingId =
            String(
                booking.bookingId || ""
            ).trim();


        const statusContainer =
            document.getElementById(
                "customerModificationStatus_" +
                bookingId
            );


        if (statusContainer) {

            statusContainer.innerHTML = "";

        }

    }

}

function renderCustomerModificationStatus(
    container,
    request
) {

    if (!container) {

        return;

    }


    if (!request) {

        container.innerHTML = "";

        return;

    }


    const requestId =
        String(
            request.requestId ||
            request["Request ID"] ||
            ""
        ).trim();


    const requestType =
        String(
            request.requestType ||
            request["Request Type"] ||
            ""
        ).trim();


    const status =
        String(
            request.status ||
            request.Status ||
            ""
        )
            .trim()
            .toLowerCase();


    let statusClass =
        "pending";


    let statusIcon =
        "🟡";


    let statusText =
        "Modification request is pending";


    if (status === "approved") {

        statusClass =
            "approved";

        statusIcon =
            "🟢";

        statusText =
            "Modification request approved";

    }

    else if (status === "rejected") {

        statusClass =
            "rejected";

        statusIcon =
            "🔴";

        statusText =
            "Modification request rejected";

    }

    else if (status === "pending") {

        statusClass =
            "pending";

        statusIcon =
            "🟡";

        statusText =
            "Modification request is pending";

    }


    container.innerHTML = `

        <div
            class="
                customerModificationStatusBox
                customerModificationStatus_${statusClass}
            "
        >

            <div class="customerModificationStatusIcon">

                ${statusIcon}

            </div>


            <div class="customerModificationStatusContent">

                <div class="customerModificationStatusTitle">

                    ${statusText}

                </div>


                ${requestType
            ? `
                            <div class="customerModificationStatusType">

                                ${requestType}

                            </div>
                        `
            : ""
        }


                ${requestId
            ? `
                            <div class="customerModificationStatusRequestId">

                                Request ID:
                                <strong>
                                    ${requestId}
                                </strong>

                            </div>
                        `
            : ""
        }

            </div>

        </div>

    `;

}



function renderModificationButtons(booking) {

    if (!booking) {
        return "";
    }

    const service =
        String(booking.service || "")
            .trim()
            .toUpperCase();

    const config =
        SERVICE_MODIFICATIONS[service] || [];

    return config.map(function (item) {

        return `

<button
class="modificationButton"
onclick="openModificationRequest('${booking.bookingId}','${item.id}')">

    ${item.icon}
    ${item.label}

</button>

`;

    }).join("");

}


/*=========================================================
OPEN GENERIC MODIFICATION POPUP
=========================================================*/

/*=========================================================
OPEN GENERIC MODIFICATION POPUP
=========================================================*/

function openGenericModificationPopup(modificationType) {

    const booking = window.selectedBooking;

    if (!booking) {

        showBookingError(
            "Please open a booking first."
        );

        return;

    }

    openModificationRequest(booking);

    setTimeout(function () {

        const dropdown =
            document.getElementById(
                "modificationType"
            );

        if (dropdown) {

            dropdown.value = modificationType;

            renderModificationForm(
                booking,
                modificationType
            );

        }

    }, 100);

}

/* =========================================================
   LOAD CUSTOMER ONLINE PAYMENT STATUS
   ========================================================= */

async function loadCustomerOnlinePaymentStatus(
    bookingId
) {

    bookingId =
        String(
            bookingId || ""
        ).trim();


    if (!bookingId) {
        return null;
    }


    try {

        const result =
            await callPortalAPI(
                "getCustomerOnlinePaymentStatus",
                {

                    bookingId:
                        bookingId,

                    phone:
                        getCustomerPaymentPhone()

                }
            );


        if (
            !result ||
            result.success !== true
        ) {

            console.warn(
                "[CUSTOMER PAYMENT STATUS]",
                result
            );

            return null;
        }


        return (
            result.payment ||
            null
        );

    }
    catch (error) {

        console.warn(
            "[CUSTOMER PAYMENT STATUS]",
            error
        );


        return null;

    }

}

function renderCustomerOnlinePaymentStatus(
    payment
) {

    if (!payment) {
        return "";
    }


    const status =
        String(
            payment.status || ""
        )
            .trim()
            .toUpperCase();


    const method =
        String(
            payment.method || ""
        )
            .trim();


    const amount =
        formatCustomerPaymentAmount(
            payment.amount || 0
        );


    if (
        status ===
        "PENDING_VERIFICATION"
    ) {

        return `
            <div class="customerOnlinePaymentNotice pending">

                <strong>
                    Payment verification pending
                </strong>

                <span>
                    ${amount} submitted via
                    ${escapeHTML(method)}.
                    RanSan will confirm the payment
                    after verification.
                </span>

                ${payment.reference
                ? `
                            <small>
                                Reference:
                                ${escapeHTML(payment.reference)}
                            </small>
                          `
                : ""
            }

            </div>
        `;

    }


    if (
        status === "POSTED" ||
        status === "VERIFIED"
    ) {

        return `
            <div class="customerOnlinePaymentNotice confirmed">

                <strong>
                    ✓ Payment confirmed
                </strong>

                <span>
                    ${amount} received via
                    ${escapeHTML(method)}.
                </span>

                ${payment.reference
                ? `
                            <small>
                                Reference:
                                ${escapeHTML(payment.reference)}
                            </small>
                          `
                : ""
            }

            </div>
        `;

    }


    if (
        status ===
        "REJECTED"
    ) {

        return `
            <div class="customerOnlinePaymentNotice rejected">

                <strong>
                    Payment verification unsuccessful
                </strong>

                <span>
                    The submitted payment reference
                    could not be confirmed. Please
                    contact RanSan Travels if the
                    amount was debited.
                </span>

            </div>
        `;

    }


    return "";

}

