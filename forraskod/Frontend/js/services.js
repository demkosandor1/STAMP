// !!!!!! áthelyezve Stautils.js.be
// Jogosultságok
//const userRank = Number(Stamp.getToken("userRank"));
//const canViewServices = userRank >= 2;
//const canCreateService = userRank >= 2;
//const canEditService = userRank >= 4;
//const canDeleteService = userRank >= 8;

// Üres tömb létrehozása
let services = [];

// HTML elemek
const servicesTable = document.getElementById("servicesTable");
const searchInput = document.getElementById("searchInput");
const editButton = document.getElementById("editButton");
const newServiceButton = document.getElementById("newServiceButton");
const message = document.getElementById("message");

// Táblázat generálása
function loadServices() {

    servicesTable.innerHTML = "";
    editButton.hidden = true;

    services.forEach(function (service) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td>
                <input type="radio" name="selectedService">
            </td>
        `;

        row.cells[0].textContent = service.srv_id;
        row.cells[1].textContent = service.srv_name;
        row.cells[2].textContent = service.srv_measure ?? "";
        row.cells[3].textContent = service.srv_unit ?? "";
        row.cells[4].textContent = service.srv_price ?? "";

        row.querySelector("input").value = service.srv_id;
        row.querySelector("input").setAttribute("aria-label", service.srv_name);

        row.cells[5].hidden = !canRename;

        servicesTable.appendChild(row);

    });
}

// Jogosultság szerinti megjelenítés
newServiceButton.hidden = !canCreate;
document.querySelector("thead th:last-child").hidden = !canRename;

// Rádiógomb
servicesTable.addEventListener("change", function () {

    closeServicePanel();

    const selectedService = document.querySelector(
        'input[name="selectedService"]:checked'
    );

    editButton.hidden = !canRename || selectedService === null;

});

// Keresőmező
searchInput.addEventListener("input", function () {

    const searchValue = searchInput.value.toLowerCase().trim();
    const rows = servicesTable.querySelectorAll("tr");

    rows.forEach(function (row) {

        const id = row.cells[0].textContent;
        const name = row.cells[1].textContent.toLowerCase();

        if (id.includes(searchValue) || name.includes(searchValue)) {

            row.hidden = false;

        } else {

            row.hidden = true;

            const radio = row.querySelector("input");

            if (radio.checked) {
                closeServicePanel();
                radio.checked = false;
                editButton.hidden = true;
            }

        }

    });

});

// HTML elemek tárolása
const servicePanel = document.getElementById("servicePanel");
const servicePanelTitle = document.getElementById("servicePanelTitle");
const serviceForm = document.getElementById("serviceForm");

const serviceName = document.getElementById("serviceName");
const serviceMeasure = document.getElementById("serviceMeasure");
const serviceUnit = document.getElementById("serviceUnit");
const servicePrice = document.getElementById("servicePrice");

const serviceSaveButton = document.getElementById("serviceSaveButton");
const serviceCancelButton = document.getElementById("serviceCancelButton");
const serviceDeleteButton = document.getElementById("serviceDeleteButton");

let editingServiceId = null;

// Új szolgáltatás gomb
newServiceButton.addEventListener("click", function () {

    if (!canCreate) return;

    editingServiceId = null;
    serviceForm.reset();

    servicePanelTitle.textContent = "Új szolgáltatás rögzítése";
    serviceSaveButton.textContent = "Rögzítés";

    serviceDeleteButton.hidden = true;
    servicePanel.hidden = false;

    const selectedRadio = document.querySelector(
        'input[name="selectedService"]:checked'
    );

    if (selectedRadio !== null) {
        selectedRadio.checked = false;
    }

    editButton.hidden = true;

    servicePanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});

// Módosítás gomb (űrlap megnyitása)
editButton.addEventListener("click", function () {

    if (!canRename) return;

    const selectedRadio = document.querySelector(
        'input[name="selectedService"]:checked'
    );

    if (selectedRadio === null) {
        return;
    }

    const service = services.find(function (s) {
        return Number(s.srv_id) === Number(selectedRadio.value);
    });

    if (service) {

        editingServiceId = Number(service.srv_id);

        serviceName.value = service.srv_name ?? "";
        serviceMeasure.value = service.srv_measure ?? "";
        serviceUnit.value = service.srv_unit ?? "";
        servicePrice.value = service.srv_price ?? "";

        servicePanelTitle.textContent = "Szolgáltatás adatainak módosítása";
        serviceSaveButton.textContent = "Mentés";

        serviceDeleteButton.hidden = !canDelete;
        servicePanel.hidden = false;

        servicePanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }

});

// Mégse gomb
function closeServicePanel() {
    servicePanel.hidden = true;
    serviceForm.reset();
    editingServiceId = null;
}

serviceCancelButton.addEventListener("click", closeServicePanel);

// Adatok betöltése a backendről
async function getServices() {

    if (!canViewServices)  {
        Stamp.showMessage("Nincs jogosultságod az adatok megtekintéséhez!", true);
        return;
    }

    newServiceButton.disabled = true;

    try {

        const data = await Stamp.sendQuery("SERVICE_LIST", []);
        services = Array.isArray(data) ? data : [];

        loadServices();

        newServiceButton.disabled = false;

    } catch (error) {

        Stamp.showMessage(error.message || "Sikertelen adatlekérés!", true);
        console.error(error);

    }
}

getServices();

// Űrlap mentése (Új rögzítés / Módosítás)
serviceForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (serviceSaveButton.disabled || servicePanel.hidden) {
        return;
    }

    const targetId = editingServiceId === null ? 0 : Number(editingServiceId);

    const parameters = [
        { name: "@srv_id",      value: targetId },
        { name: "@srv_name",    value: serviceName.value.trim() },
        { name: "@srv_measure", value: Number(serviceMeasure.value) },
        { name: "@srv_unit",    value: serviceUnit.value.trim() },
        { name: "@srv_price",   value: Number(servicePrice.value) }
    ];

    serviceSaveButton.disabled = true;

    try {

        await Stamp.sendQuery("SERVICE_SET", parameters);

        Stamp.showMessage("Sikeres mentés!");

        closeServicePanel();
        searchInput.value = "";

        await getServices();

    } catch (error) {

        Stamp.showMessage(error.message || "Sikertelen mentés!", true);
        console.error(error);

    } finally {

        serviceSaveButton.disabled = false;

    }

});

// Törlés gomb (logikai törlés: srv_hidden = 1)
serviceDeleteButton.addEventListener("click", async function () {

    if (editingServiceId === null || serviceSaveButton.disabled || !canDelete) {
        return;
    }

    const confirmed = confirm(
        "Biztosan törölni szeretnéd ezt a szolgáltatást?"
    );

    if (!confirmed) {
        return;
    }

    serviceDeleteButton.disabled = true;
    serviceSaveButton.disabled = true;

    try {

        await Stamp.sendQuery("SERVICE_DELETE", [
            { name: "@srv_id", value: Number(editingServiceId) }
        ]);

        Stamp.showMessage("Sikeres törlés!");

        closeServicePanel();
        searchInput.value = "";

        await getServices();

    } catch (error) {

        Stamp.showMessage(error.message || "Sikertelen törlés!", true);
        console.error(error);

    } finally {

        serviceDeleteButton.disabled = false;
        serviceSaveButton.disabled = false;

    }

});
