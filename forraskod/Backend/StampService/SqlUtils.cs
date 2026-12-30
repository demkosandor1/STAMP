using Humanizer;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore.Metadata.Internal;
using System;
using System.Collections.Generic;
using System.Runtime.CompilerServices;
using System.Text;
using System;
using System.Text.Json;
using static System.Runtime.InteropServices.JavaScript.JSType;
using System.Runtime.CompilerServices;

namespace StampService;

public partial class SqlMain : ControllerBase
{
  static void Log(string uzenet = "", [CallerLineNumber] int sorszam = 0)
  {
    Console.WriteLine($"[{sorszam}. sor]: {uzenet}");
  }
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
        "EVENT_LIST" => new QueryDefinition
        {
          Sql = """
          -- SET @evn_id=0;
          -- SET @hid=0;
          -- SET @clid=1;
          SELECT * FROM events;
          SELECT evn_id as'ID',evn_date AS'Dátum',c.cli_name AS 'Ügyfél',i.item_name AS 'Jármű',
          s.srv_name AS 'Szolgáltatás',w.wrk_name as 'Szerelő',
          evn_comment AS 'Megjegyzés',
          evn_hidden
          FROM events e 
          INNER JOIN clients  c ON e.evn_cli_id  = c.cli_id 
          INNER JOIN item     i ON e.evn_item_id    = i.item_id
          INNER JOIN services s ON evn_srv_id    = s.SRV_ID 
          INNER JOIN workers  w ON EVN_WRK_ID     =w.wrk_id
          -- WHERE evn_hidden <= 0 
          WHERE (IFNULL(@clid,-1)<=0 OR ifnull(@clid,0)= e.evn_cli_id)
          AND   (IFNULL(@evn_id,0)=0  OR IFNULL(@evn_id,0)=e.evn_id)
          AND   (IFNULL(@hid,-1)>= ifnull(evn_hidden,0))
          ORDER BY EVN_DATE
          -- end script
          """,
          MinRank = 1
        },
        "CLIENT_TAGS_SELECT" => new QueryDefinition
        {
          Sql = """
          SELECT COALESCE(ct.ctag_id, 0) AS ctag_id,
                l.lbl_id,l.lbl_label AS cimke,
                COALESCE(ct.ctag_value, '') AS ertek,
                COALESCE(ct.ctag_hidden, 0) AS T
         FROM labels l
    JOIN tables t ON t.tbl_id = l.lbl_table
         LEFT JOIN client_tag ct 
         ON ct.ctag_label_id = l.lbl_id 
        AND ct.ctag_client_id = @cli_id
        AND ct.ctag_shop_id = l.lbl_shop_id
        WHERE l.lbl_shop_id = 1
    AND t.tbl_name = 'client_tag'
        AND l.lbl_hidden = 0
        -- hidden = -1 OR COALESCE(ct.ctag_hidden, 0) = @ctag_hidden)
        ORDER BY l.lbl_listorder ASC, l.lbl_id ASC;
    """,
          MinRank = 1
        },
        "ITEM_TAGS_SELECT" => new QueryDefinition
        {
          Sql = """
        SELECT 
        COALESCE(it.itag_id, 0) AS itag_id,
        l.lbl_id,
        l.lbl_label AS cimke,
        COALESCE(it.itag_value, '') AS ertek,
        COALESCE(it.itag_hidden, 0) AS T
    FROM labels l
    JOIN tables t ON t.tbl_id = l.lbl_table
    LEFT JOIN item_tag it 
        ON it.itag_label_id = l.lbl_id 
        AND it.itag_item_id = @item_id
        AND it.itag_shop_id = l.lbl_shop_id
    WHERE l.lbl_shop_id = 1
      AND t.tbl_name = 'item_tag'
      AND l.lbl_hidden = 0
    --   AND (@itag_hidden = -1 OR COALESCE(it.itag_hidden, 0) = @itag_hidden)
    ORDER BY l.lbl_listorder ASC, l.lbl_id ASC;
    """,
          MinRank = 1
        },
        "ITEM_TAGS_UPDATE" => new QueryDefinition
        {
          Sql = """
          UPDATE item_tag it
          JOIN JSON_TABLE(@json_data,
          '$[*]' COLUMNS (
              itag_id INT PATH '$.itag_id',
              itag_value VARCHAR(250) PATH '$.itag_value',
              itag_hidden INT PATH '$.itag_hidden')
          ) AS jt ON it.itag_id = jt.itag_id
          SET it.itag_value = jt.itag_value,
          it.itag_hidden = jt.itag_hidden;
          """,
          MinRank = 2
        },
        "CLIENT_TAGS_UPDATE" => new QueryDefinition
        {
          Sql = """
          UPDATE client_tag ct
          JOIN JSON_TABLE(@json_data,
        ' $[*]' COLUMNS (
            ctag_id INT PATH '$.ctag_id',
            ctag_value VARCHAR(200) PATH '$.ctag_value',
            ctag_hidden INT PATH '$.ctag_hidden' )
        ) AS jt ON ct.ctag_id = jt.ctag_id
        SET ct.ctag_value = jt.ctag_value,
        ct.ctag_hidden = jt.ctag_hidden;
        """,
          MinRank = 2
        },
        "CLIENT_SET" => new QueryDefinition //Insert And update
        {
          Sql = """
          INSERT INTO clients (cli_shop_id, cli_name, cli_hidden)
          SELECT 1, @cli_name, 0 FROM DUAL WHERE @cli_id = 0;
          SET @cli_last_id = IF(@cli_id = 0, LAST_INSERT_ID(), @cli_id);
          UPDATE clients SET cli_name = @cli_name
          WHERE cli_id = @cli_last_id AND @cli_id > 0;

          INSERT INTO client_tag (ctag_shop_id, ctag_client_id, ctag_label_id, ctag_value, ctag_hidden)
          SELECT l.lbl_shop_id, @cli_last_id, l.lbl_id, '', 0 FROM labels l
          WHERE l.lbl_shop_id = 1
          AND l.lbl_table="cli"
          AND l.lbl_hidden = 0
          AND NOT EXISTS (SELECT 1 FROM client_tag ct
                          WHERE ct.ctag_shop_id = l.lbl_shop_id
                          AND ct.ctag_client_id = @cli_last_id
                          AND ct.ctag_label_id = l.lbl_id)
          GROUP BY l.lbl_shop_id, l.lbl_id
          ORDER BY l.lbl_id ASC;
          SELECT @cli_last_id AS lastInsertId;
    """,
          MinRank = 2
        },

