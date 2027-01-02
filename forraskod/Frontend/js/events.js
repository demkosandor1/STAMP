const SHOP_ID = 1;

const eventsTableBody    = document.querySelector("#eventsTable tbody");
const searchInput        = document.getElementById("searchInput");
const newEventButton     = document.getElementById("newEventButton");
const saveAllButtons     = document.querySelectorAll(".save-all-btn");
const cancelAllButtons   = document.querySelectorAll(".cancel-all-btn");
const hiddenColHeader    = document.getElementById("hiddenColHeader");
const hiddenFilterHeader = document.getElementById("hiddenFilterHeader");
const dashboardLink      = document.getElementById("dashboardLink");

const filterDateFrom     = document.getElementById("filterDateFrom");
const filterDateTo       = document.getElementById("filterDateTo");
const filterClient       = document.getElementById("filterClient");
const filterItem         = document.getElementById("filterItem");
const filterService      = document.getElementById("filterService");
const filterWorker       = document.getElementById("filterWorker");
const clearFiltersButton = document.getElementById("clearFiltersButton");

const canEditEvents = userRank >= 4;

let originalEvents = [];
let lookups = {
    clients: [],
    item: [],
    services: [],
    workers: []
};

injectCustomStyles();

if (!canView) {
    const mainContainer = document.querySelector(".events-container");
    if (mainContainer) {
        mainContainer.innerHTML = '<h2>Nincs jogosultságod az oldal megtekintéséhez!</h2><p id="message" style="color: red;">Ez a felület nem érhető el.</p>';
    }
} else {
    if (canEditEvents) {
        newEventButton.hidden = false;
    }
    if (canEditHidden) {
        hiddenColHeader.hidden = false;
        hiddenFilterHeader.hidden = false;
    }

    initEventsPage();
}

function injectCustomStyles() {
    if (document.getElementById("events-custom-style")) return;
    const style = document.createElement("style");
    style.id = "events-custom-style";
    style.textContent = `
        header.events-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
        }
        header.events-header h1 {
            flex: 1;
            margin: 0;
        }
        header.events-header .header-center-title {
            flex: 0 0 auto;
            margin: 0;
            text-align: center;
        }
        header.events-header #dashboardLink {
            flex: 1;
            text-align: right;
        }
        .top-toolbar {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: flex-start;
            gap: 10px;
            width: 100%;
            margin-bottom: 12px;
        }
        .top-toolbar button {
            white-space: nowrap;
        }
        .top-action-btn.is-invisible {
            visibility: hidden;
            pointer-events: none;
        }
        .date-field {
            display: flex;
            align-items: center;
            gap: 4px;
        }
        .date-field label {
            font-size: 0.85rem;
            font-weight: 600;
            white-space: nowrap;
        }
        .date-field input[type="date"] {
            padding: 4px 6px;
            font-size: 0.85rem;
            border-radius: 4px;
            border: 1px solid rgba(128, 128, 128, 0.45);
            background-color: Canvas;
            color: CanvasText;
        }
        #eventsTable thead tr.filter-header-row th {
            padding: 6px 4px;
            vertical-align: bottom;
            background-color: rgba(128, 128, 128, 0.08);
        }
        #eventsTable thead tr.filter-header-row select {
            width: 100%;
            min-width: 105px;
            padding: 4px 6px;
            font-size: 0.85rem;
            border-radius: 4px;
            border: 1px solid rgba(128, 128, 128, 0.45);
            background-color: Canvas;
            color: CanvasText;
        }
        #eventsTable tbody td.num-cell {
            text-align: right;
            font-variant-numeric: tabular-nums;
            white-space: nowrap;
        }
        #eventsTable tbody td.readonly-total {
            font-weight: 600;
            opacity: 0.9;
            cursor: default;
            background-color: rgba(128, 128, 128, 0.06);
        }
        #eventsTable tbody tr.row-modified {
            background-color: rgba(245, 158, 11, 0.22) !important;
            outline: 1px solid rgba(245, 158, 11, 0.55);
            transition: background-color 0.2s ease;
        }
        #eventsTable tbody tr.row-new {
            background-color: rgba(16, 185, 129, 0.22) !important;
            outline: 1px solid rgba(16, 185, 129, 0.55);
            transition: background-color 0.2s ease;
        }
    `;
    document.head.appendChild(style);
}

