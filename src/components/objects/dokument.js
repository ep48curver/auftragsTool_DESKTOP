
// Mapping for the google contact fields in the csv file

var Dokument = {

    /*
    -Namen
    -Ort
    -Anlass  (Bsp. Pokerabend, Bau Stiegen, oder "nur so",...
    -Anlass Detail (das lustigste Foto vom Anlass "Pokerabend" oder Gruppenfoto vom Anlass "Seerundfahrt,...)
    -Fotograf (sofern bekannt)
    -Video (Ja/Nein)    

    -Datum d. Re. 
    -Gesamtbetrag Rechnung
    -Datum d. Zhlg (f. BH)
    -Belegkreis (Kassa, Bank, Sonstiges wie gegen Verrechnung,...)
    -KV Nr (wenn direkt dem Kunden zuordenbar
    -Kontonr. (Vormontierung)
    -Kostenstelle
    -Re. Nr.
    -sonstiges (wenn kein Beleg, sondern z.b. Polizze, Infos, Mahnung,...)
    -Art (Schrauben, Diverses, Möbelstoff, Zement,...)
    -Beziehung (wenn zu einem anderen Beleg gehört, wie Lfs, Mahnung,...)
    -Fortl. Nummerierung
    */
    
    // Mappings

    // Dokument kann direkt einem Kunden zugeordnet werden / oder Offert?

    "uid": { "value": 0, "type": "number", "label": "UID"},   // kann als fortlaufende Nummer verwendet werden     
    "blob_doc": { "value": "", "type": "blob", "label": "Datei"},
    "blob_path": { "value": "", "type": "text", "label": "Dateipfad"},   
    "blob_name": { "value": "", "type": "text", "label": "Dateiname"},       
    "blob_type": { "value": "", "type": "text", "label": "Dateityp"},
    "blob_size": { "value": "", "type": "text", "label": "Dateigröße"},  
    "fk_dokumentenart_uid": { "value": "-1", "type": "fk_dokumentenart", "label": "Dokumentenart"},  
    "fk_kontakt_uid": { "value": "-1", "type": "fk_kontakt", "label": "Kontakt"},  
    //"name": { "value": "", "type": "text", "label": "Name"},    
    "ort": { "value": "ort", "type": "text", "label": "Ort"},
    "anlass": { "value": "anlass", "type": "text", "label": "Anlass"},
    "anlass_detail": { "value": "anlass_detail", "type": "text", "label": "Details zum Anlass"},
    "fotograf": { "value": "fotograf", "type": "text", "label": "Fotograf"},
    "kz_video": { "value": "", "type": "checkbox", "label": "Existiert ein Video"},
    "rechnungsdatum": { "value": "", "type": "date", "label": "Rechnungsdatum"},
    "rechnungsbetrag": { "value": "", "type": "number", "label": "Rechnungsbetrag"},
    "zahlungsdatum": { "value": "", "type": "date", "label": "Zahlungsdatum"},
    "belegkreis": { "value": "", "type": "text", "label": "Belegkreis"},
    "iban": { "value": "", "type": "text", "label": "IBAN"},
    "kostenstelle": { "value": "", "type": "text", "label": "Kostenstelle"},    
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
