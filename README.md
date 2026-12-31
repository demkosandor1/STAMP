1. A projekt célja
A STAMP ügyfelek, járművek, munkatársak, szolgáltatások és események nyilvántartására szolgáló webalkalmazás. A vizsgaverzió egy autószerviz működését modellezi, de később más szolgáltatókra is bővíthető.

2. Technológiák
Backend: C#, ASP.NET Core Web API, .NET 10, Dapper
Adatbázis: MySQL
Frontend: HTML, CSS, JavaScript
Hitelesítés: JWT

3. Szükséges programok
- .NET 10 SDK
- MySQL 8.4.7 
- XAMPP 8.2.12
- Chrome vagy Edge 120+ (ajánlott)

4. Indítás
- Indítsd el az adatbázis-kiszolgálót, és phpMyAdminban hozz létre egy üres stamp adatbázist (utf8mb4_hungarian_ci). Importáld az adatbazis/stamp_full20261229_dump.sql fájlt. Meglévő adatokról készíts mentést!
- A forraskod/Backend/StampService/appsettings.json fájlban állítsd be a ConnectionStrings:DefaultConnection értékét (localhost, 3306, stamp, saját hozzáférés).
- A projekt gyökeréből futtasd:

   cd forraskod/Backend/StampService
   dotnet restore
   dotnet dev-certs https --trust
   dotnet run --no-launch-profile

   Backend: http://localhost:5108/stamp/Users
- Nyisd meg a forraskod/Frontend/index.html fájlt böngészőben vagy Live Serverrel.

5. Használat
A dashboard csempéi a bejelentkezett felhasználó rankja alapján jelennek meg:

-1: Letiltott
 0: Vendég
 1: Olvasó
 2: Rögzítő
 4: Szerkesztő
 8: Törlő
16: Vezető
32: Adminisztrátor

Helyi tesztfiók: tesztadmin  ; jelszó: Teszt1234 (rank: 32).

6. Mappák
- adatbazis/ – SQL-fájlok
- forraskod/Backend/StampService/ – backend
- forraskod/Frontend/ – frontend (HTML, css/, js/, images/)
- dokumentum/ – dokumentáció
- prezentacio/ – prezentáció
- telepito_portable/ – telepítési segédfájlok

7. Ismert hiányosságok
- A szolgáltatások, statisztikák, beállítások és rendszeradminisztráció még hiányos.
- A felhasználói adatmódosítás, jelszókezelés és szerveroldali jogosultság-ellenőrzés véglegesítendő.
- A több üzlet közötti választás nem része a vizsgaverziónak.
