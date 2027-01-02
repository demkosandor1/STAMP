-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Gép: 127.0.0.1:3306
-- Létrehozás ideje: 2026. Dec 31. 09:18
-- Kiszolgáló verziója: 8.4.7
-- PHP verzió: 8.3.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Adatbázis: `stamp`
--

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `clients`
--

DROP TABLE IF EXISTS `clients`;
CREATE TABLE IF NOT EXISTS `clients` (
  `cli_id` int NOT NULL AUTO_INCREMENT,
  `cli_shop_id` int DEFAULT NULL,
  `cli_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT '',
  `cli_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`cli_id`),
  UNIQUE KEY `clients_UN` (`cli_shop_id`,`cli_name`)
) ENGINE=InnoDB AUTO_INCREMENT=53 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `clients`
--

INSERT INTO `clients` (`cli_id`, `cli_shop_id`, `cli_name`, `cli_hidden`) VALUES
(1, 1, 'Demkó Sándor', 0),
(2, 1, 'Szilágyi József', 0),
(6, 1, 'het', 0),
(8, 1, 'nyolc', 0),
(9, 2, 'kilenc', 0),
(20, 2, 'huszas', 0),
(21, 2, 'ujabb', 0),
(23, 2, 'ujabb22', 0),
(25, 2, 'ujabb25', 0),
(27, 2, 'Huszonhét', 0),
(28, 2, '28-', 0),
(34, 2, '30', 0),
(36, 2, 'gazda', 0),
(37, 1, 'hellóbéla', 0),
(39, 1, 'mostmar', 0),
(40, 1, 'uuuuu', 0),
(41, 1, 'ztztzt', 0),
(42, 1, '23', 0),
(52, 1, 'bingo', 0);

--
-- Eseményindítók `clients`
--
DROP TRIGGER IF EXISTS `fill_tags`;
DELIMITER $$
CREATE TRIGGER `fill_tags` AFTER INSERT ON `clients` FOR EACH ROW INSERT INTO client_tag (ctag_shop_id,ctag_client_id,ctag_label_id )
SELECT DISTINCT  New.cli_shop_id,New.cli_id ,ct1.ctag_label_id   
FROM client_tag ct1
WHERE ct1.ctag_shop_id =  New.cli_shop_id 
    AND NOT EXISTS (
      SELECT 1
      FROM client_tag ct2
      WHERE ct2.ctag_shop_id  =  New.cli_shop_id
        AND ct2.ctag_client_id = NEW.cli_id 
        AND ct2.ctag_label_id = ct1.ctag_label_id
      )
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `client_tag`
--

