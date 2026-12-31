-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Gép: 127.0.0.1:3306
-- Létrehozás ideje: 2026. Dec 31. 10:38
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
) ENGINE=InnoDB AUTO_INCREMENT=176 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_hungarian_ci;

--
-- A tábla adatainak kiíratása `users`
--

INSERT INTO `users` (`usr_id`, `usr_shop_id`, `usr_rank`, `usr_name`, `usr_email`, `usr_longname`, `usr_phone`, `usr_pwd_reminder`, `usr_pwd`, `usr_expire`, `usr_created`, `usr_comment`, `usr_hidden`) VALUES
(1, 1, 32, 'admin', 'admin', ' ', ' ', ' ', '8b2bff5c0b5288abbdf35fa58db16a5b6513f2912a230cbe855e547d4f9d5c3b', 600, '2026-11-18 14:20:49', ' ', 0),
(2, 1, 16, 'Fönök', 'boss1', ' ', ' ', ' ', '639e6f8c5ce0397c523494460ce013fc7497c09392e87a4ef08145e0c59072f4', 600, '2026-11-18 14:20:49', ' ', 0),
(3, 1, 8, 'Törölhet', 'torlo', ' ', ' ', ' ', NULL, 600, '2026-11-18 14:20:49', ' ', 0),
(4, 1, 4, 'módosíthat', 'editor', ' ', ' ', ' ', NULL, 180, '2026-11-18 14:20:49', ' ', 0),
(5, 1, 2, 'Rögzítő', 'rogzito', ' ', ' ', ' ', NULL, 180, '2026-11-18 14:20:49', ' ', 0),
(7, 1, 1, 'csak nézeget', 'readonly', ' ', ' ', ' ', NULL, 600, '2026-11-18 14:20:49', ' ', 0),
(8, 1, 0, 'csak regiszralhat', 'regiszt', ' ', ' ', ' ', NULL, 600, '2026-11-18 14:20:49', ' ', 0),
(9, 1, 0, 'uj felhasznalo', 'uj@email', 'hosszú név', '20/3786634', 'jelszó emlékeztető', NULL, 300, '2026-11-27 23:49:55', ' ', 0),
(10, 1, 0, 'másvalaki', 'ujabb@email', 'hosszú név', '20/3786634', 'jelszó emlékeztető', 'ad78d6aab71db99e84a2582b585f9f967ba1aac0a3f87fe7ea8cb0fa2dcb8de3', 300, '2026-11-27 23:53:18', ' ', 0),
(11, 1, 0, 'mégvalaki', 'megujabb@email', 'hosszú név', '20/3786634', 'jelszó emlékeztető', 'f20efee2d7b8c9af6c779ba4355609f52c92f8a8d2d604cc7c61b6df3dc908a4', 300, '2026-11-28 00:05:24', ' ', 0),
(12, 1, 0, 'valaki', 'x-@y.hu', ' ', ' ', ' ', NULL, 300, '2026-12-04 15:58:15', ' ', 0),
(13, 1, -1, 'letiltva', 'evilhacker@darkweb.org', ' ', ' ', ' ', NULL, 300, '2026-12-04 16:00:14', ' ', 0),
(155, 1, 0, 'ggg', NULL, NULL, NULL, NULL, NULL, 300, '2026-12-15 16:12:50', NULL, 0),
(156, 1, 0, 'h', NULL, NULL, NULL, NULL, NULL, 300, '2026-12-15 16:13:00', NULL, 0),
(161, 1, 0, 'rrrr', NULL, NULL, NULL, NULL, NULL, 300, '2026-12-15 16:22:43', NULL, 0),
(162, 1, 0, '6666', NULL, NULL, NULL, NULL, NULL, 300, '2026-12-15 16:22:53', NULL, 0),
(163, 1, 0, '777', NULL, NULL, NULL, NULL, NULL, 300, '2026-12-15 16:23:04', NULL, 0),
(164, 1, 0, 'ttt', NULL, NULL, NULL, NULL, NULL, 300, '2026-12-15 16:24:14', NULL, 0),
(165, 1, 1, 'zzzzzzz', NULL, NULL, NULL, NULL, NULL, 300, '2026-12-15 16:27:29', NULL, 0),
(167, 1, 0, 'rrrruu', NULL, NULL, NULL, NULL, NULL, 300, '2026-12-15 16:27:57', NULL, 0),
(168, 1, 1, 'ddddd', NULL, NULL, NULL, NULL, NULL, 300, '2026-12-15 16:28:20', NULL, 0),
(169, 1, 4, '3', NULL, NULL, NULL, NULL, NULL, 300, '2026-12-15 16:28:39', NULL, 0),
(170, 1, 0, '4', NULL, NULL, NULL, NULL, NULL, 300, '2026-12-15 16:28:51', NULL, 0),
(171, 1, 0, 'kiskacsa', 'kecskebeka@j.com', 'Paprikás Krumpli', '+36301234567', NULL, NULL, 300, '2026-12-17 14:03:30', NULL, 0),
(174, 0, 32, 'kiskutya', 'kecskebeka1@j.com', 'Teszt Elek', '+36301234567', NULL, 'ef797c8118f02dfb649607dd5d3f8c7623048c9c063d532cc95c5ed7a898a64f', 300, '2026-12-18 13:42:15', 'PUT teszt', 0),
(175, 1, 32, 'tesztadmin', 'tesztadmin@example.test', 'Teszt Adminisztrátor', NULL, NULL, '3F4F4F48B603DAB71B46BD1494BDB354F48BFA7900C1F6B128AAD84302BE117A', 300, '2026-12-31 11:34:59', NULL, 0);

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
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
