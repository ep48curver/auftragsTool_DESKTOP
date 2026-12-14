var Offert = {

    // Dokument kann direkt einem Kunden zugeordnet werden / oder Offert?

    "uid": { "value": 0, "type": "number", "label": "UID"},   // kann als fortlaufende Nummer verwendet werden     
    "kv_nummer": { "value": "", "type": "text", "label": "KV Nummer"},
    "kv_0_jahr": { "value": "", "type": "text", "label": "kv_0_jahr"},
    "kv_1_nummer": { "value": "", "type": "text", "label": "kv_1_nummer"},
    "kv_2_teil": { "value": "", "type": "text", "label": "kv_2_teil"},
    "kv_3_variante": { "value": "", "type": "text", "label": "kv_3_variante"},
    "kv_4_aufstellung": { "value": "", "type": "text", "label": "kv_4_aufstellung"},
    "fk_kontakt_uid": { "value": "-1", "type": "fk_kontakt", "label": "Kontakt"},  
    "kontakt_firma": { "value": "", "type": "text", "label": "Kontakt Firma"},
    "kontakt_vorname": { "value": "", "type": "text", "label": "Kontakt Vorname"},
    "kontakt_nachname": { "value": "", "type": "text", "label": "Kontakt Nachname"},
    "kontakt_strasse": { "value": "", "type": "text", "label": "Kontakt Strasse"},
    "kontakt_ort": { "value": "", "type": "text", "label": "Kontakt Ort"},
    "kontakt_email": { "value": "", "type": "text", "label": "Kontakt Email"},
    "kontakt_kn": { "value": "", "type": "text", "label": "Kontakt Kundennummer"},
    "kontakt_tel": { "value": "", "type": "text", "label": "Kontakt Telefon"},
    "fk_kontakt2_uid": { "value": "-1", "type": "fk_kontakt", "label": "Kontakt2"},  
    "referenz": { "value": "", "type": "text", "label": "Referenz oder Kontaktperson"},
    "austellungsdatum": { "value": "", "type": "date", "label": "Austellungsdatum"},
    "betreff": { "value": "", "type": "text", "label": "Betreff"},  
    "anfrage_datum": { "value": "", "type": "date", "label": "Anfragedatum"},
    "fk_anfrageart_uid": { "value": "-1", "type": "fk_anfrageart", "label": "Anfrageart"},  
    "anfrage_art": { "value": "", "type": "text", "label": "Anfrageart"},
    "fruehest_moegliche_umsetzung": { "value": "", "type": "date", "label": "frühest mögliche Umsetzung"},
    "fruehest_moegliche_umsetzung_text": { "value": "", "type": "text", "label": "Umsetzung Info"},
    "geplante_umsetzung": { "value": "", "type": "date", "label": "geplante Umsetzung"},
    "geplante_fertigstellung": { "value": "", "type": "date", "label": "geplante Fertigstellung"},
    "rechnungsnr": { "value": "", "type": "text", "label": "Rechungsnummer"},
    // "summe_arbeitsaufwand_stunden": { "value": 0, "type": "number", "label": "Summe Arbeitsaufwand Stunden"},
    // "summe_arbeitsaufwand": { "value": 0, "type": "number", "label": "Summe Arbeitsaufwand"},
    // "summe_materialaufwand": { "value": 0, "type": "number", "label": "Summe Materialaufwand"},

}


initOffert = function () 
{
    var v_obj = Object.create(Offert);

    return v_obj;
};
module.exports  = initOffert;

