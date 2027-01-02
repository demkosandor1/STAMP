using System.Collections.Generic;

namespace StampService;

public partial class SqlMain
{
  public static partial class SqlUtils
  {
    private static Dictionary<string, QueryDefinition> Users => new()
    {
      ["USER_LOGIN"] = new QueryDefinition
      {
        Sql = """
        SELECT usr_id, usr_name, usr_rank,usr_longname,usr_expire,
        usr_pwd_reminder,usr_phone,usr_email, usr_comment, usr_created,usr_shop_id 
        FROM users WHERE usr_name = @usr_name AND usr_pwd = @usr_pwd LIMIT 1
        """,
        MinRank = 0
      },
      ["USER_GET_RANKS"] = new QueryDefinition
      {
        Sql = "SELECT usr_id,usr_longname ,usr_name, usr_rank FROM users ORDER BY usr_name ASC",
        MinRank = 16
      },
      ["USER_SET_RANKS"] = new QueryDefinition
      {
        Sql = "UPDATE users SET usr_rank= @usr_rank where usr_id=@usr_id;",
        MinRank = 16
      },
      ["USER_REGISTER1"] = new QueryDefinition
      {
        Sql = "INSERT INTO users (usr_shop_id,usr_rank,usr_name,usr_email,usr_longname," +
              "usr_phone,usr_pwd,usr_expire,usr_pwd_reminder,usr_comment,usr_hidden)" +
              " VALUES (1,0,@usr_name,@usr_email,@usr_longname," +
              "@usr_phone,@usr_pwd,usr_expire,@usr_pwd_reminder,@usr_comment,0); " +
              "SELECT usr_id,usr_created FROM users WHERE usr_id=LAST_INSERT_ID() LIMIT 1; ",
        MinRank = 0
      },
      //////////////////  
      ["USER_REGISTER"] = new QueryDefinition
      {
        Sql = """
      INSERT INTO users (usr_shop_id,usr_rank,usr_name,usr_email,usr_longname,
      usr_phone,usr_pwd,usr_expire,usr_pwd_reminder,usr_comment,usr_hidden)

      SELECT 1,0,@usr_name,@usr_email,@usr_longname,
      @usr_phone,@usr_pwd,@usr_expire,@usr_pwd_reminder,@usr_comment,0
      FROM DUAL WHERE COALESCE(@usr_id, 0) = 0;
      -- elmentjuk last_insert idt,ha volt egyebkent @user id, ha nem null volt
      SET @usr_last_id = IF(COALESCE(@usr_id, 0) = 0, LAST_INSERT_ID(), @usr_id);
      -- módosítunk, ha nem insert volt
      -- UPDATE users SET usr_name = @usr_name,usr_email=@usr_email,usr_longname=@usr_longname,
      --  usr_phone=@usr_phone,usr_expire=@usr_expire, usr_pwd_reminder=@usr_pwd_reminder,
      --  usr_comment=@usr_comment
      -- WHERE usr_id = @usr_last_id AND COALESCE(@usr_id, 0) > 0;
      -- es visszadjuk
      SELECT usr_id,usr_created FROM users WHERE usr_id=@usr_last_id LIMIT 1; 
      
      """, //itt még nincs jelso
        MinRank = 0
      },

      /////////////////////
      ["USER_GET_OWN_PROFILE"] = new QueryDefinition
      {
        Sql = """
        SELECT usr_email, usr_pwd_reminder,usr_phone
        FROM users WHERE usr_id = @token_user_id
        """,
        MinRank = 0
      },
      ["USER_SET_OWN_PROFILE"] = new QueryDefinition
      {
        Sql = """
        UPDATE users SET usr_email=@usr_email,
        usr_pwd_reminder=@usr_pwd_reminder,
        usr_phone=@usr_phone,
        usr_pwd = COALESCE(NULLIF(@usr_pwd, ''), usr_pwd)
        WHERE usr_id = @tokeN_user_id
        """,
        MinRank = 0
      },
      ["USER_DELETE"] = new QueryDefinition
      {
        Sql = "DELETE FROM users WHERE usr_id = @Id",
        MinRank = 32
      }
    };
  }
}
