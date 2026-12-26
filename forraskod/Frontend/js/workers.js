let workers = [];

const workersTable = document.getElementById("workersTable");
const editButton = document.getElementById("editButton");
const searchInput = document.getElementById("searchInput");

function loadWorkers() {

    workersTable.innerHTML = "";

    workers.forEach(function (worker) {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td></td>
            <td></td>
            <td></td>
            <td>
                <input type="radio" name="selectedWorker">
            </td>
        `;

        row.cells[0].textContent = worker.wrk_id;
        row.cells[1].textContent = worker.wrk_name;
        row.cells[2].textContent = worker.wrk_job_title;

        row.querySelector("input").value = worker.wrk_id;
        row.querySelector("input").setAttribute("aria-label", worker.wrk_name);

        workersTable.appendChild(row);

    });
}

workersTable.addEventListener("change", function () {
    closeWorkerPanel();
    const selectedWorker = document.querySelector(
        'input[name="selectedWorker"]:checked'
    );

    if (selectedWorker !== null) {
        editButton.hidden = false;
        closeWorkerPanel();
    } else {
        editButton.hidden = true;
    }

});

searchInput.addEventListener("input", function () {

    const searchValue = searchInput.value.toLowerCase().trim();
    const rows = workersTable.querySelectorAll("tr");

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

const newWorkerButton = document.getElementById("newWorkerButton");
const workerPanel = document.getElementById("workerPanel");
const workerPanelTitle = document.getElementById("workerPanelTitle");
const workerForm = document.getElementById("workerForm");

const workerName = document.getElementById("workerName");
const workerJobTitle = document.getElementById("workerJobTitle");
const workerComment = document.getElementById("workerComment");

const workerSaveButton = document.getElementById("workerSaveButton");
const workerCancelButton = document.getElementById("workerCancelButton");
const workerDeleteButton = document.getElementById("workerDeleteButton");

let editingWorkerId = null;

newWorkerButton.addEventListener("click", function () {

    editingWorkerId = null;

    workerForm.reset();

    workerPanelTitle.textContent = "Új munkatárs rögzítése";
    workerSaveButton.textContent = "Rögzítés";

    workerDeleteButton.hidden = true;
    workerPanel.hidden = false;

    const selectedRadio = document.querySelector(
        'input[name="selectedWorker"]:checked'
    );

    if (selectedRadio !== null) {
        selectedRadio.checked = false;
    }

    editButton.hidden = true;

});

editButton.addEventListener("click", function () {

    const selectedRadio = document.querySelector(
        'input[name="selectedWorker"]:checked'
    );

    if (selectedRadio === null) {
        return;
    }

    const worker = workers.find(function (worker) {
        return worker.wrk_id === Number(selectedRadio.value);
    });

    if (worker) {

        editingWorkerId = worker.wrk_id;

        workerName.value = worker.wrk_name;
        workerJobTitle.value = worker.wrk_job_title ?? "";
        workerComment.value = worker.wrk_comment ?? "";

        workerPanelTitle.textContent = "Munkatárs adatainak módosítása";
        workerSaveButton.textContent = "Mentés";

        workerDeleteButton.hidden = false;
        workerPanel.hidden = false;

    }

});

function closeWorkerPanel() {

    workerPanel.hidden = true;
    workerForm.reset();
    editingWorkerId = null;

}

workerCancelButton.addEventListener("click", function () {

    closeWorkerPanel();

});

//Űrlap (New/edit)
workerForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const workerData = {
        wrk_name: workerName.value.trim(),
        wrk_job_title: workerJobTitle.value.trim(),
        wrk_comment: workerComment.value.trim()
    };

    const jsonData = JSON.stringify(workerData);

    if (editingWorkerId === null) {

        console.log("POST kérés");
        console.log(jsonData);

    } else {

        console.log("PUT kérés");
        console.log("Módosítandó munkatárs:", editingWorkerId);
        console.log(jsonData);

    }

});

const message = document.getElementById("message");

const apiUrl = ${Stamp.getBaseUrl()}/Workers;

newWorkerButton.disabled = true;

async function getWorkers() {

    try {

        const response = await fetch(apiUrl, {
            method: "GET"
        });

        if (response.ok) {

            workers = await response.json();

            loadWorkers();

            editButton.hidden = true;
            newWorkerButton.disabled = false;

        } else {

            message.textContent = "Sikertelen adatlekérés!";
            message.style.color = "red";

        }

    } catch (error) {

        message.textContent = "Nem sikerült kapcsolódni a szerverhez!";
        message.style.color = "red";
        console.error(error);

    }
}

getWorkers();

workerForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (workerSaveButton.disabled || workerPanel.hidden) {
        return;
    }

    const workerData = {
        wrk_name: workerName.value.trim(),
        wrk_job_title: workerJobTitle.value.trim(),
        wrk_comment: workerComment.value.trim()
    };

    const jsonData = JSON.stringify(workerData);

    let method;
    let requestUrl;

    if (editingWorkerId === null) {

        method = "POST";
        requestUrl = apiUrl;

    } else {

        method = "PUT";
        requestUrl = apiUrl + "/" + editingWorkerId;

    }

    workerSaveButton.disabled = true;

    try {

        const response = await fetch(requestUrl, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: jsonData
        });

        if (response.ok) {

            message.textContent = "Sikeres mentés!";
            message.style.color = "green";

            closeWorkerPanel();

            searchInput.value = "";

            await getWorkers();

        } else {

            message.textContent = "Sikertelen mentés!";
            message.style.color = "red";

        }

    } catch (error) {

        message.textContent = "Nem sikerült kapcsolódni a szerverhez!";
        message.style.color = "red";
        console.error(error);

    } finally {

        workerSaveButton.disabled = false;

    }

});

workerDeleteButton.addEventListener("click", async function () {

    if (editingWorkerId === null || workerSaveButton.disabled) {
        return;
    }

    const confirmed = confirm(
        "Biztosan törölni szeretnéd ezt a munkatársat?"
    );

    if (!confirmed) {
        return;
    }

    const deleteUrl = apiUrl + "/" + editingWorkerId;

    workerDeleteButton.disabled = true;
    workerSaveButton.disabled = true;

    try {

        const response = await fetch(deleteUrl, {
            method: "DELETE"
        });

        if (response.ok) {

            message.textContent = "Sikeres törlés!";
            message.style.color = "green";

            closeWorkerPanel();

            searchInput.value = "";

            await getWorkers();

        } else {

            message.textContent = "Sikertelen törlés!";
            message.style.color = "red";

        }

    } catch (error) {

        message.textContent = "Nem sikerült kapcsolódni a szerverhez!";
        message.style.color = "red";
        console.error(error);

    } finally {

        workerDeleteButton.disabled = false;
        workerSaveButton.disabled = false;

    }

});