// ./js/stampUtils.js
// Központi segédfüggvények - file://, localhost és 192.168.1.83 IP címről is működik

window.Stamp = (function () 
{
    // TESZT MÓD KAPCSOLÓ:
    // true  = A HTML oldalak külön-külön, bejelentkezés nélkül is megnyithatók tesztelésre
    // false = Éles működés (token hiányában visszairányít a loginpage.html-re)
    const TEST_MODE = false;
    let popupTimer = null;

    // Backend alap URL automatikus kiválasztása az aktuális megnyitási mód alapján
    function getBaseUrl() {
        const host = window.location.hostname || "localhost";
        return `http://${host}:5108/stamp`;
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
            userExpire:   Number(payload.usr_expire ?? 0),
            userPhone:    payload.usr_phone ?? payload.token_usr_phone ,
            userReminder: payload.usr_pwd_reminder ?? payload.token_usr_pwd_reminder  ,
            userEmail   : payload.usr_pwd_email ?? payload.token_email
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

    function getPermissions() {
        const userRank = Number(getToken("userRank") ?? 0);
        return {
            userRank,
            canView:   userRank >= 1,
            canCreate: userRank >= 2,
            canRename: userRank >= 4
        };
    }
    function genRandom(length = 20) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
}

function showMessage(text, isError = false) {

    let overlay = document.getElementById("customPopupOverlay");

    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "customPopupOverlay";

        const box = document.createElement("div");
        box.id = "customPopupBox";

        overlay.appendChild(box);
        document.body.appendChild(overlay);
    }

    const box = document.getElementById("customPopupBox");

    box.textContent = text;
    box.classList.toggle("popup-error", isError);

    overlay.hidden = false;

    if (popupTimer) {
        clearTimeout(popupTimer);
    }

    popupTimer = setTimeout(() => {
        overlay.hidden = true;
    }, 2000);

}

    async function sendQuery(queryKey, parameters) {
        const url = `${Stamp.getBaseUrl()}/Users`; 
        const currentUserId = Number(getToken("userId") ?? 0);

        // Automatikusan hozzáadjuk a @token_usr_id paramétert minden kéréshez
        const fullParameters = [
            { name: "@token_usr_id", value: currentUserId },
            ...parameters
        ];

        const response = await fetch(url, {
            method: "POST",
            headers: Stamp.getHeaders(),
            body: JSON.stringify({ queryKey, parameters: fullParameters })
        });

        if (response.status === 401) {
            throw new Error("Lejárt vagy érvénytelen token (401). Jelentkezz be újra!");
        }

        if (!response.ok) {
            throw new Error("Szerveroldali hiba történt!");
        }
        return await response.json();
    }

    // Közös címkekezelő (client_tags és product_tags oldalhoz)
    function initTagManager(config) {
        const {
            selectQuery,
            updateQuery,
            parentIdParam,
            prefix,
            headerId,
            defaultLabel,
            missingIdText
        } = config;

        const idField     = `${prefix}_id`;
        const valueField  = `${prefix}_value`;
        const hiddenField = `${prefix}_hidden`;

        // URL paraméterek kiolvasása
        const urlParams  = new URLSearchParams(window.location.search);
        const entityId   = Number(urlParams.get("id"));
        const entityName = urlParams.get("name") || "";
        const mode       = urlParams.get("mode") || "edit";

        const isEditable = (userRank >= 4) || (userRank >= 2 && mode === "new");

        // 1. Adatok lekérése a backendtől
        async function loadTags(targetId, hiddenVal = 0) {
            if (!canView) return;

            // Ha rank >= 8, -1 értékkel az összes (rejtett és nem rejtett) sort is lekérjük
            const hiddenFilter = canEditHidden ? -1 : Number(hiddenVal);

            const parameters = [
                { name: parentIdParam,     value: Number(targetId) },
                { name: `@${hiddenField}`, value: hiddenFilter }
            ];

            try {
                const data = await sendQuery(selectQuery, parameters);
                renderTagsTable(data);
            } catch (err) {
                console.error("Hiba az adatok betöltésekor:", err);
                showMessage(err.message, true);
            }
        }

        // 2. Táblázat kirajzolása
        function renderTagsTable(data) {
            const tbody = document.querySelector("#tagsTable tbody");
            const saveBtn = document.getElementById("saveTagsBtn");
            const hiddenHeader = document.querySelector("#tagsTable thead th:nth-child(4)");
            tbody.innerHTML = "";

            // A Rejtett (T) oszlop fejléce csak rank >= 8 esetén látszódjon
            if (hiddenHeader) {
                hiddenHeader.hidden = !canEditHidden;
            }

            saveBtn.hidden = !isEditable;

            const colSpanCount = canEditHidden ? 4 : 3;

            if (!Array.isArray(data) || data.length === 0) {
                tbody.innerHTML = `<tr><td colspan="${colSpanCount}">Nincs megjeleníthető adat.</td></tr>`;
                saveBtn.hidden = true;
                return;
            }

            data.forEach(row => {
                const tr = document.createElement("tr");
                tr.dataset.tagId = row[idField];
                tr.dataset.lblId = row.lbl_id;

                const tdLblId = document.createElement("td");
                tdLblId.textContent = row.lbl_id ?? "";

                const tdLabel = document.createElement("td");
                tdLabel.textContent = row.cimke;

                const tdValue = document.createElement("td");
                const input = document.createElement("input");
                input.type = "text";
                input.className = "tag-value-input";
                input.value = row.ertek ?? "";
                input.dataset.original = row.ertek ?? "";
                input.readOnly = !isEditable;
                tdValue.appendChild(input);

                tr.append(tdLblId, tdLabel, tdValue);

                // A Rejtett (T) oszlop csak rank >= 8 esetén jelenik meg, pipálható formában
                if (canEditHidden) {
                    const tdHidden = document.createElement("td");
                    const isHiddenVal = Number(row.T) === 1 ? 1 : 0;

                    const checkbox = document.createElement("input");
                    checkbox.type = "checkbox";
                    checkbox.className = "tag-hidden-input";
                    checkbox.checked = isHiddenVal === 1;
                    checkbox.dataset.original = String(isHiddenVal);

                    tdHidden.appendChild(checkbox);
                    tr.appendChild(tdHidden);
                }

                tbody.appendChild(tr);
            });
        }

        // 3. Módosított adatok összegyűjtése és mentése
        async function saveModifiedTags() {
            if (!canView || !isEditable) {
                return;
            }

            const rows = document.querySelectorAll("#tagsTable tbody tr[data-tag-id]");
            const modifiedTags = [];

            rows.forEach(tr => {
                const input = tr.querySelector(".tag-value-input");
                const currentValue = input.value;
                const originalValue = input.dataset.original;

                const hiddenCheckbox = tr.querySelector(".tag-hidden-input");
                const currentHidden = hiddenCheckbox ? (hiddenCheckbox.checked ? 1 : 0) : 0;
                const originalHidden = hiddenCheckbox ? Number(hiddenCheckbox.dataset.original) : 0;

                const valueChanged = currentValue !== originalValue;
                const hiddenChanged = canEditHidden && (currentHidden !== originalHidden);

                if (valueChanged || hiddenChanged) {
                    modifiedTags.push({
                        [idField]:     Number(tr.dataset.tagId),
                        lbl_id:        Number(tr.dataset.lblId),
                        [valueField]:  currentValue,
                        [hiddenField]: currentHidden
                    });
                }
            });

            if (modifiedTags.length === 0) {
                showMessage("Nem történt módosítás.");
                return;
            }

            const parameters = [
                { name: parentIdParam, value: Number(entityId) },
                { name: "@json_data",  value: JSON.stringify(modifiedTags) }
            ];

            try {
                await sendQuery(updateQuery, parameters);

                // Sikeres mentés után frissítjük az alapértelmezett értéket
                rows.forEach(tr => {
                    const input = tr.querySelector(".tag-value-input");
                    input.dataset.original = input.value;

                    const hiddenCheckbox = tr.querySelector(".tag-hidden-input");
                    if (hiddenCheckbox) {
                        hiddenCheckbox.dataset.original = hiddenCheckbox.checked ? "1" : "0";
                    }
                });

                showMessage("Sikeres mentés!");
            } catch (err) {
                console.error("Hiba a mentés során:", err);
                showMessage(err.message, true);
            }
        }

        // 4. Eseménykezelők bekötése és oldal inicializálása
        const nameHeader = document.getElementById(headerId);

        if (!canView) {
            nameHeader.textContent = "Nincs jogosultságod az oldal megtekintéséhez!";

            document.getElementById("tagsTable").hidden = true;
            document.getElementById("saveTagsBtn").hidden = true;

            const message = document.getElementById("message");
            message.textContent = "Ez a felület nem érhető el.";
            message.classList.add("error-message");
        } else {
            document.getElementById("saveTagsBtn")
                .addEventListener("click", saveModifiedTags);

            if (entityId && !isNaN(entityId)) {
                nameHeader.textContent = entityName
                    ? `${entityName} (ID: ${entityId})`
                    : `${defaultLabel} ${entityId}`;

                loadTags(entityId, 0);
            } else {
                nameHeader.textContent = missingIdText;
            }
        }
    }

    return {
        TEST_MODE,
        getBaseUrl,
        parseJwt,
        getTokenUser,
        getToken,
        getTokenValue: getToken, // Alias a permissions.js kompatibilitásához
        getHeaders,
        getPermissions,
        genRandom,
        showMessage,
        sendQuery,
        initTagManager
    };
})();

Object.defineProperties(window, {
    userRank:      { get: () => Number(Stamp.getToken("userRank") ?? 0) },
    canView:       { get: () => userRank >= 1 },
    canCreate:     { get: () => userRank >= 2 },
    canRename:     { get: () => userRank >= 4 },
    canDelete:     { get: () => userRank >= 8 },
    canEditHidden: { get: () => userRank >= 8 },

    // Szolgáltatások (services.js) jogosultságai
    canViewServices:  { get: () => userRank >= 2 },
    canCreateService: { get: () => userRank >= 2 },
    canEditService:   { get: () => userRank >= 4 },
    canDeleteService: { get: () => userRank >= 8 },

    // Munkatársak (workers.js) jogosultságai
    canViewWorkers:   { get: () => userRank >= 2 },
    canCreateWorker:  { get: () => userRank >= 2 },
    canEditWorker:    { get: () => userRank >= 4 },
    canDeleteWorker:  { get: () => userRank >= 8 }
});
