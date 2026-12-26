-- Tesztelve 2026-11-25 02:07
-- Feltolti shop_tags táblát
 INSERT into shop_tags  (shop_id,label_id)
 select 1,label_id  from labels lb 
 -- az st táblából  hiányzó label_id-kel 
 where lb.tables = 'st'
 and NOT EXISTS (select label_id  from shop_tags st 
 				 where st.label_id =  lb.label_id)
 -- De csak amik láthatók 				 
 and lb.listorder >0				 
 ;
-- Az alábbi változó alapján szüri a megjelenítést
-- üres=default csak a látható labellel rendelkezőket adja
-- ALL = Minden sort megjelenít
-- bármi más=csak a tárolt parmétereket 
-- 
SET @showparam=TRIM(UPPER(CONCAT_WS('',?,'')));
-- SET @showparam1  =TRIM(UPPER(CONCAT_WS('',${showparam} ,'')));
-- SET @showparam1 ='ALL';
-- 2. megjeleníti a táblázatot 
select st.id,st.paramname,st.label_id
	,CONCAT(lb.label,'')     as LABEL,st.value
	,CONCAT(lb.listorder,'') as LISTORDER
	,CONCAT(lb.ltype,'') as LTYPE
	,concat(lb.len ,'') AS 'LEN' 
from shop_tags st
left join labels lb on st.label_id = lb.label_id  
where case when @showparam=''    then COALESCE(lb.listorder,0) >0 
		   when @showparam='ALL' then TRUE 
	       else COALESCE(st.paramname,'') !=''
	       
	  END
order by lb.listorder ;
