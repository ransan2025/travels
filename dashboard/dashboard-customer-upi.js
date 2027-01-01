/* =========================================================
   RANSAN CUSTOMER UPI VERIFICATION V1
   ========================================================= */

let customerUPIAdminConfirmState = {
    item: null,
    processing: false
};

(function () {

    "use strict";


    const State =
    {
        rows: [],
        loading: false,
        processingId: ""
    };


    function getEnvironment() {

        /*
         * Use the SAME environment resolver as dashboard/api.js.
         * This prevents the UPI module from having its own
         * independent TEST/LIVE state.
         */

        if (
            typeof getPortalEnvironment ===
            "function"
        ) {

            return String(
                getPortalEnvironment() ||
                "LIVE"
            )
                .trim()
                .toUpperCase();

        }


        /*
         * Fallback only.
         */

        return String(
            window.DASHBOARD_ENV ||
            "LIVE"
        )
            .trim()
            .toUpperCase();

    }


    function money(
        value
    ) {

        const amount =
            Number(value) || 0;


        return (
            "₹" +
            amount.toLocaleString(
                "en-IN",
                {
                    maximumFractionDigits: 2
                }
            )
        );

    }


    function escapeHTML(
        value
    ) {

        return String(
            value ?? ""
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


    function formatDate(
        value
    ) {

        if (!value) {

            return "-";

        }


        const date =
            new Date(value);


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return escapeHTML(
                value
            );

        }


        return date.toLocaleString(
            "en-IN",
            {
                day:
                    "2-digit",

                month:
                    "short",

                year:
                    "numeric",

                hour:
                    "2-digit",

                minute:
                    "2-digit"
            }
        );

    }


    function showStatus(
        message,
        type
    ) {

        const element =
            document.getElementById(
                "customerUPIVerificationStatus"
            );


        if (!element) {

            return;

        }


        if (!message) {

            element.hidden =
                true;

            element.textContent =
                "";

            element.className =
                "customerUPIVerificationStatus";

            return;

        }


        element.hidden =
            false;

        element.textContent =
            message;

        element.className =
            "customerUPIVerificationStatus " +
            (
                type ||
                ""
            );

    }


    function setLoading(
        loading
    ) {

        State.loading =
            loading === true;


        const loadingBox =
            document.getElementById(
                "customerUPIVerificationLoading"
            );


        if (loadingBox) {

            loadingBox.hidden =
                !State.loading;

        }

    }


    function updateBadge(
        count
    ) {

        const badge =
            document.getElementById(
                "customerUPIPendingBadge"
            );


        if (!badge) {

            return;

        }


        count =
            Number(count) || 0;


        badge.textContent =
            count > 99
                ? "99+"
                : String(count);


        badge.hidden =
            count <= 0;

    }


    function updateSummary() {

        const count =
            State.rows.length;


        const amount =
            State.rows.reduce(
                function (
                    total,
                    row
                ) {

                    return (
                        total +
                        (
                            Number(
                                row.amount
                            ) ||
                            0
                        )
                    );

                },
                0
            );


        const countElement =
            document.getElementById(
                "customerUPIPendingCount"
            );


        const amountElement =
            document.getElementById(
                "customerUPIPendingAmount"
            );


        if (countElement) {

            countElement.textContent =
                String(count);

        }


        if (amountElement) {

            amountElement.textContent =
                money(amount);

        }


        updateBadge(
            count
        );

    }


    function render() {

        const body =
            document.getElementById(
                "customerUPIVerificationBody"
            );


        const empty =
            document.getElementById(
                "customerUPIVerificationEmpty"
            );


        if (!body) {

            return;

        }


        updateSummary();


        if (
            !State.rows.length
        ) {

            body.innerHTML =
                "";

            if (empty) {

                empty.hidden =
                    false;

            }

            return;

        }


        if (empty) {

            empty.hidden =
                true;

        }


        body.innerHTML =
            State.rows
                .map(
                    function (
                        row
                    ) {

                        const id =
                            String(
                                row.paymentRecordId ||
                                ""
                            );


                        const processing =
                            State.processingId ===
                            id;


                        return `
                            <tr>

                                <td>
                                    ${formatDate(
                            row.createdAt
                        )}
                                </td>

                                <td>
                                    <strong>
                                        ${escapeHTML(
                            row.bookingId
                        )}
                                    </strong>
                                </td>

                                <td>

                                    <strong>
                                        ${escapeHTML(
                            row.customer
                        )}
                                    </strong>

                                    <br>

                                    <small>
                                        ${escapeHTML(
                            row.phone
                        )}
                                    </small>

                                </td>

                                <td>

                                    <strong>
                                        ${money(
                            row.amount
                        )}
                                    </strong>

                                </td>

                                <td>

                                    <span
                                        class="customerUPIMethodBadge"
                                    >
                                        ${escapeHTML(
                            row.method
                        )}
                                    </span>

                                </td>

                                <td>

                                    <span
                                        class="customerUPIReference"
                                    >
                                        ${escapeHTML(
                            row.utr
                        )}
                                    </span>

                                </td>

                                <td>

                                    <button
                                        type="button"
                                        class="customerUPIVerifyBtn"
                                        ${processing
                                ? "disabled"
                                : ""
                            }
                                        onclick="
                                            window.RanSanCustomerUPI.verify(
                                                '${escapeHTML(id)}'
                                            )
                                        "
                                    >
                                        ${processing
                                ? "Processing..."
                                : "✓ Verify & Record"
                            }
                                    </button>


                                    <button
                                        type="button"
                                        class="customerUPIRejectBtn"
                                        ${processing
                                ? "disabled"
                                : ""
                            }
                                        onclick="
                                            window.RanSanCustomerUPI.reject(
                                                '${escapeHTML(id)}'
                                            )
                                        "
                                    >
                                        Reject
                                    </button>

                                </td>

                            </tr>
                        `;

                    }
                )
                .join("");

    }


    async function refresh() {

        if (
            State.loading
        ) {

            return;

        }


        setLoading(
            true
        );


        showStatus(
            "",
            ""
        );


        try {

            const result =
                await callPortalAPI(
                    "getPendingCustomerUPIPayments",
                    {
                        env:
                            getEnvironment()
                    }
                );


            if (
                !result ||
                result.success !== true
            ) {

                throw new Error(
                    result?.error ||
                    result?.message ||
                    "Unable to load pending UPI payments."
                );

            }


            State.rows =
                Array.isArray(
                    result.payments
                )
                    ? result.payments
                    : [];


            render();

        }

        catch (
        error
        ) {

            console.error(
                "[ADMIN UPI]",
                error
            );


            State.rows =
                [];


            render();


            showStatus(
                error?.message ||
                "Unable to load pending UPI payments.",
                "error"
            );

        }

        finally {

            setLoading(
                false
            );

        }

    }


    /* =========================================================
       OPEN VERIFY & RECORD CONFIRMATION
       ========================================================= */

    function verify(paymentRecordId) {

        paymentRecordId =
            String(
                paymentRecordId ||
                ""
            ).trim();


        console.log(
            "[ADMIN UPI] Verify clicked:",
            paymentRecordId
        );


        if (!paymentRecordId) {

            console.error(
                "[ADMIN UPI] Missing paymentRecordId"
            );

            showStatus(
                "Payment record ID is unavailable.",
                "error"
            );

            return;

        }


        const row =
            State.rows.find(
                function (item) {

                    return (
                        String(
                            item.paymentRecordId ||
                            ""
                        ).trim() ===
                        paymentRecordId
                    );

                }
            );


        console.log(
            "[ADMIN UPI] Selected payment:",
            row
        );


        if (!row) {

            console.error(
                "[ADMIN UPI] Payment not found in State.rows:",
                paymentRecordId,
                State.rows
            );

            showStatus(
                "Payment record could not be found. Please refresh the UPI queue.",
                "error"
            );

            return;

        }


        customerUPIAdminConfirmState.item =
            row;


        customerUPIAdminConfirmState.processing =
            false;


        try {

            openCustomerUPIAdminConfirmModal(
                row
            );

        }
        catch (error) {

            console.error(
                "[ADMIN UPI] Unable to open confirmation modal:",
                error
            );

            showStatus(
                error?.message ||
                "Unable to open payment confirmation.",
                "error"
            );

        }

    }


    async function reject(
        paymentRecordId
    ) {

        paymentRecordId =
            String(
                paymentRecordId ||
                ""
            ).trim();


        if (!paymentRecordId) {

            return;

        }


        const row =
            State.rows.find(
                function (
                    item
                ) {

                    return (
                        String(
                            item.paymentRecordId ||
                            ""
                        ).trim() ===
                        paymentRecordId
                    );

                }
            );


        if (!row) {

            showStatus(
                "Payment record could not be found.",
                "error"
            );

            return;

        }


        /*
         * Do NOT reject immediately.
         *
         * Store the selected payment and open the
         * RanSan rejection confirmation modal.
         */

        customerUPIAdminRejectState.item =
            row;


        openCustomerUPIAdminRejectModal(
            row
        );

    }

    /*=========================================================
    CUSTOMER UPI
    ADMIN REJECTION MODAL
    =========================================================*/

    const customerUPIAdminRejectState = {

        item: null,

        processing: false

    };


    /*=========================================================
    ENSURE REJECTION MODAL
    =========================================================*/

    function ensureCustomerUPIAdminRejectModal() {

        let modal =
            document.getElementById(
                "customerUPIAdminRejectModal"
            );


        if (modal) {

            return modal;

        }


        modal =
            document.createElement(
                "div"
            );


        modal.id =
            "customerUPIAdminRejectModal";


        modal.className =
            "customerUPIAdminRejectModal";


        modal.setAttribute(
            "aria-hidden",
            "true"
        );


        modal.innerHTML = `

        <div
            class="customerUPIAdminRejectBackdrop"
            data-upi-reject-close
        ></div>


        <div
            class="customerUPIAdminRejectCard"
            role="dialog"
            aria-modal="true"
            aria-labelledby="customerUPIAdminRejectTitle"
        >

            <div
                class="customerUPIAdminRejectHeader"
            >

                <div
                    class="customerUPIAdminRejectIcon"
                    aria-hidden="true"
                >
                    ✕
                </div>


                <div
                    class="customerUPIAdminRejectHeading"
                >

                    <div
                        class="customerUPIAdminRejectEyebrow"
                    >
                        UPI VERIFICATION
                    </div>

                    <h2
                        id="customerUPIAdminRejectTitle"
                    >
                        Reject Payment
                    </h2>

                    <p>
                        Reject this customer payment reference
                        without recording it as a booking payment.
                    </p>

                </div>


                <button
                    type="button"
                    class="customerUPIAdminRejectClose"
                    data-upi-reject-close
                    aria-label="Close"
                >
                    ×
                </button>

            </div>


            <div
                class="customerUPIAdminRejectBody"
            >

                <div
                    class="customerUPIAdminRejectGrid"
                >

                    <div
                        class="customerUPIAdminRejectDetail"
                    >
                        <span>
                            Customer
                        </span>

                        <strong
                            id="customerUPIRejectCustomer"
                        >
                            —
                        </strong>
                    </div>


                    <div
                        class="customerUPIAdminRejectDetail"
                    >
                        <span>
                            Amount
                        </span>

                        <strong
                            id="customerUPIRejectAmount"
                            class="customerUPIAdminRejectAmount"
                        >
                            —
                        </strong>
                    </div>


                    <div
                        class="customerUPIAdminRejectDetail"
                    >
                        <span>
                            Booking ID
                        </span>

                        <strong
                            id="customerUPIRejectBookingId"
                        >
                            —
                        </strong>
                    </div>


                    <div
                        class="customerUPIAdminRejectDetail"
                    >
                        <span>
                            Payment Method
                        </span>

                        <strong
                            id="customerUPIRejectMethod"
                        >
                            —
                        </strong>
                    </div>


                    <div
                        class="
                            customerUPIAdminRejectDetail
                            customerUPIAdminRejectDetailWide
                        "
                    >
                        <span>
                            UPI Reference / UTR
                        </span>

                        <strong
                            id="customerUPIRejectUTR"
                        >
                            —
                        </strong>
                    </div>

                </div>


                <div
                    class="customerUPIAdminRejectReasonGroup"
                >

                    <label
                        for="customerUPIRejectReason"
                    >
                        Rejection Reason
                        <em>*</em>
                    </label>


                    <textarea
                        id="customerUPIRejectReason"
                        class="customerUPIAdminRejectReason"
                        rows="4"
                        maxlength="500"
                        placeholder="Enter why this payment could not be verified..."
                    ></textarea>


                    <div
                        class="customerUPIAdminRejectReasonMeta"
                    >

                        <span>
                            This reason will be stored with the payment record.
                        </span>

                        <span
                            id="customerUPIRejectReasonCount"
                        >
                            0 / 500
                        </span>

                    </div>

                </div>


                <div
                    class="customerUPIAdminRejectWarning"
                >

                    <span
                        class="customerUPIAdminRejectWarningIcon"
                        aria-hidden="true"
                    >
                        !
                    </span>


                    <div>

                        <strong>
                            This payment will not be recorded
                        </strong>

                        <p>
                            Rejecting this reference will not increase
                            the booking's paid amount or reduce its
                            outstanding balance.
                        </p>

                    </div>

                </div>


                <div
                    id="customerUPIRejectStatus"
                    class="customerUPIAdminRejectStatus"
                    hidden
                ></div>

            </div>


            <div
                class="customerUPIAdminRejectFooter"
            >

                <button
                    type="button"
                    id="customerUPIRejectCancelButton"
                    class="customerUPIAdminRejectCancel"
                    data-upi-reject-close
                >
                    Cancel
                </button>


                <button
                    type="button"
                    id="customerUPIRejectConfirmButton"
                    class="customerUPIAdminRejectConfirm"
                >
                    <span
                        class="customerUPIAdminRejectConfirmIcon"
                        aria-hidden="true"
                    >
                        ✕
                    </span>

                    <span>
                        Reject Payment
                    </span>
                </button>

            </div>

        </div>

    `;


        document.body.appendChild(
            modal
        );


        /*-------------------------------------------------------
        CLOSE EVENTS
        -------------------------------------------------------*/

        modal
            .querySelectorAll(
                "[data-upi-reject-close]"
            )
            .forEach(
                function (
                    element
                ) {

                    element.addEventListener(
                        "click",
                        function () {

                            closeCustomerUPIAdminRejectModal();

                        }
                    );

                }
            );


        /*-------------------------------------------------------
        REASON CHARACTER COUNT
        -------------------------------------------------------*/

        const reasonInput =
            document.getElementById(
                "customerUPIRejectReason"
            );


        reasonInput?.addEventListener(
            "input",
            function () {

                const count =
                    document.getElementById(
                        "customerUPIRejectReasonCount"
                    );


                if (count) {

                    count.textContent =
                        String(
                            this.value.length
                        ) +
                        " / 500";

                }


                /*
                 * Remove an old validation error once
                 * the administrator starts typing.
                 */

                if (
                    String(
                        this.value ||
                        ""
                    ).trim()
                ) {

                    this.classList.remove(
                        "invalid"
                    );

                }

            }
        );


        /*-------------------------------------------------------
        FINAL REJECT BUTTON
        -------------------------------------------------------*/

        document
            .getElementById(
                "customerUPIRejectConfirmButton"
            )
            ?.addEventListener(
                "click",
                function () {

                    executeCustomerUPIRejection();

                }
            );


        /*-------------------------------------------------------
        ESCAPE KEY
        -------------------------------------------------------*/

        document.addEventListener(
            "keydown",
            function (
                event
            ) {

                if (
                    event.key === "Escape" &&
                    modal.classList.contains(
                        "active"
                    ) &&
                    !customerUPIAdminRejectState.processing
                ) {

                    closeCustomerUPIAdminRejectModal();

                }

            }
        );


        return modal;

    }


    /*=========================================================
    OPEN REJECTION MODAL
    =========================================================*/

    function openCustomerUPIAdminRejectModal(
        row
    ) {

        const modal =
            ensureCustomerUPIAdminRejectModal();


        customerUPIAdminRejectState.item =
            row;


        customerUPIAdminRejectState.processing =
            false;


        const customer =
            String(
                row?.customer ||
                "—"
            );


        const bookingId =
            String(
                row?.bookingId ||
                "—"
            );


        const method =
            String(
                row?.method ||
                "UPI"
            );


        const utr =
            String(
                row?.utr ||
                row?.upiReference ||
                row?.reference ||
                "—"
            );


        const amount =
            Number(
                row?.amount ||
                0
            );


        setCustomerUPIRejectText(
            "customerUPIRejectCustomer",
            customer
        );


        setCustomerUPIRejectText(
            "customerUPIRejectBookingId",
            bookingId
        );


        setCustomerUPIRejectText(
            "customerUPIRejectMethod",
            method
        );


        setCustomerUPIRejectText(
            "customerUPIRejectUTR",
            utr
        );


        setCustomerUPIRejectText(
            "customerUPIRejectAmount",
            formatCustomerUPIRejectAmount(
                amount
            )
        );


        const reasonInput =
            document.getElementById(
                "customerUPIRejectReason"
            );


        if (reasonInput) {

            reasonInput.value =
                "";

            reasonInput.disabled =
                false;

            reasonInput.classList.remove(
                "invalid"
            );

        }


        const counter =
            document.getElementById(
                "customerUPIRejectReasonCount"
            );


        if (counter) {

            counter.textContent =
                "0 / 500";

        }


        hideCustomerUPIRejectStatus();


        setCustomerUPIRejectProcessing(
            false
        );


        modal.classList.add(
            "active"
        );


        modal.setAttribute(
            "aria-hidden",
            "false"
        );


        /*
         * Explicit visibility protects this dynamically-created
         * modal from inherited dashboard display rules.
         */

        modal.style.display =
            "flex";

        modal.style.visibility =
            "visible";

        modal.style.opacity =
            "1";

        modal.style.pointerEvents =
            "auto";

        modal.style.zIndex =
            "2147483646";


        document.body.classList.add(
            "customerUPIRejectModalOpen"
        );


        window.setTimeout(
            function () {

                reasonInput?.focus();

            },
            100
        );

    }


    /*=========================================================
    CLOSE REJECTION MODAL
    =========================================================*/

    function closeCustomerUPIAdminRejectModal() {

        if (
            customerUPIAdminRejectState.processing
        ) {

            return;

        }


        const modal =
            document.getElementById(
                "customerUPIAdminRejectModal"
            );


        if (!modal) {

            return;

        }


        modal.classList.remove(
            "active"
        );


        modal.setAttribute(
            "aria-hidden",
            "true"
        );


        modal.style.opacity =
            "0";

        modal.style.pointerEvents =
            "none";


        window.setTimeout(
            function () {

                if (
                    !modal.classList.contains(
                        "active"
                    )
                ) {

                    modal.style.display =
                        "none";

                    modal.style.visibility =
                        "hidden";

                }

            },
            180
        );


        document.body.classList.remove(
            "customerUPIRejectModalOpen"
        );


        customerUPIAdminRejectState.item =
            null;

    }


    /*=========================================================
    EXECUTE REJECTION
    =========================================================*/

    async function executeCustomerUPIRejection() {

        if (
            customerUPIAdminRejectState.processing
        ) {

            return;

        }


        const row =
            customerUPIAdminRejectState.item;


        if (!row) {

            showCustomerUPIRejectStatus(
                "Payment information is unavailable.",
                "error"
            );

            return;

        }


        const paymentRecordId =
            String(
                row.paymentRecordId ||
                ""
            ).trim();


        const reasonInput =
            document.getElementById(
                "customerUPIRejectReason"
            );


        const reason =
            String(
                reasonInput?.value ||
                ""
            ).trim();


        if (!paymentRecordId) {

            showCustomerUPIRejectStatus(
                "Payment record ID is unavailable.",
                "error"
            );

            return;

        }


        if (!reason) {

            reasonInput?.classList.add(
                "invalid"
            );


            showCustomerUPIRejectStatus(
                "Please enter a rejection reason.",
                "error"
            );


            reasonInput?.focus();


            return;

        }


        customerUPIAdminRejectState.processing =
            true;


        State.processingId =
            paymentRecordId;


        setCustomerUPIRejectProcessing(
            true
        );


        showCustomerUPIRejectStatus(
            "Rejecting payment reference...",
            "loading"
        );


        render();


        try {

            const result =
                await callPortalAPI(
                    "rejectCustomerUPIPayment",
                    {

                        env:
                            getEnvironment(),

                        paymentRecordId:
                            paymentRecordId,

                        reason:
                            reason

                    }
                );


            if (
                !result ||
                result.success !== true
            ) {

                throw new Error(
                    result?.error ||
                    result?.message ||
                    "Unable to reject payment."
                );

            }


            showCustomerUPIRejectStatus(
                "Payment reference rejected successfully.",
                "success"
            );


            /*
             * Give the administrator a moment to see
             * the successful result before closing.
             */

            await new Promise(
                function (
                    resolve
                ) {

                    window.setTimeout(
                        resolve,
                        650
                    );

                }
            );


            customerUPIAdminRejectState.processing =
                false;


            closeCustomerUPIAdminRejectModal();


            showStatus(
                "Payment reference rejected.",
                "success"
            );


            await refresh();

        }

        catch (
        error
        ) {

            console.error(
                "[ADMIN UPI REJECT]",
                error
            );


            customerUPIAdminRejectState.processing =
                false;


            setCustomerUPIRejectProcessing(
                false
            );


            showCustomerUPIRejectStatus(
                error?.message ||
                "Unable to reject payment.",
                "error"
            );

        }

        finally {

            State.processingId =
                "";


            render();

        }

    }


    /*=========================================================
    REJECTION MODAL PROCESSING STATE
    =========================================================*/

    function setCustomerUPIRejectProcessing(
        processing
    ) {

        const confirmButton =
            document.getElementById(
                "customerUPIRejectConfirmButton"
            );


        const cancelButton =
            document.getElementById(
                "customerUPIRejectCancelButton"
            );


        const reasonInput =
            document.getElementById(
                "customerUPIRejectReason"
            );


        const closeButton =
            document.querySelector(
                "#customerUPIAdminRejectModal " +
                ".customerUPIAdminRejectClose"
            );


        if (confirmButton) {

            confirmButton.disabled =
                processing;


            confirmButton.innerHTML =
                processing

                    ? `
                    <span
                        class="customerUPIAdminRejectSpinner"
                        aria-hidden="true"
                    ></span>

                    <span>
                        Rejecting...
                    </span>
                  `

                    : `
                    <span
                        class="customerUPIAdminRejectConfirmIcon"
                        aria-hidden="true"
                    >
                        ✕
                    </span>

                    <span>
                        Reject Payment
                    </span>
                  `;

        }


        if (cancelButton) {

            cancelButton.disabled =
                processing;

        }


        if (reasonInput) {

            reasonInput.disabled =
                processing;

        }


        if (closeButton) {

            closeButton.disabled =
                processing;

        }

    }


    /*=========================================================
    REJECTION MODAL STATUS
    =========================================================*/

    function showCustomerUPIRejectStatus(
        message,
        type
    ) {

        const status =
            document.getElementById(
                "customerUPIRejectStatus"
            );


        if (!status) {

            return;

        }


        status.hidden =
            false;


        status.className =
            "customerUPIAdminRejectStatus " +
            String(
                type ||
                ""
            );


        status.textContent =
            String(
                message ||
                ""
            );

    }


    function hideCustomerUPIRejectStatus() {

        const status =
            document.getElementById(
                "customerUPIRejectStatus"
            );


        if (!status) {

            return;

        }


        status.hidden =
            true;


        status.className =
            "customerUPIAdminRejectStatus";


        status.textContent =
            "";

    }


    /*=========================================================
    REJECTION MODAL TEXT HELPER
    =========================================================*/

    function setCustomerUPIRejectText(
        id,
        value
    ) {

        const element =
            document.getElementById(
                id
            );


        if (element) {

            element.textContent =
                String(
                    value ??
                    "—"
                );

        }

    }


    /*=========================================================
    REJECTION AMOUNT FORMATTER
    =========================================================*/

    function formatCustomerUPIRejectAmount(
        value
    ) {

        const amount =
            Number(
                value ||
                0
            );


        if (
            !Number.isFinite(
                amount
            )
        ) {

            return "₹0.00";

        }


        return (
            "₹" +
            amount.toLocaleString(
                "en-IN",
                {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                }
            )
        );

    }


    function open() {

        const modal =
            document.getElementById(
                "customerUPIVerificationModal"
            );


        if (!modal) {

            console.error(
                "customerUPIVerificationModal not found."
            );

            return;

        }


        const env =
            document.getElementById(
                "customerUPIVerificationEnvironment"
            );


        if (env) {

            env.textContent =
                getEnvironment();

        }


        modal.classList.add(
            "active"
        );


        modal.setAttribute(
            "aria-hidden",
            "false"
        );


        refresh();

    }


    function close() {

        const modal =
            document.getElementById(
                "customerUPIVerificationModal"
            );


        if (!modal) {

            return;

        }


        modal.classList.remove(
            "active"
        );


        modal.setAttribute(
            "aria-hidden",
            "true"
        );

    }


    window.RanSanCustomerUPI =
    {
        open:
            open,

        close:
            close,

        refresh:
            refresh,

        verify:
            verify,

        reject:
            reject
    };


    /*
     * Load only the small pending count when dashboard opens.
     */

    document.addEventListener(
        "DOMContentLoaded",
        function () {

            window.setTimeout(
                function () {

                    refresh();

                },
                1200
            );

        }
    );


})();

/* =========================================================
   ADMIN UPI CONFIRMATION MODAL
   ========================================================= */

/* =========================================================
   ENSURE ADMIN UPI CONFIRMATION MODAL
   ========================================================= */

function ensureCustomerUPIAdminConfirmModal() {

    let modal =
        document.getElementById(
            "customerUPIAdminConfirmModal"
        );


    /*
     * Modal already exists.
     */

    if (modal) {

        return modal;

    }


    console.log(
        "[ADMIN UPI] Creating confirmation modal"
    );


    modal =
        document.createElement(
            "div"
        );


    modal.id =
        "customerUPIAdminConfirmModal";


    modal.className =
        "customerUPIAdminConfirmModal";


    /*
     * Initial hidden state.
     *
     * JS controls visibility directly so the modal
     * cannot fail because of stale/conflicting CSS.
     */

    modal.style.display =
        "none";


    modal.style.position =
        "fixed";


    modal.style.inset =
        "0";


    modal.style.zIndex =
        "2147483646";


    modal.innerHTML = `

        <div
            class="customerUPIAdminConfirmBackdrop"
            data-upi-confirm-close
        ></div>


        <section
            class="customerUPIAdminConfirmCard"
            role="dialog"
            aria-modal="true"
            aria-labelledby="customerUPIAdminConfirmTitle"
        >

            <div
                class="customerUPIAdminConfirmTop"
            >

                <div
                    class="customerUPIAdminConfirmIcon"
                >
                    ₹
                </div>


                <div
                    class="customerUPIAdminConfirmHeading"
                >

                    <div
                        class="customerUPIAdminConfirmEyebrow"
                    >
                        PAYMENT VERIFICATION
                    </div>


                    <h3
                        id="customerUPIAdminConfirmTitle"
                    >
                        Verify UPI Payment
                    </h3>


                    <p>
                        Confirm the transaction before
                        recording it against the booking.
                    </p>

                </div>


                <button
                    type="button"
                    class="customerUPIAdminConfirmClose"
                    data-upi-confirm-close
                    aria-label="Close"
                >
                    ×
                </button>

            </div>


            <div
                id="customerUPIAdminConfirmDetails"
                class="customerUPIAdminConfirmDetails"
            ></div>


            <div
                class="customerUPIAdminConfirmWarning"
            >

                <span>
                    !
                </span>


                <div>

                    <strong>
                        Confirm receipt before proceeding
                    </strong>


                    <small>
                        Verify this transaction in the
                        RanSan bank / UPI account.
                        Recording a payment will update
                        the booking payment history and
                        outstanding balance.
                    </small>

                </div>

            </div>


            <div
                id="customerUPIAdminConfirmStatus"
                class="customerUPIAdminConfirmStatus"
                hidden
            ></div>


            <div
                class="customerUPIAdminConfirmActions"
            >

                <button
                    type="button"
                    class="customerUPIAdminCancelBtn"
                    data-upi-confirm-close
                >
                    Cancel
                </button>


                <button
                    type="button"
                    id="customerUPIAdminConfirmBtn"
                    class="customerUPIAdminVerifyBtn"
                >

                    <span>
                        ✓
                    </span>

                    Verify & Record

                </button>

            </div>

        </section>

    `;


    document.body.appendChild(
        modal
    );


    /*
     * Close controls.
     */

    modal
        .querySelectorAll(
            "[data-upi-confirm-close]"
        )
        .forEach(
            function (element) {

                element.addEventListener(
                    "click",
                    closeCustomerUPIAdminConfirmModal
                );

            }
        );


    /*
     * Final Verify & Record button.
     */

    const confirmButton =
        document.getElementById(
            "customerUPIAdminConfirmBtn"
        );


    if (confirmButton) {

        confirmButton.addEventListener(
            "click",
            executeCustomerUPIVerification
        );

    }
    else {

        console.error(
            "[ADMIN UPI] Confirmation button was not created."
        );

    }


    console.log(
        "[ADMIN UPI] Confirmation modal created successfully"
    );


    return modal;

}

/* =========================================================
   OPEN ADMIN UPI CONFIRMATION MODAL
   ========================================================= */

function openCustomerUPIAdminConfirmModal(
    item
) {

    console.log(
        "[ADMIN UPI] Opening confirmation modal:",
        item
    );


    if (!item) {

        console.error(
            "[ADMIN UPI] Confirmation item is missing."
        );

        return;

    }


    const modal =
        ensureCustomerUPIAdminConfirmModal();


    if (!modal) {

        console.error(
            "[ADMIN UPI] Confirmation modal could not be created."
        );

        return;

    }


    customerUPIAdminConfirmState.item =
        item;


    customerUPIAdminConfirmState.processing =
        false;


    const details =
        document.getElementById(
            "customerUPIAdminConfirmDetails"
        );


    const amount =
        Number(
            item.amount ||
            0
        );


    if (details) {

        details.innerHTML = `

            <div>

                <span>
                    Booking
                </span>

                <strong>
                    ${escapeCustomerUPIAdminHtml(
            item.bookingId ||
            "-"
        )}
                </strong>

            </div>


            <div>

                <span>
                    Customer
                </span>

                <strong>
                    ${escapeCustomerUPIAdminHtml(
            item.customer ||
            "-"
        )}
                </strong>

            </div>


            <div>

                <span>
                    Amount
                </span>

                <strong>
                    ₹${amount.toLocaleString(
            "en-IN",
            {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2
            }
        )}
                </strong>

            </div>


            <div>

                <span>
                    Method
                </span>

                <strong>
                    ${escapeCustomerUPIAdminHtml(
            item.method ||
            "UPI"
        )}
                </strong>

            </div>


            <div
                class="reference"
            >

                <span>
                    UTR / Reference
                </span>

                <strong>
                    ${escapeCustomerUPIAdminHtml(
            item.utr ||
            item.upiReference ||
            "-"
        )}
                </strong>

            </div>

        `;

    }


    hideCustomerUPIAdminConfirmStatus();


    const button =
        document.getElementById(
            "customerUPIAdminConfirmBtn"
        );


    if (button) {

        button.disabled =
            false;


        button.innerHTML =
            "<span>✓</span> Verify & Record";

    }


    /*
     * IMPORTANT
     * -----------------------------------------------------
     * Do not depend only on CSS .active.
     *
     * Explicitly make the modal visible.
     */

    modal.style.display =
        "flex";


    modal.style.alignItems =
        "center";


    modal.style.justifyContent =
        "center";


    modal.style.visibility =
        "visible";


    modal.style.opacity =
        "1";


    modal.style.pointerEvents =
        "auto";


    modal.classList.add(
        "active"
    );


    modal.setAttribute(
        "aria-hidden",
        "false"
    );


    /*
     * Prevent dashboard scrolling behind modal.
     */

    document.body.style.overflow =
        "hidden";


    console.log(
        "[ADMIN UPI] Confirmation modal OPEN",
        {
            display:
                modal.style.display,

            className:
                modal.className,

            item:
                customerUPIAdminConfirmState.item
        }
    );

}

/* =========================================================
   CLOSE ADMIN UPI CONFIRMATION MODAL
   ========================================================= */

function closeCustomerUPIAdminConfirmModal() {

    if (
        customerUPIAdminConfirmState.processing
    ) {

        return;

    }


    const modal =
        document.getElementById(
            "customerUPIAdminConfirmModal"
        );


    if (modal) {

        modal.classList.remove(
            "active"
        );


        modal.style.display =
            "none";


        modal.style.visibility =
            "hidden";


        modal.style.opacity =
            "0";


        modal.style.pointerEvents =
            "none";


        modal.setAttribute(
            "aria-hidden",
            "true"
        );

    }


    document.body.style.overflow =
        "";


    customerUPIAdminConfirmState.item =
        null;

}


function showCustomerUPIAdminConfirmStatus(
    message,
    type
) {

    const element =
        document.getElementById(
            "customerUPIAdminConfirmStatus"
        );


    if (!element) {
        return;
    }


    element.hidden =
        false;


    element.className =
        "customerUPIAdminConfirmStatus " +
        (
            type ||
            "info"
        );


    element.textContent =
        message;

}


function hideCustomerUPIAdminConfirmStatus() {

    const element =
        document.getElementById(
            "customerUPIAdminConfirmStatus"
        );


    if (!element) {
        return;
    }


    element.hidden =
        true;

    element.textContent =
        "";

}


function escapeCustomerUPIAdminHtml(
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

/* =========================================================
   EXECUTE VERIFIED UPI PAYMENT
   ========================================================= */

async function executeCustomerUPIVerification() {

    const item =
        customerUPIAdminConfirmState.item;


    if (
        !item ||
        customerUPIAdminConfirmState.processing
    ) {

        return;

    }


    const paymentRecordId =
        String(
            item.paymentRecordId ||
            ""
        ).trim();


    if (!paymentRecordId) {

        showCustomerUPIAdminConfirmStatus(
            "Payment record ID is unavailable.",
            "error"
        );

        return;

    }


    const button =
        document.getElementById(
            "customerUPIAdminConfirmBtn"
        );


    customerUPIAdminConfirmState.processing =
        true;


    if (button) {

        button.disabled =
            true;

        button.innerHTML =
            "<span>⏳</span> Recording...";

    }


    showCustomerUPIAdminConfirmStatus(
        "Verifying and recording payment...",
        "loading"
    );


    try {

        const environment =
            typeof getPortalEnvironment ===
                "function"

                ? String(
                    getPortalEnvironment() ||
                    "LIVE"
                )
                    .trim()
                    .toUpperCase()

                : String(
                    window.DASHBOARD_ENV ||
                    "LIVE"
                )
                    .trim()
                    .toUpperCase();


        console.log(
            "[ADMIN UPI VERIFY] Request =",
            {
                environment:
                    environment,

                paymentRecordId:
                    paymentRecordId,

                bookingId:
                    item.bookingId,

                customer:
                    item.customer,

                amount:
                    item.amount,

                utr:
                    item.utr
            }
        );


        /*
         * IMPORTANT:
         *
         * Only paymentRecordId + environment are sent.
         *
         * sourceSheet/sourceRow must be resolved by
         * the server from the authoritative booking.
         */

        const result =
            await callPortalAPI(
                "verifyAndRecordCustomerUPIPayment",
                {

                    env:
                        environment,

                    paymentRecordId:
                        paymentRecordId

                }
            );


        console.log(
            "[ADMIN UPI VERIFY] Response =",
            result
        );


        if (
            !result ||
            result.success !== true
        ) {

            throw new Error(
                result?.error ||
                result?.message ||
                "Unable to verify and record payment."
            );

        }


        showCustomerUPIAdminConfirmStatus(
            "✓ Payment verified and recorded successfully.",
            "success"
        );


        if (button) {

            button.disabled =
                true;

            button.innerHTML =
                "<span>✓</span> Payment Recorded";

        }


        /*
         * Keep success visible briefly.
         */

        window.setTimeout(
            async function () {

                customerUPIAdminConfirmState.processing =
                    false;


                closeCustomerUPIAdminConfirmModal();


                /*
                 * Refresh the UPI queue using the
                 * existing public module.
                 */

                try {

                    if (
                        window.RanSanCustomerUPI &&
                        typeof window.RanSanCustomerUPI.refresh ===
                        "function"
                    ) {

                        await window.RanSanCustomerUPI.refresh();

                    }

                }
                catch (
                refreshError
                ) {

                    console.warn(
                        "[ADMIN UPI] Queue refresh skipped:",
                        refreshError
                    );

                }


                /*
                 * Refresh main dashboard booking data.
                 */

                try {

                    if (
                        typeof loadDashboard ===
                        "function"
                    ) {

                        loadDashboard();

                    }

                }
                catch (
                dashboardError
                ) {

                    console.warn(
                        "[ADMIN UPI] Dashboard refresh skipped:",
                        dashboardError
                    );

                }

            },
            1200
        );

    }

    catch (
    error
    ) {

        console.error(
            "[ADMIN UPI VERIFY]",
            error
        );


        customerUPIAdminConfirmState.processing =
            false;


        if (button) {

            button.disabled =
                false;

            button.innerHTML =
                "<span>✓</span> Verify & Record";

        }


        showCustomerUPIAdminConfirmStatus(
            error?.message ||
            "Unable to verify this payment.",
            "error"
        );

    }

}

