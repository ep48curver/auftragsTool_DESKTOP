
// Mapping for the google contact fields in the csv file

var Dokument_Position= {

    "uid": { "value": 0, "type": "number", "label": "UID"},   // kann als fortlaufende Nummer verwendet werden  
    "fortl_nummer": { "value": "yy_0001", "type": "text", "label": "fortl. Nummer"},
    "fk_status_uid": { "value": "-1", "type": "fk_status", "label": "Status"},   
    "fk_kostenstelle_uid": { "value": "-1", "type": "fk_kostenstelle", "label": "Kostenstelle"},   
    "fk_konto_uid": { "value": "-1", "type": "fk_konto", "label": "Konto"},   
    "fk_konto2_uid": { "value": "-1", "type": "fk_konto2", "label": "Konto Zusatz"},       
    "status_name": { "value": "", "type": "fk_keyvalue", "label": "Status Name"},     
    "fk_kontakt_pruefer_uid": { "value": "-1", "type": "fk_kontakt_pruefer", "label": "Pruefer"},    
    "pruefer_name": { "value": "", "type": "fk_keyvalue", "label": "Pruefer Name"},    
    "geprueft_datum": { "value": "", "type": "date", "label": "Geprueft am"},        
    "bezeichnung": { "value": "", "type": "text", "label": "Bezeichnung"},    
    "standort": { "value": "", "type": "text", "label": "Standort"},    
    "fk_material_uid": { "value": "-1", "type": "fk_material", "label": "Material"},  
    "betrag": { "value": "", "type": "currency", "label": "Betrag"},
    "kostenstelle": { "value": "", "type": "text", "label": "Kostenstelle"},   
    "lebensdauer": { "value": "", "type": "number", "label": "Lebensdauer"},       
    "material_name": { "value": "", "type": "fk_keyvalue", "label": "Material Name"},     
    "material_menge": { "value": "", "type": "number", "label": "Material Menge"},          
    "fk_dokument_uid": { "value": "-1", "type": "fk_dokument", "label": "Dokument"},         
    "komission": { "value": "", "type": "text", "label": "Komission"},
    "sonstiges": { "value": "", "type": "text", "label": "Sonstiges"},  
    
}


initDokument_Position = function () 
{
    var v_obj = Object.create(Dokument_Position);

    return v_obj;
};
module.exports  = initDokument_Position;
