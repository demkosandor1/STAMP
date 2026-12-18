document.getElementById("username").value = "1234";
document.getElementById("password").value = "1234";

// HTML-elemek kiválasztása
const form = document.getElementById("loginForm");
const message = document.getElementById("message");
const submitButton = form.querySelector('button[type="submit"]');


// Űrlap elküldésének kezelése
form.addEventListener("submit", async function (event) {
    event.preventDefault();

    message.textContent = "";

    // Beviteli mezők értékeinek kiolvasása
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;
    // Adatok ellenőrzése

    // JavaScript-objektum létrehozása
    const loginData = {
        usr_name: username,
        usr_plainpwd: password
    };

if (username === "" || password === "") {
    message.textContent = "Mindkét mező kitöltése kötelező!";
    message.style.color = "red";
    return;
}

    const jsonData = JSON.stringify(loginData);


// Backend ideiglenes elérési útvonala
const apiUrl = "https://localhost:7231/stamp/Users/Login";

// Bejelentkezési gomb letiltása
submitButton.disabled = true;
submitButton.textContent = "Bejelentkezés folyamatban...";

try {
    console.log("kérés küldes elott");
    // HTTP-kérés küldése a backendnek
    const response = await fetch(apiUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: jsonData
    });
    console.log("kérés elkuldve");
    const responseText = await response.text();
    console.log("Szerver válasza:", responseText);
    // Szerver válaszának feldolgozása
    
    if (response.ok) {

    const data = JSON.parse(responseText);

   console.log("Felhasználó neve:", data.usr_longname);

    sessionStorage.setItem("userName", data.usr_longname);
    sessionStorage.setItem("userRank", data.usr_rank);
    
    console.log("Tárolt név:", sessionStorage.getItem("userName"));


    message.textContent = "Sikeres bejelentkezés!";
    message.style.color = "green";

    setTimeout(function () {
        window.location.href = "./dashboard.html";
    }, 2000);

    } else if (response.status === 401) {
        message.textContent = "Hibás e-mail-cím vagy jelszó!";
        message.style.color = "red";

    } else if (response.status >= 500) {
        message.textContent = "Szerveroldali hiba történt!";
        message.style.color = "red";

    } else {
        message.textContent = "Sikertelen bejelentkezés!";
        message.style.color = "red";
    }

} catch (error) {

    message.textContent = "Nem sikerült kapcsolódni a szerverhez!";
    message.style.color = "red";
    console.error("Kapcsolódási hiba:", error);

} finally {

    submitButton.disabled = false;
    submitButton.textContent = "Bejelentkezés";
}

});

