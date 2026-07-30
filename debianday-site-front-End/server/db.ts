import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import {
  InsertUser,
  users,
  registrations,
  sponsors,
  eventMetrics,
  InsertRegistration,
  siteSettings,
  carouselSlides,
  InsertCarouselSlide,
  logs,
  InsertLog,
  passwordResets,
} from "../drizzle/schema";
import crypto from "crypto";

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

let _db: ReturnType<typeof drizzle> | null = null;
let _client: ReturnType<typeof postgres> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _client = postgres(process.env.DATABASE_URL);
      _db = drizzle(_client);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
      _client = null;
    }
  }
  return _db;
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  try {
    const result = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    return result.length > 0 ? result[0] : undefined;
  } catch (error) {
    console.error("[Database] Failed to get user by email:", error);
    return undefined;
  }
}

export async function seedDefaultUsers() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot seed users: database not available");
    return;
  }

  try {
    // Check if sysadmin exists
    const existingSysadmin = await getUserByEmail("sysadmin@debiandayjp.com.br");
    if (!existingSysadmin) {
      await db.insert(users).values({
        name: "Sistema Sysadmin",
        email: "sysadmin@debiandayjp.com.br",
        passwordHash: hashPassword("sysadmin123"),
        role: "sysadmin",
        loginMethod: "local",
      });
      console.log("[Database] Sysadmin padrão criado com sucesso!");
    }

    // Check if admin exists
    const existingAdmin = await getUserByEmail("admin@debiandayjp.com.br");
    if (!existingAdmin) {
      await db.insert(users).values({
        name: "Administrador do Evento",
        email: "admin@debiandayjp.com.br",
        passwordHash: hashPassword("admin123"),
        role: "admin",
        loginMethod: "local",
      });
      console.log("[Database] Admin padrão criado com sucesso!");
    }

    const defaultPages = [
      { key: "page_home_active", value: "true", description: "Ativação da Página Inicial" },
      { key: "page_agenda_active", value: "true", description: "Ativação da Página de Programação" },
      { key: "page_registration_active", value: "true", description: "Ativação da Página de Inscrição" },
      { key: "page_sponsors_active", value: "true", description: "Ativação da Página de Patrocinadores" },
      { key: "page_organizacao_active", value: "true", description: "Ativação da Página de Organização" },
    ];

    for (const p of defaultPages) {
      const existingSetting = await db.select().from(siteSettings).where(eq(siteSettings.key, p.key)).limit(1);
      if (existingSetting.length === 0) {
        await db.insert(siteSettings).values({
          key: p.key,
          value: p.value,
          description: p.description,
        });
        console.log(`[Database] Configuração de página ${p.key} semeada com sucesso!`);
      }
    }
  } catch (error) {
    console.error("[Database] Erro ao semear usuários padrão:", error);
  }
}

export async function upsertUser(user: InsertUser): Promise<void> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      email: user.email,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "passwordHash", "openId"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    if (values.email) {
      await db
        .insert(users)
        .values(values)
        .onConflictDoUpdate({
          target: users.email,
          set: updateSet,
        });
    }
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.select().from(users).orderBy(desc(users.createdAt));
}

export async function updateUserRole(
  userId: number,
  role: "user" | "admin" | "sysadmin"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(users).set({ role }).where(eq(users.id, userId));
}

// ─── Event Registration queries ───────────────────────────────────────────────

export async function createRegistration(
  data: InsertRegistration & { ticketHash: string }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(registrations).values(data).returning();
  return result[0];
}

export async function getRegistrations() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(registrations)
    .orderBy(desc(registrations.createdAt));
}

export async function getRegistrationByHash(hash: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(registrations)
    .where(eq(registrations.ticketHash, hash))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function markEmailSent(registrationId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(registrations)
    .set({ emailSent: true })
    .where(eq(registrations.id, registrationId));
}

export async function getRegistrationStats() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const total = await db.select().from(registrations);

  return {
    total: total.length,
    byLevel: {
      beginner: total.filter((r) => r.linuxLevel === "beginner").length,
      intermediate: total.filter((r) => r.linuxLevel === "intermediate").length,
      advanced: total.filter((r) => r.linuxLevel === "advanced").length,
    },
    withShirt: total.filter((r) => r.wantsShirt).length,
  };
}

// ─── Sponsor queries ───────────────────────────────────────────────────────────

export async function getSponsors(category?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const allSponsors = await db.select().from(sponsors);
  const activeSponsor = allSponsors.filter((s) => s.isActive);

  if (category) {
    return activeSponsor.filter((s) => s.category === category);
  }
  return activeSponsor;
}

