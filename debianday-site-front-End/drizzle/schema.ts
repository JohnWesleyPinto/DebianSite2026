import {
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
  boolean,
} from "drizzle-orm/pg-core";

// Define enums separately
export const roleEnum = pgEnum("role", ["user", "admin", "sysadmin"]);
export const linuxLevelEnum = pgEnum("linuxLevel", [
  "beginner",
  "intermediate",
  "advanced",
]);
export const sponsorCategoryEnum = pgEnum("sponsorCategory", [
  "platinum",
  "gold",
  "silver",
]);
export const workshopDayEnum = pgEnum("workshopDay", ["day1", "day2"]);
export const metricTypeEnum = pgEnum("metricType", [
  "visitors",
  "impressions",
  "social_reach",
  "media_coverage",
  "registrations",
]);
export const shirtSizeEnum = pgEnum("shirtSize", [
  "P",
  "M",
  "G",
  "GG",
  "XGG",
  "XXGG",
]);

/**
 * Core user table backing auth flow.
 */
export const users = pgTable("users", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  openId: varchar("openId", { length: 64 }).unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }).unique(),
  passwordHash: text("passwordHash"),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: roleEnum("role").notNull().default("user"),
  canRegister: boolean("canRegister").default(true).notNull(),
  canRequestShirt: boolean("canRequestShirt").default(true).notNull(),
  canViewAgenda: boolean("canViewAgenda").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Event Registrations
export const registrations = pgTable("registrations", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  fullName: varchar("fullName", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  company: varchar("company", { length: 255 }).notNull(),
  linuxLevel: linuxLevelEnum("linuxLevel").notNull().default("beginner"),
  ticketHash: varchar("ticketHash", { length: 64 }).unique(),
  wantsShirt: boolean("wantsShirt").default(false).notNull(),
  shirtSize: shirtSizeEnum("shirtSize"),
  cpf: varchar("cpf", { length: 14 }),
  phone: varchar("phone", { length: 20 }),
  checkedIn: boolean("checkedIn").default(false).notNull(),
  checkedInAt: timestamp("checkedInAt"),
  checkedInMorning: boolean("checkedInMorning").default(false).notNull(),
  checkedInMorningAt: timestamp("checkedInMorningAt"),
  checkedInAfternoon: boolean("checkedInAfternoon").default(false).notNull(),
  checkedInAfternoonAt: timestamp("checkedInAfternoonAt"),
  checkedInWorkshop: boolean("checkedInWorkshop").default(false).notNull(),
  checkedInWorkshopAt: timestamp("checkedInWorkshopAt"),
  emailSent: boolean("emailSent").default(false).notNull(),
  optInNetworking: boolean("optInNetworking").default(false).notNull(),
  optInNewsletter: boolean("optInNewsletter").default(false).notNull(),
  emergencyPhone: varchar("emergencyPhone", { length: 20 }),
  professionalStatus: varchar("professionalStatus", { length: 100 }),
  sigEventosRegistered: boolean("sigEventosRegistered").default(false).notNull(),
  donationType: varchar("donationType", { length: 20 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Registration = typeof registrations.$inferSelect;
export type InsertRegistration = typeof registrations.$inferInsert;

// Sponsors
export const sponsors = pgTable("sponsors", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  category: sponsorCategoryEnum("category").notNull().default("silver"),
  description: text("description"),
  logoUrl: text("logoUrl"),
  website: varchar("website", { length: 255 }),
  contactEmail: varchar("contactEmail", { length: 320 }),
  contactName: varchar("contactName", { length: 255 }),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Sponsor = typeof sponsors.$inferSelect;
export type InsertSponsor = typeof sponsors.$inferInsert;

// Event Metrics
export const eventMetrics = pgTable("eventMetrics", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  metricName: varchar("metricName", { length: 255 }).notNull(),
  metricValue: varchar("metricValue", { length: 255 }).notNull(),
  metricType: metricTypeEnum("metricType").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type EventMetric = typeof eventMetrics.$inferSelect;
export type InsertEventMetric = typeof eventMetrics.$inferInsert;

// Workshop Registrations
export const workshopRegistrations = pgTable("workshopRegistrations", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  registrationId: integer("registrationId")
    .notNull()
    .references(() => registrations.id, { onDelete: "cascade" }),
  workshopTitle: varchar("workshopTitle", { length: 255 }).notNull(),
  workshopDay: workshopDayEnum("workshopDay"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type WorkshopRegistration = typeof workshopRegistrations.$inferSelect;
export type InsertWorkshopRegistration =
  typeof workshopRegistrations.$inferInsert;

// Site Settings — chave/valor para configurações gerais
export const siteSettings = pgTable("siteSettings", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  key: varchar("key", { length: 128 }).notNull().unique(),
  value: text("value").notNull(),
  description: text("description"),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type SiteSetting = typeof siteSettings.$inferSelect;
export type InsertSiteSetting = typeof siteSettings.$inferInsert;

// Carousel Slides — slides do carrossel gerenciados pelo admin
export const carouselSlides = pgTable("carouselSlides", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  imageUrl: text("imageUrl").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  subtitle: text("subtitle"),
  sortOrder: integer("sortOrder").default(0).notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  page: varchar("page", { length: 64 }).default("home").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type CarouselSlide = typeof carouselSlides.$inferSelect;
export type InsertCarouselSlide = typeof carouselSlides.$inferInsert;

// System logs for centralized error logging
export const logs = pgTable("logs", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  level: varchar("level", { length: 32 }).notNull(), // error, warn, info
  source: varchar("source", { length: 32 }).notNull(), // server, client
  message: text("message").notNull(),
  stack: text("stack"),
  context: text("context"), // stringified JSON
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Log = typeof logs.$inferSelect;
export type InsertLog = typeof logs.$inferInsert;

// Password Resets — tokens de uso único com expiração em 15 minutos
export const passwordResets = pgTable("passwordResets", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  email: varchar("email", { length: 320 }).notNull(),
  token: varchar("token", { length: 128 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  used: boolean("used").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PasswordReset = typeof passwordResets.$inferSelect;
export type InsertPasswordReset = typeof passwordResets.$inferInsert;

