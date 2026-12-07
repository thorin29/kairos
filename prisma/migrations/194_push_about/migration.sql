-- Whom a notification is about (v0.859): the app shows their picture on it.
ALTER TABLE "PushMessage" ADD COLUMN "aboutUserId" TEXT;