export async function createSponsor(data: {
  name: string;
  category: "platinum" | "gold" | "silver";
  description?: string;
  logoUrl?: string;
  website?: string;
  contactEmail?: string;
  contactName?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(sponsors).values(data).returning();
  return result[0];
}

// ─── Metrics queries ───────────────────────────────────────────────────────────

export async function getEventMetrics() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db.select().from(eventMetrics);
}

export async function updateEventMetric(
  metricType: string,
  metricValue: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .insert(eventMetrics)
    .values({
      metricName: metricType,
      metricValue,
      metricType: metricType as any,
    })
    .returning();

  return result[0];
}

// ─── Site Settings queries ─────────────────────────────────────────────────────

export async function getSiteSettings() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.select().from(siteSettings);
}

export async function getSiteSetting(key: string): Promise<string | null> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .select()
    .from(siteSettings)
    .where(eq(siteSettings.key, key))
    .limit(1);

  return result.length > 0 ? result[0].value : null;
}

export async function upsertSiteSetting(
  key: string,
  value: string,
  description?: string
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db
    .insert(siteSettings)
    .values({ key, value, description })
    .onConflictDoUpdate({
      target: siteSettings.key,
      set: { value, updatedAt: new Date() },
    })
    .returning();

  return result[0];
}

// ─── Carousel Slides queries ───────────────────────────────────────────────────

export async function getCarouselSlides() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  return await db
    .select()
    .from(carouselSlides)
    .orderBy(carouselSlides.sortOrder);
}

export async function getActiveCarouselSlides(page = "home") {
  const db = await getDb();
  if (!db) return [];

  try {
    const slides = await db
      .select()
      .from(carouselSlides)
      .orderBy(carouselSlides.sortOrder);
    return slides.filter((s) => s.isActive && (s.page === page || s.page === "all"));
  } catch {
    return [];
  }
}

export async function upsertCarouselSlide(data: InsertCarouselSlide & { id?: number }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  if (data.id) {
    const { id, ...rest } = data;
    const result = await db
      .update(carouselSlides)
      .set({ ...rest, updatedAt: new Date() })
      .where(eq(carouselSlides.id, id))
      .returning();
    return result[0];
  }

  const result = await db.insert(carouselSlides).values(data).returning();
  return result[0];
}

export async function deleteCarouselSlide(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(carouselSlides).where(eq(carouselSlides.id, id));
}

// ─── centralized logger functions ───────────────────────────────────────────

export async function createLog(
  level: "error" | "warn" | "info",
  source: "server" | "client",
  message: string,
  stack?: string | null,
  context?: string | null
) {
  try {
    const db = await getDb();
    if (!db) {
      console.warn(`[Logger Fallback] [${level.toUpperCase()}] [${source.toUpperCase()}]: ${message}`);
      return;
    }
    await db.insert(logs).values({
      level,
      source,
      message,
      stack: stack ?? null,
      context: context ?? null,
      createdAt: new Date(),
    });
  } catch (err) {
    console.error("[Database Logger] Failed to save log:", err);
  }
}

export async function getLogs() {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.select().from(logs).orderBy(desc(logs.createdAt));
}

// ─── user permissions updater ────────────────────────────────────────────────

export async function updateUserPermissions(
  userId: number,
  permissions: {
    canRegister: boolean;
    canRequestShirt: boolean;
    canViewAgenda: boolean;
  }
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .update(users)
    .set({
      canRegister: permissions.canRegister,
      canRequestShirt: permissions.canRequestShirt,
      canViewAgenda: permissions.canViewAgenda,
      updatedAt: new Date(),
    })
    .where(eq(users.id, userId));
}

// ─── SysAdmin manual user creation and Credenciamento check-ins ──────────────