        "ITEM_SET" => new QueryDefinition
        {
          Sql = """
    INSERT INTO item (item_shop_id, item_client_id, item_name, item_hidden)
    SELECT 1, @item_client_id, @item_name, 0 FROM DUAL WHERE @item_id = 0;

    SET @item_last_id = IF(@item_id = 0, LAST_INSERT_ID(), @item_id);

    UPDATE item SET item_name = @item_name, item_client_id = @item_client_id
    WHERE item_id = @item_last_id AND @item_id > 0;

    INSERT INTO item_tag (itag_shop_id, itag_item_id, itag_label_id, itag_value, itag_hidden)
    SELECT l.lbl_shop_id, @item_last_id, l.lbl_id, '', 0
    FROM labels l
    JOIN tables t ON t.tbl_id = l.lbl_table
    WHERE l.lbl_shop_id = 1
      AND t.tbl_name = 'item_tag'
      AND l.lbl_hidden = 0
      AND NOT EXISTS (
          SELECT 1
          FROM item_tag it
          WHERE it.itag_shop_id = l.lbl_shop_id
            AND it.itag_item_id = @item_last_id
            AND it.itag_label_id = l.lbl_id) 
    GROUP BY l.lbl_shop_id, l.lbl_id
    ORDER BY l.lbl_id ASC;
    SELECT @item_last_id AS lastInsertId;
    """,
          MinRank = 2
        },
        "CLIENT_LIST" => new QueryDefinition
        {
          Sql = """
          SELECT cli_id,cli_name,cli_hidden,cli_shop_id FROM clients
          WHERE (IFNULL(@cli_id,0)=0 OR IFNULL(@cli_id,0)=cli_id)
          order by cli_name ASC
          """,
          MinRank = 1
        },
        "ITEM_LIST" => new QueryDefinition
        {
          Sql = """
          SELECT item_id,item_name,item_hidden,item_shop_id FROM ITEM
          WHERE (IFNULL(@item_id,0)=0 OR IFNULL(@item_id,0)= item_id)
          ORDER BY item_name ASC;
          """,
          MinRank = 1
        },

        "USER_LOGIN" => new QueryDefinition
        {
          Sql = "SELECT usr_id, usr_name, usr_rank,usr_longname,usr_expire FROM users WHERE usr_name = @usr_name AND usr_pwd = @usr_pwd LIMIT 1",
         //Sql = "SELECT usr_id, usr_name, usr_rank,usr_longname,usr_expire FROM users WHERE usr_name = @usr_name LIMIT 1",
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
                "usr_phone,usr_pwd,usr_expire,usr_pwd_reminder,usr_comment,usr_hidden)" +
                " VALUES (1,0,@usr_name,@usr_email,@usr_longname," +
                "@usr_phone,@usr_pwd,usr_expire,@usr_pwd_reminder,@usr_comment,0); "+
              //  "SELECT LAST_INSERT_ID(); "
                "SELECT usr_id,usr_created FROM users WHERE usr_id=LAST_INSERT_ID() LIMIT 1; "  
                ,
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
 //         MinRank = 32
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
