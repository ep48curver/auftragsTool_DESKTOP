--
-- File generated with SQLiteStudio v3.2.1 on Fr. Nov 13 19:53:27 2020
--
-- Text encoding used: System
--
PRAGMA foreign_keys = off;
BEGIN TRANSACTION;

-- Table: _stamm_adressart
CREATE TABLE _stamm_adressart (uid INTEGER PRIMARY KEY AUTOINCREMENT, bezeichnung VARCHAR (255) NOT NULL);

-- Table: _stamm_einheit
CREATE TABLE _stamm_einheit (uid INTEGER PRIMARY KEY AUTOINCREMENT, bezeichnung VARCHAR (255) NOT NULL);

-- Table: _stamm_kontaktart
CREATE TABLE _stamm_kontaktart (uid INTEGER PRIMARY KEY AUTOINCREMENT, bezeichnung VARCHAR (255));

-- Table: _stamm_offertvarianten
CREATE TABLE _stamm_offertvarianten (uid INTEGER PRIMARY KEY AUTOINCREMENT, bezeichnung VARCHAR (255));

-- Table: adresse
CREATE TABLE adresse (uid INTEGER PRIMARY KEY AUTOINCREMENT, adressart_uid INTEGER REFERENCES _stamm_adressart (uid), strasse VARCHAR (1024) NOT NULL, hausnummer VARCHAR (10), plz INTEGER, ort VARCHAR (255), region VARCHAR (512), adresse VARCHAR (1024), notiz TEXT);

-- Table: dokument
CREATE TABLE dokument (UID INTEGER PRIMARY KEY AUTOINCREMENT, NAME VARCHAR (512), ORT VARCHAR (512), ANLASS VARCHAR (512), ANLASS_DETAIL VARCHAR (512), FOTOGRAF VARCHAR (255), KZ_VIDEO INTEGER DEFAULT (0), RECHNUNGSDATUM DATETIME, RECHNUNGSBETRAG INTEGER, ZAHLUNGSDATUM DATETIME, BELEGKREIS VARCHAR (100), IBAN VARCHAR (100), KOSTENSTELLE VARCHAR (512), SONSTIGES VARCHAR (1024), ART VARCHAR (255), RECHNUNGSNUMMER VARCHAR (512), BLOB_DOC BLOB, BLOB_TYPE VARCHAR (128), BLOB_PATH VARCHAR (4096), BLOB_SIZE INTEGER, BLOB_NAME VARCHAR (1024));

-- Table: kontakt
CREATE TABLE kontakt (UID INTEGER PRIMARY KEY AUTOINCREMENT, GOOGLE_GUID VARCHAR (128), KUNDENNUMMER VARCHAR (128), ORGANISATION VARCHAR (512), NAME VARCHAR (2048), NAME_PREFIX VARCHAR (255), VORNAME VARCHAR (255), NACHNAME VARCHAR (255), NAME_SUFFIX VARCHAR (255), NOTIZEN VARCHAR (8192), GROUP_MEMBERSHIP VARCHAR (512));

-- Table: kontakt_email
CREATE TABLE kontakt_email (UID INTEGER PRIMARY KEY AUTOINCREMENT, FK_KONTAKT_UID INTEGER REFERENCES kontakt (UID), EMAIL_ART VARCHAR (128), EMAIL VARCHAR (1024) NOT NULL);

-- Table: material
CREATE TABLE material (UID INTEGER PRIMARY KEY AUTOINCREMENT, KZ_AKTUELL INTEGER DEFAULT (0), LETZTER_EINKAUF DATETIME, FORTLAUFENDE_NUMMER INTEGER UNIQUE, ARTIKELNUMMER VARCHAR (255), ARTIKELNAME VARCHAR (1024) NOT NULL, EINHEIT VARCHAR (512) REFERENCES _stamm_einheit (UID), LIEFERANT VARCHAR (512), VERKAUFSPREIS_OFFIZIEL VARCHAR (100), VERKAUFSPREIS_FREUND VARCHAR (100), EINSTANDSPREIS VARCHAR (100), EINKAUFSPREIS VARCHAR (100), ERSTELLT_AM DATETIME, GEAENDERT_AM DATETIME);

