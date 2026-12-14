using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using MySqlConnector;
namespace StampService.Controllers
{
    [ApiController]
    [Route("stamp/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly MySqlDataSource _dataSource;

        public UsersController(MySqlDataSource dataSource)
        {
            _dataSource = dataSource;
        }

        // GET: stamp/UsersController
        [HttpGet]
        public ActionResult Index()
        {
            return Ok("ez a gyoker");
        }
        
        // GET: stamp/UsersController/list
        [HttpGet("list")]
        public async Task<ActionResult<List<Users>>> GetList()
        {
            var users = new List<Users>();

            // Kapcsolat megnyitása a DataSource-ból (automatikusan bezáródik a blokk végén)
            await using var connection = await _dataSource.OpenConnectionAsync();

            // SQL parancs összeállítása (írd át a tábla és oszlopneveket a sajátodra!)
            await using var command = new MySqlCommand("SELECT user_id,user_name,user_email FROM users", connection);
            await using var reader = await command.ExecuteReaderAsync();

            // Sorok beolvasása
            while (await reader.ReadAsync())
            {
                users.Add(new Users
                {
                    user_id = reader.GetInt32("user_id"),
                    user_name = reader.GetString("user_name"),
                    user_email = reader.IsDBNull(reader.GetOrdinal("user_email")) ? null : reader.GetString("user_email")
                });
            }

            return Ok(users);
        }
        
        // GET: stamp/UsersController/list2
        [HttpGet("list2")]
        public async Task<ActionResult<List<Users>>> GetList2()
        {
            var users = new List<Users>();

            // Kapcsolat megnyitása a DataSource-ból (automatikusan bezáródik a blokk végén)
            await using var connection = await _dataSource.OpenConnectionAsync();

            // SQL parancs összeállítása (írd át a tábla és oszlopneveket a sajátodra!)
            await using var command = new MySqlCommand("SELECT user_id,user_name FROM users", connection);
            await using var reader = await command.ExecuteReaderAsync();

            // Sorok beolvasása
            while (await reader.ReadAsync())
            {
                users.Add(new Users
                {
                    user_id = reader.GetInt32("user_id"),
                    user_name = reader.GetString("user_name"),
                });
            }

            return Ok(users);
        }
        // GET: stamp/UsersController/list3
        [HttpGet("list3")]
        public async Task<ActionResult<List<Dictionary<string, object?>>>> GetList3()
        {
            var rows = new List<Dictionary<string, object?>>();

            // Kapcsolat megnyitása a DataSource-ból (automatikusan bezáródik a blokk végén)
            await using var connection = await _dataSource.OpenConnectionAsync();

            // SELECT * használata, mivel nem ismerjük előre az oszlopneveket
            await using var command = new MySqlCommand("SELECT * FROM users", connection);
            await using var reader = await command.ExecuteReaderAsync();

            // Oszlopnevek kinyerése egyszer a ciklus előtt
            var columnNames = new string[reader.FieldCount];
            for (int i = 0; i < reader.FieldCount; i++)
            {
                columnNames[i] = reader.GetName(i);
            }

            // Sorok beolvasása
            while (await reader.ReadAsync())
            {
                var row = new Dictionary<string, object?>();

                for (int i = 0; i < reader.FieldCount; i++)
                {
                    row[columnNames[i]] = await reader.IsDBNullAsync(i) ? null : reader.GetValue(i);
                }

                rows.Add(row);
            }

            return Ok(rows);
        }
        // GET: stamp/UsersController/5
        [HttpGet("{id}")]
        public async Task<ActionResult> Details(int id)
        {
            return Ok();
        }

        // POST: stamp/Users
        [HttpPost]
        public async Task<ActionResult> Create([FromBody] object userDto)
        {
            return Ok();
        }

        // PUT: stamp/Users/5
        [HttpPut("{id}")]
        public async Task<ActionResult> Edit(int id, [FromBody] object userDto)
        {
            return Ok();
        }

        // DELETE: stamp/Users/5
        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(int id)
        {
            return Ok();
        }
    }
}