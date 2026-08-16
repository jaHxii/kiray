/*
  Warnings:

  - Made the column `displayCategory` on table `Listing` required. This step will fail if there are existing NULL values in that column.

*/
-- Update existing NULL displayCategory values to 'others'
UPDATE "Listing" SET "displayCategory" = 'others' WHERE "displayCategory" IS NULL;

-- AlterTable
ALTER TABLE "Listing" ALTER COLUMN "displayCategory" SET NOT NULL;
