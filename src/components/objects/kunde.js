const { exists } = require("fs");
const { resolve } = require("path");


var async_DBMODULE = require('./../../js/modules/db/async_db.js');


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

initKundeValues = function (v) 
{
    var v_obj = Object.create(Kunde);

    v_obj.google_guid.value = v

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


f_kundeExists = function(p_db, kunde_googleGuid)
{

    var kundeExists = false;
    console.log('----- Checking if contact with guid exists ---- ' + kunde_googleGuid)

    var uid = -1;
    var sql_query = "SELECT uid FROM kontakt WHERE google_guid = '" + kunde_googleGuid + "' LIMIT 1";

    p_db.all(sql_query, [], (err, rows) => 
    {            
        if (err)
        {
            console.log('error in kundeExists: ' + err.message);
            return false;
        }
        
        if (rows ==! undefined)
        {
            // Vorsicht wenn kein SQL Ergebnis rows = null
            rows.forEach((row) => 
            {
                if (row.UID > 0)
                {
                    console.log('--- Contact exists already....')
                    kundeExists = true;
                    uid = row.UID;
                    //return row.UID;
                }
                else
                {
                    console.log('--- Contact doesnt exists already....')
                    kundeExists = false;
                    uid = -1
                    
                    //return -1
                }
                
                console.log('---------')            
                //return uid
            })
                
        }
        else
        {
            console.log('--- Contact doesnt exists already....')
            kundeExists = false;
            uid = -1
        }

        return uid
    })        


};
module.exports = f_kundeExists;



// tempTable_importData.push( [ rowCounter, 
//     data[google_contact_csv_fields.CF2_V], // Google GUID 1
//     data[google_contact_csv_fields.CF1_V], // Kundenummer
//     data[google_contact_csv_fields.GroupMembership], // Kontaktart 3
//     data[google_contact_csv_fields.Organization],
//     data[google_contact_csv_fields.Name],
//     data[google_contact_csv_fields.NamePrefix],
//     data[google_contact_csv_fields.GivenName],
//     data[google_contact_csv_fields.FamilyName],
//     data[google_contact_csv_fields.NameSuffix],
//     data[google_contact_csv_fields.Notes], // 10
//     data[google_contact_csv_fields.Phone1Type], 
//     data[google_contact_csv_fields.Phone1Value],
//     data[google_contact_csv_fields.Phone2Type],
//     data[google_contact_csv_fields.Phone2Value],
//     data[google_contact_csv_fields.Phone3Type],
//     data[google_contact_csv_fields.Phone3Value],
//     data[google_contact_csv_fields.Phone4Type],
//     data[google_contact_csv_fields.Phone4Value],
//     data[google_contact_csv_fields.Email1Type],
//     data[google_contact_csv_fields.Email1Value], // 20
//     data[google_contact_csv_fields.Email2Type],
//     data[google_contact_csv_fields.Email2Value],
//     data[google_contact_csv_fields.Email3Type],
//     data[google_contact_csv_fields.Email3Value],
//     data[google_contact_csv_fields.Email4Type],
//     data[google_contact_csv_fields.Email4Value],
//     data[google_contact_csv_fields.StreetA1],
//     data[google_contact_csv_fields.AddressTypeA1],
//     data[google_contact_csv_fields.AddressA1],
//     data[google_contact_csv_fields.RegionA1], // 30
//     data[google_contact_csv_fields.CityA1],
//     data[google_contact_csv_fields.PostalCodeA1],
//     data[google_contact_csv_fields.CountryA1],
//     data[google_contact_csv_fields.StreetA2],
//     data[google_contact_csv_fields.AddressTypeA2],
//     data[google_contact_csv_fields.AddressA2],
//     data[google_contact_csv_fields.RegionA2],
//     data[google_contact_csv_fields.CityA2],
//     data[google_contact_csv_fields.PostalCodeA2],
//     data[google_contact_csv_fields.CountryA2], // 40                                        
//     data[google_contact_csv_fields.StreetA3],
//     data[google_contact_csv_fields.AddressTypeA3],
//     data[google_contact_csv_fields.AddressA3],
//     data[google_contact_csv_fields.RegionA3],
//     data[google_contact_csv_fields.CityA3],
//     data[google_contact_csv_fields.PostalCodeA3],
//     data[google_contact_csv_fields.CountryA3],
//     data[google_contact_csv_fields.StreetA4],
//     data[google_contact_csv_fields.AddressTypeA4],
//     data[google_contact_csv_fields.AddressA4], // 50
//     data[google_contact_csv_fields.RegionA4],
//     data[google_contact_csv_fields.CityA4],
//     data[google_contact_csv_fields.PostalCodeA4],
//     data[google_contact_csv_fields.CountryA4],
//    ])

// p_obj Parameter for index

//kundeExists = function(p_db, p_obj)


kundeExists2 = function(p_obj)
{
    async_DBMODULE.findContactByGOOGLEGUID(p_obj[1]).then(function(rc) {    
        return rc
    })
}


kundeExists = function(p_obj)
{
    return new Promise(function(resolve, reject) {

        var kundeExists = false;
        var g_uid = 0
        var g_kunde = initKunde();
        var g_emails = []
        var g_telefon = []
        var g_adressen = []
        var listKontaktarten = []
        var s_group = ''
        var uid = -1;
        var rc = -100;

        var sql_query = "SELECT uid FROM kontakt WHERE google_guid = '" + p_obj[1] + "' LIMIT 1";
    
        //var kundeEx = async_DBMODULE.findContactByGOOGLEGUID(p_obj[1])
        //console.log('kundeEX: ' + kundeEx)        

        // async_DBMODULE.findContactByGOOGLEGUID(p_obj[1]).then(kundeEx => {
        //     console.log('kundeEX: ' + kundeEx)        
        // })

        async_DBMODULE.findContactByGOOGLEGUID(p_obj[1]).then(function(rc) {
    
            resolve(rc)

        })
        
        
        return


        p_db.all(sql_query, [], (err, rows) => 
        {                        
            if (err)
            {
                console.log('error in kundeExists: ' + err.message);
                resolve(-1);
            }

            if (rows === undefined)
            {
                console.log('rows ist NULL')
                resolve(-1)
            }

            rows.forEach((row) => 
            {
                if (row.UID > 0)
                {
                    g_uid = row.UID
                    console.log('..Contact existing with UID: ' + row.UID)
                    kundeExists = true;
           
                    resolve(g_uid)
           
                }
                else
                {
                    g_uid = 0
                    //kundeExists = false;
                    console.log('..Contact doesnt exists')
           
                    resolve(g_uid)           
                }

            })
        
        
        //})  // p_db.ALL

             // -----------------------------------------------------------
              // -----------------------------------------------------------
              
            //   listKontaktarten = []
            //   group = p_obj[3]                    
            //   s_group = group.split(":::");
            //   $.each(s_group, function(idx, val) 
            //   {                            
            //       s_group[idx] = val.trim();    
            //   })      

            //   if ($.inArray("Lieferanten", s_group) != -1) { listKontaktarten.push(6); }   
            //   if ($.inArray("Kunden", s_group) != -1) { listKontaktarten.push(7); }
            //   if ($.inArray("Sonstiges", s_group) != -1)  { listKontaktarten.push(8); }          
            //   if ($.inArray("Privat", s_group) != -1) { listKontaktarten.push(9); }                    
            //   if ($.inArray("Kollegen", s_group) != -1) { listKontaktarten.push(10); }                               
            //   if ($.inArray("Shows4Kids", s_group) != -1) { listKontaktarten.push(11); }             
            //   if ($.inArray("Familie", s_group) != -1) { listKontaktarten.push(12); }                              
            //   if ($.inArray("Ärzte", s_group) != -1) { listKontaktarten.push(13); }  
            //   if ($.inArray("Behörden", s_group) != -1) { listKontaktarten.push(15); }              
            //   if ($.inArray("Restaurants", s_group) != -1) { listKontaktarten.push(14); }           

            //   g_kunde = null
            //   g_kunde = initKunde();            
            //   g_kunde.uid.value = g_uid;
            //   g_kunde.group_membership.value = p_obj[3]

            //   g_kunde.google_guid.value = p_obj[1]
            //   g_kunde.kundennummer.value = p_obj[2]

            //   g_kunde.organisation.value = p_obj[4]
            //   g_kunde.name.value = p_obj[5]
            //   g_kunde.name_prefix.value = p_obj[6]
            //   g_kunde.vorname.value = p_obj[7]
            //   g_kunde.nachname.value = p_obj[8]
            //   g_kunde.name_suffix.value = p_obj[9]
            //   g_kunde.notizen.value = p_obj[10]       

            //   g_kunde.telefon[0].telefon_art.value = "";
            //   g_kunde.telefon[0].telefon.value = "";
            //   g_kunde.telefon[1].telefon_art.value = "";
            //   g_kunde.telefon[1].telefon.value = "";
            //   g_kunde.telefon[2].telefon_art.value = "";
            //   g_kunde.telefon[2].telefon.value = "";
            //   g_kunde.telefon[3].telefon_art.value = "";
            //   g_kunde.telefon[3].telefon.value = "";

            //   g_kunde.emails[0].art.value = "";
            //   g_kunde.emails[0].email.value = "";
            //   g_kunde.emails[1].art.value = "";
            //   g_kunde.emails[1].email.value = "";
            //   g_kunde.emails[2].art.value = "";
            //   g_kunde.emails[2].email.value = "";
            //   g_kunde.emails[3].art.value = "";
            //   g_kunde.emails[3].email.value = "";

            //   g_kunde.adressen[0].art.value = "";
            //   g_kunde.adressen[0].adresse_formatiert.value = "";
            //   g_kunde.adressen[0].strasse.value = ""
            //   g_kunde.adressen[0].ort.value = ""
            //   g_kunde.adressen[0].stadt.value = ""
            //   g_kunde.adressen[0].plz.value = ""
            //   g_kunde.adressen[0].land.value = ""
            //   g_kunde.adressen[0].adresse_erweitert.value = ""

            //   g_kunde.adressen[1].art.value = "";
            //   g_kunde.adressen[1].adresse_formatiert.value = "";
            //   g_kunde.adressen[1].strasse.value = ""
            //   g_kunde.adressen[1].ort.value = ""
            //   g_kunde.adressen[1].stadt.value = ""
            //   g_kunde.adressen[1].plz.value = ""
            //   g_kunde.adressen[1].land.value = ""
            //   g_kunde.adressen[1].adresse_erweitert.value = ""

            //   g_kunde.adressen[2].art.value = "";
            //   g_kunde.adressen[2].adresse_formatiert.value = "";
            //   g_kunde.adressen[2].strasse.value = ""
            //   g_kunde.adressen[2].ort.value = ""
            //   g_kunde.adressen[2].stadt.value = ""
            //   g_kunde.adressen[2].plz.value = ""
            //   g_kunde.adressen[2].land.value = ""
            //   g_kunde.adressen[2].adresse_erweitert.value = ""
              
            //   g_kunde.adressen[3].art.value = "";
            //   g_kunde.adressen[3].adresse_formatiert.value = "";
            //   g_kunde.adressen[3].strasse.value = ""
            //   g_kunde.adressen[3].ort.value = ""
            //   g_kunde.adressen[3].stadt.value = ""
            //   g_kunde.adressen[3].plz.value = ""
            //   g_kunde.adressen[3].land.value = ""
            //   g_kunde.adressen[3].adresse_erweitert.value = ""        


            //   if (p_obj[12] != "")  // Phone1Value               
            //   {
            //     g_kunde.telefon[0].telefon_art.value = p_obj[11]
            //     g_kunde.telefon[0].telefon.value = p_obj[12]
            //   }

            //   if (p_obj[14] != "") // Phone2Value                
            //   {
            //     g_kunde.telefon[1].telefon_art.value = p_obj[13]
            //     g_kunde.telefon[1].telefon.value = p_obj[14]
            //   }            

            //   if (p_obj[16] != "") // Phone3Value                
            //   {
            //     g_kunde.telefon[2].telefon_art.value = p_obj[15]
            //     g_kunde.telefon[2].telefon.value = p_obj[16]
            //   }           
              
            //   if (p_obj[18] != "") // Phone4Value                          
            //   {
            //     g_kunde.telefon[3].telefon_art.value = p_obj[17]
            //     g_kunde.telefon[3].telefon.value = p_obj[18]
            //   }         
              
            // //   if (data[google_contact_csv_fields.Email1Value] != "")                 
            // //   {
            // //     p_email = initKundeEmail()
            // //     p_email.fk_kontakt_uid.value = p_uid
            // //     p_email.email_art.value = data[google_contact_csv_fields.Email1Type];                 
            // //     p_email.email.value = data[google_contact_csv_fields.Email1Value];
            // //     console.log('Art: ' + p_email.email_art.value)
            // //     console.log('Email: ' + p_email.email.value)
  
            // //     //g_kunde.emails.push(p_email)
            // //     g_kunde.emails[0].art.value = data[google_contact_csv_fields.Email1Type]; 
            // //     g_kunde.emails[0].email.value = data[google_contact_csv_fields.Email1Value]; 
            // //     g_emails.push(p_email)
            // //   }
            // //   if (data[google_contact_csv_fields.Email2Value] != "")                 
            // //   {
            // //     p_email2 = initKundeEmail()
            // //     p_email2.fk_kontakt_uid.value = p_uid
            // //     p_email2.email_art.value = data[google_contact_csv_fields.Email2Type];                 
            // //     p_email2.email.value = data[google_contact_csv_fields.Email2Value];
            // //     console.log('Art2: ' + p_email2.email_art.value)
            // //     console.log('Email2: ' + p_email2.email.value)
  
            // //     g_kunde.emails[1].art.value = data[google_contact_csv_fields.Email2Type]; 
            // //     g_kunde.emails[1].email.value = data[google_contact_csv_fields.Email2Value]; 
            // //     g_emails.push(p_email2)
            // //   }    
            // //   if (data[google_contact_csv_fields.Email3Value] != "")                 
            // //   {
            // //     p_email3 = initKundeEmail()
            // //     p_email3.fk_kontakt_uid.value = p_uid
            // //     p_email3.email_art.value = data[google_contact_csv_fields.Email3Type];                 
            // //     p_email3.email.value = data[google_contact_csv_fields.Email3Value];
            // //     console.log('Art3: ' + p_email3.email_art.value)
            // //     console.log('Email3: ' + p_email3.email.value)
  
            // //     g_kunde.emails[2].art.value = data[google_contact_csv_fields.Email3Type]; 
            // //     g_kunde.emails[2].email.value = data[google_contact_csv_fields.Email3Value];              
            // //     g_emails.push(p_email3)
            // //   }      
            // //   if (data[google_contact_csv_fields.Email4Value] != "")                 
            // //   {
            // //     p_email4 = initKundeEmail()
            // //     p_email4.fk_kontakt_uid.value = p_uid
            // //     p_email4.email_art.value = data[google_contact_csv_fields.Email4Type];                 
            // //     p_email4.email.value = data[google_contact_csv_fields.Email4Value];
            // //     console.log('Art4: ' + p_email4.email_art.value)
            // //     console.log('Email4: ' + p_email4.email.value)
  
            // //     g_kunde.emails[3].art.value = data[google_contact_csv_fields.Email4Type]; 
            // //     g_kunde.emails[3].email.value = data[google_contact_csv_fields.Email4Value];              
            // //     g_emails.push(p_email4)
            // //   }              

            // // -----------------------------------------------------------
            // // -----------------------------------------------------------
            
            //         f_createKunde(p_db, g_kunde, listKontaktarten, kundeExists)
            //         console.log('----------------------- kundeExists END ---------------------------------- ' + p_obj[1])
                    
            //         resolve(-1);

        })  // p_db.ALL

    })


};
module.exports = kundeExists;

// createKunde = function(p_db, o_kunde, o_emails, o_telefon, o_adressen, p_kontaktart, existsAlready)
// {    

//     return new Promise(function(resolve, reject) 
//     {        
//             var sql_query = "";
//             var sql_data;
//             var sql_insert_fields = "";
//             var sql_insert_fields_email = "";
//             var sql_update_fields = "";
//             var sql_update_fields_email = "";
//             var sql_placeholder = "";
//             var sql_placeholder_email = "";
//             var n = 0;
//             var k = 0;
//             var last_uid;

//             if (existsAlready)
//             {   // UPDATE STATEMENT
//                 console.log('------------------------------- UPDATE ---------------------------' + o_kunde.uid.value)
//                 var uid = o_kunde.uid.value;

//                 // KUNDE
//                 $.each(o_kunde, function(i,v) 
//                 {                    
//                     if (i != 'uid' && i != 'emails' && i != 'telefon' && i != 'adressen')
//                     {                   
//                         sql_update_fields = sql_update_fields + i + ' = ?, ';                  

//                     }   
//                     else
//                     {
//                         last_uid = v.value;
//                     }
                    
//                     n++;
//                 })

//                 sql_update_fields = sql_update_fields.substring(0,sql_update_fields.length-2);
//                 sql_query = 'UPDATE kontakt SET ' + sql_update_fields + ' WHERE uid = ' + uid;

//             }
//             else
//             {   // INSERT STATEMENT
//                 //console.log('------------------------------- INSERT ---------------------------')
//                 $.each(o_kunde, function(i,v) {
                    
//                     if (i != 'uid' && i != 'emails' && i != 'telefon' && i != 'adressen')
//                     {   
//                         // create insert string for statement
//                         sql_insert_fields = sql_insert_fields + i;
//                         sql_placeholder = sql_placeholder + '?';

//                         if (n>0)
//                         {        
//                             sql_insert_fields = sql_insert_fields + ', ';
//                             sql_placeholder = sql_placeholder + ', ';
//                         }                
//                     }   
                    
//                     n++;
//                 })

//                 sql_insert_fields = sql_insert_fields.substring(0,sql_insert_fields.length-2)
//                 sql_placeholder = sql_placeholder.substring(0,sql_placeholder.length-2)    
//                 sql_query = 'INSERT INTO kontakt (' + sql_insert_fields + ') VALUES (' + sql_placeholder +')';
                

//             }        


//             var kunde_uid 
//             var sql_query_email = []
//             var sql_query_telefon = []
//             var sql_query_adressen = []

//             // Nacher ist o_kunde.emails nicht mehr richtig befüllt deswegen Schreiben der INSERT Queries vorher
//             // 2x importieren
//             //if (existsAlready)
//             {
//                 kunde_uid = uid

//                 for (let t3_email of o_kunde.emails)
//                 {                                                
//                     if (t3_email.art.value != "" && t3_email.art.value !== undefined && t3_email.email.value != "" && t3_email.email.value !== undefined)
//                     {    
//                         sql_query_email.push('INSERT INTO kontakt_email (fk_kontakt_uid, email_art, email) VALUES ('+kunde_uid+',"'+t3_email.art.value+'","'+t3_email.email.value+'")');
//                     }
//                 }        
            
//                 for (let t3_telefon of o_kunde.telefon)
//                 {                                                
//                     if (t3_telefon.telefon_art.value != "" && t3_telefon.telefon.value != "")
//                     {                            
//                         sql_query_telefon.push('INSERT INTO kontakt_telefon (fk_kontakt_uid, telefon_art, telefon) VALUES ('+kunde_uid+',"'+t3_telefon.telefon_art.value+'","'+t3_telefon.telefon.value+'")');
//                     }
//                 }   

//                 for (let t3_adresse of o_kunde.adressen)
//                 {    
//                     if (t3_adresse.strasse.value != "" && t3_adresse.strasse.value !== undefined && /*t3_adresse.art.value != "" && */t3_adresse.art.value !== undefined)
//                     {
//                         sql_query_adressen.push('INSERT INTO kontakt_adresse (fk_kontakt_uid, adress_art, adresse_formatiert, strasse, ort, stadt, plz, adresse_erweitert) VALUES ('+kunde_uid+',"'+t3_adresse.art.value+'","'+t3_adresse.adresse_formatiert.value+'","'+t3_adresse.strasse.value+'","'+t3_adresse.ort.value+'","'+t3_adresse.stadt.value+'","'+t3_adresse.plz.value+'","'+t3_adresse.adresse_erweitert.value+'")');
//                     }

//                 }
                
//             }            

            

//             var sql_query_zuord;
            


//             p_db.run(sql_query, getValueObject(o_kunde), function(err)
//             {
//                 if (err)
//                 {
//                     console.log('error in createKunde: ' + err.message);
//                     return;
//                 }

//                 if (!existsAlready)
//                 {
//                     last_uid = this.lastID;
//                     //console.log('Kontakt erfolgreich INSERT ' + last_uid);                
//                 }
//                 else
//                 {
//                     last_uid = uid;
//                     // console.log('uid: ' + uid);
//                     // console.log('Kontakt erfolgreich UPDATE ' + last_uid); 
//                 }
                
//                 var del_query = "DELETE FROM zuord_kontakt_kontaktart WHERE kontakt_uid = ?";

//                 p_db.run(del_query, last_uid, function(err) 
//                 {            
//                     if (err!=null)
//                     {
//                         console.log('Fehler beim Löschen der Kontaktzuordnungen: ' + err);
//                     }
            
//                     // console.log('Kontaktzuordnungen wurden gelöscht: ' + last_uid)
//                     // console.log('Erstelle Kontaktartzuordunngen für UID: ' + last_uid +  ' mit Kontaktarten: ' + p_kontaktart)

//                     $.each(p_kontaktart, function(i,v) {
    
//                         sql_query_zuord = 'INSERT INTO zuord_kontakt_kontaktart VALUES (' + last_uid + ', '+ v +')';
//                         console.log('zuordQuery: ' + sql_query_zuord);
//                         console.log('last_uid: ' + last_uid);
                
//                         if (last_uid != -1)
//                         {
//                             p_db.run(sql_query_zuord, [], function(err)
//                             {
//                                 if (err)
//                                 {
//                                     console.log('error in createKunde: ' + err.message);
//                                     return;
//                                 }
                        
//                                 //console.log('Kontakt wurde Kontaktart: ' + v + ' zugerodnet');
//                             })                        
//                         }
//                         else
//                         {
//                             return;
//                         }
    
    
//                     })          
                    

                    
//                 })
            
//                 var del_query = "DELETE FROM kontakt_email WHERE fk_kontakt_uid = ?";
//                 //console.log(del_query + ' UID: ' + last_uid)

//                 p_db.run(del_query, last_uid, function(err) 
//                 {            
//                     if (err!=null)
//                     {
//                         console.log('Fehler beim Löschen der Kontakt Emails: ' + err);
//                     }                            

//                     sql_query_email.forEach(function(item, index) 
//                     {                        
//                         console.log(item, index);
//                         p_db.run(item, [], function(err) 
//                         {                            
//                             console.log('Email in DB eingetragen')
//                         })
//                     });
//                 })             
                
            
//                 var del_query_tel = "DELETE FROM kontakt_telefon WHERE fk_kontakt_uid = ?";
//                 //console.log(del_query_tel + ' UID: ' + last_uid)

//                 p_db.run(del_query_tel, last_uid, function(err) 
//                 {            
//                     if (err!=null)
//                     {
//                         console.log('Fehler beim Löschen der Kontakt Telefon: ' + err);
//                     }
              
//                     console.log('Telefonnummern wurden gelöscht: ' + last_uid)

//                     sql_query_telefon.forEach(function(item, index) 
//                     {                        
//                         console.log(item, index);
//                         p_db.run(item, [], function(err) 
//                         {                            
//                             console.log('Telefon in DB eingetragen')
//                         })
//                     });
//                 })                     

//                 var del_query_adr = "DELETE FROM kontakt_adresse WHERE fk_kontakt_uid = ?";
//                 //console.log(del_query_adr + ' UID: ' + last_uid)

//                 p_db.run(del_query_adr, last_uid, function(err) 
//                 {            
//                     if (err!=null)
//                     {
//                         console.log('Fehler beim Löschen der Kontakt Adressen: ' + err);
//                     }
              
//                     console.log('Adressen wurden gelöscht: ' + last_uid)

//                     sql_query_adressen.forEach(function(item, index) 
//                     {                        
//                         console.log(item, index);
//                         p_db.run(item, [], function(err) 
//                         {                            
//                             console.log('Adresse in DB eingetragen')
//                         })
//                     });
//                 })    

//             })

//             resolve(1);
    
// })

// };
// module.exports  = createKunde;



f_createKundeNEW = function(p_sqliteDB, o_kunde, p_kontaktart, p_status)
{
    var sql_query = "";
    var sql_query_zuord;
    var sql_data;
    var sql_insert_fields = "";
    var sql_insert_fields_email = "";
    var sql_update_fields = "";
    var sql_update_fields_email = "";
    var sql_placeholder = "";
    var sql_placeholder_email = "";
    
    var uid
    var kunde_uid 
    var sql_query_email = []
    var sql_query_telefon = []
    var sql_query_adressen = []

    var n = 0;
    var k = 0;
    var last_uid;

    // **************************************************************************************************************
    // 1. Step - Creating Contact
    //

    // INSERT STATEMENT
    if (p_status == -1)
    {
        uid = 0

        $.each(o_kunde, function(i,v) {
            
            if (i != 'uid' && i != 'emails' && i != 'telefon' && i != 'adressen')
            {   
                // create insert string for statement
                sql_insert_fields = sql_insert_fields + i
                sql_placeholder = sql_placeholder + '?'

                if (n>0)
                {        
                    sql_insert_fields = sql_insert_fields + ', '
                    sql_placeholder = sql_placeholder + ', '
                }                
            }   
            
            n++
        })

        sql_insert_fields = sql_insert_fields.substring(0,sql_insert_fields.length-2)
        sql_placeholder = sql_placeholder.substring(0,sql_placeholder.length-2)    
        sql_query = 'INSERT INTO kontakt (' + sql_insert_fields + ') VALUES (' + sql_placeholder +')'        
        console.log('INSERT: ' + sql_query)

        last_uid = p_sqliteDB.run(sql_query,  getValueObject(o_kunde))     
    }
    else
    {
        uid = o_kunde.uid.value

        // KUNDE
        $.each(o_kunde, function(i,v) 
        {                    
            if (i != 'uid' && i != 'emails' && i != 'telefon' && i != 'adressen')
            {                   
                sql_update_fields = sql_update_fields + i + ' = ?, '
            }   
            else
            {
                last_uid = v.value
            }
            
            n++
        })

        sql_update_fields = sql_update_fields.substring(0,sql_update_fields.length-2)
        sql_query = 'UPDATE kontakt SET ' + sql_update_fields + ' WHERE uid = ' + uid
        console.log('UPDATE: ' + sql_query)

        update_uid = p_sqliteDB.run(sql_query, getValueObject(o_kunde))     
    }

            
    
    //
    // 1. Step - Creating Contact
    // **************************************************************************************************************
    
    // **************************************************************************************************************
    // 2. Step - Kontakzuordnungen
    //
    if (p_status == -1)
    {
        kontakt_zuord_uid = last_uid
    }
    else
    {
        del_query = "DELETE FROM zuord_kontakt_kontaktart WHERE kontakt_uid = " + uid
        p_sqliteDB.run(del_query)

        kontakt_zuord_uid = uid
    }

    $.each(p_kontaktart, function(i,v) {
    
        sql_query_zuord = 'INSERT INTO zuord_kontakt_kontaktart VALUES (' + kontakt_zuord_uid + ', '+ v +')'
        // console.log('zuordQuery: ' + sql_query_zuord)
        // console.log('last_uid: ' + kontakt_zuord_uid)

        if (kontakt_zuord_uid != -1)
        {
            p_sqliteDB.run(sql_query_zuord)
        }


    })     
    // 
    // 2. Step - Kontakzuordnungen
    // **************************************************************************************************************

    // **************************************************************************************************************
    // 3. Step - Additional contact data
    //

    if (p_status == -1)
    {
        kunde_uid = last_uid
    }
    else
    {
        console.log('---------------------- Lösche Telefon, Email.. ')
        del_query = "DELETE FROM kontakt_email WHERE fk_kontakt_uid = " + uid
        p_sqliteDB.run(del_query)

        del_query = "DELETE FROM kontakt_telefon WHERE fk_kontakt_uid = " + uid
        p_sqliteDB.run(del_query)        

        del_query = "DELETE FROM kontakt_adresse WHERE fk_kontakt_uid = " + uid
        p_sqliteDB.run(del_query)        

        kunde_uid = uid
    }

    if (kunde_uid != -1)
    {

        for (let t3_email of o_kunde.emails)
        {                                                
            if (t3_email.art.value != "" && t3_email.art.value !== undefined && t3_email.email.value != "" && t3_email.email.value !== undefined)
            {    
                ins_email_query = 'INSERT INTO kontakt_email (fk_kontakt_uid, email_art, email) VALUES ('+kunde_uid+',"'+t3_email.art.value+'","'+t3_email.email.value+'")'            
                e = p_sqliteDB.run(ins_email_query)          
                console.log('email inserted: ' + t3_email.email.value)
                
            }
        }    

        for (let t3_telefon of o_kunde.telefon)
        {                                                
            // viele Einträge ohne Bezeichnung
            //if (t3_telefon.telefon_art.value != "" && t3_telefon.telefon.value != "")
            if (t3_telefon.telefon.value != "")
            {                            
                ins_telefon_query = 'INSERT INTO kontakt_telefon (fk_kontakt_uid, telefon_art, telefon) VALUES ('+kunde_uid+',"'+t3_telefon.telefon_art.value+'","'+t3_telefon.telefon.value+'")'
                // console.log(ins_telefon_query)
                t = p_sqliteDB.run(ins_telefon_query)
                console.log('telefon inserted: ' + t3_telefon.telefon.value)
            }
        }           

        for (let t3_adresse of o_kunde.adressen)
        {    
            //if (t3_adresse.strasse.value != "" && t3_adresse.strasse.value !== undefined && /*t3_adresse.art.value != "" && */t3_adresse.art.value !== undefined)
            //if (t3_adresse.art.value !== undefined)
            {
                ins_adresse_query = 'INSERT INTO kontakt_adresse (fk_kontakt_uid, adress_art, adresse_formatiert, strasse, ort, stadt, plz, adresse_erweitert) VALUES ('+kunde_uid+',"'+t3_adresse.art.value+'","'+t3_adresse.adresse_formatiert.value+'","'+t3_adresse.strasse.value+'","'+t3_adresse.ort.value+'","'+t3_adresse.stadt.value+'","'+t3_adresse.plz.value+'","'+t3_adresse.adresse_erweitert.value+'")'
                a = p_sqliteDB.run(ins_adresse_query)
                console.log('adresse_formatiert inserted: ' + t3_adresse.adresse_formatiert.value)
                console.log('adresse_strasse inserted: ' + t3_adresse.strasse.value)
                console.log('adresse_ort inserted: ' + t3_adresse.ort.value)
                console.log('adresse_stadt inserted: ' + t3_adresse.stadt.value)
                console.log('adresse_plz inserted: ' + t3_adresse.plz.value)
            }
        }           

    }
    
    // 
    // 3. Step - Additional contact data
    // **************************************************************************************************************

}
module.exports  = f_createKundeNEW;


// f_createKunde = function(p_db, o_kunde, p_kontaktart, existsAlready)
// {    

//     return new Promise(function(resolve, reject) 
//     {        
//             var sql_query = "";
//             var sql_query_zuord;
//             var sql_data;
//             var sql_insert_fields = "";
//             var sql_insert_fields_email = "";
//             var sql_update_fields = "";
//             var sql_update_fields_email = "";
//             var sql_placeholder = "";
//             var sql_placeholder_email = "";
            
//             var uid
//             var kunde_uid 
//             var sql_query_email = []
//             var sql_query_telefon = []
//             var sql_query_adressen = []

//             var n = 0;
//             var k = 0;
//             var last_uid;


//             //
//             //     CREATING STATEMENTS
//             // 

//             if (existsAlready)
//             {   // UPDATE STATEMENT
//                 //console.log('------------------------------- UPDATE ---------------------------')
//                 uid = o_kunde.uid.value;

//                 // KUNDE
//                 $.each(o_kunde, function(i,v) 
//                 {                    
//                     if (i != 'uid' && i != 'emails' && i != 'telefon' && i != 'adressen')
//                     {                   
//                         sql_update_fields = sql_update_fields + i + ' = ?, ';                  

//                     }   
//                     else
//                     {
//                         last_uid = v.value;
//                     }
                    
//                     n++;
//                 })

//                 sql_update_fields = sql_update_fields.substring(0,sql_update_fields.length-2);
//                 sql_query = 'UPDATE kontakt SET ' + sql_update_fields + ' WHERE uid = ' + uid;
//             }
//             else
//             {   // INSERT STATEMENT
//                 //console.log('------------------------------- INSERT ---------------------------')
//                 uid = 0

//                 $.each(o_kunde, function(i,v) {
                    
//                     if (i != 'uid' && i != 'emails' && i != 'telefon' && i != 'adressen')
//                     {   
//                         // create insert string for statement
//                         sql_insert_fields = sql_insert_fields + i;
//                         sql_placeholder = sql_placeholder + '?';

//                         if (n>0)
//                         {        
//                             sql_insert_fields = sql_insert_fields + ', ';
//                             sql_placeholder = sql_placeholder + ', ';
//                         }                
//                     }   
                    
//                     n++;
//                 })

//                 sql_insert_fields = sql_insert_fields.substring(0,sql_insert_fields.length-2)
//                 sql_placeholder = sql_placeholder.substring(0,sql_placeholder.length-2)    
//                 sql_query = 'INSERT INTO kontakt (' + sql_insert_fields + ') VALUES (' + sql_placeholder +')';                
//             }        

//             // Nacher ist o_kunde.emails nicht mehr richtig befüllt deswegen Schreiben der INSERT Queries vorher
//             // 2x importieren
//             if (existsAlready)
//             {
//                 kunde_uid = uid

//                 for (let t3_email of o_kunde.emails)
//                 {                                                
//                     if (t3_email.art.value != "" && t3_email.art.value !== undefined && t3_email.email.value != "" && t3_email.email.value !== undefined)
//                     {    
//                         sql_query_email.push('INSERT INTO kontakt_email (fk_kontakt_uid, email_art, email) VALUES ('+kunde_uid+',"'+t3_email.art.value+'","'+t3_email.email.value+'")');
//                     }
//                 }        
            
//                 for (let t3_telefon of o_kunde.telefon)
//                 {                                                
//                     // viele Einträge ohne Bezeichnung
//                     //if (t3_telefon.telefon_art.value != "" && t3_telefon.telefon.value != "")
//                     if (t3_telefon.telefon.value != "")
//                     {                            
//                         sql_query_telefon.push('INSERT INTO kontakt_telefon (fk_kontakt_uid, telefon_art, telefon) VALUES ('+kunde_uid+',"'+t3_telefon.telefon_art.value+'","'+t3_telefon.telefon.value+'")');
//                     }
//                 }   

//                 for (let t3_adresse of o_kunde.adressen)
//                 {    
//                     if (t3_adresse.strasse.value != "" && t3_adresse.strasse.value !== undefined && /*t3_adresse.art.value != "" && */t3_adresse.art.value !== undefined)
//                     {
//                         sql_query_adressen.push('INSERT INTO kontakt_adresse (fk_kontakt_uid, adress_art, adresse_formatiert, strasse, ort, stadt, plz, adresse_erweitert) VALUES ('+kunde_uid+',"'+t3_adresse.art.value+'","'+t3_adresse.adresse_formatiert.value+'","'+t3_adresse.strasse.value+'","'+t3_adresse.ort.value+'","'+t3_adresse.stadt.value+'","'+t3_adresse.plz.value+'","'+t3_adresse.adresse_erweitert.value+'")');
//                     }

//                 }                
//             }       

//             //
//             //     CREATING QUERY STATEMENTS
//             // 


//             //
//             //     INSERTING/UPDATING CONTACT

                     
//             p_db.run(sql_query, getValueObject(o_kunde), function(err)
//             {
//                 if (err)
//                 {
//                     console.log('error in createKunde: ' + err.message);
//                     return;
//                 }

//                 if (!existsAlready)
//                 {
//                     last_uid = this.lastID;
//                     console.log('Kontakt erfolgreich INSERT ' + last_uid);                                          
//                 }
//                 else
//                 {
//                     last_uid = uid
//                     // console.log('uid: ' + uid);
//                      console.log('Kontakt erfolgreich UPDATE ' + last_uid); 
//                 }                 

//                 var del_query = "DELETE FROM zuord_kontakt_kontaktart WHERE kontakt_uid = ?";

//                 p_db.run(del_query, last_uid, function(err) 
//                 {            
//                     if (err!=null)
//                     {
//                         console.log('Fehler beim Löschen der Kontaktzuordnungen: ' + err);
//                     }
            
//                     // console.log('Kontaktzuordnungen wurden gelöscht: ' + last_uid)
//                     // console.log('Erstelle Kontaktartzuordunngen für UID: ' + last_uid +  ' mit Kontaktarten: ' + p_kontaktart)

//                     $.each(p_kontaktart, function(i,v) {
    
//                         sql_query_zuord = 'INSERT INTO zuord_kontakt_kontaktart VALUES (' + last_uid + ', '+ v +')';
//                         console.log('zuordQuery: ' + sql_query_zuord);
//                         console.log('last_uid: ' + last_uid);
                
//                         if (last_uid != -1)
//                         {
//                             p_db.run(sql_query_zuord, [], function(err)
//                             {
//                                 if (err)
//                                 {
//                                     console.log('error in createKunde: ' + err.message);
//                                     return;
//                                 }
                        
//                                 //console.log('Kontakt wurde Kontaktart: ' + v + ' zugerodnet');
//                             })
//                         }
//                         else
//                         {
//                             return;
//                         }
    
    
//                     })                                                  

//                     if (!existsAlready) { resolve(last_uid) }
//                 })

                
            
//                 if (existsAlready)
//                 {

//                     var del_query = "DELETE FROM kontakt_email WHERE fk_kontakt_uid = ?";
//                     //console.log(del_query + ' UID: ' + last_uid)

//                     p_db.run(del_query, last_uid, function(err) 
//                     {            
//                         if (err!=null)
//                         {
//                             console.log('Fehler beim Löschen der Kontakt Emails: ' + err);
//                         }                            

//                         sql_query_email.forEach(function(item, index) 
//                         {                        
//                             console.log(item, index);
//                             p_db.run(item, [], function(err) 
//                             {                            
//                                 console.log('Email in DB eingetragen')
//                             })
//                         });

//                     })   


//                     var del_query_tel = "DELETE FROM kontakt_telefon WHERE fk_kontakt_uid = ?";
//                     //console.log(del_query_tel + ' UID: ' + last_uid)

//                     p_db.run(del_query_tel, last_uid, function(err) 
//                     {            
//                         if (err!=null)
//                         {
//                             console.log('Fehler beim Löschen der Kontakt Telefon: ' + err);
//                         }
                    
//                         console.log('Telefonnummern wurden gelöscht: ' + last_uid)

//                         sql_query_telefon.forEach(function(item, index) 
//                         {                        
//                             console.log(item, index);
//                             p_db.run(item, [], function(err) 
//                             {                            
//                                 console.log('Telefon in DB eingetragen')
//                             })
//                         });


//                     })    



//                     var del_query_adr = "DELETE FROM kontakt_adresse WHERE fk_kontakt_uid = ?";
//                     //console.log(del_query_adr + ' UID: ' + last_uid)

//                     p_db.run(del_query_adr, last_uid, function(err) 
//                     {            
//                         if (err!=null)
//                         {
//                             console.log('Fehler beim Löschen der Kontakt Adressen: ' + err);
//                         }
                    
//                         console.log('Adressen wurden gelöscht: ' + last_uid)

//                         sql_query_adressen.forEach(function(item, index) 
//                         {                        
//                             console.log(item, index);
//                             p_db.run(item, [], function(err) 
//                             {                            
//                                 console.log('Adresse in DB eingetragen')
//                             })
//                         });
//                     })   

                          
//                 }
//                 else
//                 {
//                     console.log('RESOLVING INSERT '+ last_uid +'....................................................................')
//                     resolve(last_uid)
//                 }
            
                 



//             })

//             console.log('RESOLVING UPDATE '+ last_uid +'....................................................................')
//             resolve(last_uid)
//             //return(last_uid);
    
//     })
    

// };
// module.exports  = f_createKunde;
