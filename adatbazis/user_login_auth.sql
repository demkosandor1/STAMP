-- user_login_auth.sql 
-- Date: 2026 Nov 27
-- Time: 21:35
/*user_login_auth.sql
   get  user parameters from table users except password
   if wrong username or plain-password or salt given  then no resultset
   If users.user_password is NULL then generate new enyripted
-- external parameters
   SET @p_salt =  string(36)
   		  backend variable string(36) , must be hide to appsettings.json in c #  
   		  if less then 36 char, then a random salt generated, resulting  bad passwords
   SET @p_username = string( 4-20 char)
   		  sent from frontend trough backend
          processing as a case insensitive hex converted sitring
          sent from frontend/backend compare to users.user_name
         if users.user_name changed, then encrypted passor willl be invalid
   SET @p_plain_pwd= string(1-20 char)
          sent from frontend trough backend
          processing as a case sensitive hex converted sitring   
    --  using constraints: unique user_name min 3 char
    									 unigue user_email      
   -- using trigger to prvent insert new user within 60 sec 
   -- foreign key set in stamp.events table 									 
*/
set @u_name       = HEX( LOWER( CONCAT_WS('',TRIM(@p_username),'')) );
set @plain_pwd  = HEX(COALESCE (trim( @p_plain_pwd),'' ) );
SET @salt             = LEFT(CONCAT_WS('''',@p_salt,UUID()),36); 

--     encrypt username+passwor+salt 
SET @encrypted =SHA2(concat(@u_name,@plain_pwd,@salt),256);

-- update the given user if the parameters met some conditions
UPDATE users SET user_pwd  = @encrypted 
				where  @u_name  =  HEX(lower(trim(user_name)) ) 
				AND user_rank > -1   -- disabled user
				AND length(@u_name) >3 and length(@plain_pwd)>0
				AND user_pwd is NULL; 
--
select u.user_id,u.user_rank,u.user_name 
 			,u.user_email,u.user_longname 
 			,u.user_phone,u.pwd_reminder
 			,user_comment,u.user_expire ,u.created 
 FROM users u
WHERE @u_name  =  HEX(lower(trim(user_name)) )
 			AND length(@u_name) >3 and length(@plain_pwd)>0
   		 	AND  @encrypted = u.user_pwd 
   		 	AND  u.user_rank > -1   -- disabled user
LIMIT 1
;
-- END user_login_auth.sql 
