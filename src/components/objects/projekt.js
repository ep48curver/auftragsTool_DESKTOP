var Projekt = {

    "uid": { "value": 0, "type": "number", "label": "UID"},  
    "projektnummer": { "value": "", "type": "text", "label": "Projektnummer"},
    "p0_jahr": { "value": "", "type": "text", "label": "p0_jahr"},
    "p1_nummer": { "value": "", "type": "text", "label": "p1_nummer"},
    "p2_art": { "value": "", "type": "text", "label": "p2_art"},
    "projektbezeichnung": { "value": "", "type": "text", "label": "projektbezeichnung"}

}


initProjekt = function () 
{
    var v_obj = Object.create(Projekt);

    return v_obj;
};
module.exports  = initProjekt;