function getFormattedDate(offsetDays = 0, baseDateStr = null) {
    const d = baseDateStr ? new Date(baseDateStr + "T00:00:00") : new Date();
    if (isNaN(d.getTime())) return "";
    d.setDate(d.getDate() + offsetDays);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

// Oldal betöltésekor: Ig = mai nap, Tól = Ig - 365 nap
function setInitialLoadDateFilters() {
    const todayStr = getFormattedDate(0);
    if (filterDateTo)   filterDateTo.value   = todayStr;
    if (filterDateFrom) filterDateFrom.value = getFormattedDate(-365, todayStr);
}

// Szűrők alaphelyzetbe gomb esetén: Ig = mai nap, Tól = 2000-01-01
function setResetDateFilters() {
    const todayStr = getFormattedDate(0);
    if (filterDateTo)   filterDateTo.value   = todayStr;
    if (filterDateFrom) filterDateFrom.value = "2000-01-01";
}

function formatNumber(val, decimals = 2) {
    const num = Number(val) || 0;
    return num.toLocaleString("hu-HU", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
    });
}

function calcTotal(measure, price) {
    const m = Number(measure) || 0;
    const p = Number(price) || 0;
    return Math.round(m * p * 100) / 100;
}

async function initEventsPage() {
    setInitialLoadDateFilters();
    bindFilterEvents();
    await loadLookups();
    await loadEvents();
    ensureLookupsFromEvents();
    populateFilterDropdowns();
    applyFilters();
}

async function loadLookups() {
    try {
        const rows = await Stamp.sendQuery("EVENTS_LOOKUPS", [
            { name: "@SHOP_ID", value: SHOP_ID }
        ]);

        lookups = { clients: [], item: [], services: [], workers: [] };
        if (Array.isArray(rows)) {
            rows.forEach(r => {
                const tbl  = (r.tbl ?? r.TBL ?? "").toString().trim().toLowerCase();
                const id   = Number(r.id ?? r.ID ?? 0);
                const name = (r.name ?? r.NAME ?? "").toString().trim();

                if (tbl && lookups[tbl] && id > 0) {
                    lookups[tbl].push({ id, name });
                }
            });
        }
    } catch (err) {
        console.error("Hiba a legördülő listák betöltésekor:", err);
        Stamp.showMessage("Hiba a törzsadatok betöltésekor!", true);
    }
}

function ensureLookupsFromEvents() {
    const addUnique = (arr, id, name) => {
        const numId = Number(id);
        if (numId > 0 && name && !arr.some(x => x.id === numId)) {
            arr.push({ id: numId, name: String(name) });
        }
    };

    originalEvents.forEach(evn => {
        addUnique(lookups.clients,  evn.evn_cli_id,  evn.cli_name);
        addUnique(lookups.item,     evn.evn_item_id, evn.item_name);
        addUnique(lookups.services, evn.evn_srv_id,  evn.srv_name);
        addUnique(lookups.workers,  evn.evn_wrk_id,  evn.wrk_name);
    });

    Object.keys(lookups).forEach(key => {
        lookups[key].sort((a, b) => a.name.localeCompare(b.name, "hu"));
    });
}

function populateFilterDropdowns() {
    fillSelect(filterClient,  lookups.clients,  "-- Összes ügyfél --");
    fillSelect(filterItem,    lookups.item,     "-- Összes jármű --");
    fillSelect(filterService, lookups.services, "-- Összes szolgáltatás --");
    fillSelect(filterWorker,  lookups.workers,  "-- Összes szerelő --");
}

