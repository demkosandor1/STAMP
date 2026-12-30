// Felhasználó jogosultsága
const userRank = Number(Stamp.getToken("userRank"));

const canViewEvents = userRank >= 1;
const canCreateEvent = userRank >= 2;
const canEditEvent = userRank >= 4;
const canDeleteEvent = userRank >= 8;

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
            <td></td>
            <td>
                <input type="radio" name="selectedEvent">
            </td>
        `;

        row.cells[0].textContent = event.evn_id;
        row.cells[1].textContent = event.evn_date ?? "";
        row.cells[2].textContent = event.srv_name ?? event.evn_srv_id;
        row.cells[3].textContent = event.evn_measure ?? "";
        row.cells[4].textContent = event.evn_unit ?? "";
        row.cells[5].textContent = event.evn_price ?? "";
        row.cells[6].textContent = event.evn_total ?? "";

        row.querySelector("input").value = event.evn_id;

        row.cells[7].hidden = !canEditEvent;

        eventsTable.appendChild(row);

    });
}

// Jogosultság szerinti megjelenítés
newEventButton.hidden = !canCreateEvent;

document.querySelector("thead th:last-child").hidden = !canEditEvent;

// Kijelölés eseménykezelése

eventsTable.addEventListener("change", function () {

    const selectedEvent = document.querySelector(
        'input[name="selectedEvent"]:checked'
    );

    editButton.hidden = !canEditEvent || selectedEvent === null;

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

    if (!canCreateEvent) return;

    editingEventId = null;
    eventForm.reset();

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

// Módosítás gomb

editButton.addEventListener("click", function () {

    if (!canEditEvent) return;

    const selectedRadio = document.querySelector(
        'input[name="selectedEvent"]:checked'
    );

    if (selectedRadio === null) return;

    const event = events.find(function (event) {
        return Number(event.evn_id) === Number(selectedRadio.value);
    });

    if (event) {

        editingEventId = event.evn_id;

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

        eventDeleteButton.hidden = !canDeleteEvent;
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

// Lekérdezések

async function executeQuery(queryKey, parameters = []) {

    const response = await fetch(`${Stamp.getBaseUrl()}/Users`, {
        method: "POST",
        headers: Stamp.getHeaders(),
        body: JSON.stringify({
            queryKey: queryKey,
            parameters: parameters
        })
    });

    if (!response.ok) {
        throw new Error(`Szerverhiba: ${response.status}`);
    }

    const responseText = await response.text();

    return responseText ? JSON.parse(responseText) : null;

}

//Események lekérdezése

async function getEvents() {

    events = await executeQuery("EVENT_LIST", [
        { name: "@evn_id", value: 0 }
    ]);

    loadEvents();

}

// Legördülő lista

async function getEventOptions() {

    services = await executeQuery("SERVICE_LIST", [
        { name: "@srv_id", value: 0 }
    ]);

    items = await executeQuery("ITEM_LIST", [
        { name: "@item_id", value: 0 }
    ]);

    workers = await executeQuery("WORKER_LIST", [
        { name: "@wrk_id", value: 0 }
    ]);

    loadEventOptions();

}

// Form eseménykezelője

eventForm.addEventListener("submit", async function (e) {

    e.preventDefault();

    const isNew = editingEventId === null;

    if (isNew && !canCreateEvent) return;
    if (!isNew && !canEditEvent) return;

    const parameters = [
        { name: "@evn_id", value: isNew ? 0 : editingEventId },
        { name: "@evn_date", value: eventDate.value },
//        { name: "@evn_cli_id", value: eventDate.value },
        { name: "@evn_srv_id", value: Number(eventService.value) },
        { name: "@evn_item_id", value: eventItem.value ? Number(eventItem.value) : null },
        { name: "@evn_wrk_id", value: eventWorker.value ? Number(eventWorker.value) : null },
        { name: "@evn_measure", value: eventMeasure.value ? Number(eventMeasure.value) : null },
        { name: "@evn_unit", value: eventUnit.value },
        { name: "@evn_price", value: eventPrice.value ? Number(eventPrice.value) : null },
        { name: "@evn_total", value: eventTotal.value ? Number(eventTotal.value) : null },
        { name: "@evn_comment", value: eventComment.value }
    ];

    eventSaveButton.disabled = true;

    try {

        await executeQuery("EVENT_SET", parameters);

        message.textContent = "Sikeres mentés!";
        message.style.color = "green";

        closeEventPanel();
        searchInput.value = "";

    } catch (error) {

        message.textContent = "Sikertelen mentés!";
        message.style.color = "red";
        console.error(error);

        return;

    } finally {

        eventSaveButton.disabled = false;

    }

    try {
        await getEvents();
    } catch (error) {
        message.textContent = "Mentés sikeres, de a lista frissítése sikertelen.";
    }

});

// Törlés

eventDeleteButton.addEventListener("click", async function () {

    if (!canDeleteEvent || editingEventId === null) return;

    if (!confirm("Biztosan törölni szeretnéd az eseményt?")) return;

    eventDeleteButton.disabled = true;
    eventSaveButton.disabled = true;

    try {

        await executeQuery("EVENT_HIDE", [
            { name: "@evn_id", value: editingEventId },
            { name: "@evn_hidden", value: 1 }
        ]);

        message.textContent = "Sikeres törlés!";
        message.style.color = "green";

        closeEventPanel();
        searchInput.value = "";

    } catch (error) {

        message.textContent = "Sikertelen törlés!";
        message.style.color = "red";
        console.error(error);

        return;

    } finally {

        eventDeleteButton.disabled = false;
        eventSaveButton.disabled = false;

    }

    try {
        await getEvents();
    } catch (error) {
        message.textContent = "Törlés sikeres, de a lista frissítése sikertelen.";
    }

});

//Inicializálás

async function initializeEvents() {

    if (!canViewEvents) return;

    try {

        await getEvents();

        if (canCreateEvent || canEditEvent) {
            await getEventOptions();
        }

    } catch (error) {

        message.textContent = "Sikertelen adatlekérés!";
        message.style.color = "red";
        console.error(error);

    }

}

 initializeEvents();

if (!canViewEvents) {
    document.querySelector(".events-container").innerHTML =
        "<h2>Nincs jogosultságod az oldal megtekintéséhez!</h2>";
}

//