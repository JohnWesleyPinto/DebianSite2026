import { z } from "zod";
import nodemailer from "nodemailer";
import { initTRPC, TRPCError } from "@trpc/server";
import { nanoid } from "nanoid";
import superjson from "superjson";
import { sanitizeInput, isValidCpf } from "./sanitize";
import type { Request, Response } from "express";
import cookieParser from "cookie";
import * as jose from "jose";
import { COOKIE_NAME } from "@shared/const";
import {
  createRegistration,
  getRegistrations,
  getRegistrationByHash,
  getRegistrationStats,
  markEmailSent,
  getSponsors,
  getEventMetrics,
  updateEventMetric,
  getAllUsers,
  updateUserRole,
  getSiteSettings,
  getSiteSetting,
  upsertSiteSetting,
  getCarouselSlides,
  getActiveCarouselSlides,
  upsertCarouselSlide,
  deleteCarouselSlide,
  reorderCarouselSlides,
  getUserByEmail,
  hashPassword,
  createLog,
  getLogs,
  updateUserPermissions,
  createUser,
  upsertUser,
  confirmAttendance,
  confirmAttendanceById,
  confirmAttendanceByCpf,
  createPasswordReset,
  getPasswordResetByToken,
  markPasswordResetUsed,
  updateUserPassword,
} from "./db";

// ─── Local tRPC Initialization ───────────────────────────────────────────────

export interface TrpcContext {
  req: Request;
  res: Response;
  user?: {
    id: number;
    name: string | null;
    email: string | null;
    role: "user" | "admin" | "sysadmin";
    canRegister: boolean;
    canRequestShirt: boolean;
    canViewAgenda: boolean;
  };
}

const t = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
  errorFormatter: ({ shape, error }) => {
    // Log server-side tRPC errors automatically to database
    createLog("error", "server", error.message, error.stack, JSON.stringify({ code: error.code }));
    if (error.code === "INTERNAL_SERVER_ERROR") {
      return {
        ...shape,
        message: "Ocorreu um erro interno no servidor. Tente novamente mais tarde.",
      };
    }
    return shape;
  },
});

export const router = t.router;
export const publicProcedure = t.procedure;

// ─── Middleware helpers ────────────────────────────────────────────────────────

const protectedProcedure = publicProcedure.use(({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Faça login para continuar." });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});

const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin" && ctx.user.role !== "sysadmin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Acesso restrito a administradores." });
  }
  return next({ ctx });
});

const sysadminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "sysadmin" && ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Acesso restrito a administradores." });
  }
  return next({ ctx });
});

// Custom system router
const systemRouter = router({
  notifyOwner: publicProcedure
    .input(z.object({ title: z.string(), content: z.string() }))
    .mutation(async ({ input }) => {
      console.log(`[Notification] ${input.title}: ${input.content}`);
      return { success: true };
    }),
});

// ─── Email helper ─────────────────────────────────────────────────────────────

