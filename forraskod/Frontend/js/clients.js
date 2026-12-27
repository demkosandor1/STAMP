const token  = sessionStorage.getItem("token");
const userId = Stamp.getTokenValue("userId");

// Üres tömb létrehozása a táblázathoz
let clients = [];
const clientsTable = document.getElementById("clientsTable");

// Edit button
const editButton = document.getElementById("editButton");
clientsTable.addEventListener("change", function () {
    const selectedClient = document.querySelector(
        'input[name="selectedClient"]:checked'
    );

    editButton.hidden = selectedClient === null;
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
            }
        }
    });
});

// Ügyfelek lekérése a backendről
async function getClients() {
    const apiUrl = `${Stamp.getBaseUrl()}/Users`; //mindegyiknél ugyanaz
    const requestData = {
        queryKey: "CLIENT_LIST",
        parameters: [
            { name: "@token_usr_id", value: Number(userId) },
            { name: "@cli_id"      , value: Number("0")    }
        ]
    };

    try {
        const response = await fetch(apiUrl, {
            method: "POST",
            headers: Stamp.getHeaders(),
            body: JSON.stringify(requestData)
        });

        const responseText = await response.text();
        console.log("responseText:", responseText);

        if (response.ok) {
            clients = JSON.parse(responseText); // Javítva: clients és responseText
            loadClients();
        } else {
            console.error("Szerver hiba:", response.status, responseText);
        }

    } catch (error) {
        console.error("Kapcsolódási hiba:", error.message || error);
    }
}

getClients();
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
          
        const radio = row.querySelector("input");
        radio.value = client.cli_id;
        radio.dataset.name = client.cli_name; // létrehozza a data-name="..." at

        clientsTable.appendChild(row);
    });
}

// Client id átadás edit html url-be
editButton.addEventListener("click", function () {
    const selectedClient = document.querySelector(
        'input[name="selectedClient"]:checked'
    );
    if (selectedClient !== null) {
        const clientId = selectedClient.value;
        const clientName = selectedClient.dataset.name; // kiolvassa a data-name értékét

        window.location.href = `./client_edit.html?id=${clientId}&name=${encodeURIComponent(clientName)}`;
    }
   
});
