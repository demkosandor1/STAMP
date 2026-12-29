using Dapper;
using Microsoft.AspNetCore.Mvc;
// using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;
using MySqlConnector;
//using Program;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;

namespace StampService;

[ApiController]
[Route("")]        // Alternative route for the entire controller
[Route("stamp/Users")] // Alternative route for the entire controller

[Route("stamp/")] //ez az URL eleje localhost:5108/stamp 
                  //Route("stamp/[controller]")]  /eredeti
                  //[Route("stamp/")] //ez az URL eleje localhost:7231/stamp
public partial class SqlMain(IConfiguration configuration) : ControllerBase
{
  
  private readonly string connectionString = configuration.GetConnectionString("DefaultConnection")
                    ?? throw new InvalidOperationException("Connection string not found.");

  private static readonly JsonSerializerOptions jsonOptions = new() { WriteIndented = true };



  [HttpPost]  // ez URL  URL = localhost:7231/stamp 
              //  [HttpPost("users")]  // ez az elérési út vége localhost:5108/stamp + users
              //  [HttpPost("execute")]
  // [Authorize] program.cs kezeli
  public async Task<IActionResult> Execute([FromBody] QueryName request)
  {
    ///var jsonOptions = new JsonSerializerOptions { WriteIndented = true };
    // Console.WriteLine("Ez kell ide mert a következő soron kiakadt");
    if (Environment.UserInteractive && !Console.IsOutputRedirected)
       {Console.Clear();}

    string incomingJson = JsonSerializer.Serialize(request, jsonOptions);
  
    Console.ForegroundColor = ConsoleColor.Cyan;
    Console.WriteLine($"--- [BEJÖVŐ KÉRÉS ({DateTime.Now:HH:mm:ss})] ---");
    Console.WriteLine(incomingJson);
    Console.ResetColor();

    if (string.IsNullOrWhiteSpace(request.QueryKey))
    {
      return BadRequest(new { error = "Üres (QueryKey)", emtpy = (object?)null });
    }
    QueryDefinition? queryDef = SqlUtils.GetQueryByKey(request.QueryKey);
    if (queryDef == null)
    {
     
      return NotFound(new { error = $"Ismeretlen lekérdezés azonosító: {request.QueryKey}", emtpy = (object?)null });
    }

    // Kiemelt műveletekhez kötelező minimum rang kikényszerítése (ha az SqlUtils-ban esetleg alacsonyabb lenne)
    // ezt meg egszerusiteni

    int requiredRank = queryDef.MinRank;
    if (Imatch(request.QueryKey, "TABLE_INSERT") && requiredRank < 16)
    { requiredRank = 16; }
    int currentUserRank = 0;

    // Rankellenorzes ha a művelethez jogosultság kell
    if (requiredRank > 0 && !Imatch(request.QueryKey, "USER_LOGIN", "USER_REGISTER"))
    {
      if (User.Identity == null || !User.Identity.IsAuthenticated)
      {
        return Unauthorized(new { error = "A művelethez bejelentkezés szükséges.", emtpy = (object?)null });
      }
      // A valódi, aktuális rang lekérdezése az adatbázisból (nem csak a tokenből!)
      currentUserRank = await GetCurrentUserRankFromDbAsync();

      if (currentUserRank < requiredRank)
      {
        Console.WriteLine($"Rank hiba: elvárt={requiredRank}, jelenlegi={currentUserRank}");
        return StatusCode(403, new
        {
          error = "Nincs megfelelő jogosultsága a művelethez.",
          requiredRank,
          yourRank = currentUserRank
        });
      }
    } //End if  rankellenorzes

    try
    {
      await using var connection = new MySqlConnection(connectionString);
      var SqlParams = new DynamicParameters();

      Console.WriteLine("96- kapott paraméterek hozzáadása");
      if (request.Parameters != null)
      {
        foreach (var param in request.Parameters)
        {
          // !!!! itt avatkozhatok be ha valamit akararo módosítnia a kapott adatokon
          if (param.Name.TrimStart('@').Equals("usr_pwd", StringComparison.OrdinalIgnoreCase))
            continue;
          SqlParams.Add(param.Name, ConvertJsonValue(param.Value));
         Console.WriteLine($"param.Name {param.Name}:{param.Value}");
        }
      }
      Console.WriteLine($"-106 parameters hozadas kesz");
      // Paraméterek beszúrása a JWT toknből,
      // ha van token. Ha nincs akor userrank 0
      InjectTokenParameters(SqlParams, currentUserRank);
      Console.WriteLine(  110);
    
      if (SqlParams.ParameterNames.Contains("plainpwd")
         && SqlParams.Get<string>("@plainpwd") is string plainpwd
         && !string.IsNullOrWhiteSpace(plainpwd))
      {
        Console.WriteLine("115");
        SqlParams.Add("@usr_pwd", Pwdgen(plainpwd, Program.SALT));
    
      }

      if (request.QueryKey == "USER_REGISTER")
      {
        Console.WriteLine(122)   ;
        if (!SqlParams.ParameterNames.Contains("usr_pwd"))
           return Unauthorized(new { error = $"Hibás jelszó vagy felhasználónév ", emtpy = (object?)null });

        try
        {
          await connection.ExecuteAsync(queryDef.Sql, SqlParams);
          Console.WriteLine(126);
          return Ok(new { message = "Sikeres regisztráció!", emtpy = (object?)null });
//          return Ok(new { message = $"Hibás felhasználónév vagy jelszó", emtpy = (object?)null });
        }
        catch (MySqlException ex) when (ex.Number == 1062)
        {
          //return Conflict(new { error = "Ez a felhasználónév már foglalt!" });
          return Unauthorized(new { error = $"Ez a felhasználónév már foglalt!", emtpy = (object?)null });
        }
      }
      if (Imatch(request.QueryKey, "USER_LOGIN"))
      {
        var userRow = await connection.QueryFirstOrDefaultAsync(queryDef.Sql, SqlParams);
        if (userRow == null)
        {
          return Unauthorized(new { error = "Hibás felhasználónév és /vagy jelszó", emtpy = (object?)null });
        }
        
        var dict = (IDictionary<string, object>)userRow;
        string usr_id = dict["usr_id"].ToString()!;
        string usr_name = dict["usr_name"].ToString()!;
        string usr_longname = dict["usr_longname"]?.ToString() ?? string.Empty;
        int usr_rank = Convert.ToInt32(dict["usr_rank"]);
        int usr_expire = Convert.ToInt32(dict["usr_expire"]);
        int usr_shop_id = Program.SHOP_ID ?? 1; //ennek majd ereteket adni kulso parameterbol
        string token = GenerateJwtToken(usr_id, usr_name, usr_longname, usr_rank, usr_expire,usr_shop_id);
        Console.WriteLine($"Sikeres belépés: {usr_name} (Rank: {usr_rank})");
        return Ok(new
        {
          token,
          user = new
          {
            token_usr_id = usr_id,
            token_usr_name = usr_name,
            token_usr_rank = usr_rank,
            token_usr_longname = usr_longname,
            token_usr_expire = usr_expire,
            token_usr_shop_id = usr_shop_id
          }
        }
               );
      }

      // --- Lekérdezések és módosítások futtatása (most már a USER_LOGIN-on kívül!) ---
      Console.WriteLine(queryDef.Sql);
      foreach (var paramName in SqlParams.ParameterNames)
      {
        var value = SqlParams.Get<object>(paramName);
        Console.WriteLine($"{paramName} = {value ?? "NULL"}");
      }
      var trimmedSql = queryDef.Sql.TrimStart();
      if (trimmedSql.StartsWith("SELECT", StringComparison.OrdinalIgnoreCase))
      {
        var rows = await connection.QueryAsync(queryDef.Sql, SqlParams);
        return Ok(rows);
      }
          
      if (trimmedSql.StartsWith("INSERT", StringComparison.OrdinalIgnoreCase))
      {
        var cleanSql = queryDef.Sql.TrimEnd().TrimEnd(';');
        var combinedSql = $"{cleanSql}; SELECT LAST_INSERT_ID();";
        long lastInsertId = await connection.ExecuteScalarAsync<long>(combinedSql, SqlParams);
        Console.WriteLine($" insert affected = {lastInsertId} ");
        return Ok(new { affectedRows = lastInsertId > 0 ? 1 : 0, lastInsertId });
      }
      else
      
      {
        int affectedRows = await connection.ExecuteAsync(queryDef.Sql, SqlParams);
        Console.WriteLine($" update affected = {affectedRows} ");
      //  return Ok(new { affectedRows,  lastInsertId = 0  });
        return Ok(new { affectedRows, lastInsertId = (long?)null });
      }
    } //end Try

    catch (Exception ex)
    {
      Console.WriteLine($"500 hiba: {ex.Message}");
      return StatusCode(500, new { error = ex.Message });
    }
  }
  //---------------------------
  // Valódi, aktuális rang lekérése az adatbázisból a JWT tokenben lévő UserId alapján
  private async Task<int> GetCurrentUserRankFromDbAsync()
  {
    var userIdStr = User.FindFirst("token_usr_id")?.Value;
    if (!long.TryParse(userIdStr, out long usr_id))
    {
      return 0;
    }
    await using var connection = new MySqlConnection(connectionString);
    const string sql = "SELECT usr_rank FROM users WHERE usr_id = @UserId LIMIT 1;";
    int? dbRank = await connection.QueryFirstOrDefaultAsync<int?>(sql, new { UserId = usr_id });
    return dbRank ?? 0;
  }

