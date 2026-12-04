ALTER TABLE "enquiries" ADD COLUMN "status_changed_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "enquiries" ADD COLUMN "status_changed_by" text;--> statement-breakpoint
ALTER TABLE "enquiries" ADD CONSTRAINT "enquiries_status_change_check" CHECK (("enquiries"."status_changed_at" is null) = ("enquiries"."status_changed_by" is null));