function fillSelect(selectEl, items, defaultText) {
    if (!selectEl) return;
    const prevValue = selectEl.value;
    selectEl.innerHTML = "";

    const defOpt = document.createElement("option");
    defOpt.value = "";
    defOpt.textContent = defaultText;
    selectEl.appendChild(defOpt);

    items.forEach(item => {
        const opt = document.createElement("option");
        opt.value = String(item.id);
        opt.textContent = item.name;
        selectEl.appendChild(opt);
    });

    if (prevValue) {
        selectEl.value = prevValue;
    }
}

function bindFilterEvents() {
    if (filterDateTo) {
        filterDateTo.addEventListener("change", () => {
            if (filterDateTo.value && !filterDateFrom.value) {
                filterDateFrom.value = getFormattedDate(-365, filterDateTo.value);
            }
            applyFilters();
        });
    }

    if (filterDateFrom) {
        filterDateFrom.addEventListener("change", applyFilters);
    }

    [filterClient, filterItem, filterService, filterWorker].forEach(el => {
        if (el) {
            el.addEventListener("change", applyFilters);
        }
    });

    if (searchInput) {
        searchInput.addEventListener("input", applyFilters);
    }

    if (clearFiltersButton) {
        clearFiltersButton.addEventListener("click", () => {
            setResetDateFilters();
            filterClient.value  = "";
            filterItem.value    = "";
            filterService.value = "";
            filterWorker.value  = "";
            searchInput.value   = "";
            applyFilters();
        });
    }
}

function applyFilters() {
    const dateFrom = filterDateFrom.value;
    const dateTo   = filterDateTo.value;
    const cliVal   = filterClient.value;
    const itemVal  = filterItem.value;
    const srvVal   = filterService.value;
    const wrkVal   = filterWorker.value;
    const textQ    = searchInput.value.toLowerCase().trim();

    eventsTableBody.querySelectorAll("tr").forEach(tr => {
        if (Number(tr.dataset.evnId) === 0) {
            tr.hidden = false;
            return;
        }

        const rowDate = tr.dataset.evnDate || "";
        const rowCli  = tr.dataset.evnCliId || "";
        const rowItem = tr.dataset.evnItemId || "";
        const rowSrv  = tr.dataset.evnSrvId || "";
        const rowWrk  = tr.dataset.evnWrkId || "";

        let visible = true;

        if (dateFrom && rowDate < dateFrom) visible = false;
        if (dateTo   && rowDate > dateTo)   visible = false;
        if (cliVal   && rowCli  !== cliVal) visible = false;
        if (itemVal  && rowItem !== itemVal) visible = false;
        if (srvVal   && rowSrv  !== srvVal) visible = false;
        if (wrkVal   && rowWrk  !== wrkVal) visible = false;

        if (visible && textQ) {
            const rowText = tr.textContent.toLowerCase();
            if (!rowText.includes(textQ)) visible = false;
        }

        tr.hidden = !visible;
    });
}

async function loadEvents() {
    try {
        const hiddenFilter = canEditHidden ? -1 : 0;
        const data = await Stamp.sendQuery("EVENTS_LIST", [
            { name: "@SHOP_ID", value: SHOP_ID },
            { name: "@clid",    value: 0 },
            { name: "@id",      value: 0 },
            { name: "@hid",     value: hiddenFilter }
        ]);

        originalEvents = Array.isArray(data) ? data : [];
        renderTable(originalEvents);
        updateActionButtons();
    } catch (err) {
        console.error("Hiba az események betöltésekor:", err);
        Stamp.showMessage(err.message, true);
    }
}

function renderTable(list) {
    eventsTableBody.innerHTML = "";
    list.forEach(evn => {
        const tr = createEventRow(evn, false);
        eventsTableBody.appendChild(tr);
    });
}