async function sendTicketEmail(
  email: string,
  name: string,
  ticketHash: string,
  wantsShirt: boolean,
  shirtSize?: string | null
): Promise<boolean> {
  try {
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = process.env.SMTP_PORT;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    const shirtInfo = wantsShirt && shirtSize
      ? `\n\n🎽 Camisa: Tamanho ${shirtSize} reservado`
      : "";

    const emailContent = `
Olá, ${name}!

Sua inscrição no Debian Day João Pessoa 2026 foi confirmada com sucesso! 🐧

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎫 SEU CÓDIGO DE INGRESSO:

${ticketHash}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📅 Data: 14 e 15 de agosto de 2026
📍 Local: UNIESP João Pessoa${shirtInfo}

⚠️ INGRESSO SOLIDÁRIO OBRIGATÓRIO:
Para validar seu credenciamento e liberar sua entrada no dia do evento, traga 2kg de alimento não perecível ou realize um PIX (variando de R$ 10 a R$ 30). Todo o valor arrecadado será doado para a ONG @jpgeladeirasolidaria.

Guarde este código — ele será necessário para confirmar sua presença no evento.

Nos vemos lá! 🐧
Equipe Debian Day JP
    `.trim();

    // 1. Try Gmail SMTP if configured
    if (smtpUser && smtpPass) {
      console.log("[Email] Tentando enviar email via SMTP...");
      const transporter = nodemailer.createTransport({
        host: smtpHost || 'smtp.gmail.com',
        port: parseInt(smtpPort || '465'),
        secure: parseInt(smtpPort || '465') === 465, // true for 465, false for 587
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      const mailOptions = {
        from: `"${process.env.SMTP_FROM_NAME || 'Debian Day JP'}" <${smtpUser}>`,
        to: email,
        subject: "🎫 Seu Ingresso — Debian Day JP 2026",
        text: emailContent,
      };

      await transporter.sendMail(mailOptions);
      console.log("[Email] E-mail enviado com sucesso via SMTP!");
      return true;
    }

    // 2. Fallback to Forge API
    const forgeUrl = process.env.BUILT_IN_FORGE_API_URL;
    const forgeKey = process.env.BUILT_IN_FORGE_API_KEY;

    if (!forgeUrl || !forgeKey) {
      console.warn("[Email] Nem SMTP nem Forge API configurados, pulando envio de email");
      return false;
    }

    const resp = await fetch(`${forgeUrl.replace(/\/+$/, "")}/v1/notification/notify`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${forgeKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "🎫 Seu Ingresso — Debian Day JP 2026",
        content: emailContent,
        email: email,
      }),
    });

    return resp.ok;
  } catch (err) {
    console.error("[Email] Falha ao enviar email:", err);
    return false;
  }
}

async function sendPasswordResetEmail(
  email: string,
  resetUrl: string
): Promise<boolean> {
  try {
    const smtpHost = process.env.SMTP_HOST;
    const smtpPort = process.env.SMTP_PORT;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;

    const emailContent = `
Olá!

Recebemos uma solicitação para redefinir a sua senha no Debian Day João Pessoa 2026.

Clique no link abaixo para criar uma nova senha:
${resetUrl}

⏰ ATENÇÃO: Este link é de USO ÚNICO e EXPIRA EM 15 MINUTOS.

Se você não solicitou a redefinição de senha, desconsidere este e-mail.

Atenciosamente,
Equipe Debian Day JP
    `.trim();

    if (smtpUser && smtpPass) {
      console.log("[Email Reset] Enviando email de redefinição de senha via SMTP...");
      const transporter = nodemailer.createTransport({
        host: smtpHost || 'smtp.gmail.com',
        port: parseInt(smtpPort || '465'),
        secure: parseInt(smtpPort || '465') === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: `"${process.env.SMTP_FROM_NAME || 'Debian Day JP'}" <${smtpUser}>`,
        to: email,
        subject: "🔒 Redefinição de Senha — Debian Day JP 2026",
        text: emailContent,
      });
      console.log("[Email Reset] E-mail de redefinição enviado com sucesso via SMTP!");
      return true;
    }

    const forgeUrl = process.env.BUILT_IN_FORGE_API_URL;
    const forgeKey = process.env.BUILT_IN_FORGE_API_KEY;

    if (!forgeUrl || !forgeKey) {
      console.warn("[Email Reset] Nem SMTP nem Forge API configurados, pulando envio de email");
      return false;
    }

    const resp = await fetch(`${forgeUrl.replace(/\/+$/, "")}/v1/notification/notify`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${forgeKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "🔒 Redefinição de Senha — Debian Day JP 2026",
        content: emailContent,
        email: email,
      }),
    });

    return resp.ok;
  } catch (err) {
    console.error("[Email Reset] Falha ao enviar email:", err);
    return false;
  }
}

