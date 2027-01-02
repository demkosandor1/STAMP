using System.Collections.Generic;

namespace StampService;

public partial class SqlMain
{
  public static partial class SqlUtils
  {
    private static Dictionary<string, QueryDefinition> Services => new()
    {
      ["SERVICE_LIST"] = new QueryDefinition
      {
        Sql = """
        SELECT srv_id, srv_shop_id, srv_name, srv_measure, srv_price, srv_unit, srv_hidden 
        FROM services
        WHERE srv_shop_id = 1 AND srv_hidden = 0
        ORDER BY srv_name ASC;
        """,
        MinRank = 1
      },
      ["SERVICE_SET"] = new QueryDefinition
      {
        Sql = """
        INSERT INTO services (srv_shop_id, srv_name, srv_measure, srv_price, srv_unit, srv_hidden)
        SELECT 1, @srv_name, @srv_measure, @srv_price, @srv_unit, 0 FROM DUAL 
        WHERE COALESCE(@srv_id, 0) = 0;

        SET @srv_last_id = IF(COALESCE(@srv_id, 0) = 0, LAST_INSERT_ID(), @srv_id);

        UPDATE services 
        SET srv_name = @srv_name, 
            srv_measure = @srv_measure, 
            srv_price = @srv_price, 
            srv_unit = @srv_unit
        WHERE srv_id = @srv_last_id AND COALESCE(@srv_id, 0) > 0;

        SELECT @srv_last_id AS lastInsertId;
        
        """,
        MinRank = 2
      },
      ["SERVICE_DELETE"] = new QueryDefinition
      {
        Sql = "UPDATE services SET srv_hidden = 1 WHERE srv_id = @srv_id AND srv_shop_id = 1;",
        MinRank = 8
      }
    };
  }
}
