// ./js/dashboard.js

const userName     = Stamp.getToken("userName");
const userLongName = Stamp.getToken("userLongname");
const userRank     = Stamp.getToken("userRank");

// HTML-elemek kiválasztása
const welcomeUser  = document.getElementById("username");
const userRole     = document.getElementById("userRole");
const logoutButton = document.getElementById("logoutButton");
const logotext     = document.getElementById("logo1");

if (logoutButton) {
    logoutButton.addEventListener("click", function () {
        // elég a tokent törölni
        sessionStorage.removeItem("token");
        window.location.replace("./loginpage.html");
    });
}

if (!userName) {
    if (logotext) logotext.textContent = "Vendég";
    // Külön oldal teszteléshez csak akkor irányítunk át, ha TEST_MODE = false
    if (!Stamp.TEST_MODE) {
        window.location.replace("./loginpage.html");
    }
} else if (logotext) {
    logotext.textContent = userName;
}

// Jogosultsági szintek megnevezése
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

// Felhasználó nevének megjelenítése
if (welcomeUser) {
    welcomeUser.textContent = userLongName || userName || "";
}

// Jogosultsági szint megjelenítése
if (userRole && userRank !== null) {
    userRole.textContent = rankNames[userRank] || `Szint: ${userRank}`;
}
