using System.Collections.Generic;

namespace StampService;

public partial class SqlMain
{
  public static partial class SqlUtils
  {
    private static Dictionary<string, QueryDefinition> Shop => new()
    {
      ["SHOP_LIST"] = new QueryDefinition
      {
        Sql = """
        SELECT shop_id, shop_name, shop_hidden FROM shop
        WHERE (IFNULL(@shop_id, 1) = 0 OR IFNULL(@shop_id, 1) = shop_id) 
        AND shop_hidden=0
        ORDER BY shop_name ASC;
        """,
        MinRank = 1
      },
      ["SHOP_SET"] = new QueryDefinition
      {
        Sql = """
        -- INSERT INTO shop (shop_name, shop_hidden)
        -- SELECT @shop_name, 0 FROM DUAL WHERE @shop_id = 0;
        -- SET @shop_last_id = IF(@shop_id = 0, LAST_INSERT_ID(), @shop_id);
        -- UPDATE shop SET shop_name = @shop_name
        -- WHERE shop_id = @shop_last_id AND @shop_id > 0;

        INSERT INTO shop_tag (stag_shop_id, stag_label_id, stag_paramname, stag_value, stag_hidden)
        SELECT @shop_last_id, l.lbl_id, '', '', 0 FROM labels l
        JOIN tables t ON t.tbl_id = l.lbl_table
        WHERE t.tbl_name = 'shop_tag'
        AND l.lbl_hidden = 0
        AND NOT EXISTS (SELECT 1 FROM shop_tag st
                        WHERE st.stag_shop_id = @shop_last_id
                        AND st.stag_label_id = l.lbl_id)
        GROUP BY l.lbl_id
        ORDER BY l.lbl_id ASC;
        SELECT @shop_last_id AS lastInsertId;
        """,
        MinRank = 2
      },
      ["SHOP_TAGS_SELECT"] = new QueryDefinition
      {
        Sql = """
        SELECT COALESCE(st.stag_id, 0) AS stag_id,
               l.lbl_id, l.lbl_label AS cimke,
               COALESCE(st.stag_paramname, '') AS stag_paramname,
               COALESCE(st.stag_value, '') AS ertek,
               COALESCE(st.stag_hidden, 0) AS T
        FROM labels l
        JOIN tables t ON t.tbl_id = l.lbl_table
        LEFT JOIN shop_tags st 
          ON st.stag_label_id = l.lbl_id 
         AND st.stag_shop_id = @shop_id
        WHERE t.tbl_name = 'shop_tags'
          AND l.lbl_hidden = 0
        ORDER BY l.lbl_listorder ASC, l.lbl_id ASC;
        """,
        MinRank = 1
      },
      ["SHOP_TAGS_UPDATE"] = new QueryDefinition
      {
        Sql = """
        UPDATE shop_tags st
        JOIN JSON_TABLE(@json_data,
        ' $[*]' COLUMNS (
            stag_id INT PATH '$.stag_id',
            stag_value VARCHAR(200) PATH '$.stag_value',
            stag_hidden INT PATH '$.stag_hidden' )
        ) AS jt ON st.stag_id = jt.stag_id
        SET st.stag_value = jt.stag_value,
            st.stag_hidden = jt.stag_hidden;
        """,
        MinRank = 2
      }
    };
  }
}
