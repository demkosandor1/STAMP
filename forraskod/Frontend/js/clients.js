// Üres tömb létrehozása a táblázathoz
let clients = [];

const clientsTable = document.getElementById("clientsTable");

function loadClients() {
    clientsTable.innerHTML = "";

    clients.forEach(function (client) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td></td>
            <td></td>
            <td>
                <input type="radio" name="selectedClient">
            </td>
        `;

        row.cells[0].textContent = client.cli_id;
        row.cells[1].textContent = client.cli_name;
        row.querySelector("input").value = client.cli_id;
        row.querySelector("input").setAttribute("aria-label", client.cli_name);

        clientsTable.appendChild(row);
    });
}


//Edit button

const editButton = document.getElementById("editButton");

clientsTable.addEventListener("change", function () {

    const selectedClient = document.querySelector(
        'input[name="selectedClient"]:checked'
    );

    if (selectedClient !== null) {
        editButton.hidden = false;
    } else {
        editButton.hidden = true;
    }

});

//Keresősáv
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
                                }
                }

    });

});

const apiUrl = "https://localhost:7231/stamp/Clients";

async function getClients() {

    try {

        const response = await fetch(apiUrl, {
            method: "GET"
        });

        console.log("HTTP státuszkód:", response.status);

        if (response.ok) {

    clients = await response.json();

    loadClients();

}

    } catch (error) {
        console.error("Kapcsolódási hiba:", error);
    }
}

getClients();