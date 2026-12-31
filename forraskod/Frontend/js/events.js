// Felhasználó jogosultsága
//const userRank = Number(Stamp.getToken("userRank"));

//const canView = userRank >= 1;
//const canCreate = userRank >= 2;
//const canEdit = userRank >= 4;
//const canDelete = userRank >= 8;

// Üres tömb létrehozása
let events = [];
let services = [];
let items = [];
let workers = [];

// HTML elemek
const eventsTable = document.getElementById("eventsTable");
const searchInput = document.getElementById("searchInput");
const editButton = document.getElementById("editButton");
const newEventButton = document.getElementById("newEventButton");
const message = document.getElementById("message");

// Táblázat generálása
function loadEvents() {

    eventsTable.innerHTML = "";
    editButton.hidden = true;

    events.forEach(function (event) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td>
                <input type="radio" name="selectedEvent">
            </td>
        `;

        row.cells[0].textContent = event.evn_id;
        row.cells[1].textContent = (event.evn_date ?? "").slice(0, 10);
        row.cells[2].textContent = event.srv_name ?? event.evn_srv_id;
        row.cells[3].textContent = event.evn_measure ?? "";
        row.cells[4].textContent = event.evn_price ?? "";
        row.cells[5].textContent = event.evn_total ?? "";

        row.querySelector("input").value = event.evn_id;

        row.cells[6].hidden = !canRename;

        eventsTable.appendChild(row);

    });
}

// Jogosultság szerinti megjelenítés
newEventButton.hidden = !canCreate;

document.querySelector("thead th:last-child").hidden = !canRename;

// Kijelölés eseménykezelése

eventsTable.addEventListener("change", function () {

    closeEventPanel();

    const selectedEvent = document.querySelector(
        'input[name="selectedEvent"]:checked'
    );

    editButton.hidden = !canRename || selectedEvent === null;

});

// Keresősáv

searchInput.addEventListener("input", function () {

    const searchValue = searchInput.value.toLowerCase().trim();
    const rows = eventsTable.querySelectorAll("tr");

    rows.forEach(function (row) {

        const id = row.cells[0].textContent;
        const date = row.cells[1].textContent;
        const service = row.cells[2].textContent.toLowerCase();

        if (id.includes(searchValue) ||
            date.includes(searchValue) ||
            service.includes(searchValue)) {

            row.hidden = false;

        } else {

            row.hidden = true;

            const radio = row.querySelector("input");
            
            if (radio.checked) {
                radio.checked = false;
                editButton.hidden = true;
                closeEventPanel();
            }

        }

    });

});

// Elemek tárolása
const eventPanel = document.getElementById("eventPanel");
const eventPanelTitle = document.getElementById("eventPanelTitle");
const eventForm = document.getElementById("eventForm");

const eventDate = document.getElementById("eventDate");
const eventService = document.getElementById("eventService");
const eventItem = document.getElementById("eventItem");
const eventWorker = document.getElementById("eventWorker");
const eventMeasure = document.getElementById("eventMeasure");
const eventUnit = document.getElementById("eventUnit");
const eventPrice = document.getElementById("eventPrice");
const eventTotal = document.getElementById("eventTotal");
const eventComment = document.getElementById("eventComment");

const eventSaveButton = document.getElementById("eventSaveButton");
const eventCancelButton = document.getElementById("eventCancelButton");
const eventDeleteButton = document.getElementById("eventDeleteButton");

let editingEventId = null;

// Új esemény gomb

newEventButton.addEventListener("click", function () {

    if (!canCreate) return;

    editingEventId = null;
    eventForm.reset();

    // Mai dátum alapértelmezettként
    eventDate.value = new Date().toISOString().slice(0, 10);

    eventPanelTitle.textContent = "Új esemény rögzítése";
    eventSaveButton.textContent = "Rögzítés";

    eventDeleteButton.hidden = true;
    eventPanel.hidden = false;

    const selectedRadio = document.querySelector(
        'input[name="selectedEvent"]:checked'
    );

    if (selectedRadio !== null) {
        selectedRadio.checked = false;
    }

    editButton.hidden = true;

    eventPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});

// Mégse gomb

function closeEventPanel() {
    eventPanel.hidden = true;
    eventForm.reset();
    editingEventId = null;
}
eventCancelButton.addEventListener("click", closeEventPanel);
 
// Össz ár számolása

function calculateTotal() {

    if (eventMeasure.value === "" || eventPrice.value === "") {
        eventTotal.value = "";
        return;
    }

    const measure = Number(eventMeasure.value);
    const price = Number(eventPrice.value);

    eventTotal.value = (measure * price).toFixed(2);

}
eventMeasure.addEventListener("input", calculateTotal);
eventPrice.addEventListener("input", calculateTotal);

// Szolgáltatás kiválasztásakor alapértelmezett értékek betöltése
eventService.addEventListener("change", function () {

    const selectedSrv = services.find(function (s) {
        return Number(s.srv_id) === Number(eventService.value);
    });

    if (selectedSrv) {
        eventMeasure.value = selectedSrv.srv_measure ?? 1;
        eventUnit.value = selectedSrv.srv_unit ?? "";
        eventPrice.value = selectedSrv.srv_price ?? 0;
        calculateTotal();
    }

});

// Módosítás gomb

editButton.addEventListener("click", function () {

    if (!canRename) return;

    const selectedRadio = document.querySelector(
        'input[name="selectedEvent"]:checked'
    );

    if (selectedRadio === null) return;

    const event = events.find(function (event) {
        return Number(event.evn_id) === Number(selectedRadio.value);
    });

    if (event) {

        editingEventId = Number(event.evn_id);

        eventDate.value = (event.evn_date ?? "").slice(0, 10);
        eventService.value = event.evn_srv_id ?? "";
        eventItem.value = event.evn_item_id ?? "";
        eventWorker.value = event.evn_wrk_id ?? "";
        eventMeasure.value = event.evn_measure ?? "";
        eventUnit.value = event.evn_unit ?? "";
        eventPrice.value = event.evn_price ?? "";
        eventTotal.value = event.evn_total ?? "";
        eventComment.value = event.evn_comment ?? "";

        eventPanelTitle.textContent = "Esemény módosítása";
        eventSaveButton.textContent = "Mentés";

        eventDeleteButton.hidden = !canDelete;
        eventPanel.hidden = false;

        eventPanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }

});

// Legördülő listák generálása

function fillSelect(select, records, idKey, nameKey, placeholder) {

    select.innerHTML = "";

    const defaultOption = document.createElement("option");

    defaultOption.value = "";
    defaultOption.textContent = placeholder;

    select.appendChild(defaultOption);

    records.forEach(function (record) {

        const option = document.createElement("option");

        option.value = record[idKey];
        option.textContent = record[nameKey];

        select.appendChild(option);

    });

}

function loadEventOptions() {

    fillSelect(eventService, services, "srv_id", "srv_name",
        "Válassz szolgáltatást!");

    fillSelect(eventItem, items, "item_id", "item_name",
        "Válassz járművet!");

    fillSelect(eventWorker, workers, "wrk_id", "wrk_name",
        "Válassz munkatársat!");

}

//Események lekérdezése

async function getEvents() {

    const data = await Stamp.sendQuery("EVENT_LIST", [
        { name: "@evn_id", value: 0 }
    ]);

    events = Array.isArray(data) ? data : [];

    loadEvents();

}

// Legördülő lista

async function getEventOptions() {

    const [srvData, itemData, wrkData] = await Promise.all([
        Stamp.sendQuery("SERVICE_LIST", [{ name: "@srv_id", value: 0 }]),
        Stamp.sendQuery("ITEM_LIST",    [{ name: "@item_id", value: 0 }]),
        Stamp.sendQuery("WORKER_LIST",  [{ name: "@wrk_id", value: 0 }])
    ]);

    services = Array.isArray(srvData) ? srvData : [];
    items    = Array.isArray(itemData) ? itemData : [];
    workers  = Array.isArray(wrkData) ? wrkData : [];

    loadEventOptions();

}

// Form eseménykezelője

eventForm.addEventListener("submit", async function (e) {

    e.preventDefault();

    const isNew = editingEventId === null;

    if (isNew && !canCreate) return;
    if (!isNew && !canRename) return;

    // A kiválasztott járműhöz tartozó ügyfél (item_client_id) kikeresése, ha van
    const selectedItem = items.find(i => Number(i.item_id) === Number(eventItem.value));
    const clientId = selectedItem ? Number(selectedItem.item_client_id ?? 0) : null;

    const parameters = [
        { name: "@evn_id",      value: isNew ? 0 : Number(editingEventId) },
        { name: "@evn_date",    value: eventDate.value },
        { name: "@evn_cli_id",  value: clientId },
        { name: "@evn_srv_id",  value: Number(eventService.value) },
        { name: "@evn_item_id", value: eventItem.value ? Number(eventItem.value) : null },
        { name: "@evn_wrk_id",  value: eventWorker.value ? Number(eventWorker.value) : null },
        { name: "@evn_measure", value: eventMeasure.value ? Number(eventMeasure.value) : null },
        { name: "@evn_unit",    value: eventUnit.value.trim() },
        { name: "@evn_price",   value: eventPrice.value ? Number(eventPrice.value) : null },
        { name: "@evn_total",   value: eventTotal.value ? Number(eventTotal.value) : null },
        { name: "@evn_comment", value: eventComment.value.trim() }
    ];

    eventSaveButton.disabled = true;

    try {

        await Stamp.sendQuery("EVENT_SET", parameters);

        Stamp.showMessage("Sikeres mentés!");

        closeEventPanel();
        searchInput.value = "";

    } catch (error) {

        Stamp.showMessage(error.message || "Sikertelen mentés!", true);
        console.error(error);

        return;

    } finally {

        eventSaveButton.disabled = false;

    }

    try {
        await getEvents();
    } catch (error) {
        Stamp.showMessage("Mentés sikeres, de a lista frissítése sikertelen.", true);
    }

});

// Törlés

eventDeleteButton.addEventListener("click", async function () {

    if (!canDelete || editingEventId === null) return;

    if (!confirm("Biztosan törölni szeretnéd az eseményt?")) return;

    eventDeleteButton.disabled = true;
    eventSaveButton.disabled = true;

    try {

        await Stamp.sendQuery("EVENT_HIDE", [
            { name: "@evn_id", value: Number(editingEventId) },
            { name: "@evn_hidden", value: 1 }
        ]);

        Stamp.showMessage("Sikeres törlés!");

        closeEventPanel();
        searchInput.value = "";

    } catch (error) {

        Stamp.showMessage(error.message || "Sikertelen törlés!", true);
        console.error(error);

        return;

    } finally {

        eventDeleteButton.disabled = false;
        eventSaveButton.disabled = false;

    }

    try {
        await getEvents();
    } catch (error) {
        Stamp.showMessage("Törlés sikeres, de a lista frissítése sikertelen.", true);
    }

});

//Inicializálás

async function initializeEvents() {

    if (!canView) return;

    try {

        await getEvents();

        if (canCreate || canRename) {
            await getEventOptions();
        }

    } catch (error) {

        Stamp.showMessage(error.message || "Sikertelen adatlekérés!", true);
        console.error(error);

    }

}

initializeEvents();

if (!canView) {
    document.querySelector(".events-container").innerHTML =
        "<h2>Nincs jogosultságod az oldal megtekintéséhez!</h2>";
}
