// Jogosultság
const canManageLabels = userRank >= 16;

// Üres tömb
let labels = [];

// HTML elemek
const labelsTable = document.getElementById("labelsTable");
const searchInput = document.getElementById("searchInput");
const editButton = document.getElementById("editButton");
const newLabelButton = document.getElementById("newLabelButton");
const message = document.getElementById("message");

// Kategóriák megnevezése
const categoryNames = {
    ctag: "Ügyfél",
    itag: "Jármű",
    stag: "Üzlet"
};

// Adattípusok megnevezése
const typeNames = {
    C: "Szöveg",
    N: "Szám",
    D: "Dátum"
};

// Táblázat generálása

function loadLabels() {

    labelsTable.innerHTML = "";
    editButton.hidden = true;

    labels.forEach(function (label) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td>
                <input type="radio" name="selectedLabel">
            </td>
        `;

        row.cells[0].textContent = label.lbl_id;
        row.cells[1].textContent = label.lbl_label;
        row.cells[2].textContent = categoryNames[label.lbl_table];
        row.cells[3].textContent = label.lbl_listorder ?? "";
        row.cells[4].textContent = typeNames[label.lbl_value_type];
        row.cells[5].textContent = label.lbl_value_len;

        row.querySelector("input").value = label.lbl_id;

        labelsTable.appendChild(row);

    });

}

// Kijelölés eseménykezelése

labelsTable.addEventListener("change", function () {

    closeLabelPanel();

    const selectedLabel = document.querySelector(
        'input[name="selectedLabel"]:checked'
    );

    editButton.hidden = !canManageLabels || selectedLabel === null;

});

// Keresőmező

searchInput.addEventListener("input", function () {

    const searchValue = searchInput.value.toLowerCase().trim();
    const rows = labelsTable.querySelectorAll("tr");

    rows.forEach(function (row) {

        const id = row.cells[0].textContent;
        const name = row.cells[1].textContent.toLowerCase();

        if (id.includes(searchValue) || name.includes(searchValue)) {

            row.hidden = false;

        } else {

            row.hidden = true;

            const radio = row.querySelector("input");

            if (radio.checked) {
                closeLabelPanel();
                radio.checked = false;
                editButton.hidden = true;
            }

        }

    });

});

// HTML elemek tárolása

const labelPanel = document.getElementById("labelPanel");
const labelPanelTitle = document.getElementById("labelPanelTitle");
const labelForm = document.getElementById("labelForm");

const labelName = document.getElementById("labelName");
const labelTable = document.getElementById("labelTable");
const labelOrder = document.getElementById("labelOrder");
const labelValueType = document.getElementById("labelValueType");
const labelValueLength = document.getElementById("labelValueLength");

const labelSaveButton = document.getElementById("labelSaveButton");
const labelCancelButton = document.getElementById("labelCancelButton");
const labelDeleteButton = document.getElementById("labelDeleteButton");

let editingLabelId = null;

// Új címke gomb

newLabelButton.addEventListener("click", function () {

    if (!canManageLabels) return;

    editingLabelId = null;
    labelForm.reset();

    labelOrder.value = 5;
    labelValueLength.value = 28;

    labelPanelTitle.textContent = "Új címke rögzítése";
    labelSaveButton.textContent = "Rögzítés";

    labelDeleteButton.hidden = true;
    labelPanel.hidden = false;

    const selectedRadio = document.querySelector(
        'input[name="selectedLabel"]:checked'
    );

    if (selectedRadio !== null) {
        selectedRadio.checked = false;
    }

    editButton.hidden = true;

    labelPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});

// Mégse gomb

function closeLabelPanel() {

    labelPanel.hidden = true;
    labelForm.reset();
    editingLabelId = null;

}

labelCancelButton.addEventListener("click", closeLabelPanel);

// Módosítás gomb

editButton.addEventListener("click", function () {

    if (!canManageLabels) return;

    const selectedRadio = document.querySelector(
        'input[name="selectedLabel"]:checked'
    );

    if (selectedRadio === null) return;

    const label = labels.find(function (label) {
        return Number(label.lbl_id) === Number(selectedRadio.value);
    });

    if (label) {

        editingLabelId = Number(label.lbl_id);

        labelName.value = label.lbl_label;
        labelTable.value = label.lbl_table;
        labelOrder.value = label.lbl_listorder ?? "";
        labelValueType.value = label.lbl_value_type;
        labelValueLength.value = label.lbl_value_len;

        labelPanelTitle.textContent = "Címke módosítása";
        labelSaveButton.textContent = "Mentés";

        labelDeleteButton.hidden = false;
        labelPanel.hidden = false;

        labelPanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }

});

// Címkék lekérdezése

async function getLabels() {

    if (!canManageLabels) return;

    const data = await Stamp.sendQuery("LABEL_LIST", []);

    labels = Array.isArray(data) ? data : [];

    loadLabels();

}

// Űrlap eseménykezelője /Mentés

labelForm.addEventListener("submit", async function (e) {

    e.preventDefault();

    if (!canManageLabels || labelSaveButton.disabled) return;

    const parameters = [
        { name: "@lbl_id", value: editingLabelId ?? 0 },
        { name: "@lbl_label", value: labelName.value.trim() },
        { name: "@lbl_table", value: labelTable.value },
        { name: "@lbl_listorder", value: labelOrder.value === "" 
            ? null : Number(labelOrder.value) },
        { name: "@lbl_value_type", value: labelValueType.value },
        { name: "@lbl_value_len", value: Number(labelValueLength.value) }
    ];

    labelSaveButton.disabled = true;

    try {

        await Stamp.sendQuery("LABEL_SET", parameters);

        Stamp.showMessage("Sikeres mentés!");

        closeLabelPanel();
        searchInput.value = "";

        await getLabels();

    } catch (error) {

        Stamp.showMessage("Sikertelen mentés vagy adatfrissítés!", true);

    } finally {

        labelSaveButton.disabled = false;

    }

});

// Törlés gomb

labelDeleteButton.addEventListener("click", async function () {

    if (!canManageLabels || editingLabelId === null ||
        labelSaveButton.disabled) return;

    if (!confirm("Biztosan el szeretnéd rejteni a címkét?")) return;

    labelDeleteButton.disabled = true;
    labelSaveButton.disabled = true;

    try {

        await Stamp.sendQuery("LABEL_HIDE", [
            { name: "@lbl_id", value: editingLabelId },
            { name: "@lbl_hidden", value: 1 }
        ]);

        Stamp.showMessage("Sikeres törlés!");

        closeLabelPanel();
        searchInput.value = "";

        await getLabels();

    } catch (error) {

        Stamp.showMessage("Sikertelen törlés vagy adatfrissítés!", true);

    } finally {

        labelDeleteButton.disabled = false;
        labelSaveButton.disabled = false;

    }

});

// Inicializálás

async function initializeLabels() {

    if (!canManageLabels) {

        document.querySelector(".settings-container").innerHTML =
            "<h2>Nincs jogosultságod az oldal megtekintéséhez!</h2>";

        return;

    }

    try {

        await getLabels();

    } catch (error) {

        Stamp.showMessage("Sikertelen adatlekérés!", true);

    }

}

initializeLabels();