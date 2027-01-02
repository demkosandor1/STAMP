using System.Collections.Generic;

namespace StampService;

public partial class SqlMain
{
  public static partial class SqlUtils
  {
    private static Dictionary<string, QueryDefinition> Workers => new()
    {
      ["WORKER_LIST"] = new QueryDefinition
      {
        Sql = """
        SELECT wrk_id, wrk_shop_id, wrk_name, wrk_job_title, wrk_hidden, wrk_comment 
        FROM workers
        WHERE wrk_shop_id = 1 AND wrk_hidden = 0
        ORDER BY wrk_name ASC;
        """,
        MinRank = 1
      },
      ["WORKER_SET"] = new QueryDefinition
      {
        Sql = """
        INSERT INTO workers (wrk_shop_id, wrk_name, wrk_job_title, wrk_comment, wrk_hidden)
        SELECT 1, @wrk_name, @wrk_job_title, @wrk_comment, 0 FROM DUAL 
        WHERE COALESCE(@wrk_id, 0) = 0;

        SET @wrk_last_id = IF(COALESCE(@wrk_id, 0) = 0, LAST_INSERT_ID(), @wrk_id);

        UPDATE workers 
        SET wrk_name = @wrk_name, 
            wrk_job_title = @wrk_job_title, 
            wrk_comment = @wrk_comment
        WHERE wrk_id = @wrk_last_id AND COALESCE(@wrk_id, 0) > 0;

        SELECT @wrk_last_id AS lastInsertId;
        
        """,
        MinRank = 2
      },
      ["WORKER_DELETE"] = new QueryDefinition
      {
        Sql ="""
        UPDATE workers SET wrk_hidden = 1 " 
        WHERE wrk_id = @wrk_id AND wrk_shop_id = 1;
        """,
        MinRank = 8
      }
    };
  }
}
