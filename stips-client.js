// STIPS frontend-to-PHP bridge.
// Student authentication uses the existing auth.php endpoint and its CSRF-protected session.
(function () {
    "use strict";

    const csrfMeta = document.querySelector('meta[name="stips-csrf"]');
    let csrfToken = csrfMeta ? (csrfMeta.getAttribute("content") || "") : "";

    function setCsrfToken(token) {
        if (typeof token !== "string" || !token) return;
        csrfToken = token;
        if (csrfMeta) {
            csrfMeta.setAttribute("content", csrfToken);
        }
    }

    async function parseJsonResponse(response) {
        const text = await response.text();
        if (!text) return null;
        try {
            return JSON.parse(text);
        } catch (error) {
            return { ok: false, message: "The server returned an unexpected response." };
        }
    }

    async function fetchJson(url, options) {
        const config = Object.assign({ credentials: "same-origin" }, options || {});
        const headers = new Headers(config.headers || {});
        headers.set("Accept", "application/json");
        headers.set("X-Requested-With", "XMLHttpRequest");
        config.headers = headers;

        let response;
        try {
            response = await fetch(url, config);
        } catch (networkError) {
            throw new Error("Unable to reach the PHP server. Check that it is running and try again.");
        }

        const data = await parseJsonResponse(response);
        return { response, data };
    }

    async function request(url, options) {
        const result = await fetchJson(url, options);
        const response = result.response;
        const data = result.data;

        if (!response.ok || !data || data.ok === false) {
            const error = new Error(data && data.message
                ? data.message
                : "The request could not be completed.");
            error.status = response.status;
            error.data = data;
            throw error;
        }

        if (data.csrf) {
            setCsrfToken(data.csrf);
        }
        return data;
    }

    function postForm(url, fields) {
        const body = new URLSearchParams();
        Object.keys(fields || {}).forEach((key) => {
            const value = fields[key];
            body.set(key, value === null || value === undefined ? "" : String(value));
        });

        // The session-bound token is attached to every form POST.
        if (csrfToken) {
            body.set("csrf", csrfToken);
        }

        return request(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
            },
            body: body.toString()
        });
    }

    async function getSession() {
        const result = await fetchJson("auth.php?action=session", { method: "GET" });
        const response = result.response;
        const data = result.data;

        if (!response.ok || !data) {
            const error = new Error(data && data.message
                ? data.message
                : "Unable to check the current session.");
            error.status = response.status;
            error.data = data;
            throw error;
        }

        // auth.php returns a valid guest or account token even when no one is signed in.
        if (data.csrf) {
            setCsrfToken(data.csrf);
        }
        return data;
    }

    function login(identifier, password) {
        return postForm("auth.php?action=login", {
            identifier: identifier,
            password: password
        });
    }

    function logout() {
        return postForm("auth.php?action=logout", {});
    }

    // Proware Staff authentication uses its own endpoint and its own session key.
    async function getStaffSession() {
        const result = await fetchJson("staff-auth.php?action=session", { method: "GET" });
        const response = result.response;
        const data = result.data;

        if (!response.ok || !data) {
            const error = new Error(data && data.message
                ? data.message
                : "Unable to check the current staff session.");
            error.status = response.status;
            error.data = data;
            throw error;
        }

        if (data.csrf) {
            setCsrfToken(data.csrf);
        }
        return data;
    }

    function staffLogin(identifier, password) {
        return postForm("staff-auth.php?action=login", {
            identifier: identifier,
            password: password
        });
    }

    function staffLogout() {
        return postForm("staff-auth.php?action=logout", {});
    }

    window.StipsClient = Object.freeze({
        getCsrfToken: function () {
            return csrfToken;
        },
        request: request,
        postForm: postForm,
        getSession: getSession,
        login: login,
        logout: logout,
        getStaffSession: getStaffSession,
        staffLogin: staffLogin,
        staffLogout: staffLogout,
        authReady: true
    });
})();
