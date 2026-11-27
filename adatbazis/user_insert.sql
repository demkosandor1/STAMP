-- user_insert.sql 
-- Date: 2026 Nov 27
-- Time: 21:33:23
/*
   insert  new user parameters from table users except password
   SET @p_username = string( 4-20 char)
 
   SET @p_fullname
   	 
*/

set @u_name  = COALESCE(TRIM(@p_username),'') ;

INSERT INTO users  (user_rank, user_name,user_email,user_longname,user_phone
								 	,pwd_reminder,user_pwd)
VALUES (0,
				LEFT(@u_name,20),
				LEFT(COALESCE (TRIM( @p_email),''),30),
				LEFT(COALESCE(TRIM(@p_longname),''),50),
				LEFT(COALESCE(TRIM(@p_phone),'' ) ,15),
			    LEFT(COALESCE (TRIM(@p_pw_reminder),''),30),
			    NULL);

SELECT  u.user_id,u.user_rank,u.user_name 
 			,u.user_longname ,u.user_email 
 			,u.user_expire ,u.pwd_reminder
 FROM users u
 WHERE TRIM(user_name) =@u_name 
-- 	AND user_pwd IS NULL 
--  LIMIT 1
;
-- END user_insert.sql 
