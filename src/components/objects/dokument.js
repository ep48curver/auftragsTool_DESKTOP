
// Mapping for the google contact fields in the csv file

var Dokument = {

    // Dokument kann direkt einem Kunden zugeordnet werden / oder Offert?

    "uid": { "value": 0, "type": "number", "label": "UID"},   // kann als fortlaufende Nummer verwendet werden     
    "blob_doc": { "value": "", "type": "blob", "label": "Datei"},
    "blob_path": { "value": "", "type": "text", "label": "Dateipfad"},   
    "blob_name": { "value": "", "type": "text", "label": "Dateiname"},       
    "blob_type": { "value": "", "type": "text", "label": "Dateityp"},
    "blob_size": { "value": "", "type": "text", "label": "Dateigröße"},  
    "fk_dokumentenart_uid": { "value": "-1", "type": "fk_dokumentenart", "label": "Dokumentenart"},  
    "fk_kontakt_uid": { "value": "-1", "type": "fk_kontakt", "label": "Kontakt"},  
    "fk_belegkreis_uid": { "value": "-1", "type": "fk_belegkreis", "label": "Belegkreis"},  
    "iban": { "value": "", "type": "text", "label": "Konto"},
    "kostenstelle": { "value": "", "type": "text", "label": "Kostenstelle"},       
    "fk_kostenstelle_uid": { "value": "-1", "type": "fk_kostenstelle", "label": "Kostenstelle"},   
    "fk_konto_uid": { "value": "-1", "type": "fk_konto", "label": "Konto"},   
    "fk_konto2_uid": { "value": "-1", "type": "fk_konto2", "label": "Konto Zusatz"},   
    "offertnummer": { "value": "", "type": "text", "label": "Offertnummer"},   
    "offertnummer2": { "value": "", "type": "text", "label": "Offertnummer 2"},   
    //"name": { "value": "", "type": "text", "label": "Name"},    
    "ort": { "value": "ort", "type": "text", "label": "Ort"},
    "anlass": { "value": "anlass", "type": "text", "label": "Anlass"},
    "anlass_detail": { "value": "anlass_detail", "type": "text", "label": "Details zum Anlass"},
    //"fotograf": { "value": "fotograf", "type": "text", "label": "Fotograf"},
    //"kz_video": { "value": "", "type": "checkbox", "label": "Existiert ein Video"},
    "rechnungsdatum": { "value": "", "type": "date", "label": "Rechnungsdatum"},
    "rechnungsbetrag": { "value": "", "type": "number", "label": "Rechnungsbetrag"},
    "zahlungsdatum": { "value": "", "type": "date", "label": "Zahlungsdatum"},
    // "belegkreis": { "value": "", "type": "text", "label": "Belegkreis"},
    "sonstiges": { "value": "", "type": "text", "label": "Sonstiges"},
    //"art": { "value": "", "type": "text", "label": "Art"},
    "rechnungsnummer": { "value": "", "type": "text", "label": "Rechnnungsnummer"}
}


initDokument = function () 
{
    var v_obj = Object.create(Dokument);
    //var v_dok_arten = 

    return v_obj;
};
module.exports  = initDokument;

