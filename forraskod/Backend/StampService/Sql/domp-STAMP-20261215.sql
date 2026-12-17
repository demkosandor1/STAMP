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

use STAMP; 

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
-- Dumping data for table `client_tag`
--

LOCK TABLES `client_tag` WRITE;
/*!40000 ALTER TABLE `client_tag` DISABLE KEYS */;
INSERT INTO `client_tag` VALUES (18,1,1,10,'',0),(19,1,1,8,'',0),(20,1,1,12,'',0),(24,1,2,9,'',0),(25,1,2,10,'',0),(27,1,2,12,'',0),(39,1,8,9,'',0),(40,1,8,10,'',0),(42,1,8,12,'',0),(108,1,1,9,'',0),(112,2,9,10,'',0),(113,2,9,11,'',0),(115,2,20,9,'',0),(116,2,20,10,'',0),(117,2,20,11,'',0),(118,2,20,12,'',0),(123,1,6,11,'',0),(124,1,2,8,'',0),(126,1,8,8,'',0),(130,1,1,11,'',0),(131,1,2,11,'',0),(137,1,6,8,'',0),(138,1,6,9,'',0),(139,1,6,10,'',0),(140,1,6,12,'',0),(141,1,8,11,'',0),(144,2,21,9,'',0),(145,2,21,10,'',0),(146,2,21,11,'aaa',0),(147,2,21,12,'',0),(151,2,9,9,'',0),(152,2,9,12,'',0),(158,2,23,9,'',0),(159,2,23,10,'',0),(160,2,23,11,'bbn',0),(161,2,23,12,'',0),(166,2,27,10,'',0),(167,2,27,11,'',0),(168,2,27,9,'',0),(169,2,27,12,'',0),(180,2,28,10,'',0),(181,2,28,11,'',0),(182,2,28,9,'',0),(183,2,28,12,'',0),(184,2,28,22,'',0),(187,2,27,22,'',0),(188,2,23,22,'',0),(189,2,21,22,'',0),(190,2,20,22,'',0),(191,2,9,22,'',0),(194,2,34,10,'',0),(195,2,34,11,'',0),(196,2,34,9,'',0),(197,2,34,12,'',0),(198,2,34,22,'',0),(202,3,1,1,'',0),(203,2,36,9,'',0),(204,2,36,10,'',0),(205,2,36,11,'',0),(206,2,36,12,'',0),(207,2,36,22,'',0);
/*!40000 ALTER TABLE `client_tag` ENABLE KEYS */;
UNLOCK TABLES;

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

--
-- Dumping data for table `clients`
--

LOCK TABLES `clients` WRITE;
/*!40000 ALTER TABLE `clients` DISABLE KEYS */;
INSERT INTO `clients` VALUES (1,1,'Demkó Sándor',0),(2,1,'Szilágyi József',0),(6,1,'het',0),(8,1,'nyolc',0),(9,2,'kilenc',0),(20,2,'huszas',0),(21,2,'ujabb',0),(23,2,'ujabb22',0),(25,2,'ujabb25',0),(27,2,'26',0),(28,2,'28',0),(34,2,'30',0),(36,2,'gazda',0);
/*!40000 ALTER TABLE `clients` ENABLE KEYS */;
UNLOCK TABLES;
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

--
-- Dumping data for table `events`
--

LOCK TABLES `events` WRITE;
/*!40000 ALTER TABLE `events` DISABLE KEYS */;
INSERT INTO `events` VALUES (15,1,1,'2026-12-08',1,NULL,NULL,NULL,NULL,NULL,1,1,'2026-12-08 17:30:17',NULL),(16,1,NULL,'2021-01-01',1,0.000,0.00,0.00,NULL,'',1,1,'2026-12-08 17:31:07',0),(17,1,NULL,'2026-12-08',1,NULL,NULL,NULL,NULL,NULL,1,1,'2026-12-08 17:34:31',NULL),(18,1,NULL,'2020-01-01',1,0.000,0.00,0.00,NULL,'',1,1,'2026-12-08 17:35:08',0),(19,1,1,'2026-12-15',1,0.000,0.00,0.00,NULL,'',1,1,'2026-12-15 15:27:54',0);
/*!40000 ALTER TABLE `events` ENABLE KEYS */;
UNLOCK TABLES;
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
-- Dumping data for table `item`
--