function createEventRow(evn, isNew = false) {
    const tr = document.createElement("tr");
    tr.dataset.evnId = evn.evn_id;

    const measureVal = Number(evn.evn_measure || 0);
    const priceVal   = Number(evn.evn_price || 0);
    const totalVal   = calcTotal(measureVal, priceVal);

    const initialState = {
        evn_id:      Number(evn.evn_id),
        evn_date:    evn.evn_date || getFormattedDate(0),
        evn_cli_id:  Number(evn.evn_cli_id || 0),
        evn_item_id: Number(evn.evn_item_id || 0),
        evn_srv_id:  Number(evn.evn_srv_id || 0),
        evn_wrk_id:  Number(evn.evn_wrk_id || 0),
        evn_measure: measureVal,
        evn_unit:    evn.evn_unit || "",
        evn_price:   priceVal,
        evn_total:   totalVal,
        evn_comment: evn.evn_comment || "",
        evn_hidden:  Number(evn.evn_hidden || 0)
    };
    tr.dataset.original = JSON.stringify(initialState);

    if (isNew) {
        tr.classList.add("row-new", "row-modified");
    }

    const tdId = document.createElement("td");
    tdId.textContent = isNew ? "ÚJ" : evn.evn_id;
    tr.appendChild(tdId);

    tr.appendChild(createEditableCell(tr, "evn_date", initialState.evn_date, "date"));
    tr.appendChild(createEditableCell(tr, "evn_cli_id", initialState.evn_cli_id, "select", lookups.clients, evn.cli_name));
    tr.appendChild(createEditableCell(tr, "evn_item_id", initialState.evn_item_id, "select", lookups.item, evn.item_name));
    tr.appendChild(createEditableCell(tr, "evn_srv_id", initialState.evn_srv_id, "select", lookups.services, evn.srv_name));
    tr.appendChild(createEditableCell(tr, "evn_wrk_id", initialState.evn_wrk_id, "select", lookups.workers, evn.wrk_name));
    tr.appendChild(createEditableCell(tr, "evn_measure", initialState.evn_measure, "number", [], "", 3));
    tr.appendChild(createEditableCell(tr, "evn_unit", initialState.evn_unit, "text"));
    tr.appendChild(createEditableCell(tr, "evn_price", initialState.evn_price, "number", [], "", 2));

    const tdTotal = document.createElement("td");
    tdTotal.className = "num-cell readonly-total";
    tdTotal.dataset.field = "evn_total";
    tdTotal.title = "Automatikusan számított érték (Menny. × E.ár) – nem módosítható";
    tdTotal.textContent = formatNumber(initialState.evn_total, 2);
    tr.appendChild(tdTotal);

    tr.appendChild(createEditableCell(tr, "evn_comment", initialState.evn_comment, "text"));

    if (canEditHidden) {
        const tdHidden = document.createElement("td");
        const chk = document.createElement("input");
        chk.type = "checkbox";
        chk.checked = initialState.evn_hidden === 1;
        chk.disabled = !canEditEvents || isNew;
        chk.addEventListener("change", () => {
            tr.dataset.evnHidden = chk.checked ? "1" : "0";
            checkRowModified(tr);
        });
        tdHidden.appendChild(chk);
        tr.appendChild(tdHidden);
    }

    tr.dataset.evnDate    = initialState.evn_date;
    tr.dataset.evnCliId   = String(initialState.evn_cli_id);
    tr.dataset.evnItemId  = String(initialState.evn_item_id);
    tr.dataset.evnSrvId   = String(initialState.evn_srv_id);
    tr.dataset.evnWrkId   = String(initialState.evn_wrk_id);
    tr.dataset.evnMeasure = String(initialState.evn_measure);
    tr.dataset.evnUnit    = initialState.evn_unit;
    tr.dataset.evnPrice   = String(initialState.evn_price);
    tr.dataset.evnTotal   = String(initialState.evn_total);
    tr.dataset.evnComment = initialState.evn_comment;
    tr.dataset.evnHidden  = String(initialState.evn_hidden);

    return tr;
}

