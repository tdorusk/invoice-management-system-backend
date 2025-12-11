/*
  Warnings:

  - A unique constraint covering the columns `[client_number]` on the table `clients` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `client_number` to the `clients` table without a default value. This is not possible if the table is not empty.
  - Added the required column `user_id` to the `clients` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "clients" ADD COLUMN     "client_number" TEXT NOT NULL,
ADD COLUMN     "user_id" INTEGER NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "clients_client_number_key" ON "clients"("client_number");

-- AddForeignKey
ALTER TABLE "clients" ADD CONSTRAINT "clients_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
