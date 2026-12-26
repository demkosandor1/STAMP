-- dont forget to  Edit-Connection >Sql editor > Open separate connection to each editor
-- to uncheck in Connection properties OR global properies 

-- STAMP "user_login_auth.sql"  test parameters
-- which normally provided by backend
SET @p_salt='05367ed4-8dc2-4eca-a3d1-378d9479f955';
-- This will came from the backend variable
-- 
SET @p_username = :p_username ; --  ='Fönök'
SET @p_plain_pwd= :p_plain_pwd; -- 'boss'
 
SET @p_email = :p_email;
SET @p_longname = :p_longname;
SET @p_phone  = :p_phone;
SET @p_pw_reminder = :p_pw_reminder;
@include user_insert.sql 
@include user_login_auth.sql
-- select @p_username ,@u_name,@p_plain_pwd, @p_salt  ;


-- set @v1  := 'PR v1'  ;
-- set @v3  :='PR  v3';
-- @set var1='from parent'
-- @include  /home/sami/.local/share/DBeaverData/workspace6/General/Sripts/proba1.sql 
-- select @var2;
 -- @include   /tmp/b.sql 
 
-- @include b.sql 
-- @include proba1.sql 

