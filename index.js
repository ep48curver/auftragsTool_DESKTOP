// This file is required by the index.html file and will
// be executed in the renderer process for that window.
// No Node.js APIs are available in this process because
// `nodeIntegration` is turned off. Use `preload.js` to
// selectively enable features needed in the rendering
// process.


const path = require('path');
const sqlite = require('sqlite3').verbose();
const electron = require('electron')
const {ipcRenderer} = require('electron')

var app = require('electron').remote; 
var dialog = app.dialog;
var fs = require('fs');
var filePaths;

const csv = require('csv-parser');

require('./src/components/objects/kunde');
require('./src/components/objects/kunde_email');
require('./src/components/objects/lieferant');
require('./src/components/objects/dokument');


var google_contact_csv_fields = {

  // CustomFields for GUID, Kundennummer 
  "CF1_T": "Custom Field 1 - Type",
  "CF1_V": "Custom Field 1 - Value",       
  "CF2_T": "Custom Field 2 - Type",
  "CF2_V": "Custom Field 2 - Value",       

  "Organization": "Organization 1 - Name",

  "GroupMembership": "Group Membership",    // Labels von Google zum Auslesen der Kontaktart (Lieferant, Kunde, ...)
  "Name": "Name",                        // kompletter Name mit Pre/suffix
  
  "AdditionalName": "Additional Name",
  "BillingInformation": "Billing Information",
  "Birthday": "Birthday",

  "FamilyName": "Family Name",
  "Gender": "Gender",
  "GivenName": "Given Name",
  "GivenNameYomi": "Given Name Yomi",
  "NamePrefix": "Name Prefix",
  "NameSuffix": "Name Suffix",

  "Notes": "Notes",

  // complete adresse with street zip city country
  "AddressTypeA1": "Address 1 - Type",
  "AddressA1": "Address 1 - Formatted",
  "CityA1": "Address 1 - City",
  "CountryA1": "Address 1 - Country",
  "ExtendedAddressA1": "Address 1 - Extended Address",
  "PostalCodeA1": "Address 1 - Postal Code",
  "RegionA1": "Address 1 - Region",
  "StreetA1": "Address 1 - Street",

  "AddressTypeA2": "Address 2 - Type",
  "AddressA2": "Address 2 - Formatted",
  "CityA2": "Address 2 - City",
  "CountryA2": "Address 2 - Country",
  "ExtendedAddressA2": "Address 2 - Extended Address",
  "PostalCodeA2": "Address 2 - Postal Code",
  "RegionA2": "Address 2 - Region",
  "StreetA2": "Address 2 - Street",

  "AddressTypeA3": "Address 3 - Type",
  "AddressA3": "Address 3 - Formatted",
  "CityA3": "Address 3 - City",
  "CountryA3": "Address 3 - Country",
  "ExtendedAddressA3": "Address 3 - Extended Address",
  "PostalCodeA3": "Address 3 - Postal Code",
  "RegionA3": "Address 3 - Region",
  "StreetA3": "Address 3 - Street",  



  "Email1Type": "E-mail 1 - Type",
  "Email1Value": "E-mail 1 - Value",
  "Email2Type": "E-mail 2 - Type",
  "Email2Value": "E-mail 2 - Value",  
  "Email3Type": "E-mail 3 - Type",
  "Email3Value": "E-mail 3 - Value",  
  "Email4Type": "E-mail 4 - Type",
  "Email4Value": "E-mail 4 - Value",    

  "Phone1Type": "Phone 1 - Type",
  "Phone1Value": "Phone 1 - Value",

  "Phone2Type": "Phone 2 - Type",
  "Phone2Value": "Phone 2 - Value",
  
  "Phone3Type": "Phone 3 - Type",
  "Phone3Value": "Phone 3 - Value"
  
  

}


var data_kundenCSV;
//              ///
//      _DEV_     ///
//              ///
const dbPath = path.resolve(__dirname, './test1.db');

//              ///
//      _BUILD_   ///
//              ///
//const dbPath = path.resolve(__dirname, '../test1.db');

window.$ = window.jQuery = require('./src/js/jquery.min.js');

require('./src/js/menu')
require('./src/js/dialog')
require( 'datatables.net' )( window, $ );

var connectToDB = require('./src/js/modules/db/db.js');

ipcRenderer.on('read-file', (event, arg) => 
{
  console.log('ipcRenderer.on -- read-file');
  readKundenCSV();

});

ipcRenderer.on('draw-table', (event, arg) => 
{
  //console.log('DRAWING MATERIALTABLE!!!!!!!');
  drawDataTable();
});

ipcRenderer.on('draw-table-dokumente', (event, arg) => 
{
  //console.log('DRAWING DOKUMENTETABLE!!!!!!!');
  refreshDataTableDoc('dokumentTable')
});

ipcRenderer.on('draw-table-dokument-positionen', (event, arg) => 
{
  console.log('DRAWING POSITIONTABBLE!!!!!!!: ' + arg);
  refreshDataTableDocPosition('positionTable',arg)
});




