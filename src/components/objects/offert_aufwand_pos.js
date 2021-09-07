// var Offert_Arbeit_Positon= {

//     "uid": { "value": 0, "type": "number", "label": "UID"},   // kann als fortlaufende Nummer verwendet werden  
//     "fk_offert_uid": { "value": "-1", "type": "fk_offert", "label": "Offert"},
//     "beschreibung": { "value": "yy_0001", "type": "text", "label": "Beschreibung"},
//     "aufwand": { "value": 0, "type": "number", "label": "Aufwand"},       
//     "betrag": { "value": 0, "type": "number", "label": "Betrag"},       
    
// }

var Offert_Arbeit_Positon= {

    uid: 0,
    fk_offert_uid: 0,
    offert_pos: 0,
    kz_pauschale: 0,
    kz_workshop: 0,
    beschreibung: "",
    aufwand: 0,
    stundensatz: 0,
    gesamtbetrag: 0
    
}


initOffert_Arbeit_Positon = function () 
{
    var v_obj = Object.create(Offert_Arbeit_Positon);

    return v_obj;
};
module.exports  = initOffert_Arbeit_Positon;
