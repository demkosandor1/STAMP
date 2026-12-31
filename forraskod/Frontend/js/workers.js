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
        row.cells[2].textContent = worker.wrk_job_title ?? "";

        row.querySelector("input").value = worker.wrk_id;
        row.querySelector("input").setAttribute("aria-label", worker.wrk_name);
        row.cells[3].hidden = !canRename;

        workersTable.appendChild(row);

    });
}

workersTable.addEventListener("change", function () {
    closeWorkerPanel();
    const selectedWorker = document.querySelector(
        'input[name="selectedWorker"]:checked'
    );

    if (selectedWorker !== null && canRename) {
        editButton.hidden = false;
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
                closeWorkerPanel();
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

// Jogosultságok alkalmazása
newWorkerButton.hidden = !canCreate;
document.querySelector("thead th:last-child").hidden = !canRename;

newWorkerButton.addEventListener("click", function () {

    if (!canCreate) return;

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

    workerPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});

editButton.addEventListener("click", function () {

    if (!canRename) return;

    const selectedRadio = document.querySelector(
        'input[name="selectedWorker"]:checked'
    );

    if (selectedRadio === null) {
        return;
    }

    const worker = workers.find(function (w) {
        return Number(w.wrk_id) === Number(selectedRadio.value);
    });

    if (worker) {

        editingWorkerId = Number(worker.wrk_id);

        workerName.value = worker.wrk_name ?? "";
        workerJobTitle.value = worker.wrk_job_title ?? "";
        workerComment.value = worker.wrk_comment ?? "";

        workerPanelTitle.textContent = "Munkatárs adatainak módosítása";
        workerSaveButton.textContent = "Mentés";

        workerDeleteButton.hidden = !canDelete;
        workerPanel.hidden = false;

        workerPanel.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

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

const message = document.getElementById("message");

newWorkerButton.disabled = true;

async function getWorkers() {

    if (!canViewWorkers) {
        Stamp.showMessage("Nincs jogosultságod az adatok megtekintéséhez!", true);
        return;
    }

    try {

        const data = await Stamp.sendQuery("WORKER_LIST", []);
        workers = Array.isArray(data) ? data : [];

        loadWorkers();

        editButton.hidden = true;
        newWorkerButton.disabled = false;

    } catch (error) {

        Stamp.showMessage(error.message || "Sikertelen adatlekérés!", true);
        console.error(error);

    }
}

getWorkers();

// Űrlap (New/edit)
workerForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (workerSaveButton.disabled || workerPanel.hidden) {
        return;
    }

    const targetId = editingWorkerId === null ? 0 : Number(editingWorkerId);

    const parameters = [
        { name: "@wrk_id",        value: targetId },
        { name: "@wrk_name",      value: workerName.value.trim() },
        { name: "@wrk_job_title", value: workerJobTitle.value.trim() },
        { name: "@wrk_comment",   value: workerComment.value.trim() }
    ];

    workerSaveButton.disabled = true;

    try {

        await Stamp.sendQuery("WORKER_SET", parameters);

        Stamp.showMessage("Sikeres mentés!");

        closeWorkerPanel();
        searchInput.value = "";

        await getWorkers();

    } catch (error) {

        Stamp.showMessage(error.message || "Sikertelen mentés!", true);
        console.error(error);

    } finally {

        workerSaveButton.disabled = false;

    }

});

workerDeleteButton.addEventListener("click", async function () {

    if (editingWorkerId === null || workerSaveButton.disabled || !canDelete) {
        return;
    }

    const confirmed = confirm(
        "Biztosan törölni szeretnéd ezt a munkatársat?"
    );

    if (!confirmed) {
        return;
    }

    workerDeleteButton.disabled = true;
    workerSaveButton.disabled = true;

    try {

        await Stamp.sendQuery("WORKER_DELETE", [
            { name: "@wrk_id", value: Number(editingWorkerId) }
        ]);

        Stamp.showMessage("Sikeres törlés!");

        closeWorkerPanel();
        searchInput.value = "";

        await getWorkers();

    } catch (error) {

        Stamp.showMessage(error.message || "Sikertelen törlés!", true);
        console.error(error);

    } finally {

        workerDeleteButton.disabled = false;
        workerSaveButton.disabled = false;

    }

});
