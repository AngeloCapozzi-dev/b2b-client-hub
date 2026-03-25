-- Script DDL per MySQL (Compatibile con versioni 5.7 e 8.0)
-- Adattato dallo schema Supabase (PostgreSQL)

CREATE DATABASE IF NOT EXISTS b2b_client_hub;
USE b2b_client_hub;

-- Tabella aziende (clienti e fornitori)
CREATE TABLE aziende (
  id CHAR(36) NOT NULL PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  tipo ENUM('cliente', 'fornitore', 'entrambi') NOT NULL DEFAULT 'cliente',
  indirizzo VARCHAR(255),
  citta VARCHAR(100),
  cap VARCHAR(10),
  provincia VARCHAR(5),
  telefono VARCHAR(20),
  email VARCHAR(255),
  sito_web VARCHAR(255),
  note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabella contatti (persone referenti di un'azienda)
CREATE TABLE contatti (
  id CHAR(36) NOT NULL PRIMARY KEY,
  azienda_id CHAR(36) NOT NULL,
  nome VARCHAR(100) NOT NULL,
  cognome VARCHAR(100) NOT NULL,
  ruolo VARCHAR(100),
  email VARCHAR(255),
  telefono VARCHAR(20),
  note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (azienda_id) REFERENCES aziende(id) ON DELETE CASCADE
);

-- Categorie prodotto
CREATE TABLE categorie_prodotto (
  id CHAR(36) NOT NULL PRIMARY KEY,
  nome VARCHAR(100) NOT NULL UNIQUE,
  descrizione TEXT
);

-- Prodotti
CREATE TABLE prodotti (
  id CHAR(36) NOT NULL PRIMARY KEY,
  categoria_id CHAR(36) NOT NULL,
  nome VARCHAR(255) NOT NULL,
  descrizione TEXT,
  codice VARCHAR(50) UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (categoria_id) REFERENCES categorie_prodotto(id) ON DELETE CASCADE
);

-- Fornitori-Categorie
CREATE TABLE fornitori_categorie (
  id CHAR(36) NOT NULL PRIMARY KEY,
  fornitore_id CHAR(36) NOT NULL,
  categoria_id CHAR(36) NOT NULL,
  UNIQUE(fornitore_id, categoria_id),
  FOREIGN KEY (fornitore_id) REFERENCES aziende(id) ON DELETE CASCADE,
  FOREIGN KEY (categoria_id) REFERENCES categorie_prodotto(id) ON DELETE CASCADE
);

-- Interessi clienti
CREATE TABLE interessi_clienti (
  id CHAR(36) NOT NULL PRIMARY KEY,
  cliente_id CHAR(36) NOT NULL,
  categoria_id CHAR(36) NOT NULL,
  UNIQUE(cliente_id, categoria_id),
  FOREIGN KEY (cliente_id) REFERENCES aziende(id) ON DELETE CASCADE,
  FOREIGN KEY (categoria_id) REFERENCES categorie_prodotto(id) ON DELETE CASCADE
);

-- Indici per performance
CREATE INDEX idx_contatti_azienda ON contatti(azienda_id);
CREATE INDEX idx_prodotti_categoria ON prodotti(categoria_id);
CREATE INDEX idx_interessi_cliente ON interessi_clienti(cliente_id);
CREATE INDEX idx_fornitori_cat_fornitore ON fornitori_categorie(fornitore_id);

-- Trigger per generare UUID automaticamente prima dell'inserimento (MySQL 5.7+ e 8.0)
DELIMITER //

CREATE TRIGGER before_insert_aziende BEFORE INSERT ON aziende FOR EACH ROW
BEGIN IF NEW.id IS NULL OR NEW.id = '' THEN SET NEW.id = UUID(); END IF; END;//

CREATE TRIGGER before_insert_contatti BEFORE INSERT ON contatti FOR EACH ROW
BEGIN IF NEW.id IS NULL OR NEW.id = '' THEN SET NEW.id = UUID(); END IF; END;//

CREATE TRIGGER before_insert_categorie BEFORE INSERT ON categorie_prodotto FOR EACH ROW
BEGIN IF NEW.id IS NULL OR NEW.id = '' THEN SET NEW.id = UUID(); END IF; END;//

CREATE TRIGGER before_insert_prodotti BEFORE INSERT ON prodotti FOR EACH ROW
BEGIN IF NEW.id IS NULL OR NEW.id = '' THEN SET NEW.id = UUID(); END IF; END;//

CREATE TRIGGER before_insert_fornitori_cat BEFORE INSERT ON fornitori_categorie FOR EACH ROW
BEGIN IF NEW.id IS NULL OR NEW.id = '' THEN SET NEW.id = UUID(); END IF; END;//

CREATE TRIGGER before_insert_interessi BEFORE INSERT ON interessi_clienti FOR EACH ROW
BEGIN IF NEW.id IS NULL OR NEW.id = '' THEN SET NEW.id = UUID(); END IF; END;//

-- Trigger per limitare max 2 categorie per fornitore
CREATE TRIGGER enforce_max_categorie_insert
BEFORE INSERT ON fornitori_categorie
FOR EACH ROW
BEGIN
  DECLARE cnt INT;
  SELECT COUNT(*) INTO cnt FROM fornitori_categorie WHERE fornitore_id = NEW.fornitore_id;
  IF cnt >= 2 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Un fornitore può avere al massimo 2 categorie di prodotto';
  END IF;
END;//

DELIMITER ;

-- ==========================================
-- DATI DI ESEMPIO (SAMPLE DATA)
-- ==========================================

-- Inserimento Categorie
INSERT INTO categorie_prodotto (id, nome, descrizione) VALUES
(UUID(), 'Elettronica', 'Componenti elettronici e gadget'),
(UUID(), 'Arredamento', 'Mobili e complementi d\'arredo ufficio'),
(UUID(), 'Cancelleria', 'Articoli da ufficio e carta'),
(UUID(), 'Servizi IT', 'Consulenza e sviluppo software');

-- Inserimento Aziende (Clienti e Fornitori)
INSERT INTO aziende (id, nome, tipo, citta, email) VALUES
('a1111111-1111-1111-1111-111111111111', 'Tech Solutions Srl', 'fornitore', 'Milano', 'info@techsolutions.it'),
('a2222222-2222-2222-2222-222222222222', 'Mobili Ufficio Rossi', 'fornitore', 'Torino', 'commerciale@rossimobili.it'),
('a3333333-3333-3333-3333-333333333333', 'Banca Valore', 'cliente', 'Roma', 'acquisti@bancavalore.it'),
('a4444444-4444-4444-4444-444444444444', 'Studio Legale Bianchi', 'cliente', 'Napoli', 'segreteria@bianchilegal.it'),
('a5555555-5555-5555-5555-555555555555', 'Global Trade SpA', 'entrambi', 'Firenze', 'contact@globaltrade.com');

-- Inserimento Contatti
INSERT INTO contatti (id, azienda_id, nome, cognome, ruolo, email) VALUES
(UUID(), 'a1111111-1111-1111-1111-111111111111', 'Marco', 'Verdi', 'Responsabile Tecnico', 'm.verdi@techsolutions.it'),
(UUID(), 'a1111111-1111-1111-1111-111111111111', 'Sara', 'Neri', 'Sales Manager', 's.neri@techsolutions.it'),
(UUID(), 'a3333333-3333-3333-3333-333333333333', 'Luigi', 'Gialli', 'Direttore Acquisti', 'l.gialli@bancavalore.it');

-- Inserimento Prodotti
INSERT INTO prodotti (id, categoria_id, nome, codice, descrizione) VALUES
(UUID(), (SELECT id FROM categorie_prodotto WHERE nome='Elettronica'), 'Laptop Pro 15', 'LT-001', 'Portatile ad alte prestazioni'),
(UUID(), (SELECT id FROM categorie_prodotto WHERE nome='Elettronica'), 'Monitor 27 UHD', 'MN-27', 'Monitor 4K professionale'),
(UUID(), (SELECT id FROM categorie_prodotto WHERE nome='Arredamento'), 'Scrivania Ergonomica', 'FUR-01', 'Scrivania regolabile in altezza');

-- Associazioni Fornitori-Categorie (Max 2 per fornitore)
INSERT INTO fornitori_categorie (fornitore_id, categoria_id) VALUES
('a1111111-1111-1111-1111-111111111111', (SELECT id FROM categorie_prodotto WHERE nome='Elettronica')),
('a1111111-1111-1111-1111-111111111111', (SELECT id FROM categorie_prodotto WHERE nome='Servizi IT')),
('a2222222-2222-2222-2222-222222222222', (SELECT id FROM categorie_prodotto WHERE nome='Arredamento'));

-- Interessi Clienti
INSERT INTO interessi_clienti (cliente_id, categoria_id) VALUES
('a3333333-3333-3333-3333-333333333333', (SELECT id FROM categorie_prodotto WHERE nome='Elettronica')),
('a3333333-3333-3333-3333-333333333333', (SELECT id FROM categorie_prodotto WHERE nome='Servizi IT')),
('a4444444-4444-4444-4444-444444444444', (SELECT id FROM categorie_prodotto WHERE nome='Cancelleria'));
