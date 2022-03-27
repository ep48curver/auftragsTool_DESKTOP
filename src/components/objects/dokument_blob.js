
// Mapping for the google contact fields in the csv file

var Dokument_Blob = {

    "uid": { "value": 0, "type": "number", "label": "UID"},   // kann als fortlaufende Nummer verwendet werden        
    "fk_dokument_uid": { "value": "-1", "type": "fk_dokument", "label": "Dokument"},         
    "blob_file": { "value": "", "type": "blob", "label": "Datei"},
    "path": { "value": "", "type": "text", "label": "Dateipfad"},   
    "name": { "value": "", "type": "text", "label": "Dateiname"},       
    "type": { "value": "", "type": "text", "label": "Dateityp"},
    "size": { "value": "", "type": "text", "label": "Dateigröße"} 
    
}


initDokument_Blob = function () 
{
    var v_obj = Object.create(Dokument_Blob);

    return v_obj;
};
module.exports  = initDokument_Blob;
