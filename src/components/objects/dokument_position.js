
// Mapping for the google contact fields in the csv file

var Dokument_Position= {

    "uid": { "value": 0, "type": "number", "label": "UID"},   // kann als fortlaufende Nummer verwendet werden  
    "fortl_nummer": { "value": "yy_0001", "type": "text", "label": "fortl. Nummer"},
    "standort": { "value": "yy_0001", "type": "text", "label": "Standort"},    
    "fk_material_uid": { "value": "-1", "type": "fk_material", "label": "Material"},  
    "material_name": { "value": "", "type": "fk_keyvalue", "label": "Material Name"},     
    "material_menge": { "value": "", "type": "number", "label": "Material Menge"},      
    "bezeichnung": { "value": "yy_0001", "type": "text", "label": "Bezeichnung"},    
    "fk_dokument_uid": { "value": "-1", "type": "fk_dokument", "label": "Dokument"},     
    "betrag": { "value": "", "type": "number", "label": "Betrag"},
    "kostenstelle": { "value": "", "type": "text", "label": "Kostenstelle"},   
    "lebensdauer": { "value": "", "type": "number", "label": "Lebensdauer"},       
    "komission": { "value": "", "type": "text", "label": "Komission"},
    "sonstiges": { "value": "", "type": "text", "label": "Sonstiges"},  
    
}


initDokument_Position = function () 
{
    var v_obj = Object.create(Dokument_Position);

    return v_obj;
};
module.exports  = initDokument_Position;
