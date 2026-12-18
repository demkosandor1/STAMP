const logoutButton = document.getElementById("logoutButton");

logoutButton.addEventListener("click", function () {

    sessionStorage.removeItem("userName");
    sessionStorage.removeItem("userRank");

    window.location.replace("./loginpage.html");
});

// Tárolt felhasználói adatok kiolvasása

const userName = sessionStorage.getItem("userName");
const userRank = sessionStorage.getItem("userRank");

// HTML-elemek kiválasztása

const welcomeUser = document.getElementById("username");
const userRole = document.getElementById("userRole");

// Jogosultsági szintek megnevezése

const rankNames = {
    "0": "Vendég",
    "1": "Olvasó",
    "2": "Rögzítő",
    "4": "Szerkesztő",
    "8": "Törlő",
    "16": "Vezető",
    "32": "Adminisztrátor"
};

// Felhasználó nevének megjelenítése

if (userName) {
    welcomeUser.textContent = userName;
}

// Jogosultsági szint megjelenítése

if (userRank !== null) {
    userRole.textContent = rankNames[userRank];
}