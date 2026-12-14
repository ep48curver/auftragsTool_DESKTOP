var Buchung = {


    "uid": { "value": 0, "type": "number", "label": "UID"},   
    "kontonummer": { "value": "", "type": "text", "label": "Kontonummer"},
    "verwendungszweck": { "value": "", "type": "text", "label": "Verwendungszweck"},
    "buchungsdatum": { "value": "", "type": "date", "label": "Buchungsdatum"},
    "valutadatum": { "value": "", "type": "date", "label": "Valutadatum"},
    "betrag": { "value": "", "type": "number", "label": "Betrag"},
    "waehrung": { "value": "", "type": "text", "label": "Währung"},

}

initBuchung = function () 
{
    var v_obj = Object.create(Buchung);

    return v_obj;
};

module.exports  = initBuchung;
