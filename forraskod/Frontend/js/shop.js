const token = sessionStorage.getItem("token");
const userId       = Stamp.getToken("userId");
const userName     = Stamp.getToken("userName");
const userLongName = Stamp.getToken("userLongname");
//const userRank     = Number(Stamp.getToken("userRank"));

// Jogosultságok
//const canView   = userRank >= 1;
//const canCreate = userRank >= 2;
//const canRename = userRank >= 4;

// Üres tömb létrehozása a táblázathoz
let shops = [];
const shopTable = document.getElementById("shopTable");

// Edit button és panel elemek
const editButton = document.getElementById("editButton");
const editPanel = document.getElementById("editPanel");
const editForm = document.getElementById("editForm");
const shopName = document.getElementById("shopName");
const cancelButton = document.getElementById("cancelButton");
const newShopButton = document.getElementById("newShopButton");
const editPanelTitle = document.getElementById("editPanelTitle");
const nameSaveButton = document.getElementById("nameSaveButton");
let editingShopId = null;

// Vendég és letiltott nem láthat semmit
if (!canView) {
    const mainContainer = document.querySelector(".shop-container");
    if (mainContainer) {
        mainContainer.innerHTML = '<h2>Nincs jogosultságod az oldal megtekintéséhez!</h2><p id="message" style="color: red;">Vendég vagy letiltott fiókkal ez a felület nem érhető el.</p>';
    }
} else {
    // Gombok elrejtése
    if (newShopButton) newShopButton.hidden = true;
    if (editButton) editButton.hidden = true;

    // Új üzlet gomb (megtartva, de rejtve)
    newShopButton.addEventListener("click", function () {
        if (!canCreate) return;

        editingShopId = null;
        editForm.reset();
        shopTable.querySelectorAll("tr").forEach(function (row) {
            row.querySelector("input").checked = false;
            row.querySelector(".renameButton").hidden = true;
        });
        editButton.hidden = true;
        editPanelTitle.textContent = "Új üzlet rögzítése";
        nameSaveButton.textContent = "Rögzítés";
        editPanel.hidden = false;
        shopName.focus({ preventScroll: true });
        editPanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });

    // Radiobutton eseménykezelő (gombok rejtve maradnak)
    shopTable.addEventListener("change", function () {
        editButton.hidden = true;
        shopTable.querySelectorAll("tr").forEach(function (row) {
            const renameButton = row.querySelector(".renameButton");
            if (renameButton) renameButton.hidden = true;
        });
        closeNamePanel();
    });

    // Keresősáv
    const searchInput = document.getElementById("searchInput");
    searchInput.addEventListener("input", function () {
        const searchValue = searchInput.value.toLowerCase().trim();
        const rows = shopTable.querySelectorAll("tr");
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

    // Shop id átadás edit html url-be (megtartva)
    editButton.addEventListener("click", function () {
        const selectedShop = document.querySelector(
            'input[name="selectedShop"]:checked'
        );
        if (selectedShop !== null) {
            const shopId = selectedShop.value;
            const selectedShopName = selectedShop.dataset.name;
            window.location.href = `./shop_tags.html?id=${shopId}&name=${encodeURIComponent(selectedShopName)}&mode=edit`;
        }
    });

    // Mégse gomb
    cancelButton.addEventListener("click", closeNamePanel);

    editForm.addEventListener("submit", async function (event) {
        event.preventDefault();
        
        const idToSave = editingShopId !== null ? editingShopId : 0;
        const nameToSave = shopName.value.trim();

        if (!nameToSave) return;
        if (idToSave === 0 && !canCreate) return;
        if (idToSave > 0 && !canRename) return;
        await getShops({ shop_id: idToSave, shop_name: nameToSave });
    });

    // Üzletek betöltése oldalbetöltéskor
    getShops();
}

// Üzletek lekérése / mentése a backendről
async function getShops(params) {
    if (!canView) return;

    let requestData;
    const isSetOperation = params && params !== 0 && Object.keys(params).length > 0;

    if (isSetOperation) {
        requestData = {
            queryKey: "SHOP_SET",
            parameters: [
                { name: "@token_usr_id", value: Number(userId) },
                { name: "@shop_id", value: Number(params.shop_id) },
                { name: "@shop_name", value: params.shop_name }
            ]
        };
    } else {
        requestData = {
            queryKey: "SHOP_LIST",
            parameters: [
                { name: "@token_usr_id", value: Number(userId) },
                { name: "@shop_id", value: Number("0") }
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

        if (response.ok) {
            if (isSetOperation) {
                const isNewShop = Number(params.shop_id) === 0;
                const savedName = params.shop_name;
                closeNamePanel();
                await getShops(); 
                if (isNewShop) {
                    const createdShop = shops.find(s => s.shop_name === savedName);
                    if (createdShop) {
                        window.location.href = `./shop_tags.html?id=${createdShop.shop_id}&name=${encodeURIComponent(createdShop.shop_name)}&mode=new`;
                    }
                } else {
                    Stamp.showMessage("Üzlet neve sikeresen módosítva!");
                }
            } else {
                shops = JSON.parse(responseText);
                loadShops();
            }
        } else {
            console.error("Szerver hiba:", response.status, responseText);
            const lowerText = responseText.toLowerCase();
            if (lowerText.includes("duplicate") || lowerText.includes("1062")) {
                Stamp.showMessage("Hiba: Már létezik ilyen nevű üzlet!", true);
            } else {
                if (response.status === 409) {
                    Stamp.showMessage("Már létezik ilyen nevű üzlet!", true);
                } else if (response.status >= 500) {
                    Stamp.showMessage("Szerveroldali hiba történt!", true);
                } else {
                    Stamp.showMessage("Sikertelen művelet!", true);
                }
            }
        }
    } catch (error) {
        console.error("Kapcsolódási hiba:", error.message || error);
        Stamp.showMessage("Kapcsolódási hiba történt!", true);
    }
}

// Táblázat generálása + automatikus megnyitás az egyetlen üzletnél
function loadShops() {
    shopTable.innerHTML = "";
    shops.forEach(function (shop) {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td></td>
            <td></td>
            <td>
                <input type="radio" name="selectedShop">
                <button type="button" class="renameButton" hidden>
                    Név módosítása
                </button>
            </td>
        `;
        row.cells[0].textContent = shop.shop_id;
        row.cells[1].textContent = shop.shop_name;
        const radio = row.querySelector("input");
        radio.value = shop.shop_id;
        radio.dataset.name = shop.shop_name;
        const renameButton = row.querySelector(".renameButton");

        // Névmódosítás gomb (megtartva, de rejtve marad)
        renameButton.addEventListener("click", function () {
            if (!canRename) return;

            editingShopId = Number(shop.shop_id);
            shopName.value = shop.shop_name;
            editPanelTitle.textContent = "Üzlet nevének módosítása";
            nameSaveButton.textContent = "Mentés";
            editPanel.hidden = false;
            shopName.focus({ preventScroll: true });
            editPanel.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        });
        shopTable.appendChild(row);
    });

    // Ha pontosan 1 üzlet van, automatikusan megnyitja a részleteit (shop_tags.html)
    if (shops.length === 1) {
        const onlyShop = shops[0];
        const radio = shopTable.querySelector('input[name="selectedShop"]');
        if (radio) radio.checked = true;

        window.location.href = `./shop_tags.html?id=${onlyShop.shop_id}&name=${encodeURIComponent(onlyShop.shop_name)}&mode=edit`;
    }
}

// Szerkesztőpanel bezárása
function closeNamePanel() {
    editPanel.hidden = true;
    editForm.reset();
    editingShopId = null;
}
