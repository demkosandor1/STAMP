// ./js/stampUtils.js
// Központi segédfüggvények - file://, localhost és 192.168.1.83 IP címről is működik

window.Stamp = (function () {
    // TESZT MÓD KAPCSOLÓ:
    // true  = A HTML oldalak külön-külön, bejelentkezés nélkül is megnyithatók tesztelésre
    // false = Éles működés (token hiányában visszairányít a loginpage.html-re)
    const TEST_MODE = true;

    // Backend alap URL automatikus kiválasztása az aktuális megnyitási mód alapján
    function getBaseUrl() {
        const host = window.location.hostname;
        if (host === "192.168.1.83") {
            return "https://192.168.1";
        }
        // localhost vagy file:// (üres host) esetén
        return "https://localhost:7231/stamp";
    }

    function parseJwt(token) {
        if (!token) return null;
        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(
                window.atob(base64)
                    .split('')
                    .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                    .join('')
            );
            return JSON.parse(jsonPayload);
        } catch (e) {
            console.error("Hibás JWT token:", e);
            return null;
        }
    }

    function getTokenUser() {
        return getToken("userName");
    }

    function getToken(key) {
        const token = sessionStorage.getItem("token");
        let payload = token ? parseJwt(token) : null;

        // Ha nincs bejelentkezve, de TESZT MÓDBAN vagyunk, teszt adatokat adunk vissza
        if (!payload && TEST_MODE) {
            payload = {
                usr_id: "1",
                usr_name: "teszt_admin",
                usr_longname: "Teszt Adminisztrátor",
                usr_rank: "32",
                usr_expire: "600"
            };
        }

        if (!payload) return null;
        if (!key) return token || "TEST_TOKEN";

        // Egységesített mezőkezelés (kezelve a régi és az új backend kulcsneveket is)
        const data = {
            userId:       payload.usr_id ?? payload.token_usr_id ?? payload.sub,
            userName:     payload.usr_name ?? payload.token_usr_name ?? payload.unique_name,
            userLongname: payload.usr_longname ?? payload.token_usr_longname ?? payload.given_name,
            userRank:     Number(payload.usr_rank ?? payload.token_usr_rank ?? 0),
            userExpire:   Number(payload.usr_expire ?? 0)
        };

        return data[key] ?? payload[key] ?? null;
    }

    // Fejlécek összeállítása (tartalmazza a JWT tokent, ha van)
    function getHeaders() {
        const token = sessionStorage.getItem("token");
        const headers = { "Content-Type": "application/json" };
        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }
        return headers;
    }

    return {
        TEST_MODE,
        getBaseUrl,
        parseJwt,
        getTokenUser,
        getToken,
        getTokenValue: getToken, // Alias a permissions.js kompatibilitásához
        getHeaders
    };
})();
