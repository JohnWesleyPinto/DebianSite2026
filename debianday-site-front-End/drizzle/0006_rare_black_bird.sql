ALTER TABLE "registrations" ADD COLUMN "emergencyPhone" varchar(20);--> statement-breakpoint
ALTER TABLE "registrations" ADD COLUMN "professionalStatus" varchar(100);--> statement-breakpoint
ALTER TABLE "registrations" ADD COLUMN "sigEventosRegistered" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "registrations" ADD COLUMN "donationType" varchar(20);