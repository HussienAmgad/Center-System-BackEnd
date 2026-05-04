/*
  Warnings:

  - Added the required column `daysOfWeek` to the `Group` table without a default value. This is not possible if the table is not empty.
  - Added the required column `time` to the `Group` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Group" ADD COLUMN     "daysOfWeek" TEXT NOT NULL,
ADD COLUMN     "time" TEXT NOT NULL;