-- Table: zuord_kontakt_kontaktart
CREATE TABLE zuord_kontakt_kontaktart (kontakt_uid INTEGER REFERENCES kontakt (uid), kontaktart_uid INTEGER REFERENCES _stamm_kontaktart (uid));

-- Trigger: TRG_INS_MATERIAL
CREATE TRIGGER TRG_INS_MATERIAL AFTER INSERT ON MATERIAL WHEN 1=0 BEGIN UPDATE material SET ERSTELLT_AM = datetime('now', 'localtime') WHERE UID = NEW.UID; END;

-- Trigger: TRG_UPD_MATERIAL
CREATE TRIGGER TRG_UPD_MATERIAL AFTER UPDATE ON MATERIAL WHEN 1=0 BEGIN UPDATE material SET GEAENDERT_AM = datetime('now', 'localtime') WHERE UID = OLD.UID; END;

-- View: v_dokumente
CREATE VIEW v_dokumente AS select *
  from dokument;

-- View: v_kontakte
CREATE VIEW v_kontakte AS SELECT * FROM 
(
    SELECT 'KUNDE' as TYP, *
      FROM v_sub_kunden
    UNION
    SELECT 'LIEFERANT' as TYP, *
      FROM v_sub_lieferanten
    UNION
    SELECT 'KOLLEGE' as TYP, *
      FROM v_sub_kollegen
    UNION
    SELECT 'PRIVAT' as TYP, *
      FROM v_sub_private
    UNION
    SELECT 'SONSTIGE' as TYP, *
      FROM v_sub_sonstige
    UNION
    SELECT 'SHOWS4KIDS' as TYP, *
      FROM v_sub_shows4kids
    UNION
    SELECT 'FAMILIE' as TYP, *
  FROM v_sub_familie
)
GROUP BY GOOGLE_GUID;

-- View: v_materialliste
CREATE VIEW v_materialliste AS
    SELECT m.UID,
           m.KZ_AKTUELL,
           m.LETZTER_EINKAUF,
           m.FORTLAUFENDE_NUMMER,
           m.ARTIKELNUMMER,
           m.ARTIKELNAME,
           m.EINHEIT,
           (
               SELECT e.BEZEICHNUNG
                 FROM _stamm_einheit e
                WHERE e.UID = m.EINHEIT
           )
           NAME_EINHEIT,
           m.LIEFERANT,
           m.VERKAUFSPREIS_OFFIZIEL,
           m.VERKAUFSPREIS_FREUND,
           m.EINSTANDSPREIS,
           m.EINKAUFSPREIS
      FROM material m;

-- View: v_sub_familie
CREATE VIEW v_sub_familie AS SELECT k.*,  group_concat(k_e.EMAIL_ART,',') EMAILS_ARTEN, group_concat(k_e.EMAIL,',') EMAILS
  FROM kontakt k,           
       zuord_kontakt_kontaktart z_k_ka
LEFT JOIN kontakt_email k_e ON k.UID = k_e.FK_KONTAKT_UID
WHERE z_k_ka.kontaktart_uid = 12
  AND z_k_ka.kontakt_uid = k.uid
GROUP BY k_e.FK_KONTAKT_UID;

-- View: v_sub_kollegen
CREATE VIEW v_sub_kollegen AS SELECT k.*,  group_concat(k_e.EMAIL_ART,',') EMAILS_ARTEN, group_concat(k_e.EMAIL,',') EMAILS
  FROM kontakt k,           
       zuord_kontakt_kontaktart z_k_ka
LEFT JOIN kontakt_email k_e ON k.UID = k_e.FK_KONTAKT_UID       
WHERE z_k_ka.kontaktart_uid = 10
  AND z_k_ka.kontakt_uid = k.uid
