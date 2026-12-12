// Gera sitemap.xml a partir de products.js. Uso (na pasta do site): node tools/gerar-sitemap.js
const fs = require('fs');
global.window = {};
eval(fs.readFileSync('products.js', 'utf8'));
eval(fs.readFileSync('config.js', 'utf8'));
const site = window.CATALOG_CONFIG.site;
const hoje = new Date().toISOString().slice(0, 10);
const urls = [`${site}/`, ...window.PRODUCTS.map((p) => `${site}/produto.html?id=${p.id}`)];
const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  urls.map((u) => `  <url><loc>${u.replace(/&/g, '&amp;')}</loc><lastmod>${hoje}</lastmod></url>`).join('\n') + '\n</urlset>\n';
fs.writeFileSync('sitemap.xml', xml);
console.log(`sitemap.xml gerado com ${urls.length} páginas.`);
