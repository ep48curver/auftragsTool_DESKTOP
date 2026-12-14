
var Belegkreis = {

    "uid": { "value": 0, "type": "number", "label": "UID"},  
    "name": { "value": "name", "type": "text", "label": "Name"},    
    "beschreibung": { "value": "beschreibung", "type": "text", "label": "Beschreibung"}
}


initBelegkreis = function () 
{
    var v_obj = Object.create(Belegkreis);

    return v_obj;
};
module.exports  = initBelegkreis;