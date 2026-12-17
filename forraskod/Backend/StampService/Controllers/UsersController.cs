using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using MySqlConnector;
using StampService.Models;
using System.Linq.Expressions;
using System.Security.Cryptography;
using System.Text;

namespace StampService.Controllers
{
    
    [ApiController]
    [Route("stamp/[controller]")]
    // [Authorize]
    public class UsersController : ControllerBase
    {
        private readonly string _connectionString;
        public UsersController(IConfiguration configuration)
        {
            _connectionString = configuration.GetConnectionString("DefaultConnection")
                ?? throw new InvalidOperationException("Hiányzó adatbázis kapcsolat!");
            Console.WriteLine("hello from cronroller.cs");
        }

        // GET: api/users (Összes felhasználó lekérdezése)
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Users>>> GetUsers()
        {
            var users = new List<Users>();

            await using var connection = new MySqlConnection(_connectionString);
            await connection.OpenAsync();

            var query = @"SELECT usr_id, usr_shop_id, usr_rank, usr_name, usr_email, 
                                 usr_longname, usr_phone, usr_pwd_reminder, 
                                 usr_expire, usr_created, usr_comment, usr_hidden 
                          FROM users";

            await using var command = new MySqlCommand(query, connection);
            await using var reader = await command.ExecuteReaderAsync();

            while (await reader.ReadAsync())
            {
                users.Add(MapReaderToUser(reader));
            }

            return Ok(users);
        }

        // GET: api/users/5 (Egy felhasználó lekérdezése ID alapján)
        [HttpGet("{id}")]
        public async Task<ActionResult<Users>> GetUser(int id)
        {
            await using var connection = new MySqlConnection(_connectionString);
            await connection.OpenAsync();

            var query = @"SELECT usr_id, usr_shop_id, usr_rank, usr_name, usr_email, 
                                 usr_longname, usr_phone, usr_pwd_reminder, 
                                 usr_expire, usr_created, usr_comment, usr_hidden 
                          FROM users WHERE usr_id = @id";

            await using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@id", id);

            await using var reader = await command.ExecuteReaderAsync();
            if (await reader.ReadAsync())
            {
                return Ok(MapReaderToUser(reader));
            }

            return NotFound(new { message = "A felhasználó nem található." });
        }

        // POST: api/users (Új felhasználó létrehozása)
        [HttpPost]
        public async Task<ActionResult<Users>> CreateUser([FromBody] Users user)
        {
            await using var connection = new MySqlConnection(_connectionString);
            await connection.OpenAsync();

            var hashedPwd = string.IsNullOrEmpty(user.usr_pwd) ? null : ComputeSha256Hash(user.usr_pwd);

            var query = @"INSERT INTO users 
                          (usr_shop_id, usr_rank, usr_name, usr_email, usr_longname, usr_phone, 
                           usr_pwd_reminder, usr_pwd, usr_expire, usr_comment, usr_hidden) 
                          VALUES 
                          (@shopId, @rank, @name, @email, @longname, @phone, 
                           @reminder, @pwd, @expire, @comment, @hidden);
                          SELECT LAST_INSERT_ID();";

            await using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@shopId", user.usr_shop_id);
            command.Parameters.AddWithValue("@rank", user.usr_rank);
            command.Parameters.AddWithValue("@name", user.usr_name);
            command.Parameters.AddWithValue("@email", (object?)user.usr_email ?? DBNull.Value);
            command.Parameters.AddWithValue("@longname", (object?)user.usr_longname ?? DBNull.Value);
            command.Parameters.AddWithValue("@phone", (object?)user.usr_phone ?? DBNull.Value);
            command.Parameters.AddWithValue("@reminder", (object?)user.usr_pwd_reminder ?? DBNull.Value);
            command.Parameters.AddWithValue("@pwd", (object?)hashedPwd ?? DBNull.Value);
            command.Parameters.AddWithValue("@expire", (object?)user.usr_expire ?? 300);
            command.Parameters.AddWithValue("@comment", (object?)user.usr_comment ?? DBNull.Value);
            command.Parameters.AddWithValue("@hidden", (object?)user.usr_hidden ?? 0);

            user.usr_id = Convert.ToInt32(await command.ExecuteScalarAsync());
            user.usr_pwd = null; // Biztonsági okokból nem küldjük vissza a jelszót
            user.usr_created = DateTime.Now;

            return CreatedAtAction(nameof(GetUser), new { id = user.usr_id }, user);
        }

