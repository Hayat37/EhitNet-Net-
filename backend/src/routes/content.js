const express = require('express');
const router = express.Router();
const Database = require('better-sqlite3');
const path = require('path');
const db = new Database(path.join(__dirname, '..', '..', 'ehetnet.db'));

const VISIBLE = `status = 'PUBLISHED'
  AND (valid_from IS NULL OR valid_from <= datetime('now'))
  AND (valid_to   IS NULL OR valid_to   >  datetime('now'))`;

router.get('/content', (req, res) => {
  const { section, category } = req.query;
  let sql = `SELECT id, slug, title, category, audience, cta_target, published_at, valid_to
             FROM content_item WHERE ${VISIBLE}`;
  const p = [];
  if (section)  { sql += ' AND section = ?';  p.push(section); }
  if (category) { sql += ' AND category = ?'; p.push(category); }
  res.json(db.prepare(sql).all(...p));
});

router.get('/content/:slug', (req, res) => {
  const row = db.prepare(`SELECT * FROM content_item WHERE slug = ? AND ${VISIBLE}`).get(req.params.slug);
  if (!row) return res.status(404).json({ error: 'not_found' });
  if (row.support_contact_id) {
    row.support_contact = db.prepare(
      'SELECT id, office_name, category, contact_method FROM support_contact WHERE id = ? AND active = 1'
    ).get(row.support_contact_id) || null;
  }
  res.json(row);
});

router.get('/support-contacts', (req, res) => {
  const { category } = req.query;
  let sql = 'SELECT id, office_name, category, contact_method FROM support_contact WHERE active = 1';
  const p = [];
  if (category) { sql += ' AND category = ?'; p.push(category); }
  res.json(db.prepare(sql).all(...p));
});

const ADMIN_TOKEN = process.env.ADMIN_TOKEN || 'hackathon-dev-token';
function requireAdmin(req, res, next) {
  if (req.headers['x-admin-token'] !== ADMIN_TOKEN) return res.status(403).json({ error: 'forbidden' });
  next();
}
function audit(action, entity_type, entity_id) {
  console.log(`[AUDIT] ${new Date().toISOString()} ${action} ${entity_type}:${entity_id}`);
}

router.get('/admin/content', requireAdmin, (req, res) => {
  const { status } = req.query;
  const sql = status
    ? 'SELECT * FROM content_item WHERE status = ? ORDER BY created_at DESC'
    : 'SELECT * FROM content_item ORDER BY created_at DESC';
  res.json(db.prepare(sql).all(...(status ? [status] : [])));
});

router.post('/admin/content', requireAdmin, (req, res) => {
  const { section, slug, title, body_rich, category, audience, cta_target, support_contact_id } = req.body;
  if (!section || !slug || !title || !body_rich || !category)
    return res.status(400).json({ error: 'missing_fields' });
  const id = 'c-' + slug;
  try {
    db.prepare(`INSERT INTO content_item
      (id, section, slug, title, body_rich, category, audience, cta_target, support_contact_id)
      VALUES (?,?,?,?,?,?,?,?,?)`)
      .run(id, section, slug, title, body_rich, category, audience || 'ALL', cta_target || null, support_contact_id || null);
    audit('content.create', 'content_item', id);
    res.json({ id, status: 'DRAFT' });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.post('/admin/content/:id/submit', requireAdmin, (req, res) => {
  const r = db.prepare(`UPDATE content_item SET status='IN_REVIEW' WHERE id=? AND status='DRAFT'`).run(req.params.id);
  if (!r.changes) return res.status(400).json({ error: 'invalid_transition' });
  audit('content.submit', 'content_item', req.params.id);
  res.json({ ok: true, status: 'IN_REVIEW' });
});

router.post('/admin/content/:id/publish', requireAdmin, (req, res) => {
  const r = db.prepare(`UPDATE content_item SET status='PUBLISHED', published_at=datetime('now')
                        WHERE id=? AND status='IN_REVIEW'`).run(req.params.id);
  if (!r.changes) return res.status(400).json({ error: 'invalid_transition' });
  audit('content.publish', 'content_item', req.params.id);
  res.json({ ok: true, status: 'PUBLISHED' });
});

router.post('/admin/content/:id/archive', requireAdmin, (req, res) => {
  db.prepare(`UPDATE content_item SET status='ARCHIVED' WHERE id=?`).run(req.params.id);
  audit('content.archive', 'content_item', req.params.id);
  res.json({ ok: true, status: 'ARCHIVED' });
});

router.post('/admin/support-contacts', requireAdmin, (req, res) => {
  const { office_name, category, contact_method } = req.body;
  if (!office_name || !category || !contact_method) return res.status(400).json({ error: 'missing_fields' });
  const id = 'sc-' + Date.now();
  db.prepare(`INSERT INTO support_contact (id, office_name, category, contact_method) VALUES (?,?,?,?)`)
    .run(id, office_name, category, contact_method);
  audit('support_contact.create', 'support_contact', id);
  res.json({ id });
});

router.patch('/admin/support-contacts/:id', requireAdmin, (req, res) => {
  const { office_name, category, contact_method, active } = req.body;
  db.prepare(`UPDATE support_contact
              SET office_name=COALESCE(?,office_name),
                  category=COALESCE(?,category),
                  contact_method=COALESCE(?,contact_method),
                  active=COALESCE(?,active)
              WHERE id=?`)
    .run(office_name, category, contact_method, active, req.params.id);
  audit('support_contact.update', 'support_contact', req.params.id);
  res.json({ ok: true });
});

module.exports = router;