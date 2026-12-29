// ./js/products_tags.js

const userId       = Stamp.getToken("userId");
const userName     = Stamp.getToken("userName");
const userLongName = Stamp.getToken("userLongname");
const userRank     = Number(Stamp.getToken("userRank"));

// URL paraméterek kiolvasása
const urlParams = new URLSearchParams(window.location.search);
const itemId = Number(urlParams.get("id"));
const itemName = urlParams.get("name") || "";
const mode = urlParams.get("mode") || "edit";

// Jogosultság meghatározása:
// usr_rank < 1 -> semmit sem láthat (0: Vendég, -1: Letiltott)
// usr_rank = 1 -> readonly
// usr_rank >= 2 -> csak új felvitel (mode === "new") esetén szerkeszthető
// usr_rank >= 4 -> mindig szerkeszthető
// usr_rank >= 8 -> a Rejtett (T) oszlop is látszik és pipálható
const canView = userRank >= 1;
const isEditable = (userRank >= 4) || (userRank >= 2 && mode === "new");
const canEditHidden = userRank >= 8;

let popupTimer = null;

// Saját felugró ablak (modal), ami 3 mp után magától eltűnik
function showMessage(text, isError = false) {
    let overlay = document.getElementById("customPopupOverlay");

    // Ha még nem létezik a felugró ablak a DOM-ban, létrehozzuk
    if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "customPopupOverlay";
        Object.assign(overlay.style, {
            position: "fixed",
            top: "0",
            left: "0",
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0, 0, 0, 0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: "9999"
        });

        const box = document.createElement("div");
        box.id = "customPopupBox";
        Object.assign(box.style, {
            backgroundColor: "#fff",
            padding: "20px 32px",
            borderRadius: "8px",
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.25)",
            fontSize: "16px",
            fontWeight: "bold",
            textAlign: "center",
            maxWidth: "400px"
        });

        overlay.appendChild(box);
        document.body.appendChild(overlay);
    }

    const box = document.getElementById("customPopupBox");
    box.textContent = text;
    box.style.color = isError ? "#c0392b" : "#27ae60";
    box.style.border = isError ? "2px solid #c0392b" : "2px solid #27ae60";
    overlay.style.display = "flex";

    if (popupTimer) {
        clearTimeout(popupTimer);
    }

    // 3 másodperc (3000 ms) múlva automatikusan eltűnik
    popupTimer = setTimeout(() => {
        overlay.style.display = "none";
    }, 3000);
}

// Közös segédfüggvény a backend hívásokhoz a Stamp modul használatával
async function sendQuery(queryKey, parameters) {
    const url = `${Stamp.getBaseUrl()}/Users`; 

    // Automatikusan hozzáadjuk a @token_usr_id paramétert minden kéréshez
    const fullParameters = [
        { name: "@token_usr_id", value: Number(userId) },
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
        const errorText = await response.text();
        throw new Error(`Szerver hiba (${response.status}): ${errorText}`);
    }

    return await response.json();
}

// 1. Adatok lekérése a backendtől
async function loadItemTags(targetItemId, itagHidden = 0) {
    if (!canView) return;

    // Ha rank >= 8, -1 értékkel az összes (rejtett és nem rejtett) sort is lekérjük
    const hiddenFilter = canEditHidden ? -1 : Number(itagHidden);

    const parameters = [
        { name: "@item_id",     value: Number(targetItemId) },
        { name: "@itag_hidden", value: hiddenFilter }
    ];

    try {
        const data = await sendQuery("ITEM_TAGS_SELECT", parameters);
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
        tr.dataset.itagId = row.itag_id;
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

    const rows = document.querySelectorAll("#tagsTable tbody tr[data-itag-id]");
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
                itag_id: Number(tr.dataset.itagId),
                lbl_id: Number(tr.dataset.lblId),
                itag_value: currentValue,
                itag_hidden: currentHidden
            });
        }
    });

    if (modifiedTags.length === 0) {
        showMessage("Nem történt módosítás.");
        return;
    }

    const parameters = [
        { name: "@item_id",   value: Number(itemId) },
        { name: "@json_data", value: JSON.stringify(modifiedTags) }
    ];

    try {
        
        
        await sendQuery("ITEM_TAGS_UPDATE", parameters);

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
const itemNameHeader = document.getElementById("itemNameHeader");

if (!canView) {
    const editContainer = document.querySelector(".edit-container");
    if (editContainer) {
        editContainer.innerHTML = '<h2>Nincs jogosultságod az oldal megtekintéséhez!</h2><p style="color: red;">Vendég vagy letiltott fiókkal ez a felület nem érhető el.</p><div class="actions"><a href="./products.html" id="cancelButton">Vissza</a></div>';
    }
} else {
    document.getElementById("saveTagsBtn").addEventListener("click", saveModifiedTags);

    if (itemId && !isNaN(itemId)) {
        itemNameHeader.textContent = itemName ? `${itemName} (Termék ID: ${itemId})` : `Termék ID: ${itemId}`;
        loadItemTags(itemId, 0);
    } else {
        itemNameHeader.textContent = "Hiányzó termék azonosító!";
    }
}
