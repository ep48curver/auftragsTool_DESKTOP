var OffertZuschnittPos = {


    "uid": { "value": 0, "type": "number", "label": "UID"},   
    "fk_offertzuschnitt_uid": { "value": "-1", "type": "fk_offertzuschnitt", "label": "OffertZuschnitt"},   
    "offertzuschnitt_pos": { "value": "", "type": "number", "label": "offertzuschnitt_pos"},
    "laenge": { "value": "", "type": "number", "label": "Länge"},
    "breite": { "value": "", "type": "number", "label": "Breite"},
    "radius": { "value": "", "type": "number", "label": "Radius"},
    "x_pos": { "value": 0, "type": "number", "label": "X Pos"}, 
    "y_pos": { "value": 0, "type": "number", "label": "Y Pos"}

}

initOffertZuschnittPos = function () 
{
    var v_obj = Object.create(OffertZuschnittPos);

    return v_obj;
};
module.exports  = initOffertZuschnittPos;
