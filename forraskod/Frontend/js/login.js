// ./js/login.js

// HTML-elemek kiválasztása
sessionStorage.removeItem("token"); // kezdjük iszta lappal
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

    if (username === "" || password === "") {
        message.textContent = "Mindkét mező kitöltése kötelező!";
        message.style.color = "red";
        return;
    }

    // JavaScript-objektum létrehozása !! csak ebben a formában jó
    const loginData = {
        queryKey: "USER_LOGIN",
        parameters: [
            { name: "@usr_name", value: username },
            { name: "@plainpwd", value: password } //ezt ne változtasd meg !!!
        ]
    };
    // mar nem kell   const jsonData = JSON.stringify(loginData);
    const apiUrl = `${Stamp.getBaseUrl()}/Users`; // Backend elérési útvonala (automatikus localhost vagy IP)
   
    submitButton.disabled = true;   // Bejelentkezési gomb letiltása
    submitButton.textContent = "Bejelentkezés folyamatban...";

    try {
        // HTTP-kérés küldése a backendnek
      console.log("apiUrl {apiUrl}");
      const response = await fetch(apiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(loginData)
        });
        const responseText = await response.text();
        // Szerver válaszának feldolgozása
        if (response.ok) {
            console.log("responsetext:", responseText, "----endtext");

            const data = JSON.parse(responseText);
            // console.log(data); // még jól jöhet

            const { token } = data;
            sessionStorage.setItem("token", token);

            console.log("minden :", Stamp.getToken());
            console.log("userName", Stamp.getToken("userName"));

            message.textContent = "Sikeres bejelentkezés!";
            message.style.color = "green";
            setTimeout(function () {
                window.location.href = "./dashboard.html";
               // window.location.href = "./tablazat2.html";
            }, 200);
        // ---------- Hibakezelés ----------------------------------
        } else if (response.status === 401) {
            message.textContent = "Hibás felhasználónév vagy jelszó!";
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