jQuery(document).ready(function($)
{
  console.log('ready');

  $(".navigation #welcome").css("border-left","6px solid orange")
  $(".navigation #welcome").css("background-color","#003c6c")

  
  $("#minimize-app").on('click',function(e) 
  { 
     e.preventDefault()
     e.stopPropagation()  
     console.log('minimize')
 
     var window = app.getCurrentWindow();
     window.minimize(); 
  });  
  
 $("#close-app").on('click',function(e) 
 { 
    e.preventDefault()
    e.stopPropagation()  
    console.log('close')

    var window = app.getCurrentWindow();
    window.close();
 });

  /***************************** MENÜPUNKTE *************************************/
  $(".navEntry_dashboard").on('click',function(evt) 
  { 
    $("#wrapper #material").hide()    
    $("#wrapper #kunden").hide()
    $("#wrapper #dokumente").hide()
    $("#wrapper #dashboard").show()    

    $(".navigation #welcome").css("border-left","6px solid orange")
    $(".navigation #welcome").css("background-color","#003c6c")

    $(".navigation #kontakte").css("border-left","6px solid #004881")
    $(".navigation #kontakte").css("background-color","#004881")

    $(".navigation #materialliste").css("border-left","6px solid #004881")
    $(".navigation #materialliste").css("background-color","#004881")

    $(".navigation #dokumente").css("border-left","6px solid #004881")
    $(".navigation #dokumente").css("background-color","#004881")

    $(".topbar_title").html('Dashboard')
  });

  $(".navEntry_dokumentenbibliothek").on('click',function(evt) 
  {     
    $("#wrapper #material").hide()    
    $("#wrapper #kunden").hide()    
    $("#wrapper #dashboard").hide()
    $("#wrapper #dokumente").show()

    $(".navigation #welcome").css("border-left","6px solid #004881")
    $(".navigation #welcome").css("background-color","#004881")

    $(".navigation #kontakte").css("border-left","6px solid #004881")
    $(".navigation #kontakte").css("background-color","#004881")

    $(".navigation #materialliste").css("border-left","6px solid #004881")
    $(".navigation #materialliste").css("background-color","#004881")

    $(".navigation #dokumente").css("border-left","6px solid orange")    
    $(".navigation #dokumente").css("background-color","#003c6c")
    refreshDataTableDoc('dokumentTable')    

    $(".topbar_title").html('Dokumente')
  });

  $(".navEntry_kundenliste").click(function(evt) 
  {     
    $("#wrapper #material").hide()    
    $("#wrapper #kunden").show()    
    $("#wrapper #dashboard").hide()
    $("#wrapper #dokumente").hide()    

    $(".navigation #welcome").css("border-left","6px solid #004881")
    $(".navigation #welcome").css("background-color","#004881")

    $(".navigation #kontakte").css("border-left","6px solid orange") 
    $(".navigation #kontakte").css("background-color","#003c6c")

    $(".navigation #materialliste").css("border-left","6px solid #004881")
    $(".navigation #materialliste").css("background-color","#004881")

    $(".navigation #dokumente").css("border-left","6px solid #004881")   
    $(".navigation #dokumente").css("background-color","#004881")
    refreshDataTable('kontaktTable',initKunde())

    $(".topbar_title").html('Kontakte')
  });

  
  $(".navEntry_materialliste").click(function(evt) 
  { 
    $("#wrapper #material").show()    
    $("#wrapper #kunden").hide()    
    $("#wrapper #dashboard").hide()
    $("#wrapper #dokumente").hide()      

    $(".navigation #welcome").css("border-left","6px solid #004881")
    $(".navigation #welcome").css("background-color","#004881")

    $(".navigation #kontakte").css("border-left","6px solid #004881") 
    $(".navigation #kontakte").css("background-color","#004881") 

    $(".navigation #materialliste").css("border-left","6px solid orange") 
    $(".navigation #materialliste").css("background-color","#003c6c")

    $(".navigation #dokumente").css("border-left","6px solid #004881")   
    $(".navigation #dokumente").css("background-color","#004881")    
    drawDataTable();    

    $(".topbar_title").html('Materialliste')
  });
  

  $(".navEntry_kontaktliste").click(function(evt) 
  { 
    console.log('kontakt öffnen');
    showContacts();
  });    
  /***************************** MENÜPUNKTE *************************************/



  /**************************** CONTENTPAGE KONTAKTE ******************************/
  $('#close_import_summary').on('click', function(e)
  {

    $('#importSummary').hide();
    refreshDataTable('kontaktTable',initKunde());

  })

  $(document).on( "click",'#add_kunde', function(e)   
  {     
    ipcRenderer.send('open-kunden-window','');
    ipcRenderer.send('empty-fields-kunde-window','');      
  });  

  $(document).on('click','#import_kunde', function (event)     
  { 
    ipcRenderer.send('get-file-from-filedialog','');

    //data_kundenCSV = readKundenCSV();
    //console.log('DATA_KUNDENCSV: ' + data_kundenCSV);
  });      
  /**************************** CONTENTPAGE KONTAKTE ******************************/


  /**************************** CONTENTPAGE MATERIALLISTE ******************************/
  $(document).on( "click",'#add_material', function(e)   
  {     
    ipcRenderer.send('open-material-window','');
    ipcRenderer.send('empty-fields-material-window','');      
  });  
  /**************************** CONTENTPAGE MATERIALLISTE ******************************/

  /**************************** CONTENTPAGE DOKBIBLIOTHEK ******************************/

  $(document).on("click",'#add_document', function(e)   
  {     
    ipcRenderer.send('open-document-window','');
    ipcRenderer.send('empty-fields-document-window','');      
  });  


  /**************************** CONTENTPAGE DOKBIBLIOTHEK ******************************/





  $(document).on( "click",'#delete-material-button', function(e) 
  {
    e.preventDefault();
    e.stopPropagation();  
  
    var matUID = $(this).attr('data-uid');
    var matName = $(this).attr('data-name');

    console.log(matUID);
    
    r = confirm(matName + ' wirklich löschen?1');

    if (r)
      deleteMaterial(matUID);                                                    

  });   

  $(document).on( "click",'#delete-document-button', function(e) 
  {
    e.preventDefault();
    e.stopPropagation();  
  
    var dokUID = $(this).attr('data-uid');
    var dokName = $(this).attr('data-name');

    console.log(dokUID);
    
    r = confirm('Dokument: '+ dokUID +' wirklich löschen?');

    e.stopPropagation()
    e.preventDefault()

    if (r)
      deleteDokument(dokUID);             
  });   

  $(document).on( "click",'#delete-position-button', function(e) 
  {
    e.preventDefault();
    e.stopPropagation();  
  
    var dokPosUID = $(this).attr('data-uid');
    var dokUID = $(this).attr('data-dok-uid');

    console.log(dokPosUID);
    
    r = confirm('Dokument: ' + dokUID + ' Dokumentposition: '+ dokPosUID +' wirklich löschen?');

    e.stopPropagation()
    e.preventDefault()

    if (r)
       deletePosition(dokPosUID, dokUID)
  });     
  

  $(document).on( "click",'.toggle-vis-cb', function(e) 
  {
    e.preventDefault();

    var t = $('#materialTable').dataTable().api();    
    var column = t.column($(this).attr('data-column') );
    console.log('toggle Column: ' + column);

    // Toggle the visibility
    column.visible( ! column.visible() );
  });    




  // $(window).focus(function(evt) 
  // {
  //   console.log('Focus');
  
  //   //drawDataTable();
  // });
  
  // $(window).blur(function() 
  // {
  //   console.log('Blur');
  // });


});

var createdContacts = 0, updatedContacts = 0;