GROUP BY k_e.FK_KONTAKT_UID;

-- View: v_sub_kunden
CREATE VIEW v_sub_kunden AS SELECT k.*,  group_concat(k_e.EMAIL_ART,',') EMAILS_ARTEN, group_concat(k_e.EMAIL,',') EMAILS
  FROM kontakt k,           
       zuord_kontakt_kontaktart z_k_ka
LEFT JOIN kontakt_email k_e ON k.UID = k_e.FK_KONTAKT_UID       
WHERE z_k_ka.kontaktart_uid = 7
  AND z_k_ka.kontakt_uid = k.uid
GROUP BY k_e.FK_KONTAKT_UID;

-- View: v_sub_lieferanten
CREATE VIEW v_sub_lieferanten AS SELECT k.*,  group_concat(k_e.EMAIL_ART,',') EMAILS_ARTEN, group_concat(k_e.EMAIL,',') EMAILS
  FROM kontakt k,           
       zuord_kontakt_kontaktart z_k_ka
LEFT JOIN kontakt_email k_e ON k.UID = k_e.FK_KONTAKT_UID       
WHERE z_k_ka.kontaktart_uid = 6
  AND z_k_ka.kontakt_uid = k.uid
GROUP BY k_e.FK_KONTAKT_UID;

-- View: v_sub_private
CREATE VIEW v_sub_private AS SELECT k.*,  group_concat(k_e.EMAIL_ART,',') EMAILS_ARTEN, group_concat(k_e.EMAIL,',') EMAILS
  FROM kontakt k,           
       zuord_kontakt_kontaktart z_k_ka
LEFT JOIN kontakt_email k_e ON k.UID = k_e.FK_KONTAKT_UID       
WHERE z_k_ka.kontaktart_uid = 9
  AND z_k_ka.kontakt_uid = k.uid
GROUP BY k_e.FK_KONTAKT_UID;

-- View: v_sub_shows4kids
CREATE VIEW v_sub_shows4kids AS SELECT k.*,  group_concat(k_e.EMAIL_ART,',') EMAILS_ARTEN, group_concat(k_e.EMAIL,',') EMAILS
  FROM kontakt k,           
       zuord_kontakt_kontaktart z_k_ka
LEFT JOIN kontakt_email k_e ON k.UID = k_e.FK_KONTAKT_UID       
WHERE z_k_ka.kontaktart_uid = 11
  AND z_k_ka.kontakt_uid = k.uid
GROUP BY k_e.FK_KONTAKT_UID;

-- View: v_sub_sonstige
CREATE VIEW v_sub_sonstige AS SELECT k.*,  group_concat(k_e.EMAIL_ART,',') EMAILS_ARTEN, group_concat(k_e.EMAIL,',') EMAILS
  FROM kontakt k,           
       zuord_kontakt_kontaktart z_k_ka
LEFT JOIN kontakt_email k_e ON k.UID = k_e.FK_KONTAKT_UID       
WHERE z_k_ka.kontaktart_uid = 8
  AND z_k_ka.kontakt_uid = k.uid
GROUP BY k_e.FK_KONTAKT_UID;

-- View: v_test
CREATE VIEW v_test AS SELECT subviews.uid,
       subviews.google_guid,
       subviews.name_prefix,
       subviews.vorname,
       subviews.nachname,
       subviews.name_suffix,
       subviews.ist_kunde,
       subviews.ist_lieferant 
FROM
(
SELECT k.*, 1 ist_kunde, 0 ist_lieferant
  FROM v_sub_kunden k
 GROUP BY k.uid
UNION
SELECT l.*, 0 ist_kunde, 1 ist_lieferant
  FROM v_sub_lieferanten l
 GROUP BY l.uid
)
subviews;

COMMIT TRANSACTION;
PRAGMA foreign_keys = on;
