const SHOP_ID = 1;

const searchInput              = document.getElementById("searchInput");
const filterDateFrom           = document.getElementById("filterDateFrom");
const filterDateTo             = document.getElementById("filterDateTo");
const clearFiltersButton       = document.getElementById("clearFiltersButton");

const dropdownFiltersBar       = document.getElementById("dropdownFiltersBar");
const filterClient             = document.getElementById("filterClient");
const filterItem               = document.getElementById("filterItem");
const filterService            = document.getElementById("filterService");
const filterWorker             = document.getElementById("filterWorker");

const gomb1Button              = document.getElementById("gomb1");
const gomb2Button              = document.getElementById("gomb2");
const gomb3Button              = document.getElementById("gomb3");

const statisticsTableContainer = document.getElementById("statisticsTableContainer");
const statisticsTableHead      = document.getElementById("statisticsTableHead");
const statisticsTableBody      = document.getElementById("statisticsTableBody");

let allEvents = [];
let isDataLoaded = false;
let currentMode = null;
let lookups = {
    clients: [],
    item: [],
    services: [],
    workers: []
};

injectCustomStyles();

if (!canView) {
    const mainContainer = document.querySelector(".statistics-container");
    if (mainContainer) {
        mainContainer.innerHTML = '<h2>Nincs jogosultságod az oldal megtekintéséhez!</h2><p id="message" style="color: red;">Ez a felület nem érhető el.</p>';
    }
} else {
    initStatisticsPage();
}

