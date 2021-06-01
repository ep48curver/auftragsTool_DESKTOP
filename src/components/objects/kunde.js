const { exists } = require("fs");
const { resolve } = require("path");


var Kunde = {

     "uid": { "value": -1, "type": "number", "label": "UID"},

     "google_guid":  { "value": "gasdf", "type": "text", "label": "Google GUID"},
     "kundennummer": { "value": "", "type": "text", "label": "Kundennummer"},

     "organisation": { "value": "", "type": "text", "label": "Organisation"},

     "name": { "value": "name", "type": "text", "label": "Name"},
     "name_prefix": { "value": "name_prefix", "type": "text", "label": "Name Prefix"},
     "vorname": { "value": "vorname", "type": "text", "label": "Vornamne"},
     "nachname": { "value": "nachname", "type": "text", "label": "Nachname"},
     "name_suffix": { "value": "name_suffix", "type": "text", "label": "Name Suffix"}, 

     "notizen": { "value": "notizen", "type": "text", "label": "Notizen"}, 
     "group_membership": { "value": "group_membership", "type": "text", "label": "Group Membership (Google)"}, 

     "emails": [

       { 
           "art": { "value": "", "type": "text", "label": ""},
           "email": { "value": "", "type": "text", "label": ""},
       },
       { 
            "art": { "value": "", "type": "text", "label": ""},
            "email": { "value": "", "type": "text", "label": ""},
       },
       { 
           "art": { "value": "", "type": "text", "label": ""},
           "email": { "value": "", "type": "text", "label": ""},
       },
       { 
           "art": { "value": "", "type": "text", "label": ""},
           "email": { "value": "", "type": "text", "label": ""},
       }

     ],


     "telefon": [

        { 
            "telefon_art": { "value": "", "type": "text", "label": ""},
            "telefon": { "value": "", "type": "text", "label": ""},
        },
        { 
             "telefon_art": { "value": "", "type": "text", "label": ""},
             "telefon": { "value": "", "type": "text", "label": ""},
        },
        { 
            "telefon_art": { "value": "", "type": "text", "label": ""},
            "telefon": { "value": "", "type": "text", "label": ""},
        },
        { 
            "telefon_art": { "value": "", "type": "text", "label": ""},
            "telefon": { "value": "", "type": "text", "label": ""},
        }
 
      ],
      
      "adressen": [

        { 
            "art": { "value": "", "type": "text", "label": ""},
            "adresse_formatiert": { "value": "", "type": "text", "label": ""},
            "strasse": { "value": "", "type": "text", "label": ""},
            "ort": { "value": "", "type": "text", "label": ""},
            "stadt": { "value": "", "type": "text", "label": ""},
            "plz": { "value": "", "type": "text", "label": ""},
            "land": { "value": "", "type": "text", "label": ""},
            "adresse_erweitert": { "value": "", "type": "text", "label": ""}
        },
        { 
            "art": { "value": "", "type": "text", "label": ""},
            "adresse_formatiert": { "value": "", "type": "text", "label": ""},
            "strasse": { "value": "", "type": "text", "label": ""},
            "ort": { "value": "", "type": "text", "label": ""},
            "stadt": { "value": "", "type": "text", "label": ""},
            "plz": { "value": "", "type": "text", "label": ""},
            "land": { "value": "", "type": "text", "label": ""},
            "adresse_erweitert": { "value": "", "type": "text", "label": ""}
        },
        { 
            "art": { "value": "", "type": "text", "label": ""},
            "adresse_formatiert": { "value": "", "type": "text", "label": ""},
            "strasse": { "value": "", "type": "text", "label": ""},
            "ort": { "value": "", "type": "text", "label": ""},
            "stadt": { "value": "", "type": "text", "label": ""},
            "plz": { "value": "", "type": "text", "label": ""},
            "land": { "value": "", "type": "text", "label": ""},
            "adresse_erweitert": { "value": "", "type": "text", "label": ""}
        },    
        { 
            "art": { "value": "", "type": "text", "label": ""},
            "adresse_formatiert": { "value": "", "type": "text", "label": ""},
            "strasse": { "value": "", "type": "text", "label": ""},
            "ort": { "value": "", "type": "text", "label": ""},
            "stadt": { "value": "", "type": "text", "label": ""},
            "plz": { "value": "", "type": "text", "label": ""},
            "land": { "value": "", "type": "text", "label": ""},
            "adresse_erweitert": { "value": "", "type": "text", "label": ""}
        }            


      ]

     // Emailadressen []
     // Telefonnummern []
     // Adressen []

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

        if (i != 'uid' && i != 'emails' && i != 'telefon' && i != 'adressen')
        {
            //console.log('i: ' + i);
            //console.log('v: ' + v.value);
            
            arr.push(v.value);
        }

    })

    return arr;

};
module.exports  = getValueObject;



initKunde = function () 
{
    var v_obj = Object.create(Kunde);

    return v_obj;
};
module.exports  = initKunde;


