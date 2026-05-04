/*
  Warnings:

  - You are about to drop the column `date` on the `Lesson` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Lesson" DROP COLUMN "date",
ADD COLUMN     "closeTime" TIMESTAMP(3),
ADD COLUMN     "openTime" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