LOCK TABLES `item` WRITE;
/*!40000 ALTER TABLE `item` DISABLE KEYS */;
INSERT INTO `item` VALUES (1,NULL,1,'mef403',NULL),(2,NULL,7,'',NULL),(10,NULL,3,'',NULL);
/*!40000 ALTER TABLE `item` ENABLE KEYS */;
UNLOCK TABLES;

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
-- Dumping data for table `item_tag`
--

LOCK TABLES `item_tag` WRITE;
/*!40000 ALTER TABLE `item_tag` DISABLE KEYS */;
INSERT INTO `item_tag` VALUES (2,NULL,1,NULL,'',0),(10,NULL,1,NULL,'ketto',0),(14,NULL,10,NULL,'',0);
/*!40000 ALTER TABLE `item_tag` ENABLE KEYS */;
UNLOCK TABLES;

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
-- Dumping data for table `labels`
--

LOCK TABLES `labels` WRITE;
/*!40000 ALTER TABLE `labels` DISABLE KEYS */;
INSERT INTO `labels` VALUES (1,1,'st',4,'Cím','C',50.00,0),(2,1,'st',2,'Telefon','C',14.00,0),(3,1,'st',1,'Fax','C',14.00,0),(4,1,'st',8,'Mobil','C',14.00,0),(5,1,'st',7,'Email-','C',30.00,0),(6,1,'st',12,'WEB','C',40.00,0),(8,1,'st',-1,'Adószám','C',13.00,0),(9,2,'ct',2,'Cím','C',99.00,0),(10,2,'ct',4,'Telefon','C',99.00,0),(11,2,'ct',6,'Mobil','C',99.00,0),(12,2,'ct',8,'Csoport','C',99.10,0),(21,2,'ct',8,'Fax','C',99.10,0),(22,2,'ct',8,'Fax2','C',99.10,0),(23,3,'cli',5,NULL,'C',28.00,0);
/*!40000 ALTER TABLE `labels` ENABLE KEYS */;
UNLOCK TABLES;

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
-- Dumping data for table `services`
--

LOCK TABLES `services` WRITE;
/*!40000 ALTER TABLE `services` DISABLE KEYS */;
INSERT INTO `services` VALUES (1,1,'olajcsere munkadíj',30.000,3.00,'perc',0),(2,1,'Motorolaj',5.000,5000.00,'perc',0);
/*!40000 ALTER TABLE `services` ENABLE KEYS */;
UNLOCK TABLES;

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
-- Dumping data for table `shop`
--

LOCK TABLES `shop` WRITE;
/*!40000 ALTER TABLE `shop` DISABLE KEYS */;
INSERT INTO `shop` VALUES (1,'Barcika Autoszerviz kft',0),(2,'Háztarási gép szerviz',0),(3,'�?llatorvosi rendelő',0),(4,'Negyes shop',0),(13,'13as',0),(14,'14es',0);
/*!40000 ALTER TABLE `shop` ENABLE KEYS */;
UNLOCK TABLES;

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
-- Dumping data for table `shop_tags`
--

LOCK TABLES `shop_tags` WRITE;
/*!40000 ALTER TABLE `shop_tags` DISABLE KEYS */;
INSERT INTO `shop_tags` VALUES (1,1,1,'','3516',0),(2,1,NULL,'param_1','param11',0),(3,1,2,NULL,'365967',0),(58,1,6,NULL,'www',0),(59,1,NULL,'param3','3 string  ',0),(62,1,4,NULL,'0620',0),(68,1,NULL,'parameter2','param22',0),(69,1,3,NULL,'hetes',0),(70,1,NULL,NULL,'www2',0),(77,1,8,NULL,'',0),(78,1,5,NULL,'email@',0),(79,2,1,NULL,'3530',0),(81,3,1,NULL,'',0);
/*!40000 ALTER TABLE `shop_tags` ENABLE KEYS */;
UNLOCK TABLES;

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
-- Dumping data for table `tables`
--

