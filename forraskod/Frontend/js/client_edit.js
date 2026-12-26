// Ügyfélazonosító kiolvasása az URL-ből

const params = new URLSearchParams(window.location.search);
const clientId = params.get("id");

document.getElementById("clientId").textContent = clientId;

// Ügyféladatok

let clientData = null;

// HTML-elemek kiválasztása

const clientFields = document.getElementById("clientFields");
const clientName = document.getElementById("clientName");
const editForm = document.getElementById("editForm");
const saveButton = document.getElementById("saveButton");
const deleteButton = document.getElementById("deleteButton");

saveButton.disabled = true;
deleteButton.disabled = true;

// Dinamikus mezőgenerálás 

function loadFields() {

    clientFields.innerHTML = "";

    clientData.fields.forEach(function (field) {

        const group = document.createElement("div");
        group.className = "input-group";

        const label = document.createElement("label");
        label.textContent = field.lbl_label;
        label.htmlFor = "field_" + field.lbl_id;

        const input = document.createElement("input");

        if (field.lbl_value_type === "C") {
            input.type = "text";
        } else if (field.lbl_value_type === "N") {
            input.type = "number";
            input.step = "any";
        } else if (field.lbl_value_type === "D") {
            input.type = "date";
        }

        input.id = "field_" + field.lbl_id;
        input.value = field.ctag_value ?? "";

        group.appendChild(label);
        group.appendChild(input);

        clientFields.appendChild(group);

    });
}

// Ügyféladatok lekérése

const apiUrl = "https://localhost:7231/stamp/Clients/" + clientId;
//------------------------------------
async function getClients() {
    const apiUrl = `${Stamp.getBaseUrl()}/Users`; //mindegyiknél ugyanaz
    const requestData = {
        queryKey: "CLIENT_LIST",
        parameters: [
            { name: "@token_usr_id", value: Number(userId) }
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

//-------------------------------------
async function getClient() {

    if (!clientId) {
        console.error("Hiányzó ügyfélazonosító!");
        return;
    }

    try {

        const response = await fetch(apiUrl, {
            method: "GET"
        });

        console.log("HTTP státuszkód:", response.status);

        if (response.ok) {

            clientData = await response.json();

            clientName.value = clientData.cli_name;

            loadFields();

            saveButton.disabled = false;
            deleteButton.disabled = false;

        } else {
            console.error("Sikertelen adatlekérés:", response.status);
        }

    } catch (error) {
        console.error("Adatlekérési vagy feldolgozási hiba:", error);
    }

}

// Mentés gomb

editForm.addEventListener("submit", function (event) {

    event.preventDefault();

    if (clientData === null) {
        return;
    }

    const updatedFields = clientData.fields.map(function (field) {

        return {
            lbl_id: field.lbl_id,
            ctag_value: document.getElementById(
                "field_" + field.lbl_id
            ).value
        };

    });

    const updatedClient = {
        cli_id: clientData.cli_id,
        cli_name: clientName.value.trim(),
        fields: updatedFields
    };

    const jsonData = JSON.stringify(updatedClient);

    console.log("Módosított ügyféladatok:", jsonData);

});

// Törlés gomb

deleteButton.addEventListener("click", function () {

    const confirmed = confirm(
        "Biztosan törölni szeretnéd ezt az ügyfelet?"
    );

    if (confirmed) {
        console.log("Törlendő ügyfél azonosítója:", clientId);
    }

});

// Adatlekérés az oldal betöltésekor

getClient();