export async function createUser(data: {
  name: string;
  email: string;
  passwordHash: string;
  role: "user" | "admin" | "sysadmin";
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const existing = await getUserByEmail(data.email);
  if (existing) {
    throw new Error("Email já cadastrado");
  }

  const result = await db
    .insert(users)
    .values({
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
      role: data.role,
      loginMethod: "local",
      canRegister: true,
      canRequestShirt: true,
      canViewAgenda: true,
    })
    .returning();

  return result[0];
}

export async function confirmAttendance(
  ticketHash: string,
  type: "morning" | "afternoon" | "workshop"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateFields: Record<string, any> = {
    checkedIn: true,
    checkedInAt: new Date(),
    updatedAt: new Date(),
  };

  if (type === "morning") {
    updateFields.checkedInMorning = true;
    updateFields.checkedInMorningAt = new Date();
  } else if (type === "afternoon") {
    updateFields.checkedInAfternoon = true;
    updateFields.checkedInAfternoonAt = new Date();
  } else if (type === "workshop") {
    updateFields.checkedInWorkshop = true;
    updateFields.checkedInWorkshopAt = new Date();
  }

  const result = await db
    .update(registrations)
    .set(updateFields)
    .where(eq(registrations.ticketHash, ticketHash))
    .returning();

  return result.length > 0 ? result[0] : undefined;
}

export async function confirmAttendanceById(
  id: number,
  type: "morning" | "afternoon" | "workshop"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const updateFields: Record<string, any> = {
    checkedIn: true,
    checkedInAt: new Date(),
    updatedAt: new Date(),
  };

  if (type === "morning") {
    updateFields.checkedInMorning = true;
    updateFields.checkedInMorningAt = new Date();
  } else if (type === "afternoon") {
    updateFields.checkedInAfternoon = true;
    updateFields.checkedInAfternoonAt = new Date();
  } else if (type === "workshop") {
    updateFields.checkedInWorkshop = true;
    updateFields.checkedInWorkshopAt = new Date();
  }

  const result = await db
    .update(registrations)
    .set(updateFields)
    .where(eq(registrations.id, id))
    .returning();

  return result.length > 0 ? result[0] : undefined;
}

export async function confirmAttendanceByCpf(
  cpf: string,
  type: "morning" | "afternoon" | "workshop"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const normalizedInput = cpf.replace(/\D/g, "");

  // Try direct match first
  let found = await db.select().from(registrations).where(eq(registrations.cpf, cpf)).limit(1);
  
  if (found.length === 0) {
    // Try normalized match
    const allRegs = await db.select().from(registrations);
    const matched = allRegs.find(
      (r) => r.cpf && r.cpf.replace(/\D/g, "") === normalizedInput
    );
    if (matched) {
      found = [matched];
    }
  }

  if (found.length === 0) {
    return undefined;
  }

  const record = found[0];

  const updateFields: Record<string, any> = {
    checkedIn: true,
    checkedInAt: new Date(),
    updatedAt: new Date(),
  };

  if (type === "morning") {
    updateFields.checkedInMorning = true;
    updateFields.checkedInMorningAt = new Date();
  } else if (type === "afternoon") {
    updateFields.checkedInAfternoon = true;
    updateFields.checkedInAfternoonAt = new Date();
  } else if (type === "workshop") {
    updateFields.checkedInWorkshop = true;
    updateFields.checkedInWorkshopAt = new Date();
  }

  const result = await db
    .update(registrations)
    .set(updateFields)
    .where(eq(registrations.id, record.id))
    .returning();

  return result.length > 0 ? result[0] : undefined;
}


export async function reorderCarouselSlides(slidesList: { id: number; sortOrder: number }[]) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  for (const s of slidesList) {
    await db
      .update(carouselSlides)
      .set({ sortOrder: s.sortOrder, updatedAt: new Date() })
      .where(eq(carouselSlides.id, s.id));
  }
}

// ─── Password Reset DB Helpers ────────────────────────────────────────────────

export async function createPasswordReset(email: string, token: string, expiresAt: Date) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Ensure table exists in production without touching any existing table
  if (_client) {
    try {
      await _client`
        CREATE TABLE IF NOT EXISTS "passwordResets" (
          "id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
          "email" varchar(320) NOT NULL,
          "token" varchar(128) NOT NULL UNIQUE,
          "expiresAt" timestamp NOT NULL,
          "used" boolean DEFAULT false NOT NULL,
          "createdAt" timestamp DEFAULT now() NOT NULL
        );
      `;
    } catch (e) {
      // Ignore if table exists or permission check
    }
  }

  const result = await db
    .insert(passwordResets)
    .values({
      email,
      token,
      expiresAt,
      used: false,
      createdAt: new Date(),
    })
    .returning();

  return result[0];
}

export async function getPasswordResetByToken(token: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(passwordResets)
    .where(eq(passwordResets.token, token))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function markPasswordResetUsed(token: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(passwordResets)
    .set({ used: true })
    .where(eq(passwordResets.token, token));
}

export async function updateUserPassword(email: string, passwordHash: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(users)
    .set({ passwordHash, updatedAt: new Date() })
    .where(eq(users.email, email));
}


