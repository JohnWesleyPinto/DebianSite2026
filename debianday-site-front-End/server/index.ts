import express from "express";
import { createServer } from "http";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import multer from "multer";
import * as trpcExpress from "@trpc/server/adapters/express";
import cookieParser from "cookie"; // package.json has 'cookie'
import * as jose from "jose";
import dotenv from "dotenv";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import { getDb, getUserByEmail, seedDefaultUsers } from "./db";
import { storagePut } from "./storage";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// JWT Secret Key (min 256-bit secure key)
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "default-secret-key-that-is-extremely-long-and-secure-for-debianday-jp-2026"
);

async function startServer() {
  const app = express();
  const server = createServer(app);

  const staticPath =
    process.env.NODE_ENV === "production"
      ? path.resolve(__dirname, "public")
      : path.resolve(__dirname, "..", "dist", "public");

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Multer file upload setup with 5MB limit
  const upload = multer({
    limits: { fileSize: 5 * 1024 * 1024 },
  });

  app.post("/api/upload", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "Nenhum arquivo enviado" });
      }

      const { originalname, buffer, mimetype } = req.file;

      try {
        // Attempt upload using Forge Storage Putting
        const result = await storagePut(originalname, buffer, mimetype);
        return res.json({ url: result.url });
      } catch (storageError) {
        // Local Fallback: Write directly to Express static folder
        console.warn("[Upload Fallback] S3 puts not configured or failed, saving locally...", storageError);

        const uploadsDir = path.join(staticPath, "uploads");
        if (!fs.existsSync(uploadsDir)) {
          fs.mkdirSync(uploadsDir, { recursive: true });
        }

        const hash = Math.random().toString(36).substring(2, 10);
        const ext = path.extname(originalname);
        const name = path.basename(originalname, ext);
        const filename = `${name}_${hash}${ext}`;
        const filePath = path.join(uploadsDir, filename);

        // Also write in client public/uploads if in dev so that Vite doesn't overwrite it on clean rebundles
        if (process.env.NODE_ENV !== "production") {
          const clientUploadsDir = path.resolve(__dirname, "..", "client", "public", "uploads");
          if (!fs.existsSync(clientUploadsDir)) {
            fs.mkdirSync(clientUploadsDir, { recursive: true });
          }
          fs.writeFileSync(path.join(clientUploadsDir, filename), buffer);
        }

        fs.writeFileSync(filePath, buffer);
        return res.json({ url: `/uploads/${filename}` });
      }
    } catch (err: any) {
      console.error("[Upload Error]:", err);
      return res.status(500).json({ error: err.message });
    }
  });

  // Seed default admin/sysadmin users
  await getDb();
  await seedDefaultUsers();

  // Create tRPC context with session parsing from Cookies
  const createContext = async ({
    req,
    res,
  }: trpcExpress.CreateExpressContextOptions) => {
    let user: any = null;

    try {
      const cookies = cookieParser.parse(req.headers.cookie || "");
      const token = cookies[COOKIE_NAME];

      if (token) {
        const { payload } = await jose.jwtVerify(token, JWT_SECRET);
        if (payload && typeof payload.email === "string") {
          // Fetch freshest user info from DB
          const dbUser = await getUserByEmail(payload.email);
          if (dbUser) {
            user = {
              id: dbUser.id,
              name: dbUser.name,
              email: dbUser.email,
              role: dbUser.role,
              canRegister: dbUser.canRegister,
              canRequestShirt: dbUser.canRequestShirt,
              canViewAgenda: dbUser.canViewAgenda,
            };
          }
        }
      }
    } catch (err) {
      // Session expired or invalid
    }

    return {
      req,
      res,
      user,
    };
  };

  // Register tRPC Router
  app.use(
    "/api/trpc",
    trpcExpress.createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );

  app.use(express.static(staticPath));

  // Handle client-side routing - serve index.html with Dynamic SEO Metadata (SSR Pre-rendering)
  interface SeoMeta {
    title: string;
    description: string;
    url: string;
    image: string;
    jsonLd?: string;
  }

  function getSeoMetadata(pathname: string): SeoMeta {
    const domain = process.env.DOMAIN || "https://debiandayjp.com.br";
    const defaultTitle = "Debian Day JP";
    const defaultDesc = "Celebração oficial dos 32 anos do Projeto Debian em João Pessoa - PB. Junte-se a nós em 14 e 15 de agosto para palestras, workshops e networking com a comunidade de Software Livre.";
    const defaultImage = "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80";

    const eventJsonLd = {
      "@context": "https://schema.org",
      "@type": "Event",
      "name": "Debian Day João Pessoa 2026",
      "startDate": "2026-08-14T08:00:00-03:00",
      "endDate": "2026-08-15T18:00:00-03:00",
      "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
      "eventStatus": "https://schema.org/EventScheduled",
      "location": {
        "@type": "Place",
        "name": "UNIESP Centro Universitário",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "Rodovia BR-230, Km 14, s/n - Cabedelo",
          "addressLocality": "João Pessoa",
          "addressRegion": "PB",
          "postalCode": "58030-000",
          "addressCountry": "BR"
        }
      },
      "image": [defaultImage],
      "description": defaultDesc,
      "organizer": {
        "@type": "Organization",
        "name": "Comunidade Debian Brasil & Debian Paraíba",
        "url": "https://debiandayjp.com.br"
      },
      "offers": {
        "@type": "Offer",
        "url": `${domain}/registration`,
        "price": "0",
        "priceCurrency": "BRL",
        "availability": "https://schema.org/InStock",
        "validFrom": "2026-05-01"
      }
    };

    switch (pathname) {
      case "/agenda":
        return {
          title: "Programação em breve — Debian Day JP 2026",
          description: "Confira a grade completa de palestras, workshops de instalação e oficinas técnicas gratuitas programadas para o Debian Day João Pessoa.",
          url: `${domain}/agenda`,
          image: defaultImage,
        };
      case "/patrocinadores":
        return {
          title: "Patrocinadores e Apoiadores — Debian Day JP 2026",
          description: "Conheça as empresas e instituições parceiras que acreditam na força da comunidade e impulsionam o Software Livre em João Pessoa.",
          url: `${domain}/patrocinadores`,
          image: defaultImage,
        };
      case "/organizacao":
        return {
          title: "Comitê Organizador — Debian Day JP 2026",
          description: "Saiba quem são os organizadores, voluntários e grupos comunitários que estão organizando o Debian Day João Pessoa 2026.",
          url: `${domain}/organizacao`,
          image: defaultImage,
        };
      case "/registration":
        return {
          title: "Inscrição Gratuita — Debian Day JP 2026",
          description: "Garanta já o seu ingresso gratuito para o Debian Day João Pessoa 2026. Vagas limitadas para palestras e workshops.",
          url: `${domain}/registration`,
          image: defaultImage,
          jsonLd: JSON.stringify(eventJsonLd)
        };
      case "/privacidade":
        return {
          title: "Política de Privacidade (LGPD) — Debian Day JP 2026",
          description: "Política de Privacidade em conformidade com a Lei Geral de Proteção de Dados (LGPD) do Brasil para o Debian Day João Pessoa.",
          url: `${domain}/privacidade`,
          image: defaultImage,
        };
      case "/":
      default:
        return {
          title: defaultTitle,
          description: defaultDesc,
          url: domain,
          image: defaultImage,
          jsonLd: JSON.stringify(eventJsonLd)
        };
    }
  }

  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/")) {
      return next();
    }

    const indexPath = path.join(staticPath, "index.html");

    fs.readFile(indexPath, "utf-8", (err, html) => {
      if (err) {
        return res.sendFile(indexPath);
      }

      const meta = getSeoMetadata(req.path);
      const seoTags = `
        <title>${meta.title}</title>
        <meta name="description" content="${meta.description}" />
        <meta name="keywords" content="debian, debian day, joão pessoa, software livre, linux, paraíba, tecnologia, uniesp, evento gratuito" />
        <meta name="robots" content="index, follow" />
        <!-- OpenGraph / Facebook -->
        <meta property="og:type" content="website" />
        <meta property="og:url" content="${meta.url}" />
        <meta property="og:title" content="${meta.title}" />
        <meta property="og:description" content="${meta.description}" />
        <meta property="og:image" content="${meta.image}" />
        <!-- Twitter Cards -->
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content="${meta.url}" />
        <meta name="twitter:title" content="${meta.title}" />
        <meta name="twitter:description" content="${meta.description}" />
        <meta name="twitter:image" content="${meta.image}" />
        <!-- Structured JSON-LD Data -->
        ${meta.jsonLd ? '<script type="application/ld+json">' + meta.jsonLd + '</script>' : ""}
      `;

      const modifiedHtml = html.replace(/<title>[^<]*<\/title>/i, seoTags);
      res.send(modifiedHtml);
    });
  });

  const port = process.env.PORT || 3000;

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
