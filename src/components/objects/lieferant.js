
var Lieferant = {

    "uid": { "value": 1, "type": "number"},
    "google_guid":  { "value": "", "type": "text"},
    "name_prefix": { "value": "name_prefix", "type": "text"},
    "vorname": { "value": "vorname", "type": "text"},
    "nachname": { "value": "nachname", "type": "text"},
    "name_suffix": { "value": "name_suffix", "type": "text"}, 
    "adresse": [ ]

}


initLieferant = function () 
{
    var v_lieferant = Object.create(Lieferant);

    return v_lieferant;
};
module.exports  = initLieferant;


