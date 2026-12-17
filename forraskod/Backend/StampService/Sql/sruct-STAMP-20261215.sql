-- MySQL dump 10.13  Distrib 8.0.46, for Linux (x86_64)
--
-- Host: localhost    Database: STAMP
-- ------------------------------------------------------
-- Server version	8.0.46-0ubuntu0.20.04.1+esm3

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `client_tag`
--

DROP TABLE IF EXISTS `client_tag`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `client_tag` (
  `ctag_id` int NOT NULL AUTO_INCREMENT,
  `ctag_shop_id` int DEFAULT NULL,
  `ctag_client_id` int DEFAULT NULL COMMENT 'belongs to which customer',
  `ctag_label_id` int DEFAULT NULL,
  `ctag_value` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '',
  `ctag_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`ctag_id`),
  KEY `client_tag_ctag_shop_id_IDX` (`ctag_shop_id`,`ctag_client_id`,`ctag_label_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=210 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='detailed information for clients';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `clients`
--

DROP TABLE IF EXISTS `clients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `clients` (
  `cli_id` int NOT NULL AUTO_INCREMENT,
  `cli_shop_id` int DEFAULT NULL,
  `cli_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '',
  `cli_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`cli_id`),
  UNIQUE KEY `clients_UN` (`cli_shop_id`,`cli_name`),
  CONSTRAINT `clients_FK` FOREIGN KEY (`cli_shop_id`) REFERENCES `shop` (`shop_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=37 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 */ /*!50003 TRIGGER `fill_tags` AFTER INSERT ON `clients` FOR EACH ROW INSERT INTO client_tag (ctag_shop_id,ctag_client_id,ctag_label_id )
SELECT DISTINCT  New.cli_shop_id,New.cli_id ,ct1.ctag_label_id   
FROM client_tag ct1
WHERE ct1.ctag_shop_id =  New.cli_shop_id 
    AND NOT EXISTS (
      SELECT 1
      FROM client_tag ct2
      WHERE ct2.ctag_shop_id  =  New.cli_shop_id
        AND ct2.ctag_client_id = NEW.cli_id 
        AND ct2.ctag_label_id = ct1.ctag_label_id
      ) */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `events`
--

DROP TABLE IF EXISTS `events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `events` (
  `evn_id` int NOT NULL AUTO_INCREMENT,
  `evn_shop_id` int DEFAULT NULL,
  `evn_item_id` int DEFAULT NULL COMMENT 'items.item_id',
  `evn_date` date DEFAULT NULL COMMENT 'set default by trigger',
  `evn_srv_id` int DEFAULT NULL,
  `evn_measure` decimal(8,3) DEFAULT '0.000' COMMENT 'duration or quantity',
  `evn_price` decimal(8,2) DEFAULT '0.00' COMMENT 'egysegar',
  `evn_total` decimal(8,2) DEFAULT '0.00',
  `evn_unit` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT 'mertekegyseg',
  `evn_comment` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '',
  `evn_wrk_id` int DEFAULT NULL COMMENT 'who did the job',
  `evn_usr_id` int DEFAULT NULL,
  `evn_created` datetime NOT NULL,
  `evn_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`evn_id`),
  KEY `events_FK_2` (`evn_item_id`),
  KEY `events_FK_1` (`evn_srv_id`),
  KEY `events_FK_3` (`evn_usr_id`),
  KEY `events_FK` (`evn_wrk_id`),
  CONSTRAINT `events_FK` FOREIGN KEY (`evn_wrk_id`) REFERENCES `workers` (`wrk_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `events_FK_1` FOREIGN KEY (`evn_srv_id`) REFERENCES `services` (`srv_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `events_FK_2` FOREIGN KEY (`evn_item_id`) REFERENCES `item` (`item_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `events_FK_3` FOREIGN KEY (`evn_usr_id`) REFERENCES `users` (`usr_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 */ /*!50003 TRIGGER `filldate` BEFORE INSERT ON `events` FOR EACH ROW BEGIN 
    SEt NEW.evn_created =CURRENT_TIMESTAMP();  
	IF NEW.evn_date is null THEN 
	SET NEW.evn_date = CAST(CURRENT_TIMESTAMP()  as date);
END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `item`
--

DROP TABLE IF EXISTS `item`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `item` (
  `item_id` int NOT NULL AUTO_INCREMENT,
  `item_shop_id` int DEFAULT NULL,
  `item_client_id` int NOT NULL DEFAULT '0',
  `item_name` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '',
  `item_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`item_id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `item_tag`
--

DROP TABLE IF EXISTS `item_tag`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `item_tag` (
  `itag_id` int NOT NULL AUTO_INCREMENT,
  `itag_shop_id` int DEFAULT NULL,
  `itag_item_id` int DEFAULT NULL COMMENT 'belong to which item',
  `itag_label_id` int DEFAULT NULL,
  `itag_value` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '',
  `Column1` tinyint DEFAULT '0',
  PRIMARY KEY (`itag_id`),
  UNIQUE KEY `item_tags_UN` (`itag_item_id`,`itag_label_id`),
  KEY `item_details_FK_1` (`itag_label_id`),
  CONSTRAINT `item_details_FK` FOREIGN KEY (`itag_item_id`) REFERENCES `item` (`item_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `item_details_FK_1` FOREIGN KEY (`itag_label_id`) REFERENCES `labels` (`lbl_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `labels`
--

DROP TABLE IF EXISTS `labels`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `labels` (
  `lbl_id` int NOT NULL AUTO_INCREMENT,
  `lbl_shop_id` int DEFAULT NULL COMMENT 'Every shop may have different tags',
  `lbl_table` varchar(3) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT 'it',
  `lbl_listorder` int DEFAULT '5' COMMENT 'if nullor ,<0 then  hide from queryes',
  `lbl_label` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `lbl_value_type` varchar(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'C' COMMENT 'datatype  C(String) N(umeric) D(ate)',
  `lbl_value_len` decimal(28,2) NOT NULL DEFAULT '28.00' COMMENT 'N(max len for str or precision for num, min len for str or digit for num )',
  `lbl_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`lbl_id`),
  KEY `labels_FK` (`lbl_table`),
  KEY `labels_shop_id_IDX` (`lbl_shop_id`,`lbl_table`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='optional template columns';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `services`
--

DROP TABLE IF EXISTS `services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `services` (
  `srv_id` int NOT NULL AUTO_INCREMENT,
  `srv_shop_id` int DEFAULT NULL,
  `srv_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '',
  `srv_measure` decimal(8,3) DEFAULT '1.000' COMMENT 'minutes or pieces',
  `srv_price` decimal(8,2) DEFAULT '1.00' COMMENT 'unit price',
  `srv_unit` varchar(12) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '',
  `srv_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`srv_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `shop`
--

DROP TABLE IF EXISTS `shop`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shop` (
  `shop_id` int NOT NULL AUTO_INCREMENT,
  `shop_name` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT '',
  `shop_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`shop_id`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='This table hold the company details\nOnly admin can add or modify';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `shop_tags`
--

DROP TABLE IF EXISTS `shop_tags`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shop_tags` (
  `stag_id` int NOT NULL AUTO_INCREMENT,
  `stag_shop_id` int DEFAULT NULL COMMENT 'belongs to which customer',
  `stag_label_id` int DEFAULT NULL,
  `stag_paramname` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `stag_value` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '',
  `stag_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`stag_id`),
  UNIQUE KEY `shop_tags_UN` (`stag_shop_id`,`stag_label_id`),
  KEY `shop_tags_FK_1` (`stag_label_id`),
  CONSTRAINT `shop_tags_FK` FOREIGN KEY (`stag_shop_id`) REFERENCES `shop` (`shop_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=82 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Details for shop table';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `tables`
--

DROP TABLE IF EXISTS `tables`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tables` (
  `tbl_id` varchar(4) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL,
  `tbl_name` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `tbl_comment` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  UNIQUE KEY `id` (`tbl_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='list of tables,no user modifyable, not even admin';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `usr_id` int NOT NULL AUTO_INCREMENT,
  `usr_shop_id` int NOT NULL DEFAULT '1',
  `usr_rank` int NOT NULL DEFAULT '0' COMMENT '32:admin 16:boss 8:delete 4:edit 2:create 1:readonly 0:guest -1:disabled',
  `usr_name` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'min 4 char ékezet hibát okozhat',
  `usr_email` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT 'email  name 4 char',
  `usr_longname` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT 'Long name',
  `usr_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `usr_pwd_reminder` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT 'for forgetted password',
  `usr_pwd` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT 'Encrypted',
  `usr_expire` int DEFAULT '300' COMMENT 'inactivity time  before kick out in seconds',
  `usr_created` datetime DEFAULT CURRENT_TIMESTAMP,
  `usr_comment` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `usr_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`usr_id`),
  UNIQUE KEY `users_UN` (`usr_name`),
  UNIQUE KEY `users_UN2` (`usr_email`),
  CONSTRAINT `users_CHECK` CHECK ((char_length(`usr_name`) >= 1))
) ENGINE=InnoDB AUTO_INCREMENT=171 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='This table hold data for user authentication\nMaintained with boss privileges';
/*!40101 SET character_set_client = @saved_cs_client */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 */ /*!50003 TRIGGER `checktime` BEFORE INSERT ON `users` FOR EACH ROW BEGIN 
DECLARE last_created TIMESTAMP;
   declare uzi varchar(100);
   DECLARE varni bigint;
   DECLARE meddig int;
   SET meddig=10;
   SELECT MAX(usr_created) INTO last_created FROM users;
   SET varni = TIMESTAMPDIFF(SECOND, COALESCE(last_created,'1966-10-27'), CURRENT_TIMESTAMP());
   IF NEW.usr_shop_id  IS NULL THEN SET NEW.usr_shop_id = 1 ;  END IF;
   IF NEW.usr_rank  IS NULL THEN SET NEW.usr_rank = 0 ;   END IF; 
    IF varni<meddig
       THEN
        SET uzi = concat(' Wait ',meddig -varni,'  sec before new insert');
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = uzi;
    END IF;
 END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `workers`
--

DROP TABLE IF EXISTS `workers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `workers` (
  `wrk_id` int NOT NULL AUTO_INCREMENT,
  `wrk_shop_id` int DEFAULT NULL,
  `wrk_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '',
  `wrk_job_title` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `wrk_hidden` tinyint DEFAULT '0',
  `wrk_comment` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  PRIMARY KEY (`wrk_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping routines for database 'STAMP'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-15 17:29:56
