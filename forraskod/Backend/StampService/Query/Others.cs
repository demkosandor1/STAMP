using System.Collections.Generic;

namespace StampService;

public partial class SqlMain
{
  public static partial class SqlUtils
  {
    private static Dictionary<string, QueryDefinition> Others => new()
    {
      ["LABEL_LIST"] = new QueryDefinition
      {
        Sql = """
        SELECT lbl_id,lbl_shop_id,lbl_table,lbl_label,lbl_listorder,
        lbl_value_type,lbl_value_len,lbl_hidden FROM labels
        WHERE (IFNULL(@SHOP_ID,1)=lbl_shop_id)
        AND   (IFNULL(@lbl_lbl,0)=0 OR IFNULL(@lbl_id,0)=lbl_id)
        AND   (IFNULL(@lbl_hidden,0)=0 OR IFNULL(@lbl_hidden,0)>=lbl_hidden)
        order by lbl_shop_id,lbl_table,lbl_listorder,lbl_label
        """,
        MinRank = 2
      }
    };
  }
}
