import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const staticDir = __dirname;
const blockedPaths = new Set(['/server.js', '/package.json', '/metadata.json', '/tsconfig.json', '/vite.config.ts', '/bun.lock']);

app.use((req, res, next) => {
  const reqPath = req.path;
  if (reqPath.startsWith('/.') || reqPath.startsWith('/src/') || reqPath.startsWith('/node_modules/') || blockedPaths.has(reqPath)) {
    return res.status(404).end();
  }
  next();
});

const setAssetHeaders = (res, filePath) => {
  if (/\.(html|js|css|json)$/i.test(filePath)) {
    res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  }
};

app.use(express.static(path.join(staticDir, 'public'), { dotfiles: 'deny', setHeaders: setAssetHeaders }));
app.use(express.static(staticDir, { extensions: ['html'], dotfiles: 'deny', setHeaders: setAssetHeaders }));

app.get('*', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  res.sendFile(path.join(staticDir, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Space Science Club Digital Interface running at http://${HOST}:${PORT}`);
});
