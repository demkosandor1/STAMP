const token = sessionStorage.getItem("token");
const userId       = Stamp.getToken("userId");
const userName     = Stamp.getToken("userName");
const userLongName = Stamp.getToken("userLongname");
const userRank     = Number(Stamp.getToken("userRank"));

// Jogosultságok
const canViewClients  = userRank >= 1;
const canCreateClient = userRank >= 2;
const canRenameClient = userRank >= 4;

// Üres tömb létrehozása a táblázathoz
let clients = [];
const clientsTable = document.getElementById("clientsTable");

// Edit button és panel elemek
const editButton = document.getElementById("editButton");
const editPanel = document.getElementById("editPanel");
const editForm = document.getElementById("editForm");
const clientName = document.getElementById("clientName");
const cancelButton = document.getElementById("cancelButton");
const newClientButton = document.getElementById("newClientButton");
const editPanelTitle = document.getElementById("editPanelTitle");
const nameSaveButton = document.getElementById("nameSaveButton");
let editingClientId = null;

let popupTimer = null;

// Saját felugró ablak (modal), ami 3 mp után magától eltűnik
function showMessage(text, isError = false) {
    let overlay = document.getElementById("customPopupOverlay");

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

    popupTimer = setTimeout(() => {
        overlay.style.display = "none";
    }, 5000);
}

