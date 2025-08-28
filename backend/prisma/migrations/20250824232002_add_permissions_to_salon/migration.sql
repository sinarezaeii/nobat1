-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Salon" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "accessToken" TEXT,
    "isPaid" BOOLEAN NOT NULL DEFAULT false,
    "isSmsPanelEnabled" BOOLEAN NOT NULL DEFAULT true,
    "permissions" TEXT NOT NULL DEFAULT 'send_sms,manage_promotions,manage_discounts',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "bankCardNumber" TEXT,
    "bankAccountNumber" TEXT,
    "bankAccountOwner" TEXT
);
INSERT INTO "new_Salon" ("accessToken", "bankAccountNumber", "bankAccountOwner", "bankCardNumber", "createdAt", "id", "isPaid", "isSmsPanelEnabled", "name", "password", "phone", "updatedAt") SELECT "accessToken", "bankAccountNumber", "bankAccountOwner", "bankCardNumber", "createdAt", "id", "isPaid", "isSmsPanelEnabled", "name", "password", "phone", "updatedAt" FROM "Salon";
DROP TABLE "Salon";
ALTER TABLE "new_Salon" RENAME TO "Salon";
CREATE UNIQUE INDEX "Salon_name_key" ON "Salon"("name");
CREATE UNIQUE INDEX "Salon_accessToken_key" ON "Salon"("accessToken");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
