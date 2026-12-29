const token = sessionStorage.getItem("token");
const userId       = Stamp.getToken("userId");
const userName     = Stamp.getToken("userName");
const userLongName = Stamp.getToken("userLongname");
const userRank     = Number(Stamp.getToken("userRank"));

// Jogosultságok
const canViewItems  = userRank >= 1;
const canCreateItem = userRank >= 2;
const canRenameItem = userRank >= 4;

// Üres tömbök létrehozása a táblázathoz és az ügyfélválasztóhoz
let items = [];
const itemsTable = document.getElementById("itemsTable");

// Edit button és panel elemek
const editButton = document.getElementById("editButton");
const editPanel = document.getElementById("editPanel");
const editForm = document.getElementById("editForm");
const itemName = document.getElementById("itemName");
const cancelButton = document.getElementById("cancelButton");
const newItemButton = document.getElementById("newItemButton");
const editPanelTitle = document.getElementById("editPanelTitle");
const nameSaveButton = document.getElementById("nameSaveButton");
let editingItemId = null;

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
    }, 3000);
}

// Vendég és letiltott nem láthat semmit
if (!canViewItems) {
    const mainContainer = document.querySelector(".products-container");
    if (mainContainer) {
        mainContainer.innerHTML = '<h2>Nincs jogosultságod az oldal megtekintéséhez!</h2><p id="message" style="color: red;">Vendég vagy letiltott fiókkal ez a felület nem érhető el.</p>';
    }
} else {
    if (!canCreateItem && newItemButton) {
        newItemButton.hidden = true;
    }
    if (!canRenameItem && editButton) {
        editButton.textContent = "Megtekintés";
    }

    // Új termék gomb
    newItemButton.addEventListener("click", function () {
        if (!canCreateItem) return;

        editingItemId = null;
        editForm.reset();
        itemsTable.querySelectorAll("tr").forEach(function (row) {
            row.querySelector("input").checked = false;
            row.querySelector(".renameButton").hidden = true;
        });
        editButton.hidden = true;
        editPanelTitle.textContent = "Új termék rögzítése";
        nameSaveButton.textContent = "Rögzítés";
        editPanel.hidden = false;
        itemName.focus();
        editPanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });

    // Radiobutton eseménykezelő
    itemsTable.addEventListener("change", function () {
        const selectedItem = document.querySelector(
            'input[name="selectedItem"]:checked'
        );
        editButton.hidden = selectedItem === null;
        itemsTable.querySelectorAll("tr").forEach(function (row) {
            const radio = row.querySelector("input");
            const renameButton = row.querySelector(".renameButton");
            renameButton.hidden = !(radio.checked && canRenameItem);
        });
        closeNamePanel();
    });

    // Keresősáv
    const searchInput = document.getElementById("searchInput");
    searchInput.addEventListener("input", function () {
        const searchValue = searchInput.value.toLowerCase().trim();
        const rows = itemsTable.querySelectorAll("tr");
        rows.forEach(function (row) {
            const id = row.cells[0].textContent;
            const name = row.cells[1].textContent.toLowerCase();
            if (id.includes(searchValue) || name.includes(searchValue) || cliName.includes(searchValue)) {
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

    // Item id átadás product_tags.html url-be
    editButton.addEventListener("click", function () {
        const selectedItem = document.querySelector(
            'input[name="selectedItem"]:checked'
        );
        if (selectedItem !== null) {
            const itemId = selectedItem.value;
            const name = selectedItem.dataset.name;
            window.location.href = `./product_tags.html?id=${itemId}&name=${encodeURIComponent(name)}&mode=edit`;
        }
    });

    // Mégse gomb
    cancelButton.addEventListener("click", closeNamePanel);

    editForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        
        const idToSave = editingItemId !== null ? editingItemId : 0;
        const nameToSave = itemName.value.trim();

        if (!nameToSave ) return;
        if (idToSave === 0 && !canCreateItem) return;
        if (idToSave > 0 && !canRenameItem) return;
        console.log("idtosve",idToSave) ;
        await getItems({ item_id: idToSave, item_name: nameToSave });
    });
    // Ügyfelek és termékek betöltése oldalbetöltéskor
    getItems()
}// Termékek lekérése / mentése a backendről
async function getItems(params) {
    if (!canViewItems) return;

    let requestData;
    const isSetOperation = params && params !== 0 && Object.keys(params).length > 0;

    if (isSetOperation) {
        requestData = {
            queryKey: "ITEM_SET",
            parameters: [
                { name: "@token_usr_id", value: Number(userId) },
                { name: "@item_id", value: Number(params.item_id) },
                { name: "@item_name", value: params.item_name }
            ]
        };
    } else {
        requestData = {
            queryKey: "ITEM_LIST",
            parameters: [
                { name: "@token_usr_id", value: Number(userId) },
                { name: "@item_id", value: 0 },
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
                const isNewItem = Number(params.item_id) === 0;
                const savedName = params.item_name;
                     closeNamePanel();
                await getItems();
                // Csak az új termék rögzítése után irányít át a címkékhez
                if (isNewItem) {
                    const createdItem = items.find(i => i.item_name === savedName);
                    if (createdItem) {
                        window.location.href = `./product_tags.html?id=${createdItem.item_id}&name=${encodeURIComponent(createdItem.item_name)}&mode=new`;
                    }
                } else {
                    showMessage("Termék sikeresen módosítva!");
                }
            } else {
                items = JSON.parse(responseText);
                loadItems();
            }
        } else {
            console.error("Szerver hiba:", response.status, responseText);
            const lowerText = responseText.toLowerCase();
            if (lowerText.includes("duplicate") || lowerText.includes("1062")) {
                showMessage("Hiba: Már létezik ilyen nevű termék!", true);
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
function loadItems() {
    itemsTable.innerHTML = "";
    items.forEach(function (item) {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td></td>
            <td></td>
            <td>
                <input type="radio" name="selectedItem">
                <button type="button" class="renameButton" hidden>
                    Módosítás
                </button>
            </td>
        `;
        row.cells[0].textContent = item.item_id;
        row.cells[1].textContent = item.item_name;
        const radio = row.querySelector("input");
        radio.value = item.item_id;
        radio.dataset.name = item.item_name;
        const renameButton = row.querySelector(".renameButton");

        // Módosítás gomb
        renameButton.addEventListener("click", function () {
            if (!canRenameItem) return;

            editingItemId = Number(item.item_id);
            itemName.value = item.item_name;
            editPanelTitle.textContent = "Termék módosítása";
            nameSaveButton.textContent = "Mentés";
            editPanel.hidden = false;
            itemName.focus();
            editPanel.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
        itemsTable.appendChild(row);
    });
}

// Szerkesztőpanel bezárása
function closeNamePanel() {
    editPanel.hidden = true;
    editForm.reset();
    editingItemId = null;
}
