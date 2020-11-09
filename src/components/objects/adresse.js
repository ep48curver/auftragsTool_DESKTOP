var Adresse = {

    "uid": { "value": 1, "type": "number"},
    "adressart": { "value": "adressart", "type": "text"},
    "land": { "value": "land", "type": "text"},
    "stadt": { "value": "stadt", "type": "text"},
    "plz": { "value": 1170, "type": "number"},
    "strasse": { "value": "strasse", "type": "text"},
    "region": { "value": "strasse", "type": "text"},
    "adresse": { "value": "adresse", "type": "text"}

}

initAdresse = function () 
{
    var v_adresse = Object.create(Adresse);

    return v_adresse;
};
module.exports  = initAdresse;


fillAdresse = function (p_adresse, uid, art, land, stadt, plz, strasse, adresse, region) 
{    
    p_adresse.uid.value = uid;
    p_adresse.adressart.value = art;
    p_adresse.land.value = land;
    p_adresse.stadt.value = stadt;
    p_adresse.plz.value = plz;
    p_adresse.strasse.value = strasse;
    p_adresse.region.value = region;

    p_adresse.adresse.value = adresse;

    return p_adresse;
};
module.exports  = fillAdresse;