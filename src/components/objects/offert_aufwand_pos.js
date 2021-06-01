var Offert_Aufwand_Positon= {

    "uid": { "value": 0, "type": "number", "label": "UID"},   // kann als fortlaufende Nummer verwendet werden  
    "fk_offert_uid": { "value": "-1", "type": "fk_offert", "label": "Offert"},
    "beschreibung": { "value": "yy_0001", "type": "text", "label": "Beschreibung"},
    "aufwand": { "value": 0, "type": "number", "label": "Aufwand"},       
    "betrag": { "value": 0, "type": "number", "label": "Betrag"},       
    
}


initOffert_Aufwand_Positon = function () 
{
    var v_obj = Object.create(Offert_Aufwand_Positon);

    return v_obj;
};
module.exports  = initOffert_Aufwand_Positon;