        // PUT: api/users/5 (Felhasználó módosítása)
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateUser(int id, [FromBody] Users user)
        {
            await using var connection = new MySqlConnection(_connectionString);
            await connection.OpenAsync();

            var query = @"UPDATE users SET 
                            usr_shop_id = @shopId,
                            usr_rank = @rank,
                            usr_name = @name,
                            usr_email = @email,
                            usr_longname = @longname,
                            usr_phone = @phone,
                            usr_pwd_reminder = @reminder,
                            usr_expire = @expire,
                            usr_comment = @comment,
                            usr_hidden = @hidden
                          WHERE usr_id = @id";

            await using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@id", id);
            command.Parameters.AddWithValue("@shopId", user.usr_shop_id);
            command.Parameters.AddWithValue("@rank", user.usr_rank);
            command.Parameters.AddWithValue("@name", user.usr_name);
            command.Parameters.AddWithValue("@email", (object?)user.usr_email ?? DBNull.Value);
            command.Parameters.AddWithValue("@longname", (object?)user.usr_longname ?? DBNull.Value);
            command.Parameters.AddWithValue("@phone", (object?)user.usr_phone ?? DBNull.Value);
            command.Parameters.AddWithValue("@reminder", (object?)user.usr_pwd_reminder ?? DBNull.Value);
            command.Parameters.AddWithValue("@expire", (object?)user.usr_expire ?? 300);
            command.Parameters.AddWithValue("@comment", (object?)user.usr_comment ?? DBNull.Value);
            command.Parameters.AddWithValue("@hidden", (object?)user.usr_hidden ?? 0);

            var rowsAffected = await command.ExecuteNonQueryAsync();
            if (rowsAffected == 0)
            {
                return NotFound(new { message = "A felhasználó nem található." });
            }

            return NoContent();
        }

        // DELETE: api/users/5 (Felhasználó törlése)
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            await using var connection = new MySqlConnection(_connectionString);
            await connection.OpenAsync();

            var query = "DELETE FROM users WHERE usr_id = @id";
            await using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@id", id);

            var rowsAffected = await command.ExecuteNonQueryAsync();
            if (rowsAffected == 0)
            {
                return NotFound(new { message = "A felhasználó nem található." });
            }

