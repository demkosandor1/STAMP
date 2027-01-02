using System.Collections.Generic;

namespace StampService;

public partial class SqlMain
{
  public static partial class SqlUtils
  {
    private static Dictionary<string, QueryDefinition> Events => new()
    {
      // 1. Események listázása (mennyiséggel, egységárral, végösszeggel és mennyiségi egységgel)
      ["EVENTS_LIST"] = new QueryDefinition
      {
        Sql = """
        SELECT 
            e.evn_id,
            DATE_FORMAT(e.evn_date, '%Y-%m-%d') AS evn_date,
            e.evn_cli_id,
            COALESCE(c.cli_name, '') AS cli_name,
            e.evn_item_id,
            COALESCE(i.item_name, '') AS item_name,
            e.evn_srv_id,
            COALESCE(s.srv_name, '') AS srv_name,
            e.evn_wrk_id,
            COALESCE(w.wrk_name, '') AS wrk_name,
            COALESCE(e.evn_measure, 0) AS evn_measure,
            COALESCE(e.evn_unit, '') AS evn_unit,
            COALESCE(e.evn_price, 0) AS evn_price,
            COALESCE(e.evn_total, ROUND(COALESCE(e.evn_measure, 0) * COALESCE(e.evn_price, 0), 2)) AS evn_total,
            COALESCE(e.evn_comment, '') AS evn_comment,
            COALESCE(e.evn_hidden, 0) AS evn_hidden
        FROM events e 
        LEFT JOIN clients  c ON e.evn_cli_id  = c.cli_id 
        LEFT JOIN item     i ON e.evn_item_id = i.item_id
        LEFT JOIN services s ON e.evn_srv_id  = s.srv_id 
        LEFT JOIN workers  w ON e.evn_wrk_id  = w.wrk_id
        WHERE e.evn_shop_id = @SHOP_ID
          AND (IFNULL(@clid, -1) <= 0 OR IFNULL(@clid, 0) = e.evn_cli_id)
          AND (IFNULL(@id, 0) = 0 OR IFNULL(@id, 0) = e.evn_id)
          AND (IFNULL(@hid, -1) <= IFNULL(e.evn_hidden, 0))
        ORDER BY e.evn_date DESC, e.evn_id DESC;
        """,
        MinRank = 1
      },

      // 2. Segédlekérdezések a legördülő menükhöz
      ["EVENTS_LOOKUPS"] = new QueryDefinition
      {
        Sql = """
        SELECT 'clients' AS tbl, cli_id AS id, cli_name AS name FROM clients WHERE cli_hidden = 0 AND cli_shop_id = @SHOP_ID
        UNION ALL
        SELECT 'item' AS tbl, item_id AS id, item_name AS name FROM item WHERE item_hidden = 0 AND item_shop_id = @SHOP_ID
        UNION ALL
        SELECT 'services' AS tbl, srv_id AS id, srv_name AS name FROM services WHERE srv_hidden = 0 AND srv_shop_id = @SHOP_ID
        UNION ALL
        SELECT 'workers' AS tbl, wrk_id AS id, wrk_name AS name FROM workers WHERE wrk_hidden = 0 AND wrk_shop_id = @SHOP_ID
        ORDER BY tbl, name ASC;
        """,
        MinRank = 1
      },

      // 3. Csak a változások és új sorok mentése JSON-ből (végösszeg: evn_measure * evn_price)
      ["EVENTS_SAVE"] = new QueryDefinition
      {
        Sql = """
        -- Új események beszúrása (evn_id = 0)
        INSERT INTO events (
            evn_shop_id, evn_cli_id, evn_item_id, evn_srv_id, 
            evn_date, evn_wrk_id, evn_measure, evn_unit, evn_price, evn_total,
            evn_comment, evn_usr_id, evn_created, evn_hidden
        )
        SELECT 
            @SHOP_ID,
            jt.evn_cli_id,
            jt.evn_item_id,
            jt.evn_srv_id,
            COALESCE(NULLIF(jt.evn_date, ''), CURDATE()),
            jt.evn_wrk_id,
            COALESCE(jt.evn_measure, 0),
            jt.evn_unit,
            COALESCE(jt.evn_price, 0),
            ROUND(COALESCE(jt.evn_measure, 0) * COALESCE(jt.evn_price, 0), 2),
            jt.evn_comment,
            @token_usr_id,
            NOW(),
            0
        FROM JSON_TABLE(@json_data, '$[*]' COLUMNS (
            evn_id      INT            PATH '$.evn_id',
            evn_date    VARCHAR(20)    PATH '$.evn_date',
            evn_cli_id  INT            PATH '$.evn_cli_id',
            evn_item_id INT            PATH '$.evn_item_id',
            evn_srv_id  INT            PATH '$.evn_srv_id',
            evn_wrk_id  INT            PATH '$.evn_wrk_id',
            evn_measure DECIMAL(12,3)  PATH '$.evn_measure',
            evn_unit    VARCHAR(20)    PATH '$.evn_unit',
            evn_price   DECIMAL(12,2)  PATH '$.evn_price',
            evn_comment VARCHAR(255)   PATH '$.evn_comment'
        )) AS jt
        WHERE jt.evn_id = 0;

        -- Meglévő események frissítése (evn_id > 0)
        UPDATE events e
        JOIN JSON_TABLE(@json_data, '$[*]' COLUMNS (
            evn_id      INT            PATH '$.evn_id',
            evn_date    VARCHAR(20)    PATH '$.evn_date',
            evn_cli_id  INT            PATH '$.evn_cli_id',
            evn_item_id INT            PATH '$.evn_item_id',
            evn_srv_id  INT            PATH '$.evn_srv_id',
            evn_wrk_id  INT            PATH '$.evn_wrk_id',
            evn_measure DECIMAL(12,3)  PATH '$.evn_measure',
            evn_unit    VARCHAR(20)    PATH '$.evn_unit',
            evn_price   DECIMAL(12,2)  PATH '$.evn_price',
            evn_comment VARCHAR(255)   PATH '$.evn_comment',
            evn_hidden  INT            PATH '$.evn_hidden'
        )) AS jt ON e.evn_id = jt.evn_id
        SET e.evn_date    = jt.evn_date,
            e.evn_cli_id  = jt.evn_cli_id,
            e.evn_item_id = jt.evn_item_id,
            e.evn_srv_id  = jt.evn_srv_id,
            e.evn_wrk_id  = jt.evn_wrk_id,
            e.evn_measure = COALESCE(jt.evn_measure, 0),
            e.evn_unit    = jt.evn_unit,
            e.evn_price   = COALESCE(jt.evn_price, 0),
            e.evn_total   = ROUND(COALESCE(jt.evn_measure, 0) * COALESCE(jt.evn_price, 0), 2),
            e.evn_comment = jt.evn_comment,
            e.evn_hidden  = jt.evn_hidden
        WHERE jt.evn_id > 0 AND e.evn_shop_id = @SHOP_ID;
        """,
        MinRank = 4
      }
    };
  }
}