function updateRowCalculatedTotal(tr) {
    const m = Number(tr.dataset.evnMeasure) || 0;
    const p = Number(tr.dataset.evnPrice) || 0;
    const total = calcTotal(m, p);
    tr.dataset.evnTotal = String(total);

    const tdTotal = tr.querySelector('td[data-field="evn_total"]');
    if (tdTotal) {
        tdTotal.textContent = formatNumber(total, 2);
    }
}

function createEditableCell(tr, field, currentValue, type, optionsList = [], fallbackText = "", decimals = 2) {
    const td = document.createElement("td");
    td.dataset.field = field;
    if (type === "number") {
        td.classList.add("num-cell");
    }

    const getDisplayText = (val) => {
        if (type === "select") {
            const found = optionsList.find(o => o.id === Number(val));
            if (found) return found.name;
            if (Number(val) === 0) return "—";
            return fallbackText || `#${val}`;
        }
        if (type === "number") {
            return formatNumber(val, decimals);
        }
        return val || "";
    };

    td.textContent = getDisplayText(currentValue);

    if (!canEditEvents) return td;

    td.style.cursor = "pointer";
    td.title = "Kattints a szerkesztéshez";

    td.addEventListener("click", function () {
        if (td.querySelector("input, select")) return;

        const actualVal = getRowFieldValue(tr, field);
        td.textContent = "";

        let editor;
        if (type === "select") {
            editor = document.createElement("select");
            const emptyOpt = document.createElement("option");
            emptyOpt.value = "0";
            emptyOpt.textContent = "-- Válassz --";
            editor.appendChild(emptyOpt);

            optionsList.forEach(opt => {
                const option = document.createElement("option");
                option.value = String(opt.id);
                option.textContent = opt.name;
                if (Number(opt.id) === Number(actualVal)) {
                    option.selected = true;
                }
                editor.appendChild(option);
            });

            editor.addEventListener("change", () => {
                const newVal = Number(editor.value);
                setRowFieldValue(tr, field, newVal);
                checkRowModified(tr);
            });
        } else {
            editor = document.createElement("input");
            editor.type = type;
            if (type === "number") {
                editor.step = decimals === 3 ? "0.001" : "0.01";
                editor.style.textAlign = "right";
                editor.style.width = "90px";
            }
            editor.value = actualVal;

            editor.addEventListener("input", () => {
                const parsedVal = type === "number" ? (Number(editor.value) || 0) : editor.value;
                setRowFieldValue(tr, field, parsedVal);
                if (field === "evn_measure" || field === "evn_price") {
                    updateRowCalculatedTotal(tr);
                }
                checkRowModified(tr);
            });
        }

        let isCanceled = false;

        const commitEdit = () => {
            if (isCanceled) return;
            let newVal = editor.value;
            if (type === "select") newVal = Number(editor.value);
            if (type === "number") newVal = Number(editor.value) || 0;

            setRowFieldValue(tr, field, newVal);
            if (field === "evn_measure" || field === "evn_price") {
                updateRowCalculatedTotal(tr);
            }
            td.textContent = getDisplayText(newVal);
            checkRowModified(tr);
        };

        editor.addEventListener("blur", commitEdit);
        editor.addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                editor.blur();
            } else if (e.key === "Escape") {
                isCanceled = true;
                setRowFieldValue(tr, field, actualVal);
                if (field === "evn_measure" || field === "evn_price") {
                    updateRowCalculatedTotal(tr);
                }
                td.textContent = getDisplayText(actualVal);
                checkRowModified(tr);
            }
        });

        td.appendChild(editor);
        editor.focus();
        if (type === "number" || type === "text") {
            editor.select();
        }
    });

    return td;
}

function getRowFieldValue(tr, field) {
    const map = {
        evn_date:    tr.dataset.evnDate,
        evn_cli_id:  Number(tr.dataset.evnCliId),
        evn_item_id: Number(tr.dataset.evnItemId),
        evn_srv_id:  Number(tr.dataset.evnSrvId),
        evn_wrk_id:  Number(tr.dataset.evnWrkId),
        evn_measure: Number(tr.dataset.evnMeasure),
        evn_unit:    tr.dataset.evnUnit,
        evn_price:   Number(tr.dataset.evnPrice),
        evn_total:   Number(tr.dataset.evnTotal),
        evn_comment: tr.dataset.evnComment,
        evn_hidden:  Number(tr.dataset.evnHidden)
    };
    return map[field];
}

