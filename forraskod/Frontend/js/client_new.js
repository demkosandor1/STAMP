let fields = [];

const clientFields = document.getElementById("clientFields");
const clientName = document.getElementById("clientName");
const newClientForm = document.getElementById("newClientForm");
const saveButton = document.getElementById("saveButton");
const message = document.getElementById("message");

function loadFields() {

    clientFields.innerHTML = "";

    fields.forEach(function (field) {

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

        group.appendChild(label);
        group.appendChild(input);

        clientFields.appendChild(group);

    });

    saveButton.disabled = false;
}

const labelsApiUrl = "https://localhost:7231/stamp/Clients/Labels";

async function getLabels() {

    try {

        const response = await fetch(labelsApiUrl, {
            method: "GET"
        });

        if (response.ok) {

            fields = await response.json();

            loadFields();

        } else {

            message.textContent = "Nem sikerült betölteni az adatmezőket!";
            message.style.color = "red";

        }

    } catch (error) {

        message.textContent = "Nem sikerült kapcsolódni a szerverhez!";
        message.style.color = "red";
        console.error(error);

    }
}

getLabels();

const clientsApiUrl = "https://localhost:7231/stamp/Clients";

newClientForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (saveButton.disabled) {
        return;
    }

    const newFields = fields.map(function (field) {

        return {
            lbl_id: field.lbl_id,
            ctag_value: document.getElementById(
                "field_" + field.lbl_id
            ).value
        };

    });

    const newClient = {
        cli_name: clientName.value.trim(),
        fields: newFields
    };

    const jsonData = JSON.stringify(newClient);

    saveButton.disabled = true;

    message.textContent = "Rögzítés folyamatban...";
    message.style.color = "#1e293b";

    try {

        const response = await fetch(clientsApiUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: jsonData
        });

        if (response.ok) {

            message.textContent = "Sikeres ügyfélrögzítés!";
            message.style.color = "green";

            setTimeout(function () {
                window.location.href = "./clients.html";
            }, 2000);

            return;

        } else {

            message.textContent = "Sikertelen ügyfélrögzítés!";
            message.style.color = "red";

        }

    } catch (error) {

        message.textContent = "Nem sikerült kapcsolódni a szerverhez!";
        message.style.color = "red";
        console.error(error);

    }

    saveButton.disabled = false;

});