function injectCustomStyles() {
    if (document.getElementById("statistics-custom-style")) return;
    const style = document.createElement("style");
    style.id = "statistics-custom-style";
    style.textContent = `
        header.statistics-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
        }
        header.statistics-header h1 {
            flex: 1;
            margin: 0;
        }
        header.statistics-header .header-center-title {
            flex: 0 0 auto;
            margin: 0;
            text-align: center;
        }
        header.statistics-header #dashboardLink {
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
            margin-bottom: 14px;
        }
        .top-toolbar input[type="search"],
        .top-toolbar input[type="date"],
        button.toolbar-btn {
            height: 36px;
            box-sizing: border-box;
            padding: 0 14px;
            font-size: 0.9rem;
            line-height: 1.2;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            white-space: nowrap;
        }
        .top-toolbar input[type="search"] {
            padding: 0 10px;
        }
        .top-toolbar input[type="date"] {
            padding: 0 8px;
            border-radius: 4px;
            border: 1px solid rgba(128, 128, 128, 0.45);
            background-color: Canvas;
            color: CanvasText;
        }
        .report-buttons-row {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: center;
            gap: 14px;
            width: 100%;
            margin: 8px 0 16px 0;
        }
        .report-buttons-row button.active-report {
            outline: 2px solid currentColor;
            font-weight: 700;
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
        .filter-bar-row {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin-bottom: 12px;
        }
        .filter-bar-row select {
            height: 34px;
            padding: 0 8px;
            font-size: 0.88rem;
            border-radius: 4px;
            border: 1px solid rgba(128, 128, 128, 0.45);
            background-color: Canvas;
            color: CanvasText;
            min-width: 160px;
        }
        #statisticsTable td.num-cell,
        #statisticsTable th.num-cell {
            text-align: right;
            font-variant-numeric: tabular-nums;
            white-space: nowrap;
        }
        #statisticsTable tr.subtotal-item-row td,
        #statisticsTable tr.subtotal-client-row td,
        #statisticsTable tr.subtotal-service-row td,
        #statisticsTable tr.grand-total-row td {
            text-align: center;
            font-variant-numeric: tabular-nums;
            white-space: nowrap;
        }
        #statisticsTable tr.subtotal-item-row {
            background-color: rgba(59, 130, 246, 0.14) !important;
            font-weight: 600;
        }
        #statisticsTable tr.subtotal-client-row {
            background-color: rgba(245, 158, 11, 0.18) !important;
            font-weight: 700;
        }
        #statisticsTable tr.subtotal-service-row {
            background-color: rgba(16, 185, 129, 0.18) !important;
            font-weight: 700;
        }
        /* Nagyobb sorköz az ügyfél / szolgáltatás blokkok után elválasztó sor helyett */
        #statisticsTable tr.group-end-gap td {
            border-bottom: 16px solid transparent !important;
        }
        #statisticsTable tr.grand-total-row {
            background-color: rgba(128, 128, 128, 0.22) !important;
            font-weight: 800;
            border-top: 2px solid rgba(128, 128, 128, 0.6);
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

function setInitialLoadDateFilters() {
    const todayStr = getFormattedDate(0);
    if (filterDateTo)   filterDateTo.value   = todayStr;
    if (filterDateFrom) filterDateFrom.value = getFormattedDate(-365, todayStr);
}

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

async function initStatisticsPage() {
    setInitialLoadDateFilters();
    bindFilterEvents();
    bindReportButtons();
    await ensureDataLoaded();
}

async function ensureDataLoaded() {
    if (isDataLoaded) return true;
    await loadEvents();
    buildLookupsFromEvents();
    populateFilterDropdowns();
    return isDataLoaded;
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

        allEvents = Array.isArray(data) ? data : [];
        isDataLoaded = true;
    } catch (err) {
        console.error("Hiba a statisztikai adatok betöltésekor:", err);
        Stamp.showMessage(err.message || "Hiba az adatok betöltésekor!", true);
        isDataLoaded = false;
    }
}

function buildLookupsFromEvents() {
    lookups = { clients: [], item: [], services: [], workers: [] };

    const addUnique = (arr, id, name) => {
        const numId = Number(id);
        if (numId > 0 && name && !arr.some(x => x.id === numId)) {
            arr.push({ id: numId, name: String(name) });
        }
    };

    allEvents.forEach(evn => {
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
    const refreshIfActive = () => {
        if (currentMode === "client_breakdown") renderClientBreakdown();
        if (currentMode === "service_stats")    renderServiceStats();
    };

    if (filterDateTo) {
        filterDateTo.addEventListener("change", () => {
            if (filterDateTo.value && !filterDateFrom.value) {
                filterDateFrom.value = getFormattedDate(-365, filterDateTo.value);
            }
            refreshIfActive();
        });
    }

    if (filterDateFrom) {
        filterDateFrom.addEventListener("change", refreshIfActive);
    }

    [filterClient, filterItem, filterService, filterWorker].forEach(el => {
        if (el) {
            el.addEventListener("change", refreshIfActive);
        }
    });

    if (searchInput) {
        searchInput.addEventListener("input", refreshIfActive);
    }

    if (clearFiltersButton) {
        clearFiltersButton.addEventListener("click", () => {
            setResetDateFilters();
            filterClient.value  = "";
            filterItem.value    = "";
            filterService.value = "";
            filterWorker.value  = "";
            searchInput.value   = "";
            refreshIfActive();
        });
    }
}

function bindReportButtons() {
    if (gomb1Button) {
        gomb1Button.addEventListener("click", async () => {
            await ensureDataLoaded();
            currentMode = "client_breakdown";
            gomb1Button.classList.add("active-report");
            gomb2Button.classList.remove("active-report");
            dropdownFiltersBar.hidden = false;
            statisticsTableContainer.hidden = false;
            renderClientBreakdown();
        });
    }

    if (gomb2Button) {
        gomb2Button.addEventListener("click", async () => {
            await ensureDataLoaded();
            currentMode = "service_stats";
            gomb2Button.classList.add("active-report");
            gomb1Button.classList.remove("active-report");
            dropdownFiltersBar.hidden = false;
            statisticsTableContainer.hidden = false;
            renderServiceStats();
        });
    }

    if (gomb3Button) {
        gomb3Button.addEventListener("click", () => {
            exportPrintablePdf();
        });
    }
}

function getFilteredEvents() {
    const dateFrom = filterDateFrom.value;
    const dateTo   = filterDateTo.value;
    const cliVal   = filterClient.value;
    const itemVal  = filterItem.value;
    const srvVal   = filterService.value;
    const wrkVal   = filterWorker.value;
    const textQ    = searchInput.value.toLowerCase().trim();

    return allEvents.filter(evn => {
        const rowDate = evn.evn_date || "";
        const rowCli  = String(evn.evn_cli_id || "");
        const rowItem = String(evn.evn_item_id || "");
        const rowSrv  = String(evn.evn_srv_id || "");
        const rowWrk  = String(evn.evn_wrk_id || "");

        if (dateFrom && rowDate < dateFrom) return false;
        if (dateTo   && rowDate > dateTo)   return false;
        if (cliVal   && rowCli  !== cliVal) return false;
        if (itemVal  && rowItem !== itemVal) return false;
        if (srvVal   && rowSrv  !== srvVal) return false;
        if (wrkVal   && rowWrk  !== wrkVal) return false;

        if (textQ) {
            const combined = [
                evn.evn_id, evn.evn_date, evn.cli_name, evn.item_name,
                evn.srv_name, evn.wrk_name, evn.evn_comment
            ].join(" ").toLowerCase();
            if (!combined.includes(textQ)) return false;
        }

        return true;
    }).map(evn => {
        const m = Number(evn.evn_measure || 0);
        const p = Number(evn.evn_price || 0);
        const t = (evn.evn_total !== undefined && evn.evn_total !== null)
            ? Number(evn.evn_total)
            : calcTotal(m, p);

        return {
            ...evn,
            cliDisplay:  evn.cli_name  || (Number(evn.evn_cli_id)  === 0 ? "Nincs ügyfél" : `#${evn.evn_cli_id}`),
            itemDisplay: evn.item_name || (Number(evn.evn_item_id) === 0 ? "Nincs jármű"  : `#${evn.evn_item_id}`),
            srvDisplay:  evn.srv_name  || (Number(evn.evn_srv_id)  === 0 ? "Nincs szolgáltatás" : `#${evn.evn_srv_id}`),
            wrkDisplay:  evn.wrk_name  || (Number(evn.evn_wrk_id)  === 0 ? "—" : `#${evn.evn_wrk_id}`),
            measureNum:  m,
            priceNum:    p,
            totalNum:    t
        };
    });
}