function setRowFieldValue(tr, field, val) {
    if (field === "evn_date")    tr.dataset.evnDate = val;
    if (field === "evn_cli_id")  tr.dataset.evnCliId = String(val);
    if (field === "evn_item_id") tr.dataset.evnItemId = String(val);
    if (field === "evn_srv_id")  tr.dataset.evnSrvId = String(val);
    if (field === "evn_wrk_id")  tr.dataset.evnWrkId = String(val);
    if (field === "evn_measure") tr.dataset.evnMeasure = String(val);
    if (field === "evn_unit")    tr.dataset.evnUnit = val;
    if (field === "evn_price")   tr.dataset.evnPrice = String(val);
    if (field === "evn_total")   tr.dataset.evnTotal = String(val);
    if (field === "evn_comment") tr.dataset.evnComment = val;
    if (field === "evn_hidden")  tr.dataset.evnHidden = String(val);
}

function checkRowModified(tr) {
    const evnId = Number(tr.dataset.evnId);
    if (evnId === 0) {
        tr.classList.add("row-modified");
        updateActionButtons();
        return;
    }

    const orig = JSON.parse(tr.dataset.original);
    const isChanged =
        orig.evn_date    !== tr.dataset.evnDate ||
        orig.evn_cli_id  !== Number(tr.dataset.evnCliId) ||
        orig.evn_item_id !== Number(tr.dataset.evnItemId) ||
        orig.evn_srv_id  !== Number(tr.dataset.evnSrvId) ||
        orig.evn_wrk_id  !== Number(tr.dataset.evnWrkId) ||
        orig.evn_measure !== Number(tr.dataset.evnMeasure) ||
        orig.evn_unit    !== tr.dataset.evnUnit ||
        orig.evn_price   !== Number(tr.dataset.evnPrice) ||
        orig.evn_comment !== tr.dataset.evnComment ||
        orig.evn_hidden  !== Number(tr.dataset.evnHidden);

    tr.classList.toggle("row-modified", isChanged);
    updateActionButtons();
}

function getTotalUnsavedChangesCount() {
    let changeCount = 0;
    const rows = eventsTableBody.querySelectorAll("tr");

    rows.forEach(tr => {
        const evnId = Number(tr.dataset.evnId);
        if (evnId === 0) {
            changeCount += 1;
            return;
        }
        const orig = JSON.parse(tr.dataset.original);
        if (orig.evn_date    !== tr.dataset.evnDate)            changeCount++;
        if (orig.evn_cli_id  !== Number(tr.dataset.evnCliId))   changeCount++;
        if (orig.evn_item_id !== Number(tr.dataset.evnItemId))  changeCount++;
        if (orig.evn_srv_id  !== Number(tr.dataset.evnSrvId))   changeCount++;
        if (orig.evn_wrk_id  !== Number(tr.dataset.evnWrkId))   changeCount++;
        if (orig.evn_measure !== Number(tr.dataset.evnMeasure)) changeCount++;
        if (orig.evn_unit    !== tr.dataset.evnUnit)            changeCount++;
        if (orig.evn_price   !== Number(tr.dataset.evnPrice))   changeCount++;
        if (orig.evn_comment !== tr.dataset.evnComment)         changeCount++;
        if (orig.evn_hidden  !== Number(tr.dataset.evnHidden))  changeCount++;
    });

    return changeCount;
}

