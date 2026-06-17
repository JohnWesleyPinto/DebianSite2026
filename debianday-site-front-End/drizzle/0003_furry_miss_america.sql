ALTER TABLE "registrations" ADD COLUMN "cpf" varchar(14);--> statement-breakpoint
ALTER TABLE "registrations" ADD COLUMN "phone" varchar(20);--> statement-breakpoint
ALTER TABLE "registrations" ADD COLUMN "checkedIn" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "registrations" ADD COLUMN "checkedInAt" timestamp;