function readKundenCSV()
{
  var importSummary = $('#importSummary');
  var importSummaryContent = $('#importSummaryContent');
  importSummaryContent.empty();
  var path;
  var results = [];

  var group;
   

   dialog.showOpenDialog().then((data) => {

    //console.log('THEN!!!!: ' + data.filePaths[0]);

    path = data.filePaths[0];

    if (data === undefined || path == null)
      return;

    var googleGuid; 
    var db = connectToDB();
    
    importSummary.show();

    fs.createReadStream(path)
    .pipe(csv())
    .on('data', function(data)
    {      
      //console.log('pushing GUID: ' + data[google_contact_csv_fields.GUID]);

      var listKontaktarten = []
      var g_kunde = initKunde();
      var g_emails = []
      var p_email = initKundeEmail();
      var p_uid;

      googleGuid = ""
      if (data[google_contact_csv_fields.CF1_T] == 'GUID' && data[google_contact_csv_fields.CF1_T] != '')
      {
        googleGuid = data[google_contact_csv_fields.CF1_V];
      }

      if (data[google_contact_csv_fields.CF2_T] == 'GUID' && data[google_contact_csv_fields.CF2_T] != '')
      {
        googleGuid = data[google_contact_csv_fields.CF2_V];  
      } 

      console.log('GOOGLE GUID: ' + googleGuid)
      if (googleGuid == '' || googleGuid === undefined)
      {
        return
      }

      results.push(data);

      
      // falls der Kunde existiert wird UID zurückgeliefert anosnsten -1 
      kundeExists(db, googleGuid)
        .then(function (new_contact) 
        {

           if (new_contact != -1)
           {
              p_uid = new_contact;
              console.log('Kunde wird AKTUALISIERT mit UID: ' + new_contact)
           }
           else
           {
              p_uid = -1;
              console.log('Kunde wird ERSTELLT: ' + new_contact)
           }

           var s_group
           group = data[google_contact_csv_fields.GroupMembership];
           
           s_group = group.split(":::");
           $.each(s_group, function(idx, val) 
           {                            
             s_group[idx] = val.trim();    
           })           
            
           g_kunde = null
           g_kunde = initKunde();            
           g_kunde.uid.value = p_uid;
           g_kunde.group_membership.value = data[google_contact_csv_fields.GroupMembership];

           // Abfrage da die Reihenfolge von Custom Fields unterschiedlich ist
           // Derzeit GUID, Kundennummer

           if (data[google_contact_csv_fields.CF1_T] == 'GUID' && data[google_contact_csv_fields.CF1_T] != '')
           {
              g_kunde.google_guid.value = data[google_contact_csv_fields.CF1_V];  
           }
           else
           {
              if (data[google_contact_csv_fields.CF1_T] == 'Kundennummer' && data[google_contact_csv_fields.CF1_T] != '')
              {
                g_kunde.kundennummer.value = data[google_contact_csv_fields.CF1_V];  
              }
           }

           if (data[google_contact_csv_fields.CF2_T] == 'GUID' && data[google_contact_csv_fields.CF2_T] != '')
           {
              g_kunde.google_guid.value = data[google_contact_csv_fields.CF2_V];  
           }
           else
           {
              if (data[google_contact_csv_fields.CF2_T] == 'Kundennummer' && data[google_contact_csv_fields.CF2_T] != '')
              {
                g_kunde.kundennummer.value = data[google_contact_csv_fields.CF2_V];  
              }
           }           

           g_kunde.organisation.value = data[google_contact_csv_fields.Organization];
           g_kunde.name.value = data[google_contact_csv_fields.Name];
           g_kunde.name_prefix.value = data[google_contact_csv_fields.NamePrefix];
           g_kunde.vorname.value = data[google_contact_csv_fields.GivenName];
           g_kunde.nachname.value = data[google_contact_csv_fields.FamilyName];
           g_kunde.name_suffix.value = data[google_contact_csv_fields.NameSuffix];                            
           g_kunde.notizen.value = data[google_contact_csv_fields.Notes];                 


           g_kunde.emails[0].art.value = "";
           g_kunde.emails[0].email.value = "";
           g_kunde.emails[1].art.value = "";
           g_kunde.emails[1].email.value = "";
           g_kunde.emails[2].art.value = "";
           g_kunde.emails[2].email.value = "";
           g_kunde.emails[3].art.value = "";
           g_kunde.emails[3].email.value = "";


           if (data[google_contact_csv_fields.Email1Value] != "")                 
           {
             p_email = initKundeEmail()
             p_email.fk_kontakt_uid.value = p_uid
             p_email.email_art.value = data[google_contact_csv_fields.Email1Type];                 
             p_email.email.value = data[google_contact_csv_fields.Email1Value];
             console.log('Art: ' + p_email.email_art.value)
             console.log('Email: ' + p_email.email.value)

             //g_kunde.emails.push(p_email)
             g_kunde.emails[0].art.value = data[google_contact_csv_fields.Email1Type]; 
             g_kunde.emails[0].email.value = data[google_contact_csv_fields.Email1Value]; 
             g_emails.push(p_email)
           }
           if (data[google_contact_csv_fields.Email2Value] != "")                 
           {
             p_email2 = initKundeEmail()
             p_email2.fk_kontakt_uid.value = p_uid
             p_email2.email_art.value = data[google_contact_csv_fields.Email2Type];                 
             p_email2.email.value = data[google_contact_csv_fields.Email2Value];
             console.log('Art2: ' + p_email2.email_art.value)
             console.log('Email2: ' + p_email2.email.value)

             g_kunde.emails[1].art.value = data[google_contact_csv_fields.Email2Type]; 
             g_kunde.emails[1].email.value = data[google_contact_csv_fields.Email2Value]; 
             g_emails.push(p_email2)
           }    
           if (data[google_contact_csv_fields.Email3Value] != "")                 
           {
             p_email3 = initKundeEmail()
             p_email3.fk_kontakt_uid.value = p_uid
             p_email3.email_art.value = data[google_contact_csv_fields.Email3Type];                 
             p_email3.email.value = data[google_contact_csv_fields.Email3Value];
             console.log('Art3: ' + p_email3.email_art.value)
             console.log('Email3: ' + p_email3.email.value)

             g_kunde.emails[2].art.value = data[google_contact_csv_fields.Email3Type]; 
             g_kunde.emails[2].email.value = data[google_contact_csv_fields.Email3Value];              
             g_emails.push(p_email3)
           }      
           if (data[google_contact_csv_fields.Email4Value] != "")                 
           {
             p_email4 = initKundeEmail()
             p_email4.fk_kontakt_uid.value = p_uid
             p_email4.email_art.value = data[google_contact_csv_fields.Email4Type];                 
             p_email4.email.value = data[google_contact_csv_fields.Email4Value];
             console.log('Art4: ' + p_email4.email_art.value)
             console.log('Email4: ' + p_email4.email.value)

             g_kunde.emails[3].art.value = data[google_contact_csv_fields.Email4Type]; 
             g_kunde.emails[3].email.value = data[google_contact_csv_fields.Email4Value];              
             g_emails.push(p_email4)
           }                              


          //console.log('THEN FILLKUNDE: vorname:' + g_kunde.vorname.value + ', nachname: ' + g_kunde.nachname.value)
          //console.log('FilledKunde: ' + filled_kunde)
          //console.log('new_contact: ' + new_contact)

          // Kontaktzuordnungen ermitteln
          if ($.inArray("Lieferanten", s_group) != -1)
          {
            listKontaktarten.push(6);
          }   

          if ($.inArray("Kunden", s_group) != -1)
          {
            listKontaktarten.push(7);
          }

          if ($.inArray("Sonstiges", s_group) != -1)
          {
            listKontaktarten.push(8);
          }          

          if ($.inArray("Privat", s_group) != -1)
          {
            listKontaktarten.push(9);
          }                    

          if ($.inArray("Kollegen", s_group) != -1)
          {
            listKontaktarten.push(10);
          }           
          
          if ($.inArray("Shows4Kids", s_group) != -1)
          {
            listKontaktarten.push(11);
          }             

          if ($.inArray("Familie", s_group) != -1)
          {
            listKontaktarten.push(12);
          }                  


          // Kontaktzuordnungen löschen
          if (new_contact != -1)
          {            
            // uid setzen für das update
            g_kunde.uid.value = p_uid;
              
            importSummaryContent.append('<br>KUNDE AKTUALISIERT: uid: '+ g_kunde.uid.value +', vorname:' + g_kunde.vorname.value + ', nachname: ' + g_kunde.nachname.value)
            createKunde(db, g_kunde, g_emails, listKontaktarten, true).then(function(rc)
            {
              //importSummaryContent.append('KUNDE AKTUALISIERT: uid: '+ g_kunde.uid.value +', vorname:' + g_kunde.vorname.value + ', nachname: ' + g_kunde.nachname.value + '<br>')
              //console.log('KUNDE AKTUALISIERT: uid: '+ g_kunde.uid.value +', vorname:' + g_kunde.vorname.value + ', nachname: ' + g_kunde.nachname.value)              
              updatedContacts++;
              //console.log('updatedContacts: ' + updatedContacts)
            });     
                     

          }
          else
          {
            
            importSummaryContent.append('<br>KUNDE ERSTELLT: vorname:' + g_kunde.vorname.value + ', nachname: ' + g_kunde.nachname.value)
            createKunde(db, g_kunde, g_emails, listKontaktarten, false).then(function(rc)
            {
              //importSummaryContent.append('KUNDE ERSTELLT: vorname:' + g_kunde.vorname.value + ', nachname: ' + g_kunde.nachname.value + '<br>')
              //console.log('KUNDE ERSTELLT: vorname:' + g_kunde.vorname.value + ', nachname: ' + g_kunde.nachname.value)
              createdContacts++;     
              //console.log('createdContacts: ' + createdContacts)         
            });     

          }
            
        })
      
    })
    .on('end', () => 
    {
    
      //importSummaryContent.append('<br>Erstellte Kunden: ' + createdContacts);
      //importSummaryContent.append('<br>Aktualisierte Kunden: ' + updatedContacts);
      //return results;

    });


  });
  
}

