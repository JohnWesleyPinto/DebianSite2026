ALTER TABLE "registrations" ADD COLUMN "checkedInMorning" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "registrations" ADD COLUMN "checkedInMorningAt" timestamp;--> statement-breakpoint
ALTER TABLE "registrations" ADD COLUMN "checkedInAfternoon" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "registrations" ADD COLUMN "checkedInAfternoonAt" timestamp;--> statement-breakpoint
ALTER TABLE "registrations" ADD COLUMN "checkedInWorkshop" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "registrations" ADD COLUMN "checkedInWorkshopAt" timestamp;