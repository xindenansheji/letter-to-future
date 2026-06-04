-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: deng
-- ------------------------------------------------------
-- Server version	8.0.46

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
-- Table structure for table `admins`
--

DROP TABLE IF EXISTS `admins`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admins` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '绠＄悊鍛業D',
  `username` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '鐧诲綍鐢ㄦ埛鍚?,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '鍔犲瘑鍚庣殑瀵嗙爜',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '鍒涘缓鏃堕棿',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='绠＄悊鍛樿〃';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admins`
--

LOCK TABLES `admins` WRITE;
/*!40000 ALTER TABLE `admins` DISABLE KEYS */;
INSERT INTO `admins` VALUES (1,'admin','$2a$10$AaesCzrYeeZU4hhWDNy0j.h1wWW55TuWB/VhyiAjSfCMLQy86reQm','2026-05-24 18:25:47');
/*!40000 ALTER TABLE `admins` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `letters`
--

DROP TABLE IF EXISTS `letters`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `letters` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '淇′欢鍞竴ID',
  `recipient_email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '鏀朵欢浜洪偖绠?,
  `sender_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '瀵勪俊浜烘樀绉帮紙閫夊～锛?,
  `content` text COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '淇′欢姝ｆ枃',
  `send_at` datetime NOT NULL COMMENT '璁″垝鏈潵鍙戦€佹椂闂?,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '淇′欢鍒涘缓鏃堕棿',
  `is_sent` tinyint(1) NOT NULL DEFAULT '0' COMMENT '鏄惁宸插彂閫?0-鏈彂閫?1-宸插彂閫?,
  `sent_at` datetime DEFAULT NULL COMMENT '瀹為檯鍙戦€佹椂闂?,
  `token` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '鍞竴璁块棶浠ょ墝',
  `is_deleted` tinyint(1) NOT NULL DEFAULT '0' COMMENT '绠＄悊鍛樿蒋鍒犻櫎鏍囪 0-姝ｅ父 1-宸插垹闄?,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_token` (`token`),
  KEY `idx_send_pending` (`is_deleted`,`is_sent`,`send_at`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='鏈潵淇′欢琛?;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `letters`
--

LOCK TABLES `letters` WRITE;
/*!40000 ALTER TABLE `letters` DISABLE KEYS */;
INSERT INTO `letters` VALUES (1,'test@example.com','娴嬭瘯鐢ㄦ埛','浣犲ソ锛屾湭鏉ョ殑鑷繁锛佽繖鏄竴灏佹祴璇曚俊浠躲€?,'2027-01-01 00:00:00','2026-05-24 18:30:32',0,NULL,'e36fdaa5e747f159dac140bfdb6b7a7bf32dfd5a4c7b240158b9d4ad05dff321',1),(2,'test@example.com','闆跺熀纭€鐢ㄦ埛','Hello锛屾湭鏉ョ殑鎴戯紒杩欐槸绗竴灏佹祴璇曚俊浠躲€?,'2027-12-31 23:59:59','2026-05-24 20:39:44',0,NULL,'b1e6f1481db32e9ef48c29355caf293fac324b805e14ab619492d58e9926e955',1),(3,'752115725@example.com','鎴戞槸鎴?,'Hello锛佽繖鏄涓€灏佹祴璇曚俊浠躲€?,'2027-12-31 23:59:59','2026-05-24 20:40:47',0,NULL,'4ffd00522027cf034f9dcd0253f61d1e627d9f7b76e9da49cb8b92c8d33e62c6',0),(4,'752115725@qq.com','denghongfa','浣犲ソ锛岃繖鏄涓€绡囦俊','2026-05-24 21:38:00','2026-05-24 21:37:29',1,'2026-05-24 22:14:01','27300727236c3f2fe6b800b00f2cd25afa7f52142f977430cfe848a6f96774b9',0),(5,'752115725@qq.com','娴嬭瘯鐢ㄦ埛','浣犲ソ鏈潵鐨勮嚜宸憋紒杩欐槸涓€灏佹潵鑷?026骞?鏈?4鏃ョ殑娴嬭瘯淇°€傚鏋滀綘鏀跺埌浜嗭紝璇存槑鏃跺厜鑳跺泭绯荤粺杩愯浆姝ｅ父锛佸姞娌癸紒','2026-05-24 00:00:00','2026-05-24 22:13:58',1,'2026-05-24 22:14:00','83ac26b2de256168a8626adcb1354711d621c49c26d76d346a3b7443343c46f8',0);
/*!40000 ALTER TABLE `letters` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-05-25 10:06:17