function showContacts()
{
  console.log('ipcsend contact window');
  ipcRenderer.send('open-contact-window','');
}



function refreshDataTable(p_datatable_id, p_obj)
{
  var t = $("#"+p_datatable_id).DataTable();
  t.destroy();

  getDBObject().then(function(db)
  {
    getAllKontakte(db).then(function(obj_kontakte)
    {
      getJSONFromObject(obj_kontakte).then(function(json_kontakte)
      {                    
            fillDataTable(p_datatable_id,json_kontakte).then(function(rc_fillDataTable)
            {                                          

              /*
              $(".toggleButton [type='checkbox']").each(function() {

                $(this).prop('checked', true).change();

              })
              */                                            

            },
            function (err){
      
            });                
      },
      function (err){

      });
    },
    function(err)  
    {
      console.err('refreshDataTable - getAllKontakte: ' + err);
    })    
  },
  function(err)  
  {
    console.err('refreshDataTable - getDBObject: ' + err);
  })

}

function refreshDataTableDoc(p_datatable_id)
{
  var t = $("#"+p_datatable_id).DataTable()
  t.destroy();  

  var t2 = $("#positionTable").DataTable()
  t2.destroy();  

  $(".containerRight").css("display","none")

  getDBObject().then(function(db)
  {
    getAllDokumente(db).then(function(obj_data)
    {
      getJSONFromObject(obj_data).then(function(json_data)
      {                    
            fillDataTableDoc(p_datatable_id,json_data).then(function(rc_fillDataTable)
            {                                          

              $('#dokumentTable').on('mouseover', 'tbody tr', function() {
                //console.log('mouseover!!!: ', this.textContent)    
                $(this).addClass("hover_document_row")
              })

              $('#dokumentTable').on('mouseout', 'tbody tr', function() {
                //console.log('mouseover!!!: ', this.textContent)    
                $(this).removeClass("hover_document_row")
              })
                            
              $('#dokumentTable').unbind('click')
              $('#dokumentTable').on('click', 'tbody tr', function() 
              {
                $("#dokumentTable tbody tr").removeClass('selected_document_row');  
                $(this).addClass("selected_document_row")                
                
                var table = $('#dokumentTable').DataTable();
                console.log('API row values : ', table.row(this).data());
                refreshDataTableDocPosition('positionTable',table.row(this).data().UID)
              })    
                                                         

            },
            function (err){
      
            });                
      },
      function (err){

      });
    },
    function(err)  
    {
      console.err('refreshDataTable - getAllDokumente: ' + err);
    })    
  },
  function(err)  
  {
    console.err('refreshDataTable - getDBObject: ' + err);
  })

}

function refreshDataTableDocPosition(p_datatable_id, p_dokument_uid)
{
  var t = $("#"+p_datatable_id).DataTable();
  t.destroy();    

  $(".header_positionen").html('Positionen zum Dokument: ' + p_dokument_uid)

  getDBObject().then(function(db)
  {
    getAllDokumentePositionen(db, p_dokument_uid).then(function(obj_data)
    {
      getJSONFromObject(obj_data).then(function(json_data)
      {                    
            fillDataTableDocPosition(p_datatable_id,json_data).then(function(rc_fillDataTable)
            {                                                                      
              $(".containerRight").css("display","inline-block")
                                

            },
            function (err){
      
            });                
      },
      function (err){

      });
    },
    function(err)  
    {
      console.err('refreshDataTableDocPosition - getAllDokumentePositionen: ' + err);
    })    
  },
  function(err)  
  {
    console.err('refreshDataTableDocPosition - getDBObject: ' + err);
  })

}






// derzeit noch für Materialen verwendet
function drawDataTable()
{
  console.log('!!!!!!________ DRAW');

  var t = $("#materialTable").DataTable();
  t.destroy();

  getDBObject().then(function(db)
  {
        console.log('getdbobject..' + db);

        getAllMaterials(db).then(function(rc2)
        {
              console.log('rc2: ' + rc2);

              getJSONFromObject(rc2).then(function(rc3)
              {                    
                    fillMaterialTable(rc3).then(function(rc4)
                    {                                          

                      $(".toggleButton [type='checkbox']").each(function() {

                        $(this).prop('checked', true).change();

                      })                                            
                    },
                    function (err){
              
                    });                
              },
              function (err){

              });
        },
        function (err){

        });

        //db.close();
        //console.log('----------------------------------- DB - DISCONNECTED')
  },

  function(err) { 
    console.log('error: ' + err);
  });

}


