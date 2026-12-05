const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const db = new Database(path.join(__dirname, '..', 'ehetnet.db'));
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));

const seedPath = path.join(__dirname, '..', '..', 'docs', 'contracts', 'P4.seed.json');
const seedRaw = fs.readFileSync(seedPath, 'utf8').replace(/^\uFEFF/, '');
const seed = JSON.parse(seedRaw);

const insContact = db.prepare(`INSERT INTO support_contact
  (id, office_name, category, contact_method) VALUES (@id, @office_name, @category, @contact_method)`);
for (const c of seed.support_contacts) insContact.run(c);

const insContent = db.prepare(`INSERT INTO content_item
  (id, section, slug, title, body_rich, category, audience, status, cta_target,
   support_contact_id, published_at, valid_from, valid_to)
  VALUES (@id, @section, @slug, @title, @body_rich, @category, @audience, 'PUBLISHED',
          @cta_target, @support_contact_id, @valid_from, @valid_from, @valid_to)`);

for (const it of seed.content) {
  insContent.run({
    id: 'c-' + it.slug,
    section: it.section,
    slug: it.slug,
    title: it.title,
    body_rich: it.body_rich,
    category: it.category,
    audience: it.audience || 'ALL',
    cta_target: it.cta_target || null,
    support_contact_id: it.support_contact_id || null,
    valid_from: it.valid_from || null,
    valid_to: it.valid_to || null
  });
}

console.log(`Seeded ${seed.content.length} content items, ${seed.support_contacts.length} contacts.`);
