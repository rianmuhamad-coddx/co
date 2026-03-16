const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const PROJECTS_DIR = path.join(__dirname, 'public', 'projects');
const META_FILE = path.join(__dirname, 'data', 'meta.json');

function getProjects() {
  let meta = {};
  if (fs.existsSync(META_FILE)) {
    try { meta = JSON.parse(fs.readFileSync(META_FILE, 'utf-8')); } catch {}
  }
  if (!fs.existsSync(PROJECTS_DIR)) return [];
  return fs.readdirSync(PROJECTS_DIR)
    .filter(f => f.endsWith('.html'))
    .map(f => {
      const name = f.replace('.html', '');
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const m = meta[name] || {};
      return {
        file: f,
        name: m.name || name.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()),
        slug,
        url: `/view/${slug}`,
        description: m.description || '',
        tags: m.tags || [],
        color: m.color || null,
        featured: m.featured || false,
      };
    })
    .sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
}

// ── Block /projects/ SEBELUM static middleware ─────────
app.get('/projects/:file', (req, res) => res.status(403).send('403 Forbidden'));

// Static files (hanya index.html, css, js publik lainnya)
app.use(express.static(path.join(__dirname, 'public'), { index: 'index.html' }));

// API — tidak expose nama file asli
app.get('/api/projects', (req, res) => {
  const projects = getProjects().map(({ file, ...safe }) => safe);
  res.json(projects);
});

// Proxy: /view/:slug → serve file asli tanpa expose nama file
app.get('/view/:slug', (req, res) => {
  const project = getProjects().find(p => p.slug === req.params.slug);
  if (!project) {
    return res.status(404).send(`<!DOCTYPE html><html><head><title>404</title>
    <style>body{font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;background:#0a0a0b;color:#f2ede6;}.w{text-align:center;}h1{font-size:5rem;margin:0;font-family:Georgia,serif;}p{opacity:.4;margin:8px 0 24px;}a{color:#e63329;text-decoration:none;font-size:.9rem;}</style></head>
    <body><div class="w"><h1>404</h1><p>Project tidak ditemukan</p><a href="/">← Kembali ke Coddx</a></div></body></html>`);
  }
  res.sendFile(path.join(PROJECTS_DIR, project.file));
});

if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => {
    console.log(`✦ Coddx → http://localhost:${PORT}`);
  });
}

module.exports = app;