            return NoContent();
        }
        // POST: api/users/login
        [HttpPost("login")]
        public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request)
        {
            await using var connection = new MySqlConnection(_connectionString);
            await connection.OpenAsync();
            /* authentikáció
             var claims = new List<Claim>
{           new Claim(ClaimTypes.Name, "felhasznalo@pelda.hu"),
            new Claim(ClaimTypes.Role, "Admin")
}           ;

            var claimsIdentity = new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme);
            await HttpContext.SignInAsync(
             CookieAuthenticationDefaults.AuthenticationScheme,
            new ClaimsPrincipal(claimsIdentity)); 
             */
            /*
             kijelenteztetés
             await HttpContext.SignOutAsync(CookieAuthenticationDefaults.AuthenticationSch
             */


            var query = @"SELECT usr_id, usr_shop_id, usr_rank, usr_name, usr_email, 
                                 usr_longname, usr_pwd, usr_expire, usr_hidden 
                          FROM users 
                          WHERE usr_name = @name 
                          LIMIT 1";

            await using var command = new MySqlCommand(query, connection);
            command.Parameters.AddWithValue("@name", request.usr_name);

            await using var reader = await command.ExecuteReaderAsync();
            if (!await reader.ReadAsync())
            {
                return Unauthorized(new { message = "Hibás felhasználónév vagy jelszó." });
            }

            // Rejtett (töröltnek jelölt) felhasználó ellenőrzése
            var isHidden = !reader.IsDBNull(reader.GetOrdinal("usr_hidden")) && reader.GetSByte("usr_hidden") != 0;
            if (isHidden)
            {
                return Unauthorized(new { message = "A felhasználói fiók inaktív." });
            }

            // Jogosultság (usr_rank) ellenőrzése
            var rank = reader.GetInt32("usr_rank");
            if (rank < 0)
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { message = "A felhasználói fiók le van tiltva." });
            }

            // Jelszó ellenőrzése (SHA-256 hash összehasonlítás)
            var storedHash = reader.IsDBNull(reader.GetOrdinal("usr_pwd")) ? null : reader.GetString("usr_pwd");
            var inputHash = ComputeSha256Hash(request.usr_pwd);

            if (string.IsNullOrEmpty(storedHash) || !string.Equals(storedHash, inputHash, StringComparison.OrdinalIgnoreCase))
            {
                return Unauthorized(new { message = "Hibás felhasználónév vagy jelszó." });
            }

            // Sikeres belépés válasz összeállítása
            var response = new LoginResponse
            {
                usr_id = reader.GetInt32("usr_id"),
                usr_shop_id = reader.GetInt32("usr_shop_id"),
                usr_name = reader.GetString("usr_name"),
                usr_longname = reader.IsDBNull(reader.GetOrdinal("usr_longname")) ? null : reader.GetString("usr_longname"),
                usr_email = reader.IsDBNull(reader.GetOrdinal("usr_email")) ? null : reader.GetString("usr_email"),
                usr_rank = rank,
                //usr_expire = reader.IsDBNull(reader.GetOrdinal("usr_expire")) ? 300 : reader.GetInt32("usr_expire")
            };

            return Ok(response);
        }
        // -
        
        // Segédmetódus az adatok kiolvasásához és a NULL értékek kezeléséhez
        private static Users MapReaderToUser(MySqlDataReader reader)
        {
            return new Users
            {
                usr_id = reader.GetInt32("usr_id"),
                usr_shop_id = reader.GetInt32("usr_shop_id"),
                usr_rank = reader.GetInt32("usr_rank"),
                usr_name = reader.GetString("usr_name"),
                usr_email = reader.IsDBNull(reader.GetOrdinal("usr_email")) ? null : reader.GetString("usr_email"),
                usr_longname = reader.IsDBNull(reader.GetOrdinal("usr_longname")) ? null : reader.GetString("usr_longname"),
                usr_phone = reader.IsDBNull(reader.GetOrdinal("usr_phone")) ? null : reader.GetString("usr_phone"),
                usr_pwd_reminder = reader.IsDBNull(reader.GetOrdinal("usr_pwd_reminder")) ? null : reader.GetString("usr_pwd_reminder"),
                usr_expire = reader.IsDBNull(reader.GetOrdinal("usr_expire")) ? null : reader.GetInt32("usr_expire"),
                usr_created = reader.IsDBNull(reader.GetOrdinal("usr_created")) ? null : reader.GetDateTime("usr_created"),
                usr_comment = reader.IsDBNull(reader.GetOrdinal("usr_comment")) ? null : reader.GetString("usr_comment"),
                usr_hidden = reader.IsDBNull(reader.GetOrdinal("usr_hidden")) ? null : reader.GetSByte("usr_hidden")
            };
        }

        // Segédmetódus a 64 karakteres SHA-256 jelszó hash készítéséhez
        private static string ComputeSha256Hash(string rawData)
        {
            var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(rawData));
            var builder = new StringBuilder();
            foreach (var b in bytes)
            {
                builder.Append(b.ToString("x2"));
            }
            return builder.ToString();
        }
    }
}