function deleteMaterial(matUID)
{
  console.log('deleteMaterial...');

  getDBObject().then(function(rc)
  {
      console.log('getdbobject..' + rc);

      var prom_delFromDB = new Promise(function(resolve, reject)
      {
        var v_db = rc;
        //var v_db = connectToDB();
  
        let data_sql = 'DELETE FROM MATERIAL WHERE UID = ?';
  
        v_db.run(data_sql, matUID, function(err) {
  
            if (err)
            {
                console.log('Fehler beim Löschen: ' + err.message);
                return;
            }
  
            //alert('Material erfolgreich gelöscht!');
            resolve(1);
        });                 
      })

      prom_delFromDB.then(function(rc) {

        console.log('prom FINISHED')
        drawDataTable();
      

      })

      rc.close();
      console.log('----------------------------------- DB - DISCONNECTED')
      
      

      
  },
  function (err) {

  })

}

function deleteDokument(dokUID)
{
  console.log('deleteDokument...');

  getDBObject().then(function(rc)
  {
      console.log('getdbobject..' + rc);

      var prom_delFromDB = new Promise(function(resolve, reject)
      {
        var v_db = rc;
        //var v_db = connectToDB();
  
        let data_sql_pos = 'DELETE FROM DOKUMENT_POSITION WHERE FK_DOKUMENT_UID = ?'
        let data_sql = 'DELETE FROM DOKUMENT WHERE UID = ?';
  

        v_db.run(data_sql_pos, dokUID, function(err) {

          if (err)
          {
              console.log('Fehler beim Position Löschen: ' + err.message);
              return;
          }


            v_db.run(data_sql, dokUID, function(err) {
    
              if (err)
              {
                  console.log('Fehler beim Dokument Löschen: ' + err.message);
                  return;
              }
    
              //alert('Material erfolgreich gelöscht!');
              resolve(1);
            });                 
          })          


        })

      prom_delFromDB.then(function(rc) {

        console.log('prom FINISHED')
        refreshDataTableDoc('dokumentTable')
      

      })

      rc.close();
      console.log('----------------------------------- DB - DISCONNECTED')
      
      

      
  },
  function (err) {

  })


} 

function deletePosition(posUID, dokUID)
{
  console.log('deletePosition...');

  getDBObject().then(function(rc)
  {
      console.log('getdbobject..' + rc);

      var prom_delFromDB = new Promise(function(resolve, reject)
      {
        var v_db = rc;
        //var v_db = connectToDB();
  
        let data_sql = 'DELETE FROM DOKUMENT_POSITION WHERE UID = ?'          


          v_db.run(data_sql, posUID, function(err) {
  
            if (err)
            {
                console.log('Fehler beim Position Löschen: ' + err.message);
                return;
            }
  
            //alert('Material erfolgreich gelöscht!');
            resolve(1);
          });                 
        })          


      prom_delFromDB.then(function(rc) {

        console.log('prom FINISHED')        
        //refreshDataTableDoc('dokumentTable')
        refreshDataTableDocPosition('positionTable', dokUID)
      

      })

      rc.close();
      console.log('----------------------------------- DB - DISCONNECTED')
      
      

      
  },
  function (err) {

  })


} 

function fillDataTableDoc(datatable_id, json_data)
{  
    console.log('fillDataTableDoc: ' + datatable_id);
    //console.log('json_data: ' + json_data);

    return new Promise(function (resolve, reject)
    {
        var t = $('#'+datatable_id).DataTable({});    
        console.log('T: ' + t);
        t.destroy();    
      
        t = $('#'+datatable_id).DataTable( {

          data: JSON.parse(json_data),

          "columns" : [
            { "data" : "_actions_" },
            { "data" : "UID" },
            { "data" : "Dateipfad","visible": false },
            { "data" : "Dateityp","visible": false },
            { "data" : "Dateiname" },            
            { "data" : "Dateigroesse","visible": false },
            { "data" : "Dokumentenart" },
            { "data" : "Kontakt","visible": false },
            //{ "data" : "Name" },
            { "data" : "Ort","visible": false },
            { "data" : "Anlass","visible": false },
            { "data" : "AnlassDetail","visible": false },
            { "data" : "Fotograf","visible": false },
            //{ "data" : "KZ_Video","visible": false },
            { "data" : "Rechnungsdatum","visible": false },
            { 
              "data" : "Rechnungsbetrag",
              "visible": false,
              "render": $.fn.dataTable.render.number( ',', '.', 2, '', ' €' ) 
            },
            { "data" : "Zahlungsdatum","visible": false },
            { "data" : "Belegkreis","visible": false },
            { "data" : "IBAN","visible": false },
            { "data" : "Kostenstelle","visible": false },
            { "data" : "Sonstiges","visible": false },
            //{ "data" : "Art" },
            { "data" : "Rechnungsnummer", "visible": false },
            { "data" : "Anzahl_Positionen"},
            //{ "data" : "blob_doc" , "visible": false } ,                        

        ], 

        "lengthMenu": [[10, 25, 50, -1], [10, 25, 50, "All"]],
        "order": [[ 4, "asc" ]],

        "stripeClasses": []

      });

      resolve(1);
    })
};

function fillDataTableDocPosition(datatable_id, json_data)
{  
    console.log('fillDataTableDocPosition: ' + datatable_id);
    //console.log('json_data: ' + json_data);

    return new Promise(function (resolve, reject)
    {
        var t = $('#'+datatable_id).DataTable({});    
        console.log('T: ' + t);
        t.destroy();    
      
        //console.log(json_data)

        t = $('#'+datatable_id).DataTable( {

          data: JSON.parse(json_data),
 
          "columns" : [
            { "data" : "_actions_" },
            { "data" : "UID", "visible": false },
            { "data" : "Fortl_Nummer" },
            { "data" : "FK_Status", "visible": false },
            { "data" : "Status" },            
            { "data" : "FK_Kontakt_Pruefer", "visible": false },            
            { "data" : "Pruefer_Name" },
            { "data" : "Geprueft_Datum" },      
            { "data" : "Bezeichnung" },
            { "data" : "Standort", "visible": false },
            { "data" : "FK_Dokument","visible": false },
            { "data" : "Komission",  "visible": false },                       
            { 
              "data" : "Betrag", 
              "render": $.fn.dataTable.render.number( ',', '.', 2, '', ' €' )                        
            },                   
            { "data" : "Kostenstelle"},     
                    
            { "data" : "Lebensdauer"},                
            { "data" : "FK_Material","visible": false },     
            { "data" : "Material_Name"},                  
            { "data" : "Material_Menge"},           
            { "data" : "Sonstiges","visible": false },     

          ], 

        "lengthMenu": [[10, 25, 50, -1], [10, 25, 50, "All"]],
        "order": [[ 4, "asc" ]],

        "footerCallback": function ( row, data, start, end, display ) 
        {
            var api = this.api(), data;

            
            // converting to interger to find total
            var intVal = function ( i ) {
                return typeof i === 'string' ?
                    i.replace(/[\$,]/g, '')*1 :
                    typeof i === 'number' ?
                        i : 0;
            };
            

            // computing column Total of the complete result 
            var sumTotal = api
                .column( 12 )
                .data()
                .reduce( function (a, b) {
                    return intVal(a) + intVal(b);
                }, 0 );
                
        
            // Update footer by showing the total with the reference of the column index 
            $( api.column( 0 ).footer() ).html('Summe');
            $( api.column( 12 ).footer() ).html((Math.round(sumTotal * 100) / 100).toFixed(2) + ' €');
      },



      });

      resolve(1);
    })
}