  // Fenntartott token paraméterek automatikus injektálása
  private void InjectTokenParameters(DynamicParameters dynPars, int verifiedUserRank)
  {
    var userIdStr = User.FindFirst("token_usr_id")?.Value;
    int usr_id = int.TryParse(userIdStr, out int parsedId) ? parsedId : 0;
    dynPars.Add("@token_usr_id", usr_id);

    var usr_name = User.FindFirst("token_usr_name")?.Value ?? "";
    dynPars.Add("@token_usr_name", usr_name);

    var usr_longname = User.FindFirst("token_usr_longname")?.Value ?? "";
    dynPars.Add("@token_usr_longname", usr_longname);

    dynPars.Add("@token_usr_rank", verifiedUserRank);
 
    var expireStr = User.FindFirst("token_usr_expire")?.Value;
    int usr_expire = int.TryParse(expireStr, out int parsedExpire) ? parsedExpire : 0;
    dynPars.Add("@token_usr_expire", usr_expire);

    var shopidStr= User.FindFirst("token_usr_shop_id")?.Value;
    int usr_shop_id = int.TryParse(shopidStr, out int parsedShopid) ? parsedShopid : 1;
    dynPars.Add("@token_usr_shop_id", usr_shop_id);
  }
  private string GenerateJwtToken(string usr_id, string usr_name, string usr_longname, int usr_rank, int usr_expire, int usr_shop_id)
  {
    var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(configuration["Jwt:Key"]!));
    var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
    var claims = new[]
    {
        new Claim("token_usr_id", usr_id),
        new Claim("token_usr_name", usr_name),
        new Claim("token_usr_longname", usr_longname ?? ""),
        new Claim("token_usr_rank", usr_rank.ToString()),
        new Claim("token_usr_expire", usr_expire.ToString()),
        new Claim("token_usr_shop_id", usr_shop_id.ToString())
    };

    var token = new JwtSecurityToken(
        issuer: configuration["Jwt:Issuer"],
        audience: configuration["Jwt:Audience"],
        claims: claims,
        expires: DateTime.UtcNow.AddHours(2),
        signingCredentials: creds
    );
    return new JwtSecurityTokenHandler().WriteToken(token);
  }
  
  private static string Pwdgen(string plainpwd, string salt)
  {
    byte[] inputBytes = Encoding.UTF8.GetBytes(salt + plainpwd);
    string hash = Convert.ToHexString(SHA256.HashData(inputBytes)).ToLowerInvariant();
 
    return (hash);
  }
}