function renderUnifiedHeader() {
    statisticsTableHead.innerHTML = `
        <tr>
            <th>Ügyfél</th>
            <th>Jármű</th>
            <th>Szolgáltatás</th>
            <th>Dátum</th>
            <th>Szerelő</th>
            <th class="num-cell">Menny.</th>
            <th>M.e.</th>
            <th class="num-cell">E.ár</th>
            <th class="num-cell">Össz.</th>
            <th>Megjegyzés</th>
        </tr>
    `;
}

function createDetailRowElement(row) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
        <td>${escapeHtml(row.cliDisplay)}</td>
        <td>${escapeHtml(row.itemDisplay)}</td>
        <td>${escapeHtml(row.srvDisplay)}</td>
        <td>${escapeHtml(row.evn_date || "")}</td>
        <td>${escapeHtml(row.wrkDisplay)}</td>
        <td class="num-cell">${formatNumber(row.measureNum, 3)}</td>
        <td>${escapeHtml(row.evn_unit || "")}</td>
        <td class="num-cell">${formatNumber(row.priceNum, 2)}</td>
        <td class="num-cell">${formatNumber(row.totalNum, 2)}</td>
        <td>${escapeHtml(row.evn_comment || "")}</td>
    `;
    return tr;
}

// GOMB 1: Ügyfél bontása
function renderClientBreakdown() {
    const filtered = getFilteredEvents();

    filtered.sort((a, b) => {
        const c1 = a.cliDisplay.localeCompare(b.cliDisplay, "hu");
        if (c1 !== 0) return c1;
        const c2 = a.itemDisplay.localeCompare(b.itemDisplay, "hu");
        if (c2 !== 0) return c2;
        const c3 = a.srvDisplay.localeCompare(b.srvDisplay, "hu");
        if (c3 !== 0) return c3;
        return (a.evn_date || "").localeCompare(b.evn_date || "");
    });

    renderUnifiedHeader();
    statisticsTableBody.innerHTML = "";

    if (filtered.length === 0) {
        statisticsTableBody.innerHTML = '<tr><td colspan="10">Nincs a szűrésnek megfelelő adat.</td></tr>';
        return;
    }

    let grandTotal = 0;
    let grandRowCount = 0;
    let i = 0;

    while (i < filtered.length) {
        const currentCliId = Number(filtered[i].evn_cli_id || 0);
        let clientSum = 0;
        let clientRowCount = 0;

        while (i < filtered.length && Number(filtered[i].evn_cli_id || 0) === currentCliId) {
            const currentItemId = Number(filtered[i].evn_item_id || 0);
            let itemSum = 0;
            let itemRowCount = 0;

            while (
                i < filtered.length &&
                Number(filtered[i].evn_cli_id || 0) === currentCliId &&
                Number(filtered[i].evn_item_id || 0) === currentItemId
            ) {
                const row = filtered[i];
                itemSum        += row.totalNum;
                clientSum      += row.totalNum;
                grandTotal     += row.totalNum;
                itemRowCount   += 1;
                clientRowCount += 1;
                grandRowCount  += 1;

                statisticsTableBody.appendChild(createDetailRowElement(row));
                i++;
            }

            const trItemSub = document.createElement("tr");
            trItemSub.className = "subtotal-item-row";
            trItemSub.innerHTML = `
                <td>Összesen</td>
                <td>${itemRowCount} db</td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td></td>
                <td>${formatNumber(itemSum, 2)}</td>
                <td></td>
            `;
            statisticsTableBody.appendChild(trItemSub);
        }

        const trCliSub = document.createElement("tr");
        trCliSub.className = "subtotal-client-row group-end-gap";
        trCliSub.innerHTML = `
            <td>Ügyfél összesen</td>
            <td>${clientRowCount} db</td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td>${formatNumber(clientSum, 2)}</td>
            <td></td>
        `;
        statisticsTableBody.appendChild(trCliSub);
    }

    const trGrand = document.createElement("tr");
    trGrand.className = "grand-total-row";
    trGrand.innerHTML = `
        <td>MINDÖSSZESEN:</td>
        <td>${grandRowCount} db</td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
        <td>${formatNumber(grandTotal, 2)}</td>
        <td></td>
    `;
    statisticsTableBody.appendChild(trGrand);
}

// GOMB 2: Szolgáltatásonkénti bontás
function renderServiceStats() {
    const filtered = getFilteredEvents();

    filtered.sort((a, b) => {
        const c1 = a.srvDisplay.localeCompare(b.srvDisplay, "hu");
        if (c1 !== 0) return c1;
        const c2 = a.cliDisplay.localeCompare(b.cliDisplay, "hu");
        if (c2 !== 0) return c2;
        const c3 = a.itemDisplay.localeCompare(b.itemDisplay, "hu");
        if (c3 !== 0) return c3;
        return (a.evn_date || "").localeCompare(b.evn_date || "");
    });

    renderUnifiedHeader();
    statisticsTableBody.innerHTML = "";

    if (filtered.length === 0) {
        statisticsTableBody.innerHTML = '<tr><td colspan="10">Nincs a szűrésnek megfelelő adat.</td></tr>';
        return;
    }

    let grandTotal = 0;
    let grandRowCount = 0;
    let i = 0;

    while (i < filtered.length) {
        const currentSrvId = Number(filtered[i].evn_srv_id || 0);
        let srvSum      = 0;
        let srvMeasure  = 0;
        let srvRowCount = 0;

        while (i < filtered.length && Number(filtered[i].evn_srv_id || 0) === currentSrvId) {
            const row = filtered[i];
            srvSum        += row.totalNum;
            srvMeasure    += row.measureNum;
            grandTotal    += row.totalNum;
            srvRowCount   += 1;
            grandRowCount += 1;

            statisticsTableBody.appendChild(createDetailRowElement(row));
            i++;
        }

        const trSrvSub = document.createElement("tr");
        trSrvSub.className = "subtotal-service-row group-end-gap";
        trSrvSub.innerHTML = `
            <td>Szolgáltatás összesen</td>
            <td>${srvRowCount} db</td>
            <td></td>
            <td></td>
            <td></td>
            <td>${formatNumber(srvMeasure, 3)}</td>
            <td></td>
            <td></td>
            <td>${formatNumber(srvSum, 2)}</td>
            <td></td>
        `;
        statisticsTableBody.appendChild(trSrvSub);
    }

    const trGrand = document.createElement("tr");
    trGrand.className = "grand-total-row";
    trGrand.innerHTML = `
        <td>MINDÖSSZESEN:</td>
        <td>${grandRowCount} db</td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
        <td></td>
        <td>${formatNumber(grandTotal, 2)}</td>
        <td></td>
    `;
    statisticsTableBody.appendChild(trGrand);
}

// GOMB 3: Nyomtatás / PDF mentés (nyomtatóbarát PDF előnézet és Mentés PDF-ként)
function exportPrintablePdf() {
    if (!currentMode || statisticsTableContainer.hidden) {
        Stamp.showMessage("Előbb válassz egy kimutatást (Ügyfél bontása vagy Szolgáltatásonkénti bontás)!", true);
        return;
    }

    const title = currentMode === "client_breakdown"
        ? "Ügyfél bontása"
        : "Szolgáltatásonkénti bontás";

    const filePrefix = currentMode === "client_breakdown" ? "ugyfel_bontasa" : "szolgaltatasonkenti_bontas";
    const docTitle = `${filePrefix}_${getFormattedDate(0)}`;
    const periodText = `${filterDateFrom.value || "—"} – ${filterDateTo.value || "—"}`;
    const createdText = new Date().toLocaleString("hu-HU");

    const tableClone = document.getElementById("statisticsTable").cloneNode(true);
    tableClone.querySelectorAll("tbody tr").forEach(tr => {
        if (tr.hidden) tr.remove();
    });

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
        Stamp.showMessage("A böngésző letiltotta a felugró ablakot! Engedélyezd a felugró ablakokat a PDF mentéshez.", true);
        return;
    }

    const htmlDoc = `<!DOCTYPE html>