// ─── App Router ───────────────────────────────────────────────────────────────

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),

    loginWithToken: publicProcedure
      .input(z.object({ token: z.string() }))
      .mutation(async ({ input, ctx }) => {
        try {
          const JAVA_JWT_SECRET = new TextEncoder().encode(
            "encodedSecretKeyForDevelopmentOnlyDebianDay2026"
          );
          // Verify the token signed by the Java API
          const { payload } = await jose.jwtVerify(input.token, JAVA_JWT_SECRET);
          
          if (!payload || typeof payload.sub !== "string") {
            throw new TRPCError({
              code: "UNAUTHORIZED",
              message: "Token inválido.",
            });
          }

          const email = payload.sub;
          const name = (payload as any).name || email;
          const role = ((payload as any).role || "PARTICIPANT").toUpperCase();
          const localRole: "user" | "admin" | "sysadmin" =
            role === "ADMIN" || role === "ORGANIZER" || role === "SUPPORT" || role === "CREDENCIADOR"
              ? "admin"
              : "user";

          // Sync user into local database
          await upsertUser({
            email,
            name,
            passwordHash: "", // No local password hash needed for token-based login
            role: localRole,
            loginMethod: "java-api-token",
            lastSignedIn: new Date(),
          });

          const localUser = await getUserByEmail(email);
          if (!localUser) {
            throw new TRPCError({
              code: "UNAUTHORIZED",
              message: "Erro ao sincronizar usuário localmente.",
            });
          }

          // Issue local session cookie for port 5000
          const LOCAL_JWT_SECRET = new TextEncoder().encode(
            process.env.JWT_SECRET || "default-secret-key-that-is-extremely-long-and-secure-for-debianday-jp-2026"
          );
          const localToken = await new jose.SignJWT({
            id: localUser.id,
            email: localUser.email,
            role: localUser.role,
          })
            .setProtectedHeader({ alg: "HS256" })
            .setIssuedAt()
            .setExpirationTime("30d")
            .sign(LOCAL_JWT_SECRET);

          const cookieStr = cookieParser.serialize(COOKIE_NAME, localToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 30 * 24 * 60 * 60,
          });
          ctx.res.setHeader("Set-Cookie", cookieStr);

          return {
            success: true,
            user: {
              id: localUser.id,
              name: localUser.name,
              email: localUser.email,
              role: localUser.role,
            },
          };
        } catch (err: any) {
          console.error("[LoginWithToken] Error:", err);
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Token inválido ou expirado.",
          });
        }
      }),

    login: publicProcedure
      .input(
        z.object({
          email: z.string().email("E-mail inválido"),
          password: z.string().min(6, "Senha precisa ter pelo menos 6 caracteres"),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // ── 1. Try authentication via Java Check-in API ────────────────────────
        const JAVA_API = process.env.CHECKIN_API_URL || "http://localhost:8080/api";
        let javaUser: { id: number; name: string; email: string; role: string } | null = null;

        try {
          const javaLoginRes = await fetch(`${JAVA_API}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: input.email, password: input.password }),
          });

          if (javaLoginRes.ok) {
            const javaData = await javaLoginRes.json() as { token?: string; id?: number; name?: string; email?: string };

            // Decode the JWT claims to get name and role
            if (javaData.token) {
              try {
                const payloadB64 = javaData.token.split(".")[1];
                const payload = JSON.parse(Buffer.from(payloadB64, "base64").toString("utf8")) as {
                  sub?: string; id?: number; name?: string; role?: string;
                };

                const rawRole = (payload.role || "PARTICIPANT").toUpperCase();
                const localRole: "user" | "admin" | "sysadmin" =
                  rawRole === "ADMIN" || rawRole === "ORGANIZER" || rawRole === "SUPPORT" || rawRole === "CREDENCIADOR"
                    ? rawRole === "ADMIN" ? "admin" : "admin"
                    : "user";

                javaUser = {
                  id: payload.id ?? javaData.id ?? 0,
                  name: payload.name ?? javaData.name ?? input.email,
                  email: payload.sub ?? input.email,
                  role: localRole,
                };

                // Sync Java user into local Drizzle DB for cookie-based session
                await upsertUser({
                  email: javaUser.email,
                  name: javaUser.name,
                  passwordHash: hashPassword(input.password),
                  role: localRole,
                  loginMethod: "java-api",
                  lastSignedIn: new Date(),
                });
              } catch (decodeErr) {
                console.warn("[Login] Failed to decode Java JWT, will try local DB:", decodeErr);
              }
            }
          }
        } catch (javaErr) {
          console.warn("[Login] Java API unreachable, falling back to local DB:", javaErr);
        }

        // ── 2. Resolve final user from local DB ───────────────────────────────
        const localUser = await getUserByEmail(input.email);

        if (!localUser) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "E-mail ou senha incorretos.",
          });
        }

        // Verify password: if java auth succeeded already, skip local check
        if (!javaUser) {
          if (!localUser.passwordHash) {
            throw new TRPCError({ code: "UNAUTHORIZED", message: "E-mail ou senha incorretos." });
          }
          const passwordHash = hashPassword(input.password);
          if (localUser.passwordHash !== passwordHash) {
            throw new TRPCError({ code: "UNAUTHORIZED", message: "E-mail ou senha incorretos." });
          }
        }

        // ── 3. Issue local JWT (for Landing Page session cookie) ───────────────
        const JWT_SECRET = new TextEncoder().encode(
          process.env.JWT_SECRET || "default-secret-key-that-is-extremely-long-and-secure-for-debianday-jp-2026"
        );
        const token = await new jose.SignJWT({
          id: localUser.id,
          email: localUser.email,
          role: localUser.role,
        })
          .setProtectedHeader({ alg: "HS256" })
          .setIssuedAt()
          .setExpirationTime("30d")
          .sign(JWT_SECRET);

        // Set cookie in express response
        const cookieStr = cookieParser.serialize(COOKIE_NAME, token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 30 * 24 * 60 * 60,
        });
        ctx.res.setHeader("Set-Cookie", cookieStr);

        return {
          success: true,
          user: {
            id: localUser.id,
            name: localUser.name,
            email: localUser.email,
            role: localUser.role,
          },
        };
      }),

    logout: publicProcedure.mutation(({ ctx }) => {
      if (typeof ctx.res.setHeader === "function") {
        const cookieStr = cookieParser.serialize(COOKIE_NAME, "", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: -1,
        });
        ctx.res.setHeader("Set-Cookie", cookieStr);
      } else if (typeof ctx.res.clearCookie === "function") {
        ctx.res.clearCookie(COOKIE_NAME, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production" || ctx.req.protocol === "https",
          sameSite: process.env.NODE_ENV === "production" ? "lax" : "none",
          path: "/",
          maxAge: -1,
        });
      }
      return { success: true } as const;
    }),

    requestPasswordReset: publicProcedure
      .input(z.object({ email: z.string().email("E-mail inválido") }))
      .mutation(async ({ input }) => {
        const user = await getUserByEmail(input.email);
        if (user) {
          const token = nanoid(32);
          const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutos

          await createPasswordReset(input.email, token, expiresAt);

          const checkinUrl = process.env.CHECKIN_URL || "http://localhost:3000";
          const resetUrl = `${checkinUrl}/reset-password?token=${token}`;

          sendPasswordResetEmail(input.email, resetUrl).catch(console.error);
        }

        return {
          success: true,
          message: "Se o e-mail estiver cadastrado em nossa base, você receberá um link de recuperação válido por 15 minutos.",
        };
      }),

    resetPassword: publicProcedure
      .input(
        z.object({
          token: z.string().min(1, "Token é obrigatório"),
          newPassword: z.string().min(6, "Senha precisa ter pelo menos 6 caracteres"),
        })
      )
      .mutation(async ({ input }) => {
        const resetRecord = await getPasswordResetByToken(input.token);

        if (!resetRecord) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Link de redefinição inválido ou token inexistente.",
          });
        }

        if (resetRecord.used) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Este link de redefinição já foi utilizado.",
          });
        }

        if (new Date(resetRecord.expiresAt) < new Date()) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Este link de redefinição expirou (validade de 15 minutos). Solicite um novo link.",
          });
        }

        const passwordHash = hashPassword(input.newPassword);
        await updateUserPassword(resetRecord.email, passwordHash);
        await markPasswordResetUsed(input.token);

        return {
          success: true,
          message: "Sua senha foi redefinida com sucesso! Você já pode fazer login com a nova senha.",
        };
      }),
  }),

  // ─── Registration ───────────────────────────────────────────────────────────
  registration: router({
    create: publicProcedure
      .input(
        z.object({
          fullName: z.string().min(1, "Nome completo é obrigatório").transform(sanitizeInput),
          email: z.string().email("Email inválido").transform(sanitizeInput),
          password: z.string().min(6, "Senha precisa ter pelo menos 6 caracteres"),
          company: z.string().max(100).optional().or(z.literal('')).transform(val => val ? sanitizeInput(val) : ''),
          linuxLevel: z.enum(["beginner", "intermediate", "advanced"]),
          wantsShirt: z.boolean().default(false),
          shirtSize: z.string().optional(),
          cpf: z.string().min(11, "CPF inválido").max(15, "CPF inválido").refine(isValidCpf, "CPF inválido").transform(sanitizeInput),
          phone: z.string().min(10, "Celular inválido").max(20, "Celular inválido").transform(sanitizeInput),
          optInNetworking: z.boolean().default(false),
          optInNewsletter: z.boolean().default(false),
          donationType: z.string().optional().transform(val => val ? sanitizeInput(val) : undefined),
          emergencyPhone: z.string().max(20, "Telefone de emergência muito longo").optional().transform(val => val ? sanitizeInput(val) : undefined),
          professionalStatus: z.string().optional().transform(val => val ? sanitizeInput(val) : undefined),
          sigEventosRegistered: z.boolean().default(false),
        })
      )
      .mutation(async ({ input }) => {
        const JAVA_API = process.env.CHECKIN_API_URL || "http://localhost:8080/api";
        let ticketHash: string | null = null;
        let javaToken: string | null = null;

        // ── 1. Register user in Java Check-in API ─────────────────────────────
        try {
          const cleanCpf = input.cpf.replace(/\D/g, "");
          const registerRes = await fetch(`${JAVA_API}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: input.fullName,
              email: input.email,
              password: input.password,
              cpf: cleanCpf,
              telefone: input.phone.replace(/\D/g, ""),
              contato: input.company, // Use company/institution as contact field
              cidade: "João Pessoa",  // Default city for the event
              role: "PARTICIPANT",
              emergencyPhone: input.emergencyPhone,
              professionalStatus: input.professionalStatus,
              sigaa: input.sigEventosRegistered,
              optInNetworking: input.optInNetworking,
              optInNewsletter: input.optInNewsletter,
            }),
          });

          if (!registerRes.ok) {
            const errData = await registerRes.json().catch(() => ({})) as { error?: string };
            const msg = errData.error || "Falha ao registrar no sistema de check-in";
            // Specific friendly messages
            if (msg.includes("E-mail já cadastrado") || msg.toLowerCase().includes("email")) {
              throw new TRPCError({ code: "CONFLICT", message: "Este e-mail já está cadastrado. Use outro e-mail ou faça login." });
            }
            if (msg.includes("CPF já cadastrado") || msg.toLowerCase().includes("cpf")) {
              throw new TRPCError({ code: "CONFLICT", message: "Este CPF já está cadastrado. Verifique seus dados." });
            }
            throw new TRPCError({ code: "BAD_REQUEST", message: msg });
          }

          const registerData = await registerRes.json() as { token?: string; refreshToken?: string };
          javaToken = registerData.token ?? null;
          console.log("[Registration] User registered in Java API successfully.");
        } catch (err: any) {
          // Re-throw TRPCErrors as-is
          if (err?.code) throw err;
          console.error("[Registration] Java API register error:", err);
          // If Java API is down, proceed with local-only registration
          console.warn("[Registration] Java API unreachable — falling back to local-only registration.");
        }

        // ── 2. Register for the Debian Day event and get a ticket UUID ─────────
        if (javaToken) {
          try {
            // Find event ID 1 (the main Debian Day event)
            const queryParams = new URLSearchParams();
            if (input.donationType) queryParams.append("donationType", input.donationType);
            if (input.emergencyPhone) queryParams.append("emergencyPhone", input.emergencyPhone);
            if (input.professionalStatus) queryParams.append("professionalStatus", input.professionalStatus);
            if (input.sigEventosRegistered !== undefined) queryParams.append("sigaa", String(input.sigEventosRegistered));

            const eventRes = await fetch(`${JAVA_API}/events/1/register?${queryParams.toString()}`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${javaToken}`,
              },
            });

            if (eventRes.ok) {
              const ticketData = await eventRes.json() as { ticketCode?: string; id?: number };
              ticketHash = ticketData.ticketCode ?? null;
              console.log("[Registration] Ticket issued by Java API:", ticketHash);
            } else {
              const errData = await eventRes.json().catch(() => ({})) as { error?: string };
              console.warn("[Registration] Could not issue Java ticket:", errData.error);
            }
          } catch (ticketErr) {
            console.warn("[Registration] Failed to issue Java ticket:", ticketErr);
          }
        }

        // ── 3. Fall back to nanoid if Java ticket issuance failed ──────────────
        if (!ticketHash) {
          ticketHash = nanoid(12).toUpperCase();
        }

        // ── 4. Save locally in Drizzle (for admin panel, stats, email, etc.) ───
        try {
          const registration = await createRegistration({
            fullName: input.fullName,
            email: input.email,
            company: input.company ?? '',
            linuxLevel: input.linuxLevel,
            wantsShirt: input.wantsShirt,
            shirtSize: input.wantsShirt ? ((input.shirtSize as any) ?? null) : null,
            cpf: input.cpf,
            phone: input.phone,
            ticketHash,
            emailSent: false,
            optInNetworking: input.optInNetworking,
            optInNewsletter: input.optInNewsletter,
            emergencyPhone: input.emergencyPhone ?? null,
            professionalStatus: input.professionalStatus ?? null,
            sigEventosRegistered: input.sigEventosRegistered ?? false,
            donationType: input.donationType ?? null,
            createdAt: new Date(),
            updatedAt: new Date(),
          });

          // Send confirmation email in background
          sendTicketEmail(
            input.email,
            input.fullName,
            ticketHash,
            input.wantsShirt,
            input.shirtSize
          )
            .then((sent) => {
              if (sent && registration?.id) {
                markEmailSent(registration.id).catch(console.error);
              }
            })
            .catch(console.error);

          return { success: true, ticketHash, registration };
        } catch (error: any) {
          // If the email is already in local DB, it's likely a duplicate — still return the ticket
          if (error?.message?.includes("duplicate key") || error?.code === "23505") {
            return { success: true, ticketHash, registration: null };
          }
          console.error("Failed to create local registration:", error);
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Falha ao salvar inscrição. Tente novamente.",
          });
        }
      }),

    verify: publicProcedure
      .input(z.object({ hash: z.string() }))
      .query(async ({ input }) => {
        const registration = await getRegistrationByHash(input.hash);
        if (!registration) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Ingresso não encontrado." });
        }
        return registration;
      }),

    confirm: adminProcedure
      .input(
        z.object({
          hash: z.string().optional(),
          id: z.number().optional(),
          cpf: z.string().optional(),
          type: z.enum(["morning", "afternoon", "workshop"]).default("morning"),
        })
      )
      .mutation(async ({ input }) => {
        try {
          if (input.hash) {
            const res = await confirmAttendance(input.hash, input.type);
            if (!res) {
              throw new TRPCError({ code: "NOT_FOUND", message: "Inscrição não encontrada com este hash." });
            }
            return { success: true, registration: res };
          } else if (input.id) {
            const res = await confirmAttendanceById(input.id, input.type);
            if (!res) {
              throw new TRPCError({ code: "NOT_FOUND", message: "Inscrição não encontrada com este ID." });
            }
            return { success: true, registration: res };
          } else if (input.cpf) {
            const res = await confirmAttendanceByCpf(input.cpf, input.type);
            if (!res) {
              throw new TRPCError({ code: "NOT_FOUND", message: "Inscrição não encontrada com este CPF." });
            }
            return { success: true, registration: res };
          } else {
            throw new TRPCError({ code: "BAD_REQUEST", message: "ID, Hash ou CPF é obrigatório." });
          }
        } catch (error: any) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: error.message || "Erro ao confirmar credenciamento.",
          });
        }
      }),

    list: adminProcedure.query(async ({ ctx }) => {
      try {
        const list = await getRegistrations();
        const isSysadmin = ctx.user.role === "sysadmin";
        const isAdmin = ctx.user.role === "admin";
        const hasFullAccess = isSysadmin || isAdmin;

        return list.map((r) => ({
          ...r,
          ticketHash: hasFullAccess ? r.ticketHash : "••••••••••••",
          email: hasFullAccess ? r.email : "••••••••••••",
          cpf: hasFullAccess ? r.cpf : "••••••••••••",
          phone: hasFullAccess ? r.phone : "••••••••••••",
        }));
      } catch {
        return [];
      }
    }),

    stats: publicProcedure.query(async () => {
      try {
        return await getRegistrationStats();
      } catch {
        return { total: 0, byLevel: { beginner: 0, intermediate: 0, advanced: 0 }, withShirt: 0 };
      }
    }),
  }),

  // ─── Sponsors ───────────────────────────────────────────────────────────────

  sponsor: router({
    list: publicProcedure
      .input(z.object({ category: z.enum(["platinum", "gold", "silver"]).optional() }).optional())
      .query(async ({ input }) => {
        try {
          return await getSponsors(input?.category);
        } catch {
          return [];
        }
      }),

    byCategory: publicProcedure.query(async () => {
      try {
        const sponsors = await getSponsors();
        return {
          platinum: sponsors.filter((s: any) => s.category === "platinum"),
          gold: sponsors.filter((s: any) => s.category === "gold"),
          silver: sponsors.filter((s: any) => s.category === "silver"),
        };
      } catch {
        return { platinum: [], gold: [], silver: [] };
      }
    }),
  }),

  // ─── Metrics ────────────────────────────────────────────────────────────────

  metrics: router({
    list: publicProcedure.query(async () => {
      try {
        return await getEventMetrics();
      } catch {
        return [];
      }
    }),

    summary: publicProcedure.query(async () => {
      try {
        const metrics = await getEventMetrics();
        const summary: Record<string, string> = {};
        metrics.forEach((m) => { summary[m.metricType] = m.metricValue; });

        let stats = { total: 0, withShirt: 0 };
        try {
          stats = await getRegistrationStats();
        } catch (e) {
          console.error("[Metrics Router] Failed to load registration stats:", e);
        }

        return {
          visitors: summary["visitors"] || "350+",
          impressions: summary["impressions"] || "15K+",
          socialReach: summary["social_reach"] || "25K+",
          mediaCoverage: summary["media_coverage"] || "8+",
          registrations: stats.total > 0 ? String(stats.total) : (summary["registrations"] || "0"),
          shirtRegistrations: stats.withShirt,
        };
      } catch {
        return { visitors: "350+", impressions: "15K+", socialReach: "25K+", mediaCoverage: "8+", registrations: "0", shirtRegistrations: 0 };
      }
    }),
  }),

  // ─── Carousel (público para leitura) ────────────────────────────────────────

  carousel: router({
    list: publicProcedure
      .input(z.object({ page: z.string().optional() }).optional())
      .query(async ({ input }) => {
        try {
          return await getActiveCarouselSlides(input?.page ?? "home");
        } catch {
          return [];
        }
      }),
  }),

  // ─── Logs públicos para gravação a partir do front-end ──────────────────

  logs: router({
    create: publicProcedure
      .input(
        z.object({
          level: z.enum(["error", "warn", "info"]),
          message: z.string(),
          stack: z.string().optional(),
          context: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        await createLog(input.level, "client", input.message, input.stack ?? null, input.context ?? null);
        return { success: true };
      }),
  }),

  publicSettings: router({
    get: publicProcedure
      .input(z.object({ key: z.string() }))
      .query(async ({ input }) => {
        // Apenas configurações não sensíveis são acessíveis publicamente
        const publicKeys = [
          'shirt_enabled',
          'shirt_image_url',
          'ticket_limit',
          'tickets_sold_override',
          'page_home_active',
          'page_agenda_active',
          'page_registration_active',
          'page_sponsors_active',
          'page_organizacao_active'
        ];
        if (!publicKeys.includes(input.key)) return null;
        try {
          return await getSiteSetting(input.key);
        } catch {
          return null;
        }
      }),
  }),

  // ─── Admin (admin + sysadmin) ────────────────────────────────────────────────

  admin: router({
    // Configurações do site
    settings: router({
      list: adminProcedure.query(async () => {
        return await getSiteSettings();
      }),

      get: adminProcedure
        .input(z.object({ key: z.string() }))
        .query(async ({ input }) => {
          return await getSiteSetting(input.key);
        }),

      update: adminProcedure
        .input(z.object({ key: z.string(), value: z.string(), description: z.string().optional() }))
        .mutation(async ({ input }) => {
          return await upsertSiteSetting(input.key, input.value, input.description);
        }),
    }),

    // Gerenciamento do carrossel
    carousel: router({
      list: adminProcedure.query(async () => {
        return await getCarouselSlides();
      }),

      upsert: adminProcedure
        .input(
          z.object({
            id: z.number().optional(),
            imageUrl: z.string().url("URL da imagem inválida"),
            title: z.string().min(1, "Título obrigatório"),
            subtitle: z.string().optional(),
            sortOrder: z.number().default(0),
            isActive: z.boolean().default(true),
            page: z.string().default("home"),
          })
        )
        .mutation(async ({ input }) => {
          return await upsertCarouselSlide({
            id: input.id,
            imageUrl: input.imageUrl,
            title: input.title,
            subtitle: input.subtitle ?? null,
            sortOrder: input.sortOrder,
            isActive: input.isActive,
            page: input.page,
          });
        }),

      delete: adminProcedure
        .input(z.object({ id: z.number() }))
        .mutation(async ({ input }) => {
          await deleteCarouselSlide(input.id);
          return { success: true };
        }),

      reorder: adminProcedure
        .input(
          z.array(
            z.object({
              id: z.number(),
              sortOrder: z.number(),
            })
          )
        )
        .mutation(async ({ input }) => {
          await reorderCarouselSlides(input);
          return { success: true };
        }),
    }),

    // Inscrições
    registrations: router({
      list: adminProcedure.query(async ({ ctx }) => {
        const list = await getRegistrations();
        const hasFullAccess = ctx.user.role === "admin" || ctx.user.role === "sysadmin";
        return list.map((r) => ({
          ...r,
          ticketHash: hasFullAccess ? r.ticketHash : "••••••••••••",
        }));
      }),

      stats: adminProcedure.query(async () => {
        return await getRegistrationStats();
      }),
    }),

    // Métricas
    metrics: router({
      update: adminProcedure
        .input(z.object({ metricType: z.string(), metricValue: z.string() }))
        .mutation(async ({ input }) => {
          return await updateEventMetric(input.metricType, input.metricValue);
        }),
    }),

    // Logs auditoria
    logs: router({
      list: adminProcedure.query(async () => {
        return await getLogs();
      }),
    }),

    // Gerenciamento de permissões de usuários (acessível por admins e sysadmins)
    users: router({
      list: adminProcedure.query(async () => {
        return await getAllUsers();
      }),
      updatePermissions: adminProcedure
        .input(
          z.object({
            userId: z.number(),
            canRegister: z.boolean(),
            canRequestShirt: z.boolean(),
            canViewAgenda: z.boolean(),
          })
        )
        .mutation(async ({ input }) => {
          await updateUserPermissions(input.userId, {
            canRegister: input.canRegister,
            canRequestShirt: input.canRequestShirt,
            canViewAgenda: input.canViewAgenda,
          });
          return { success: true };
        }),
    }),
  }),

  // ─── Sysadmin (somente sysadmin) ─────────────────────────────────────────────

  sysadmin: router({
    // Gerenciamento de usuários
    users: router({
      list: sysadminProcedure.query(async () => {
        return await getAllUsers();
      }),

      create: sysadminProcedure
        .input(
          z.object({
            name: z.string().min(1, "Nome é obrigatório"),
            email: z.string().email("E-mail inválido"),
            password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres"),
            role: z.enum(["user", "admin", "sysadmin"]),
          })
        )
        .mutation(async ({ input }) => {
          const passwordHash = hashPassword(input.password);
          return await createUser({
            name: input.name,
            email: input.email,
            passwordHash,
            role: input.role,
          });
        }),

      updateRole: sysadminProcedure
        .input(
          z.object({
            userId: z.number(),
            role: z.enum(["user", "admin", "sysadmin"]),
          })
        )
        .mutation(async ({ input }) => {
          await updateUserRole(input.userId, input.role);
          return { success: true };
        }),
    }),

    // Info do sistema
    system: router({
      info: sysadminProcedure.query(async () => {
        return {
          nodeVersion: process.version,
          platform: process.platform,
          uptime: process.uptime(),
          memoryUsage: process.memoryUsage(),
          env: process.env.NODE_ENV,
        };
      }),
    }),
  }),
});

export type AppRouter = typeof appRouter;
