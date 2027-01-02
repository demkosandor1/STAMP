// HTML-elemek kiválasztása
const form = document.getElementById("registerForm");
const message = document.getElementById("message");
const button = form.querySelector("button");
let buttonDefaultText="Regisztráció";
let randomPwd = null ; //ez még nem a végleges érték
const token    = sessionStorage.getItem("token");
 
let userid = null ;  
if (token) {   // ha van token akkor kitöltjük a mezőket
    userid   = Stamp.getToken("token_usr_id");
/*       
    console.log("id",userid);
    console.log("name",Stamp.getToken("token_usr_name"));
    console.log("long",Stamp.getToken("token_usr_longname"));
    console.log("phone",Stamp.getToken("token_usr_phone"));
    console.log("rank",Stamp.getToken("token_usr_rank"));
    console.log("expire",Stamp.getToken("token_usr_expire"));
    console.log('email',Stamp.getToken("token_usr_email"));
    
    console.log('remind',Stamp.getToken("token_usr_pwd_remi"));
    console.log('comment',Stamp.getToken("userPhonetoken_usr_comment"));
    console.log("ph", Stamp.getToken("token_usr_phone"));
    userid   = Stamp.getToken("token_usr_id");
    phone    = Stamp.getToken("token_usr_phone");
*/    
    // beviteli mezők feltöltése tokenből
    document.getElementById("username").value = Stamp.getToken("token_usr_name");
    document.getElementById("fullname").value = Stamp.getToken("token_usr_longname");
    document.getElementById("phone").value    = Stamp.getToken("token_usr_phone");    
    document.getElementById("email").value    = Stamp.getToken("token_usr_email");
   // let randomPwd= Stamp.genRandom(20);
  //  document.getElementById("password").value = Stamp.genRandom(20);
  //  document.getElementById("confirmPassword").value = document.getElementById("password").value;    
    document.getElementById("reminder").value =Stamp.getToken("token_pwd_reminder");      
// !!!!
    buttonDefaultText="Adatmódoítás";

    //adatmódosítáa Feliratok és Gonbok értékét módosítani
//!!!!
}
button.textContent = buttonDefaultText;


// Űrlap elküldésének figyelése
form.addEventListener("submit", async function (event) {

    event.preventDefault();
   
    console.log('urlapkuldes');
    const username = document.getElementById("username").value.trim();
    const fullname = document.getElementById("fullname").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;    
 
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
        if (password === randomPwd){
           password = null; // lettek a jelszó mezők vátoztatva
                            // Update lesz de a jelszó t nem irjuk felül randommal
                            //sql script a null miatt nem módoítja a jelszóz
        }
        
    console.log("passwordD",password);
    console.log("random",randomPwd);
    console.log("userid",userid);
    // javascript-objektum létrehozása
    const registrationData = {
        queryKey: "USER_REGISTER",
        parameters: [
            { name: "@usr_id", value: userid }, // vagy tokenből jött, vagy NULL
            { name: "@usr_name", value: username },
            { name: "@usr_email", value: email },
            { name: "@plainpwd", value: password },
            { name: "@usr_longname", value: fullname },
            { name: "@usr_phone", value: phone },
            { name: "@usr_pwd_reminder", value: reminder}
        ]
    };

    // JSON-formátumba alakítás
    const jsonData = JSON.stringify(registrationData);
    console.log(jsonData);

    // Backend elérési útvonala (automatikus localhost vagy IP)
    const apiUrl = `${Stamp.getBaseUrl()}/Users`;

    button.disabled = true;
    button.textContent = buttonDefaultText+" folyamatban...";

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
            console.log("response",response.text);        
            message.textContent = "Sikeres "+buttonDefaultText+"!";
            message.style.color = "green";

            setTimeout(function () {
                window.location.href = "./loginpage.html";
            }, 200);

        } else if (response.status === 400) {
            message.textContent = "Hibás adatok!";
            message.style.color = "red";

        } else if (response.status === 409) {
            message.textContent = "A felhasználó már létezik!";
            message.style.color = "red";

        } else if (response.status >= 500) {
            message.textContent = "Szerveroldali hiba történt!";
            message.style.color = "red";

        } else {
            message.textContent = "Sikertelen "+buttonDefaultText+"!";
            message.style.color = "red";
        }

    } catch (error) {
        message.textContent = "Nem sikerült kapcsolódni a szerverhez!";
        message.style.color = "red";
        console.error("Kapcsolódási hiba:", error);

    } finally {
        button.disabled = false;
        button.textContent = buttonDefaultText;
    }
});

// Visszajelzés törlése az adatok módosításakor
form.addEventListener("input", function () {
    message.textContent = "";
});
