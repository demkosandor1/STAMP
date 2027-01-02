using Dapper;
using Microsoft.AspNetCore.Mvc;
using Microsoft.CodeAnalysis.Elfie.Extensions;
using Microsoft.CodeAnalysis.Elfie.Model.Tree;
// using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;
using MySqlConnector;
//using Program;
using System.IdentityModel.Tokens.Jwt;
using System.Runtime.CompilerServices;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using static System.Runtime.InteropServices.JavaScript.JSType;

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
  private readonly int SHOP_ID = configuration.GetValue<int>("SHOP_ID", 1);
  private readonly string SALT = configuration["SALT"]
        ?? throw new InvalidOperationException("SALT not found.");
  private static readonly JsonSerializerOptions jsonOptions = new() { WriteIndented = true };
 
  
  [HttpPost]  // ez URL  URL = localhost:7231/stamp 
              //  [HttpPost("users")]  // ez az elérési út vége localhost:5108/stamp + users
              //  [HttpPost("execute")]
              // [Authorize] program.cs kezeli
  public async Task<IActionResult> Execute([FromBody] QueryName request)
  {
    ///var jsonOptions = new JsonSerializerOptions { WriteIndented = true };
    Console.WriteLine("Ez kell ide mert a következő soron kiakadt");
    if (Environment.UserInteractive && !Console.IsOutputRedirected)
    { Console.Clear(); }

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

//    if (Imatch(request.QueryKey, "TABLE_INSERT") && requiredRank < 16)
//    { requiredRank = 16; }

    int currentUserRank = 0;
    // Rankellenorzes ha a művelethez jogosultság kell
    if (requiredRank > 0) 
    //&& !Imatch(request.QueryKey,
    //"USER_LOGIN", "USER_REGISTER,USER_SET_OWN_PROFILE,"))
    {
      if (User.Identity == null || !User.Identity.IsAuthenticated)
      {
        return Unauthorized(new { error = "A művelethez bejelentkezés szükséges.", emtpy = (object?)null });
      }
      // A valódi, aktuális rang lekérdezése az adatbázisból (nem csak a tokenből!)
      currentUserRank = await GetRank();

      if (currentUserRank < requiredRank)
      { log($"Rank hiba: elvárt={requiredRank}, jelenlegi={currentUserRank}");
        return StatusCode(403, new
        {
          error = "Nincs megfelelő jogosultsága a művelethez.",
          requiredRank,
          yourRank = currentUserRank
        });
      }
    } //End if  rankellenorzes --------------------

    try ///
    {
      await using var connection = new MySqlConnection(connectionString);
      
      DateTime? usr_created ; //Hamarabb használom min a tokengenerálás
      string usr_name ="";
      var SqlParams = new DynamicParameters();
      Log("kapott @paraméterek hozzáadása");
      SqlParams.Add("@SHOP_ID", SHOP_ID);
      if (request.Parameters != null)
      {
        foreach (var param in request.Parameters)
        {
          SqlParams.Add(param.Name, ConvertJsonValue(param.Value));
          Log($"param.Name {param.Name}:{param.Value}");
        }
      }
      Log($"parameters hozadas kesz");
      //USER_REGISTER----------------------------------
      if (request.QueryKey == "USER_REGISTER") // userown profile 
      {


        log();
        Log("USER_REGISTER");
        if (!SqlParams.ParameterNames.Contains("usr_name")
//////       &&!(SqlParams.ParameterNames.Contains("plainpwd"))
           ) 
          return Unauthorized(new { error = $"Hibás jelszó vagy felhasználónév ", emtpy = (object?)null });
        try
        {
          Log("Ez még lefut");
          foreach (string nev in SqlParams.ParameterNames)
          {
            object? ertek = SqlParams.Get<object>(nev);
            Log($"{nev} = {ertek ?? "NULL"}");
          }
          var (usrid, usrcreated) = await connection.QueryFirstOrDefaultAsync<(int?, DateTime?)>(queryDef.Sql, SqlParams);
          log();    
          // ez csak teszt miatt
          foreach (string nev in SqlParams.ParameterNames)
          {
            object? ertek = SqlParams.Get<object>(nev);
            Log($"{nev} = {ertek ?? "NULL"}");
          }
          
          Log();
          if (usrid == null)
          {
            Log();
            return Unauthorized(new { error = "Regiszrálás sikertelen", emtpy = (object?)null });
          }
          else
          { //
            Log();
 // csrip megcsinalja           SqlParams.Add("@usr_id", usrid); //Hogy tudjuk melyik az uj rekoerd
            // usr_created most kérdetük le
            SqlParams.Add("@usr_pwd",        //hash jelszó, idáig null volt
              Pwdgen(SqlParams.Get<string>("@usr_name"),
                     SqlParams.Get<string>("@plainpwd"),
                     usrcreated)
                    );
          }
          int affectedRows = await connection.ExecuteAsync("UPDATE users SET usr_pwd=@usr_pwd WHERE usr_name=@usr_name", SqlParams);
//         return Ok(new { message = "Sikeres regisztráció!", emtpy = (object?)null });
          return Ok(new {  affectedRows, usrid });
        }
        catch (MySqlException ex) 
        {
          Log($"HIBA: {ex.Message}");
          //return BadRequest(new { error = ex.Message });
          return BadRequest(new { error =  ex.Message, emtpy = (object?)null });
        }
      } // end Userregister ------------------------------------------------
      // START USERLOGIN
      if (Imatch(request.QueryKey, "USER_LOGIN" ))
      {
        Log("USER_LOGIN");
        // elolekerdezes, hogy meglegyen az usr_name,hez tartozo usr_cretetime
        string? keresettNev = SqlParams.Get<object>("@usr_name")?.ToString();
        var (nev, datum) = await GetUsrCreated(keresettNev ?? "");
        Log();
        if ( datum == null) return Unauthorized(new { error = "Hibás felhasználónév vagy jelszó", emtpy = (object?)null });
        Log();
        if (nev == null)    return StatusCode(503, new { error = "SQL szerver hiba"});
    //    if (nev == null)    return StatusCode(503,new { error = "SQL szerver hiba", emtpy = (object?)null });

        usr_created = datum ;
        usr_name = nev;
        SqlParams.Add("@usr_created", usr_created);
        //  Log(SqlParams.Get<string>("usr_name"));
        //  Log($"usr_created: {SqlParams.Get<DateTime?>("@usr_created")}");
        Log();

        if (SqlParams.ParameterNames.Contains("plainpwd")
           && SqlParams.Get<string>("@plainpwd") is string plainpwd
           && !string.IsNullOrWhiteSpace(plainpwd))
        {
          Log("plainpwd "+plainpwd);
          SqlParams.Add("@usr_pwd", Pwdgen(usr_name, plainpwd, usr_created));
        }

        var userRow = await connection.QueryFirstOrDefaultAsync(queryDef.Sql, SqlParams);
        if (userRow == null)
        {
          return Unauthorized(new { error = "Hibás felhasználónév vagy jelszó", emtpy = (object?)null });
        }

        var dict = (IDictionary<string, object>)userRow;
        string usr_id = dict["usr_id"].ToString()!;
        usr_name = dict["usr_name"].ToString()!;
        string usr_longname = dict["usr_longname"]?.ToString() ?? string.Empty;
        string usr_pwd_reminder = dict["usr_pwd_reminder"]?.ToString() ?? string.Empty;
        string usr_phone = dict["usr_phone"]?.ToString() ?? string.Empty;
        string usr_email = dict["usr_email"]?.ToString() ?? string.Empty;
        int usr_rank = Convert.ToInt32(dict["usr_rank"]);
        int usr_expire = Convert.ToInt32(dict["usr_expire"]);
        int usr_shop_id = (dict["usr_shop_id"] == null
                        || dict["usr_shop_id"] == DBNull.Value)
                        ? 1 : Convert.ToInt32(dict["usr_shop_id"]);

    
        string token = GenerateJwtToken(usr_id, usr_name, usr_longname,usr_pwd_reminder, usr_rank, usr_expire, usr_shop_id,usr_phone,usr_email);
        log($"Sikeres belépés: {usr_name} (Rank: {usr_rank})");
        return Ok (new
                    {
                      token,
                      user = new
                        {
                        token_usr_id = usr_id,
                        token_usr_name = usr_name,
                        token_usr_rank = usr_rank,
                        token_usr_longname = usr_longname,
                        token_usr_pwd_reminder = usr_pwd_reminder,
                        token_usr_expire = usr_expire,
                        token_usr_shop_id = usr_shop_id,
                        token_usr_phone = usr_phone,
                        token_usr_email = usr_email,

                      }
        }
                  );
      } // end USER_LOGIN



      // Paraméterek beszúrása a JWT toknből,
      // ha van token. Ha nincs akor userrank 0
      InjectTokenParameters(SqlParams, currentUserRank);
      // --- Lekérdezések és módosítások futtatása (most már a USER_LOGIN-on kívül!) ---
      log();

      foreach (var paramName in SqlParams.ParameterNames)
      {
        var value = SqlParams.Get<object>(paramName);
        log($"{paramName} = {value ?? "NULL"}");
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
      else //UPDATE or DELETE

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
  private async Task<int> GetRank()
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

  private async Task<(string? UsrName, DateTime? UsrCreated)> GetUsrCreated(string username = "")
  {
    try
    {
       if (string.IsNullOrWhiteSpace(username)) return (null, null);
       await using var connection = new MySqlConnection(connectionString);
       const string sql = "SELECT usr_name,usr_created FROM users WHERE usr_name = @UserNam_ LIMIT 1;";
       var sor = await connection.QueryFirstOrDefaultAsync<dynamic?>(sql, new { UserNam_ = username });
       if (sor == null) return (username, null);
 //     Log($"nev {sor.usr_name}");
 //     Log($"dat {sor.usr_created}");
      return ((string?)sor.usr_name, (DateTime?)sor.usr_created);
    }
    catch (Exception ex)
    {
      string hibastr= $" hiba: {ex.Message} ";
      Log(hibastr);
      return (null, null);
    }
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

    var usr_pwd_reminder = User.FindFirst("token_usr_pwd_reminder")?.Value ?? "";
    dynPars.Add("@token_usr_pwd_reminder", usr_pwd_reminder);

    var usr_phone = User.FindFirst("token_usr_phone")?.Value ?? "";
    dynPars.Add("@token_usr_phone", usr_phone);

    dynPars.Add("@token_usr_rank", verifiedUserRank);

    var expireStr = User.FindFirst("token_usr_expire")?.Value;
    int usr_expire = int.TryParse(expireStr, out int parsedExpire) ? parsedExpire : 0;
    dynPars.Add("@token_usr_expire", usr_expire);

    var shopidStr = User.FindFirst("token_usr_shop_id")?.Value;
    int usr_shop_id = int.TryParse(shopidStr, out int parsedShopid) ? parsedShopid : 1;
    dynPars.Add("@token_usr_shop_id", usr_shop_id);
  }

  private string GenerateJwtToken(string usr_id, string usr_name, string usr_longname, string usr_pwd_reminder, int usr_rank, int usr_expire, int usr_shop_id,string usr_phone,string usr_email)
  {
    usr_expire = Math.Max(usr_expire, 10);
    log($"{usr_expire}");
    var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(configuration["Jwt:Key"]!));
    var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
    var claims = new[]
    {

        new Claim("token_usr_id", usr_id),
        new Claim("token_usr_name", usr_name),
        new Claim("token_usr_longname", usr_longname ?? ""),
        new Claim("token_usr_rank", usr_rank.ToString()),
        new Claim("token_usr_expire", usr_expire.ToString()),
        new Claim("token_usr_shop_id", usr_shop_id.ToString()),
        new Claim("token_usr_pwd_reminder", usr_pwd_reminder ?? ""),
        new Claim("token_usr_phone", usr_phone ?? ""),
        new Claim("token_usr_email", usr_email ?? "")
    };
    var token = new JwtSecurityToken(
        issuer: configuration["Jwt:Issuer"],
        audience: configuration["Jwt:Audience"],
        claims: claims,
        expires: DateTime.UtcNow.AddMinutes(usr_expire),
        signingCredentials: creds
    );
    return new JwtSecurityTokenHandler().WriteToken(token);
  }

  private string Pwdgen(string? usrname, string? plainpwd,DateTime? usrcreated)
  {
    usrname ??= "ures";
    plainpwd ??= "" ;
    usrcreated ??= DateTime.MinValue;
    log(plainpwd);
    log(usrname);
    Console.WriteLine(  usrcreated);
    byte[] inputBytes = Encoding.UTF8.GetBytes(usrname.ToLower()+plainpwd +usrcreated.Value.ToString("yyyyMMddHHmmss")+SALT);
    string hash = Convert.ToHexString(SHA256.HashData(inputBytes));

    return (hash);
  }
}