function updateActionButtons() {
    const hasChanges = getTotalUnsavedChangesCount() > 0;
    saveAllButtons.forEach(btn => {
        if (btn.classList.contains("top-action-btn")) {
            btn.classList.toggle("is-invisible", !hasChanges);
        } else {
            btn.hidden = !hasChanges;
        }
    });
    cancelAllButtons.forEach(btn => {
        if (btn.classList.contains("top-action-btn")) {
            btn.classList.toggle("is-invisible", !hasChanges);
        } else {
            btn.hidden = !hasChanges;
        }
    });
}

newEventButton.addEventListener("click", function () {
    if (!canEditEvents) return;

    const newRowData = {
        evn_id:      0,
        evn_date:    getFormattedDate(0),
        evn_cli_id:  Number(filterClient.value || 0),
        evn_item_id: Number(filterItem.value || 0),
        evn_srv_id:  Number(filterService.value || 0),
        evn_wrk_id:  Number(filterWorker.value || 0),
        evn_measure: 1,
        evn_unit:    "db",
        evn_price:   0,
        evn_total:   0,
        evn_comment: "",
        evn_hidden:  0
    };

    const tr = createEventRow(newRowData, true);
    eventsTableBody.prepend(tr);
    updateActionButtons();
});

function handleCancelAll() {
    const changesCount = getTotalUnsavedChangesCount();

    if (changesCount >= 2) {
        const msg = "Összesen " + changesCount + " mentetlen változtatásod van.\nBiztosan elveted az összes módosítást?";
        const confirmed = window.confirm(msg);
        if (!confirmed) return;
    }

    renderTable(originalEvents);
    applyFilters();
    updateActionButtons();
    Stamp.showMessage("Változtatások elvetve.");
}

cancelAllButtons.forEach(btn => {
    btn.addEventListener("click", handleCancelAll);
});

if (dashboardLink) {
    dashboardLink.addEventListener("click", function (event) {
        if (getTotalUnsavedChangesCount() > 0) {
            const msg = "Mentetlen változtatásaid vannak az oldalon!\nBiztosan elhagyod az oldalt mentés nélkül?";
            const leave = window.confirm(msg);
            if (!leave) {
                event.preventDefault();
            }
        }
    });
}

window.addEventListener("beforeunload", function (event) {
    if (getTotalUnsavedChangesCount() > 0) {
        event.preventDefault();
        event.returnValue = "";
    }
});

async function handleSaveAll() {
    if (!canEditEvents) return;

    const activeEditor = eventsTableBody.querySelector("input:focus, select:focus");
    if (activeEditor) activeEditor.blur();

    const modifiedRows = eventsTableBody.querySelectorAll("tr.row-modified");
    if (modifiedRows.length === 0) return;

    const payload = [];
    modifiedRows.forEach(tr => {
        const measure = Number(tr.dataset.evnMeasure) || 0;
        const price   = Number(tr.dataset.evnPrice) || 0;
        payload.push({
            evn_id:      Number(tr.dataset.evnId),
            evn_date:    tr.dataset.evnDate,
            evn_cli_id:  Number(tr.dataset.evnCliId),
            evn_item_id: Number(tr.dataset.evnItemId),
            evn_srv_id:  Number(tr.dataset.evnSrvId),
            evn_wrk_id:  Number(tr.dataset.evnWrkId),
            evn_measure: measure,
            evn_unit:    tr.dataset.evnUnit,
            evn_price:   price,
            evn_total:   calcTotal(measure, price),
            evn_comment: tr.dataset.evnComment,
            evn_hidden:  Number(tr.dataset.evnHidden)
        });
    });

    try {
        await Stamp.sendQuery("EVENTS_SAVE", [
            { name: "@SHOP_ID",   value: SHOP_ID },
            { name: "@json_data", value: JSON.stringify(payload) }
        ]);

        Stamp.showMessage("Változások sikeresen mentve!");
        await loadEvents();
        ensureLookupsFromEvents();
        populateFilterDropdowns();
        applyFilters();
    } catch (err) {
        console.error("Hiba mentés közben:", err);
        Stamp.showMessage(err.message, true);
    }
}

saveAllButtons.forEach(btn => {
    btn.addEventListener("click", handleSaveAll);
});
