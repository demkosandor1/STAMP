const eventsTable = document.getElementById("eventsTable");

function loadEvents(events) {

    eventsTable.innerHTML = "";

    if (events.length === 0) {
        return;
    }

    // Oszlopnevek meghatározása
    const columns = Object.keys(events[0]);

    // Fejléc létrehozása
    const thead = document.createElement("thead");
    const headerRow = document.createElement("tr");

    columns.forEach(function (column) {
        const th = document.createElement("th");
        th.textContent = column;
        headerRow.appendChild(th);
    });
    

    thead.appendChild(headerRow);
    eventsTable.appendChild(thead);

    // Táblázat sorainak létrehozása
    const tbody = document.createElement("tbody");

    events.forEach(function (event) {

        const row = document.createElement("tr");

        columns.forEach(function (column) {
            const td = document.createElement("td");
            td.textContent = event[column] ?? "";
            row.appendChild(td);
        });

        tbody.appendChild(row);
    });

    eventsTable.appendChild(tbody);
}