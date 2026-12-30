// Jogosultságok
const userRank = Number(Stamp.getToken("userRank"));

const canViewServices = userRank >= 2;
const canCreateService = userRank >= 2;
const canEditService = userRank >= 4;
const canDeleteService = userRank >= 8;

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

        row.cells[5].hidden = !canEditService;

        servicesTable.appendChild(row);

    });
}

// Jogosultság szerinti megjelenítés
newServiceButton.hidden = !canCreateService;
document.querySelector("thead th:last-child").hidden = !canEditService;

// Rádiógomb

servicesTable.addEventListener("change", function () {

    const selectedService = document.querySelector(
        'input[name="selectedService"]:checked'
    );

    editButton.hidden = !canEditService || selectedService === null;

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

    if (!canCreateService) return;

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

// Mégse gomb

function closeServicePanel() {
    servicePanel.hidden = true;
    serviceForm.reset();
    editingServiceId = null;
}

serviceCancelButton.addEventListener("click", closeServicePanel);