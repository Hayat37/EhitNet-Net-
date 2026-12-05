DROP TABLE IF EXISTS content_item;
DROP TABLE IF EXISTS support_contact;

CREATE TABLE support_contact (
  id             TEXT PRIMARY KEY,
  office_name    TEXT NOT NULL,
  category       TEXT NOT NULL,
  contact_method TEXT NOT NULL,
  owner_user_id  TEXT,
  active         INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE content_item (
  id                 TEXT PRIMARY KEY,
  section            TEXT NOT NULL CHECK (section IN ('FRESHMAN_HUB','SUPPORT_GUIDE')),
  slug               TEXT NOT NULL UNIQUE,
  title              TEXT NOT NULL,
  body_rich          TEXT NOT NULL,
  category           TEXT NOT NULL,
  audience           TEXT NOT NULL DEFAULT 'ALL' CHECK (audience IN ('ALL','FRESHMAN')),
  status             TEXT NOT NULL DEFAULT 'DRAFT'
                     CHECK (status IN ('DRAFT','IN_REVIEW','PUBLISHED','ARCHIVED')),
  cta_target         TEXT,
  support_contact_id TEXT REFERENCES support_contact(id),
  published_at       TEXT,
  valid_from         TEXT,
  valid_to           TEXT,
  updated_by         TEXT,
  created_at         TEXT NOT NULL DEFAULT (datetime('now'))
);
