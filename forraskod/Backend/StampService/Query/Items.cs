using System.Collections.Generic;

namespace StampService;

public partial class SqlMain
{
  public static partial class SqlUtils
  {
    private static Dictionary<string, QueryDefinition> Items => new()
    {
      ["ITEM_LIST"] = new QueryDefinition
      {
        Sql = """
        SELECT item_id,item_name,item_hidden,item_shop_id FROM ITEM
        WHERE (IFNULL(@item_id,0)=0 OR IFNULL(@item_id,0)= item_id)
        ORDER BY item_name ASC;
        """,
        MinRank = 1
      },
      ["ITEM_SET"] = new QueryDefinition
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
      ["ITEM_TAGS_SELECT"] = new QueryDefinition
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
      ["ITEM_TAGS_UPDATE"] = new QueryDefinition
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
      }
    };
  }
}
