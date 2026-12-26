// HTML-elemek kiválasztása
const form = document.getElementById("registerForm");
const message = document.getElementById("message");
const button = form.querySelector("button");

// Űrlap elküldésének figyelése
form.addEventListener("submit", async function (event) {

    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const fullname = document.getElementById("fullname").value.trim();
    const phone = document.getElementById("phone").value.trim();

        // Adatellenőrzések
        if (username.length < 4 || username.length > 20) {
            message.textContent = "A felhasználónév 4-20 karakter hosszú lehet!";
            message.style.color = "red";
            return;
        }
    
        if (password.length < 4 || password.length > 20) {
            message.textContent = "A jelszó 4-20 karakter hosszú lehet!";
            message.style.color = "red";
            return;
        }
    
        if (password !== confirmPassword) {
            message.textContent = "A két jelszó nem egyezik!";
            message.style.color = "red";
            return;
        }
    
        if (phone !== "" && !/^\+?[0-9][0-9 -]*$/.test(phone)) {
            message.textContent = "Hibás telefonszámformátum!";
            message.style.color = "red";
            return;
        }

    // javascript-objektum létrehozása
    const registrationData = {
        queryKey: "USER_REGISTER",
        parameters: [
            { name: "@usr_name", value: username },
            { name: "@usr_email", value: email },
            { name: "@plainpwd", value: password },
            { name: "@usr_longname", value: fullname },
            { name: "@usr_phone", value: phone }
        ]
    };

    // JSON-formátumba alakítás
    const jsonData = JSON.stringify(registrationData);
    console.log(jsonData);

    // Backend elérési útvonala (automatikus localhost vagy IP)
    const apiUrl = `${Stamp.getBaseUrl()}/Users`;

    button.disabled = true;
    button.textContent = "Regisztráció folyamatban...";

    try {
        // HTTP-kérés küldése a backendnek
        const response = await fetch(apiUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: jsonData
        });

        if (response.ok) {
            message.textContent = "Sikeres regisztráció!";
            message.style.color = "green";

            setTimeout(function () {
                window.location.href = "./loginpage.html";
            }, 2000);

        } else if (response.status === 400) {
            message.textContent = "Hibás regisztrációs adatok!";
            message.style.color = "red";

        } else if (response.status === 409) {
            message.textContent = "A felhasználó már létezik!";
            message.style.color = "red";

        } else if (response.status >= 500) {
            message.textContent = "Szerveroldali hiba történt!";
            message.style.color = "red";

        } else {
            message.textContent = "Sikertelen regisztráció!";
            message.style.color = "red";
        }

    } catch (error) {
        message.textContent = "Nem sikerült kapcsolódni a szerverhez!";
        message.style.color = "red";
        console.error("Kapcsolódási hiba:", error);

    } finally {
        button.disabled = false;
        button.textContent = "Regisztráció";
    }
});

// Visszajelzés törlése az adatok módosításakor
form.addEventListener("input", function () {
    message.textContent = "";
});
