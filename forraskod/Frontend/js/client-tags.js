// ./js/client-tags.js

// Közös segédfüggvény a backend hívásokhoz a Stamp modul használatával
async function sendQuery(queryKey, parameters) {
    const url = `${Stamp.getBaseUrl()}/Users`; 
    const userId = Stamp.getToken("userId");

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
        throw new Error(`Szerver hiba: ${response.status}`);
    }

    return await response.json();
}

// 1. Adatok lekérése a backendtől
async function loadClientTags(cliId = 1, ctagHidden = 1) {
    const parameters = [
        { name: "@cli_id",      value: Number(cliId) },
        { name: "@ctag_hidden", value: Number(ctagHidden) }
    ];

    try {
        const data = await sendQuery("CLIENT_TAGS_SELECT", parameters);
        renderTagsTable(data);
    } catch (err) {
        console.error("Hiba az adatok betöltésekor:", err);
        alert(err.message);
    }
}

// 2. Táblázat kirajzolása
function renderTagsTable(data) {
    const tbody = document.querySelector("#tagsTable tbody");
    tbody.innerHTML = "";

    if (!Array.isArray(data) || data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="3">Nincs megjeleníthető adat.</td></tr>';
        return;
    }

    data.forEach(row => {
        const tr = document.createElement("tr");
        tr.dataset.ctagId = row.ctag_id;

        const tdLabel = document.createElement("td");
        tdLabel.textContent = row.cimke;

        const tdValue = document.createElement("td");
        const input = document.createElement("input");
        input.type = "text";
        input.className = "tag-value-input";
        input.value = row.ertek ?? "";
        input.dataset.original = row.ertek ?? "";
        tdValue.appendChild(input);

        const tdHidden = document.createElement("td");
        tdHidden.textContent = Number(row.T) === 1 ? "Igen" : "Nem";

        tr.append(tdLabel, tdValue, tdHidden);
        tbody.appendChild(tr);
    });
}

// 3. Módosított adatok összegyűjtése és mentése
async function saveModifiedTags() {
    const rows = document.querySelectorAll("#tagsTable tbody tr[data-ctag-id]");
    const modifiedTags = [];

    rows.forEach(tr => {
        const input = tr.querySelector(".tag-value-input");
        const currentValue = input.value;
        const originalValue = input.dataset.original;

        if (currentValue !== originalValue) {
            modifiedTags.push({
                ctag_id: Number(tr.dataset.ctagId),
                ctag_value: currentValue
            });
        }
    });

    if (modifiedTags.length === 0) {
        alert("Nem történt módosítás.");
        return;
    }

    const parameters = [
        { name: "@json_data", value: JSON.stringify(modifiedTags) }
    ];

    try {
        await sendQuery("CLIENT_TAGS_VALUE_UPDATE", parameters);

        // Sikeres mentés után frissítjük az alapértelmezett értéket
        rows.forEach(tr => {
            const input = tr.querySelector(".tag-value-input");
            input.dataset.original = input.value;
        });

        alert("Sikeres mentés!");
    } catch (err) {
        console.error("Hiba a mentés során:", err);
        alert(err.message);
    }
}

// 4. Eseménykezelők bekötése
document.getElementById("loadTagsBtn").addEventListener("click", () => {
    const cliIdInput = document.getElementById("cliIdInput").value;
    
    if (cliIdInput === "" || isNaN(cliIdInput)) {
        alert("Kérlek, adj meg egy érvényes ügyfél ID-t!");
        return;
    }

    loadClientTags(Number(cliIdInput), 1);
});

document.getElementById("saveTagsBtn").addEventListener("click", saveModifiedTags);
