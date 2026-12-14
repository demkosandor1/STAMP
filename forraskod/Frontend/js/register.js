
// HTML-elemek kiválasztása
const form = document.getElementById("registerForm");
const message = document.getElementById("message");
const button = form.querySelector("button");

// Űrlap elküldésének figyelése
form.addEventListener("submit", async function(event) {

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

    if (password.length < 8 || password.length > 20) {
        message.textContent = "A jelszó 8-20 karakter hosszú lehet!";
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
        user_name: username,
        user_email: email,
        user_plainpwd: password,
        user_longname: fullname,
        user_phone: phone
    };

    // JSON-formátumba alakítás
    const jsonData = JSON.stringify(registrationData);

    //Fetch

   
// Backend elérési útvonala
     const apiUrl = "https://localhost:7231/stamp/Users";

    button.disabled = true;
    button.textContent = "Regisztráció folyamatban...";

    try {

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
        } else {
            message.textContent = "Sikertelen regisztráció!";
            message.style.color = "red";
        }

    } catch (error) {

        message.textContent = "Nem sikerült kapcsolódni a szerverhez!";
        message.style.color = "red";

    } finally {

        button.disabled = false;
        button.textContent = "Regisztráció";

    }


});

// Visszajelzés törlése az adatok módosításakor
form.addEventListener("input", function() {
    message.textContent = "";
});