DROP TABLE IF EXISTS `client_tag`;
CREATE TABLE IF NOT EXISTS `client_tag` (
  `ctag_id` int NOT NULL AUTO_INCREMENT,
  `ctag_shop_id` int DEFAULT NULL,
  `ctag_client_id` int DEFAULT NULL COMMENT 'belongs to which customer',
  `ctag_label_id` int DEFAULT NULL,
  `ctag_value` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT '',
  `ctag_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`ctag_id`),
  KEY `client_tag_ctag_shop_id_IDX` (`ctag_shop_id`,`ctag_client_id`,`ctag_label_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=307 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci COMMENT='detailed information for clients';

--
-- A tábla adatainak kiíratása `client_tag`
--

INSERT INTO `client_tag` (`ctag_id`, `ctag_shop_id`, `ctag_client_id`, `ctag_label_id`, `ctag_value`, `ctag_hidden`) VALUES
(18, 1, 1, 10, '365967', 0),
(19, 1, 1, 8, '', 0),
(20, 1, 1, 12, '', 0),
(24, 1, 2, 9, '', 0),
(25, 1, 2, 10, '', 0),
(27, 1, 2, 12, '', 0),
(39, 1, 8, 9, '', 0),
(40, 1, 8, 10, '', 0),
(42, 1, 8, 12, '', 0),
(108, 1, 1, 9, '3516 Miskolc', 0),
(112, 2, 9, 10, '', 0),
(113, 2, 9, 11, '', 0),
(115, 2, 20, 9, '', 0),
(116, 2, 20, 10, '', 0),
(117, 2, 20, 11, '', 0),
(118, 2, 20, 12, '', 0),
(123, 1, 6, 11, '', 0),
(124, 1, 2, 8, '', 0),
(126, 1, 8, 8, '', 0),
(130, 1, 1, 11, '20', 0),
(131, 1, 2, 11, '', 0),
(137, 1, 6, 8, '', 0),
(138, 1, 6, 9, '', 0),
(139, 1, 6, 10, '', 0),
(140, 1, 6, 12, '', 0),
(141, 1, 8, 11, '', 0),
(144, 2, 21, 9, '', 0),
(145, 2, 21, 10, '', 0),
(146, 2, 21, 11, 'aaa', 0),
(147, 2, 21, 12, '', 0),
(151, 2, 9, 9, '', 0),
(152, 2, 9, 12, '', 0),
(158, 2, 23, 9, '', 0),
(159, 2, 23, 10, '', 0),
(160, 2, 23, 11, 'bbn', 0),
(161, 2, 23, 12, '', 0),
(166, 2, 27, 10, '', 0),
(167, 2, 27, 11, '', 0),
(168, 2, 27, 9, '', 0),
(169, 2, 27, 12, '', 0),
(180, 2, 28, 10, '', 0),
(181, 2, 28, 11, '', 0),
(182, 2, 28, 9, '', 0),
(183, 2, 28, 12, '', 0),
(184, 2, 28, 22, '', 0),
(187, 2, 27, 22, '', 0),
(188, 2, 23, 22, '', 0),
(189, 2, 21, 22, '', 0),
(190, 2, 20, 22, '', 0),
(191, 2, 9, 22, '', 0),
(194, 2, 34, 10, '', 0),
(195, 2, 34, 11, '', 0),
(196, 2, 34, 9, '', 0),
(197, 2, 34, 12, '', 0),
(198, 2, 34, 22, '', 0),
(202, 3, 1, 1, '', 0),
(203, 2, 36, 9, '', 0),
(204, 2, 36, 10, '', 0),
(205, 2, 36, 11, '', 0),
(206, 2, 36, 12, '', 0),
(207, 2, 36, 22, '', 0),
(210, 1, 27, 9, '27. utca', 0),
(211, 1, 27, 10, '0627', 0),
(212, 1, 27, 11, '', 0),
(213, 1, 27, 12, '', 0),
(214, 1, 27, 21, '', 0),
(215, 1, 27, 22, '', 0),
(216, 1, 27, 23, '', 0),
(217, 1, 37, 8, '', 0),
(218, 1, 37, 9, '', 0),
(219, 1, 37, 10, '', 0),
(220, 1, 37, 11, '', 0),
(221, 1, 37, 12, '', 0),
(222, 1, 37, 21, '', 0),
(223, 1, 37, 22, '', 0),
(224, 1, 37, 23, '', 0),
(232, 1, 39, 8, '', 0),
(233, 1, 39, 9, '', 0),
(234, 1, 39, 10, '', 0),
(235, 1, 39, 11, '', 0),
(236, 1, 39, 12, '', 0),
(237, 1, 39, 21, '', 0),
(238, 1, 39, 22, '', 0),
(239, 1, 39, 23, '', 0),
(247, 1, 40, 8, '', 0),
(248, 1, 40, 9, '', 0),
(249, 1, 40, 10, '', 0),
(250, 1, 40, 11, '', 0),
(251, 1, 40, 12, '', 0),
(252, 1, 40, 21, '', 0),
(253, 1, 40, 22, '', 0),
(254, 1, 40, 23, '', 0),
(262, 1, 41, 8, '', 0),
(263, 1, 41, 9, 'mályi', 0),
(264, 1, 41, 10, '333444', 0),
(265, 1, 41, 11, '555666', 0),
(266, 1, 41, 12, '', 0),
(267, 1, 41, 21, 'sss', 0),
(268, 1, 41, 22, 'aasss', 0),
(269, 1, 41, 23, '', 0),
(277, 1, 42, 8, '', 0),
(278, 1, 42, 9, '', 0),
(279, 1, 42, 10, '', 0),
(280, 1, 42, 11, '', 0),
(281, 1, 42, 12, '', 0),
(282, 1, 42, 21, '', 0),
(283, 1, 42, 22, '', 0),
(284, 1, 42, 23, '', 0),
(292, 1, 52, 8, '', 0),
(293, 1, 52, 9, 'bingo', 0),
(294, 1, 52, 10, '9999', 0),
(295, 1, 52, 11, '', 0),
(296, 1, 52, 12, '', 0),
(297, 1, 52, 21, '23456', 0),
(298, 1, 52, 22, '', 0),
(299, 1, 52, 23, 'web@', 0);

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `events`
--

DROP TABLE IF EXISTS `events`;
CREATE TABLE IF NOT EXISTS `events` (
  `evn_id` int NOT NULL AUTO_INCREMENT,
  `evn_shop_id` int DEFAULT '1',
  `evn_cli_id` int DEFAULT '1',
  `evn_item_id` int DEFAULT '1' COMMENT 'items.item_id',
  `evn_srv_id` int DEFAULT NULL,
  `evn_date` date DEFAULT NULL COMMENT 'set default by trigger',
  `evn_wrk_id` int DEFAULT '1' COMMENT 'who did the job',
  `evn_measure` decimal(8,3) DEFAULT '0.000' COMMENT 'duration or quantity',
  `evn_price` decimal(8,2) DEFAULT '0.00' COMMENT 'egysegar',
  `evn_total` decimal(8,2) DEFAULT '0.00',
  `evn_unit` varchar(10) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT NULL COMMENT 'mertekegyseg',
  `evn_comment` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT '',
  `evn_usr_id` int DEFAULT '1',
  `evn_created` datetime NOT NULL,
  `evn_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`evn_id`),
  KEY `events_FK_2` (`evn_item_id`),
  KEY `events_FK_1` (`evn_srv_id`),
  KEY `events_FK_3` (`evn_usr_id`),
  KEY `events_FK` (`evn_wrk_id`),
  KEY `events_evn_date_IDX` (`evn_date`,`evn_shop_id`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `events`
--

INSERT INTO `events` (`evn_id`, `evn_shop_id`, `evn_cli_id`, `evn_item_id`, `evn_srv_id`, `evn_date`, `evn_wrk_id`, `evn_measure`, `evn_price`, `evn_total`, `evn_unit`, `evn_comment`, `evn_usr_id`, `evn_created`, `evn_hidden`) VALUES
(15, 1, 1, 1, 1, '2026-12-08', 1, NULL, NULL, NULL, NULL, NULL, 1, '2026-12-08 17:30:17', 1),
(16, 1, 1, 1, 2, '2021-01-01', 1, 0.000, 0.00, 0.00, NULL, '', 1, '2026-12-08 17:31:07', 1),
(17, 1, 1, 1, 3, '2026-12-08', 1, NULL, NULL, NULL, NULL, NULL, 1, '2026-12-08 17:34:31', 0),
(18, 1, 2, 2, 1, '2020-01-01', 1, 0.000, 0.00, 0.00, NULL, '', 1, '2026-12-08 17:35:08', 0),
(19, 1, 2, 2, 4, '2026-12-15', 1, 0.000, 0.00, 0.00, NULL, '', 1, '2026-12-15 15:27:54', 0),
(20, 1, 0, 1, 3, '2026-12-31', 1, 8.000, 1.00, 8.00, 'db', 'Be volt ragadva', 1, '2026-12-31 10:09:17', 0);

--
-- Eseményindítók `events`
--
DROP TRIGGER IF EXISTS `filldate`;
DELIMITER $$
CREATE TRIGGER `filldate` BEFORE INSERT ON `events` FOR EACH ROW BEGIN 
    SEt NEW.evn_created =CURRENT_TIMESTAMP();  
	IF NEW.evn_date is null THEN 
	SET NEW.evn_date = CAST(CURRENT_TIMESTAMP()  as date);
END IF;
END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `item`
--

DROP TABLE IF EXISTS `item`;
CREATE TABLE IF NOT EXISTS `item` (
  `item_id` int NOT NULL AUTO_INCREMENT,
  `item_shop_id` int DEFAULT NULL,
  `item_client_id` int NOT NULL DEFAULT '0',
  `item_name` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT '',
  `item_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`item_id`),
  UNIQUE KEY `item_un` (`item_name`,`item_shop_id`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `item`
--

INSERT INTO `item` (`item_id`, `item_shop_id`, `item_client_id`, `item_name`, `item_hidden`) VALUES
(1, 1, 0, 'MEF-403', 0),
(2, 1, 2, 'abc-112', 0),
(10, 1, 3, 'bnu-427', 0),
(12, 1, 1, 'zzz5556', 0),
(13, 1, 2, 'agh-115', 0),
(14, 1, 3, 'zszszs', 0),
(15, 1, 0, '55666', 0),
(16, 1, 2, 'ffffff', 0),
(17, 1, 3, 'uzuzuz', 0);

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `item_tag`
--

DROP TABLE IF EXISTS `item_tag`;
CREATE TABLE IF NOT EXISTS `item_tag` (
  `itag_id` int NOT NULL AUTO_INCREMENT,
  `itag_shop_id` int DEFAULT NULL,
  `itag_item_id` int DEFAULT NULL COMMENT 'belong to which item',
  `itag_label_id` int DEFAULT NULL,
  `itag_value` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT '',
  `itag_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`itag_id`),
  UNIQUE KEY `item_tags_UN` (`itag_item_id`,`itag_label_id`),
  KEY `item_details_FK_1` (`itag_label_id`)
) ENGINE=InnoDB AUTO_INCREMENT=88 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `item_tag`
--

INSERT INTO `item_tag` (`itag_id`, `itag_shop_id`, `itag_item_id`, `itag_label_id`, `itag_value`, `itag_hidden`) VALUES
(2, 1, 1, 24, 'ketto', 0),
(10, 1, 1, 27, 'tiz', 0),
(14, 1, 1, 28, 'tizennegy', 0),
(15, 1, 2, 8, 'nyolc', 0),
(16, 1, 2, 24, '24', 0),
(17, 1, 2, 25, '25', 0),
(18, 1, 2, 27, '27', 0),
(19, 1, 2, 28, '28', 0),
(22, 1, 12, 8, '', 0),
(23, 1, 12, 24, '', 0),
(24, 1, 12, 25, '', 0),
(25, 1, 12, 27, '', 0),
(26, 1, 12, 28, '', 0),
(29, 1, 13, 8, 'Skoda', 0),
(30, 1, 13, 24, '', 0),
(31, 1, 13, 25, 'Felicia', 0),
(32, 1, 13, 27, '', 0),
(33, 1, 13, 28, '', 0),
(36, 1, 14, 8, '', 0),
(37, 1, 14, 24, '', 0),
(38, 1, 14, 25, '', 0),
(39, 1, 14, 27, '', 0),
(40, 1, 14, 28, '', 0),
(43, 1, 15, 8, '', 0),
(44, 1, 15, 24, '', 0),
(45, 1, 15, 25, '', 0),
(46, 1, 15, 27, '', 0),
(47, 1, 15, 28, '', 0),
(50, 1, 16, 8, '', 0),
(51, 1, 16, 24, '', 0),
(52, 1, 16, 25, '', 0),
(53, 1, 16, 27, '', 0),
(54, 1, 16, 28, '', 0),
(57, 1, 17, 8, '', 0),
(58, 1, 17, 24, '', 0),
(59, 1, 17, 25, '', 0),
(60, 1, 17, 27, '', 0),
(61, 1, 17, 28, '', 0),
(64, 1, 1, 8, 'Chevrolet', 0),
(65, 1, 1, 25, 'Orlando', 0),
(67, 1, NULL, 8, '', 0),
(68, 1, NULL, 24, '', 0),
(69, 1, NULL, 25, '', 0),
(70, 1, NULL, 27, '', 0),
(71, 1, NULL, 28, '', 0),
(74, 1, NULL, 8, '', 0),
(75, 1, NULL, 24, '', 0),
(76, 1, NULL, 25, '', 0),
(77, 1, NULL, 27, '', 0),
(78, 1, NULL, 28, '', 0),
(81, 1, NULL, 8, '', 0),
(82, 1, NULL, 24, '', 0),
(83, 1, NULL, 25, '', 0),
(84, 1, NULL, 27, '', 0),
(85, 1, NULL, 28, '', 0);

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `labels`
--

DROP TABLE IF EXISTS `labels`;
CREATE TABLE IF NOT EXISTS `labels` (
  `lbl_id` int NOT NULL AUTO_INCREMENT,
  `lbl_shop_id` int DEFAULT NULL COMMENT 'Every shop may have different tags',
  `lbl_table` varchar(4) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT 'itag',
  `lbl_listorder` int DEFAULT '5' COMMENT 'if nullor ,<0 then  hide from queryes',
  `lbl_label` varchar(30) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT NULL,
  `lbl_value_type` varchar(1) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci NOT NULL DEFAULT 'C' COMMENT 'datatype  C(String) N(umeric) D(ate)',
  `lbl_value_len` decimal(28,2) NOT NULL DEFAULT '28.00' COMMENT 'N(max len for str or precision for num, min len for str or digit for num )',
  `lbl_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`lbl_id`),
  KEY `labels_FK` (`lbl_table`),
  KEY `labels_shop_id_IDX` (`lbl_shop_id`,`lbl_table`) USING BTREE
) ENGINE=InnoDB AUTO_INCREMENT=30 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci COMMENT='optional template columns';

--
-- A tábla adatainak kiíratása `labels`
--

INSERT INTO `labels` (`lbl_id`, `lbl_shop_id`, `lbl_table`, `lbl_listorder`, `lbl_label`, `lbl_value_type`, `lbl_value_len`, `lbl_hidden`) VALUES
(1, 1, 'stag', 4, 'Cím', 'C', 50.00, 0),
(2, 1, 'stag', 2, 'Telefon', 'C', 14.00, 0),
(3, 1, 'stag', 1, 'Fax', 'C', 14.00, 0),
(4, 1, 'stag', 8, 'Mobil', 'C', 14.00, 0),
(5, 1, 'stag', 7, 'Email-', 'C', 30.00, 0),
(6, 1, 'stag', 12, 'WEB', 'C', 40.00, 0),
(8, 1, 'itag', 0, 'Gyártmány', 'C', 13.00, 0),
(9, 1, 'ctag', 2, 'Cím', 'C', 99.00, 0),
(10, 1, 'ctag', 4, 'Telefon', 'C', 99.00, 0),
(11, 1, 'ctag', 6, 'Mobil', 'C', 99.00, 0),
(12, 1, 'ctag', 8, 'Csoport', 'C', 99.10, 0),
(21, 1, 'ctag', 8, 'Fax', 'C', 99.10, 0),
(22, 1, 'ctag', 8, 'Fax2', 'C', 99.10, 0),
(23, 1, 'ctag', 5, 'Weboldal', 'C', 28.00, 0),
(24, 1, 'itag', 5, 'Alvazszam', 'C', 28.00, 0),
(25, 1, 'itag', 1, 'Tipus', 'C', 14.00, 0),
(26, 1, 'ctag', 8, 'Adószám', 'C', 14.00, 0),
(27, 1, 'itag', 7, 'Szín', 'C', 30.00, 0),
(28, 1, 'itag', 12, 'Váltó', 'C', 40.00, 0);

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `services`
--

DROP TABLE IF EXISTS `services`;
CREATE TABLE IF NOT EXISTS `services` (
  `srv_id` int NOT NULL AUTO_INCREMENT,
  `srv_shop_id` int DEFAULT '1',
  `srv_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT '',
  `srv_measure` decimal(8,3) DEFAULT '1.000' COMMENT 'minutes or pieces',
  `srv_price` decimal(8,2) DEFAULT '1.00' COMMENT 'unit price',
  `srv_unit` varchar(12) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT '',
  `srv_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`srv_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `services`
--

INSERT INTO `services` (`srv_id`, `srv_shop_id`, `srv_name`, `srv_measure`, `srv_price`, `srv_unit`, `srv_hidden`) VALUES
(1, 1, 'olajcsere munkadíj', 30.000, 3.00, 'perc', 0),
(2, 1, 'Motorolaj', 5.000, 5000.00, 'perc', 0),
(3, 1, 'Fékbetét', 8.000, 1.00, '', 0),
(4, 1, 'Fékbetét csere', 1.000, 1.00, '', 0),
(5, 1, 'Klímatisztítás', 1.000, 4500.00, 'db', 0);

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `shop`
--

DROP TABLE IF EXISTS `shop`;
CREATE TABLE IF NOT EXISTS `shop` (
  `shop_id` int NOT NULL AUTO_INCREMENT,
  `shop_name` varchar(40) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci NOT NULL DEFAULT '',
  `shop_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`shop_id`)
) ENGINE=InnoDB AUTO_INCREMENT=15 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci COMMENT='This table hold the company details\nOnly admin can add or modify';

