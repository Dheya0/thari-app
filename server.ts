import express from "express";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { createServer as createViteServer } from "vite";
import helmet from "helmet";

export function createApp() {
  const app = express();

  const isProduction = process.env.NODE_ENV === 'production';

  // Body parser limit
  app.use(express.json({ limit: '64kb' }));

  // Helmet + Security headers
  app.use(helmet({
    contentSecurityPolicy: false, // handled manually via nonce middleware
    crossOriginEmbedderPolicy: false
  }));

  // Additional security headers
  app.use(helmet.hsts({ maxAge: 31536000, includeSubDomains: true, preload: true }));
  app.use(helmet.frameguard({ action: 'deny' }));
  app.use(helmet.noSniff());
  app.use(helmet.referrerPolicy({ policy: 'no-referrer' }));

  // Nonce generation middleware for CSP
  const generateNonce = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const nonce = crypto.randomBytes(16).toString('base64');
    res.locals.cspNonce = nonce;
    
    // Strictly secure, offline-compatible, and asset-restricted CSP in production/test.
    // In development, we omit CSP to allow the Vite dev server and its live preview iframe to function without script/style injection blockages.
    const isProd = process.env.NODE_ENV === 'production' || process.env.NODE_ENV === 'test';
    if (isProd) {
      const csp = [
        `default-src 'self'`,
        `script-src 'self' 'nonce-${nonce}'`,
        `style-src 'self' 'nonce-${nonce}'`,
        `font-src 'self' data:`,
        `img-src 'self' data: blob:`,
        `connect-src 'self'`
      ].join('; ');
      res.setHeader('Content-Security-Policy', csp);
    }
    next();
  };

  app.use(generateNonce);

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  return app;
}

async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';
  const app = createApp();
  const PORT = 3000;

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });

    app.use(async (req: any, res: any, next: any) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      if (req.method === 'GET' && (req.headers.accept?.includes('text/html') || req.path === '/' || !req.path.includes('.'))) {
        try {
          const templatePath = path.resolve(process.cwd(), 'index.html');
          let template = fs.readFileSync(templatePath, 'utf-8');
          const nonce = res.locals.cspNonce || '';
          template = template.replace(/%CSP_NONCE%/g, nonce);
          let html = await vite.transformIndexHtml(req.originalUrl, template);
          html = html
            .replace(/<script\b(?![^>]*\bnonce=)/gi, `<script nonce="${nonce}"`)
            .replace(/<style\b(?![^>]*\bnonce=)/gi, `<style nonce="${nonce}"`);
          return res.status(200).set({ 'Content-Type': 'text/html' }).send(html);
        } catch (e: any) {
          vite.ssrFixStacktrace(e);
          return next(e);
        }
      }
      return next();
    });

    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath, {
      index: false,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('sw.js')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
          res.setHeader('Service-Worker-Allowed', '/');
        } else if (filePath.includes('/assets/') || filePath.includes('\\assets\\')) {
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (filePath.endsWith('manifest.json')) {
          res.setHeader('Cache-Control', 'public, max-age=3600');
        }
      }
    }));
    app.get('*all', (req: any, res: any) => {
      const indexPath = path.join(distPath, 'index.html');
      fs.readFile(indexPath, 'utf8', (err, htmlData) => {
        if (err) {
          return res.status(500).send('Error loading app');
        }
        const nonce = res.locals.cspNonce || '';
        // الاستبدال + حقن nonce في وسوم script/style التي لم تحصل عليه بعد
        // (مهم بعد أن يزيل postbuild العنصر النائب من النسخة المبنية للنشر الثابت)
        const injectedHtml = htmlData
          .replace(/%CSP_NONCE%/g, nonce)
          .replace(/<script\b(?![^>]*\bnonce=)/gi, `<script nonce="${nonce}"`)
          .replace(/<style\b(?![^>]*\bnonce=)/gi, `<style nonce="${nonce}"`);
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
        res.send(injectedHtml);
      });
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT} [Production mode: ${isProduction}]`);
  });
}

if (process.env.NODE_ENV !== 'test') {
  startServer();
}
