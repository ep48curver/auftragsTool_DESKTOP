var OffertZuschnitt = {


    "uid": { "value": 0, "type": "number", "label": "UID"},   
    "stoffbezeichnung": { "value": "", "type": "text", "label": "Stoffbezeichnung"},
    "laenge": { "value": "", "type": "text", "label": "Länge"},
    "breite": { "value": "", "type": "text", "label": "Breite"}

}

initOffertZuschnitt = function () 
{
    var v_obj = Object.create(OffertZuschnitt);

    return v_obj;
};
module.exports  = initOffertZuschnitt;
