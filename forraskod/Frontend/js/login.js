// HTML-elemek kiválasztása
const form = document.getElementById("loginForm");
const message = document.getElementById("message");
const submitButton = form.querySelector('button[type="submit"]');

// Űrlap elküldésének kezelése
form.addEventListener("submit", async function (event) {
    event.preventDefault();

    message.textContent = "";

    // Beviteli mezők értékeinek kiolvasása
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    // JavaScript-objektum létrehozása
    const loginData = {
        user_email: email,
        user_plainpwd: password
    };

    const jsonData = JSON.stringify(loginData);
});