LOCK TABLES `tables` WRITE;
/*!40000 ALTER TABLE `tables` DISABLE KEYS */;
INSERT INTO `tables` VALUES ('clts','clients',NULL),('ctag','client_tag',NULL),('evs','events',NULL),('itag','item_tag',NULL),('item','item',NULL),('lbl','labels',NULL),('shop','shop',NULL),('srv','services',NULL),('stag','shop_tags',NULL),('tbl','tables',NULL),('usr','users',NULL),('wkr','workers',NULL);
/*!40000 ALTER TABLE `tables` ENABLE KEYS */;
UNLOCK TABLES;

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

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,1,32,'admin','admin',' ',' ',' ','9ac655ccea022a7a79a129e33500e1c94628bf5001773b6f725d61af4d545a75',600,'2026-11-18 14:20:49',' ',0),(2,1,16,'Fönök','boss1',' ',' ',' ','639e6f8c5ce0397c523494460ce013fc7497c09392e87a4ef08145e0c59072f4',600,'2026-11-18 14:20:49',' ',0),(3,1,8,'Törölhet','torlo',' ',' ',' ',NULL,600,'2026-11-18 14:20:49',' ',0),(4,1,4,'módosíthat','editor',' ',' ',' ',NULL,180,'2026-11-18 14:20:49',' ',0),(5,1,2,'Rögzítő','rogzito',' ',' ',' ',NULL,180,'2026-11-18 14:20:49',' ',0),(7,1,1,'csak nézeget','readonly',' ',' ',' ',NULL,600,'2026-11-18 14:20:49',' ',0),(8,1,0,'csak regiszralhat','regiszt',' ',' ',' ',NULL,600,'2026-11-18 14:20:49',' ',0),(9,1,0,'uj felhasznalo','uj@email','hosszú név','20/3786634','jelszó emlékeztető',NULL,300,'2026-11-27 23:49:55',' ',0),(10,1,0,'másvalaki','ujabb@email','hosszú név','20/3786634','jelszó emlékeztető','ad78d6aab71db99e84a2582b585f9f967ba1aac0a3f87fe7ea8cb0fa2dcb8de3',300,'2026-11-27 23:53:18',' ',0),(11,1,0,'mégvalaki','megujabb@email','hosszú név','20/3786634','jelszó emlékeztető','f20efee2d7b8c9af6c779ba4355609f52c92f8a8d2d604cc7c61b6df3dc908a4',300,'2026-11-28 00:05:24',' ',0),(12,1,0,'valaki','x-@y.hu',' ',' ',' ',NULL,300,'2026-12-04 15:58:15',' ',0),(13,1,-1,'letiltva','evilhacker@darkweb.org',' ',' ',' ',NULL,300,'2026-12-04 16:00:14',' ',0),(155,1,0,'ggg',NULL,NULL,NULL,NULL,NULL,300,'2026-12-15 16:12:50',NULL,0),(156,1,0,'h',NULL,NULL,NULL,NULL,NULL,300,'2026-12-15 16:13:00',NULL,0),(161,1,0,'rrrr',NULL,NULL,NULL,NULL,NULL,300,'2026-12-15 16:22:43',NULL,0),(162,1,0,'6666',NULL,NULL,NULL,NULL,NULL,300,'2026-12-15 16:22:53',NULL,0),(163,1,0,'777',NULL,NULL,NULL,NULL,NULL,300,'2026-12-15 16:23:04',NULL,0),(164,1,0,'ttt',NULL,NULL,NULL,NULL,NULL,300,'2026-12-15 16:24:14',NULL,0),(165,1,0,'zzzzzzz',NULL,NULL,NULL,NULL,NULL,300,'2026-12-15 16:27:29',NULL,0),(167,1,0,'rrrruu',NULL,NULL,NULL,NULL,NULL,300,'2026-12-15 16:27:57',NULL,0),(168,1,0,'ddddd',NULL,NULL,NULL,NULL,NULL,300,'2026-12-15 16:28:20',NULL,0),(169,1,0,'3',NULL,NULL,NULL,NULL,NULL,300,'2026-12-15 16:28:39',NULL,0),(170,1,0,'4',NULL,NULL,NULL,NULL,NULL,300,'2026-12-15 16:28:51',NULL,0);
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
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
-- Dumping data for table `workers`
--

LOCK TABLES `workers` WRITE;
/*!40000 ALTER TABLE `workers` DISABLE KEYS */;
INSERT INTO `workers` VALUES (1,2,'Kiss Géza','motorszerelő',0,NULL),(2,2,'Nagy Gábor','gumiszerelő',0,NULL),(3,2,'Kovács Jánor','autószerelő',0,NULL);
/*!40000 ALTER TABLE `workers` ENABLE KEYS */;
UNLOCK TABLES;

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

-- Dump completed on 2026-12-15 17:30:17
