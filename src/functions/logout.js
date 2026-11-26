/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import { revokeSession } from "../lib/session";
import toast from "react-hot-toast";

export const handleLogout = (props) => {
    try {
        // Ends the session on the server before the refresh token is cleared locally
        revokeSession();
        const interval_id = window.setInterval(function () { }, Number.MAX_SAFE_INTEGER);
        for (let i = 1; i < interval_id; i++) {
            window.clearInterval(i);
        }
        sessionStorage.clear();
        if (localStorage.getItem('rememberUser') == 'true') {
            var email = localStorage.getItem('email');
            var rememberUser = localStorage.getItem('rememberUser');
            localStorage.clear();
            localStorage.setItem('email', email)
            localStorage.setItem('rememberUser', rememberUser)
        } else {
            localStorage.clear()
        }

        localStorage.setItem('idUser', null);
        if (localStorage.getItem('showAs') !== 'null') {
            localStorage.setItem('showAs', 1);
        }
    } catch (err) {
        toast.error(('An error occurred: ') + err);
    }
};

