// ./js/permissions.js
const token    = sessionStorage.getItem("token");
const userName = Stamp.getTokenValue("userName");
const userRank = Stamp.getTokenValue("userRank");
const userId   = Stamp.getTokenValue("userId");

let users = [];

const usersTable = document.getElementById("usersTable");
const message = document.getElementById("message");

// Jogosultságok megnevezése
const rankNames = {
    "-1": "Letiltott",
    "0": "Vendég",
    "1": "Olvasó",
    "2": "Rögzítő",
    "4": "Szerkesztő",
    "8": "Törlő",
    "16": "Vezető",
    "32": "Adminisztrátor"
};

getUsers();

const editButton = document.getElementById("editButton");

usersTable.addEventListener("change", function () {
    rankPanel.hidden = true;
    const selectedUser = document.querySelector(
        'input[name="selectedUser"]:checked'
    );

    if (selectedUser !== null) {
        editButton.hidden = false;
    } else {
        editButton.hidden = true;
    }
});

const searchInput = document.getElementById("searchInput");
searchInput.addEventListener("input", function () {
    const searchValue = searchInput.value.toLowerCase().trim();
    const rows = usersTable.querySelectorAll("tr");

    rows.forEach(function (row) {
        const id = row.cells[0].textContent;
        const fullName = row.cells[1].textContent.toLowerCase();
        const username = row.cells[2].textContent.toLowerCase();

        if (id.includes(searchValue) ||
            fullName.includes(searchValue) ||
            username.includes(searchValue)) {

            row.hidden = false;

        } else {
            row.hidden = true;

            const radio = row.querySelector("input");

            if (radio.checked) {
                radio.checked = false;
                editButton.hidden = true;
                rankPanel.hidden = true;
            }
        }
    });
});

const rankPanel = document.getElementById("rankPanel");
const rankSelect = document.getElementById("rankSelect");

const selectedUserName = document.getElementById("selectedUserName");
const rankCancelButton = document.getElementById("rankCancelButton");

editButton.addEventListener("click", function () {
    const selectedRadio = document.querySelector(
        'input[name="selectedUser"]:checked'
    );

    if (selectedRadio === null) {
        return;
    }

    const selectedUser = users.find(function (user) {
        return Number(user.usr_id) === Number(selectedRadio.value);
    });

    if (selectedUser) {
        selectedUserName.textContent = selectedUser.usr_longname || selectedUser.usr_name;
        rankSelect.value = selectedUser.usr_rank;
        rankPanel.hidden = false;
    }
});

rankCancelButton.addEventListener("click", function () {
    rankPanel.hidden = true;
});

const rankSaveButton = document.getElementById("rankSaveButton");
const rankForm = document.getElementById("rankForm");

if (rankForm) {
    rankForm.addEventListener("submit", function (event) {
        event.preventDefault();
    });
}

// Mentés gomb (type="button") közvetlen kattintás eseménye -> USER_SET_RANKS
if (rankSaveButton) {
    rankSaveButton.addEventListener("click", async function (event) {
        event.preventDefault();

        const selectedRadio = document.querySelector(
            'input[name="selectedUser"]:checked'
        );

        if (selectedRadio === null || rankPanel.hidden) {
            return;
        }

        const targetUserId = Number(selectedRadio.value);
        const newRank = Number(rankSelect.value);
        console.log("Mentés indítása:", targetUserId, newRank);

        const rankApiUrl = `${Stamp.getBaseUrl()}/Users`;
        const requestData = {
            queryKey: "USER_SET_RANKS",
            parameters: [
                { name: "@token_usr_id", value: Number(userId) },
                { name: "@usr_id", value: targetUserId },
                { name: "@usr_rank", value: newRank }
            ]
        };

        rankSaveButton.disabled = true;

        try {
            const response = await fetch(rankApiUrl, {
                method: "POST",
                headers: Stamp.getHeaders(),
                body: JSON.stringify(requestData)
            });

            const responseText = await response.text();
            console.log("responsetext:", responseText);

            let data = JSON.parse(responseText);
            try {
                data = JSON.parse(responseText);
                // megnezzuk, hogy tomb-e, hnam akkro ctcs
                if (Array.isArray(data) && data.length > 0) {
                    data = data[0];
                }
            } catch {
                // Ha a szerver sima szöveget küldött JSON helyett
                data = { message: responseText };
            }
            if (response.ok) {
                const serverMsg = data.message || data.msg || data.error || data.statusText || "";          

                const { affectedRows, lastInsertId } = data;
   
                if (affectedRows > 0) {
                    message.textContent = "Sikeres jogosultságmódosítás!";
                    message.style.color = "green";
                    rankPanel.hidden = true;
                    editButton.hidden = true;
                    await getUsers();
                } else {
                    message.textContent = serverMsg || "Nem történt módosítás (0 érintett sor).";
                    message.style.color = "orange";
                }
            } else {
                let errorMsg = "Sikertelen jogosultságmódosítás!";
                try {
                    const errData = JSON.parse(responseText);
                    if (errData.error) errorMsg = errData.error;
                } catch { }
                message.textContent = errorMsg;
                message.style.color = "red";
            }

        } catch (error) {
          //  console.error("Hiba", error.message || error);
            message.textContent = "Nem sikerült kapcsolódni a szerverhez!";
            message.style.color = "red";
        } finally {
            rankSaveButton.disabled = false;
        }
    });
} // end rankSaveButton.addEventListener

// ----------- Felhasználók lekérése
async function getUsers() {
    try {
        const apiUrl = `${Stamp.getBaseUrl()}/Users`;
        const loginData = {
            queryKey: "USER_GET_RANKS",
            parameters: [
                { name: "@usr_id", value: userId },
                { name: "@usr_rank", value: userRank }
            ]
        };
        const jsonData = JSON.stringify(loginData);
        const response = await fetch(apiUrl, {
            method: "POST",
            headers: Stamp.getHeaders(),
            body: jsonData
        });

        console.log("kérés elkuldve");
        const responseText = await response.text();
        console.log("Szerver válasza:", responseText);

        if (response.ok) {
            users = JSON.parse(responseText);
            loadUsers();
        } else {
            message.textContent = "Sikertelen adatlekérés!";
            message.style.color = "red";
        }

    } catch (error) {
        message.textContent = error.message || "Hiba történt az adatlekérés során!";
        message.style.color = "red";
        console.error(message.textContent);
    }
} // end function getUsers()

// --------- Táblázat generálása
function loadUsers() {
    usersTable.innerHTML = "";
    users.forEach(function (user) {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td></td>
            <td></td>
            <td></td>
            <td></td>
            <td>
                <input type="radio" name="selectedUser">
            </td>
        `;

        row.cells[0].textContent = user.usr_id;
        row.cells[1].textContent = user.usr_longname;
        row.cells[2].textContent = user.usr_name;
        row.cells[3].textContent = rankNames[user.usr_rank] || `Szint: ${user.usr_rank}`;

        row.querySelector("input").value = user.usr_id;
        row.querySelector("input").setAttribute("aria-label", user.usr_name);

        usersTable.appendChild(row);
    });
} // end function loadUsers()