--
-- A tábla adatainak kiíratása `shop`
--

INSERT INTO `shop` (`shop_id`, `shop_name`, `shop_hidden`) VALUES
(1, 'Barcika Autoszerviz kft', 0),
(2, 'Háztarási gép szerviz', 0),
(3, '', 0),
(4, 'Negyes shop', 0),
(13, '13as', 0),
(14, '14es', 0);

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `shop_tags`
--

DROP TABLE IF EXISTS `shop_tags`;
CREATE TABLE IF NOT EXISTS `shop_tags` (
  `stag_id` int NOT NULL AUTO_INCREMENT,
  `stag_shop_id` int DEFAULT NULL COMMENT 'belongs to which customer',
  `stag_label_id` int DEFAULT NULL,
  `stag_paramname` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT NULL,
  `stag_value` varchar(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT '',
  `stag_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`stag_id`),
  UNIQUE KEY `shop_tags_UN` (`stag_shop_id`,`stag_label_id`),
  KEY `shop_tags_FK_1` (`stag_label_id`)
) ENGINE=InnoDB AUTO_INCREMENT=82 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci COMMENT='Details for shop table';

--
-- A tábla adatainak kiíratása `shop_tags`
--

INSERT INTO `shop_tags` (`stag_id`, `stag_shop_id`, `stag_label_id`, `stag_paramname`, `stag_value`, `stag_hidden`) VALUES
(1, 1, 1, '', '3516', 0),
(2, 1, NULL, 'param_1', 'param11', 0),
(3, 1, 2, NULL, '365967', 0),
(58, 1, 6, NULL, 'www', 0),
(59, 1, NULL, 'param3', '3 string  ', 0),
(62, 1, 4, NULL, '0620', 0),
(68, 1, NULL, 'parameter2', 'param22', 0),
(69, 1, 3, NULL, 'hetes', 0),
(70, 1, NULL, NULL, 'www2', 0),
(77, 1, 8, NULL, '', 0),
(78, 1, 5, NULL, 'email@', 0),
(79, 2, 1, NULL, '3530', 0),
(81, 3, 1, NULL, '', 0);

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `tables`
--

DROP TABLE IF EXISTS `tables`;
CREATE TABLE IF NOT EXISTS `tables` (
  `tbl_id` varchar(4) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci NOT NULL,
  `tbl_name` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT NULL,
  `tbl_comment` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT NULL,
  UNIQUE KEY `id` (`tbl_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci COMMENT='list of tables,no user modifyable, not even admin';

--
-- A tábla adatainak kiíratása `tables`
--

INSERT INTO `tables` (`tbl_id`, `tbl_name`, `tbl_comment`) VALUES
('clts', 'clients', NULL),
('ctag', 'client_tag', NULL),
('evs', 'events', NULL),
('itag', 'item_tag', NULL),
('item', 'item', NULL),
('lbl', 'labels', NULL),
('shop', 'shop', NULL),
('srv', 'services', NULL),
('stag', 'shop_tags', NULL),
('tbl', 'tables', NULL),
('usr', 'users', NULL),
('wkr', 'workers', NULL);

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `users`
--

DROP TABLE IF EXISTS `users`;
CREATE TABLE IF NOT EXISTS `users` (
  `usr_id` int NOT NULL AUTO_INCREMENT,
  `usr_shop_id` int NOT NULL DEFAULT '1',
  `usr_rank` int NOT NULL DEFAULT '0' COMMENT '32:admin 16:boss 8:delete 4:edit 2:create 1:readonly 0:guest -1:disabled',
  `usr_name` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci NOT NULL COMMENT 'min 4 char ékezet hibát okozhat',
  `usr_email` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT NULL COMMENT 'email  name 4 char',
  `usr_longname` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT NULL COMMENT 'Long name',
  `usr_phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT NULL,
  `usr_pwd_reminder` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT NULL COMMENT 'for forgetted password',
  `usr_pwd` varchar(64) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT NULL COMMENT 'Encrypted',
  `usr_expire` int DEFAULT '300' COMMENT 'inactivity time  before kick out in seconds',
  `usr_created` datetime DEFAULT CURRENT_TIMESTAMP,
  `usr_comment` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT NULL,
  `usr_hidden` tinyint DEFAULT '0',
  PRIMARY KEY (`usr_id`),
  UNIQUE KEY `users_UN` (`usr_name`),
  UNIQUE KEY `users_UN2` (`usr_email`)
) ENGINE=InnoDB AUTO_INCREMENT=200 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `users`
--

INSERT INTO `users` (`usr_id`, `usr_shop_id`, `usr_rank`, `usr_name`, `usr_email`, `usr_longname`, `usr_phone`, `usr_pwd_reminder`, `usr_pwd`, `usr_expire`, `usr_created`, `usr_comment`, `usr_hidden`) VALUES
(1, 1, 32, 'admin', 'admin', ' ', ' ', ' ', 'BF064F26FFF62E7BCA717B814E135CAC19A8EEA0317B8CE17D2A4601DD466CA1', 600, '2026-11-18 14:20:49', ' ', 0),
(2, 1, 16, 'Fönök', 'boss1', ' ', ' ', ' ', '9E58CF1CD04C5CF4F7C3E5D659EDE4E294809E61984DD39FC58BA97CFF7EA17A', 600, '2026-11-18 14:20:49', ' ', 0),
(3, 1, 8, 'Törölhet', 'torlo', ' ', ' ', ' ', 'D5C1AFF618013D9A7001CD5FACFC66ADCB6C3EFDD30EF28B245B11965B9194DF', 600, '2026-11-18 14:20:49', ' ', 0),
(4, 1, 4, 'módosíthat', 'editor', ' ', ' ', ' ', 'AFDB6E1326FFD5811753C789B4AA0810CF71802426F5876B7F16D337F1F3F571', 180, '2026-11-18 14:20:49', ' ', 0),
(5, 1, 2, 'Rögzítő', 'rogzito', ' ', ' ', ' ', '586C657525300D3BB6725FA71CD13BEFDC40A0FE55E10F937AA415B2B56E8C81', 180, '2026-11-18 14:20:49', ' ', 0),
(7, 1, 1, 'csak nézeget', 'readonly', ' ', ' ', ' ', 'C22B04513D251059168D624BA85E7D66519542391685349D273CF51250FFE045', 600, '2026-11-18 14:20:49', ' ', 0),
(8, 1, 0, 'csak regiszralhat', 'regiszt', ' ', ' ', ' ', '51382B58AB9F450164A7BB7C2C2D3A2673C835BF9B67C8AD00D1769288B9C4F0', 600, '2026-11-18 14:20:49', ' ', 0),
(9, 1, 0, 'uj felhasznalo', 'uj@email', 'hosszú név', '20/3786634', 'jelszó emlékeztető', '45A1EC1616080DE0D6E1CC5368D072D92D0E69A2C2E7EDFB05B7849199878DC4', 300, '2026-11-27 23:49:55', ' ', 0),
(10, 1, 0, 'másvalaki', 'ujabb@email', 'hosszú név', '20/3786634', 'jelszó emlékeztető', '3038FCE6A634BBA5BEF46742D26C90BC7538BC96678517B15E4006831C5200D3', 300, '2026-11-27 23:53:18', ' ', 0),
(11, 1, 0, 'mégvalaki', 'megujabb@email', 'hosszú név', '20/3786634', 'jelszó emlékeztető', 'A5844680DF35A94EDB77E1E15CD4F81AF9CD3032C6DF31189977F3391E709FD9', 300, '2026-11-28 00:05:24', ' ', 0),
(12, 1, 4, 'valaki', 'x-@y.hu', ' ', ' ', ' ', '8A787D9E1326D3709EB348829158DF5194F40AF08990B43F1B9898D3F24F148A', 300, '2026-12-04 15:58:15', ' ', 0),
(13, 1, -1, 'letiltva', 'evilhacker@darkweb.org', ' ', ' ', ' ', '9D6617D0FF4759F83F4A1A7EB6C48BDC370F74D2283A74CA17DA06907CEA492F', 300, '2026-12-04 16:00:14', ' ', 0),
(171, 1, 8, 'kiskacsa', 'kecskebeka@j.com', 'Paprikás Krumpli', '+36301234567', NULL, 'BA44E0B5D9A66A5D02F58F4B8F30746009EC83DF4ED0861483C9ACEAED050ACC', 300, '2026-12-17 14:03:30', NULL, 0),
(174, 0, 32, 'kiskutya', 'kecskebeka1@j.com', 'Teszt Elek', '+36301234567', NULL, '1C787EC21D0D47A2A60BE41C946EA7DA9CE53D9A79BA3E65CD304B668CF071F7', 300, '2026-12-18 13:42:15', 'PUT teszt', 0),
(185, 1, 2, 'aaaa', 'aaa@aaaa.hu', 'aaaa', '', NULL, 'DD46451D0968B7323843C2ECA98395039B0DFAC52C705C7367E826A42F6713DB', 300, '2026-12-30 18:50:39', NULL, 0),
(196, 1, 1, 'bbbb', 'bbbb@aaaa.hu', 'bbbb', '', NULL, 'A174552F27F397AA1BB7D98865D459A056D91E79354C6F50D083C3F51E267AB0', 300, '2026-12-30 19:44:30', NULL, 0),
(198, 1, 8, 'CCCC', 'ccccb@aaaa.hu', 'cccc', '', NULL, '2DC840F58F5C5B99D1B90D6E8FAA22F7219228DF4ADA375253864F41FFB5FF21', 300, '2026-12-30 19:47:11', NULL, 0),
(199, 1, 0, 'ddddd', 'dd@ddd.hu', 'ddddddddd', '', NULL, '0DE4466A3A6DE2E8476B6867B53EBA325E6F5C30BED5DE35AEE69239DDF0F329', 300, '2026-12-31 02:23:12', NULL, 0);

--
-- Eseményindítók `users`
--
DROP TRIGGER IF EXISTS `checktime`;
DELIMITER $$
CREATE TRIGGER `checktime` BEFORE INSERT ON `users` FOR EACH ROW BEGIN 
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
 END
$$
DELIMITER ;

-- --------------------------------------------------------

--
-- Tábla szerkezet ehhez a táblához `workers`
--

DROP TABLE IF EXISTS `workers`;
CREATE TABLE IF NOT EXISTS `workers` (
  `wrk_id` int NOT NULL AUTO_INCREMENT,
  `wrk_shop_id` int DEFAULT NULL,
  `wrk_name` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT '',
  `wrk_job_title` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT NULL,
  `wrk_hidden` tinyint DEFAULT '0',
  `wrk_comment` varchar(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_hungarian_ci DEFAULT NULL,
  PRIMARY KEY (`wrk_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `workers`
--

INSERT INTO `workers` (`wrk_id`, `wrk_shop_id`, `wrk_name`, `wrk_job_title`, `wrk_hidden`, `wrk_comment`) VALUES
(1, 1, 'Kiss Géza', 'motorszerelő', 0, 'Ez a comment'),
(2, 1, 'Nagy Gábor', 'gumiszerelő', 0, NULL),
(3, 1, 'Kovács Jánor', 'autószerelő', 0, 'Jó munásember');

--
-- Megkötések a kiírt táblákhoz
--

--
-- Megkötések a táblához `clients`
--
ALTER TABLE `clients`
  ADD CONSTRAINT `clients_FK` FOREIGN KEY (`cli_shop_id`) REFERENCES `shop` (`shop_id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Megkötések a táblához `events`
--
ALTER TABLE `events`
  ADD CONSTRAINT `events_FK` FOREIGN KEY (`evn_wrk_id`) REFERENCES `workers` (`wrk_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `events_FK_1` FOREIGN KEY (`evn_srv_id`) REFERENCES `services` (`srv_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `events_FK_2` FOREIGN KEY (`evn_item_id`) REFERENCES `item` (`item_id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `events_FK_3` FOREIGN KEY (`evn_usr_id`) REFERENCES `users` (`usr_id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Megkötések a táblához `item_tag`
--
ALTER TABLE `item_tag`
  ADD CONSTRAINT `item_details_FK` FOREIGN KEY (`itag_item_id`) REFERENCES `item` (`item_id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `item_details_FK_1` FOREIGN KEY (`itag_label_id`) REFERENCES `labels` (`lbl_id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Megkötések a táblához `shop_tags`
--
ALTER TABLE `shop_tags`
  ADD CONSTRAINT `shop_tags_FK` FOREIGN KEY (`stag_shop_id`) REFERENCES `shop` (`shop_id`) ON DELETE RESTRICT ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
