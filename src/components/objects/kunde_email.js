const { exists } = require("fs");
const { resolve } = require("path");


var KundeTelefon = {

    "uid": { "value": -1, "type": "number", "label": "UID"},

    "fk_kontakt_uid":  { "value": -1, "type": "number", "label": "Kontakt UID"},
    "telefon_art": { "value": "", "type": "text", "label": "Art"},
    "telefon": { "value": "", "type": "text", "label": "Telefon"},


}

var KundeEmail = {

     "uid": { "value": -1, "type": "number", "label": "UID"},

     "fk_kontakt_uid":  { "value": -1, "type": "number", "label": "Kontakt UID"},
     "email_art": { "value": "", "type": "text", "label": "Art"},
     "email": { "value": "", "type": "text", "label": "Email"},
     
}

var KundeAdresse = {

    "uid": { "value": -1, "type": "number", "label": "UID"},

    "fk_kontakt_uid":  { "value": -1, "type": "number", "label": "Kontakt UID"},
    "adress_art": { "value": "", "type": "text", "label": ""},
    "adresse_formatiert": { "value": "", "type": "text", "label": ""},
    "strasse": { "value": "", "type": "text", "label": ""},
    "ort": { "value": "", "type": "text", "label": ""},
    "stadt": { "value": "", "type": "text", "label": ""},
    "plz": { "value": "", "type": "text", "label": ""},
    "land": { "value": "", "type": "text", "label": ""},
    "adresse_erweitert": { "value": "", "type": "text", "label": ""}    
  

}


printValueObject = function (o_obj)
{
    $.each(o_obj, function(i,v) {
        
        console.log('i: ' + i);
        console.log('v: ' + v);            
        
    })

};
module.exports  = printValueObject;

getValueObject = function (o_kunde)
{
    var arr = [];

    $.each(o_kunde, function(i,v) {

        if (i != 'uid')
        {
            //console.log('i: ' + i);
            //console.log('v: ' + v.value);
            
            arr.push(v.value);
        }

    })

    return arr;

};
module.exports  = getValueObject;


initKundeEmail = function () 
{
    var v_obj = Object.create(KundeEmail);

    return v_obj;
};
module.exports  = initKundeEmail;

initKundeTelefon = function () 
{
    var v_obj = Object.create(KundeTelefon);

    return v_obj;
};
module.exports  = initKundeTelefon;

initKundeAdresse = function () 
{
    var v_obj = Object.create(KundeAdresse);

    return v_obj;
};
module.exports  = initKundeAdresse;