function fillDataTable(datatable_id, json_data)
{  
    console.log('fillDataTable');
    //console.log('json_data: ' + json_data);

    return new Promise(function (resolve, reject)
    {

        var t = $('#'+datatable_id).DataTable({});    
        t.destroy();    
      
        t = $('#'+datatable_id).DataTable( {

          data: JSON.parse(json_data),
                          
          "columns" : [
            { "data" : "_actions_" },
            { "data" : "uid" },
            { "data" : "googleGuid" },
            { "data" : "kundennummer" },
            { "data" : "organisation" },
            { "data" : "name" },
            { "data" : "namePrefix", "visible":  false },
            { "data" : "vorname" },
            { "data" : "nachname" },
            { "data" : "nameSuffix", "visible":  false },
            { "data" : "notizen" },
            { "data" : "groupMembership" }

        ],    

        "lengthMenu": [[10, 25, 50, -1], [10, 25, 50, "All"]],
        "order": [[ 2, "asc" ]],
        "stripeClasses": []
      });

      resolve(1);
    })
};


function fillMaterialTable(json_data)
{
  
    console.log('fill');

    return new Promise(function (resolve, reject)
    {

        var t = $('#materialTable').DataTable({});    
        t.destroy();    
      
        t = $('#materialTable').DataTable( {

          data: JSON.parse(json_data),
        
          "columns" : [
            { "data" : "_actions_" },
            { "data" : "Aktuell", "visible": true },
            { "data" : "letzterEinkauf" },
            { "data" : "Artikelnummer" },
            { "data" : "Artikelname" },
            { "data" : "Lieferant" },            
            { "data" : "Einheit", "visible": false },
            { "data" : "NameEinheit"},            
            { "data" : "fortlNummer" },                                    
            { "data" : "Verkaufspreis", "render": $.fn.dataTable.render.number( ',', '.', 2, '', ' €' ) },            
            { "data" : "Freundschaftspreis", "render": $.fn.dataTable.render.number( ',', '.', 2, '', ' €' )},
            { "data" : "Einstandspreis", "render": $.fn.dataTable.render.number( ',', '.', 2, '', ' €' ) },
            { "data" : "Einkaufspreis", "render": $.fn.dataTable.render.number( ',', '.', 2, '', ' €' )  },
        ],    

        "lengthMenu": [[10, 25, 50, -1], [10, 25, 50, "All"]],
        "order": [[ 4, "asc" ]],

        "stripeClasses": []
      });


      resolve(1);
    })
};




function getJSONFromObject(data)
{
  return new Promise(function (resolve, reject)
  {
    console.log('objects returned: ' + data.length)
    var json = JSON.stringify(data);
    console.log('JSON!!!');
    console.log(json);

    resolve(json);

  })

};


function getDBObject() 
{

  console.log('Inside getDBObject');

  return new Promise(function(resolve, reject)
  {
    var db = new sqlite.Database(dbPath, (err) => 
    {
        if (err) 
        {
    
          console.log('FEHLER bei der Verbindung mit der Datenbank... Bitte Pfad überprüfen: ' + dbPath)
    
          return console.error(err.message);
        }
      
        console.log('ERFOLGREICH mit der Datenbank verbunden!');
        
        resolve(db);
    })      
   })
};

function getAllMaterials(db)
{
  console.log('Inside getAllMaterials');

  return new Promise(function(resolve, reject)
  {
    var mR = {};
    var data_mR = [];
  
    let sql = 'SELECT * FROM v_materialliste';
  
     console.log('vor db.all');

    db.all(sql, [], (err, rows) => {
  
      if (err) {
        console.log('db error: ' + err)
      }
  
      rows.forEach((row) => 
      {
          mR = {}
          mR._actions_ = '<a id="a_action_icon_edit" class="navEntry_edit_material_' + row.UID +'" id="open-materialwindow-button" href="#">' +
                        '<div class="action_icon_edit">' +
                          '<svg class="bi bi-pencil" width="0.7em" height="0.7em" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                            '<path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"/>' +
                            '<path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"/>' +
                          '</svg>' +
                         '</div>' +
                         '</a>' +
                         '<a class="navEntry_delete_material_' + row.UID +'" data-uid='+ row.UID +'  data-name='+ row.ARTIKELNAME +' id="delete-material-button" href="#">' +
                         '<div class="action_icon_delete">' +
                         '<svg class="bi bi-trash" width="0.7em" height="0.7em" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                            '<path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>' +
                            '<path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>' +
                         '</svg>' +                       
                         '</div>' +
                         '</a>';



          mR.Aktuell = row.KZ_AKTUELL;
          mR.letzterEinkauf = row.LETZTER_EINKAUF;
          mR.Artikelname = row.ARTIKELNAME;
          mR.Artikelnummer = row.ARTIKELNUMMER;
          mR.Lieferant = row.LIEFERANT;
          mR.Einheit = row.EINHEIT;
          console.log('Einheit: ' + mR.Einheit);
          mR.NameEinheit = row.NAME_EINHEIT;
          console.log('Name: ' + mR.NameEinheit);
          mR.Verkaufspreis = row.VERKAUFSPREIS_OFFIZIEL;
          mR.fortlNummer = row.FORTLAUFENDE_NUMMER;          
          mR.Freundschaftspreis = row.VERKAUFSPREIS_FREUND;
          mR.Einstandspreis = row.EINSTANDSPREIS;
          mR.Einkaufspreis = row.EINKAUFSPREIS;

          
          
          
          console.log('rows.foreach: ' + row.ARTIKELNUMMER + ' adding mr object...');
          data_mR.push(mR);
  

            $(document).on( "click",'.navEntry_edit_material_' + row.UID, function() {
              console.log( $( this ).text() );
              ipcRenderer.send('open-material-window','');
              ipcRenderer.send('send-data-to-material-window', [row.UID,row.ARTIKELNUMMER,row.ARTIKELNAME]);
            });

        

        });
      
        console.log('anzahl: ' + data_mR.length);
      
        resolve(data_mR);  
      });  
    })



}