<html lang="hu">
<head>
    <meta charset="UTF-8">
    <title>${escapeHtml(docTitle)}</title>
    <style>
        @page {
            size: A4 landscape;
            margin: 12mm;
        }
        body {
            font-family: Arial, Helvetica, sans-serif;
            color: #111;
            background: #fff;
            margin: 0;
            padding: 16px;
            font-size: 11px;
        }
        .pdf-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            border-bottom: 2px solid #222;
            padding-bottom: 8px;
            margin-bottom: 14px;
        }
        .pdf-header h1 {
            font-size: 16px;
            margin: 0 0 4px 0;
        }
        .pdf-header h2 {
            font-size: 13px;
            margin: 0;
            font-weight: 600;
        }
        .pdf-meta {
            text-align: right;
            font-size: 11px;
            line-height: 1.5;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            font-variant-numeric: tabular-nums;
        }
        th, td {
            border: 1px solid #bbb;
            padding: 5px 7px;
            text-align: left;
        }
        th {
            background-color: #eaeaea;
            font-weight: 700;
        }
        td.num-cell, th.num-cell {
            text-align: right;
            white-space: nowrap;
        }
        tr.subtotal-item-row td,
        tr.subtotal-client-row td,
        tr.subtotal-service-row td,
        tr.grand-total-row td {
            text-align: center;
            white-space: nowrap;
        }
        tr.subtotal-item-row {
            background-color: #eef5ff;
            font-weight: 600;
        }
        tr.subtotal-client-row {
            background-color: #fff6e5;
            font-weight: 700;
        }
        tr.subtotal-service-row {
            background-color: #eafaf1;
            font-weight: 700;
        }
        tr.group-end-gap td {
            border-bottom: 14px solid #ffffff;
        }
        tr.grand-total-row {
            background-color: #dcdcdc;
            font-weight: 800;
            border-top: 2px solid #333;
        }
        @media print {
            body {
                padding: 0;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
        }
    </style>
</head>
<body>
    <div class="pdf-header">
        <div>
            <h1>STAMP - Barcika Autoszerviz Kft.</h1>
            <h2>${escapeHtml(title)}</h2>
        </div>
        <div class="pdf-meta">
            <div><strong>Időszak:</strong> ${escapeHtml(periodText)}</div>
            <div><strong>Készült:</strong> ${escapeHtml(createdText)}</div>
        </div>
    </div>
    ${tableClone.outerHTML}
    <script>
        window.onload = function() {
            window.focus();
            window.print();
        };
    <\/script>
</body>
</html>`;

    printWindow.document.open();
    printWindow.document.write(htmlDoc);
    printWindow.document.close();
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