deleteKontaktZuordnungen = function(p_db, kontakt_uid)
{
    return new Promise(function(resolve, reject) {

        var sql_query = "DELETE FROM zuord_kontakt_kontaktart WHERE kontakt_uid = ?";

        p_db.run(sql_query, kontakt_uid, function(err) 
        {            
            if (err!=null)
            {
                //console.log('ERROR BEIM DELETE RESOLVE(-1) : ' + err);
                resolve(-1);
            }

            resolve(1);
            //console.log('SUCCESS BEIM DELETE RESOLVE(1)')
            
        })

    })

};
module.exports = deleteKontaktZuordnungen;


kundeExists = function(p_db, kunde_googleGuid)
{
    return new Promise(function(resolve, reject) {

        var kundeExists = false;
        console.log('---------------------------------------- CALL KUNDEEXISTS ----------------------------------------------')
    
        var uid = -1;
        var sql_query = "SELECT uid FROM kontakt WHERE google_guid = '" + kunde_googleGuid + "' LIMIT 1";
    
        p_db.all(sql_query, [], (err, rows) => 
        {            
            if (err)
            {
                console.log('error in kundeExists: ' + err.message);
                //return false;
                resolve(-1);
            }
            
            //console.log('db.all after if......rows.length: ' + rows.length)
    
            // Vorsicht wenn kein SQL Ergebnis rows = null
            rows.forEach((row) => 
            {
                if (row.UID > 0)
                {
                    console.log('--- Kunde exists already....')
                    kundeExists = true;
                    resolve(row.UID);
                }
                else
                {
                    console.log('--- Kunde doesnt exists already....')
                    kundeExists = false;
                    resolve(-1);
                }
    
                
            })
    
            resolve(-1);
            //console.log('--- Kunde doesnt exists already....')
            //return kundeExists;                     
        })        

    })


};
module.exports = kundeExists;

