-- MySQL dump 10.13  Distrib 8.0.46, for Linux (x86_64)
--
-- Host: 192.168.1.69    Database: STAMP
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
-- Table structure for table `client_tags`
--

DROP TABLE IF EXISTS `client_tags`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `client_tags` (
  `id` int NOT NULL AUTO_INCREMENT,
  `client_id` int DEFAULT NULL COMMENT 'belongs to which customer',
  `label_id` int DEFAULT NULL,
  `value` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '',
  PRIMARY KEY (`id`),
  UNIQUE KEY `client_tags_UN` (`client_id`,`label_id`),
  KEY `client_tags_FK_1` (`label_id`),
  CONSTRAINT `client_tags_FK` FOREIGN KEY (`client_id`) REFERENCES `clients` (`client_id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `client_tags_FK_1` FOREIGN KEY (`label_id`) REFERENCES `labels` (`label_id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=79 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `client_tags`
--

LOCK TABLES `client_tags` WRITE;
/*!40000 ALTER TABLE `client_tags` DISABLE KEYS */;
INSERT INTO `client_tags` VALUES (18,1,10,'');
INSERT INTO `client_tags` VALUES (19,1,11,'');
INSERT INTO `client_tags` VALUES (20,1,12,'');
INSERT INTO `client_tags` VALUES (24,2,9,'');
INSERT INTO `client_tags` VALUES (25,2,10,'');
INSERT INTO `client_tags` VALUES (26,2,11,'');
INSERT INTO `client_tags` VALUES (27,2,12,'');
INSERT INTO `client_tags` VALUES (39,8,9,'');
INSERT INTO `client_tags` VALUES (40,8,10,'');
INSERT INTO `client_tags` VALUES (41,8,11,'');
INSERT INTO `client_tags` VALUES (42,8,12,'');
INSERT INTO `client_tags` VALUES (46,6,11,'');
INSERT INTO `client_tags` VALUES (47,6,12,'');
INSERT INTO `client_tags` VALUES (73,9,10,'');
INSERT INTO `client_tags` VALUES (74,9,11,'');
INSERT INTO `client_tags` VALUES (75,9,12,'');
/*!40000 ALTER TABLE `client_tags` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `clients`
--

DROP TABLE IF EXISTS `clients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `clients` (
  `client_id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '',
  `hidden` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`client_id`),
  UNIQUE KEY `clients_UN` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `clients`
--

LOCK TABLES `clients` WRITE;
/*!40000 ALTER TABLE `clients` DISABLE KEYS */;
INSERT INTO `clients` VALUES (1,'Demkó Sándor',0);
INSERT INTO `clients` VALUES (2,'Szilágyi József',0);
INSERT INTO `clients` VALUES (6,'het',0);
INSERT INTO `clients` VALUES (8,'nyolc',0);
INSERT INTO `clients` VALUES (9,'kilenc',0);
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
/*!50003 CREATE*/ /*!50017 */ /*!50003 TRIGGER `fill_tags` AFTER INSERT ON `clients` FOR EACH ROW INSERT INTO client_tags (label_id, client_id)
SELECT lb.label_id, NEW.client_id
FROM labels lb
WHERE lb.label_table = 'client_tags'
  AND NOT EXISTS (
      SELECT 1
      FROM client_tags ct
      WHERE ct.client_id = NEW.client_id
        AND ct.label_id = lb.label_id
        OR  lb.hidden < 1
  ) */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 */ /*!50003 TRIGGER `refresh_tags` AFTER UPDATE ON `clients` FOR EACH ROW INSERT INTO client_tags (label_id, client_id)
SELECT lb.label_id, NEW.client_id
FROM labels lb
WHERE lb.label_table = 'client_tags'
  AND NOT EXISTS (
      SELECT 1
      FROM client_tags ct
      WHERE ct.client_id = NEW.client_id
        AND ct.label_id = lb.label_id
        OR  lb.label_id  < 0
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
  `id` int NOT NULL AUTO_INCREMENT,
  `item_id` int DEFAULT NULL COMMENT 'items.item_id',
  `date` date DEFAULT (curdate()),
  `srv_id` int DEFAULT NULL,
  `measure` decimal(8,3) DEFAULT '0.000' COMMENT 'duration or quantity',
  `price` decimal(8,2) DEFAULT '0.00' COMMENT 'egysegar',
  `total` decimal(8,2) DEFAULT '0.00',
  `unit` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT 'mertekegyseg',
  `comment` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '',
  `worker_id` int DEFAULT NULL COMMENT 'who did the job',
  `user_id` int DEFAULT NULL,
  `created` datetime DEFAULT CURRENT_TIMESTAMP,
  `hidden` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `events_FK_2` (`item_id`),
  KEY `events_FK_1` (`srv_id`),
  KEY `events_FK_3` (`user_id`),
  KEY `events_FK` (`worker_id`),
  CONSTRAINT `events_FK` FOREIGN KEY (`worker_id`) REFERENCES `workers` (`worker_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `events_FK_1` FOREIGN KEY (`srv_id`) REFERENCES `services` (`srv_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `events_FK_2` FOREIGN KEY (`item_id`) REFERENCES `items` (`item_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `events_FK_3` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `events`
--

LOCK TABLES `events` WRITE;
/*!40000 ALTER TABLE `events` DISABLE KEYS */;
INSERT INTO `events` VALUES (1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0);
INSERT INTO `events` VALUES (2,1,'2026-11-11',1,NULL,0.00,0.00,NULL,'',NULL,NULL,'2026-11-11 00:48:14',0);
INSERT INTO `events` VALUES (3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,0);
INSERT INTO `events` VALUES (5,1,'2026-11-13',1,NULL,0.00,0.00,NULL,'',NULL,NULL,'2026-11-13 11:17:04',0);
/*!40000 ALTER TABLE `events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `item_tags`
--

DROP TABLE IF EXISTS `item_tags`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `item_tags` (
  `id` int NOT NULL AUTO_INCREMENT,
  `item_id` int DEFAULT NULL COMMENT 'belong to which item',
  `label_id` int DEFAULT NULL,
  `value` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '',
  PRIMARY KEY (`id`),
  UNIQUE KEY `item_tags_UN` (`item_id`,`label_id`),
  KEY `item_details_FK_1` (`label_id`),
  CONSTRAINT `item_details_FK` FOREIGN KEY (`item_id`) REFERENCES `items` (`item_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `item_details_FK_1` FOREIGN KEY (`label_id`) REFERENCES `labels` (`label_id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `item_tags`
--

LOCK TABLES `item_tags` WRITE;
/*!40000 ALTER TABLE `item_tags` DISABLE KEYS */;
INSERT INTO `item_tags` VALUES (2,1,NULL,'');
INSERT INTO `item_tags` VALUES (10,1,NULL,'ketto');
INSERT INTO `item_tags` VALUES (14,10,NULL,'');
/*!40000 ALTER TABLE `item_tags` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `items`
--

DROP TABLE IF EXISTS `items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `items` (
  `item_id` int NOT NULL AUTO_INCREMENT,
  `client_id` int NOT NULL DEFAULT '0',
  `order` int NOT NULL DEFAULT '10' COMMENT 'appereance order',
  `value` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '',
  `hidden` tinyint(1) DEFAULT NULL,
  PRIMARY KEY (`item_id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `items`
--

LOCK TABLES `items` WRITE;
/*!40000 ALTER TABLE `items` DISABLE KEYS */;
INSERT INTO `items` VALUES (1,1,10,'mef403',NULL);
INSERT INTO `items` VALUES (2,7,10,'',NULL);
INSERT INTO `items` VALUES (10,3,10,'',NULL);
/*!40000 ALTER TABLE `items` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `labels`
--

DROP TABLE IF EXISTS `labels`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `labels` (
  `label_id` int NOT NULL AUTO_INCREMENT,
  `tables` varchar(2) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'it',
  `listorder` int DEFAULT '5' COMMENT 'if nullor ,<0 then  hide from queryes',
  `label` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `ltype` varchar(16) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL DEFAULT 'STRING',
  `len` int NOT NULL DEFAULT '99',
  PRIMARY KEY (`label_id`),
  KEY `labels_FK` (`tables`),
  CONSTRAINT `labels_FK` FOREIGN KEY (`tables`) REFERENCES `tables` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='optional template columns';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `labels`
--

LOCK TABLES `labels` WRITE;
/*!40000 ALTER TABLE `labels` DISABLE KEYS */;
INSERT INTO `labels` VALUES (1,'st',4,'Cím','VARCHAR',50);
INSERT INTO `labels` VALUES (2,'st',2,'Telefon','VARCHAR',14);
INSERT INTO `labels` VALUES (3,'st',1,'Fax','VARCHAR',14);
INSERT INTO `labels` VALUES (4,'st',8,'Mobil','VARCHAR',14);
INSERT INTO `labels` VALUES (5,'st',7,'Email-','VARCHAR',30);
INSERT INTO `labels` VALUES (6,'st',12,'WEB','VARCHAR',40);
INSERT INTO `labels` VALUES (8,'st',12,'Adószám','VARCHAR',13);
INSERT INTO `labels` VALUES (9,'ct',2,'Cím','VARCHAR',99);
INSERT INTO `labels` VALUES (10,'ct',4,'Telefon','VARCHAR',99);
INSERT INTO `labels` VALUES (11,'ct',6,'Mobil','VARCHAR',99);
INSERT INTO `labels` VALUES (12,'ct',8,'Csoport','VARCHAR',99);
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
  `srv_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '',
  `measure` decimal(8,3) DEFAULT '1.000' COMMENT 'minutes or pieces',
  `price` decimal(8,2) DEFAULT '1.00' COMMENT 'unit price',
  `unit` varchar(12) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '',
  `hidden` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`srv_id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `services`
--

LOCK TABLES `services` WRITE;
/*!40000 ALTER TABLE `services` DISABLE KEYS */;
INSERT INTO `services` VALUES (1,'olajcsere munkadíj',30.000,3.00,'perc',0);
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
  PRIMARY KEY (`shop_id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='This table hold the company details\nOnlyi one record';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shop`
--

LOCK TABLES `shop` WRITE;
/*!40000 ALTER TABLE `shop` DISABLE KEYS */;
INSERT INTO `shop` VALUES (1,'Barcika Autoszerviz kft');
/*!40000 ALTER TABLE `shop` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `shop_tags`
--

DROP TABLE IF EXISTS `shop_tags`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `shop_tags` (
  `id` int NOT NULL AUTO_INCREMENT,
  `shop_id` int DEFAULT NULL COMMENT 'belongs to which customer',
  `label_id` int DEFAULT NULL,
  `paramname` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `value` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '',
  `hidden` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `shop_tags_UN` (`shop_id`,`label_id`),
  KEY `shop_tags_FK_1` (`label_id`),
  CONSTRAINT `shop_tags_FK` FOREIGN KEY (`shop_id`) REFERENCES `shop` (`shop_id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=79 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='Details for shop table';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `shop_tags`
--

LOCK TABLES `shop_tags` WRITE;
/*!40000 ALTER TABLE `shop_tags` DISABLE KEYS */;
INSERT INTO `shop_tags` VALUES (1,1,1,'','3516',0);
INSERT INTO `shop_tags` VALUES (2,1,NULL,'param_1','param11',0);
INSERT INTO `shop_tags` VALUES (3,1,2,NULL,'365967',0);
INSERT INTO `shop_tags` VALUES (58,1,6,NULL,'www',0);
INSERT INTO `shop_tags` VALUES (59,1,NULL,'param3','3 string  ',0);
INSERT INTO `shop_tags` VALUES (62,1,4,NULL,'0620',0);
INSERT INTO `shop_tags` VALUES (68,1,NULL,'parameter2','param22',0);
INSERT INTO `shop_tags` VALUES (69,1,3,NULL,'hetes',0);
INSERT INTO `shop_tags` VALUES (70,1,NULL,NULL,'www2',0);
INSERT INTO `shop_tags` VALUES (77,1,8,NULL,'',0);
INSERT INTO `shop_tags` VALUES (78,1,5,NULL,'email@',0);
/*!40000 ALTER TABLE `shop_tags` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `tables`
--

DROP TABLE IF EXISTS `tables`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tables` (
  `id` varchar(2) NOT NULL,
  `tablename` varchar(20) DEFAULT NULL,
  `comment` text,
  UNIQUE KEY `id` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='list of tables,no user modifyable';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tables`
--

LOCK TABLES `tables` WRITE;
/*!40000 ALTER TABLE `tables` DISABLE KEYS */;
INSERT INTO `tables` VALUES ('cl','clients',NULL);
INSERT INTO `tables` VALUES ('ct','client_tags',NULL);
INSERT INTO `tables` VALUES ('ev','events',NULL);
INSERT INTO `tables` VALUES ('is','items',NULL);
INSERT INTO `tables` VALUES ('it','item_tags',NULL);
INSERT INTO `tables` VALUES ('lb','labels',NULL);
INSERT INTO `tables` VALUES ('sh','shop',NULL);
INSERT INTO `tables` VALUES ('ss','services',NULL);
INSERT INTO `tables` VALUES ('st','shop_tags',NULL);
INSERT INTO `tables` VALUES ('tb','tables',NULL);
INSERT INTO `tables` VALUES ('us','users',NULL);
INSERT INTO `tables` VALUES ('wk','workers',NULL);
/*!40000 ALTER TABLE `tables` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `user_id` int NOT NULL AUTO_INCREMENT,
  `user_rank` int DEFAULT '0' COMMENT '32:admin 16:boss 8:delete 4:edit 2:create 1:readonly 0:guest -1:disabled',
  `user_name` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci NOT NULL COMMENT 'min 4 char ékezet hibát okozhat',
  `user_email` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT 'x-@y.hu' COMMENT 'email  name 4 char',
  `user_longname` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT ' ' COMMENT 'Long name',
  `user_phone` varchar(15) DEFAULT ' ',
  `pwd_reminder` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT ' ' COMMENT 'for forgetted password',
  `user_pwd` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL COMMENT 'Encrypted',
  `user_expire` int DEFAULT '300' COMMENT 'inactivity time  before kick out in seconds',
  `created` datetime DEFAULT CURRENT_TIMESTAMP,
  `user_comment` varchar(100) DEFAULT ' ',
  PRIMARY KEY (`user_id`),
  UNIQUE KEY `users_name` (`user_name`),
  UNIQUE KEY `users_email` (`user_email`),
  CONSTRAINT `LENGTH_CHECK` CHECK ((length(trim(`user_name`)) > 3))
) ENGINE=InnoDB AUTO_INCREMENT=143 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='This table hold data for user authentication\nMaintained with boss privileges';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,32,'admin','admin',' ',' ',' ',NULL,600,'2026-11-18 14:20:49',' ');
INSERT INTO `users` VALUES (2,16,'Fönök','boss1',' ',' ',' ','dc4293be1dfcf09c727812cea66bd005c73ddfd1fc3bdd0b3530713610a1def5',600,'2026-11-18 14:20:49',' ');
INSERT INTO `users` VALUES (3,8,'Törölhet','torlo',' ',' ',' ',NULL,600,'2026-11-18 14:20:49',' ');
INSERT INTO `users` VALUES (4,4,'módosíthat','editor',' ',' ',' ',NULL,180,'2026-11-18 14:20:49',' ');
INSERT INTO `users` VALUES (5,2,'Rögzítő','rogzito',' ',' ',' ',NULL,180,'2026-11-18 14:20:49',' ');
INSERT INTO `users` VALUES (7,1,'csak nézeget','readonly',' ',' ',' ',NULL,600,'2026-11-18 14:20:49',' ');
INSERT INTO `users` VALUES (8,0,'csak regiszralhat','regiszt',' ',' ',' ',NULL,600,'2026-11-18 14:20:49',' ');
INSERT INTO `users` VALUES (137,0,'uj felhasznalo','uj@email','hosszú név','20/3786634','jelszó emlékeztető',NULL,300,'2026-11-27 23:49:55',' ');
INSERT INTO `users` VALUES (139,0,'másvalaki','ujabb@email','hosszú név','20/3786634','jelszó emlékeztető','ad78d6aab71db99e84a2582b585f9f967ba1aac0a3f87fe7ea8cb0fa2dcb8de3',300,'2026-11-27 23:53:18',' ');
INSERT INTO `users` VALUES (142,0,'megintmás','megujabb@email','hosszú név','20/3786634','jelszó emlékeztető','f20efee2d7b8c9af6c779ba4355609f52c92f8a8d2d604cc7c61b6df3dc908a4',300,'2026-11-28 00:05:24',' ');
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
    SELECT MAX(created) INTO last_created FROM users;
    SET varni = TIMESTAMPDIFF(SECOND, COALESCE(last_created,'1966-10-27'), CURRENT_TIMESTAMP());
     
    IF varni<5
       THEN
        SET uzi = concat(' Wait ',61-varni,' sec before new insert');
        SIGNAL SQLSTATE '45000' 
        SET MESSAGE_TEXT = uzi,
        MYSQL_ERRNO=10001;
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
  `worker_id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT '',
  `job_title` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci DEFAULT NULL,
  `hidden` tinyint(1) DEFAULT '0',
  PRIMARY KEY (`worker_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `workers`
--

LOCK TABLES `workers` WRITE;
/*!40000 ALTER TABLE `workers` DISABLE KEYS */;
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

-- Dump completed on 2026-11-28  0:13:37
