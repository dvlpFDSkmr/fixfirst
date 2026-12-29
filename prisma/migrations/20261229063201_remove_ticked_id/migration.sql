/*
  Warnings:

  - You are about to drop the column `tickedId` on the `Message` table. All the data in the column will be lost.
  - The `priority` column on the `Ticket` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "Priority" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- AlterTable
ALTER TABLE "Message" DROP COLUMN "tickedId";

-- AlterTable
ALTER TABLE "Ticket" DROP COLUMN "priority",
ADD COLUMN     "priority" "Priority";

-- DropEnum
DROP TYPE "priority";
