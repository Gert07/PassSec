CREATE TABLE IF NOT EXISTS `RevokedTokens` (
    `ID` VARCHAR(64) NOT NULL,
    `ExpiresAt` DATETIME NOT NULL,
    PRIMARY KEY (`ID`),
    INDEX `revoked_tokens_expires_at` (`ExpiresAt`)
);
