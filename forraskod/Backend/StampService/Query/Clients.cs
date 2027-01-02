using System.Collections.Generic;

namespace StampService;

public partial class SqlMain
{
  public static partial class SqlUtils
  {
    private static Dictionary<string, QueryDefinition> Clients=> new()
    {
      ["CLIENT_LIST"] = new QueryDefinition
      {
        Sql = """
        SELECT cli_id,cli_name,cli_hidden,cli_shop_id FROM clients
        WHERE (IFNULL(@cli_id,0)=0 OR IFNULL(@cli_id,0)=cli_id)
        order by cli_name ASC
        """,
        MinRank = 1
      },
      ["CLIENT_SET"] = new QueryDefinition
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
      ["CLIENT_TAGS_SELECT"] = new QueryDefinition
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
      ["CLIENT_TAGS_UPDATE"] = new QueryDefinition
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
      }
    };
  }
}