createKunde = function(p_db, o_kunde, o_emails, o_telefon, o_adressen, p_kontaktart, existsAlready)
{    

    return new Promise(function(resolve, reject) 
    {        
            var sql_query = "";
            var sql_data;
            var sql_insert_fields = "";
            var sql_insert_fields_email = "";
            var sql_update_fields = "";
            var sql_update_fields_email = "";
            var sql_placeholder = "";
            var sql_placeholder_email = "";
            var n = 0;
            var k = 0;
            var last_uid;


            // for (let t2_email of o_kunde.emails)
            // {                                                
            //     console.log('------------------------------------t2_email: ' + t2_email.email.value)
            // }

            if (existsAlready)
            {   // UPDATE STATEMENT
                //console.log('------------------------------- UPDATE ---------------------------')
                var uid = o_kunde.uid.value;

                // KUNDE
                $.each(o_kunde, function(i,v) 
                {                    
                    if (i != 'uid' && i != 'emails' && i != 'telefon' && i != 'adressen')
                    {                   
                        sql_update_fields = sql_update_fields + i + ' = ?, ';                  

                    }   
                    else
                    {
                        last_uid = v.value;
                    }
                    
                    n++;
                })

                sql_update_fields = sql_update_fields.substring(0,sql_update_fields.length-2);
                sql_query = 'UPDATE kontakt SET ' + sql_update_fields + ' WHERE uid = ' + uid;

            }
            else
            {   // INSERT STATEMENT
                //console.log('------------------------------- INSERT ---------------------------')
                $.each(o_kunde, function(i,v) {
                    
                    if (i != 'uid' && i != 'emails' && i != 'telefon' && i != 'adressen')
                    {   
                        // create insert string for statement
                        sql_insert_fields = sql_insert_fields + i;
                        sql_placeholder = sql_placeholder + '?';

                        if (n>0)
                        {        
                            sql_insert_fields = sql_insert_fields + ', ';
                            sql_placeholder = sql_placeholder + ', ';
                        }                
                    }   
                    
                    n++;
                })

                sql_insert_fields = sql_insert_fields.substring(0,sql_insert_fields.length-2)
                sql_placeholder = sql_placeholder.substring(0,sql_placeholder.length-2)    
                sql_query = 'INSERT INTO kontakt (' + sql_insert_fields + ') VALUES (' + sql_placeholder +')';
                

            }        


            var kunde_uid 
            var sql_query_email = []
            var sql_query_telefon = []
            var sql_query_adressen = []

            // Nacher ist o_kunde.emails nicht mehr richtig befüllt deswegen Schreiben der INSERT Queries vorher
            // 2x importieren
            if (existsAlready)
            {
                kunde_uid = uid

                for (let t3_email of o_kunde.emails)
                {                                                
                    if (t3_email.art.value != "" && t3_email.art.value !== undefined && t3_email.email.value != "" && t3_email.email.value !== undefined)
                    {    
                        sql_query_email.push('INSERT INTO kontakt_email (fk_kontakt_uid, email_art, email) VALUES ('+kunde_uid+',"'+t3_email.art.value+'","'+t3_email.email.value+'")');
                    }
                }        
            
                for (let t3_telefon of o_kunde.telefon)
                {                                                
                    console.log('kunde_uid ' + kunde_uid )
                    console.log('t3_telefon.art.value ' + t3_telefon.telefon_art.value )
                    console.log('t3_telefon.telefon.value ' + t3_telefon.telefon.value)

                    if (t3_telefon.telefon_art.value != "" && t3_telefon.telefon.value != "")
                    {                            
                        sql_query_telefon.push('INSERT INTO kontakt_telefon (fk_kontakt_uid, telefon_art, telefon) VALUES ('+kunde_uid+',"'+t3_telefon.telefon_art.value+'","'+t3_telefon.telefon.value+'")');
                    }
                }   
                
                for (let t3_adresse of o_kunde.adressen)
                {    


                    if (t3_adresse.strasse.value != "" && t3_adresse.strasse.value !== undefined && /*t3_adresse.art.value != "" && */t3_adresse.art.value !== undefined)
                    {
                        sql_query_adressen.push('INSERT INTO kontakt_adresse (fk_kontakt_uid, adress_art, adresse_formatiert, strasse, ort, stadt, plz, adresse_erweitert) VALUES ('+kunde_uid+',"'+t3_adresse.art.value+'","'+t3_adresse.adresse_formatiert.value+'","'+t3_adresse.strasse.value+'","'+t3_adresse.ort.value+'","'+t3_adresse.stadt.value+'","'+t3_adresse.plz.value+'","'+t3_adresse.adresse_erweitert.value+'")');
                    }

                }
                
            }            

            

            var sql_query_zuord;
            
            

            p_db.run(sql_query, getValueObject(o_kunde), function(err)
            {
                if (err)
                {
                    console.log('error in createKunde: ' + err.message);
                    return;
                }

                if (!existsAlready)
                {
                    last_uid = this.lastID;
                    //console.log('Kontakt erfolgreich INSERT ' + last_uid);                
                }
                else
                {
                    last_uid = uid;
                    // console.log('uid: ' + uid);
                    // console.log('Kontakt erfolgreich UPDATE ' + last_uid); 
                }
                
    



                var del_query = "DELETE FROM zuord_kontakt_kontaktart WHERE kontakt_uid = ?";

                p_db.run(del_query, last_uid, function(err) 
                {            
                    if (err!=null)
                    {
                        console.log('Fehler beim Löschen der Kontaktzuordnungen: ' + err);
                    }
            
                    // console.log('Kontaktzuordnungen wurden gelöscht: ' + last_uid)
                    // console.log('Erstelle Kontaktartzuordunngen für UID: ' + last_uid +  ' mit Kontaktarten: ' + p_kontaktart)

                    $.each(p_kontaktart, function(i,v) {
    
                        sql_query_zuord = 'INSERT INTO zuord_kontakt_kontaktart VALUES (' + last_uid + ', '+ v +')';
                        console.log('zuordQuery: ' + sql_query_zuord);
                
                        p_db.run(sql_query_zuord, [], function(err)
                        {
                            if (err)
                            {
                                console.log('error in createKunde: ' + err.message);
                                return;
                            }
                    
                            console.log('Kontakt wurde Kontaktart: ' + v + ' zugerodnet');
                        })
    
    
                    })          
                    

                    
                })
            
                var del_query = "DELETE FROM kontakt_email WHERE fk_kontakt_uid = ?";
                console.log(del_query + ' UID: ' + last_uid)

                p_db.run(del_query, last_uid, function(err) 
                {            
                    if (err!=null)
                    {
                        console.log('Fehler beim Löschen der Kontakt Emails: ' + err);
                    }                            

                    sql_query_email.forEach(function(item, index) 
                    {                        
                        console.log(item, index);
                        p_db.run(item, [], function(err) 
                        {                            
                            console.log('Email in DB eingetragen')
                        })
                    });
                })             
                
            
                var del_query_tel = "DELETE FROM kontakt_telefon WHERE fk_kontakt_uid = ?";
                console.log(del_query_tel + ' UID: ' + last_uid)

                p_db.run(del_query_tel, last_uid, function(err) 
                {            
                    if (err!=null)
                    {
                        console.log('Fehler beim Löschen der Kontakt Telefon: ' + err);
                    }
              
                    console.log('Telefonnummern wurden gelöscht: ' + last_uid)

                    sql_query_telefon.forEach(function(item, index) 
                    {                        
                        console.log(item, index);
                        p_db.run(item, [], function(err) 
                        {                            
                            console.log('Telefon in DB eingetragen')
                        })
                    });
                })                     

                var del_query_adr = "DELETE FROM kontakt_adresse WHERE fk_kontakt_uid = ?";
                console.log(del_query_adr + ' UID: ' + last_uid)

                p_db.run(del_query_adr, last_uid, function(err) 
                {            
                    if (err!=null)
                    {
                        console.log('Fehler beim Löschen der Kontakt Adressen: ' + err);
                    }
              
                    console.log('Adressen wurden gelöscht: ' + last_uid)

                    sql_query_adressen.forEach(function(item, index) 
                    {                        
                        console.log(item, index);
                        p_db.run(item, [], function(err) 
                        {                            
                            console.log('Adresse in DB eingetragen')
                        })
                    });
                })    

            })

            resolve(1);
    
})

};
module.exports  = createKunde;