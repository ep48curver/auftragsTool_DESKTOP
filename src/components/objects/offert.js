var Offert = {

    // Dokument kann direkt einem Kunden zugeordnet werden / oder Offert?

    "uid": { "value": 0, "type": "number", "label": "UID"},   // kann als fortlaufende Nummer verwendet werden     
    "kv_nummer": { "value": "", "type": "text", "label": "KV Nummer"},
    "fk_kontakt_uid": { "value": "-1", "type": "fk_kontakt", "label": "Kontakt"},  
    "austellungsdatum": { "value": "", "type": "date", "label": "Austellungsdatum"},
    "betreff": { "value": "", "type": "text", "label": "Betreff"},  
    "anfrage_datum": { "value": "", "type": "date", "label": "Anfragedatum"},
    "anfrage_art": { "value": "", "type": "text", "label": "Anfrageart"},
    "fruehest_moegliche_umsetzung": { "value": "", "type": "date", "label": "frühest mögliche Umsetzung"},
    "geplante_umsetzung": { "value": "", "type": "date", "label": "geplante Umsetzung"},
    "geplante_fertigstellung": { "value": "", "type": "date", "label": "geplante Fertigstellung"},
    "summe_arbeitsaufwand": { "value": 0, "type": "number", "label": "Summe Arbeitsaufwand"},
    "summe_materialaufwand": { "value": 0, "type": "number", "label": "Summe Materialaufwand"},

}


initOffert = function () 
{
    var v_obj = Object.create(Offert);

    return v_obj;
};
module.exports  = initOffert;

