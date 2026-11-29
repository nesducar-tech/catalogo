// Página de un producto para la vista previa de WhatsApp (foto + nombre + precio).
// WhatsApp lee las etiquetas og:*; las personas son enviadas al catálogo por JS.
// Sin <meta refresh>: el robot de WhatsApp lo sigue y pierde la vista previa.
const SUPABASE_URL = "https://atmcwguttqivgiqvqxsq.supabase.co";
// Clave anon: es pública por diseño (la misma de config.js)
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF0bWN3Z3V0dHFpdmdpcXZxeHNxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQzMjYzOTMsImV4cCI6MjEwOTkwMjM5M30.vMycfLvNKWNi3Oh7nsfDnaNvCOYc-96emLh_oHvWyOw";
const MONEDA = "Gs.";

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

module.exports = async function handler(req, res) {
  const id = String(req.query.id || "");
  const destino = /^[0-9a-f-]{36}$/i.test(id) ? `/#p-${id}` : "/";
  let p = null;
  if (destino !== "/") {
    try {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/products?id=eq.${id}&select=name,price,description,image_url`, {
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }
      });
      if (r.ok) p = (await r.json())[0] || null;
    } catch {}
  }
  const titulo = p ? `${p.name} · ${MONEDA} ${Number(p.price).toLocaleString("es-PY")}` : "ZIVI · Catálogo";
  const desc = p?.description || "Catálogo ZIVI";
  const img = p?.image_url || "";
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "public, max-age=300");
  res.status(200).send(`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titulo)}</title>
<meta property="og:type" content="product">
<meta property="og:site_name" content="ZIVI">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(desc)}">
${img ? `<meta property="og:image" content="${esc(img)}">` : ""}
<meta name="twitter:card" content="summary_large_image">
</head><body><script>location.replace(${JSON.stringify(destino)})</script>
<a href="${esc(destino)}">Ver en el catálogo</a></body></html>`);
}