// Vendég és letiltott nem láthat semmit
if (!canViewClients) {
    const mainContainer = document.querySelector(".clients-container");
    if (mainContainer) {
        mainContainer.innerHTML = '<h2>Nincs jogosultságod az oldal megtekintéséhez!</h2><p id="message" style="color: red;">Vendég vagy letiltott fiókkal ez a felület nem érhető el.</p>';
    }
} else {
    if (!canCreateClient && newClientButton) {
        newClientButton.hidden = true;
    }
    if (!canRenameClient && editButton) {
        editButton.textContent = "Megtekintés";
    }

    // Új ügyfél gomb
    newClientButton.addEventListener("click", function () {
        if (!canCreateClient) return;

        editingClientId = null;
        editForm.reset();
        clientsTable.querySelectorAll("tr").forEach(function (row) {
            row.querySelector("input").checked = false;
            row.querySelector(".renameButton").hidden = true;
        });
        editButton.hidden = true;
        editPanelTitle.textContent = "Új ügyfél rögzítése";
        nameSaveButton.textContent = "Rögzítés";
        editPanel.hidden = false;
        clientName.focus({ preventScroll: true });
        editPanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });

    // Radiobutton eseménykezelő
    clientsTable.addEventListener("change", function () {
        const selectedClient = document.querySelector(
            'input[name="selectedClient"]:checked'
        );
        editButton.hidden = selectedClient === null;
        clientsTable.querySelectorAll("tr").forEach(function (row) {
            const radio = row.querySelector("input");
            const renameButton = row.querySelector(".renameButton");
            renameButton.hidden = !(radio.checked && canRenameClient);
        });
        closeNamePanel();
    });

    // Keresősáv
    const searchInput = document.getElementById("searchInput");
    searchInput.addEventListener("input", function () {
        const searchValue = searchInput.value.toLowerCase().trim();
        const rows = clientsTable.querySelectorAll("tr");
        rows.forEach(function (row) {
            const id = row.cells[0].textContent;
            const name = row.cells[1].textContent.toLowerCase();
            if (id.includes(searchValue) || name.includes(searchValue)) {
                row.hidden = false;
            } else {
                row.hidden = true;
                const radio = row.querySelector("input");
                if (radio.checked) {
                    radio.checked = false;
                    editButton.hidden = true;
                    row.querySelector(".renameButton").hidden = true;
                    closeNamePanel();
                }
            }
        });
    });

    // Client id átadás edit html url-be
    editButton.addEventListener("click", function () {
        const selectedClient = document.querySelector(
            'input[name="selectedClient"]:checked'
        );
        if (selectedClient !== null) {
            const clientId = selectedClient.value;
            const clientName = selectedClient.dataset.name;
            window.location.href = `./client_tags.html?id=${clientId}&name=${encodeURIComponent(clientName)}&mode=edit`;
        }
    });

    // Mégse gomb
    cancelButton.addEventListener("click", closeNamePanel);

    editForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        
        const idToSave = editingClientId !== null ? editingClientId : 0;
        const nameToSave = clientName.value.trim();

        if (!nameToSave) return; // Üres nevet ne mentsünk
        if (idToSave === 0 && !canCreateClient) return;
        if (idToSave > 0 && !canRenameClient) return;
        await getClients({ cli_id: idToSave, cli_name: nameToSave });
    });
    // Ügyfelek betöltése oldalbetöltéskor (itt nem kell await, mert a függvény belül kezeli a kirajzolást)
   getClients();
}// Ügyfelek lekérése / mentése a backendről
async function getClients(params) {
    if (!canViewClients) return;

    let requestData;
    const isSetOperation = params && params !== 0 && Object.keys(params).length > 0;

    if (isSetOperation) {
        requestData = {
            queryKey: "CLIENT_SET",
            parameters: [
                { name: "@token_usr_id", value: Number(userId) },
                { name: "@cli_id", value: Number(params.cli_id) },
                { name: "@cli_name", value: params.cli_name }
            ]
        };
    } else {
        requestData = {
            queryKey: "CLIENT_LIST",
            parameters: [
                { name: "@token_usr_id", value: Number(userId) },
                { name: "@cli_id", value: Number("0") }
            ]
        };
    }

    const apiUrl = `${Stamp.getBaseUrl()}/Users`;
   
    try {
        const response = await fetch(apiUrl, {
            method: "POST",
            headers: Stamp.getHeaders(),
            body: JSON.stringify(requestData)
        });
        const responseText = await response.text();
        console.log("responseText:", responseText);

        if (response.ok) {
            if (isSetOperation) {
                const isNewClient = Number(params.cli_id) === 0;
                const savedName = params.cli_name;
                closeNamePanel();
                await getClients(); 
                // Csak az új ügyfél nevének rögzítése után irányít át
                if (isNewClient) {
                    const createdClient = clients.find(c => c.cli_name === savedName);
                    if (createdClient) {
                        window.location.href = `./client_tags.html?id=${createdClient.cli_id}&name=${encodeURIComponent(createdClient.cli_name)}&mode=new`;
                    }
                } else {
                    showMessage("Ügyfél neve sikeresen módosítva!");
                }
            } else {
                clients = JSON.parse(responseText);
                loadClients();
            }
        } else {
            console.error("Szerver hiba:", response.status, responseText);
            const lowerText = responseText.toLowerCase();
            if (lowerText.includes("duplicate") || lowerText.includes("1062")) {
                showMessage("Hiba: Már létezik ilyen nevű ügyfél!", true);
            } else {
                let cleanMsg = responseText;
                try {
                    const parsed = JSON.parse(responseText);
                    if (parsed && parsed.error) cleanMsg = parsed.error;
                } catch (_) {}
                showMessage(`Hiba (${response.status}): ${cleanMsg}`, true);
            }
        }
    } catch (error) {
        console.error("Kapcsolódási hiba:", error.message || error);
        showMessage("Kapcsolódási hiba történt!", true);
    }
}

// Táblázat generálása
function loadClients() {
    clientsTable.innerHTML = "";
    clients.forEach(function (client) {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td></td>
            <td></td>
            <td>
                <input type="radio" name="selectedClient">
                <button type="button" class="renameButton" hidden>
                    Név módosítása
                </button>
            </td>
        `;
        row.cells[0].textContent = client.cli_id;
        row.cells[1].textContent = client.cli_name;
        const radio = row.querySelector("input");
        radio.value = client.cli_id;
        radio.dataset.name = client.cli_name;
        const renameButton = row.querySelector(".renameButton");

        // Névmódosítás gomb
        renameButton.addEventListener("click", function () {
            if (!canRenameClient) return;

            editingClientId = Number(client.cli_id);
            clientName.value = client.cli_name;
            editPanelTitle.textContent = "Ügyfél nevének módosítása";
            nameSaveButton.textContent = "Mentés";
            editPanel.hidden = false;
            clientName.focus({ preventScroll: true });
            editPanel.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
        clientsTable.appendChild(row);
    });
}

// Szerkesztőpanel bezárása
function closeNamePanel() {
    editPanel.hidden = true;
    editForm.reset();
    editingClientId = null;
}
