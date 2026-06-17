CREATE TABLE "logs" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "logs_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"level" varchar(32) NOT NULL,
	"source" varchar(32) NOT NULL,
	"message" text NOT NULL,
	"stack" text,
	"context" text,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "carouselSlides" ADD COLUMN "page" varchar(64) DEFAULT 'home' NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "canRegister" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "canRequestShirt" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "canViewAgenda" boolean DEFAULT true NOT NULL;