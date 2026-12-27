using Microsoft.AspNetCore.Mvc;
using System.Text.Json;
using System.Text;
using System;
using System.Collections.Generic;

namespace StampService;

public partial class SqlMain : ControllerBase
{
  public static object? ConvertJsonValue(object? value)
  {
    // Console.WriteLine($"Value:{value} from convertJson");
    
    if (value == null) return null;
    if (value is JsonElement element)
    {
      return element.ValueKind switch
      {
        // Ha a szöveg érvényes ISO dátum, valódi DateTime-ként adjuk vissza, különben marad string
        JsonValueKind.String => element.TryGetDateTime(out DateTime dt) ? dt : element.GetString(),
        JsonValueKind.Number => element.TryGetInt32(out int i) ? i :
                                element.TryGetInt64(out long l) ? l :
                                element.GetDouble(),
        JsonValueKind.True => true,
        JsonValueKind.False => false,
        JsonValueKind.Null or JsonValueKind.Undefined => null,
        _ => element.ToString()
      };
    }
    return value;
  }
  //----
  public static class SqlUtils
  {
    public static QueryDefinition? GetQueryByKey(string queryKey)
    {
      //Console.Writeline(QuerKey + " ");
      return queryKey.ToUpperInvariant() switch
      {
        "CLIENT_TAGS_SET" => new QueryDefinition
        {
          Sql =
         "SELECT cli_id,IFNULL(lbl_label,'') AS `cimke`," +
         "IFNULL(ctag_value,'') AS `ertek`,IFNULL(ctag_hidden, 0) AS `T`," +
         "ctag_id FROM client_tag ct INNER JOIN clients ON cli_id = ctag_client_id " +
         "INNER JOIN labels ON ctag_label_id = lbl_id " +
         "WHERE (IFNULL(@cli_id, 0)=0 OR ctag_client_id=IFNULL(@cli_id,0)) " +
         "AND IFNULL(ctag_hidden, 0) <= IFNULL(@ctag_hidden, 1)" +
         "ORDER BY cli_name, lbl_listorder;"
         ,
          MinRank = 1
        },

        "CLIENT_TAGS_SELECT" => new QueryDefinition
        {
           Sql = 
          "SELECT cli_id,IFNULL(lbl_label,'') AS `cimke`," +
          "IFNULL(ctag_value,'') AS `ertek`,IFNULL(ctag_hidden, 0) AS `T`," +
          "ctag_id FROM client_tag ct INNER JOIN clients ON cli_id = ctag_client_id " +
          "INNER JOIN labels ON ctag_label_id = lbl_id "+
          "WHERE (IFNULL(@cli_id, 0)=0 OR ctag_client_id=IFNULL(@cli_id,0)) "+
          "AND IFNULL(ctag_hidden, 0) <= IFNULL(@ctag_hidden, 1)" +
          "ORDER BY cli_name, lbl_listorder;"
          ,
          MinRank = 1
        },


        "CLIENT_LIST" => new QueryDefinition
        {
          Sql = "SELECT cli_id,cli_name,cli_hidden,cli_shop_id id FROM clients" +
          " WHERE (IFNULL(@cli_id,0)=0 OR IFNULL(@cli_id,0)=cli_id)"+
          " order by cli_name ASC",
          MinRank = 1
        },
        "USER_LOGIN" => new QueryDefinition
        {
          //Sql = "SELECT usr_id, usr_name, usr_rank,usr_longname,usr_expire FROM users WHERE usr_name = @usr_name AND usr_pwd = @usr_pwd LIMIT 1",
          Sql = "SELECT usr_id, usr_name, usr_rank,usr_longname,usr_expire FROM users WHERE usr_name = @usr_name LIMIT 1",
          //  Sql = "SELECT usr_id, usr_name, usr_rank FROM users",
          MinRank = 0
        },
        "USER_GET_RANKS" => new QueryDefinition  // mukodik
        {
          Sql = "SELECT usr_id,usr_longname ,usr_name, usr_rank FROM users ORDER BY usr_name ASC",
          MinRank = 16
        },
        "USER_SET_RANKS" => new QueryDefinition //mukodik  
        {
          Sql = "UPDATE users SET usr_rank= @usr_rank where usr_id=@usr_id;",
          MinRank = 16
        },
        // ÚJ: Felhasználó beszúrása ) mukodik --------
        "USER_REGISTER" => new QueryDefinition
        {
          Sql = "INSERT INTO users (usr_shop_id,usr_rank,usr_name,usr_email,usr_longname," +
                "usr_phone,usr_pwd,usr_expire,usr_comment,usr_hidden)" +
                " VALUES (1,0,@usr_name,@usr_email,@usr_longname," +
                "@usr_phone,usr_pwd,usr_expire,@usr_comment,0)",
          MinRank = 0
        },
        // BIZTONSÁGOS: Csak a saját jelszavát tudja módosítani a tokenből vett @CurrentUserId alapján!
        "USER_CHANGE_OWN_PWD" => new QueryDefinition
        {
          Sql = "UPDATE users SET usr_pwd = @NewPwd WHERE usr_id = @tokeN_user_id",
          MinRank = 1
        },

        // Saját profil lekérdezése
        "USER_GET_OWN_PROFILE" => new QueryDefinition
        {
          Sql = "SELECT usr_id, usr_name, usr_rank FROM users WHERE usr_id = @token_user_id",
          MinRank = 0
        },

        // Admin művelet: itt tetszőleges @usr_id-t törölhet
        "USER_DELETE" => new QueryDefinition
        {
          Sql = "DELETE FROM users WHERE usr_id = @Id",
          MinRank = 32
        },
        _ => null    
//        _ => new QueryDefinition
//        {
//          Sql = "SELECT 1 AS `Ismerelen lekérdezés`",
 //         MinRank = 0
 //       }
      };
    }
  }
  public static bool Iimatch0(string? str1, string? str2)
  {
    return string.Equals(str1, str2, StringComparison.OrdinalIgnoreCase);
  }
  public static void Cw(string str1) { Console.WriteLine(str1); }


  //public static bool imatch(string? mitKeres, params string?[] mikkel)
  public static bool Imatch(string? mitKeres, params string?[] mikben)
  {
    if (mitKeres is null || mikben is null || mikben.Length == 0)
    { return false; }
    var keresoHalmaz = new HashSet<string?>(mikben, StringComparer.OrdinalIgnoreCase);
    return keresoHalmaz.Contains(mitKeres);
  }
}
/*
using System;
using System.Collections.Generic;
using System.Linq;

public record MezoAdat(string Nev, string Tipus, object? Ertek);

public class FelhasznaloSorLekepzo
{
  public List<MezoAdat> MezokKinyerese(object? felhasznaloSor)
  {
    if (felhasznaloSor is not IDictionary<string, object> sorOszlopok)
    {
      return new List<MezoAdat>();
    }

    return sorOszlopok
        .Select(oszlop => MezoAdattaAlakitas(oszlop.Key, oszlop.Value))
        .ToList();
  }

  private static MezoAdat MezoAdattaAlakitas(string oszlopNev, object? nyersErtek)
  {
    bool uresErtek = nyersErtek is null || nyersErtek is DBNull;

    string adatTipus = uresErtek ? "NULL" : nyersErtek!.GetType().Name;
    object? tisztaErtek = uresErtek ? null : nyersErtek;

    return new MezoAdat(oszlopNev, adatTipus, tisztaErtek);
  }
}
*/