function getAllKontakte(db)
{
  return new Promise(function(resolve, reject)
  {
    var mR = {};    
    var data_mR = [];    
  
    let sql = 'SELECT * FROM v_kontakte';
  
    console.log('vor db.all');

    var tmp

    db.all(sql, [], (err, rows) => 
    {
  
      if (err) 
      {
        console.log('error - getAllKontakte: ' + err)
      }
  
      rows.forEach((row) => 
      {
                
          mR = {};
          
          mR._actions_ = '<a id="a_action_icon_edit" class="open_kontakt_' + row.UID +'" id="open-kundenWindow-button" href="#">' +
                        '<div class="action_icon_edit">' +
                           '<svg width="0.7em" height="0.7em" viewBox="0 0 16 16" class="bi bi-search" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                              '<path fill-rule="evenodd" d="M10.442 10.442a1 1 0 0 1 1.415 0l3.85 3.85a1 1 0 0 1-1.414 1.415l-3.85-3.85a1 1 0 0 1 0-1.415z"/>' +
                              '<path fill-rule="evenodd" d="M6.5 12a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM13 6.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z"/>' +
                           '</svg>' +
                         '</div>' +
                         '</a>';
                
          mR.uid = row.UID;                         
          mR.googleGuid = row.GOOGLE_GUID;
          mR.kundennummer = row.KUNDENNUMMER;
          mR.organisation = row.ORGANISATION;
          mR.name = row.NAME;
          mR.namePrefix = row.NAME_PREFIX;
          mR.vorname = row.VORNAME;
          mR.nachname = row.NACHNAME;
          mR.nameSuffix = row.NAME_SUFFIX;
          mR.notizen = row.NOTIZEN;

          tmp = row.GROUP_MEMBERSHIP;

          mR.groupMembership = ""
          if (tmp.indexOf('Lieferanten') > -1) 
          {
            mR.groupMembership += "<span class='label label-primary kontaktartLabel'>Lieferant</span>"
          }

          if (tmp.indexOf('Kunden') > -1) 
          {
            mR.groupMembership += "<span class='label label-success kontaktartLabel'>Kunde</span>"
          }

          if (tmp.indexOf('Sonstiges') > -1) 
          {
            mR.groupMembership += "<span class='label label-default kontaktartLabel'>Sonstiges</span>"
          }     
          
          if (tmp.indexOf('Privat') > -1) 
          {
            mR.groupMembership += "<span class='label label-info kontaktartLabel'>Privat</span>"
          }          
          
          if (tmp.indexOf('Kollegen') > -1) 
          {
            mR.groupMembership += "<span class='label label-warning kontaktartLabel'>Kollegen</span>"
          }        
          
          if (tmp.indexOf('Shows4Kids') > -1) 
          {
            mR.groupMembership += "<span class='label label-danger kontaktartLabel'>Shows4Kids</span>"
          }              
                    
          if (mR.groupMembership == "")
          {
            mR.groupMembership = row.GROUP_MEMBERSHIP;
          }
                    
          data_mR.push(mR);
  
          $(document).on("click",'.open_kontakt_' + row.UID, function() {
            console.log('click open kontakt window');
            ipcRenderer.send('open-contact-window','');            
            //ipcRenderer.send('send-data-to-kunde-window', [row.uid, row.google_guid, row.name_prefix, row.vorname, row.nachname, row.name_suffix]);
            ipcRenderer.send('send-data-to-kunde-window', [row]);
          });


        

        });
      
        console.log('anzahl: ' + data_mR.length);
      
        resolve(data_mR);  
      });  
    })
};




    function getAllDokumente(db)
    {
      console.log('Inside getAllDokumente');
    
      return new Promise(function(resolve, reject)
      {            
        var mR = {};
        var o_pos = {};

        var data_o_pos = [];
        var data_mR = [];
      
        let sql = 'SELECT * FROM v_dokumente';
                 
        db.all(sql, [], (err, rows) => {
      
          if (err) {
            console.log('db error: ' + err)
          }
      
          rows.forEach((row) => 
          {

              var addSrc =  '<a id="a_action_icon_add_position" class="navEntry_addpos_document_' + row.UID +'" id="add-posiiton-button" href="#">' +
                              '<div class="action_icon_show">' +                          
                                '<svg width="0.7em" height="0.7em" viewBox="0 0 16 16" class="bi bi-clipboard-plus" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                  '<path fill-rule="evenodd" d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1v-1z"/>' +
                                  '<path fill-rule="evenodd" d="M9.5 1h-3a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3zM8 7a.5.5 0 0 1 .5.5V9H10a.5.5 0 0 1 0 1H8.5v1.5a.5.5 0 0 1-1 0V10H6a.5.5 0 0 1 0-1h1.5V7.5A.5.5 0 0 1 8 7z"/>' +
                                '</svg>' +
                              '</div>' +
                              '</a>'

              var downloadSrc = '<a id="a_action_icon_download" class="navEntry_download_document_' + row.UID +'" id="download-attachment-button" href="#">' +
                                  '<div class="action_icon_show">' +                          
                                    '<svg width="0.7em" height="0.7em" viewBox="0 0 16 16" class="bi bi-download" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                        '<path fill-rule="evenodd" d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>' +
                                        '<path fill-rule="evenodd" d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3z"/>' +
                                    '</svg>' +
                                  '</div>' +
                                  '</a>'
                                  
               var showSrc = '<a id="a_action_icon_show" class="navEntry_show_document_' + row.UID +'" id="show-attachment-button" href="#">' +
                              '<div class="action_icon_show">' +
                                '<svg width="0.7em" height="0.7em" viewBox="0 0 16 16" class="bi bi-search" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                    '<path fill-rule="evenodd" d="M10.442 10.442a1 1 0 0 1 1.415 0l3.85 3.85a1 1 0 0 1-1.414 1.415l-3.85-3.85a1 1 0 0 1 0-1.415z"/>' +
                                    '<path fill-rule="evenodd" d="M6.5 12a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM13 6.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z"/>' +
                                '</svg>' +
                              '</div>' +
                              '</a>' 

               var editSrc = '<a id="a_action_icon_edit" class="navEntry_edit_document_' + row.UID +'" id="open-documentwindow-button" href="#">' +
                              '<div class="action_icon_edit">' +
                                '<svg class="bi bi-pencil" width="0.7em" height="0.7em" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                  '<path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"/>' +
                                  '<path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"/>' +
                                '</svg>' +
                                '</div>' +
                                '</a>' 

               var deleteSrc = '<a class="navEntry_delete_document_' + row.UID +'" data-uid='+ row.UID +'  data-name='+ row.NAME +' id="delete-document-button" href="#">' +
                                '<div class="action_icon_delete">' +
                                '<svg class="bi bi-trash" width="0.7em" height="0.7em" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                    '<path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>' +
                                    '<path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>' +
                                '</svg>' +                       
                                '</div>' +
                                '</a>'

              mR = {};

              switch (row.BLOB_TYPE)
              {
                case "application/pdf":
                case "image/jpeg":
                case "image/png":
                case "image/gif":                 
                  mR._actions_ = addSrc + showSrc + editSrc + deleteSrc;
                  break;

                default:                   
                  mR._actions_ = addSrc + downloadSrc + editSrc + deleteSrc;
                  break;
              }              
              
    
              mR.UID = row.UID;
              mR.Dateipfad = row.BLOB_PATH;
              mR.Dateiname = row.BLOB_NAME;
              mR.Dateigroesse = Math.ceil(row.BLOB_SIZE/1024);                          
              mR.Dateityp = row.BLOB_TYPE;

              switch (row.BLOB_TYPE)
              {
                case "application/vnd.ms-excel":
                case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
                  mR.Dateityp = '<img src="./src/images/excel.png" class="dt_icon">';
                  break;

                case "application/pdf":
                  mR.Dateityp = '<img src="./src/images/pdf2.png" class="dt_icon">';
                  break;

                case "default":
                  mR.Dateityp = row.BLOB_TYPE;

              }
              

              mR.Name = row.NAME;
              mR.Ort = row.ORT;
              mR.Anlass = row.ANLASS;
              mR.AnlassDetail = row.ANLASS_DETAIL;
              mR.Fotograf = row.FOTOGRAF;
              //mR.KZ_Video = row.KZ_VIDEO;
              mR.Rechnungsdatum = row.RECHNUNGSDATUM;
              mR.Rechnungsbetrag = row.RECHNUNGSBETRAG;
              mR.Zahlungsdatum = row.ZAHLUNGSDATUM;
              mR.Belegkreis = row.BELEGKREIS;
              mR.IBAN = row.IBAN;
              mR.Kostenstelle = row.KOSTENSTELLE;
              mR.Sonstiges = row.SONSTIGES;
              mR.Art = row.ART;
              mR.Rechnungsnummer = row.RECHNUNGSNUMMER;
              mR.Dokumentenart = row.DOKUMENTEN_ART;
              mR.Kontakt = row.KONTAKT_NAME;
              mR.Anzahl_Positionen = row.ANZAHL_POSITIONEN;
   
              console.log(mR);
              data_mR.push(mR);


              $(document).on( "click",'.navEntry_addpos_document_' + row.UID, function() {
                console.log( $( this ).text() );
                ipcRenderer.send('open-document-position-window','');
                ipcRenderer.send('empty-fields-document-position-window',row.UID);
              });
    
              $(document).on( "click",'.navEntry_edit_document_' + row.UID, function() {
                  console.log( $( this ).text() );
                  ipcRenderer.send('open-document-window','');
                  ipcRenderer.send('send-data-to-document-window', [row]);
              });
    
              $(document).on( "click",'.navEntry_show_document_' + row.UID, function() {
                console.log('show doc....');              
                ipcRenderer.send('open-attachment-window',[row.UID]);
                ipcRenderer.send('send-data-to-attachment-window',[row]);
             });           
             
              $(document).on( "click",'.navEntry_download_document_' + row.UID, function() {
                console.log('download doc....');              
                //ipcRenderer.send('download-attachment',[row]);
             });         
             
             
            
    
            });
          
            console.log('anzahl: ' + data_mR.length);
          
            resolve(data_mR);  
          });  
        })
      }

        function getAllDokumentePositionen(db, p_dokument_uid)
        {
          console.log('Inside getAllDokumentePositionen');
        
          return new Promise(function(resolve, reject)
          {            
            var mR = {};
            var o_pos = {};
    
            var data_o_pos = [];
            var data_mR = [];
          
            let sql = 'SELECT * FROM v_dokument_positionen WHERE FK_DOKUMENT_UID = ?'
                     
            db.all(sql, p_dokument_uid, (err, rows) => {
          
              if (err) {
                console.log('db error: ' + err)
              }
          
              rows.forEach((row) => 
              {
                                          
                   var editSrc = '<a id="a_action_icon_edit" class="navEntry_edit_position_' + row.UID +'" id="open-document-add-pos-window-button" href="#">' +
                                  '<div class="action_icon_edit">' +
                                    '<svg class="bi bi-pencil" width="0.7em" height="0.7em" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                      '<path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"/>' +
                                      '<path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"/>' +
                                    '</svg>' +
                                    '</div>' +
                                    '</a>' 
    
                   var deleteSrc = '<a class="navEntry_delete_position_' + row.UID +'" data-uid='+ row.UID +'  data-dok-uid='+ row.FK_DOKUMENT_UID +' id="delete-position-button" href="#">' +
                                    '<div class="action_icon_delete">' +
                                    '<svg class="bi bi-trash" width="0.7em" height="0.7em" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                        '<path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>' +
                                        '<path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>' +
                                    '</svg>' +                       
                                    '</div>' +
                                    '</a>'
    
                  mR = {};

                  mR._actions_ = editSrc + deleteSrc;
                  mR.UID = row.UID;
                  mR.Fortl_Nummer = row.FORTL_NUMMER;
                  mR.FK_Status = row.FK_STATUS_UID;
                  mR.Status = row.STATUS;
                  mR.FK_Kontakt_Pruefer = row.FK_KONTAKT_PRUEFER_UID;                  
                  mR.Pruefer_Name = row.PRUEFER_NAME;
                  mR.Geprueft_Datum = row.GEPRUEFT_DATUM;                                    
                  mR.Bezeichnung = row.BEZEICHNUNG;
                  mR.Standort = row.STANDORT;
                  mR.FK_Dokument = row.FK_DOKUMENT_UID;
                  mR.Komission = row.KOMISSION;
                  mR.Betrag = row.BETRAG;
                  mR.Kostenstelle = row.KOSTENSTELLE;
                  mR.Lebensdauer = row.LEBENSDAUER;
                  mR.FK_Material = row.FK_MATERIAL_UID;
                  mR.Material_Name = row.MATERIAL_NAME;
                  mR.Material_Menge = row.MATERIAL_MENGE;     
                  mR.Sonstiges = row.SONSTIGES;             
                      
                  console.log(mR);
                  data_mR.push(mR);
    
                  $(document).on( "click",'.navEntry_edit_position_' + row.UID, function() {
                      console.log( $( this ).text() );
                      ipcRenderer.send('open-document-position-window','');
                      ipcRenderer.send('send-data-to-document-position-window', [row]);
                  });

                 
                         
                
        
                });
              
                console.log('anzahl: ' + data_mR.length);
              
                resolve(data_mR);  
              });  
            })        
      
          }
        


























  