// var Offert_Material_Positon= {

//     "uid": { "value": 0, "type": "number", "label": "UID"},   // kann als fortlaufende Nummer verwendet werden  
//     "fk_offert_uid": { "value": "-1", "type": "fk_offert", "label": "Offert"},
//     "beschreibung": { "value": "yy_0001", "type": "text", "label": "Beschreibung"},
//     "fk_material_uid": { "value": "-1", "type": "fk_offert", "label": "Material"},
//     "aufwand": { "value": 0, "type": "number", "label": "Aufwand"},       
//     "betrag": { "value": 0, "type": "number", "label": "Betrag"},       
//     "stoffbestellung": { "value": "yy_0001", "type": "text", "label": "Stoffbestellung"},
// }

var Offert_Material_Positon = {

    uid: 0,
    fk_offert_uid: 0,
    offert_pos: 0,
    fk_material_uid: 0,
    artikelname: "",
    verkaufseinheit: "",
    einkaufspreis: 0,
    verkaufspreis: 0,
    anzahl_verkaufseinheiten: 0,
    gesamtbetrag_einkaufspreis: 0,
    gesamtbetrag: 0
    
}

initOffert_Material_Positon = function () 
{
    var v_obj = Object.create(Offert_Material_Positon);

    return v_obj;
};
module.exports  = initOffert_Material_Positon;
