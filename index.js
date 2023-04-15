// This file is required by the index.html file and will
// be executed in the renderer process for that window.
// No Node.js APIs are available in this process because
// `nodeIntegration` is turned off. Use `preload.js` to
// selectively enable features needed in the rendering
// process.


const path = require('path');

const sqlite = require('sqlite3').verbose();
const electron = require('electron')
const {ipcRenderer, Accelerator} = require('electron')
const util    = require('util');
const shell = require('electron').shell;
const ExcelJS = require('exceljs')

var app = require('electron').remote; 
var dialog = app.dialog;
var fs = require('fs');


var sqliteSYNC = require("sqlite-sync")

//var testGlobal = app.getGlobal('G_filePath')

const csv = require('csv-parser');

require('./src/components/objects/kunde')
require('./src/components/objects/kunde_email')
require('./src/components/objects/lieferant')
require('./src/components/objects/dokument')
require('./src/components/objects/offert')
require('./src/components/windows/offertePreview')
require('./src/components/objects/buchung')

var tempTable_importData = []
var importData = initKunde()
var objBuchung = initBuchung()

var material_csv_fields = {

  "KZ_AKTUELL": "Aktuell",
  "LetzerEinkauf": "letzter Einkauf",
  "Artikelname": "Artikelname lt. Rechnung und BH",
  "Lieferant_UID": "Lieferant",
  "Artikelnummer": "Art.Nr",
  "Einheit_UID": "Einheit ",
  "Verkaufspreis": "Verkaufspreis",
  "fortlNummer": "Nr. Fortl.",
  "Freundschaftspreis": "Freundschaftspreis",
  "Einstandspreis": "Einstandspreis",
  "Einkaufspreis": "Einkaufspreis"

}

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

  "OrganizationName": "Organization 1 - Name",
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

  "AddressTypeA4": "Address 4 - Type",
  "AddressA4": "Address 4 - Formatted",
  "CityA4": "Address 4 - City",
  "CountryA4": "Address 4 - Country",
  "ExtendedAddressA4": "Address 4 - Extended Address",
  "PostalCodeA4": "Address 4 - Postal Code",
  "RegionA4": "Address 4 - Region",
  "StreetA4": "Address 4 - Street",    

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
  "Phone3Value": "Phone 3 - Value",
  "Phone4Type": "Phone 3 - Type",
  "Phone4Value": "Phone 3 - Value"
  
}


var data_kundenCSV;

const _filepath = "C:\\Software\\"

//              ///
//      _DEV_     ///
//              ///
const dbPath = path.resolve(__dirname, './auftraege.db');


//              ///
//      _BUILD_   ///
//              ///
//const dbPath = path.resolve(__dirname, '../auftraege.db');

sqliteSYNC.connect(dbPath)


window.$ = window.jQuery = require('./src/js/jquery.min.js');
//window.$ = window.jQuery = require('./src/js/jquery-1.12.4.min.js');
//window.$ = window.jQuery = require('./src/js/jquery-ui.js');

require('./src/js/menu')
require('./src/js/dialog')
require( 'datatables.net' )( window, $ );

var connectToDB = require('./src/js/modules/db/db.js');
var async_DBMODULE = require('./src/js/modules/db/async_db.js');

const { SSL_OP_EPHEMERAL_RSA } = require('constants');
const { resolve } = require('dns');
const { con } = require('sqlite-sync');

const BrowserWindow = app.BrowserWindow;
var pdf_filepath = path.join(__dirname, '../print1.pdf'); 
  
var db = connectToDB()

var pdf_options = {
    marginsType: 1,
    pageSize: 'A4',
    printBackground: true,
    printSelectionOnly: false,
    landscape: false,
    headerFooter: { title: 'header', url: 'url' }
}

ipcRenderer.on('show-loadingAnimation', (event, arg) => 
{
   //$('.offertFormOverlayIndex').show()
});

ipcRenderer.on('read-file', (event, arg) => 
{
  console.log('ipcRenderer.on -- read-file');
  //readKundenCSV();
  readKundenCSV().then(function(rc_fillDataTable)
  {
    console.log('readKundenCSV finished')
    //alert('finished')
  })
});

ipcRenderer.on('draw-table', (event, arg) => 
{
  //console.log('DRAWING MATERIALTABLE!!!!!!!');
  drawDataTable(1,0,0);

  $(".notificationbar").show()
  $(".notificationbar").fadeOut(6000)  
});

ipcRenderer.on('draw-table-kollektion', (event, arg) => 
{
  console.log('DRAWING KOLLEKTIONTABLE!!!!!!!');
  drawDataTableKollektionen(1)

  $(".notificationbar").show()
  $(".notificationbar").fadeOut(6000)
});

ipcRenderer.on('draw-table-dokumente', (event, arg) => 
{
  refreshDataTableDoc('dokumentTable',0)
  // $("#dokumentTable tr:nth-child(2)").trigger('click')

  $(".notificationbar").show()
  $(".notificationbar").fadeOut(6000)
});

ipcRenderer.on('draw-table-dokument-positionen', (event, arg) => 
{
  console.log('DRAWING POSITIONTABBLE!!!!!!!: ' + arg);
  refreshDataTableDocPosition('positionTable',arg)
});

ipcRenderer.on('draw-table-projekte', (event, arg) => 
{
  console.log('--- index.js ON draw-table-projekte UID: ' + arg)
  //console.log('testGlobal: ' + testGlobal)

  refreshDataTableProjekt('projektTable',arg)
  refreshProjekteFilter()

  $(".notificationbar").show()
  $(".notificationbar").fadeOut(6000)
});


ipcRenderer.on('draw-table-offerte', (event, arg) => 
{
  console.log('--- index.js ON draw-table-offerte UID: ' + arg)

  switch ($('#offerte .wrapperMenu_entry_selected')[0].innerText)
  {
    case 'Offerte ' + new Date().getFullYear().toString(): refreshDataTableOffert('offertTable',arg[0],1,new Date().getFullYear().toString()) 
      break;
    case 'Alle Offerte': refreshDataTableOffert('offertTable',arg[0],1) 
      break;
    case 'Rechnungen': refreshDataTableOffert('offertTable',arg[0],1,new Date().getFullYear().toString(),0,3) 
      break;
  }

  //refreshDataTableOffert('offertTable',arg[0],1)

  $(".notificationbar").show()
  $(".notificationbar").fadeOut(6000)
});


auftragstoolVersion = '5.3.5'

G_kundenMenuClicked = 0

function showDashboard()
{  
  $('.dashboardText').html('update')
}

jQuery(document).ready(function($)
{
  console.log('ready');
  
  //$('.gradient-box').html('tba')

  $(".navigation #welcome").css("border-left","6px solid orange")
  $(".navigation #welcome").css("background-color","#003c6c")
  $("#wrapperMenu").hide();

  $('#offerte #alle')[0].innerHTML = 'Offerte ' + new Date().getFullYear().toString()
  $('#projekte #alle')[0].innerHTML = 'Projekte' // + new Date().getFullYear().toString()

  $('.a_action_icon_preview').on('click',function(e) 
  { 
     e.preventDefault()
     e.stopPropagation()  

     alert('offerte preview')
  });  


  $("#minimize-dok").on('click',function(e) 
  { 
     e.preventDefault()
     e.stopPropagation()  
     console.log('minimize')
 
     var window = app.getCurrentWindow();
     window.minimize(); 
  });  

  $("#close-dok").on('click',function(e) 
  { 
     e.preventDefault()
     e.stopPropagation()  
     console.log('close')
 
     var window = app.getCurrentWindow();
     window.close();
  });  
  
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
    hideAllSections()
    $("#wrapper #dashboard").show()    

    displayActiveMenuEntry()
    showDashboard()

    $(".navigation #welcome").css("border-left","6px solid orange")
    $(".navigation #welcome").css("background-color","#003c6c")

    $(".topbar_title").html('Dashboard')
    $("#wrapperMenu").hide();
  });

  $(".navEntry_dokumentenbibliothek").on('click',function(evt) 
  {     
    hideAllSections()
    $("#wrapper #dokumente").show()

    displayActiveMenuEntry()
    $(".navigation #dokumente").css("border-left","6px solid orange")    
    $(".navigation #dokumente").css("background-color","#003c6c")

    refreshDataTableDoc('dokumentTable',0)    
    // $("#dokumentTable tr:nth-child(2)").trigger('click')

    $(".topbar_title").html('Dokumente')
    $("#wrapperMenu").show();

  });

  $(".navEntry_kundenliste").click(function(evt) 
  {     
    console.log('click')
    $('.loadingOverlay').show()
    $('.loadingOverlayText').html('Lade Kontakte...')
    
    setTimeout(function() 
    {
      hideAllSections()   
      $("#wrapper #kunden").show()       
  
      displayActiveMenuEntry()
  
      $(".navigation #kontakte").css("border-left","6px solid orange")   
      $(".navigation #kontakte").css("background-color","#003c6c")
  
      $(".topbar_title").html('Kontakte')
      $("#wrapperMenu").show()

      refreshDataTable('kontaktTable',0).then(function()
      {
        console.log('refreshDataTable finished.....')
        refreshOverlay()
      
      })

      evt.stopImmediatePropagation()
      evt.preventDefault()
    },1)

  });


  function refreshOverlay()
  {
    console.log('HIDE')
    $('.loadingOverlay').hide()       
  }

  $(".navEntry_kollektionen").click(function(evt) 
  { 
    $('.loadingOverlay').show()
    $('.loadingOverlayText').html('Lade Kollektionen...')
    hideAllSections()    
    $("#wrapper #kollektion").show()       

    displayActiveMenuEntry()
    $(".navigation #kollektionen").css("border-left","6px solid orange") 
    $(".navigation #kollektionen").css("background-color","#003c6c")

    drawDataTableKollektionen(1)

    $(".topbar_title").html('Kollektionen')
    $("#wrapperMenu").show()
  });

  $(".navEntry_materialliste").click(function(evt) 
  { 
    $('.loadingOverlay').show()
    $('.loadingOverlayText').html('Lade Materialliste...')

    hideAllSections()    
    $("#wrapper #material").show()       

    displayActiveMenuEntry()
    $(".navigation #materialliste").css("border-left","6px solid orange") 
    $(".navigation #materialliste").css("background-color","#003c6c")

    drawDataTable(1,0,0);    

    $(".topbar_title").html('Materialliste')
    $("#wrapperMenu").show()
  });

  $(".navEntry_offerte").click(function(evt) 
  {     
    console.log('offerte Click')
    $('.loadingOverlay').show()
    $('.loadingOverlayText').html('Lade Offerte...')
    hideAllSections()    
    // $('div#offerte.navigation_entry').hide()
    $("#wrapper #offerte").show()       

    displayActiveMenuEntry()
    $(".navigation #offerte").css("border-left","6px solid orange") 
    $(".navigation #offerte").css("background-color","#003c6c")

    //refreshDataTableOffert('offertTable',0,1,new Date().getFullYear().toString()) 
    refreshDataTableOffert('offertTable',0,1,0) 

    $(".topbar_title").html('Offerte')
    $("#wrapperMenu").hide()
  });  

  $(".navEntry_projekte").click(function(evt) 
  {     
    $('.loadingOverlay').show()
    $('.loadingOverlayText').html('Lade Projekte...')

    setTimeout(function() 
    {
          hideAllSections()    
          $("#wrapper #projekte").show()       
          $('#add_projektAktivitaet').prop('disabled',false)

          displayActiveMenuEntry()
          $(".navigation #projekte").css("border-left","6px solid orange") 
          $(".navigation #projekte").css("background-color","#003c6c")


          refreshDataTableProjekt('projektTable',0,1,new Date().getFullYear().toString()).then(function()
          {
            console.log('refreshDataTableProjekt finished')
            refreshProjekteFilter()
            refreshOverlay()
            
          })
          

          $('.p_containerRight').hide()

          $(".topbar_title").html('Projekte')
          $("#wrapperMenu").hide()
    },1)
  });    

  $(".navEntry_termine").click(function(evt) 
  { 
    console.log('ol show')
    $('.loadingOverlay').show()
    $('.loadingOverlayText').html('Lade Termine...')

    hideAllSections()    
    $("#wrapper #termine").show()       

    displayActiveMenuEntry()
    $(".navigation #termine").css("border-left","6px solid orange") 
    $(".navigation #termine").css("background-color","#003c6c")

    function1(1).then(function()
    {      
      refreshTermine()
       
    })

    //drawDataTable(1,0,0);    

    $(".topbar_title").html('Termine')
    $("#wrapperMenu").hide()

    console.log('click finsih')
  });  
  
  function refreshTermine()
  {
  
     console.log('refresh terine')
     $('.loadingOverlay').hide()


  }

  function function1(param, callback) 
  {
    
    return new Promise(function (resolve, reject)
    {

      setTimeout(function() 
      {
        sqliteSYNC.connect(dbPath)
        rows_kontakte = sqliteSYNC.run('SELECT * FROM v_kontakte')

        if (rows_kontakte.length == 0)
        {
          console.log('Fehler Count aktAnzahl')
        }
        else
        {
          console.log('Anzahl Kontakte: ' + rows_kontakte.length)
  
          for (i = 0; i < rows_kontakte.length; ++i) 
          {
            console.log('UID: ' + rows_kontakte[i].UID)
          }

          resolve(1)
        }

        sqliteSYNC.close()
        
      },20)

    
    })
  } 

  $(".navEntry_buchhaltung").on('click',function(evt) 
  {     
    hideAllSections()
    $("#wrapper #buchhaltung").show()

    displayActiveMenuEntry()

    $(".navigation #buchhaltung").css("border-left","6px solid orange")    
    $(".navigation #buchhaltung").css("background-color","#003c6c")
    refreshDataTableBelegkreise('belegkreisTable',1)

    $(".topbar_title").html('Buchhaltung')
    $("#wrapperMenu").show();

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

    $('#loaderAnimation').hide();
    refreshDataTable('kontaktTable',0);

  })

  $(document).on( "click",'#add_kunde', function(e)   
  {     
    ipcRenderer.send('open-kunden-window','');
    ipcRenderer.send('empty-fields-kunde-window','');      
  });  

  $(document).on('click','#import_kunde', function (event)     
  { 
    tempTable_importData = []
    //sqliteSYNC.connect(dbPath)

    $('#import_rowCounter').hide()
    $('#import_rowCounter').html('')
    $('#import_guid').hide()
    $('#import_guid').html('')
    $('#import_guid_error').hide()
    $('#import_guid_error').html('')
    $('#importContainer').show()
    $('#import-button-check').show()
    $('#import-button').hide()

    importCSVData().then(function(rc_fillDataTable)
    {
      console.log('importCSVData finished')
      console.log('________________________________________________') 
      tempTable_importData = rc_fillDataTable
      console.log(tempTable_importData)       
    })        
        
  });      

  $(document).on('click','#import-button-check', function (event)     
  {     
    ipcRenderer.send('show-devTools-index','')

    setTimeout(function() {

        importCSVToDBNewMAP().then(function(rc) 
        {          
          console.log('importCSVToDB finished')      
          console.log('________________________________________________') 
          $('#import-button-check').hide()      
          $('#import-button').show()
        })    

      }, 2000);

  })

  $(document).on('click','#import-button', function (event)     
  {     
    console.log('importiere...')
        
    importDBNew().then(function(rc) 
    {          
      console.log('importDBNew finished')      
      console.log('________________________________________________') 
      $('#import-button-check').hide()      
      $('#import-button').hide()      
    })   

  })
  

  $(document).on('click','.p_close-importSummary', function (event)     
  { 
    
    refreshDataTable('kontaktTable',0);

    $('#importContainer').hide()    


  });      
  
  /**************************** CONTENTPAGE KONTAKTE ******************************/

  /**************************** CONTENTPAGE PROJEKTE ******************************/

  $(document).on( "click",'#add_projekt', function(e)   
  {     
    ipcRenderer.send('open-projekt-window','')
    ipcRenderer.send('empty-fields-projekt-window','');      
  });  



  /**************************** CONTENTPAGE PROJEKTE ******************************/



  /**************************** CONTENTPAGE OFFERT ******************************/
  $(document).on( "click",'#add_offert', function(e)   
  {     
    ipcRenderer.send('open-offert-window','')
    ipcRenderer.send('empty-fields-offert-window','')  
  });  

  $(document).on( "mouseover",'.excelIcon', function(e)   
  {   
    console.log('------------ ON MOUSE OVER excelIcon SHOW TOOLTIP ----------------')

  })

  $(document).on( "mouseover",'.offertVariantEntry', function(e)   
  {   
    console.log('ON MOUSE OVER!!!')

    bCSelector = $('.offertVariantEntryButtonContainer')
    bC = $(this).find(bCSelector)

    bC.css('display','flex')
  })

  $(document).on( "mouseleave",'.offertVariantEntry', function(e)   
  {   
    console.log('ON MOUSE LEAVE!!!')

    bCSelector = $('.offertVariantEntryButtonContainer')
    bC = $(this).find(bCSelector)

    bC.css('display','none')
  })

  $(document).on( "change",'#erwSucheChkbox', function(e)   
  {     
    // UID 0
    // KV 1
    // KV Nummer (A) 2
    // KV Nummer (B) 3
    // Rechnungenummer 4
    // Excel Filename 5
    // Kontakt 6
    // Kontakt Firma 7
    // Kontakt Nachname 
    // Kontakt Vorname 9
    // Austellungsdatum 10
    // Betreff
    // Anfrage Datum
    // Anfrage Art
    // mögl. Umsetzung
    // gepl. Umsetzung 15
    // gepl. Fertigstellung                      
    // Arbeitspositionen
    // Summe Arbeit (h)
    // Summe Arbeit (€)
    // Materialpositionen 20
    // Summe Material (€)
    // Gesamtsumme (€) 22

    // Erstellt am
    // Geändert am


     table = $('#offertTable').DataTable()

     if ($(this)[0].checked)
     {
      $('.offertetableContainer .containerLeft').css('max-width','unset')

        table.columns().every(function(i) 
        { 
          console.log(table.column(i).data())
          if 
            (
              i == 1 || i == 6 || i == 8 || i == 9 || i == 10 || i == 23
            )
            {
              table.column(i).visible(true)
            }
             
        })

        // table.column(0).visible(false)
        // // table.column(1).visible(false)
        // table.column(3).visible(false)
     }
     else
     {

        $('.offertetableContainer .containerLeft').css('max-width','300px')

        table.columns().every(function(i) 
        { 
          console.log(table.column(i).data())
          table.column(i).visible(false)
        })

        table.column(1).visible(true)
        //table.column(2).visible(true)
     }

     
  });  

  $(document).on( "change",'#vSwitchC', function(e)   
  {     
    if (!$(this)[0].checked)
    {
      
      $('.offertGallery').hide()

    }
    else
    {
      $('.offertGallery').show()

    }
  })

  $(document).on( "change",'#vSwitch', function(e)   
  {     
    if (!$(this)[0].checked)
    {
      
      $('.variant').hide()

    }
    else
    {
      $('.variant').show()

    }
  })

  $(document).on( "change",'#vspalte', function(e)   
  {     
    //alert($(this).val())

    v = $(this).val()

    containerMiddle = $('.containerMiddle')
    containerA = $('.containerA')
    containerB = $('.containerB')

    // beide
    if (v == 1)
    {
        containerMiddle.css('min-width','450px')
        containerMiddle.css('width','450px')
        containerA.show()
        containerB.show()

        $('.offertTableV tr td:nth-child(odd)').css('visibility','visible')
        $('.offertTableV tr td:nth-child(even)').css('visibility','visible')
        $('.offertTableV tr td:nth-child(odd)').css('max-width','unset')
        $('.offertTableV tr td:nth-child(even)').css('max-width','unset')
        $('.vbody').css('margin-left','0px')
    }
    else
    {
        containerMiddle.css('min-width','350px')
        containerMiddle.css('width','350px')

        if (v == 2)
        {
          
          containerA.show()
          containerB.hide()

          $('.offertTableV tr td:nth-child(odd)').css('visibility','visible')
          $('.offertTableV tr td:nth-child(odd)').css('max-width','unset')
          $('.vbody').css('margin-left','65px')
          $('.offertTableV tr td:nth-child(even)').css('visibility','hidden')
          $('.offertTableV tr td:nth-child(even)').css('max-width','40px')

        }
        else
        {

          containerA.hide()
          containerB.show()     

          $('.offertTableV tr td:nth-child(odd)').css('visibility','hidden')
          $('.offertTableV tr td:nth-child(odd)').css('max-width','40px')
          $('.vbody').css('margin-left','0px')
          $('.offertTableV tr td:nth-child(even)').css('visibility','visible')          
          $('.offertTableV tr td:nth-child(even)').css('max-width','unset')
        }
    }

    // //allEntries = $('.galEntry .galEntryRowHeader')
    // allEntries = $('.galEntry')

    // allEntries.each(function(index)
    // {
    //     //alert($(this)[0].innerHTML)
    //     h = String($(this)[0].innerHTML)

    //     c = $(this)

    //     // beide Varianten
    //     if (v == 1)
    //     {
    //       c.show()
    //     }
    //     else
    //     {
    //       if (v == 2)
    //       {
    //         if (h.indexOf("- A") >= 0)
    //         {
    //            c.show()
    //         }
    //         else
    //         {
    //           c.hide()
    //         }
    //       }
    //       else
    //       {
    //         if (h.indexOf("- A") >= 0)
    //         {
    //            c.hide()
    //         }
    //         else
    //         {
    //           c.show()
    //         }          
    //       }
    //     }
    // })



    //$('#offertTable .selected_offert_row').trigger('click')
  })
  
  $(document).on( "change",'#spalte', function(e)   
  {     
    alert($(this).val())
    
  })


  $(document).on("click", ".pdfFilesExpand", function(event) {
    event.preventDefault();  
    event.stopPropagation();

    folder = $(this).parent().attr('id')

    //$('.pdfFilesExpand svg').css('transform','rotate(180deg)')    

    if ($(this).find('svg')[0].style.cssText != '' && $(this).find('svg')[0].style.cssText != 'transform: rotate(0deg);')
    {
      //$(this).find('svg').removeClass('svgClassExpanded')
      $(this).find('svg').css('transform','rotate(0deg)')  
      $(this).parent().children('.pdfFilesLabelEntry').css('display','none')
    }
    else
    {
      //$(this).find('svg').addClass('svgClassExpanded')
      $(this).find('svg').css('transform','rotate(180deg)')  

      $(this).parent().children('.pdfFilesLabelEntry').css('display','block')
    }

    
  });  

  $(document).on("click", ".pdfFilesLabelEntry", function(event) {
    event.preventDefault();  
    event.stopPropagation();

    folder = $(this).parent().attr('id')
    docName = $(this)[0].innerText
    //$(this).addClass('dragging');
    // alert('Folder:: ' + folder)
    // alert('Name: ' + docName)

    pathFile = _filepath + "KVData\\"

    ipcRenderer.send('open-attachment-window',[0])
  });

  $(document).on("dragover", ".pdfFilesRow", function(event) {
    event.preventDefault();  
    event.stopPropagation();

    $(this).addClass('dragging');
    //alert("dragover!");
  });

  $(document).on("dragleave", ".pdfFilesRow", function(event) {
    event.preventDefault();  
    event.stopPropagation();

    $(this).removeClass('dragging');
    //alert("dragover!");
  });  

  $(document).on("drop", ".pdfFilesRow", function(event) {    
    event.preventDefault();  
    event.stopPropagation();
    $(this).removeClass('dragging');

    if(event.originalEvent.dataTransfer && event.originalEvent.dataTransfer.files.length) {
      event.preventDefault();
      event.stopPropagation();
      $(this).removeClass('dragging');
      var dirID = $(this).attr('id')
      kvNum = $(this).attr('data-kvNum')
  
      var file = event.originalEvent.dataTransfer.files[0];
      setFileMetadata(file);

      // open attachment window if possible
      //if (filetype == 'image/jpeg'|| filetype == 'image/gif' || filetype == 'image/png' || filetype == 'application/pdf')
      if (filetype != '')
      {

        //ipcRenderer.send('open-attachment-window',[0])

        p_row = new Array()

        p_row.UID = 0 
        p_row.BLOB_DOC = fs.readFileSync(file.path)
        p_row.BLOB_TYPE = file.type
        p_row.BLOB_NAME = file.name


        var blob_html = '<div class="pdfFilesLabelEntry">' + 
                           String(p_row.BLOB_NAME) + 
                        '</div>'


        $('.pdfFilesRow#'+dirID).append(blob_html)    
        
        destPath = _filepath + "KVData\\KV" + String(kvNum).slice(0,6) + "\\" + dirID + "\\" + file.name
        fs.copyFileSync(file.path,destPath)

        //ipcRenderer.send('send-data-to-attachment-window',[p_row])
      }           
  }

    function setFileMetadata(file) 
    { 
      filename = file.name;
      filesize = file.size;
      filetype = file.type;
      filepath = file.path;
      bData = fs.readFileSync(filepath);     

      $('#blob_path').val(filepath);
      $('#blob_size').val(filesize);
      $('#blob_type').val(filetype);
      $('#blob_name').val(filename);

      console.log('FileMetadata SET!!')

    }    
  });  

  $(document).on( "click",'.vSwitchLabelIconASC', function(e)   
  {     
    v = $('#sortDir').val()

    //alert('click sort: ' + v)

    if (v == undefined)
    {
      alert('catch undefined')
    }

    if (v == 0)
    {

       refreshDataTableOffert('offertTable',k_offertUID,1) 

       $('#sortDir').val(1)
       $(this).addClass('DESC')
    }
    else
    {

       refreshDataTableOffert('offertTable',k_offertUID,1) 

       $('#sortDir').val(0)
       $(this).removeClass('DESC')
    }
    
  })

  $(document).on('click','.pdfFilesRow', function (event)  
  {
      var subDir = $(this).attr('id')
      kvNum = String($(this).attr('data-kvNum')).slice(0,6).replace('_','')
      kvFolder = 'KV' + kvNum
      pdfPath = _filepath + "KVData\\" + kvFolder + "\\" + subDir
      
      // pdfName = 'KV' + $(this)[0].childNodes[1].innerText + '.pdf'
      // console.log('open pdf: ' + pdfName)

      //strPath = pdfPath + '\\' + pdfName

      shell.openPath(pdfPath)      

  })

  $(document).on('click','.update_pdf_button', function (event)     
  { 
      offertUID = $(this).attr('id')
      kvNum = $(this).attr('data-kvNum')

      //alert('create pdf:' + offertUID + kvNum)

      console.log('index.js -- ipcRenderer.send -- update_pdf_button' + offertUID + kvNum)              
                  
      ipcRenderer.send('fill-preview-offert-window', [offertUID, kvNum])
      ipcRenderer.send('open-preview-offert-window','');      
      ipcRenderer.send('create-pdf-offert', [offertUID, kvNum])  

  })

  // $(document).on('click','.offertFormOverlayIndex', function (event)     
  // { 
  //     $('.offertFormOverlayIndex').css('display','none')
  // })

  oldBezeichnung = ''
  oldDatum = ''
  oldKZHaupt = 0

  function checkKZHaupt(projektUID, maxCount)
  {
      selectSql = "SELECT count(*) as aktAnzahl FROM projekt_schluesselwort WHERE PROJEKT_UID = ? AND KZ_HAUPT = 1"

      rows_aktAnzahl = sqliteSYNC.run(selectSql,[projektUID])

      if (rows_aktAnzahl.length == 0)
      {
        console.log('Fehler Count aktAnzahl')
      }
      else
      {
        console.log('rows_aktAnzahl: ' + rows_aktAnzahl[0].aktAnzahl)

        if (rows_aktAnzahl[0].aktAnzahl >= maxCount)
        {           
           return 0 
        }
        else
        {
           return 1
        }
      }
  }

  $(document).on('click','.editProjektbezeichnung', function (event)     
  { 
      console.log('editProjektbezeichnung')

      projektNummer = $('.projektDetailsRow')[0].innerText
      projektBez = $('.projektDetailsRowTitle')[0].innerText

      //projektTit = projektNummer + ' - Projektbezeichnung ändern'
      projektTit = 'Projektbezeichnung ändern<br>' + projektNummer + ' - ' + projektBez

      $('.EditProjektbezeichnungTitle').html(projektTit)
      $('#editProjektzeichnungValue').val(projektBez)

      $('.offertFormOverlayIndex').css('display','flex')

  })  

  $(document).on('click','.projektAktivitaetenControlsSave', function (event)     
  { 
      console.log('projektAktivitaetenControlsSave')

      pUID = $(this).parent().attr('id')

      aktRow = $('.projektAktivitaetenRow[id="' + pUID + '"]')
      
      aktDatum = $('.aktivitaetDatum').val()
      aktBezeichnung = $('.aktivitaetTitle').val()

      if ($('.projektAktivitaetenRow[id="' + pUID + '"] .schluesselwortKZHaupt:checked').val() == 'on')
      {
          pKZHaupt = 1          
          if (!checkKZHaupt($('.projektEntrySelected').attr('id'), 5))
          { 
              alert('Es dürfen maximal 5 Hauptschlüsselwörter angelegt werden!')
              return
          }  
          aktRow.addClass('projektAktivitaetenRowHaupt')
      }
      else
      {
          pKZHaupt = 0
          aktRow.removeClass('projektAktivitaetenRowHaupt')
      }
      
      udpateSql = "UPDATE projekt_schluesselwort SET DATUM = ?, SCHLUESSELWORT = ?, KZ_HAUPT = ? WHERE UID = ?"
      console.log('udpateSql: ' + udpateSql)
      sqliteSYNC.connect(dbPath)
      update_pUID = sqliteSYNC.run(udpateSql, [aktDatum, aktBezeichnung, pKZHaupt, pUID])  
      
      aktRow.empty()

      if (pKZHaupt == 1)
      {
        cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt" checked disabled/>'
      }
      else
      {
        cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt" disabled/>'
      }

      editIcon = '<svg class="bi bi-pencil" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"></path><path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"></path></svg>'
      deleteIcon = '<svg class="bi bi-trash" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"></path><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"></path></svg>'

      htmlBlock =     '<div class="projektAktivitaetenControlsEdit">' +
                          editIcon +
                      '</div>' +
                      '<div class="projektAktivitaetenControlsDel">' +
                          deleteIcon +
                      '</div>' +                            
                      '<div class="projektAktivitaetenDatum">' +
                           aktDatum +
                      '</div>' +
                      '<div class="projektAktivitaetenTitle">' +
                           aktBezeichnung + 
                      '</div>' +
                      '<div class="projektAktivitaetenKZHaupt">' +
                          cbHaupt +
                      '</div>' 
                  
      aktRow.append(htmlBlock)      

  })

  $(document).on('click','.projektAktivitaetenControlsCancelSave', function (event)     
  { 
      console.log('projektAktivitaetenControlsCancelSave')

      pUID = $(this).parent().attr('id')

      aktRow = $('.projektAktivitaetenRow[id="' + pUID + '"]')
      
      aktDatum = oldDatum
      aktBezeichnung = oldBezeichnung

      if (oldKZHaupt == 1)
      {
          cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt" checked disabled/>'          
      }
      else
      {
          cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt" disabled/>'
      }

      aktRow.empty()

      editIcon = '<svg class="bi bi-pencil" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"></path><path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"></path></svg>'
      deleteIcon = '<svg class="bi bi-trash" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"></path><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"></path></svg>'

      htmlBlock =     '<div class="projektAktivitaetenControlsEdit">' +
                          editIcon +
                      '</div>' +
                      '<div class="projektAktivitaetenControlsDel">' +
                          deleteIcon +
                      '</div>' +                            
                      '<div class="projektAktivitaetenDatum">' +
                           aktDatum +
                      '</div>' +
                      '<div class="projektAktivitaetenTitle">' +
                           aktBezeichnung + 
                      '</div>' +
                      '<div class="projektAktivitaetenKZHaupt">' +
                          cbHaupt +
                      '</div>' 
                  
      aktRow.append(htmlBlock)          
  })  

  $(document).on('click','.projektAktivitaetenControlsAdd', function (event)     
  { 
      console.log('projektAktivitaetenControlsAdd')

      pUID = $('.projektEntrySelected').attr('id')
      pDatum = $('.aktivitaetDatum').val()
      pAktivitaet = $('.aktivitaetTitle').val()
      pKZHaupt = 0

      if ($('.projektAktivitaetenRow[id="-1"] .schluesselwortKZHaupt:checked').val() == 'on')
      {
          pKZHaupt = 1

          if (!checkKZHaupt(pUID, 5))
          { 
              alert('Es dürfen maximal 5 Hauptschlüsselwörter angelegt werden!')
              return
          }          
      }
      else
      {
          pKZHaupt = 0
      }


      insertSql = "INSERT INTO projekt_schluesselwort (PROJEKT_UID, DATUM, SCHLUESSELWORT, KZ_HAUPT) VALUES (?,?,?,?)"
      console.log('insertSql: ' + insertSql)
      sqliteSYNC.connect(dbPath)
      new_pUID = sqliteSYNC.run(insertSql, [pUID, pDatum, pAktivitaet, pKZHaupt])  
      console.log('new_pUID: ' + new_pUID)

      conAktivitaet = $('.projektAktivitaetenContainer')
      $('.projektAktivitaetenRow[id="-1"]').remove()

      if (pKZHaupt == 1)
      {
        cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt" checked disabled/>'
        htmlBlockBegin = '<div class="projektAktivitaetenRow projektAktivitaetenRowHaupt" id="' + new_pUID + '">'
      }
      else
      {
        cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt" disabled/>'
        htmlBlockBegin = '<div class="projektAktivitaetenRow" id="' + new_pUID + '">'
      }

      editIcon = '<svg class="bi bi-pencil" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"></path><path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"></path></svg>'
      deleteIcon = '<svg class="bi bi-trash" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"></path><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"></path></svg>'

      htmlBlock = htmlBlockBegin +
                      '<div class="projektAktivitaetenControlsEdit">' +
                          editIcon +
                      '</div>' +
                      '<div class="projektAktivitaetenControlsDel">' +
                          deleteIcon +
                      '</div>' +                            
                      '<div class="projektAktivitaetenDatum">' +
                          pDatum +
                      '</div>' +
                      '<div class="projektAktivitaetenTitle">' +
                          pAktivitaet + 
                      '</div>' +
                      '<div class="projektAktivitaetenKZHaupt">' +
                          cbHaupt +
                      '</div>' +      
                  '</div>'

      conAktivitaet.append(htmlBlock)

      $('#add_projektAktivitaet').prop('disabled',false)
  })    

  $(document).on('click','.projektAktivitaetenControlsEdit', function (event)     
  { 
      console.log('projektAktivitaetenControlsEdit')

      pUID = $(this).parent().attr('id')

      aktRow = $('.projektAktivitaetenRow[id="' + pUID + '"]')
      
      aktDatum = $('.projektAktivitaetenRow[id="' + pUID + '"] .projektAktivitaetenDatum')[0].innerText
      oldDatum = $('.projektAktivitaetenRow[id="' + pUID + '"] .projektAktivitaetenDatum')[0].innerText

      aktBezeichnung = $('.projektAktivitaetenRow[id="' + pUID + '"] .projektAktivitaetenTitle')[0].innerText
      oldBezeichnung = $('.projektAktivitaetenRow[id="' + pUID + '"] .projektAktivitaetenTitle')[0].innerText

      aktKZHaupt = 0
      oldKZHaupt = 0
      if ($('.projektAktivitaetenRow[id="' + pUID + '"] .schluesselwortKZHaupt:checked').val() == 'on')
      {
          aktKZHaupt = 1
          oldKZHaupt = 1

          cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt" checked/>'
      }
      else
      {
          aktKZHaupt = 0
          oldKZHaupt = 0

          cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt"/>'
      }
      aktRow.empty()

      saveIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" class="bi bi-check2-all" viewBox="0 -2 16 16"><path d="M12.354 4.354a.5.5 0 0 0-.708-.708L5 10.293 1.854 7.146a.5.5 0 1 0-.708.708l3.5 3.5a.5.5 0 0 0 .708 0l7-7zm-4.208 7-.896-.897.707-.707.543.543 6.646-6.647a.5.5 0 0 1 .708.708l-7 7a.5.5 0 0 1-.708 0z"/><path d="m5.354 7.146.896.897-.707.707-.897-.896a.5.5 0 1 1 .708-.708z"/></svg>'
      cancelIcon = '<svg class="bi bi-trash" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"></path><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"></path></svg>'      

      htmlBlock =     '<div class="projektAktivitaetenControlsSave">' +
                          saveIcon +
                      '</div>' +
                      '<div class="projektAktivitaetenControlsCancelSave">' +
                          cancelIcon +
                      '</div>' +                            
                      '<div class="projektAktivitaetenDatum">' +
                          '<input type="text" name="aktivitaetDatum" class="aktivitaetDatum" value="' + aktDatum + '">' +
                      '</div>' +
                      '<div class="projektAktivitaetenTitle">' +
                          '<input type="text" name="aktivitaetTitle" class="aktivitaetTitle" value="' + aktBezeichnung + '">' +
                      '</div>' +
                      '<div class="projektAktivitaetenKZHaupt">' +
                          cbHaupt +
                      '</div>' 
                  
      aktRow.append(htmlBlock)

  })    

  $(document).on('click','.projektAktivitaetenControlsDel', function (event)     
  { 
      console.log('projektAktivitaetenControlsDel')
      pUID = $(this).parent().attr('id')
      pBez = $(this).parent().find('.projektAktivitaetenTitle')[0].innerText

      confirmValue = confirm('Sind sie sicher das sie das Schlüsselwort "' + pBez + '" löschen wollen?')

      if (confirmValue)
      {
          deleteSql = "DELETE FROM projekt_schluesselwort WHERE UID = " + pUID
          console.log('deleteSql: ' + deleteSql)
          sqliteSYNC.run(deleteSql)          
          $('.projektAktivitaetenRow[id="' + pUID + '"]').remove()
      }      
  })   
  
  $(document).on('click','.projektAktivitaetenControlsCancel', function (event)     
  { 
      console.log('projektAktivitaetenControlsCancel')

      $('.projektAktivitaetenRow[id="-1"]').remove()
      $('#add_projektAktivitaet').prop('disabled',false)
  }) 

  

  
  $(document).on('click','#save-action-editProjektbezeichnung', function (event)     
  { 
      console.log('save-action-editProjektbezeichnung')

      pUID = $('.projektEntrySelected').attr('id')
      pBezeichnung = $('#editProjektzeichnungValue').val()

      updateSql = "UPDATE projekt SET projektbezeichnung = '" + pBezeichnung + "' WHERE UID = " + pUID

      console.log('updateSql: ' + updateSql)
      sqliteSYNC.connect(dbPath)
      sqliteSYNC.run(updateSql)

      $('.projektDetailsRowTitle').html(pBezeichnung)
      $('.projektEntrySelected .dokEntry_Row_Value_titel')[0].innerText = pBezeichnung

      $('.offertFormOverlayIndex').css('display','none')
      
      refreshProjekteTableDetails(pUID)

      sqliteSYNC.close()
  })  

  function updateProjektbezeichnung()
  {

    //sqliteSYNC
  }

  $(document).on('click','#close-me-button-editProjektbezeichnung', function (event)     
  { 
      console.log('close-me-button-editProjektbezeichnung')

      $('.offertFormOverlayIndex').css('display','none')
  })  

  $(document).on('click','#add_projektAktivitaet', function (event)     
  { 
      console.log('add_projektAktivitaet')

      var d = new Date();

      var month = d.getMonth()+1;
      var day = d.getDate();
      
      // var output = d.getFullYear() + '/' +
      //     ((''+month).length<2 ? '0' : '') + month + '/' +
      //     ((''+day).length<2 ? '0' : '') + day;

      var aktDatum = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + d.getFullYear()
      
      $('#add_projektAktivitaet').prop('disabled',true)
      //$('.offertFormOverlayIndex').css('display','flex')

      cont = $('.projektAktivitaetenContainer')

      addIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" class="bi bi-check2" viewBox="0 -2 16 16"><path d="M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0z"></path></svg>'
      deleteIcon = '<svg class="bi bi-trash" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"></path><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"></path></svg>'

      cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt">'

      htmlBlock = '<div class="projektAktivitaetenRow" id="-1">' +
                      '<div class="projektAktivitaetenControlsAdd">' +
                          addIcon +
                      '</div>' +
                      '<div class="projektAktivitaetenControlsCancel">' +
                          deleteIcon +
                      '</div>' +                            
                      '<div class="projektAktivitaetenDatum">' +
                          '<input type="text" name="aktivitaetDatum" class="aktivitaetDatum" value="' + aktDatum + '">' +
                      '</div>' +
                      '<div class="projektAktivitaetenTitle">' +
                          '<input type="text" name="aktivitaetTitle" class="aktivitaetTitle">' +
                      '</div>' +
                      '<div class="projektAktivitaetenKZHaupt">' +
                          cbHaupt +
                      '</div>' +      
                  '</div>'

      cont.append(htmlBlock)
  })  


  $(document).on('click','.excelIconProjekt', function (event)     
  { 
      console.log('öffne projektexcel')

      projektartKuerzel = $(this).attr('data-projektartKuerzel')      
      projektNum = $(this).attr('data-projektnum')      
      projektBez = $(this).attr('data-projektbez')      

      folderPath = projektartKuerzel + ' ' + projektNum + ' (' + projektBez + ')\\Verwaltung\\'

      fpath = _filepath + 'ProjektData\\' + folderPath
      fName = projektartKuerzel + '_' + projektNum + '__(' + projektBez + ').xlsx'

      console.log('open excel: ' + fpath + fName)
      openExcelFile(String(fpath) + fName)
  })

  $(document).on('click','.excelIcon', function (event)     
  { 
      kvNum = $(this).attr('id')
      // get first 2 charactes for year < 22 old offerts display
      nachname = $(this).attr('data-nachname')
      jahr = parseInt(String(kvNum).substring(0,2))
      num = parseInt(String(kvNum).substring(2,6))
      kn = $(this).attr('data-kundennummer')
      filename = $(this).attr('data-filename')

      if (jahr < 22)
      {
          fpath = _filepath + 'OLDKV\\A\\'
          spl_filename = String(filename).split(' ')

          //alert('search ' + spl_filename[1])
          filename = findByNameOpen(fpath, spl_filename[1]+' ')
      }
      else
      {
          if (jahr == 22)
          {
            if (num <= 99)
            {
                fpath = _filepath + 'OLDKV\\A\\'
                spl_filename = String(filename).split(' ')
        
                filename = findByNameOpen(fpath, spl_filename[1]+' ')
            }
            else
            {
                fpath = _filepath + 'KV\\'
                // new

                console.log('fpath: ' + fpath)
                console.log('filename: ' + filename)
                filename = findByNameOpen(fpath, filename)           
            }
          }
          else
          {
              fpath = _filepath + 'KV\\'

              console.log('fpath: ' + fpath)
              console.log('filename: ' + filename)
              filename = findByNameOpen(fpath, filename)              
          }

      
      }
      
      event.stopImmediatePropagation()
      event.preventDefault()
  })

  $(document).on('click','.excelIconB', function (event)     
  { 
      kvNum = $(this).attr('id')
      nachname = $(this).attr('data-nachname')
      kn = $(this).attr('data-kundennummer')
      filename = $(this).attr('data-filename')
      //alert(filename)
      jahr = parseInt(String(kvNum).substring(0,2))
      num = parseInt(String(kvNum).substring(2,6))
      spl_filename = String(filename).split(' ')

      if (jahr < 22)
      {
          fpath = _filepath + 'OLDKV\\B\\'

          //alert('search ' + spl_filename[0])
          filename = findByNameOpen(fpath, spl_filename[0]+' ')
      }
      else
      {
        if (jahr == 22)
        {

            if (num <= 99)
            {
              fpath = _filepath + 'OLDKV\\B\\'
              filename = findByNameOpen(fpath, spl_filename[0]+' ')
            }
            else
            {
                fpath = _filepath + 'KV\\B\\'

                console.log('fpath: ' + fpath)
                console.log('filename: ' + filename)
                
                filename = findByNameOpen(fpath, String(filename).substring(2)) 
            }

        }
        else
        {
            fpath = _filepath + 'KV\\B\\'

            console.log('fpath: ' + fpath)
            console.log('filename: ' + filename)
            
            filename = findByNameOpen(fpath, String(filename).substring(2))           
        }


      }

      event.stopImmediatePropagation()
      event.preventDefault()
  })

  $(document).on('click','.folderIcon', function (event)     
  {     
    kvNum = $(this).attr('id')

    shell.openPath(_filepath + 'KVData\\KV' + kvNum)

    event.stopImmediatePropagation()
    event.preventDefault()
  })

  $(document).on('click','.folderIconContact', function (event)     
  {     
    p_googleGuid = $(this).attr('id')
    p_name = $(this).attr('data-name')   

    folderName = p_googleGuid + ' (' + String(p_name).replace('"',' ').replace('"',' ').replace('/',' ') + ')'
    console.log('Folder: ' + folderName)

    shell.openPath(_filepath + 'KontaktData\\' + folderName)

    event.stopImmediatePropagation()
    event.preventDefault()
  })
  
  $(document).on('click','.folderIconProjekt', function (event)     
  {     
    projektNum = $(this).attr('id')
    projektBezeichnung = $(this).attr('data-projektbezeichnung')
    projektArt_kuerzel = $(this).attr('data-projektart_kuerzel')

    projektFoldername = projektArt_kuerzel + ' ' + projektNum + ' (' + projektBezeichnung + ')'

    shell.openPath(_filepath + 'ProjektData\\' + projektFoldername)

    event.stopImmediatePropagation()
    event.preventDefault()
  })  

  $(document).on('click','.hideContainerLeft', function (event)     
  { 
      
      icon_show = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-arrow-bar-right" viewBox="0 0 16 16">' +
                      '<path fill-rule="evenodd" d="M6 8a.5.5 0 0 0 .5.5h5.793l-2.147 2.146a.5.5 0 0 0 .708.708l3-3a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L12.293 7.5H6.5A.5.5 0 0 0 6 8zm-2.5 7a.5.5 0 0 1-.5-.5v-13a.5.5 0 0 1 1 0v13a.5.5 0 0 1-.5.5z"/>' +
                   '</svg>'


      // if ($('.offertetableContainer .containerLeft').css('display') == 'flex')
      if ($('.offertetableContainer .containerLeft').css('left') == '30px')
      {
        // $('.offertetableContainer .containerLeft').css('display', 'none')
        $('.offertetableContainer .hideContainerLabel').html('Suche einblenden')
        $('.offertetableContainer .hideContainerIcon svg').css('transform','rotate(180deg)')
        $('.offertetableContainer .containerLeft').css('left','-2000px')

        $('.offertetableContainer .containerMiddle').css('margin-left','20px')

      }
      else
      {
        // $('.offertetableContainer .containerLeft').css('display', 'flex')
        $('.offertetableContainer .hideContainerLabel').html('Suche ausblenden')
        $('.offertetableContainer .hideContainerIcon svg').css('transform','rotate(0deg)')
        $('.offertetableContainer .containerLeft').css('left','30px')

        $('.offertetableContainer .containerMiddle').css('margin-left','370px')
      }

  })

  $(document).on('click','.galEntry', function (event)    
  {
      //alert('click')
      $('.galEntry').each(function(e)
      {
          $(this).css('background-color','rgba(255, 0, 0, 0.22)')
          $(this).css('color','grey')
      })

      $(this).css('background-color','rgba(255, 0, 0, 0.41)')
      $(this).css('color','orange')

      console.log($(this).attr('id'))
      id = $(this).attr('id')
      
      $('.offertVariantEntry[id="' + id + '"]').trigger('click')

  })
  /**************************** CONTENTPAGE OFFERT ******************************/

  /**************************** CONTENTPAGE KOLLKEKTIONEN ******************************/
  $(document).on( "click",'#add_kollektion', function(e)   
  {     
    ipcRenderer.send('open-kollektion-window','');
    ipcRenderer.send('empty-fields-kollektion-window','');      
  });  
  /**************************** CONTENTPAGE KOLLKEKTIONEN ******************************/

  /**************************** CONTENTPAGE MATERIALLISTE ******************************/
  $(document).on( "click",'#add_material', function(e)   
  {     
    ipcRenderer.send('open-material-window','');
    ipcRenderer.send('empty-fields-material-window','');      
  });  
  /**************************** CONTENTPAGE MATERIALLISTE ******************************/

  /**************************** CONTENTPAGE DOKBIBLIOTHEK ******************************/

  $(document).on("click",'.wrapperMenu_entry', function(e)   
  {    
    e.stopPropagation();
    e.preventDefault();

    // get section 
    var p = $(this).parent().parent().attr('id');
    console.log('click id: ' + $(this).attr('id'));

    $(".wrapperMenu_entry").each(function() 
    { 
      $(this).removeClass('wrapperMenu_entry_selected') 
    })
    $(this).addClass('wrapperMenu_entry_selected')    

    switch(p)
    {
      case 'material':

            var kz_alle = 0
            var kz_aktuell = 0 
            var kz_moebelstoff = 0
            

            switch($(this).attr('id'))
            {
              case 'kz_alle_true': kz_alle = 1
                break;

              case 'kz_moebelstoff_true': kz_moebelstoff = 1
                break;            

              case 'kz_aktuell_true': kz_aktuell = 1
                break;

              case 'kz_aktuell_false': kz_aktuell = 0
                break;

            }

          drawDataTable(kz_alle, kz_moebelstoff, kz_aktuell)

      break;

      case 'kunden':

            kontakt_art = 0;

            switch($(this).attr('id'))
            {
              
              case "alle": kontakt_art = 0;
                break;
              case "Lieferanten": kontakt_art = 6;
                break;
              case "Kunden": kontakt_art = 7;
                break;
              case "Kollegen": kontakt_art = 10;
                break;
              case "Shows4Kids": kontakt_art = 11;
                break;
              case "Familie": kontakt_art = 12;
                break;
              case "Privat": kontakt_art = 9;
                break;            
              case "Aerzte": kontakt_art = 13;
                break;
              case "Restaurants": kontakt_art = 14;
                break;
              case "Behoerden": kontakt_art = 15;
                break;
              case "Sonstiges": kontakt_art = 8;
                break;
                                                                          
            }        

            refreshDataTable('kontaktTable',kontakt_art)

        break;

      case 'dokumente':

            dok_art = 0;

            switch($(this).attr('id'))
            {
              case "alle": dok_art = 0;
                break;
              case "foto_video": dok_art = 2;
                break;
              case "rechnung": dok_art = 1;
                break;
              case "privat": dok_art = 3;
                break;
              case "versicherung": dok_art = 4;
                break;
            }
        
            refreshDataTableDoc('dokumentTable',dok_art)

        break;

        case 'offerte':

            off_art = 0;

            switch($(this).attr('id'))
            {
              case "alle": 
                off_art = 0;
                refreshDataTableOffert('offertTable',0,1,new Date().getFullYear().toString())
                break;
              case "uv": 
                 off_art = 1
                 refreshDataTableOffert('offertTable',0,1)
                break;
              case "re": // nur Rechnungen
                off_art = 2
                refreshDataTableOffert('offertTable',0,1,new Date().getFullYear().toString(),0,3)
                break;
              case "ur": 
                off_art = 3
                refreshDataTableOffert('offertTable',0,1,new Date().getFullYear().toString(),0,1)
                break;
              case "kv": 
                off_art = 4
                refreshDataTableOffert('offertTable',0,1,new Date().getFullYear().toString(),0,2)
                break;                                

                //ur
                //kv
            }  
            

      break;

    }


  });  

  $(document).on("click",'#add_document', function(e)   
  {     
    console.log('addDocument')
    ipcRenderer.send('open-document-window','');
    ipcRenderer.send('empty-fields-document-window','');      
  });  

  $(document).on("click",'#edit_document', function(e)   
  {     
    console.log('edit_document')

    id = $(this).parent().attr('id')
    console.log('id: ' + id)

    // var p_db = connectToDB();
    // getDokument(p_db,id).then(function(row)
    getDokument(db,id).then(function(row)
    {
      ipcRenderer.send('open-document-window','');
      ipcRenderer.send('send-data-to-document-window', [row]);  
    })

    //p_db.close()

  });  

  $(document).on("click",'#download_document', function(e)   
  {     
    console.log('download_document')

    id = $(this).parent().attr('id')
    console.log('id: ' + id)
    
    //var p_db = connectToDB();

    getDokument(db,id).then(function(row)
    {
      ipcRenderer.send('open-attachment-window',[id]);
      ipcRenderer.send('send-data-to-attachment-window',[row])
    })    
    
    
  });  

  

  // $(document).on("click",'#delete_document', function(e)   
  // {     
  //   console.log('delete_document')

  //   id = $(this).parent().attr('id')
  //   console.log('id: ' + id)
  //   // ipcRenderer.send('open-document-window','');
  //   // ipcRenderer.send('empty-fields-document-window','');      
  // });  
  

  $(document).on("click",'#add_position', function(e)   
  {     
    console.log('add_position')

    id = $(this).parent().attr('id')
    console.log('id: ' + id)
    ipcRenderer.send('open-document-position-window','');
    ipcRenderer.send('empty-fields-document-position-window',id);  
  });  
  


  $(document).on('click','#import_buchung', function (event)     
  { 
    $('.importOverlay').css('display','flex')
    $('.importHeaderLabel')[0].innerText = 'CSV Import - ' + $('.imp_header')[0].innerText

    $('.importHeaderSummaryColumn')[0].innerText = '100 Buchungen importiert'
    $('.importHeaderSummaryColumn')[1].innerText = 'Letztes Buchungsdatum: 11.03.2022'

  })

  $(document).on('click','#close-me-button-importBank', function (event)     
  { 
    $('.importOverlay').css('display','none')
    //alert('selRow: ' + $('#selectedRow').val())
    refreshDataTableBelegkreise('belegkreisTable',$('#selectedRow').val())

  })



  var buchungsArray = new Array()

  $(document).on('click','#open-file-dialog-importBank', function (event)     
  { 
    var k = 0
    buchungsArray = []

    $('.csvName')[0].innerText = ''
    $('.csvCount')[0].innerText = ''
    $('.csvTable')[0].innerText = ''

    dialog.showOpenDialog().then((data) => 
    {
      csvpath = data.filePaths[0];

      if (data === undefined || csvpath == null)
        return;

        fs.createReadStream(csvpath)
          .on('error', function(data)
          {
            console.log('onerror createReadStream')
          })

          .pipe(csv({ separator: ';' }))
          //.pipe(csv())
          .on('data', function(data)
          { 
              k = 0

              // objBuchung.kontonummer = data[0]
              // objBuchung.verwendungszweck = data[1]
              // objBuchung.buchungsdatum = data[2]
              // objBuchung.valutadatum = data[3]
              // objBuchung.betrag = data[4]
              // objBuchung.waehrung = data[5]             
            
              console.log('push Buchung')
              buchungsArray.push(data)

          })

          .on('end', () => 
          {
            console.log('on end')
            $('.csvName')[0].innerText = 'Dateiname: ' + csvpath
            $('.csvCount')[0].innerText = 'Buchungszeilen: ' + buchungsArray.length

            belegkreisUID = $('#belegkreisUID').val()

            async_DBMODULE.saveBuchungen(buchungsArray, belegkreisUID)

            console.log('saveBuchungenfinsihed')
            $('.csvTable')[0].innerText = 'Erfolgreich importiert'
          })
    })



  })
  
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

  $(document).on( "click",'#delete_document', function(e) 
  {
    e.preventDefault();
    e.stopPropagation();  
  
    var dokUID = $(this).parent().attr('id')

    console.log(dokUID);
    
    r = confirm('Dokument: '+ dokUID +' inklusive aller Positionen wirklich löschen?');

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
  


  $('#open-offertPreviewWindow-button').on('click',function(e){

    //alert('hu')

  })

  $(document).on( "click",'#open-offertPreviewWindow-button', function(e) 
  {
    var offertUID = $(this).attr('data-uid');
    //alert('offertUID: ' + offertUID)

    //ipcRenderer.send('fill-preview-offert-window', [offertUID])
    //ipcRenderer.send('open-preview-offert-window','');  

  })
  

  $(document).on( "click",'#delete-offert-button', function(e) 
  {
    e.preventDefault();
    e.stopPropagation();  
  
    var offertUID = $(this).attr('data-uid');
    //var matName = $(this).attr('data-name');

    console.log(offertUID);
    
    r = confirm(offertUID + ' wirklich löschen?');

    if (r)
      deleteOffert(offertUID);                                                    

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
  // });
  
  // $(window).blur(function() 
  // {
  //   console.log('Blur');
  // });


});

function hideAllSections()
{
    $("#wrapper #kollektion").hide()  
    $("#wrapper #material").hide()    
    $("#wrapper #kunden").hide()
    $("#wrapper #dokumente").hide()
    $("#wrapper #dashboard").hide()
    $("#wrapper #buchhaltung").hide()
    $("#wrapper #offerte").hide()
    $("#wrapper #projekte").hide()
}

function displayActiveMenuEntry()
{

  $(".navigation #welcome").css("border-left","6px solid #004881")
  $(".navigation #welcome").css("background-color","#004881")

  $(".navigation #kontakte").css("border-left","6px solid #004881")
  $(".navigation #kontakte").css("background-color","#004881")

  $(".navigation #termine").css("border-left","6px solid #004881")
  $(".navigation #termine").css("background-color","#004881")  

  $(".navigation #offerte").css("border-left","6px solid #004881")
  $(".navigation #offerte").css("background-color","#004881")  

  $(".navigation #projekte").css("border-left","6px solid #004881")
  $(".navigation #projekte").css("background-color","#004881")    

  $(".navigation #kollektionen").css("border-left","6px solid #004881")
  $(".navigation #kollektionen").css("background-color","#004881")

  $(".navigation #materialliste").css("border-left","6px solid #004881")
  $(".navigation #materialliste").css("background-color","#004881")

  $(".navigation #dokumente").css("border-left","6px solid #004881")
  $(".navigation #dokumente").css("background-color","#004881")

  $(".navigation #buchhaltung").css("border-left","6px solid #004881")
  $(".navigation #buchhaltung").css("background-color","#004881")

}

function readMaterialCSV()
{
  var mat_path;
  var results = [];
  var i

  var mat_path = 'C:\\_privat\\Privat\\Teuschl\\Datenimporte\\Material_edited_decimalPoint2.csv'

  //var db = connectToDB();

  fs.createReadStream(mat_path)
  .pipe(csv())
  .on('data', function (data) 
  {

    console.log('-----------------------------------------------------------------')
    console.log('data[0] Aktuell: ' + data[0])
    console.log('data[1] Letzter Einkauf: ' + data[1])
    console.log('data[2] Artikelname lt. Rechnung: ' + data[2])
    console.log('data[3] Lieferant: ' + data[3])
    console.log('data[4] Artikelnummer: ' + data[4])
    console.log('data[5] Einheit: ' + data[5])
    console.log('data[6] Verkaufspreis: ' + data[6])
    console.log('data[7] fortl. Nummer: ' + data[7])
    console.log('data[8] Freundschaftspreis: ' + data[8])
    console.log('data[9] Einstandspreis: ' + data[9])
    console.log('data[10] Einkaufspreis: ' + data[10])
    console.log('data[11] Einheit UID: ' + data[11])
    console.log('data[12]: ' + data[12])
    console.log('data[13]: ' + data[13])
    console.log('data[14]: ' + data[14])

     
  

    if (typeof data[0] === "undefined") 
    {
      console.log('BREAK!!')
      return
    }

    var temp_einheit = data[11]
    var fk_einheit_uid
    var i = temp_einheit.indexOf('/')
    //console.log('i: ' + i)
    var sub = temp_einheit.substring(i+2,temp_einheit.length)
    //console.log('sub: ' + sub)

    switch (sub)
    {
      case 'L.':
        fk_einheit_uid = 1
        break;

      case 'Kg':
        fk_einheit_uid = 2
        break;

      case 'cm': 
        fk_einheit_uid = 3
        break;

      case '10kg Säcke': 
        fk_einheit_uid = 4
        break;

      case 'm³': 
        fk_einheit_uid = 5
        break;

      case 'm³/cm Höhe': 
        fk_einheit_uid = 6
        break;

      case 'Stk': 
        fk_einheit_uid = 7
        break;    
        
      case 'lfm': 
        fk_einheit_uid = 8
        break; 
        
      case 'Dose':
        fk_einheit_uid = 9
        break;

      case 'm²':
        fk_einheit_uid = 10
        break;

      case 'm²/cm Höhe':
        fk_einheit_uid = 11
        break;

      case '10000 Stk':
        fk_einheit_uid = 12
        break;


    }

    console.log('EINHEIT_UID: ' + fk_einheit_uid)

    // console.log('data[0] Aktuell: ' + data[0])
    // console.log('data[1] Letzter Einkauf: ' + data[1])
    // console.log('data[2] Artikelname lt. Rechnung: ' + data[2])
    // console.log('data[3] Lieferant: ' + data[3])
    // console.log('data[4] Artikelnummer: ' + data[4])
    // console.log('data[5] Einheit: ' + data[5])
    // console.log('data[6] Verkaufspreis: ' + data[6])
    // console.log('data[7] fortl. Nummer: ' + data[7])
    // console.log('data[8] Freundschaftspreis: ' + data[8])
    // console.log('data[9] Einstandspreis: ' + data[9])
    // console.log('data[10] Einkaufspreis: ' + data[10])
    // console.log('data[11] Einheit UID: ' + data[11])

    let data_mat = [ 
      data[0],
      data[1],
      data[4],
      data[2],
      data[7],
      fk_einheit_uid,
      -1, // Lieferant
      data[5],
      data[6],
      data[8],
      data[9],
      data[10]
    ];   

  let data_mat_sql = 'INSERT INTO MATERIAL (KZ_AKTUELL, '+
                                       'LETZTER_EINKAUF, '+ 
                                       'ARTIKELNUMMER, '+ 
                                       'ARTIKELNAME, '+ 
                                       'FORTLAUFENDE_NUMMER, '+
                                       'FK_EINHEIT_UID, '+ 
                                       'FK_KONTAKT_UID, ' +                                       
                                       'MATERIAL_EINHEIT, ' +
                                       'VERKAUFSPREIS_OFFIZIEL, '+ 
                                       'VERKAUFSPREIS_FREUND, '+ 
                                       'EINSTANDSPREIS, '+ 
                                       'EINKAUFSPREIS) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)';

  db.run(data_mat_sql, data_mat, function(err) {

      if (err)
      {
          console.log('Fehler beim Hinzufügen: ' + err.message);
          return;
      }

      //console.log('--materiajwindows INSERT ipcMain.send draw')
      //ipcRenderer.send('materielWindow-drawTable','');
      console.log('Material erfolgreich hinzugefügt!');

  });

    // Einheitenmapping
    
    // 2  -- Kg
    // 3 -- cm
    // 4 -- 10kg Säcke
    // 5 --  m³
    // 6 -- m³/cm Höhe
    // 7 -- Stk
    // 8 -- lfm
    // 9 -- Dose
    // 10 -- m²
    // 11 -- m²/cm Höhe
    // 12 -- 10000 Stk





    
    // console.log('Aktuell: ' + data[material_csv_fields.KZ_AKTUELL])
    // console.log('Letzer Einkauf: ' + data[material_csv_fields.LetzerEinkauf])
    // console.log('Artikelnummer: ' + data[material_csv_fields.Artikelnummer])
    // console.log('Lieferant: ' + data[material_csv_fields.Lieferant_UID])
    // console.log('fortl. Nummer: ' + data[material_csv_fields.fortlNummer])
    // console.log('Artikelname: ' + data[material_csv_fields.Artikelname])
    // console.log('Einheit: ' + data[material_csv_fields.Einheit_UID])
    // console.log('Verkaufspreis: ' + data[material_csv_fields.Verkaufspreis])
    // console.log('Einkaufspreis: ' + data[material_csv_fields.Einkaufspreis])
    // console.log('Freundschaftspreis: ' + data[material_csv_fields.Freundschaftspreis])
    // console.log('Einstandspreis: ' + data[material_csv_fields.Einstandspreis])
   
    // "KZ_AKTUELL": "Aktuell",
    // "LetzerEinkauf": "letzter Einkauf",
    // "Artikelname": "Artikelname lt. Rechnung und BH",
    // "Lieferant_UID": "Lieferant",
    // "Artikelnummer": "Art.Nr",
    // "Einheit_UID": "Einheit ",
    // "Verkaufspreis": "Verkaufspreis",
    // "fortlNummer": "Nr. Fortl.",
    // "Freundschaftspreis": "Freundschaftspreis",
    // "Einstandspreis": "Einstandspreis",
    // "Einkaufspreis": "Einkaufspreis"


  })
  .on('end', () => 
  {
      
    


  });  

}





function importCSVData() 
{
  return new Promise(function (resolve, reject)
  {
    var path;
    var results = [];

    var valid = 0;
    var errorMessage = "";
    var rowCounter = 0;
    var valid_rowCounter = 0;
    var broken_rowCounter = 0;
      
    var broken_guid = 0;
    var broken_kundennummer = 0;
    var broken_firma = 0;

    var guid 
    var arr_guid = []
    var kundennummer

    var div_row;
    var div_icon;
    var div_content;
    var i = 2;

    dialog.showOpenDialog().then((data) => 
    {
      path = data.filePaths[0];

      if (data === undefined || path == null)
        return;

        $('#loaderAnimation_import').show()

        fs.createReadStream(path)
        .pipe(csv())
        .on('data', function(data)
        { 
          //console.log('on data')
          
          valid = 1    
          errorMessage = ""    
          div_row = '<div id="kontakt_row">'

          // 
          // KENNZAHLEN CHECK -- GUID / KUNDENNUMMER
          //
          if ((data[google_contact_csv_fields.CF1_V] == '' || data[google_contact_csv_fields.CF1_V] === undefined) && (data[google_contact_csv_fields.CF2_V] == '' || data[google_contact_csv_fields.CF2_V] === undefined))
          {            
            valid = 0
          }

          // KUNDENNUMMER CHECK
          //
          if (data[google_contact_csv_fields.CF1_T] != 'Kundennummer')
          {
            console.log('broken_kundennummer')
            errorMessage = ' Text Kundennummer falsch!  | '
            broken_kundennummer++
            valid = 0
          }
          else
          {
            // Check ob Kundennummer != 0 
            if (data[google_contact_csv_fields.CF1_V] == '' || data[google_contact_csv_fields.CF1_V] === undefined)
            {
              console.log('broken_kundennummer null')
              errorMessage = ' Kundennummer darf nicht leer sein!  | '
              broken_kundennummer++
              valid = 0
            }
          }

          //
          // GUID CHECK
          //
          if (data[google_contact_csv_fields.CF2_T] != 'GUID')
          {
            errorMessage = errorMessage + ' Text GUID falsch!  | '
            broken_guid++
            valid = 0
          }
          else
          {
            if (data[google_contact_csv_fields.CF2_V] == '' || data[google_contact_csv_fields.CF2_V] === undefined) 
            {
              errorMessage = errorMessage + ' GUID darf nicht leer sein!  | '
              broken_guid++
              valid = 0
            }

          }

          //  
          // FIRMEN CHECK
          //
          if ((data[google_contact_csv_fields.FamilyName] == '' || data[google_contact_csv_fields.FamilyName] === undefined) &&
              ((data[google_contact_csv_fields.OrganizationName] == '' || data[google_contact_csv_fields.OrganizationName] === undefined)))
          {
              errorMessage = errorMessage + ' Nachname und Unternehmen dürfen nicht leer sein!'
              broken_firma++
              valid = 0
          }
          
          if ( (data[google_contact_csv_fields.FamilyName] == 'FIRMA' 
            && (data[google_contact_csv_fields.OrganizationName] == '' || data[google_contact_csv_fields.OrganizationName] === undefined)
            && (data[google_contact_csv_fields.Name] == '' || data[google_contact_csv_fields.Name] === undefined))
            )
          {
              errorMessage = errorMessage + ' Nachname darf nicht FIRMA lauten und Unternehmen/Name darf nicht leer sein!'
              broken_firma++
              valid = 0
          }  

          if (valid == 1)
          {

              div_row = '<div id="kontakt_row" class="kontakt_row_'+ data[google_contact_csv_fields.CF2_V] +'" data-uid="'+ data[google_contact_csv_fields.CF2_V] +'">'

              div_icon = '<div class="row_valid">' +
                            '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-check-square-fill" viewBox="0 0 16 16">' +
                              '<path d="M2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2zm10.03 4.97a.75.75 0 0 1 .011 1.05l-3.992 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.75.75 0 0 1 1.08-.022z"/>' +
                            '</svg>' +
                          '</div>'

              if ((data[google_contact_csv_fields.OrganizationName] != '' && data[google_contact_csv_fields.OrganizationName] !== undefined) )
              {
                div_content = '<div class="row_content">' +
                                  ' Zeile: ' + i + ' GUID: ' + data[google_contact_csv_fields.CF2_V] + ' Firma: ' + data[google_contact_csv_fields.OrganizationName] 
                              '</div>'
              }
              else
              {
                div_content = '<div class="row_content">' +
                                  ' Zeile: ' + i + ' GUID: ' + data[google_contact_csv_fields.CF2_V] + ' Nachname: ' + data[google_contact_csv_fields.FamilyName] 
                              '</div>'
              }
              
              arr_guid.push(parseInt(data[google_contact_csv_fields.CF2_V]))

              tempTable_importData.push( [ rowCounter, 
                                          data[google_contact_csv_fields.CF2_V], // Google GUID 1
                                          data[google_contact_csv_fields.CF1_V], // Kundenummer
                                          data[google_contact_csv_fields.GroupMembership], // Kontaktart 3
                                          data[google_contact_csv_fields.Organization],
                                          data[google_contact_csv_fields.Name],
                                          data[google_contact_csv_fields.NamePrefix],
                                          data[google_contact_csv_fields.GivenName],
                                          data[google_contact_csv_fields.FamilyName],
                                          data[google_contact_csv_fields.NameSuffix],
                                          data[google_contact_csv_fields.Notes], // 10
                                          data[google_contact_csv_fields.Phone1Type], 
                                          data[google_contact_csv_fields.Phone1Value],
                                          data[google_contact_csv_fields.Phone2Type],
                                          data[google_contact_csv_fields.Phone2Value],
                                          data[google_contact_csv_fields.Phone3Type],
                                          data[google_contact_csv_fields.Phone3Value],
                                          data[google_contact_csv_fields.Phone4Type],
                                          data[google_contact_csv_fields.Phone4Value],
                                          data[google_contact_csv_fields.Email1Type],
                                          data[google_contact_csv_fields.Email1Value], // 20
                                          data[google_contact_csv_fields.Email2Type],
                                          data[google_contact_csv_fields.Email2Value],
                                          data[google_contact_csv_fields.Email3Type],
                                          data[google_contact_csv_fields.Email3Value],
                                          data[google_contact_csv_fields.Email4Type],
                                          data[google_contact_csv_fields.Email4Value],
                                          data[google_contact_csv_fields.StreetA1],
                                          data[google_contact_csv_fields.AddressTypeA1],
                                          data[google_contact_csv_fields.AddressA1],
                                          data[google_contact_csv_fields.RegionA1], // 30
                                          data[google_contact_csv_fields.CityA1],
                                          data[google_contact_csv_fields.PostalCodeA1],
                                          data[google_contact_csv_fields.CountryA1],
                                          data[google_contact_csv_fields.StreetA2],
                                          data[google_contact_csv_fields.AddressTypeA2],
                                          data[google_contact_csv_fields.AddressA2],
                                          data[google_contact_csv_fields.RegionA2],
                                          data[google_contact_csv_fields.CityA2],
                                          data[google_contact_csv_fields.PostalCodeA2],
                                          data[google_contact_csv_fields.CountryA2], // 40                                        
                                          data[google_contact_csv_fields.StreetA3],
                                          data[google_contact_csv_fields.AddressTypeA3],
                                          data[google_contact_csv_fields.AddressA3],
                                          data[google_contact_csv_fields.RegionA3],
                                          data[google_contact_csv_fields.CityA3],
                                          data[google_contact_csv_fields.PostalCodeA3],
                                          data[google_contact_csv_fields.CountryA3],
                                          data[google_contact_csv_fields.StreetA4],
                                          data[google_contact_csv_fields.AddressTypeA4],
                                          data[google_contact_csv_fields.AddressA4], // 50
                                          data[google_contact_csv_fields.RegionA4],
                                          data[google_contact_csv_fields.CityA4],
                                          data[google_contact_csv_fields.PostalCodeA4],
                                          data[google_contact_csv_fields.CountryA4],
                                          ])


          }                      
          else
          {
              div_icon = '<div class="row_corrupt">' +
                            '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-x-square-fill" viewBox="0 0 16 16">' +
                                '<path d="M2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2zm3.354 4.646L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 1 1 .708-.708z"/>' +                    
                            '</svg>' +
                            ' Zeile: ' + i + ' ' + errorMessage + 
                          '</div>'    
              
              

              div_content = '<div class="row_content">' + 
                              ' Kundennummer: ' + data[google_contact_csv_fields.CF1_V] + ' GUID: ' + data[google_contact_csv_fields.CF2_V] + '<br>[NAME: ' + data[google_contact_csv_fields.Name] + ']<br>[Nachname: ' + data[google_contact_csv_fields.FamilyName] + ']<br>[Organisation: ' + data[google_contact_csv_fields.OrganizationName] + ']' +
                            '</div>'
          }

          
          div_row = div_row + div_icon   

          div_row = div_row + div_content
          //div_row = div_row + '<br>NAME: ' + data[google_contact_csv_fields.CF1_V]          

          div_row = div_row + '<div/>'

          
          $('#import_guid').append(div_row)     

          if (valid == 1)
          {
            valid_rowCounter++              
          }
          else
          {
            broken_rowCounter++
            $('#import_guid_error').append(div_row)        
          }


          rowCounter++
          i++



        })
        .on('end', () => 
        {      
          $('#loaderAnimation_import').hide()
          $('#import_guid').show()
          $('#import_guid_error').show()
          $('#import_rowCounter').show()
          $('#import_rowCounter').html(rowCounter + ' Kontakte gefunden ('+ valid_rowCounter + ' OK -- ' + broken_rowCounter + ' fehlerhaft -- KN: ' + broken_kundennummer + '  -- GUID: ' + broken_guid + '  -- FIRMA: ' + broken_firma + ')<br>MIN GUID: ' + Math.min.apply(Math,arr_guid) + ' MAX GUID: ' + Math.max.apply(Math,arr_guid) +'')
          console.log('on end')  

          // console.log('________________________________________________') 
          // console.log(tempTable_importData)   

          resolve (tempTable_importData)
        });

    })
    
  })
}



async function importCSVToDBNewMAP()
{
  console.log('Start importCSVToDBNewMAP')

  const numElements = await tempTable_importData.map(async element => {

    const numElement = await checkImportRow(element)
    // console.log(numElement)
    // console.log('Finished Checking element: ' + element)
    return numElement
  })

  // const numFruits = await Promise.all(numElements)
  // console.log(numFruits)

  console.log('End importCSVToDBNewMAP')
  alert('Abgeschlossen')
}

function checkImportRow(element)
{
  g_guid = element[1]               
  c_org = element[4]
  c_name = element[5]         
  c_vorname = element[7]
  c_nachname = element[8]            

  console.log('Checking: ' + element[1])
  var rows = sqliteSYNC.run("SELECT uid FROM kontakt WHERE GOOGLE_GUID = ?",[element[1]])
  
  rowStatus = 0
  if (rows.length == 0)
  {
    // console.log('Contact with GOOGLE_GUID NOT FOUND')
    rowStatus = -1
  }
  else
  {
    // console.log('Contact with GOOGLE_GUID FOUND: ' + rows[0].UID)
    // console.log('Checking surename...')
    var myContact = sqliteSYNC.run("SELECT uid FROM kontakt WHERE GOOGLE_GUID = ? AND NACHNAME = ?", [element[1], element[8]])

    if (myContact.length == 0)
    {
      // console.log('Contact with GOOGLE_GUID AND SURENAME NOT FOUND')
      rowStatus = 1      
    }        
    else
    {
      // console.log('Contact with GOOGLE_GUID AND SURENAME FOUND')
      rowStatus = 2
    }
  }    

  t = $('.kontakt_row_' + element[1] + ' .row_content')         

  switch (rowStatus)
  {
    case -1:  aktionText = '<span class="actionImport_INS">INSERT</span>'
      break

    case 1: aktionText = '<span class="actionImport_DOP">DOPPELTE GUID</span>&nbsp;<input id="ow_' + element[1] + '" type="checkbox"/> Überschreiben?'
      break

    case 2: aktionText = '<span class="actionImport_UPD">UPDATE</span>'
      break

  }

  t[0].innerHTML = t[0].innerText + ' -- Aktion: ' + aktionText
                      
  return g_guid

}


async function importDBNew()
{
  console.log('Start importDBNew')

  const numElements = await tempTable_importData.map(async element => {

    const numElement = await importContactRow(element)
    //console.log(numElement)
    //console.log('Finished Checking element: ' + element)
    return numElement
  })

  console.log('End importDBNew')
  alert('Import abgeschlossen')
}

function importContactRow(element)
{
    insUID = -1
    g_guid = element[1]               
    c_org = element[4]
    c_name = element[5]         
    c_vorname = element[7]
    c_nachname = element[8]            

    console.log('---------------------- Checking: ' + element[1] + '----------------------------------------------')
    var rows = sqliteSYNC.run("SELECT uid FROM kontakt WHERE GOOGLE_GUID = ?",[element[1]])
    
    rowStatus = 0
    if (rows.length == 0)
    {
      // console.log('Contact with GOOGLE_GUID NOT FOUND')
      rowStatus = -1
      //callback(-1, google_guid)
    }
    else
    {
      // console.log('Contact with GOOGLE_GUID FOUND: ' + rows[0].UID)
      // console.log('Checking surename...')
      var myContact = sqliteSYNC.run("SELECT uid FROM kontakt WHERE GOOGLE_GUID = ? AND NACHNAME = ?", [element[1], element[8]])

      if (myContact.length == 0)
      {
        // console.log('Contact with GOOGLE_GUID AND SURENAME NOT FOUND')

        // check if checkbox exists with guid    
        if ($('#ow_' + element[1]).prop('checked') == true)
        {
          console.log('--OVERWRITE GOOGLE_GUID--')
          insUID = rows[0].UID
        }

        rowStatus = 1
        //callback(1, google_guid)
      }        
      else
      {
        insUID = rows[0].UID
        // console.log('Contact with GOOGLE_GUID AND SURENAME FOUND')
        rowStatus = 2
        //callback(2, google_guid)
      }
    }    




    //
    // FILLING CONTACT DATA
    // 

    listKontaktarten = []
    group = element[3]                    
    s_group = group.split(":::");
    $.each(s_group, function(idx, val) 
    {                            
        s_group[idx] = val.trim();    
    })      

    if ($.inArray("Lieferanten", s_group) != -1) { listKontaktarten.push(6); }   
    if ($.inArray("Kunden", s_group) != -1) { listKontaktarten.push(7); }
    if ($.inArray("Sonstiges", s_group) != -1)  { listKontaktarten.push(8); }          
    if ($.inArray("Privat", s_group) != -1) { listKontaktarten.push(9); }                    
    if ($.inArray("Kollegen", s_group) != -1) { listKontaktarten.push(10); }                               
    if ($.inArray("Shows4Kids", s_group) != -1) { listKontaktarten.push(11); }             
    if ($.inArray("Familie", s_group) != -1) { listKontaktarten.push(12); }                              
    if ($.inArray("Ärzte", s_group) != -1) { listKontaktarten.push(13); }  
    if ($.inArray("Behörden", s_group) != -1) { listKontaktarten.push(15); }              
    if ($.inArray("Restaurants", s_group) != -1) { listKontaktarten.push(14); }      

    g_kunde = null
    g_kunde = initKunde();            
    g_kunde.uid.value = insUID
    g_kunde.group_membership.value = element[3]

    g_kunde.google_guid.value = element[1]
    g_kunde.kundennummer.value = element[2]

    g_kunde.organisation.value = element[4]
    g_kunde.name.value = element[5]
    g_kunde.name_prefix.value = element[6]
    g_kunde.vorname.value = element[7]
    g_kunde.nachname.value = element[8]
    g_kunde.name_suffix.value = element[9]
    g_kunde.notizen.value = element[10]       

    g_kunde.telefon[0].telefon_art.value = "";
    g_kunde.telefon[0].telefon.value = "";
    g_kunde.telefon[1].telefon_art.value = "";
    g_kunde.telefon[1].telefon.value = "";
    g_kunde.telefon[2].telefon_art.value = "";
    g_kunde.telefon[2].telefon.value = "";
    g_kunde.telefon[3].telefon_art.value = "";
    g_kunde.telefon[3].telefon.value = "";

    g_kunde.emails[0].art.value = "";
    g_kunde.emails[0].email.value = "";
    g_kunde.emails[1].art.value = "";
    g_kunde.emails[1].email.value = "";
    g_kunde.emails[2].art.value = "";
    g_kunde.emails[2].email.value = "";
    g_kunde.emails[3].art.value = "";
    g_kunde.emails[3].email.value = "";

    g_kunde.adressen[0].art.value = "";
    g_kunde.adressen[0].adresse_formatiert.value = "";
    g_kunde.adressen[0].strasse.value = ""
    g_kunde.adressen[0].ort.value = ""
    g_kunde.adressen[0].stadt.value = ""
    g_kunde.adressen[0].plz.value = ""
    g_kunde.adressen[0].land.value = ""
    g_kunde.adressen[0].adresse_erweitert.value = ""

    g_kunde.adressen[1].art.value = "";
    g_kunde.adressen[1].adresse_formatiert.value = "";
    g_kunde.adressen[1].strasse.value = ""
    g_kunde.adressen[1].ort.value = ""
    g_kunde.adressen[1].stadt.value = ""
    g_kunde.adressen[1].plz.value = ""
    g_kunde.adressen[1].land.value = ""
    g_kunde.adressen[1].adresse_erweitert.value = ""

    g_kunde.adressen[2].art.value = "";
    g_kunde.adressen[2].adresse_formatiert.value = "";
    g_kunde.adressen[2].strasse.value = ""
    g_kunde.adressen[2].ort.value = ""
    g_kunde.adressen[2].stadt.value = ""
    g_kunde.adressen[2].plz.value = ""
    g_kunde.adressen[2].land.value = ""
    g_kunde.adressen[2].adresse_erweitert.value = ""
    
    g_kunde.adressen[3].art.value = "";
    g_kunde.adressen[3].adresse_formatiert.value = "";
    g_kunde.adressen[3].strasse.value = ""
    g_kunde.adressen[3].ort.value = ""
    g_kunde.adressen[3].stadt.value = ""
    g_kunde.adressen[3].plz.value = ""
    g_kunde.adressen[3].land.value = ""
    g_kunde.adressen[3].adresse_erweitert.value = ""                


    //
    // Telefonnummerm
    if (element[12] != "")  // Phone1Value               
    {
      g_kunde.telefon[0].telefon_art.value = element[11]
      g_kunde.telefon[0].telefon.value = element[12]
    }
    if (element[14] != "") // Phone2Value                
    {
      g_kunde.telefon[1].telefon_art.value = element[13]
      g_kunde.telefon[1].telefon.value = element[14]
    }            
    if (element[16] != "") // Phone3Value                
    {
      g_kunde.telefon[2].telefon_art.value = element[15]
      g_kunde.telefon[2].telefon.value = element[16]
    }                   
    if (element[18] != "") // Phone4Value                          
    {
      g_kunde.telefon[3].telefon_art.value = element[17]
      g_kunde.telefon[3].telefon.value = element[18]
    }         

    //
    // Emailadressen
    if (element[20] != "")                 
    {      
      g_kunde.emails[0].art.value = element[19]
      g_kunde.emails[0].email.value = element[20]
    }
    if (element[22] != "")                 
    {                 
      g_kunde.emails[1].art.value = element[21]
      g_kunde.emails[1].email.value = element[22]
    }    
    if (element[24] != "")                 
    {                
      g_kunde.emails[2].art.value = element[23]
      g_kunde.emails[2].email.value = element[24]
    }      
    if (element[26] != "")                 
    {
      g_kunde.emails[3].art.value = element[25]
      g_kunde.emails[3].email.value = element[26]
    }      

    //
    // Adressen
    //if (element[27] != "")            // Strasse muss nicht mehr befüllt sein
    {                
      g_kunde.adressen[0].strasse.value = element[27]
      g_kunde.adressen[0].art.value = element[28]
      g_kunde.adressen[0].adresse_formatiert.value = element[29]
      g_kunde.adressen[0].ort.value = element[30]
      g_kunde.adressen[0].stadt.value = element[31]
      g_kunde.adressen[0].plz.value = element[32]
      g_kunde.adressen[0].land.value = element[33]
    }                 
    if (element[34] != "")                 
    { 
      g_kunde.adressen[1].strasse.value = element[34]
      g_kunde.adressen[1].art.value = element[35]
      g_kunde.adressen[1].adresse_formatiert.value = element[36]
      g_kunde.adressen[1].ort.value = element[37]
      g_kunde.adressen[1].stadt.value = element[38]
      g_kunde.adressen[1].plz.value = element[39]
      g_kunde.adressen[1].land.value = element[40]
    }             
    if (element[41] != "")                 
    { 
      g_kunde.adressen[2].strasse.value = element[41]
      g_kunde.adressen[2].art.value = element[42]
      g_kunde.adressen[2].adresse_formatiert.value = element[43]
      g_kunde.adressen[2].ort.value = element[44]
      g_kunde.adressen[2].stadt.value = element[45]
      g_kunde.adressen[2].plz.value = element[46]
      g_kunde.adressen[2].land.value = element[47]
    }                 
    if (element[48] != "")                 
    {
      g_kunde.adressen[3].strasse.value = element[48]
      g_kunde.adressen[3].art.value = element[49]
      g_kunde.adressen[3].adresse_formatiert.value = element[50]
      g_kunde.adressen[3].ort.value = element[51]
      g_kunde.adressen[3].stadt.value = element[52]
      g_kunde.adressen[3].plz.value = element[53]
      g_kunde.adressen[3].land.value = element[54]             
    }                   
    //
    // FILLING CONTACT DATA
    // 

    str_googleGuid = String(element[1]) + ' (' + String(element[5]).replace('"',' ').replace('"',' ').replace('/',' ') + ')'

    createFileStructureKontakt(str_googleGuid)

    sqliteSYNC.connect(dbPath)
    f_createKundeNEW(sqliteSYNC, g_kunde, listKontaktarten, rowStatus)

}

function readKundenCSV()
{
  //var deferred = $.Deferred()

   return new Promise(function (resolve, reject)
   {
    var loaderAnimation = $('#loaderAnimation');
    //var importSummaryContent = $('#importSummaryContent');
    //importSummaryContent.empty();
    var path;
    var results = [];

    var group;
    
    dialog.showOpenDialog().then((data) => {

      //console.log('THEN!!!!: ' + data.filePaths[0]);

      path = data.filePaths[0];

      if (data === undefined || path == null)
        return;

      var googleGuid; 
      //var db = connectToDB();
      
      // loaderAnimation.show();
      // alert('show');

      fs.createReadStream(path)
      .pipe(csv())
      .on('data', function(data)
      {      
        //console.log('pushing GUID: ' + data[google_contact_csv_fields.GUID]);

        var listKontaktarten = []
        var g_kunde = initKunde();
        var g_emails = []
        var g_telefon = []
        var g_adressen = []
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
        //kundeExists(db, googleGuid)
        kundeExists(async_DBMODULE, googleGuid)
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

            g_kunde.telefon[0].telefon_art.value = "";
            g_kunde.telefon[0].telefon.value = "";
            g_kunde.telefon[1].telefon_art.value = "";
            g_kunde.telefon[1].telefon.value = "";
            g_kunde.telefon[2].telefon_art.value = "";
            g_kunde.telefon[2].telefon.value = "";
            g_kunde.telefon[3].telefon_art.value = "";
            g_kunde.telefon[3].telefon.value = "";

            g_kunde.emails[0].art.value = "";
            g_kunde.emails[0].email.value = "";
            g_kunde.emails[1].art.value = "";
            g_kunde.emails[1].email.value = "";
            g_kunde.emails[2].art.value = "";
            g_kunde.emails[2].email.value = "";
            g_kunde.emails[3].art.value = "";
            g_kunde.emails[3].email.value = "";

            g_kunde.adressen[0].art.value = "";
            g_kunde.adressen[0].adresse_formatiert.value = "";
            g_kunde.adressen[0].strasse.value = ""
            g_kunde.adressen[0].ort.value = ""
            g_kunde.adressen[0].stadt.value = ""
            g_kunde.adressen[0].plz.value = ""
            g_kunde.adressen[0].land.value = ""
            g_kunde.adressen[0].adresse_erweitert.value = ""

            g_kunde.adressen[1].art.value = "";
            g_kunde.adressen[1].adresse_formatiert.value = "";
            g_kunde.adressen[1].strasse.value = ""
            g_kunde.adressen[1].ort.value = ""
            g_kunde.adressen[1].stadt.value = ""
            g_kunde.adressen[1].plz.value = ""
            g_kunde.adressen[1].land.value = ""
            g_kunde.adressen[1].adresse_erweitert.value = ""

            g_kunde.adressen[2].art.value = "";
            g_kunde.adressen[2].adresse_formatiert.value = "";
            g_kunde.adressen[2].strasse.value = ""
            g_kunde.adressen[2].ort.value = ""
            g_kunde.adressen[2].stadt.value = ""
            g_kunde.adressen[2].plz.value = ""
            g_kunde.adressen[2].land.value = ""
            g_kunde.adressen[2].adresse_erweitert.value = ""
            
            g_kunde.adressen[3].art.value = "";
            g_kunde.adressen[3].adresse_formatiert.value = "";
            g_kunde.adressen[3].strasse.value = ""
            g_kunde.adressen[3].ort.value = ""
            g_kunde.adressen[3].stadt.value = ""
            g_kunde.adressen[3].plz.value = ""
            g_kunde.adressen[3].land.value = ""
            g_kunde.adressen[3].adresse_erweitert.value = ""            

            if (data[google_contact_csv_fields.Phone1Value] != "")                 
            {
              p_telefon = initKundeTelefon()
              p_telefon.fk_kontakt_uid.value = p_uid
              p_telefon.telefon_art.value = data[google_contact_csv_fields.Phone1Type];                 
              p_telefon.telefon.value = data[google_contact_csv_fields.Phone1Value];
              console.log('Telefon Art: ' + p_telefon.telefon_art.value)
              console.log('telefon: ' + p_telefon.telefon.value)

              g_kunde.telefon[0].telefon_art.value = data[google_contact_csv_fields.Phone1Type]; 
              g_kunde.telefon[0].telefon.value = data[google_contact_csv_fields.Phone1Value]; 
              g_telefon.push(p_telefon)
            }

            if (data[google_contact_csv_fields.Phone2Value] != "")                 
            {
              p_telefon2 = initKundeTelefon()
              p_telefon2.fk_kontakt_uid.value = p_uid
              p_telefon2.telefon_art.value = data[google_contact_csv_fields.Phone2Type];                 
              p_telefon2.telefon.value = data[google_contact_csv_fields.Phone2Value];
              console.log('Telefon Art: ' + p_telefon2.telefon_art.value)
              console.log('telefon: ' + p_telefon2.telefon.value)

              g_kunde.telefon[1].telefon_art.value = data[google_contact_csv_fields.Phone2Type]; 
              g_kunde.telefon[1].telefon.value = data[google_contact_csv_fields.Phone2Value]; 
              g_telefon.push(p_telefon2)
            }            

            if (data[google_contact_csv_fields.Phone3Value] != "")                 
            {
              p_telefon3 = initKundeTelefon()
              p_telefon3.fk_kontakt_uid.value = p_uid
              p_telefon3.telefon_art.value = data[google_contact_csv_fields.Phone3Type];                 
              p_telefon3.telefon.value = data[google_contact_csv_fields.Phone3Value];
              console.log('Telefon Art: ' + p_telefon3.telefon_art.value)
              console.log('telefon: ' + p_telefon3.telefon.value)

              g_kunde.telefon[2].telefon_art.value = data[google_contact_csv_fields.Phone3Type]; 
              g_kunde.telefon[2].telefon.value = data[google_contact_csv_fields.Phone3Value]; 
              g_telefon.push(p_telefon3)
            }           
            
            if (data[google_contact_csv_fields.Phone4Value] != "")                 
            {
              p_telefon4 = initKundeTelefon()
              p_telefon4.fk_kontakt_uid.value = p_uid
              p_telefon4.telefon_art.value = data[google_contact_csv_fields.Phone4Type];                 
              p_telefon2.telefon.value = data[google_contact_csv_fields.Phone4Value];
              console.log('Telefon Art: ' + p_telefon4.telefon_art.value)
              console.log('telefon: ' + p_telefon4.telefon.value)
    
              g_kunde.telefon[3].telefon_art.value = data[google_contact_csv_fields.Phone4Type]; 
              g_kunde.telefon[3].telefon.value = data[google_contact_csv_fields.Phone4Value]; 
              g_telefon.push(p_telefon4)
            }                   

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
            

            
            

            if (data[google_contact_csv_fields.StreetA1] != "")                 
            {
              p_adresse1 = initKundeAdresse()
              p_adresse1.fk_kontakt_uid.value = p_uid
              p_adresse1.adress_art.value = data[google_contact_csv_fields.AddressTypeA1];                 
              p_adresse1.adresse_formatiert.value = data[google_contact_csv_fields.AddressA1];
              p_adresse1.strasse.value = data[google_contact_csv_fields.StreetA1];
              p_adresse1.ort.value = data[google_contact_csv_fields.RegionA1];
              p_adresse1.stadt.value = data[google_contact_csv_fields.CityA1];
              p_adresse1.plz.value = data[google_contact_csv_fields.PostalCodeA1];
              p_adresse1.land.value = data[google_contact_csv_fields.CountryA1];

              console.log('Strasse1: ' + p_adresse1.strasse.value)
              
              g_kunde.adressen[0].art.value = data[google_contact_csv_fields.AddressTypeA1];
              g_kunde.adressen[0].adresse_formatiert.value = data[google_contact_csv_fields.AddressA1];
              g_kunde.adressen[0].strasse.value = data[google_contact_csv_fields.StreetA1];
              g_kunde.adressen[0].ort.value = data[google_contact_csv_fields.RegionA1];
              g_kunde.adressen[0].stadt.value = data[google_contact_csv_fields.CityA1];
              g_kunde.adressen[0].plz.value = data[google_contact_csv_fields.PostalCodeA1];
              g_kunde.adressen[0].land.value = data[google_contact_csv_fields.CountryA1];

              g_adressen.push(p_adresse1)
            }                 

            if (data[google_contact_csv_fields.StreetA2] != "")                 
            {
              p_adresse2 = initKundeAdresse()
              p_adresse2.fk_kontakt_uid.value = p_uid
              p_adresse2.adress_art.value = data[google_contact_csv_fields.AddressTypeA2];                 
              p_adresse2.adresse_formatiert.value = data[google_contact_csv_fields.AddressA2];
              p_adresse2.strasse.value = data[google_contact_csv_fields.StreetA2];
              p_adresse2.ort.value = data[google_contact_csv_fields.RegionA2];
              p_adresse2.stadt.value = data[google_contact_csv_fields.CityA2];
              p_adresse2.plz.value = data[google_contact_csv_fields.PostalCodeA2];
              p_adresse2.land.value = data[google_contact_csv_fields.CountryA2];

              console.log('Strasse2: ' + p_adresse2.strasse.value)
              
              g_kunde.adressen[1].art.value = data[google_contact_csv_fields.AddressTypeA2];
              g_kunde.adressen[1].adresse_formatiert.value = data[google_contact_csv_fields.AddressA2];
              g_kunde.adressen[1].strasse.value = data[google_contact_csv_fields.StreetA2];
              g_kunde.adressen[1].ort.value = data[google_contact_csv_fields.RegionA2];
              g_kunde.adressen[1].stadt.value = data[google_contact_csv_fields.CityA2];
              g_kunde.adressen[1].plz.value = data[google_contact_csv_fields.PostalCodeA2];
              g_kunde.adressen[1].land.value = data[google_contact_csv_fields.CountryA2];

              g_adressen.push(p_adresse2)
            }     
            
            if (data[google_contact_csv_fields.StreetA3] != "")                 
            {
              p_adresse3 = initKundeAdresse()
              p_adresse3.fk_kontakt_uid.value = p_uid
              p_adresse3.adress_art.value = data[google_contact_csv_fields.AddressTypeA3];                 
              p_adresse3.adresse_formatiert.value = data[google_contact_csv_fields.AddressA3];
              p_adresse3.strasse.value = data[google_contact_csv_fields.StreetA3];
              p_adresse3.ort.value = data[google_contact_csv_fields.RegionA3];
              p_adresse3.stadt.value = data[google_contact_csv_fields.CityA3];
              p_adresse3.plz.value = data[google_contact_csv_fields.PostalCodeA3];
              p_adresse3.land.value = data[google_contact_csv_fields.CountryA3];

              console.log('Strasse3: ' + p_adresse3.strasse.value)
              
              g_kunde.adressen[2].art.value = data[google_contact_csv_fields.AddressTypeA3];
              g_kunde.adressen[2].adresse_formatiert.value = data[google_contact_csv_fields.AddressA3];
              g_kunde.adressen[2].strasse.value = data[google_contact_csv_fields.StreetA3];
              g_kunde.adressen[2].ort.value = data[google_contact_csv_fields.RegionA3];
              g_kunde.adressen[2].stadt.value = data[google_contact_csv_fields.CityA3];
              g_kunde.adressen[2].plz.value = data[google_contact_csv_fields.PostalCodeA3];
              g_kunde.adressen[2].land.value = data[google_contact_csv_fields.CountryA3];

              g_adressen.push(p_adresse3)
            }                 

            if (data[google_contact_csv_fields.StreetA4] != "")                 
            {
              p_adresse4 = initKundeAdresse()
              p_adresse4.fk_kontakt_uid.value = p_uid
              p_adresse4.adress_art.value = data[google_contact_csv_fields.AddressTypeA4];                 
              p_adresse4.adresse_formatiert.value = data[google_contact_csv_fields.AddressA4];
              p_adresse4.strasse.value = data[google_contact_csv_fields.StreetA4];
              p_adresse4.ort.value = data[google_contact_csv_fields.RegionA4];
              p_adresse4.stadt.value = data[google_contact_csv_fields.CityA4];
              p_adresse4.plz.value = data[google_contact_csv_fields.PostalCodeA4];
              p_adresse4.land.value = data[google_contact_csv_fields.CountryA4];

              console.log('Strasse4: ' + p_adresse4.strasse.value)
              
              g_kunde.adressen[3].art.value = data[google_contact_csv_fields.AddressTypeA4];
              g_kunde.adressen[3].adresse_formatiert.value = data[google_contact_csv_fields.AddressA4];
              g_kunde.adressen[3].strasse.value = data[google_contact_csv_fields.StreetA4];
              g_kunde.adressen[3].ort.value = data[google_contact_csv_fields.RegionA4];
              g_kunde.adressen[3].stadt.value = data[google_contact_csv_fields.CityA4];
              g_kunde.adressen[3].plz.value = data[google_contact_csv_fields.PostalCodeA4];
              g_kunde.adressen[3].land.value = data[google_contact_csv_fields.CountryA4];

              g_adressen.push(p_adresse4)
            }                   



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
            
            if ($.inArray("Ärzte", s_group) != -1)
            {
              listKontaktarten.push(13);
            }  

            if ($.inArray("Behörden", s_group) != -1)
            {
              listKontaktarten.push(15);
            }              

            if ($.inArray("Restaurants", s_group) != -1)
            {
              listKontaktarten.push(14);
            }              


            // Kollegen 
            // Kunden
            // Lieferanten
            // Privat
            // Restaurants
            // Shows4Kids
            // Sonstiges
            // Behörden
            // Ärzte


            // Kontaktzuordnungen löschen
            if (new_contact != -1)
            {            
              // uid setzen für das update
              g_kunde.uid.value = p_uid;
                
              //importSummaryContent.append('<br>KUNDE AKTUALISIERT: uid: '+ g_kunde.uid.value +', vorname:' + g_kunde.vorname.value + ', nachname: ' + g_kunde.nachname.value)
              createKunde(db, g_kunde, g_emails, g_telefon, g_adressen, listKontaktarten, true).then(function(rc)
              {
                //importSummaryContent.append('KUNDE AKTUALISIERT: uid: '+ g_kunde.uid.value +', vorname:' + g_kunde.vorname.value + ', nachname: ' + g_kunde.nachname.value + '<br>')
                //console.log('KUNDE AKTUALISIERT: uid: '+ g_kunde.uid.value +', vorname:' + g_kunde.vorname.value + ', nachname: ' + g_kunde.nachname.value)              
                //updatedContacts++;
                //console.log('updatedContacts: ' + updatedContacts)
              });     
                      

            }
            else
            {
              
              //importSummaryContent.append('<br>KUNDE ERSTELLT: vorname:' + g_kunde.vorname.value + ', nachname: ' + g_kunde.nachname.value)
              createKunde(db, g_kunde, g_emails, g_telefon, g_adressen, listKontaktarten, false).then(function(rc)
              {
                //importSummaryContent.append('KUNDE ERSTELLT: vorname:' + g_kunde.vorname.value + ', nachname: ' + g_kunde.nachname.value + '<br>')
                //console.log('KUNDE ERSTELLT: vorname:' + g_kunde.vorname.value + ', nachname: ' + g_kunde.nachname.value)
                //createdContacts++;     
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

        //loaderAnimation.hide();      
        console.log('on end')  
      });

      // loaderAnimation.hide()
      // alert('hide');

    });
  
    //return deferred.promise()
    resolve(1);

  }) // promise
}


function importBankCSV()
{
   
  dialog.showOpenDialog().then((data) => {

  })
}



function showContacts()
{
  console.log('ipcsend contact window');
  ipcRenderer.send('open-contact-window','');
}



function refreshDataTable(p_datatable_id, p_kontakt_art, callback)
{
  return new Promise(function (resolve, reject)
  {
      var t = $("#"+p_datatable_id).DataTable()
      t.destroy()

      getAllKontakte(p_kontakt_art).then(function(obj_kontakte)
      {
        json_data = JSON.stringify(obj_kontakte)
      }).then(function()
      {
        fillDataTable(p_datatable_id,json_data).then(function(rc_f)
        {
          console.log('NACH fillDataTable')

          resolve(1)
        })
        
      })
  })

}


function refreshDataTableDoc(p_datatable_id, p_dokument_art)
{
  // $(".dokumentetableContainer").hide()

  var t = $("#"+p_datatable_id).DataTable()
  t.destroy();  

  var t2 = $("#positionTable").DataTable()
  t2.destroy();   

  $('.dokumentetableContainer').hide()
  //$('#loaderAnimation').show()
  $(".containerRight").css("display","none")

  getDBObject().then(function(db)
  {    
    getAllDokumente(db,p_dokument_art).then(function(obj_data)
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

                var detailsTable = $(".dokumentetableContainer .containerRight .detailsTable div.dataTable")
                detailsTable.empty()

                console.log('TABLE DATA!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!')      
                
                // for the "no entries found" row
                if (table.row(this).data() == undefined)
                {                  
                  return
                }                

                refreshDetailTableDoc('detailsTable', table.row(this).data())
                refreshDataTableDocPosition('positionTable',table.row(this).data().UID)             
                
                $('.dokumentetableContainer').show()
                $('#loaderAnimation').hide()
                

              })    
                                                         
              $("#dokumentTable tr:nth-child(1)").trigger('click')
            },
            function (err){
      
            });                
      },
      function (err){

      });
    },
    function(err)  
    {
      console.log('refreshDataTable - getAllDokumente: ' + err);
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
              $(".containerRight").css("display","block")
                                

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

function refreshDetailTableDoc(selector, data)
{
  console.log('!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!refreshDetailTableDoc')
  console.log('selector: ' + selector)
  console.log('data: ' + data)

  var headerTable = $(".dokumentetableContainer .containerRight #headerDetails")
  var headerPositionen = $("header#headerPositionen")

  headerPositionen.html(data.Anzahl_Positionen+ ' Positionen')

  var detailsTable = $(".dokumentetableContainer .containerRight .detailsTable div.dataTable")
  var fileTable = $(".dokumentetableContainer .containerRight .detailsTable .fileTable")

  var editButton = $(".dokumentetableContainer .containerRight .detailsTable .edit_button")
  var downloadButton = $(".dokumentetableContainer .containerRight .detailsTable .download_button")
  var deleteButton = $(".dokumentetableContainer .containerRight .detailsTable .delete_button")
  var addPosButton = $(".dokumentetableContainer .containerRight .detailsTable .addPos_button")

  fileTable.empty()
  detailsTable.empty()

  fileTable.append(getDatarowFileHTML('Name',data.Dateiname2))
  fileTable.append(getDatarowFileHTML('Typ',data.Dateityp))
  fileTable.append(getDatarowFileHTML('Größe',data.Dateigroesse))
  fileTable.append(getDatarowFileHTML('Pfad',data.Dateipfad, 'pfad'))                
  headerTable.html('Details ' + data.UID)
  
  detailsTable.append(getDatarowHTML('Art',data.Dokumentenart))
  //detailsTable.append(getDatarowHTML('Positionen',data.Anzahl_Positionen))
  detailsTable.append(getDatarowHTML('Belegkreis',data.Belegkreis))
  //detailsTable.append(getDatarowHTML('Konto',data.IBAN))  
  detailsTable.append(getDatarowHTML('Kostenstelle',data.Kostenstelle_Name))
  detailsTable.append(getDatarowHTML('Konto',data.Konto_Name))
  detailsTable.append(getDatarowHTML('Konto Zusatz',data.Konto_Name2))
  detailsTable.append(getDatarowHTML('Offertnummer',data.Offertnummer))
  //detailsTable.append(getDatarowHTML('Offertnummer 2',data.Offertnummer2))
  //detailsTable.append(getDatarowHTML('Name',data.Name))
  //detailsTable.append(getDatarowHTML('Ort',data.Ort))
  detailsTable.append(getDatarowHTML('Kontakt',data.Kontakt))
  detailsTable.append(getDatarowHTML('Rechnungsbetrag','€ ' + (Math.round(data.Rechnungsbetrag * 100) / 100).toFixed(2)))
  detailsTable.append(getDatarowHTML('Rechnungsdatum',data.Rechnungsdatum))
  detailsTable.append(getDatarowHTML('Rechnungsnummer',data.Rechnungsnummer))
  detailsTable.append(getDatarowHTML('Zahlungsdatum',data.Zahlungsdatum))  

  editButton.attr('id',data.UID)
  downloadButton.attr('id',data.UID)
  downloadButton.attr('data-row',data)
  deleteButton.attr('id',data.UID)
  addPosButton.attr('id',data.UID)


}

function createOffertVariantTable(itemVariant)
{
    return  '<div class="variant" id="' +itemVariant.UID+ '">' +
                '<div class="vheader">' +
                '<div class="vheadericonL" id="_vheadericon' + itemVariant.UID + '">' +
                  '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-plus-circle" viewBox="0 0 16 16">' +
                    '<path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"></path>' +
                    '<path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"></path>' +
                  '</svg>' +
                '</div>' +
                  '<div class="vheadernum" id="vheadernum' + itemVariant.UID + '">' + itemVariant.Kuerzel + '</div>' +
                  '<div class="vheaderlabel">' + itemVariant.Bezeichnung + '</div>' +
                  '<div class="vheadericon" id="vheadericon' + itemVariant.UID + '">' +
                      '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-plus-circle" viewBox="0 0 16 16">' +
                        '<path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"></path>' +
                        '<path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"></path>' +
                      '</svg>' +
                   '</div>' +
                '</div>' +
                '<div class="vbody">' +
                    '<table id="offertTableV'+itemVariant.UID+'" class="table table-responsive table-striped offertTableV">' +
                      '<thead>' +
                        '<tr>' +
                          '<th>_dynamicContent_</th>' +
                          '<th>UID</th>' +
                          '<th>KV Nummer</th>' +
                          '<th>Kontakt</th>' +
                          '<th>Austellungsdatum</th>' +
                          '<th>Betreff</th>' +
                          '<th>Anfrage Datum</th>' +
                          '<th>Anfrage Art</th>' +
                          '<th>mögl. Umsetzung</th>' +
                          '<th>gepl. Umsetzung</th>' +
                          '<th>gepl. Fertigstellung</th>' +                    
                          '<th>Arbeitspositionen</th>' +
                          '<th>Summe Arbeit (h)</th>' +
                          '<th>Summe Arbeit (€)</th>' +
                          '<th>Materialpositionen</th>' +
                          '<th>Summe Material (€)</th>' +
                          '<th>Gesamtsumme (€)</th>' +
                        '</tr>' +
                      '</thead>' +           
                    '</table>' +
                '</div>' +
             '</div>'    
}

function getinfoContainerHTML(p_label, p_value, right_align=0)
{

  htmlEntry = "<div class='infoEntry'>"
  
  // htmlEntry += "<div class='infoEntryLabel'>" + p_label + "</div>" 

  if (right_align == 0)
  {
    htmlEntry += "<div class='infoEntryLabel'>" + p_label + "</div>" 
    htmlEntry += "<div class='infoEntryValue'>" + p_value + "</div>"  
  }
  else
  {
    htmlEntry += "<div class='infoEntryLabelRight'>" + p_label + "</div>" 
    htmlEntry += "<div class='infoEntryValueRight'>" + p_value + "</div>"  
  }
  
  htmlEntry += "</div>"

  return htmlEntry
}


function refreshDataTableProjekt(p_datatable_id, p_kz_selectUID=0, p_kz_all=1, p_jahr=0, p_projektart=0, p_num=1, p_art_id=1)
{
  return new Promise(function (resolve, reject)
  {
        var t = $("#"+p_datatable_id).DataTable();
        t.destroy();

        if (p_kz_all == 1)
        {   
            $('.p_containerRight').show()
        }
        else
        {
            $('.p_containerRight').hide()         
        }

        // console.log('VOR')
        // objProjekte = getAllProjekteSYNC(db, p_kz_all, p_jahr, p_projektart, p_num, p_art_id)
        // console.log('NACH')
        // jsonObjProjekte = getJSONFromObjectSYNC(objProjekte)
        // console.log('NACH2' + jsonObjProjekte)
        // fillDataTableProjekteSYNC(p_datatable_id,jsonObjProjekte)
        // console.log('TABLE PROJEKTE FILLED')


        console.log('Getting projekte')
        getAllProjekteSYNC(db, p_kz_all, p_jahr, p_projektart, p_num, p_art_id).then(function(objProjekte) 
        {
            json_data = JSON.stringify(objProjekte)
        }).then(function()
        {
          fillDataTableProjekteSYNC(p_datatable_id,json_data).then(function(rc_f)
          {
            console.log('NACH fillDataTableProjekteSYNC')
  
            resolve(1)
          })
          
        })

  })

}


function refreshProjekteFilter()
{
  sqliteSYNC.connect(dbPath)
  var rows = sqliteSYNC.run("SELECT * FROM v_ddl_projektarten")
        
  if (rows.length == 0)
  {
      alert('Fehler!')
  }
  else
  {           

    // remove options (div)
    $('input[name="projektArt"]').parent().remove()

    alle_opt = '<div class="projekteFilteroption">' +
                  '<input type="radio" class="projekteFilterInput" id="alle" name="projektArt" value="0" checked="">' +
                  '<label class="projekteFilterLabel" for="alle">Alle</label>' +
                '</div>'

    $('fieldset#filterProjekteRadioGroup').append(alle_opt)          

    for (i = 0; i < rows.length; ++i) 
    {
      console.log('i: ' + rows[i].uid)
      
      dyn_opt = '<div class="projekteFilteroption">' +
                    '<input type="radio" class="projekteFilterInput" id="' + rows[i].bezeichnung + '" name="projektArt" value="' + rows[i].uid + '">' +
                    '<label class="projekteFilterLabel" for="' + rows[i].bezeichnung + '">' + rows[i].bezeichnung + '</label>' +
                  '</div>'
      
      $('fieldset#filterProjekteRadioGroup').append(dyn_opt) 
    }    

  }     

  console.log('CHOICE FILTER FILLED')
  sqliteSYNC.close()

}

function refreshDataTableOffert(p_datatable_id, p_kz_selectUID=0, p_kz_all=1, p_kv_jahr=0, p_kv_num=1, p_variant_id=1)
{
  // console.log('-----inside refreshDataTableOffert')
  // console.log('--p_datatable_id: ' + p_datatable_id)
  // console.log('--p_kz_selectUID: ' + p_kz_selectUID)
  // console.log('--p_kz_all: ' + p_kz_all)
  // console.log('--p_kv_jahr: ' + p_kv_jahr)
  // console.log('--p_kv_num: ' + p_kv_num)
  // console.log('--p_variant_id: ' + p_variant_id)

  // console.log('selectUID: ' + p_kz_selectUID)


  $("#"+p_datatable_id).hide();

  var t = $("#"+p_datatable_id).DataTable();
  t.destroy();

  if (p_kz_all == 1)
  {
      $('.containerLeft').css('left','30px')
      $('.containerMiddle').hide()
      $('.containerRight').hide()
      //$('div#offerte.navigation_entry').hide()
  }
  else
  {
      $('.containerMiddle').hide()
      $('.containerMiddle').css('margin-left','370px')
  }  

  // getDBObject().then(function(db)
  // {
    getAllOfferte(db, p_kz_all, p_kv_jahr, p_kv_num, p_variant_id).then(function(obj_offerte)
    {
      getJSONFromObject(obj_offerte).then(function(json_offerte)
      {                    
            fillDataTableOfferte(p_datatable_id,json_offerte, p_kz_all).then(function(rc_fillDataTableOfferte)
            {                                     
     
              $('.loadingOverlay').hide()

              $('.vbody th').css('display','none')        
              $('.vbody .dataTables_filter').css('display','none')   
              $('.vbody .dataTables_empty').css('display','none')     
              $('.vbody .dataTables_wrapper').css('width','100%')
              $('.vbody .dataTables_wrapper .dataTable').css('width','100%')
              $('.variant').show()
              
              if (p_kz_all == 1)
              {

                $("#"+p_datatable_id).unbind('click')

                //
                // Click handler 
                // 

                $("#"+p_datatable_id).on('click', 'tbody tr', function(tr_ev) 
                {

                  // dont reload DataTable when opening excel files
                  if (String(tr_ev.target) == "[object HTMLImageElement]" || String(tr_ev.target) == "[object HTMLSpanElement]"  || String(tr_ev.className) == "excelIconAText" || String(tr_ev.className) == "excelIconBText")
                  {
                    console.log('---------------- EXCEL OPENCLICK')
                    console.log('tr_ev.target: ' + String(tr_ev.target))
                    console.log('tr_ev.className: ' + String(tr_ev.className))
                    return
                  }


                  var detailsTable = $(".offertetableContainer .containerRight .detailsTable div.dataTable")
                  var detailsTableHeader = $(".offertetableContainer .containerRight .detailsTable div.offertHeader")
                  var detailsTableBody = $(".offertetableContainer .containerRight .detailsTable div.offertBody")     
              
                  $(".offertetableContainer .containerRight .detailsTable").css('display','flex')
  
                  var containerRight  = $(".offertetableContainer .containerRight")
                  var containerMiddle = $(".offertetableContainer .containerMiddle")
  
                  var infoContainer = $('.infoContainer')
                  var infoContainerLeft = $('.infoContainerLeft')
                  var infoContainerRight = $('.infoContainerRight')
  
                  table = $('#'+p_datatable_id).DataTable();
  
                  k_offertUID = table.row(this).data().UID
  
                  // prüfen ob V0, V1, V2 vorkommt damit select_offert_row auch von den anderen Tabellen entfernt wird
                  if (p_datatable_id.indexOf("V") >= 0)
                  {
                    console.log('if')

                    $('.variant').each(function()
                    {
                        $("#offertTableV"+$(this)[0].id+" tbody tr").removeClass('selected_offert_row')
  
                        // cTable = $("#offertTableV"+$(this)[0].id).DataTable()
                        // cTable.column(2).visible(true)
                    })

  
                    detailsTableHeader.html(table.row(this).data().KV_Nummer)    

                    summe_arb = 0

                    if (table.row(this).data().Summe_Arbeit_Betrag== null)
                    {
                      summe_arb = 0
                    }
                    else
                    {
                      summe_arb = table.row(this).data().Summe_Arbeit_Betrag
                    }

                    summe_mat = 0
                    if (table.row(this).data().Summe_Material_Betrag == null)
                    {
                      summe_mat = 0
                    }
                    else
                    {
                      summe_mat = table.row(this).data().Summe_Material_Betrag
                    }

                    summe = parseFloat(summe_arb) + parseFloat(summe_mat)

                    //infoContainer.empty()
                    infoContainerLeft.empty()
    
                    infoContainerLeft.append(getinfoContainerHTML('Kontakt',table.row(this).data().Kontakt_Vorname + ' ' + table.row(this).data().Kontakt_Nachname))
                    infoContainerLeft.append(getinfoContainerHTML('Kundennummer',table.row(this).data().Kontakt_Kundennummer))
                    infoContainerLeft.append(getinfoContainerHTML('Rechnungsnr',table.row(this).data().RechnungsNr))
                    infoContainerLeft.append(getinfoContainerHTML('Adresse ',table.row(this).data().Kontakt_Ort + ' ' + table.row(this).data().Kontakt_Strasse))
                    infoContainerLeft.append(getinfoContainerHTML('Email',table.row(this).data().Kontakt_Email))
                    infoContainerLeft.append(getinfoContainerHTML('Betreff',table.row(this).data().Betreff))                    

                    infoContainerLeft.append(getinfoContainerHTML('','<br>'))
                    infoContainerLeft.append(getinfoContainerHTML('Arbeitskosten','€ ' + parseFloat(summe_arb).toFixed(2),1))
                    infoContainerLeft.append(getinfoContainerHTML('Materialkosten','€ ' + parseFloat(summe_mat).toFixed(2),1))
                    infoContainerLeft.append(getinfoContainerHTML('Gesamtkosten','€ ' + parseFloat(summe).toFixed(2),1))                    

                    infoContainerRight.empty()                                        
                    
                    infoContainerRight.append(getinfoContainerHTML('Anfragedatum',table.row(this).data().Anfrage_Datum))
                    infoContainerRight.append(getinfoContainerHTML('Anfrageart',table.row(this).data().Anfrage_Art))
                    infoContainerRight.append(getinfoContainerHTML('Frühest mögliche Umsetzung',table.row(this).data().fruehest_moegliche_Umsetzung))
                    infoContainerRight.append(getinfoContainerHTML('Geplante Umsetzung',table.row(this).data().geplante_Umsetzung))
                    infoContainerRight.append(getinfoContainerHTML('Geplante Fertigstellung',table.row(this).data().geplante_Fertigstellung))
  
                    infoContainerRight.append(getinfoContainerHTML('Erstellt am',table.row(this).data().Erstellt_Am))
                    infoContainerRight.append(getinfoContainerHTML('Kopie von',table.row(this).data().Kopie_KVNummer))
  
                    if (table.row(this).data().Erstellt_Am != table.row(this).data().Geaendert_Am)
                    {
                      infoContainerRight.append(getinfoContainerHTML('Geändert am',table.row(this).data().Geaendert_Am))
                    }
                    else
                    {
                      infoContainerRight.append(getinfoContainerHTML('Geändert am',''))
                    }

                    posHeader = $('.posHeader')
                    posHeader.html('Arbeitspositionen - € ' + parseFloat(summe_arb).toFixed(2))
  
                    posHeaderMaterial = $('.posHeaderMaterial')
                    posHeaderMaterial.html('Materialpositionen - € ' + parseFloat(summe_mat).toFixed(2))
  
                   
  
                    getAllOffertPosArbeit(db, k_offertUID).then(function(rc_PosArbeit) 
                    {
                        //console.log(rc_PosArbeit)
  
                        posContainerArbeit = $('.posContainer')
  
                        $('.posRow').remove()
  
                        rc_PosArbeit.forEach(function(itemdata, itemindex)
                        {
                            pahtml = '<div class="posRow">' 

                            if (itemdata.KZ_PAUSCHALE == 1)
                            {
                                pauschIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-check" viewBox="0 0 16 16">' +
                                                  '<path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 0 1 .02-.022z"/>' +
                                              '</svg>'
                            }
                            else
                            {
                                pauschIcon = ''
                            }

                            if (itemdata.KZ_WORKSHOP == 1)
                            {
                                wsIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-check" viewBox="0 0 16 16">' +
                                                  '<path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 0 1 .02-.022z"/>' +
                                              '</svg>'
                            }
                            else
                            {
                                 wsIcon = ''
                            }
  
                            pahtml += '<div class="posRowColumn_KZPauschale">' + pauschIcon + '</div>' 
                            pahtml += '<div class="posRowColumn_KZWorkshop">' + wsIcon + '</div>' 
                            pahtml += '<div class="posRowColumn_Beschreibung">' + itemdata.BESCHREIBUNG + '</div>' 
                            pahtml += '<div class="posRowColumn_Aufwand">' + itemdata.AUFWAND + '</div>' 
                            pahtml += '<div class="posRowColumn_Stundensatz">' + itemdata.STUNDENSATZ + '</div>' 
                            pahtml += '<div class="posRowColumn_Gesamtbetrag">' + itemdata.GESAMTBETRAG + '</div>' 
                          
                            pahtml += '</div>'
                                       
                            posContainerArbeit.append(pahtml)
                        })
                    })
  
                    getAllOffertPosMaterial(db, k_offertUID).then(function(rc_PosMaterial) 
                    {
                        //console.log(rc_PosMaterial)
  
                        posContainerMaterial = $('.posContainerMaterial')
  
                        $('.posRowMaterial').remove()
  
                        rc_PosMaterial.forEach(function(itemdata, itemindex)
                        {
                            pahtmlMaterial = '<div class="posRowMaterial">'
  
                            pahtmlMaterial += '<div class="posRowMaterialColumn_Artikelname">' + itemdata.ARTIKELNAME + '</div>' 
                            pahtmlMaterial += '<div class="posRowMaterialColumn_AnzahlVerkaufseinheiten">' + itemdata.ANZAHL_VERKAUFSEINHEITEN + ' ' + itemdata.VERKAUFSEINHEIT + '</div>'
                            pahtmlMaterial += '<div class="posRowMaterialColumn_Verkaufspreis">' + itemdata.VERKAUFSPREIS + '</div>' 
                            pahtmlMaterial += '<div class="posRowMaterialColumn_SummeVerkaufspreis">' + itemdata.GESAMTBETRAG + '</div>' 
  
                            pahtmlMaterial += '</div>'
                                       
                            posContainerMaterial.append(pahtmlMaterial)
                        })
                    })
  
                  }
                  else
                  {                            
                    console.log('else')
                    $('.loadingOverlay').show()
                    $('.loadingOverlayText').html('Lade Offertdetails...')
                    
                    $("#"+p_datatable_id+" tbody tr").removeClass('selected_offert_row')

                    offertGallery = $('.offertGallery')
                    containerA = $('.containerA')
                    containerB = $('.containerB')

                    $('.galEntry').remove()
                    $('.galEntryArrow').remove()

                    
                    switchHTML = '<div class="variantSwitch"><div class="vSwitchChkbox"><input type="checkbox" id="vSwitch" name="vSwitch" checked="checked"></div><div class="vSwitchLabel">Gruppiert nach Varianten</div></div>'

                    $('.containerMiddle').prepend(switchHTML)

                    sortdirVal = $('#sortDir').val()

                    //console.log('getH1')
                    getOffertHistory(db, k_offertUID, 2, sortdirVal).then(function(rc_offertHistory) 
                    {
                      rc_offertHistory.forEach(function(historydata, historyindex)
                      {
                          // 0 - Date
                          // 1 - Time
                          str = String(historydata.ERSTELLT_AM).split(' ')
  
                          new_date = '<div class="galDate">'
                          kvdate = str[0]
                          split_kvdate = String(str[0]).split('-')
                          //new_date += split_kvdate[2] + '.' + split_kvdate[1] + '.' + split_kvdate[0]
                          //new_date += 'Erstellt am'
                          new_date += '<div class="galEntryRowHeader">' + historydata.KV_NUMMER + '</div>'  
                          new_date += '</div>'
  
                          new_time = '<div class="galTime">'
                          kvtime = str[1]
                          split_kvtime = String(str[1]).split(':')
                          new_time += split_kvdate[2] + '.' + split_kvdate[1] + '.' + split_kvdate[0] + ' ' + split_kvtime[0] + ':' + split_kvtime[1]
                          new_time += '</div>'
  
                          new_datetime = new_date + new_time
                          
                          str_changed = String(historydata.GEAENDERT_AM).split(' ')
  
                          new_date_changed = '<div class="galDate">'
                          kvdate_changed = str_changed[0]
                          split_kvdate_changed = String(str_changed[0]).split('-')
                          //new_date_changed = split_kvdate_changed[2] + '.' + split_kvdate_changed[1] + '.' + split_kvdate_changed[0]
                          new_date_changed += 'Zuletzt bearbeitet am'
                          new_date_changed += '</div>'
  
                          new_time_changed = '<div class="galTime">'
                          kvtime = str_changed[1]
                          split_kvtime_changed = String(str_changed[1]).split(':')
                          new_time_changed += split_kvdate_changed[2] + '.' + split_kvdate_changed[1] + '.' + split_kvdate_changed[0] + ' ' + split_kvtime_changed[0] + ':' + split_kvtime_changed[1]
                          new_time_changed += '</div>'
  
                          new_datetime2 = new_date_changed + new_time_changed
  
                          html = '<div class="galEntry" id='+ historydata.UID +'>' 

                            // html += '<div class="galEntryRowCenter">' + historydata.VARIANTE_TEXT + '</div>'  
                            html += '<div class="galEntryRow">' + new_datetime + '</div>'
                            //html += '<div class="galEntryRow">' + new_datetime2+ '</div>'   
                            // html += '<div class="galEntryRowHeader">' + historydata.KV_NUMMER + '</div>'  
                            html += '<div class="galEntryRowContact">Geplante Umsetzung: ' + historydata.GEPLANTE_UMSETZUNG + '</div>'  
                            html += '<div class="galEntryRowContact">Geplante Fertigstellung: ' + historydata.GEPLANTE_FERTIGSTELLUNG + '</div>'  
                            html += '<div class="galEntryRowContact">Kontakt: ' + historydata.KONTAKT_NACHNAME + '</div>'  
                                
                                          
                          html += '</div>'
  
                          html += '<div class="galEntryArrow">'
                          html += '<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" fill="currentColor" class="bi bi-caret-right-fill" viewBox="0 0 16 16">' +
                                      '<path d="m12.14 8.753-5.482 4.796c-.646.566-1.658.106-1.658-.753V3.204a1 1 0 0 1 1.659-.753l5.48 4.796a1 1 0 0 1 0 1.506z"></path>' + 
                                   '</svg>'
                          html += '</div>'
                                     
                          containerA.append(html)
                      })

                      
                      $('.galEntry#' + k_offertUID).css('background-color','rgba(255, 0, 0, 0.41)')
                      $('.galEntry#' + k_offertUID).css('color','orange')
                      //$('.offertGallery').animate({scrollLeft:$('.galEntry#' + k_offertUID).offset().left});
          
                      setTimeout(function()
                      {
                        //alert('timeout1')
                        $('.offertVariantEntry[id='+k_offertUID+']').trigger('click')
                        containerMiddle.show()
                      },2) //550
                     

                    })

                    //console.log('getH2')
                    getOffertHistory(db, k_offertUID, 3, sortdirVal).then(function(rc_offertHistory) 
                    {
                      rc_offertHistory.forEach(function(historydata, historyindex)
                      {
                          // 0 - Date
                          // 1 - Time
                          str = String(historydata.ERSTELLT_AM).split(' ')
  
                          new_date = '<div class="galDate">'
                          kvdate = str[0]
                          split_kvdate = String(str[0]).split('-')
                          //new_date += split_kvdate[2] + '.' + split_kvdate[1] + '.' + split_kvdate[0]
                          //new_date += 'Erstellt am'
                          new_date += '<div class="galEntryRowHeader">' + historydata.KV_NUMMER + '</div>'  
                          new_date += '</div>'
  
                          new_time = '<div class="galTime">'
                          kvtime = str[1]
                          split_kvtime = String(str[1]).split(':')
                          new_time += split_kvdate[2] + '.' + split_kvdate[1] + '.' + split_kvdate[0] + ' ' + split_kvtime[0] + ':' + split_kvtime[1]
                          new_time += '</div>'
  
                          new_datetime = new_date + new_time
                          
                          str_changed = String(historydata.GEAENDERT_AM).split(' ')
  
                          new_date_changed = '<div class="galDate">'
                          kvdate_changed = str_changed[0]
                          split_kvdate_changed = String(str_changed[0]).split('-')
                          //new_date_changed = split_kvdate_changed[2] + '.' + split_kvdate_changed[1] + '.' + split_kvdate_changed[0]
                          new_date_changed += 'Zuletzt bearbeitet am'
                          new_date_changed += '</div>'
  
                          new_time_changed = '<div class="galTime">'
                          kvtime = str_changed[1]
                          split_kvtime_changed = String(str_changed[1]).split(':')
                          new_time_changed += split_kvdate_changed[2] + '.' + split_kvdate_changed[1] + '.' + split_kvdate_changed[0] + ' ' + split_kvtime_changed[0] + ':' + split_kvtime_changed[1]
                          new_time_changed += '</div>'
  
                          new_datetime2 = new_date_changed + new_time_changed
  
                          html = '<div class="galEntry" id='+ historydata.UID +'>' 

                            // html += '<div class="galEntryRowCenter">' + historydata.VARIANTE_TEXT + '</div>'  
                            html += '<div class="galEntryRow">' + new_datetime + '</div>'
                            //html += '<div class="galEntryRow">' + new_datetime2+ '</div>'   
                            // html += '<div class="galEntryRowHeader">' + historydata.KV_NUMMER + '</div>'  
                            html += '<div class="galEntryRowContact">Geplante Umsetzung: ' + historydata.GEPLANTE_UMSETZUNG + '</div>'  
                            html += '<div class="galEntryRowContact">Geplante Fertigstellung: ' + historydata.GEPLANTE_FERTIGSTELLUNG + '</div>'  
                            html += '<div class="galEntryRowContact">Kontakt: ' + historydata.KONTAKT_NACHNAME + '</div>'  
                                
                                          
                          html += '</div>'
  
                          html += '<div class="galEntryArrow">'
                          html += '<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" fill="currentColor" class="bi bi-caret-right-fill" viewBox="0 0 16 16">' +
                                      '<path d="m12.14 8.753-5.482 4.796c-.646.566-1.658.106-1.658-.753V3.204a1 1 0 0 1 1.659-.753l5.48 4.796a1 1 0 0 1 0 1.506z"></path>' + 
                                   '</svg>'
                          html += '</div>'
                                     
                          containerB.append(html)
                      })

                      $('.galEntry#' + k_offertUID).css('background-color','rgba(255, 0, 0, 0.41)')
                      $('.galEntry#' + k_offertUID).css('color','orange')

                    })
  
                  }

                  $(this).addClass("selected_offert_row")         
                 
                  //console.log('API row values : ', table.row(this).data());
            
                  // rekursiver Aufruf für die Untertabellen nach Variante
                  if (p_kz_all == 1)
                  {
                      containerMiddle.hide()
                      containerRight.hide()
  
                      tableUID = table.row(this).data().UID
                      tableJahr = table.row(this).data().KV_0_Jahr
                      tableKVNummer = table.row(this).data().KV_1_Nummer           
  
                      getAllOffertVarianten(db).then(function(rc_OffertVarianten) 
                      {
                        
                        //containerMiddle.hide()
                        //containerMiddle.empty()
                        $('.variant').remove()
                        $('.variantSwitch').remove()

                        htmlvSwitch = '<div class="variantSwitch">' +
                                          '<div class="vSwitchChkbox">' +
                                              '<input type="checkbox" id="vSwitch" name="vSwitch" checked="checked" />' +
                                          '</div>' + 
                                          '<div class="vSwitchLabel">Gruppiert nach Varianten</div>' +
                                        '</div>'

                        //htmlContainerVar = '<div class="conGrouped">'
                        containerMiddle.append(htmlvSwitch)
  
                        rc_OffertVarianten.forEach(function(item,index) 
                        {
                          // item.UID
                          // item.Bezeichnung
                          // item.Kuerzel
                          // item.Rechnungskreis = 1 (eigener Nummernkreis)
                          //console.log(item, index)
  
                          containerMiddle.append(createOffertVariantTable(item))
  
                          variantUID = item.UID
                          variantKuerzel = item.Kuerzel
  
                          // console.log('tableUID: ' + tableUID)
                          // console.log('tableJahr: ' + tableJahr)
                          // console.log('tableKVNummer: ' + tableKVNummer)
                          // console.log('variantUID: ' + variantUID)
  
                          //
                          // A Variante
                          $("#_vheadericon"+variantUID).on('click', function(e) 
                          {                     
                              kz_offiziell = 1
                              $('.offertFormOverlay').css('display','none')
                              variantidname = String($(this)[0].id).substring(12,String($(this)[0].id).length)
                              console.log(variantidname)
  
                              variantKuerzel = $('#vheadernum'+variantidname).html()
                              console.log('variantKuerzel: ' + variantKuerzel)
  
                              // open Offert Window and pre fill KV
                              ipcRenderer.send('open-offert-window','')
                              ipcRenderer.send('empty-fields-offert-window-variant',[ variantidname, tableJahr, tableKVNummer, variantKuerzel, kz_offiziell ]) 
                              e.stopImmediatePropagation();
  
                          })
  
                          //
                          // B Variante
                          $("#vheadericon"+variantUID).on('click', function(e) 
                          {              
                              kz_offiziell = 0       
                              $('.offertFormOverlay').css('display','none')
                              variantidname = String($(this)[0].id).substring(11,String($(this)[0].id).length)
                              console.log(variantidname)
  
                              variantKuerzel = $('#vheadernum'+variantidname).html()
                              console.log('variantKuerzel: ' + variantKuerzel)
  
                              // open Offert Window and pre fill KV
                              ipcRenderer.send('open-offert-window','')
                              ipcRenderer.send('empty-fields-offert-window-variant',[ variantidname, tableJahr, tableKVNummer, variantKuerzel, kz_offiziell ]) 
                              e.stopImmediatePropagation();
  
                          })
  
                          // if (index == 0)
                          // {
                          //   console.log('index0: ' + tableUID)                    
                          // }

                          $('.loadingOverlay').hide()

                          refreshDataTableOffert('offertTableV'+variantUID,0,0,tableJahr,tableKVNummer,variantUID)
                          
                        })


                        //console.log('after last offertVTable')
  
                      })
  
                      //console.log('child click')

                     
                  }
                  else
                  {
                    containerRight.show()
  
                    offertUID = table.row(this).data().UID

  
                  }
                    
                  //tr_ev.stopImmediatePropagation()                  
                  tr_ev.preventDefault()

                })  // tbody tr click


              }
              else // p_kz_all = 0
              {
                $("#"+p_datatable_id).unbind('click')
                $("#"+p_datatable_id).on('click', 'tbody tr .offertVariantEntry', function(tr_ev) 
                {
                  var detailsTable = $(".offertetableContainer .containerRight .detailsTable div.dataTable")
                  var detailsTableHeader = $(".offertetableContainer .containerRight .detailsTable div.offertHeader")
                  var detailsTableBody = $(".offertetableContainer .containerRight .detailsTable div.offertBody")     
              
                  $(".offertetableContainer .containerRight .detailsTable").css('display','flex')
  
                  var containerRight  = $(".offertetableContainer .containerRight")
                  var containerMiddle = $(".offertetableContainer .containerMiddle")
  
                  //var infoContainer = $('.infoContainer')

                  var infoContainerLeft = $('.infoContainerLeft')
                  var infoContainerRight = $('.infoContainerRight')
  
                  table = $('#'+p_datatable_id).DataTable();
  
                  //k_offertUID = table.row($(this).parent()).data().UID
                  k_offertUID = $(this)[0].id

                  //alert(k_offertUID)
  
                  // prüfen ob V0, V1, V2 vorkommt damit select_offert_row auch von den anderen Tabellen entfernt wird
                  if (p_datatable_id.indexOf("V") >= 0)
                  {
                    //alert('jo')

                    $('.variant').each(function()
                    {
                        $("#offertTableV"+$(this)[0].id+" tbody tr .offertVariantEntry").removeClass('selected_offert_row')
  
                        // cTable = $("#offertTableV"+$(this)[0].id).DataTable()
                        // cTable.column(2).visible(true)
                    })
  
                    offertGallery = $('.offertGallery')
                    containerA = $('.containerA')
                    containerB = $('.containerB')


                    // $('.galEntry').remove()
                    // $('.galEntryArrow').remove()

                    old_valueV = 1
                    old_value = 1

                    try
                    {
                      if ( $('#vspalte').val() !== undefined)
                      {
                        old_valueV = $('#vspalte').val()
                      }
                      else
                      {
                        old_valueV = 1
                      }

                      if ( $('#spalte').val() !== undefined)
                      {
                        old_value = $('#spalte').val()
                      }
                      else
                      {
                        old_value = 1
                      }                      
                     

                      //alert('old_vlaueV: ' + old_valueV)
                      //alert('old_vlaue: ' + old_value)
                    }
                    catch(err)
                    {
                      selectHTMLV = '<div class="vSwitchDropdown"><select name="vspalte" id="vspalte"><option value="1">A und B</option><option value="2">nur A</option><option value="3">nur B</option></select></div>'
                      selectHTML = '<div class="vSwitchDropdown"><select name="spalte" id="spalte"><option value="1">Erstellung</option><option value="2">letzter Bearbeitung</option></select></div>'
  
                    }

                    oldswitchVar = $('#vspalte').val()
                    oldswitchCol = $('#spalte').val()
                    oldsortdir = $('#sortDir').val()

                    strDESC = ''
                    if ($('.vSwitchLabelIconASC').hasClass('DESC'))
                    {
                        // alert('DESC')
                        strDESC = 'DESC'
                    }
                    else
                    {
                        // alert('DESC3')
                        strDESC = ''
                    }

                    if (oldsortdir === undefined)
                    {
                      oldsortdir = 1
                    }

                    $('.variantSwitchV').remove()
                    $('.variantSwitchC').remove()

                    selectHTMLV = '<div class="vSwitchDropdown"><select name="vspalte" id="vspalte">'
                    
                    if (oldswitchVar == 1)
                    {
                        $('.offertTableV tr td:nth-child(odd)').css('visibility','visible')
                        $('.offertTableV tr td:nth-child(even)').css('visibility','visible')
                        $('.offertTableV tr td:nth-child(odd)').css('max-width','unset')
                        $('.offertTableV tr td:nth-child(even)').css('max-width','unset')
                        $('.vbody').css('margin-left','0px')

                        selectHTMLV +='<option value="1" selected>A und B</option><option value="2">nur A</option><option value="3">nur B</option>'
                    }
                    else
                    {
                        if (oldswitchVar == 2)
                        {
                            $('.offertTableV tr td:nth-child(odd)').css('visibility','visible')
                            $('.offertTableV tr td:nth-child(odd)').css('max-width','unset')
                            $('.vbody').css('margin-left','65px')
                            $('.offertTableV tr td:nth-child(even)').css('visibility','hidden')
                            $('.offertTableV tr td:nth-child(even)').css('max-width','40px')

                            selectHTMLV += '<option value="1">A und B</option><option value="2" selected>nur A</option><option value="3">nur B</option>'
                        }
                        else
                        {
                            $('.offertTableV tr td:nth-child(odd)').css('visibility','hidden')
                            $('.offertTableV tr td:nth-child(odd)').css('max-width','40px')
                            $('.vbody').css('margin-left','0px')
                            $('.offertTableV tr td:nth-child(even)').css('visibility','visible')          
                            $('.offertTableV tr td:nth-child(even)').css('max-width','unset')

                            selectHTMLV += '<option value="1">A und B</option><option value="2">nur A</option><option value="3" selected>nur B</option>'
                        }
                    }

                    selectHTMLV += '</select></div>'


                    selectHTML = '<div class="vSwitchDropdown"><select name="spalte" id="spalte"><option value="1">Erstellung</option><option value="2">letzter Bearbeitung</option></select></div>'          

                    iconHTML = '<div class="vSwitchLabelIconASC ' + strDESC + '">' +
                                  '<input type="hidden" id="sortDir" name="sortDir" value="' + oldsortdir + '">' +
                                  '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-arrow-down-up" viewBox="0 0 16 16">' +
                                    '<path fill-rule="evenodd" d="M11.5 15a.5.5 0 0 0 .5-.5V2.707l3.146 3.147a.5.5 0 0 0 .708-.708l-4-4a.5.5 0 0 0-.708 0l-4 4a.5.5 0 1 0 .708.708L11 2.707V14.5a.5.5 0 0 0 .5.5zm-7-14a.5.5 0 0 1 .5.5v11.793l3.146-3.147a.5.5 0 0 1 .708.708l-4 4a.5.5 0 0 1-.708 0l-4-4a.5.5 0 0 1 .708-.708L4 13.293V1.5a.5.5 0 0 1 .5-.5z"/>' +
                                  '</svg>' +
                                '</div>'

                    switchHTML = '<div class="variantSwitchV"><div class="vSwitchLabel">Varianten</div><div class="vSwitchDropdown">' + selectHTMLV + '</div></div>' +
                                 '<div class="variantSwitchC"><div class="vSwitchChkbox"><input type="checkbox" id="vSwitchC" name="vSwitchC" checked="checked"></div><div class="vSwitchLabel">Sortieren</div>' + selectHTML + iconHTML + '</div>'

                    $('.containerMiddle').prepend(switchHTML)

                    $('#vspalte').val(old_valueV)
                    $('#spalte').val(old_value)
  
                    sortdirVal = $('#sortDir').val()

                    console.log('getH3')
                    
                    
                    // getOffertHistory(db, k_offertUID, 2, sortdirVal).then(function(rc_offertHistory) 
                    // {
                    //   rc_offertHistory.forEach(function(historydata, historyindex)
                    //   {
                    //       // 0 - Date
                    //       // 1 - Time
                    //       str = String(historydata.ERSTELLT_AM).split(' ')
  
                    //       new_date = '<div class="galDate">'
                    //       kvdate = str[0]
                    //       split_kvdate = String(str[0]).split('-')
                    //       //new_date += split_kvdate[2] + '.' + split_kvdate[1] + '.' + split_kvdate[0]
                    //       //new_date += 'Erstellt am'
                    //       new_date += '<div class="galEntryRowHeader">' + historydata.KV_NUMMER + '</div>'  
                    //       new_date += '</div>'
  
                    //       new_time = '<div class="galTime">'
                    //       kvtime = str[1]
                    //       split_kvtime = String(str[1]).split(':')
                    //       new_time += split_kvdate[2] + '.' + split_kvdate[1] + '.' + split_kvdate[0] + ' ' + split_kvtime[0] + ':' + split_kvtime[1]
                    //       new_time += '</div>'
  
                    //       new_datetime = new_date + new_time
                          
                    //       str_changed = String(historydata.GEAENDERT_AM).split(' ')
  
                    //       new_date_changed = '<div class="galDate">'
                    //       kvdate_changed = str_changed[0]
                    //       split_kvdate_changed = String(str_changed[0]).split('-')
                    //       //new_date_changed = split_kvdate_changed[2] + '.' + split_kvdate_changed[1] + '.' + split_kvdate_changed[0]
                    //       new_date_changed += 'Zuletzt bearbeitet am'
                    //       new_date_changed += '</div>'
  
                    //       new_time_changed = '<div class="galTime">'
                    //       kvtime = str_changed[1]
                    //       split_kvtime_changed = String(str_changed[1]).split(':')
                    //       new_time_changed += split_kvdate_changed[2] + '.' + split_kvdate_changed[1] + '.' + split_kvdate_changed[0] + ' ' + split_kvtime_changed[0] + ':' + split_kvtime_changed[1]
                    //       new_time_changed += '</div>'
  
                    //       new_datetime2 = new_date_changed + new_time_changed
  
                    //       html = '<div class="galEntry" id='+ historydata.UID +'>' 

                    //         // html += '<div class="galEntryRowCenter">' + historydata.VARIANTE_TEXT + '</div>'  
                    //         html += '<div class="galEntryRow">' + new_datetime + '</div>'
                    //         //html += '<div class="galEntryRow">' + new_datetime2+ '</div>'   
                    //         // html += '<div class="galEntryRowHeader">' + historydata.KV_NUMMER + '</div>'  
                    //         html += '<div class="galEntryRowContact">Geplante Umsetzung: ' + historydata.GEPLANTE_UMSETZUNG + '</div>'  
                    //         html += '<div class="galEntryRowContact">Geplante Fertigstellung: ' + historydata.GEPLANTE_FERTIGSTELLUNG + '</div>'  
                    //         html += '<div class="galEntryRowContact">Kontakt: ' + historydata.KONTAKT_NACHNAME + '</div>'  
                                
                                          
                    //       html += '</div>'
  
                    //       html += '<div class="galEntryArrow">'
                    //       html += '<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" fill="currentColor" class="bi bi-caret-right-fill" viewBox="0 0 16 16">' +
                    //                   '<path d="m12.14 8.753-5.482 4.796c-.646.566-1.658.106-1.658-.753V3.204a1 1 0 0 1 1.659-.753l5.48 4.796a1 1 0 0 1 0 1.506z"></path>' + 
                    //                '</svg>'
                    //       html += '</div>'
                                     
                    //       containerA.append(html)
                    //   })

                    //   $('.galEntry#' + k_offertUID).css('background-color','rgba(255, 0, 0, 0.41)')
                    //   $('.galEntry#' + k_offertUID).css('color','orange')
                    //   //$('.offertGallery').animate({scrollLeft:$('.galEntry#' + k_offertUID).offset().left});
                      
                    //   $('.galEntry').on('click',function(event)
                    //   {
                    //       $('.galEntry').each(function(e)
                    //       {
                    //           $(this).css('background-color','rgba(255, 0, 0, 0.22)')
                    //           $(this).css('color','grey')
                    //       })
  
                    //       $(this).css('background-color','rgba(255, 0, 0, 0.41)')
                    //       $(this).css('color','orange')
  
                    //       console.log($(this).attr('id'))
                    //       id = $(this).attr('id')
  
                    //       $('.navEntry_preview_offert_' + id).closest('tr').trigger('click')                      
                    //   })
    
                    // })

                    // //console.log('getH4')
                    // getOffertHistory(db, k_offertUID, 3, sortdirVal).then(function(rc_offertHistory) 
                    // {
                    //   rc_offertHistory.forEach(function(historydata, historyindex)
                    //   {
                    //       // 0 - Date
                    //       // 1 - Time
                    //       str = String(historydata.ERSTELLT_AM).split(' ')
  
                    //       new_date = '<div class="galDate">'
                    //       kvdate = str[0]
                    //       split_kvdate = String(str[0]).split('-')
                    //       //new_date += split_kvdate[2] + '.' + split_kvdate[1] + '.' + split_kvdate[0]
                    //       //new_date += 'Erstellt am'
                    //       new_date += '<div class="galEntryRowHeader">' + historydata.KV_NUMMER + '</div>'  
                    //       new_date += '</div>'
  
                    //       new_time = '<div class="galTime">'
                    //       kvtime = str[1]
                    //       split_kvtime = String(str[1]).split(':')
                    //       new_time += split_kvdate[2] + '.' + split_kvdate[1] + '.' + split_kvdate[0] + ' ' + split_kvtime[0] + ':' + split_kvtime[1]
                    //       new_time += '</div>'
  
                    //       new_datetime = new_date + new_time
                          
                    //       str_changed = String(historydata.GEAENDERT_AM).split(' ')
  
                    //       new_date_changed = '<div class="galDate">'
                    //       kvdate_changed = str_changed[0]
                    //       split_kvdate_changed = String(str_changed[0]).split('-')
                    //       //new_date_changed = split_kvdate_changed[2] + '.' + split_kvdate_changed[1] + '.' + split_kvdate_changed[0]
                    //       new_date_changed += 'Zuletzt bearbeitet am'
                    //       new_date_changed += '</div>'
  
                    //       new_time_changed = '<div class="galTime">'
                    //       kvtime = str_changed[1]
                    //       split_kvtime_changed = String(str_changed[1]).split(':')
                    //       new_time_changed += split_kvdate_changed[2] + '.' + split_kvdate_changed[1] + '.' + split_kvdate_changed[0] + ' ' + split_kvtime_changed[0] + ':' + split_kvtime_changed[1]
                    //       new_time_changed += '</div>'
  
                    //       new_datetime2 = new_date_changed + new_time_changed
  
                    //       html = '<div class="galEntry" id='+ historydata.UID +'>' 

                    //         // html += '<div class="galEntryRowCenter">' + historydata.VARIANTE_TEXT + '</div>'  
                    //         html += '<div class="galEntryRow">' + new_datetime + '</div>'
                    //         //html += '<div class="galEntryRow">' + new_datetime2+ '</div>'   
                    //         // html += '<div class="galEntryRowHeader">' + historydata.KV_NUMMER + '</div>'  
                    //         html += '<div class="galEntryRowContact">Geplante Umsetzung: ' + historydata.GEPLANTE_UMSETZUNG + '</div>'  
                    //         html += '<div class="galEntryRowContact">Geplante Fertigstellung: ' + historydata.GEPLANTE_FERTIGSTELLUNG + '</div>'  
                    //         html += '<div class="galEntryRowContact">Kontakt: ' + historydata.KONTAKT_NACHNAME + '</div>'  
                                
                                          
                    //       html += '</div>'
  
                    //       html += '<div class="galEntryArrow">'
                    //       html += '<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" fill="currentColor" class="bi bi-caret-right-fill" viewBox="0 0 16 16">' +
                    //                   '<path d="m12.14 8.753-5.482 4.796c-.646.566-1.658.106-1.658-.753V3.204a1 1 0 0 1 1.659-.753l5.48 4.796a1 1 0 0 1 0 1.506z"></path>' + 
                    //                '</svg>'
                    //       html += '</div>'
                                     
                    //       containerB.append(html)
                    //   })

                    //   $('.galEntry#' + k_offertUID).css('background-color','rgba(255, 0, 0, 0.41)')
                    //   $('.galEntry#' + k_offertUID).css('color','orange')

                    //   $('.galEntry').on('click',function(event)
                    //   {
                    //       $('.galEntry').each(function(e)
                    //       {
                    //           $(this).css('background-color','rgba(255, 0, 0, 0.22)')
                    //           $(this).css('color','grey')
                    //       })
  
                    //       $(this).css('background-color','rgba(255, 0, 0, 0.41)')
                    //       $(this).css('color','orange')
  
                    //       console.log($(this).attr('id'))
                    //       id = $(this).attr('id')
  
                    //       $('.navEntry_preview_offert_' + id).closest('tr').trigger('click')                      
                    //   })

                    // })
  
                    getOffertDetails(db, k_offertUID).then(function(rc_offertDetails) 
                    {
                        rc_offertDetails.forEach(function(itemdata, itemindex)
                        {
                            firstfile = ''
                            o_str = itemdata.KV_Nummer
                            kvnummer = String(o_str).replace(/\s/g,'').replace(/\//g,'_')

                            //alert(o_str)

                            $('.pdfFilesRow').remove()
                            
                            kvFolder = 'KV' + String(o_str).slice(0,6)
                            kvPath = _filepath + 'KVData\\' + kvFolder 
                            kvPath = kvPath.trim()
        
                            j=0
                            try
                            {
                              $('#pdfPreview').remove()
                              $('.update_pdf_button').remove()

                              pdfButton = '<div class="update_pdf_button" id="'+ k_offertUID +'" data-kvNum="'+ kvnummer +'">' +
                                                '<button id="update_pdf" type="button" class="btn btn-warning btn-sm">' +
                                                '<div class="pdfFilesIcon">' +
                                                  '<img src="./src/images/file-pdf.png" width="30px">' +
                                                '</div>' +
                                                  '<span class="button_label_pdf">'+ kvnummer +'.pdf aktualisieren</span>' +
                                                '</button>' +                           
                                            '</div>'

                              $('.pdfContainer').append(pdfButton)

                              fs.readdir(kvPath, { withFileTypes: true }, (error, files) => 
                              {
                                  const directoriesInDIrectory = files
                                      .filter((item) => item.isDirectory())
                                      .map((item) => item.name);
                              
                                  console.log(directoriesInDIrectory);

                                  directoriesInDIrectory.forEach(dir =>
                                    {

                                      pdfHTML = '<div class="pdfFilesRow" id="' + String(dir) + '" data-kvNum="'+ kvnummer +'">' +
                                                    '<div class="pdfFilesLabel">' + String(dir) + '</div>' +
                                                    '<div class="pdfFilesIcon">' +
                                                      '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="currentColor" class="bi bi-folder-symlink-fill" viewBox="0 0 16 16">' +
                                                        '<path d="M13.81 3H9.828a2 2 0 0 1-1.414-.586l-.828-.828A2 2 0 0 0 6.172 1H2.5a2 2 0 0 0-2 2l.04.87a1.99 1.99 0 0 0-.342 1.311l.637 7A2 2 0 0 0 2.826 14h10.348a2 2 0 0 0 1.991-1.819l.637-7A2 2 0 0 0 13.81 3zM2.19 3c-.24 0-.47.042-.683.12L1.5 2.98a1 1 0 0 1 1-.98h3.672a1 1 0 0 1 .707.293L7.586 3H2.19zm9.608 5.271-3.182 1.97c-.27.166-.616-.036-.616-.372V9.1s-2.571-.3-4 2.4c.571-4.8 3.143-4.8 4-4.8v-.769c0-.336.346-.538.616-.371l3.182 1.969c.27.166.27.576 0 .742z"/>' +
                                                      '</svg>' +
                                                    '</div>' +         
                                                    '<div class="pdfFilesExpand">' +
                                                      '<svg xmlns="http://www.w3.org/2000/svg" width="27" height="27" fill="currentColor" class="bi bi-chevron-double-down svgClass" viewBox="0 0 16 16">' +
                                                        '<path fill-rule="evenodd" d="M1.646 6.646a.5.5 0 0 1 .708 0L8 12.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z"/>' +
                                                        '<path fill-rule="evenodd" d="M1.646 2.646a.5.5 0 0 1 .708 0L8 8.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z"/>' +
                                                      '</svg>' +
                                                    '</div>' +                                                                                                     
                                                '</div>'

                                      $('.divoffertBodyR').append(pdfHTML)

                                      f_path = _filepath + "KVData\\KV" + String(kvnummer).slice(0,6).trim() + "\\" + String(dir)
                                      

                                      fs.readdir(f_path, (err, files) => 
                                      {
                                          if (files !== undefined)
                                          {
                                              counter = 0                                            
                                              
                                              files.forEach(file => 
                                              {
                                                  fileHtml = '<div class="pdfFilesLabelEntry">' + String(file) + '</div>' 

                                                  $('.pdfFilesRow#'+dir).append(fileHtml)  

                                                  counter++
                                              })

                                              counter_text = ' (' + String(counter) + ')'
                                              $('.pdfFilesRow#'+dir+' .pdfFilesLabel').append(counter_text)                                                
                                          }
                                      })


                              
                                    })
                              })

                              // fs.readdir(kvPath, (err, files) => 
                              // {
                              //     if (files !== undefined)
                              //     {
                              //         files.forEach(file => 
                              //         {
                              //           //console.log(file);
                              //           pdfHTML = '<div class="pdfFilesRow">' +
                              //                         '<div class="pdfFilesIcon">' +
                              //                           '<img src="./src/images/file-pdf.png">' +
                              //                         '</div>' +
                              //                         '<div class="pdfFilesLabel">' + String(file).replace('.pdf','').replace('KV','') +
                              //                         '</div>' +
                              //                     '</div>'
              
                              //           $('.divoffertBodyR').append(pdfHTML)
      
                              //           //alert($('.offertHeader').html())
                              //           clicked_file = 'KV' + String($('.offertHeader').html()).replace(/\s/g,'').replace(/\//g,'_') + '.pdf'
                                        
                              //           if (j==0) 
                              //           {
                              //             firstfile = String(file)
                                          
                                          
      
                              //             iframeHTML = '<iframe id="pdfPreview" ' +
                              //                             'src="' + kvPath+'\\'+clicked_file+'">' +
                              //                           '</iframe>'
              
                              //             //$('.divoffertBodyL').prepend(iframeHTML)
                              //             $('.pdfContainer').append(iframeHTML)
      
                              //           }
      
                              //           j++
                              //         });
                              //     }
                              //     else
                              //     {
                              //       console.log('Keine PDF Dateien vorhanden!')
                              //     }

                              // });

                            }
                            catch(pdf_exception)
                            {
                              console.log('no pdf files')
                            }



                            detailsTableHeader.html(o_str)  
                            
                            summe_arb = 0
                            if (itemdata.Summe_Arbeit_Betrag == null)
                            {
                              summe_arb = 0
                            }
                            else
                            {
                              summe_arb = itemdata.Summe_Arbeit_Betrag
                            }
        

                            summe_mat = 0
                            if (itemdata.Summe_Material_Betrag == null)
                            {
                              summe_mat = 0
                            }
                            else
                            {
                              summe_mat = itemdata.Summe_Material_Betrag
                            }
        
                            summe = parseFloat(summe_arb) + parseFloat(summe_mat)

                            //infoContainer.empty()
                            infoContainerLeft.empty()
                                      
                            infoContainerLeft.append(getinfoContainerHTML('Kontakt',itemdata.Kontakt_Vorname + ' ' + itemdata.Kontakt_Nachname))
                            infoContainerLeft.append(getinfoContainerHTML('Kundennummer',itemdata.Kontakt_Kundennummer))
                            infoContainerLeft.append(getinfoContainerHTML('Rechnungsnr',itemdata.RechnungsNr))
                            infoContainerLeft.append(getinfoContainerHTML('Adresse ',itemdata.Kontakt_Ort + ' ' + itemdata.Kontakt_Strasse))
                            infoContainerLeft.append(getinfoContainerHTML('Email',itemdata.Kontakt_Email))
                            infoContainerLeft.append(getinfoContainerHTML('Betreff',itemdata.Betreff))


                            infoContainerLeft.append(getinfoContainerHTML('','<br>'))
                            infoContainerLeft.append(getinfoContainerHTML('Arbeitskosten','€ ' + parseFloat(summe_arb).toFixed(2),1))
                            infoContainerLeft.append(getinfoContainerHTML('Materialkosten','€ ' + parseFloat(summe_mat).toFixed(2),1))
                            infoContainerLeft.append(getinfoContainerHTML('Gesamtkosten','€ ' + parseFloat(summe).toFixed(2),1))



                            infoContainerRight.empty()

                            infoContainerRight.append(getinfoContainerHTML('Anfragedatum',itemdata.Anfrage_Datum))
                            infoContainerRight.append(getinfoContainerHTML('Anfrageart',itemdata.Anfrage_Art))
                            infoContainerRight.append(getinfoContainerHTML('Frühest mögliche Umsetzung',itemdata.fruehest_moegliche_Umsetzung))
                            infoContainerRight.append(getinfoContainerHTML('Geplante Umsetzung',itemdata.geplante_Umsetzung))
                            infoContainerRight.append(getinfoContainerHTML('Geplante Fertigstellung',itemdata.geplante_Fertigstellung))                                    

                            infoContainerRight.append(getinfoContainerHTML('Erstellt am',itemdata.Erstellt_Am))
                            infoContainerRight.append(getinfoContainerHTML('Kopie von',itemdata.Kopie_KVNummer))
          
                            if (itemdata.Erstellt_Am != itemdata.Geaendert_Am)
                            {
                              infoContainerRight.append(getinfoContainerHTML('Geändert am',itemdata.Geaendert_Am))
                            }
                            else
                            {
                              infoContainerRight.append(getinfoContainerHTML('Geändert am',''))
                            }
          

          
                            posHeader = $('.posHeader')
                            posHeader.html('Arbeitspositionen - € ' + parseFloat(summe_arb).toFixed(2))
          
                            posHeaderMaterial = $('.posHeaderMaterial')
                            posHeaderMaterial.html('Materialpositionen - € ' + parseFloat(summe_mat).toFixed(2))
                        })
                    })

                    getAllOffertPosArbeit(db, k_offertUID).then(function(rc_PosArbeit) 
                    {
                        console.log(rc_PosArbeit)
  
                        posContainerArbeit = $('.posContainer')
  
                        $('.posRow').remove()
  
                        rc_PosArbeit.forEach(function(itemdata, itemindex)
                        {
                            pahtml = '<div class="posRow">' 
  
                            if (itemdata.KZ_PAUSCHALE == 1)
                            {
                                pauschIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-check" viewBox="0 0 16 16">' +
                                                  '<path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 0 1 .02-.022z"/>' +
                                              '</svg>'
                            }
                            else
                            {
                                pauschIcon = ''
                            }

                            if (itemdata.KZ_WORKSHOP == 1)
                            {
                                wsIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-check" viewBox="0 0 16 16">' +
                                                  '<path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 0 1 .02-.022z"/>' +
                                              '</svg>'
                            }
                            else
                            {
                                 wsIcon = ''
                            }
  

                            pahtml += '<div class="posRowColumn_KZPauschale">' + pauschIcon + '</div>' 
                            pahtml += '<div class="posRowColumn_KZWorkshop">' + wsIcon + '</div>' 
                            pahtml += '<div class="posRowColumn_Beschreibung">' + itemdata.BESCHREIBUNG + '</div>' 
                            pahtml += '<div class="posRowColumn_Aufwand">' + itemdata.AUFWAND + '</div>' 
                            pahtml += '<div class="posRowColumn_Stundensatz">' + itemdata.STUNDENSATZ + '</div>' 
                            pahtml += '<div class="posRowColumn_Gesamtbetrag">' + itemdata.GESAMTBETRAG + '</div>' 
                          
                            pahtml += '</div>'
                                       
                            posContainerArbeit.append(pahtml)
                        })
                    })
  
                    getAllOffertPosMaterial(db, k_offertUID).then(function(rc_PosMaterial) 
                    {
                        console.log(rc_PosMaterial)
  
                        posContainerMaterial = $('.posContainerMaterial')
  
                        $('.posRowMaterial').remove()
  
                        rc_PosMaterial.forEach(function(itemdata, itemindex)
                        {
                            pahtmlMaterial = '<div class="posRowMaterial">'
  
                            pahtmlMaterial += '<div class="posRowMaterialColumn_Artikelname">' + itemdata.ARTIKELNAME + '</div>' 
                            pahtmlMaterial += '<div class="posRowMaterialColumn_AnzahlVerkaufseinheiten">' + itemdata.ANZAHL_VERKAUFSEINHEITEN + ' ' + itemdata.VERKAUFSEINHEIT + '</div>'
                            pahtmlMaterial += '<div class="posRowMaterialColumn_Verkaufspreis">' + itemdata.VERKAUFSPREIS + '</div>' 
                            pahtmlMaterial += '<div class="posRowMaterialColumn_SummeVerkaufspreis">' + itemdata.GESAMTBETRAG + '</div>' 
  
                            pahtmlMaterial += '</div>'
                                       
                            posContainerMaterial.append(pahtmlMaterial)
                        })
                    })
  

                    
                  }
                  else
                  {
                    $("#"+p_datatable_id+" tbody tr .offertVariantEntry").removeClass('selected_offert_row')
                  }
                  
                  //alert('add V')
                  $(this).addClass("selected_offert_row")                
  
                 
                  //console.log('API row values : ', table.row($(this).parent()).data());
            
                  // rekursiver Aufruf für die Untertabellen nach Variante
                  if (p_kz_all == 1)
                  {
                      containerRight.hide()
  
                      tableUID = table.row($(this).parent()).data().UID
                      tableJahr = table.row($(this).parent()).data().KV_0_Jahr
                      tableKVNummer = table.row($(this).parent()).data().KV_1_Nummer           
  
                      getAllOffertVarianten(db).then(function(rc_OffertVarianten) 
                      {
                        
                        //containerMiddle.hide()
                        //containerMiddle.empty()
                        $('.variant').remove()
                        $('.variantSwitch').remove()

                        htmlvSwitch = '<div class="variantSwitch">' +
                                          '<div class="vSwitchChkbox">' +
                                              '<input type="checkbox" id="vSwitch" name="vSwitch" checked="checked"/>' +
                                          '</div>' + 
                                          '<div class="vSwitchLabel">Chronologisch nach</div>' +
                                          '<div class="vSwitchDropdown"><select name="spalte" id="spalte"><option value="1">Test</option><option value="2">letzter Bearbeitung</option></select></div>' + 
                                        '</div>'

                        containerMiddle.append(htmlvSwitch)
  
                        rc_OffertVarianten.forEach(function(item,index) 
                        {
                          // item.UID
                          // item.Bezeichnung
                          // item.Kuerzel
                          // item.Rechnungskreis = 1 (eigener Nummernkreis)
                          console.log(item, index)
  
                          containerMiddle.append(createOffertVariantTable(item))
  
                          variantUID = item.UID
                          variantKuerzel = item.Kuerzel
  
                          console.log('tableUID: ' + tableUID)
                          console.log('tableJahr: ' + tableJahr)
                          console.log('tableKVNummer: ' + tableKVNummer)
                          console.log('variantUID: ' + variantUID)
  
                          //
                          // A Variante
                          $("#_vheadericon"+variantUID).on('click', function(e) 
                          {                     
                              kz_offiziell = 1
                              $('.offertFormOverlay').css('display','none')
                              variantidname = String($(this)[0].id).substring(12,String($(this)[0].id).length)
                              console.log(variantidname)
  
                              variantKuerzel = $('#vheadernum'+variantidname).html()
                              console.log('variantKuerzel: ' + variantKuerzel)
  
                              // open Offert Window and pre fill KV
                              ipcRenderer.send('open-offert-window','')
                              ipcRenderer.send('empty-fields-offert-window-variant',[ variantidname, tableJahr, tableKVNummer, variantKuerzel, kz_offiziell ]) 
                              e.stopImmediatePropagation();
  
                          })
  
                          //
                          // B Variante
                          $("#vheadericon"+variantUID).on('click', function(e) 
                          {              
                              kz_offiziell = 0       
                              $('.offertFormOverlay').css('display','none')
                              variantidname = String($(this)[0].id).substring(11,String($(this)[0].id).length)
                              console.log(variantidname)
  
                              variantKuerzel = $('#vheadernum'+variantidname).html()
                              console.log('variantKuerzel: ' + variantKuerzel)
  
                              // open Offert Window and pre fill KV
                              ipcRenderer.send('open-offert-window','')
                              ipcRenderer.send('empty-fields-offert-window-variant',[ variantidname, tableJahr, tableKVNummer, variantKuerzel, kz_offiziell]) 
                              e.stopImmediatePropagation();
  
                          })
  
                          refreshDataTableOffert('offertTableV'+variantUID,0,0,tableJahr,tableKVNummer,variantUID)
  
                        })
  
                      })
  
                      console.log('child click')
                      
                  }
                  else
                  {
                    containerRight.show()
  
                    offertUID = table.row($(this).parent()).data().UID

  
                  }

                  //tr_ev.stopImmediatePropagation()                  
                  tr_ev.preventDefault()

                })
              }


              // hier noch checken ob auftellung 1 oder höher
              // für markierung in der 2. ebene

              selected = false

              if (p_kz_selectUID != 0)
              {
                  $('#offertTable tbody tr #hiddenOffertUID').each(function(i,v)
                  {
                      if (v.value == p_kz_selectUID)
                      {
                        selected = true

                        $(this).parent().trigger('click')

                        async_DBMODULE.getFirstTeilOffertFromKV(p_kz_selectUID).then(function(result_UID)
                        {
                            if (p_kz_selectUID == result_UID)
                            {
                                setTimeout(function() {
                                  console.log('set')
                                  $('.navEntry_edit_offert_' + p_kz_selectUID).parent().parent().parent().trigger('click')
                              },2)
                            }
                        })
                      }
                        
                  })

                  if (!selected)
                  {

                      console.log('getfirstTeil: ' + p_kz_selectUID)

                      async_DBMODULE.getFirstTeilOffertFromKV(p_kz_selectUID).then(function(result_UID)
                      {
                        console.log('result_UID: ' + result_UID)

                        $('#offertTable tbody tr #hiddenOffertUID').each(function(i,v)
                        {
                            if (v.value == result_UID)
                            {
                              selected = true
      
                              $(this).parent().trigger('click')
                            }
                         })

                         setTimeout(function() {
                            console.log('set')
                            $('.navEntry_edit_offert_' + p_kz_selectUID).parent().parent().parent().trigger('click')
                         },2)
                        

                      })


                  }              
              }
                
              $("#"+p_datatable_id).show() 
              //$('div#offerte.navigation_entry').show()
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
  // }
  // ,
  // function(err)  
  // {
  //   console.err('refreshDataTable - getDBObject: ' + err);
  // })  
}


function getDatarowHTML(p_label, p_value)
{
  if (p_value == null)
  {
    p_value = ""
  }

  return '<div class="dataRow">' +
            '<div class="label">' +
              p_label +
            '</div>' +
            '<div class="value">' +
              p_value +
            '</div>' +       
          '</div>' 


}

function getDatarowFileHTML(p_label, p_value, p_class_suffix='')
{
  if (p_class_suffix != '')
  {
    p_class_suffix = '_' + p_class_suffix 
  }

  return '<div class="dataRow_file">' +
            '<div class="label_file'+p_class_suffix+'">' +
              p_label +
            '</div>' +
            '<div class="value_file'+p_class_suffix+'">' +
              p_value +
            '</div>' +       
          '</div>' 
}

function getDatarowDocHTML(p_label, p_value, p_specialClass='')
{
  if (p_specialClass != '')
  {
    p_specialClass = '_' + p_specialClass 
  }

  return  '<div class="dokEntry_Row'+p_specialClass+'">' +                                
            '<div class="dokEntry_Row_Label'+p_specialClass+'">' +
                p_label +
            '</div>' +     
            '<div class="dokEntry_Row_Value'+p_specialClass+'">' +
                p_value + 
            '</div>' +  
          '</div>' 
}

function refreshDataTableBelegkreise(p_datatable_id, p_select)
{
  var t = $("#"+p_datatable_id).DataTable();
  t.destroy();    

  // $(".header_positionen").html('Positionen zum Dokument: ' + p_dokument_uid)

  //getDBObject().then(function(db)
  {
    getAllBelegkreise(db).then(function(obj_data)
    {
      getJSONFromObject(obj_data).then(function(json_data)
      {                    
            fillDataTableBelegkreis(p_datatable_id,json_data).then(function(rc_fillDataTable)
            {                                                                      
              $(".containerRight").css("display","inline-block")

              $('#belegkreisTable').unbind('click')
              $('#belegkreisTable').on('click', 'tbody tr', function() 
              {
                $("#belegkreisTable tbody tr").removeClass('selected_belegkreis_row');  
                $(this).addClass("selected_belegkreis_row")                
                
                var table = $('#belegkreisTable').DataTable();
                console.log('API row values : ', table.row(this).data());

                var detailsTable = $(".buchhaltungtableContainer .containerRight .detailsTable div.dataTable")
                detailsTable.empty()
                
                if (table.row(this).data() == undefined)
                {                  
                  return
                }  

                //saldo = parseFloat(saldo) + parseFloat(String(row.BETRAG).replace('.','').replace(',','.'))
                ein = parseFloat(String(table.row(this).data().Summe_Einnahmen)) 
                aus = parseFloat(String(table.row(this).data().Summe_Ausgaben))

                saldo = ein + aus
              
                $('.imp_header_title')[0].innerText = table.row(this).data().Name + ' - ' + table.row(this).data().Beschreibung + ' Saldo: ' + parseFloat(saldo).toFixed(2)
                $('.imp_header_summary')[0].innerText = table.row(this).data().Anzahl_Buchungen + ' Buchungen ( + ' + table.row(this).data().Summe_Einnahmen + '  / ' + table.row(this).data().Summe_Ausgaben + ' )'
                $('#belegkreisUID').val(table.row(this).data().UID)
                $('#selectedRow').val(table.row(this).index())
          
                refreshDataTableBuchungenBelegkreis('buchungTable', table.row(this).data().UID)
                //$('.buchhaltungtableContainer').show()

              })  

              $("#belegkreisTable tr:nth-child("+p_select+")").trigger('click')
            },
            function (err){
      
            });                
      },
      function (err){

      });
    },
    function(err)  
    {
      console.err('refreshDataTableBelegkreise - getAllBelegkreise: ' + err);
    })    
  }
  // ,
  // function(err)  
  // {
  //   console.err('refreshDataTableBelegkreise - getDBObject: ' + err);
  // })

}

function refreshDataTableBuchungenBelegkreis(p_datatable_id, p_belegkreis_uid)
{
  var t = $("#"+p_datatable_id).DataTable();
  t.destroy();   

  getDBObject().then(function(db)
  {
      getAllBuchungenBelegkreis(db, p_belegkreis_uid).then(function(obj_data)
      {
         getJSONFromObject(obj_data).then(function(json_data)
         { 
            fillDataTableBuchungenBelegkreis(p_datatable_id,json_data).then(function(rc_fillDataTable)
            {   


            },
            function(err)  
            {
              console.err('refreshDataTableBuchungenBelegkreis - fillDataTableBuchungenBelegkreis: ' + err);
            })
         },
         function(err)  
         {
           console.err('refreshDataTableBuchungenBelegkreis - getJSONFromObject: ' + err);
         })  
      },
      function(err)  
      {
        console.err('refreshDataTableBuchungenBelegkreis - getAllBuchungenBelegkreis: ' + err);
      })
  },
  function(err)  
  {
    console.err('refreshDataTableBuchungenBelegkreis - getDBObject: ' + err);
  })

}








// derzeit noch für Materialen verwendet
function drawDataTableKollektionen(p_kz_alle)
{
  console.log('____DRAW KOLLEKTIONENTABLE');
  $('#materialTable').hide();

  var t = $("#kollektionTable").DataTable();
  $("#kollektionTable").off()
  $("#kollektionTable").empty()
  t.destroy();
  

  getAllKollektionen(db, p_kz_alle).then(function(rc2)
  {

        getJSONFromObject(rc2).then(function(rc3)
        {                    
              //fillMaterialTable(rc3).then(function(rc4)
              fillKollektionTable(rc3).then(function(rc4)
              {                                          

                $(".toggleButton [type='checkbox']").each(function() {

                  $(this).prop('checked', true).change();

                })                      
                
                $('.loadingOverlay').hide()
                $('#kollektionTable').show()
              },
              function (err){
        
              });                
        },
        function (err){

        });
  },
  function (err){

  });

        


}




// derzeit noch für Materialen verwendet
function drawDataTable(p_kz_alle, p_kz_moebelstoff, p_kz_aktuell)
{
  console.log('____DRAW MATERIALTABLE');
  $('#materialTable').hide();

  var t = $("#materialTable").DataTable();
  // $("#materialTable").off()
  // $("#materialTable").empty()
  t.destroy();
  
  // $('.loadingOverlay').show()


  console.log('getdbobject..' + db);
  //alert('p_kz_aktuell2: ' + p_kz_aktuell)

  getAllMaterials(db, p_kz_alle, p_kz_moebelstoff, p_kz_aktuell).then(function(rc2)
  {
        //console.log('rc2: ' + rc2);

        getJSONFromObject(rc2).then(function(rc3)
        {                    
              fillMaterialTable(rc3).then(function(rc4)
              {                                          

                $(".toggleButton [type='checkbox']").each(function() {

                  $(this).prop('checked', true).change();

                })                      
                
                $('.loadingOverlay').hide()
                $('#materialTable').show()
              },
              function (err){
        
              });                
        },
        function (err){

        });
  },
  function (err){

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
        drawDataTable(1,0,0);
      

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
        let data_sql_belegkreis_pos = 'SELECT * FROM BELEGKREIS_POSITION WHERE UID = (SELECT FK_BELEGKREIS_POSITION_UID FROM dokument d WHERE d.uid = ?)';
  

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
    
              //alert('belegkreisposition löschen')
              v_db.run(data_sql_belegkreis_pos, dokUID, function(err) {
    
                if (err)
                {
                    console.log('Fehler beim Belegkreis Position Löschen: ' + err.message);
                    return;
                }


                resolve(1);
              })

              
            });                 
          })          


        })

      prom_delFromDB.then(function(rc) {

        console.log('prom FINISHED')
        refreshDataTableDoc('dokumentTable',0)
      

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

function deleteOffert(offert_uid)
{
  console.log('deleteOffert...');

  async_DBMODULE.deleteOffert(offert_uid)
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
            { "data" : "_actions_","visible": false },
            { "data" : "UID","visible": false },
            { "data" : "Dateipfad","visible": false },
            { "data" : "Dateityp","visible": false },
            { "data" : "Dateiname" },            
            { "data" : "Dateigroesse","visible": false },
            { "data" : "Dokumentenart", "visible": false },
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
            { "data" : "Kostenstelle_Name","visible": false},
            { "data" : "Konto_Name","visible": false},
            { "data" : "Konto_Name2","visible": false},
            { "data" : "Offertnummer","visible": false},
            { "data" : "Offertnummer2","visible": false},            
            { "data" : "Sonstiges","visible": false },
            //{ "data" : "Art" },
            { "data" : "Rechnungsnummer", "visible": false },
            { "data" : "Anzahl_Positionen", "visible": false},
            //{ "data" : "blob_doc" , "visible": false } ,                        

        ], 

        "lengthMenu": [[10, 25, 50, -1], [10, 25, 50, "All"]],
        // "order": [[ 4, "asc" ]],
        "bPaginate": false,
        "info": false,
        "searching": true,
        "language": { "search": "" },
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
            { "data" : "Pruefer_Name", "visible": false  },
            { "data" : "Geprueft_Datum", "visible": false  },      
            { "data" : "Bezeichnung", "visible": false  },
            { "data" : "Standort", "visible": false },
            { "data" : "FK_Dokument","visible": false },
            { "data" : "Komission",  "visible": false },                       
            { 
              "data" : "Betrag", 
              "render": $.fn.dataTable.render.number( ',', '.', 2, '', ' €' )                        
            },                   
            { "data" : "Kostenstelle", "visible": false },     
                    
            { "data" : "Lebensdauer", "visible": false },                
            { "data" : "FK_Material","visible": false },     
            { "data" : "Material_Name"},                  
            { "data" : "Material_Menge"},           
            { "data" : "Sonstiges","visible": false },     

          ], 

        "lengthMenu": [[10, 25, 50, -1], [10, 25, 50, "All"]],
        "order": [[ 1, "asc" ]],
        "bPaginate": false,
        "info": false,
        "searching": true,
        "language": { "search": "" },

        "columnDefs": [ 
          // {
          // "targets": 0,
          // "orderable": false
          // } 
          { "className": "dt-right", "targets": [2, 12, 17] },
          { "orderable": false, "targets": [0] }
        ],
          
          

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
            // $( api.column( 0 ).footer() ).html('Summe');
            $( api.column( 12 ).footer() ).html((Math.round(sumTotal * 100) / 100).toFixed(2) + ' €');
      },



      });

      resolve(1);
    })
}

function fillDataTableBelegkreis(datatable_id, json_data)
{  
    console.log('fillDataTableBelegkreis: ' + datatable_id);
    //console.log('json_data: ' + json_data);

    return new Promise(function (resolve, reject)
    {
        var t = $('#'+datatable_id).DataTable({});    
        console.log('T: ' + t);
        t.destroy();    
      
        t = $('#'+datatable_id).DataTable( {

          data: JSON.parse(json_data),

          "columns" : [
            { "data" : "_dynamicContent_","visible": true },
            { "data" : "UID","visible": false },
            { "data" : "Name","visible": false },
            { "data" : "Beschreibung","visible": false },   
            { "data" : "Anzahl_Buchungen","visible": false },    
            { "data" : "Summe_Buchungen","visible": false },
            { "data" : "Summe_Einnahmen","visible": false },
            { "data" : "Summe_Ausgaben","visible": false }               

        ], 

        "lengthMenu": [[10, 25, 50, -1], [10, 25, 50, "All"]],
        "order": [[ 2, "asc" ]],
        "bPaginate": false,
        "info": false,
        "searching": true,
        "language": { "search": "" },
        "stripeClasses": []

      });

      resolve(1);
    })
};

function fillDataTableBuchungenBelegkreis(datatable_id, json_data)
{
  console.log('fillDataTableBuchungenBelegkreis: ' + datatable_id);
  //console.log('json_data: ' + json_data);

  return new Promise(function (resolve, reject)
  {
      var t = $('#'+datatable_id).DataTable({});    
      console.log('T: ' + t);
      t.destroy();    
    
      t = $('#'+datatable_id).DataTable( {

        data: JSON.parse(json_data),

        "columns" : [
          { "data" : "_dynamicContent_","visible": true },
          { "data" : "UID","visible": false },
          { "data" : "FK_BELEGKREIS_UID","visible": false },
          { "data" : "BUCHUNGSDATUM","visible": false },    
          { "data" : "BETRAG","visible": false },  
          { "data" : "VERWENDUNGSZWECK","visible": false },  
          { "data" : "BELEGKREIS_JAHR","visible": false },    
          { "data" : "BELEGKREIS_FORTLNR","visible": false },                 

      ], 

      "lengthMenu": [[25, 50, 100, -1], [25, 50, 100, "Alle"]],
      "order": [[ 2, "asc" ]],
      "bPaginate": true,
      //"sDom": '<"top"pi>rt<"bottom"fl><"clear">',
      "sDom": '<"top"flp>rt<"bottom"i><"clear">',
      "info": false,
      "searching": true,
      "language": { "search": "", "lengthMenu": "_MENU_" },
      "stripeClasses": []

    });

    resolve(1);
  })
}

function fillDataTableSYNC(datatable_id, json_data)
{  
    console.log('fillDataTableSYNC');
    //console.log('json_data: ' + json_data);

      var t = $('#'+datatable_id).DataTable({});    
      t.destroy();    
    
      t = $('#'+datatable_id).DataTable( {

        data: JSON.parse(json_data),
                        
        "columns" : [
          { "data" : "_actions_" },
          { "data" : "uid", className: "kTableHeader_UID" },            
          // { "data" : "Projektnummer", className: "pTableHeader_Nummer", "visible":  true },        
          { "data" : "googleGuid", className: "kTableHeader_Google" },
          { "data" : "kundennummer", className: "kTableHeader_Kundennummer"  },
          { "data" : "organisation" },
          { "data" : "name", "visible":  false },
          { "data" : "namePrefix", "visible":  false },
          { "data" : "vorname" },
          { "data" : "nachname" },
          { "data" : "nameSuffix", "visible":  false },
          { "data" : "notizen", "visible":  false },
          { "data" : "sucheSchluesselwort", className: "kTableHeader_Schluesselwoerter"  },
          { "data" : "groupMembership" }

      ],    

      "bDestroy": true,
      "lengthMenu": [[10, 25, 50, -1], [10, 25, 50, "All"]],
      "order": [[ 2, "desc" ]],        
      "stripeClasses": [],
      "bPaginate": true,
      "info": true,
      "searching": true,
      "language": { "search": "" },
      //"sDom": '<"top"pi>rt<"bottom"fl><"clear">' // Pagination on top
    })

}

function fillDataTable(datatable_id, json_data,callback)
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
            { "data" : "uid", className: "kTableHeader_UID" },            
            // { "data" : "Projektnummer", className: "pTableHeader_Nummer", "visible":  true },        
            { "data" : "googleGuid", className: "kTableHeader_Google" },
            { "data" : "kundennummer", className: "kTableHeader_Kundennummer"  },
            { "data" : "organisation" },
            { "data" : "name", "visible":  false },
            { "data" : "namePrefix", "visible":  false },
            { "data" : "vorname" },
            { "data" : "nachname" },
            { "data" : "nameSuffix", "visible":  false },
            { "data" : "notizen", "visible":  false },
            { "data" : "sucheSchluesselwort", className: "kTableHeader_Schluesselwoerter"  },
            { "data" : "groupMembership" }

        ],    

        "lengthMenu": [[10, 25, 50, -1], [10, 25, 50, "All"]],
        "order": [[ 2, "desc" ]],        
        "stripeClasses": [],
        "bPaginate": true,
        "info": true,
        "searching": true,
        "language": { "search": "" },
        //"sDom": '<"top"pi>rt<"bottom"fl><"clear">' // Pagination on top
      });

      resolve(1);
    })
};

function fillDataTableOfferte(datatable_id, json_data, p_kz_all=1)
{  
    //console.log('fillDataTableOfferte p_kz_all: ' + p_kz_all)

    return new Promise(function (resolve, reject)
    {
        if (p_kz_all == 1)
          showColumnB = false
        else
          showColumnB = true

        var t = $('#'+datatable_id).DataTable({});    
        t.destroy();    
      
        t = $('#'+datatable_id).DataTable( {

          data: JSON.parse(json_data),
                          
          "columns" : [
            { "data" : "UID", "visible":  false },
            { "data" : "_dynamicContent_","visible": true },
            { "data" : "KV_Nummer", "visible":  false },
            { "data" : "KV_Nummer_B", "visible":  showColumnB },
            { "data" : "RechnungsNr", "visible":  false },
            { "data" : "Excel_Filename", "visible":  false },
            { "data" : "Suche_Schluesselwort", "visible":  true },
            { "data" : "Kontakt", "visible":  false },  
            { "data" : "Kontakt_Firma", "visible":  false },  
            { "data" : "Kontakt_Nachname", "visible":  false },  
            { "data" : "Kontakt_Vorname", "visible":  false },  
            { "data" : "AustellungsDatum", "visible":  false },
            { "data" : "Betreff", "visible":  false },
            { "data" : "Anfrage_Datum", "visible":  false  },
            { "data" : "Anfrage_Art", "visible":  false },
            { "data" : "fruehest_moegliche_Umsetzung", "visible":  false },
            { "data" : "geplante_Umsetzung", "visible":  false },
            { "data" : "geplante_Fertigstellung", "visible":  false },
            // { "data" : "Summe_Materialaufwand" },
            // { "data" : "Summe_Arbeitsaufwand" },
            { "data" : "Anzahl_Arbeit_Pos", "visible":  false },
            { "data" : "Summe_Arbeit_Stunden", "visible":  false },
            { "data" : "Summe_Arbeit_Betrag", "visible":  false  },
            { "data" : "Anzahl_Material_Pos", "visible":  false },
            { "data" : "Summe_Material_Betrag", "visible":  false },
            { "data" : "Summe", "visible":  false  },

            { "data" : "Erstellt_Am", "visible":  false  },
            { "data" : "Geaendert_Am", "visible":  false  }



        ],    

        "bDestroy": true,
        "lengthMenu": [[10, 25, 50, -1], [10, 25, 50,  "All"]],
        "order": [[ 2, "desc" ]],        
        "bPaginate": true,
        "pagingType": "full",
        "deferRender": true,
        "deferLoading": true,
        "info": true,
        "searching": true,
        "language": { "search": "", "lengthMenu": "_MENU_ / Seite ", "info": "Seite _PAGE_ von _PAGES_ / _MAX_"},
        "stripeClasses": [],
        "dom": '<flp<t>i>'
        //"dom": '<"top"i>rt<"bottom"flp><"clear">',
      });

      resolve(1);
    })
};

function fillDataTableProjekteSYNC(datatable_id, json_data)
{
  return new Promise(function (resolve, reject)
  {

  console.log('fillDataTableProjekteSYNC')

        var t = $('#'+datatable_id).DataTable({});    
        t.destroy();    
      
        t = $('#'+datatable_id).DataTable( {

          data: JSON.parse(json_data),
                          
          "columns" : [
            { "data" : "UID", "visible":  false },
            { "data" : "Jahr", className: "pTableHeader_Jahr", "visible":  true },          
            { "data" : "ProjektartKuerzel", className: "pTableHeader_ProjektArt", "visible":  true },                        
            { "data" : "Projektnummer", className: "pTableHeader_Nummer", "visible":  true },          
            { "data" : "_dynamicContent_","visible": true },
            { "data" : "Projektart", "visible":  false },
            { "data" : "Nummer", "visible":  false },
            { "data" : "Projektbezeichnung", "visible":  false },
            { "data" : "Excel_Dateiname", "visible":  false },
            { "data" : "Suche_Schluesselwort", "visible":  false }
        ],    

        "bDestroy": true,
        "lengthMenu": [[10, 25, 50, -1], [10, 25, 50,  "All"]],
        "order": [[ 3, "desc" ]],        
        "bPaginate": true,
        "pagingType": "full",
        "deferRender": true,
        "deferLoading": true,
        "info": true,
        "searching": true,
        "language": { "search": "", "lengthMenu": "_MENU_ / Seite ", "info": "Seite _PAGE_ von _PAGES_ / _MAX_"},
        "stripeClasses": [],

        //"dom": '<"top"i>rt<"bottom"flp><"clear">'
        //"dom": '<flip<t>>',
        //"dom": '<"top"flip>rt<"bottom"><"clear">'
        //"dom": '<"top"flip>t'
        "dom": 'f<"twrapperhead"li><"twrapper"p><t>'
      })

      resolve(1)
  })


}

function fillDataTableProjekte(datatable_id, json_data)
{
  console.log('fillDataTableProjekte')

  return new Promise(function (resolve, reject)
  {
      var t = $('#'+datatable_id).DataTable({});    
      t.destroy();    
    
      t = $('#'+datatable_id).DataTable( {

        data: JSON.parse(json_data),
                        
        "columns" : [
          { "data" : "UID", "visible":  false },
          { "data" : "Jahr", className: "pTableHeader_Jahr", "visible":  true },          
          { "data" : "ProjektartKuerzel", className: "pTableHeader_ProjektArt", "visible":  true },                        
          { "data" : "Projektnummer", className: "pTableHeader_Nummer", "visible":  true },          
          { "data" : "_dynamicContent_","visible": true },
          { "data" : "Projektart", "visible":  false },
          { "data" : "Nummer", "visible":  false },
          { "data" : "Projektbezeichnung", "visible":  false },
          { "data" : "Excel_Dateiname", "visible":  false },
          { "data" : "Suche_Schluesselwort", "visible":  false }
      ],    

      "bDestroy": true,
      "lengthMenu": [[10, 25, 50, -1], [10, 25, 50,  "All"]],
      "order": [[ 3, "desc" ]],        
      "bPaginate": true,
      "pagingType": "full",
      "deferRender": true,
      "deferLoading": true,
      "info": true,
      "searching": true,
      "language": { "search": "", "lengthMenu": "_MENU_ / Seite ", "info": "Seite _PAGE_ von _PAGES_ / _MAX_"},
      "stripeClasses": [],

      //"dom": '<"top"i>rt<"bottom"flp><"clear">'
      //"dom": '<flip<t>>',
      //"dom": '<"top"flip>rt<"bottom"><"clear">'
      //"dom": '<"top"flip>t'
      "dom": 'f<"twrapperhead"li><"twrapper"p><t>'
    });

    resolve(1);
  })

}


function fillKollektionTable(json_data)
{
    console.log('fillKollektionTable')

    return new Promise(function (resolve, reject)
    {
        var t = $('#kollektionTable').DataTable({});    
        t.destroy();    
      
        t = $('#kollektionTable').DataTable( {

          data: JSON.parse(json_data),
        
          "columns" : [
            { "data" : "_actions_", "width": "50px" },
            { "data" : "Aktuell", "visible": true },
            { "data" : "KZ_Moebelstoff", "visible": true },
            { "data" : "letzterEinkauf", "visible": true },
            { "data" : "Artikelname" },
            { "data" : "Artikelnummer", "visible": false },
            { "data" : "fk_kontakt_uid", "visible": false },
            { "data" : "Lieferant", "visible": true },            
            { "data" : "MaterialEinheit", "visible": false },
            { "data" : "NameEinheit"},            
            { "data" : "fortlNummer", "visible": false },
            //{ "data" : "Verkaufspreis", "render": $.fn.dataTable.render.number( ',', '.', 2, '', ' €' ) },            
            { "data" : "Verkaufspreis" },            
            //{ "data" : "Freundschaftspreis", "render": $.fn.dataTable.render.number( ',', '.', 2, '', ' €' ), "visible": false },
            { "data" : "Freundschaftspreis", "visible": false },
            //{ "data" : "Einstandspreis", "render": $.fn.dataTable.render.number( ',', '.', 2, '', ' €' ), "visible": false },
            { "data" : "Einstandspreis", "visible": false },
            //{ "data" : "Einkaufspreis", "render": $.fn.dataTable.render.number( ',', '.', 2, '', ' €' )  },
            { "data" : "Einkaufspreis" },
        ],    

        "lengthMenu": [[10, 25, 50, -1], [10, 25, 50, "All"]],
        "iDisplayLength": "1",
        "order": [[ 4, "asc" ]],
        "bPaginate": false,
        "info": false,
        "searching": true,
        "language": { "search": "" },
        "stripeClasses": [],

        "columnDefs": [ 

          { "className": "dt-action-column", "targets": [0] },
          { "className": "dt-right", "targets": [10, 11, 12, 13, 14] },
          { "orderable": false, "targets": [0] }
        ]
      });


      resolve(1);
    })

}

function fillMaterialTable(json_data)
{
  
    console.log('fill');

    // mR.Aktuell = row.KZ_AKTUELL;
    // mR.letzterEinkauf = row.LETZTER_EINKAUF;
    // mR.Artikelname = row.ARTIKELNAME;
    // mR.Artikelnummer = row.ARTIKELNUMMER;
    // mR.fk_kontakt_uid = row.FK_KONTAKT_UID;
    // mR.Lieferant = row.NAME_KONTAKT;
    // mR.fk_einheit_uid = row.FK_EINHEIT_UID;
    // mR.NameEinheit = row.NAME_EINHEIT;

    // mR.MaterialEinheit = row.MATERIAL_EINHEIT;                            
    // mR.Verkaufspreis = row.VERKAUFSPREIS_OFFIZIEL;
    // mR.fortlNummer = row.FORTLAUFENDE_NUMMER;          
    // mR.Freundschaftspreis = row.VERKAUFSPREIS_FREUND;
    // mR.Einstandspreis = row.EINSTANDSPREIS;
    // mR.Einkaufspreis = row.EINKAUFSPREIS;

    return new Promise(function (resolve, reject)
    {

        var t = $('#materialTable').DataTable({});    
        t.destroy();    
      
        t = $('#materialTable').DataTable( {

          data: JSON.parse(json_data),
        
          "columns" : [
            { "data" : "_actions_", "width": "50px" },
            { "data" : "Aktuell", "visible": true },
            { "data" : "KZ_Moebelstoff", "visible": true },
            { "data" : "letzterEinkauf", "visible": true },
            { "data" : "Artikelname" },
            { "data" : "Artikelnummer", "visible": false },
            { "data" : "fk_kontakt_uid", "visible": false },
            { "data" : "Lieferant", "visible": true },            
            { "data" : "MaterialEinheit", "visible": false },
            { "data" : "NameEinheit"},            
            { "data" : "fortlNummer", "visible": false },
            //{ "data" : "Verkaufspreis", "render": $.fn.dataTable.render.number( ',', '.', 2, '', ' €' ) },            
            { "data" : "Verkaufspreis" },            
            //{ "data" : "Freundschaftspreis", "render": $.fn.dataTable.render.number( ',', '.', 2, '', ' €' ), "visible": false },
            { "data" : "Freundschaftspreis", "visible": false },
            //{ "data" : "Einstandspreis", "render": $.fn.dataTable.render.number( ',', '.', 2, '', ' €' ), "visible": false },
            { "data" : "Einstandspreis", "visible": false },
            //{ "data" : "Einkaufspreis", "render": $.fn.dataTable.render.number( ',', '.', 2, '', ' €' )  },
            { "data" : "Einkaufspreis" },
        ],    

        "lengthMenu": [[10, 25, 50, -1], [10, 25, 50, "All"]],
        "iDisplayLength": "1",
        "order": [[ 4, "asc" ]],
        "bPaginate": false,
        "info": false,
        "searching": true,
        "language": { "search": "" },
        "stripeClasses": [],

        "columnDefs": [ 

          { "className": "dt-action-column", "targets": [0] },
          { "className": "dt-right", "targets": [10, 11, 12, 13, 14] },
          { "orderable": false, "targets": [0] }
        ]
      });


      resolve(1);
    })
};


function getJSONFromObjectSYNC(data)
{
    var json = JSON.stringify(data);

    return json
}

function getJSONFromObject(data)
{
  return new Promise(function (resolve, reject)
  {
    // console.log('objects returned: ' + data.length)
    var json = JSON.stringify(data);
    // console.log('JSON!!!');
    // console.log(json);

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

function getAllKollektionen(db, p_kz_alle)
{
  console.log('Inside getAllKollektionen');

  return new Promise(function(resolve, reject)
  {
      var mR = {};
      var data_mR = [];

      sql = 'SELECT * FROM v_kollektionen'

      db.all(sql, [], (err, rows) => {
  
        if (err) 
        {
          console.log('getAllKollektionen db error: ' + err)
        }      

        rows.forEach((row) => 
        {
            mR = {}
            mR._actions_ = '<a id="a_action_icon_edit" class="navEntry_edit_kollektion_' + row.UID +'" id="open-kollektionwindow-button" href="#">' +
                            '<div class="action_icon_edit">' +
                              '<svg class="bi bi-pencil" width="0.7em" height="0.7em" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                '<path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"/>' +
                                '<path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"/>' +
                              '</svg>' +
                            '</div>' +
                          '</a>' +
                          '<a class="navEntry_delete_kollektion_' + row.UID +'" data-uid='+ row.UID +'  data-name='+ row.ARTIKELNAME +' id="delete-kollektion-button" href="#">' +
                            '<div class="action_icon_delete">' +
                              '<svg class="bi bi-trash" width="0.7em" height="0.7em" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                  '<path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>' +
                                  '<path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>' +
                              '</svg>' +                       
                            '</div>' +
                          '</a>';

          if (row.KZ_AKTUELL == 1)
          {
            mR.Aktuell = 'ja'
          }
          else
          {
            mR.Aktuell = 'nein'
          }

          if (row.KZ_MOEBELSTOFF == 1)
          {
            mR.KZ_Moebelstoff = 'ja'
          }
          else
          {
            mR.KZ_Moebelstoff = 'nein'
          }          

          //mR.Aktuell = row.KZ_AKTUELL;
          mR.letzterEinkauf = row.LETZTER_EINKAUF;
          mR.Artikelname = row.ARTIKELNAME;
          mR.Artikelnummer = row.ARTIKELNUMMER;
          mR.fk_kontakt_uid = row.FK_KONTAKT_UID;
          mR.Lieferant = row.NAME_KONTAKT;
          mR.fk_einheit_uid = row.FK_EINHEIT_UID;
          mR.NameEinheit = row.NAME_EINHEIT;
          mR.MaterialEinheit = row.MATERIAL_EINHEIT;                            
          mR.fortlNummer = row.FORTLAUFENDE_NUMMER;      

          str_i = row.VERKAUFSPREIS_OFFIZIEL          
          mR.Verkaufspreis = str_i.replace('.',',')

          str_i = row.VERKAUFSPREIS_FREUND;
          mR.Freundschaftspreis = str_i.replace('.',',')

          str_i = row.EINSTANDSPREIS;
          mR.Einstandspreis = str_i.replace('.',',')

          str_i = row.EINSTANDSPREIS;
          mR.Einkaufspreis = str_i.replace('.',',')
                    
          //console.log('rows.foreach: ' + row.ARTIKELNUMMER + ' adding mr object...');
          data_mR.push(mR);


            $(document).on( "click",'.navEntry_edit_kollektion_' + row.UID, function(evt) {
              //console.log( $( this ).text() );
              ipcRenderer.send('open-kollektion-window','');
              ipcRenderer.send('send-data-to-kollektion-window', [row.UID,row.ARTIKELNUMMER,row.ARTIKELNAME]);
              evt.stopImmediatePropagation();
            });


        })

        console.log('anzahl kollektionen: ' + data_mR.length);
        resolve(data_mR);       

      })
  })

}


function getAllMaterials(db, p_kz_alle, p_kz_moebelstoff, p_kz_aktuell)
{
  console.log('Inside getAllMaterials');

  return new Promise(function(resolve, reject)
  {
    var mR = {};
    var data_mR = [];
    var str_i = ""

    var sql = ''

    if (p_kz_alle == 1)
    {
        sql = 'SELECT * FROM v_materialliste'
    }
    else
    {
        if (p_kz_moebelstoff == 1)
        {
           sql = 'SELECT * FROM v_materialliste WHERE KZ_MOEBELSTOFF = ' + parseInt(p_kz_moebelstoff)
        }
        else
        {
           sql = 'SELECT * FROM v_materialliste WHERE KZ_AKTUELL = ' + parseInt(p_kz_aktuell)
        }
    }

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



          if (row.KZ_AKTUELL == 1)
          {
            mR.Aktuell = 'ja'
          }
          else
          {
            mR.Aktuell = 'nein'
          }

          if (row.KZ_MOEBELSTOFF == 1)
          {
            mR.KZ_Moebelstoff = 'ja'
          }
          else
          {
            mR.KZ_Moebelstoff = 'nein'
          }          

          //mR.Aktuell = row.KZ_AKTUELL;
          mR.letzterEinkauf = row.LETZTER_EINKAUF;
          mR.Artikelname = row.ARTIKELNAME;
          mR.Artikelnummer = row.ARTIKELNUMMER;
          mR.fk_kontakt_uid = row.FK_KONTAKT_UID;
          mR.Lieferant = row.NAME_KONTAKT;
          mR.fk_einheit_uid = row.FK_EINHEIT_UID;
          mR.NameEinheit = row.NAME_EINHEIT;
          mR.MaterialEinheit = row.MATERIAL_EINHEIT;                            
          mR.fortlNummer = row.FORTLAUFENDE_NUMMER;      

          str_i = row.VERKAUFSPREIS_OFFIZIEL          
          mR.Verkaufspreis = str_i.replace('.',',')

          str_i = row.VERKAUFSPREIS_FREUND;
          mR.Freundschaftspreis = str_i.replace('.',',')

          str_i = row.EINSTANDSPREIS;
          mR.Einstandspreis = str_i.replace('.',',')

          str_i = row.EINSTANDSPREIS;
          mR.Einkaufspreis = str_i.replace('.',',')
                    
          //console.log('rows.foreach: ' + row.ARTIKELNUMMER + ' adding mr object...');
          data_mR.push(mR);


            $(document).on( "click",'.navEntry_edit_material_' + row.UID, function(evt) {
              //console.log( $( this ).text() );
              ipcRenderer.send('open-material-window','');
              ipcRenderer.send('send-data-to-material-window', [row.UID,row.ARTIKELNUMMER,row.ARTIKELNAME]);
              evt.stopImmediatePropagation();
            });

        

        });
      
        console.log('anzahl: ' + data_mR.length);
      
        resolve(data_mR);  
      });  
    })



}

//getAllKontakteSYNC = function(p_kontakt_art)
function getAllKontakteSYNC(p_kontakt_art)
{
    var mR = {};    
    var data_mR = [];    
  
    let sql 

    switch (p_kontakt_art)
    {
      case 0: sql = 'SELECT * FROM v_kontakte ORDER BY GOOGLE_GUID DESC'; break;
      case 6: sql = 'SELECT * FROM v_sub_lieferanten ORDER BY GOOGLE_GUID DESC'; break;
      case 7: sql = 'SELECT * FROM v_sub_kunden ORDER BY GOOGLE_GUID DESC'; break;
      case 8: sql = 'SELECT * FROM v_sub_sonstige ORDER BY GOOGLE_GUID DESC'; break;
      case 9: sql = 'SELECT * FROM v_sub_private ORDER BY GOOGLE_GUID DESC'; break;
      case 10: sql = 'SELECT * FROM v_sub_kollegen ORDER BY GOOGLE_GUID DESC'; break;
      case 11: sql = 'SELECT * FROM v_sub_shows4kids ORDER BY GOOGLE_GUID DESC'; break;
      case 12: sql = 'SELECT * FROM v_sub_familie ORDER BY GOOGLE_GUID DESC'; break;
      case 13: sql = 'SELECT * FROM v_sub_aerzte ORDER BY GOOGLE_GUID DESC'; break;
      case 14: sql = 'SELECT * FROM v_sub_restaurants ORDER BY GOOGLE_GUID DESC'; break;
      case 15: sql = 'SELECT * FROM v_sub_behoerden ORDER BY GOOGLE_GUID DESC'; break;
    }
  
    console.log('vor db.all');

    var tmp

    sqliteSYNC.connect(dbPath)
    rows_kontakte = sqliteSYNC.run(sql)

    if (rows_kontakte.length == 0)
    {
        console.log('Keine Schlüsselwörter vorhanden')
    }
    else
    {       
      for (i = 0; i < rows_kontakte.length; ++i) 
      {
        //console.log(rows_kontakte[i].UID)

        mR = {};
          
        mR._actions_ = '<a id="a_action_icon_edit" class="open_kontakt" data-uid="' + rows_kontakte[i].UID + '" id="open-kundenWindow-button" href="#">' +
                      '<div class="action_icon_edit">' +
                         '<svg width="0.7em" height="0.7em" viewBox="0 0 16 16" class="bi bi-search" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                            '<path fill-rule="evenodd" d="M10.442 10.442a1 1 0 0 1 1.415 0l3.85 3.85a1 1 0 0 1-1.414 1.415l-3.85-3.85a1 1 0 0 1 0-1.415z"/>' +
                            '<path fill-rule="evenodd" d="M6.5 12a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM13 6.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z"/>' +
                         '</svg>' +
                       '</div>' +
                       '</a>' +
                       '<div class="folderIconContact" id="'+ String(rows_kontakte[i].GOOGLE_GUID) +'" data-name="' + rows_kontakte[i].NAME + '">' +                       
                       '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-folder2-open" viewBox="0 0 16 16">' +
                         '<path d="M1 3.5A1.5 1.5 0 0 1 2.5 2h2.764c.958 0 1.76.56 2.311 1.184C7.985 3.648 8.48 4 9 4h4.5A1.5 1.5 0 0 1 15 5.5v.64c.57.265.94.876.856 1.546l-.64 5.124A2.5 2.5 0 0 1 12.733 15H3.266a2.5 2.5 0 0 1-2.481-2.19l-.64-5.124A1.5 1.5 0 0 1 1 6.14V3.5zM2 6h12v-.5a.5.5 0 0 0-.5-.5H9c-.964 0-1.71-.629-2.174-1.154C6.374 3.334 5.82 3 5.264 3H2.5a.5.5 0 0 0-.5.5V6zm-.367 1a.5.5 0 0 0-.496.562l.64 5.124A1.5 1.5 0 0 0 3.266 14h9.468a1.5 1.5 0 0 0 1.489-1.314l.64-5.124A.5.5 0 0 0 14.367 7H1.633z"></path>' +
                       '</svg>' +                  
                     '</div>'                               
              
        mR.uid = rows_kontakte[i].UID;                         
        mR.googleGuid = rows_kontakte[i].GOOGLE_GUID;
        mR.kundennummer = rows_kontakte[i].KUNDENNUMMER;
        mR.organisation = rows_kontakte[i].ORGANISATION;
        mR.name = rows_kontakte[i].NAME;
        mR.namePrefix = rows_kontakte[i].NAME_PREFIX;
        mR.vorname = rows_kontakte[i].VORNAME;
        mR.nachname = rows_kontakte[i].NACHNAME;
        mR.nameSuffix = rows_kontakte[i].NAME_SUFFIX;
        mR.notizen = rows_kontakte[i].NOTIZEN;
        mR.sucheSchluesselwort = '<div class="kTableHeader_Schluesselwoerter">' + rows_kontakte[i].SUCHE_SCHLUESSELWORT + '</div'

        tmp = rows_kontakte[i].GROUP_MEMBERSHIP;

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
        
        if (tmp.indexOf('Ärzte') > -1) 
        {
          mR.groupMembership += "<span class='label label-danger kontaktartLabel'>Ärzte</span>"
        }  
        
        if (tmp.indexOf('Behörden') > -1) 
        {
          mR.groupMembership += "<span class='label label-danger kontaktartLabel'>Behörden</span>"
        }            

        if (tmp.indexOf('Restaurants') > -1) 
        {
          mR.groupMembership += "<span class='label label-danger kontaktartLabel'>Restaurants</span>"
        }            
                  
        if (mR.groupMembership == "")
        {
          mR.groupMembership = rows_kontakte[i].GROUP_MEMBERSHIP;
        }
                  
        data_mR.push(mR);

        // $(document).on("click",'.open_kontakt_' + rows_kontakte[i].UID, function() {
        //   console.log('click open kontakt window');
        //   ipcRenderer.send('open-contact-window','');                 
        //   ipcRenderer.send('send-data-to-kunde-window', [rows_kontakte[i]]);
        // });
      
    
        //console.log('anzahl: ' + data_mR.length)
    
    
      }


      return data_mR

    }

    sqliteSYNC.close()

    
};

function getAllKontakte(p_kontakt_art, callback)
{
  return new Promise(function(resolve, reject)
  {
    var mR = {};    
    var data_mR = [];    
  
    let sql 

    switch (p_kontakt_art)
    {
      case 0: sql = 'SELECT * FROM v_kontakte ORDER BY GOOGLE_GUID DESC'; break;
      case 6: sql = 'SELECT * FROM v_sub_lieferanten ORDER BY GOOGLE_GUID DESC'; break;
      case 7: sql = 'SELECT * FROM v_sub_kunden ORDER BY GOOGLE_GUID DESC'; break;
      case 8: sql = 'SELECT * FROM v_sub_sonstige ORDER BY GOOGLE_GUID DESC'; break;
      case 9: sql = 'SELECT * FROM v_sub_private ORDER BY GOOGLE_GUID DESC'; break;
      case 10: sql = 'SELECT * FROM v_sub_kollegen ORDER BY GOOGLE_GUID DESC'; break;
      case 11: sql = 'SELECT * FROM v_sub_shows4kids ORDER BY GOOGLE_GUID DESC'; break;
      case 12: sql = 'SELECT * FROM v_sub_familie ORDER BY GOOGLE_GUID DESC'; break;
      case 13: sql = 'SELECT * FROM v_sub_aerzte ORDER BY GOOGLE_GUID DESC'; break;
      case 14: sql = 'SELECT * FROM v_sub_restaurants ORDER BY GOOGLE_GUID DESC'; break;
      case 15: sql = 'SELECT * FROM v_sub_behoerden ORDER BY GOOGLE_GUID DESC'; break;
      default: sql = 'SELECT * FROM v_kontakte ORDER BY GOOGLE_GUID DESC'; break;
    }
  
    console.log('vor db.all');

    var tmp

    sqliteSYNC.connect(dbPath)
    rows_kontakte = sqliteSYNC.run(sql)

    sqliteSYNC.runAsync(sql,[],function()
    {
      if (rows_kontakte.length == 0)
      {
          console.log('Keine Schlüsselwörter vorhanden')
      }
      else
      {       
        for (i = 0; i < rows_kontakte.length; ++i) 
        {
          //console.log(rows_kontakte[i].UID)
  
          mR = {};
            
          mR._actions_ = '<a id="a_action_icon_edit" class="open_kontakt" data-uid="' + rows_kontakte[i].UID + '" id="open-kundenWindow-button" href="#">' +
                        '<div class="action_icon_edit">' +
                           '<svg width="0.7em" height="0.7em" viewBox="0 0 16 16" class="bi bi-search" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                              '<path fill-rule="evenodd" d="M10.442 10.442a1 1 0 0 1 1.415 0l3.85 3.85a1 1 0 0 1-1.414 1.415l-3.85-3.85a1 1 0 0 1 0-1.415z"/>' +
                              '<path fill-rule="evenodd" d="M6.5 12a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM13 6.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z"/>' +
                           '</svg>' +
                         '</div>' +
                         '</a>' +
                         '<div class="folderIconContact" id="'+ String(rows_kontakte[i].GOOGLE_GUID) +'" data-name="' + rows_kontakte[i].NAME + '">' +                       
                         '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-folder2-open" viewBox="0 0 16 16">' +
                           '<path d="M1 3.5A1.5 1.5 0 0 1 2.5 2h2.764c.958 0 1.76.56 2.311 1.184C7.985 3.648 8.48 4 9 4h4.5A1.5 1.5 0 0 1 15 5.5v.64c.57.265.94.876.856 1.546l-.64 5.124A2.5 2.5 0 0 1 12.733 15H3.266a2.5 2.5 0 0 1-2.481-2.19l-.64-5.124A1.5 1.5 0 0 1 1 6.14V3.5zM2 6h12v-.5a.5.5 0 0 0-.5-.5H9c-.964 0-1.71-.629-2.174-1.154C6.374 3.334 5.82 3 5.264 3H2.5a.5.5 0 0 0-.5.5V6zm-.367 1a.5.5 0 0 0-.496.562l.64 5.124A1.5 1.5 0 0 0 3.266 14h9.468a1.5 1.5 0 0 0 1.489-1.314l.64-5.124A.5.5 0 0 0 14.367 7H1.633z"></path>' +
                         '</svg>' +                  
                       '</div>'                               
                
          mR.uid = rows_kontakte[i].UID;                         
          mR.googleGuid = rows_kontakte[i].GOOGLE_GUID;
          mR.kundennummer = rows_kontakte[i].KUNDENNUMMER;
          mR.organisation = rows_kontakte[i].ORGANISATION;
          mR.name = rows_kontakte[i].NAME;
          mR.namePrefix = rows_kontakte[i].NAME_PREFIX;
          mR.vorname = rows_kontakte[i].VORNAME;
          mR.nachname = rows_kontakte[i].NACHNAME;
          mR.nameSuffix = rows_kontakte[i].NAME_SUFFIX;
          mR.notizen = rows_kontakte[i].NOTIZEN;
          mR.sucheSchluesselwort = '<div class="kTableHeader_Schluesselwoerter">' + rows_kontakte[i].SUCHE_SCHLUESSELWORT + '</div'
  
          tmp = rows_kontakte[i].GROUP_MEMBERSHIP;
  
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
          
          if (tmp.indexOf('Ärzte') > -1) 
          {
            mR.groupMembership += "<span class='label label-danger kontaktartLabel'>Ärzte</span>"
          }  
          
          if (tmp.indexOf('Behörden') > -1) 
          {
            mR.groupMembership += "<span class='label label-danger kontaktartLabel'>Behörden</span>"
          }            
  
          if (tmp.indexOf('Restaurants') > -1) 
          {
            mR.groupMembership += "<span class='label label-danger kontaktartLabel'>Restaurants</span>"
          }            
                    
          if (mR.groupMembership == "")
          {
            mR.groupMembership = rows_kontakte[i].GROUP_MEMBERSHIP;
          }
                    
          data_mR.push(mR);
  
          // $(document).on("click",'.open_kontakt_' + rows_kontakte[i].UID, function() {
          //   console.log('click open kontakt window');
          //   ipcRenderer.send('open-contact-window','');                 
          //   ipcRenderer.send('send-data-to-kunde-window', [rows_kontakte[i]]);
          // });
        
      
          //console.log('anzahl: ' + data_mR.length)
      
      
        }
  
  
        resolve(data_mR)
  
      }


    })



    sqliteSYNC.close()


  })
};


function getDokument(db, p_dok_uid)
{
  console.log('Inside getDokument');

  return new Promise(function(resolve, reject)
  {            
    var mR = {};
    var o_pos = {};

    var data_o_pos = [];
    var data_mR = [];
  
    let sql = 'SELECT * FROM v_dokumente WHERE UID = ?'

    db.all(sql, [p_dok_uid], (err, rows) => {
      
      if (err) {
        console.log('db error: ' + err)
        resolve(-1);  
      }

      rows.forEach((row) => 
      {
        console.log('rows for each')

        mR = {};
                         
        mR.UID = row.UID;
        mR.BLOB_DOC = row.BLOB_DOC;
        mR.BLOB_NAME = row.BLOB_NAME;
        mR.BLOB_PATH = row.BLOB_PATH;
        mR.BLOB_TYPE = row.BLOB_TYPE;
        mR.BLOB_SIZE = Math.ceil(row.BLOB_SIZE/1024);                                  
        mR.NAME = row.NAME;
        mR.ORT = row.ORT;
        mR.ANLASS = row.ANLASS;
        mR.ANLASS_DETAIL = row.ANLASS_DETAIL;
        mR.FOTOGRAF = row.FOTOGRAF;
        //mR.KZ_Video = row.KZ_VIDEO;
        mR.RECHNUNGSDATUM = row.RECHNUNGSDATUM;
        mR.RECHNUNGSBETRAG = row.RECHNUNGSBETRAG;
        mR.ZAHLUNGSDATUM = row.ZAHLUNGSDATUM;
        // mR.BELEGKREIS = row.BELEGKREIS;
        mR.IBAN = row.IBAN;
        mR.KOSTENSTELLE = row.KOSTENSTELLE;
        mR.KOSTSENSTELLEN_NAME = row.KOSTENSTELLEN_NAME;
        mR.FK_KOSTENSTELLE_UID = row.FK_KOSTENSTELLE_UID;
        mR.KONTO_NAME = row.KONTO_NAME;
        mR.FK_KONTO_UID = row.FK_KONTO_UID;
        mR.KONTO_NAME2 = row.KONTO_NAME2;
        mR.FK_KONTO2_UID = row.FK_KONTO2_UID;
        mR.OFFERTNUMMER = row.OFFERTNUMMER;
        mR.OFFERTNUMMER2 = row.OFFERTNUMMER2;
        mR.SONSTIGES = row.SONSTIGES;
        mR.ART = row.ART;
        mR.RECHNUNGSNUMMER = row.RECHNUNGSNUMMER;
        mR.DOKUMENTEN_ART = row.DOKUMENTEN_ART;
        mR.KONTAKT_NAME = row.KONTAKT_NAME;
        mR.ANZAHL_POSITIONEN = row.ANZAHL_POSITIONEN;
        mR.FK_KONTAKT_UID = row.FK_KONTAKT_UID;
        mR.FK_DOKUMENTENART_UID = row.FK_DOKUMENTENART_UID;
        mR.FK_BELEGKREIS_UID = row.FK_BELEGKREIS_UID;
        mR.BELEGKREISNUMMER = row.BELEGKREISNUMMER;


      })

      resolve(mR)
    })

  });  
}

function getAllOfferteByVariant(db, p_variant_id)
{
  console.log('Inside getAllOfferteVariants');

  return new Promise(function(resolve, reject)
  { 
      var mR = {}
      var data_mR = [];

      let sql = 'SELECT * FROM v_offerte WHERE KV_3_VARIANTE = ' + p_variant_id
      


  })

}


function getAllOffertPosArbeit(db, p_offert_UID)
{
  console.log('Inside getAllOffertPosArbeit')

  return new Promise(function(resolve, reject)
  { 
    var mR = {}
    var data_mR = [];

    let sql = 'SELECT * FROM v_offert_arbeit WHERE FK_OFFERT_UID = ' + p_offert_UID + ' ORDER BY offert_pos ASC'

    db.all(sql, [], (err, rows) => 
    {  
        if (err) 
        {
          console.log('db error: ' + err)
        }

        rows.forEach((row) => 
        {
            mR = {}

            mR.UID = row.UID;
            mR.FK_OFFERT_UID = row.FK_OFFERT_UID;
            mR.OFFERT_POS = row.OFFERT_POS;    
            mR.KZ_PAUSCHALE = row.KZ_PAUSCHALE      
            mR.KZ_WORKSHOP = row.KZ_WORKSHOP   
            mR.BESCHREIBUNG = row.BESCHREIBUNG   
            mR.AUFWAND = row.AUFWAND   
            mR.STUNDENSATZ = row.STUNDENSATZ   
            mR.GESAMTBETRAG = row.GESAMTBETRAG   
            mR.STUNDENSATZ_NETTO = row.STUNDENSATZ_NETTO   
            mR.GESAMTBETRAG_NETTO = row.GESAMTBETRAG_NETTO   
            mR.GESAMTBETRAG_FORMATIERT = row.GESAMTBETRAG_FORMATIERT   

            console.log(mR);
            data_mR.push(mR);           
        })

        console.log('anzahl: ' + data_mR.length);
        resolve(data_mR);     
    })

  })
}




function getAllOffertPosMaterial(db, p_offert_UID)
{
  console.log('Inside getAllOffertPosMaterial')

  return new Promise(function(resolve, reject)
  { 
    var mR = {}
    var data_mR = [];

    let sql = 'SELECT * FROM v_offert_material WHERE FK_OFFERT_UID = ' + p_offert_UID + ' ORDER BY offert_pos ASC'

    db.all(sql, [], (err, rows) => 
    {  
        if (err) 
        {
          console.log('db error: ' + err)
        }

        rows.forEach((row) => 
        {
            mR = {}

            mR.UID = row.UID;
            mR.FK_OFFERT_UID = row.FK_OFFERT_UID;
            mR.OFFERT_POS_MATERIAL = row.OFFERT_POS_MATERIAL;    
            mR.FK_MATERIAL_UID = row.FK_MATERIAL_UID      
            mR.ANZAHL_VERKAUFSEINHEITEN = row.ANZAHL_VERKAUFSEINHEITEN   
            mR.ARTIKELNAME = row.ARTIKELNAME   
            mR.VERKAUFSEINHEIT = row.VERKAUFSEINHEIT   
            mR.VERKAUFSPREIS = row.VERKAUFSPREIS   
            mR.GESAMTBETRAG = row.GESAMTBETRAG   
            mR.VERKAUFSPREIS_PRO_EINHEIT = row.VERKAUFSPREIS_PRO_EINHEIT   
            mR.SUMME_VERKAUFSPREIS = row.SUMME_VERKAUFSPREIS   
            mR.EINKAUFSPREIS_PRO_EINHEIT = row.EINKAUFSPREIS_PRO_EINHEIT   
            mR.SUMME_EINKAUFSPREIS = row.SUMME_EINKAUFSPREIS   

            console.log(mR);
            data_mR.push(mR);           
        })

        console.log('anzahl: ' + data_mR.length);
        resolve(data_mR);     
    })

  })
}


function getOffertDetails(db, p_offert_UID)
{
  console.log('Inside getOffertDetails')

  return new Promise(function(resolve, reject)
  { 
    var mR = {}
    var data_mR = [];

    let sql = 'SELECT * FROM v_offerte WHERE UID = ' + p_offert_UID

    db.all(sql, [], (err, rows) => 
    {  
        if (err) 
        {
          console.log('db error: ' + err)
        }

        rows.forEach((row) => 
        {
            mR = {}

            mR.UID = row.UID;
            mR.KV_Nummer = row.KV_NUMMER;

            mR.KZ_OFFIZIELL= row.KZ_OFFIZIELL;
            mR.RechnungsNr = row.RECHNUNGSNR;
            mR.KV_0_Jahr = row.KV_0_JAHR;
            mR.KV_1_Nummer = row.KV_1_NUMMER;
            mR.AustellungsDatum = row.AUSTELLUNGSDATUM;
            mR.Kontakt = row.FK_KONTAKT_UID;
            mR.Betreff = row.BETREFF;
            mR.Anfrage_Datum = row.ANFRAGE_DATUM;
            mR.Anfrage_Art = row.ANFRAGE_ART;
            mR.fruehest_moegliche_Umsetzung = row.FRUEHEST_MOEGLICHE_UMSETZUNG;
            mR.geplante_Umsetzung = row.GEPLANTE_UMSETZUNG;
            mR.geplante_Fertigstellung = row.GEPLANTE_FERTIGSTELLUNG;
            // mR.Summe_Arbeitsaufwand = row.SUMME_ARBEITSAUFWAND;
            // mR.Summe_Materialaufwand = row.SUMME_MATERIALAUFWAND;
            mR.Anzahl_Arbeit_Pos = row.ANZAHL_ARBEIT_POS;
            mR.Summe_Arbeit_Stunden = row.SUMME_ARBEIT_STUNDEN;
            mR.Summe_Arbeit_Betrag = row.SUMME_ARBEIT_BETRAG;
            mR.Anzahl_Material_Pos = row.ANZAHL_MATERIAL_POS;
            mR.Summe_Material_Betrag = row.SUMME_MATERIAL_VERKAUFSPREIS;
            mR.Summe = row.SUMME;

            mR.Kontakt_Firma = row.KONTAKT_FIRMA
            mR.Kontakt_Vorname = row.KONTAKT_VORNAME
            mR.Kontakt_Nachname = row.KONTAKT_NACHNAME
            //mR.FK_Kontakt_Name = row.KONTAKT_NAME
            mR.Kontakt_Kundennummer = row.KONTAKT_KUNDENNUMMER
            mR.Kontakt_GoogleGUID = row.KONTAKT_GOOGLEGUID
            mR.Referenz = row.REFERENZ
            mR.Kontakt_Strasse = row.KONTAKT_STRASSE
            mR.Kontakt_Ort = row.KONTAKT_ORT
            mR.Kontakt_Email = row.KONTAKT_EMAIL

            mR.FK_OFFERTKOPIE_UID = row.FK_OFFERTKOPIE_UID
            mR.Kopie_KVNummer = row.KOPIE_KVNUMMER

            mR.Erstellt_Am = row.ERSTELLT_AM
            mR.Geaendert_Am = row.GEAENDERT_AM
 
            //console.log(mR);
            data_mR.push(mR);           
        })

        //console.log('anzahl: ' + data_mR.length);
        resolve(data_mR);     
    })

  })
}

function getOffertHistory(db, p_offert_UID, p_kz_offiziell, p_kz_sortdir=1)
{
  console.log('Inside getOffertHistory')
  //console.log('Inside pk_kz: ' + p_kz_offiziell)

  return new Promise(function(resolve, reject)
  { 
    var mR = {}
    var data_mR = [];

    var filter_KZOffiziell = ''
    var sortdir = ''

    if (p_kz_offiziell == 1)
    {
       filter_KZOffiziell += 'IN(0,1) '
    }
    else
    {
      if (p_kz_offiziell == 2)
      {
        filter_KZOffiziell += ' = 1 '
      }
      else
      {
        filter_KZOffiziell += ' = 0 '
      }
    }

    if (p_kz_sortdir == 0)
    {
      sortdir = 'ASC'
    }
    else
    {
      sortdir = 'DESC'
    }

    //
    //
    //  TEST !!!!!!!!!!!
    //

    //filter_KZOffiziell = ' = 1 '

    let sql = 'SELECT * ' + 
                 'FROM v_offerte ' +
                 ' WHERE KV_0_JAHR = (SELECT KV_0_JAHR FRom offert WHERE UID = '+p_offert_UID+') ' + 
                    'AND KV_1_NUMMER = (SELECT KV_1_NUMMER FRom offert WHERE UID = '+p_offert_UID+') ' + 
                    'AND KZ_OFFIZIELL ' + filter_KZOffiziell + 
                'ORDER BY ERSTELLT_AM ' + sortdir + ' , KV_2_TEIL ASC, KV_4_AUFSTELLUNG ASC'

    //console.log(sql)

    db.all(sql, [], (err, rows) => 
    {  
        if (err) 
        {
          console.log('db error: ' + err)
        }

        rows.forEach((row) => 
        {
            mR = {}

            mR.UID = row.UID;
            mR.KV_NUMMER = row.KV_NUMMER;
            mR.KZ_OFFIZIELL = row.KZ_OFFIZIELL;
            mR.VARIANTE_TEXT = row.VARIANTE_TEXT;
            mR.ERSTELLT_AM = row.ERSTELLT_AM;    
            mR.GEAENDERT_AM = row.GEAENDERT_AM      
            mR.GEPLANTE_FERTIGSTELLUNG = row.GEPLANTE_FERTIGSTELLUNG    
            mR.GEPLANTE_UMSETZUNG = row.GEPLANTE_UMSETZUNG    
            mR.FK_OFFERTKOPIE_UID = row.FK_OFFERTKOPIE_UID   
            mR.KONTAKT_NACHNAME = row.KONTAKT_NACHNAME      
 
            //console.log(mR);
            data_mR.push(mR);           
        })

        //console.log('anzahl: ' + data_mR.length);
        resolve(data_mR);     
    })

  })
}









function getAllOffertVarianten(db)
{
  console.log('Inside getAllOffertVarianten')

  return new Promise(function(resolve, reject)
  { 
    var mR = {}
    var data_mR = [];

    let sql = 'SELECT * FROM _stamm_offertvarianten ORDER BY uid ASC'

    db.all(sql, [], (err, rows) => 
    {  
        if (err) 
        {
          console.log('db error: ' + err)
        }

        rows.forEach((row) => 
        {
            mR = {}

            mR.UID = row.uid;
            mR.Bezeichnung = row.bezeichnung;
            mR.Kuerzel = row.kuerzel;    
            mR.Rechnungskreis = row.rechnungskreis      

            //console.log(mR);
            data_mR.push(mR);           
        })

        //console.log('anzahl: ' + data_mR.length);
        resolve(data_mR);     
    })

  })
}


function getAllProjekteSYNC(db, p_kz_all=1, p_jahr=0, p_projektart=0, p_num=1, p_art_id=1)
{
  return new Promise(function (resolve, reject)
  {
      console.log('Inside getAllProjekteSYNC');
      
        var mR = {}  
        var data_mR = []
        let sql
      
        if (p_kz_all == 1)
        {
          console.log('p0 --------------------------------------')
          sql = 'SELECT * FROM v_projekte'
        }
        else
        {
            if (p_jahr == 0)
            {
              if (p_projektart == 0)
              {
                console.log('p1 --------------------------------------')
                sql = 'SELECT * FROM v_projekte'
              }
              else
              {
                console.log('p2 --------------------------------------')
                sql = 'SELECT * FROM v_projekte WHERE PROJEKTART_UID = ' + p_projektart
              }
            }
            else
            {
              if (p_projektart == 0)
              {
                console.log('p3 --------------------------------------')
                sql = 'SELECT * FROM v_projekte WHERE P0_JAHR = ' + parseInt(p_jahr)
              }
              else
              {
                console.log('p4 --------------------------------------')
                sql = 'SELECT * FROM v_projekte WHERE P0_JAHR = ' + parseInt(p_jahr) + ' AND PROJEKTART_UID = ' + p_projektart
              }
            }
        }
                  
        sqliteSYNC.connect(dbPath)
        rows_projekte = sqliteSYNC.run(sql)
        

        if (rows_projekte.length == 0)
        {
            console.log('Keine Schlüsselwörter vorhanden')
        }
        else
        {       
          for (i = 0; i < rows_projekte.length; ++i) 
          {
            console.log(rows_projekte[i].UID)

              mR = {};

              mR._dynamicContent_ = '<div class="projektEntry" id="' + rows_projekte[i].UID + '">' +                               
                                        getDatarowDocHTML(' <span class="label_projektprojektart">' + rows_projekte[i].PROJEKTART_KUERZEL + '</span>' + rows_projekte[i].PROJEKTNUMMER,rows_projekte[i].PROJEKTBEZEICHNUNG,'titel') +
                                        '<div class="excelIconProjekt" id="'+ String(rows_projekte[i].UID) +'" data-projektartKuerzel="'+ String(rows_projekte[i].PROJEKTART_KUERZEL) +'" data-projektnum="'+ String(rows_projekte[i].PROJEKTNUMMER) +'" data-projektbez="'+ String(rows_projekte[i].PROJEKTBEZEICHNUNG) +'">' +
                                            '<img src="./src/images/excelIcon.png" title="'+ String(rows_projekte[i].EXCELFILENAME) +' öffnen" width="20px" height="20px">' +                                     
                                        '</div>' +   
                                        '<div class="folderIconProjekt" id="'+ String(rows_projekte[i].PROJEKTNUMMER) +'" data-projektbezeichnung="'+ String(rows_projekte[i].PROJEKTBEZEICHNUNG) +'" data-projektart_kuerzel="'+ String(rows_projekte[i].PROJEKTART_KUERZEL) +'">' +                       
                                            '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-folder2-open" viewBox="0 0 16 16">' +
                                              '<path d="M1 3.5A1.5 1.5 0 0 1 2.5 2h2.764c.958 0 1.76.56 2.311 1.184C7.985 3.648 8.48 4 9 4h4.5A1.5 1.5 0 0 1 15 5.5v.64c.57.265.94.876.856 1.546l-.64 5.124A2.5 2.5 0 0 1 12.733 15H3.266a2.5 2.5 0 0 1-2.481-2.19l-.64-5.124A1.5 1.5 0 0 1 1 6.14V3.5zM2 6h12v-.5a.5.5 0 0 0-.5-.5H9c-.964 0-1.71-.629-2.174-1.154C6.374 3.334 5.82 3 5.264 3H2.5a.5.5 0 0 0-.5.5V6zm-.367 1a.5.5 0 0 0-.496.562l.64 5.124A1.5 1.5 0 0 0 3.266 14h9.468a1.5 1.5 0 0 0 1.489-1.314l.64-5.124A.5.5 0 0 0 14.367 7H1.633z"></path>' +
                                            '</svg>' +                  
                                        '</div>' +    
                                  '</div>'
              mR.UID = rows_projekte[i].UID
              mR.Projektnummer = rows_projekte[i].PROJEKTNUMMER
              mR.Jahr = rows_projekte[i].P0_JAHR
              mR.Nummer = rows_projekte[i].P1_NUMMER
              mR.Projektart = rows_projekte[i].P2_ART
              mR.ProjektartKuerzel = rows_projekte[i].PROJEKTART_KUERZEL
              mR.Projektbezeichnung = rows_projekte[i].PROJEKTBEZEICHNUNG
              mR.Excel_Dateiname = rows_projekte[i].EXCELFILENAME
              mR.Suche_Schluesselwort = rows_projekte[i].SUCHE_SCHLUESSELWORT
                            
              console.log(mR)
              data_mR.push(mR)              
          }
          sqliteSYNC.close()
          resolve(data_mR)
        }
    })
}

function getAllProjekte(db, p_kz_all=1, p_jahr=0, p_projektart=0, p_num=1, p_art_id=1)
{
  console.log('Inside getAllProjekte');
  
  return new Promise(function(resolve, reject)
  {            
    var mR = {}  
    var data_mR = []
    let sql
  
    if (p_kz_all == 1)
    {
      console.log('p0 --------------------------------------')
      sql = 'SELECT * FROM v_projekte'
    }
    else
    {
        if (p_jahr == 0)
        {
          if (p_projektart == 0)
          {
            console.log('p1 --------------------------------------')
            sql = 'SELECT * FROM v_projekte'
          }
          else
          {
            console.log('p2 --------------------------------------')
            sql = 'SELECT * FROM v_projekte WHERE PROJEKTART_UID = ' + p_projektart
          }
        }
        else
        {
          if (p_projektart == 0)
          {
            console.log('p3 --------------------------------------')
            sql = 'SELECT * FROM v_projekte WHERE P0_JAHR = ' + parseInt(p_jahr)
          }
          else
          {
            console.log('p4 --------------------------------------')
            sql = 'SELECT * FROM v_projekte WHERE P0_JAHR = ' + parseInt(p_jahr) + ' AND PROJEKTART_UID = ' + p_projektart
          }
        }
    }
              
    db.all(sql, [], (err, rows) => {
  
      if (err) {
        console.log('db error: ' + err)
      }
  
      rows.forEach((row) => 
      {                                    
          mR = {};

          mR._dynamicContent_ = '<div class="projektEntry" id="' + row.UID + '">' +                               
                                    getDatarowDocHTML(' <span class="label_projektprojektart">' + row.PROJEKTART_KUERZEL + '</span>' + row.PROJEKTNUMMER,row.PROJEKTBEZEICHNUNG,'titel') +
                                    '<div class="excelIconProjekt" id="'+ String(row.UID) +'" data-projektartKuerzel="'+ String(row.PROJEKTART_KUERZEL) +'" data-projektnum="'+ String(row.PROJEKTNUMMER) +'" data-projektbez="'+ String(row.PROJEKTBEZEICHNUNG) +'">' +
                                        '<img src="./src/images/excelIcon.png" title="'+ String(row.EXCELFILENAME) +' öffnen" width="20px" height="20px">' +                                     
                                    '</div>' +   
                                    '<div class="folderIconProjekt" id="'+ String(row.PROJEKTNUMMER) +'" data-projektbezeichnung="'+ String(row.PROJEKTBEZEICHNUNG) +'" data-projektart_kuerzel="'+ String(row.PROJEKTART_KUERZEL) +'">' +                       
                                        '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-folder2-open" viewBox="0 0 16 16">' +
                                          '<path d="M1 3.5A1.5 1.5 0 0 1 2.5 2h2.764c.958 0 1.76.56 2.311 1.184C7.985 3.648 8.48 4 9 4h4.5A1.5 1.5 0 0 1 15 5.5v.64c.57.265.94.876.856 1.546l-.64 5.124A2.5 2.5 0 0 1 12.733 15H3.266a2.5 2.5 0 0 1-2.481-2.19l-.64-5.124A1.5 1.5 0 0 1 1 6.14V3.5zM2 6h12v-.5a.5.5 0 0 0-.5-.5H9c-.964 0-1.71-.629-2.174-1.154C6.374 3.334 5.82 3 5.264 3H2.5a.5.5 0 0 0-.5.5V6zm-.367 1a.5.5 0 0 0-.496.562l.64 5.124A1.5 1.5 0 0 0 3.266 14h9.468a1.5 1.5 0 0 0 1.489-1.314l.64-5.124A.5.5 0 0 0 14.367 7H1.633z"></path>' +
                                        '</svg>' +                  
                                    '</div>' +    
                              '</div>'
          mR.UID = row.UID
          mR.Projektnummer = row.PROJEKTNUMMER
          mR.Jahr = row.P0_JAHR
          mR.Nummer = row.P1_NUMMER
          mR.Projektart = row.P2_ART
          mR.ProjektartKuerzel = row.PROJEKTART_KUERZEL
          mR.Projektbezeichnung = row.PROJEKTBEZEICHNUNG
          mR.Excel_Dateiname = row.EXCELFILENAME
          mR.Suche_Schluesselwort = row.SUCHE_SCHLUESSELWORT
                        
          console.log(mR)
          data_mR.push(mR)                

        })
      
        console.log('anzahl: ' + data_mR.length)
      
        resolve(data_mR)
      })
    })   

}

function getAllOfferte(db, p_kz_all=1, p_kv_jahr=0, p_kv_num=1,  p_variant_id=1, p_kz_offiziell=1)
{
  //console.log('Inside getAllOfferte variant_Id: ' + p_variant_id)

  // nur KVs mit Rechnungen
  // SELECT * FROM v_offerte v WHERE KV_2_TEIL = 1 AND KV_4_AUFSTELLUNG = 1 AND KZ_OFFIZIELL = 1 AND EXISTS (SELECT 1 FROM offert o WHERE o.KV_0_JAHR = v.KV_0_JAHR AND o.KV_1_NUMMER = v.KV_1_NUMMER AND o.KV_3_VARIANTE IN (3,4))

  return new Promise(function(resolve, reject)
  { 
    var mR = {}
    var data_mR = [];

    let sql

      if (p_kz_all == 1)
      {
        if (p_variant_id != 1)
        {
          //sql = 'SELECT * FROM v_offerte v WHERE KV_3_VARIANTE IN (3,4) AND KZ_OFFIZIELL = 1 AND EXISTS (SELECT 1 FROM offert o WHERE o.KV_0_JAHR = v.KV_0_JAHR AND o.KV_1_NUMMER = v.KV_1_NUMMER AND o.KV_3_VARIANTE IN (3,4))'

          sql = 'SELECT * FROM v_offerte v WHERE KV_3_VARIANTE = ' + p_variant_id + ' AND KZ_OFFIZIELL = 1 AND EXISTS (SELECT 1 FROM offert o WHERE o.KV_0_JAHR = v.KV_0_JAHR AND o.KV_1_NUMMER = v.KV_1_NUMMER AND o.KV_3_VARIANTE = ' + p_variant_id + ')'
        }
        else
        {

          if (p_kv_jahr == 0)
          {
            sql = 'SELECT * FROM v_offerte WHERE KV_2_TEIL = 1 AND KV_4_AUFSTELLUNG = 1 AND KZ_OFFIZIELL = 1 ORDER BY KV_0_JAHR DESC, KV_1_NUMMER DESC' // AND KV_3_VARIANTE = ' + p_variant_id 
          }
          else
          {
            sql = 'SELECT * FROM v_offerte WHERE KV_2_TEIL = 1 AND KV_4_AUFSTELLUNG = 1 AND KZ_OFFIZIELL = 1 AND KV_0_JAHR = ' + p_kv_jahr + ' ORDER BY KV_0_JAHR DESC, KV_1_NUMMER DESC'
          }

        }



      }
      else
      {
        sql = 'SELECT * FROM v_offerte_ab WHERE KV_3_VARIANTE = ' + p_variant_id +
                                          ' AND KV_0_JAHR = ' + p_kv_jahr + 
                                          ' AND KV_1_NUMMER = ' + p_kv_num 
                                         // ' AND KZ_OFFIZIELL = ' + p_kz_offiziell

        sql += ' ORDER BY KV_0_JAHR DESC, KV_1_NUMMER DESC, KV_2_TEIL ASC, KV_4_AUFSTELLUNG ASC'
      }

      //console.log(sql)

      db.all(sql, [], (err, rows) => 
      {  
          if (err) 
          {
            console.log('db error: ' + err)
          }
      
          s=0
          rows.forEach((row) => 
          {
            mR = {};

            mR.Excel_Filename = row.IMPORT_EXCELFILENAME
            mR.RechnungsNr = row.RECHNUNGSNR

            mR._actions_ = '<a id="a_action_icon_preview" class="navEntry_preview_offert_' + row.UID +'" data-uid="'+row.UID+'" id="open-offertPreviewWindow-button" href="#">' +
                              '<div class="action_icon_preview">' +
                                '<svg width="0.7em" height="0.7em" viewBox="0 0 16 16" class="bi bi-search" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                  '<path fill-rule="evenodd" d="M10.442 10.442a1 1 0 0 1 1.415 0l3.85 3.85a1 1 0 0 1-1.414 1.415l-3.85-3.85a1 1 0 0 1 0-1.415z"/>' +
                                  '<path fill-rule="evenodd" d="M6.5 12a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM13 6.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z"/>' +
                                '</svg>' +
                              '</div>' +
                              '</a>' +
                              '<a id="a_action_icon_edit" class="navEntry_add_offert_pos_' + row.UID +'" id="open-offert-zuschnitt-window-button" href="#">' +
                              '<div class="action_icon_edit">' +
                                '<svg class="bi bi-pencil" width="0.7em" height="0.7em" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                  '<path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"/>' +
                                  '<path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"/>' +
                                '</svg>' +
                              '</div>' +
                              '</a>' +                              
                              '<a id="a_action_icon_edit" class="navEntry_edit_offert_' + row.UID +'" id="open-offertindow-button" href="#">' +
                              '<div class="action_icon_edit">' +
                                '<svg class="bi bi-pencil" width="0.7em" height="0.7em" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                  '<path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"/>' +
                                  '<path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"/>' +
                                '</svg>' +
                              '</div>' +
                              '</a>' +
                              '<a class="navEntry_delete_offert_' + row.UID +'" data-uid='+ row.UID +' id="delete-offert-button" href="#">' +
                              '<div class="action_icon_delete">' +
                              '<svg class="bi bi-trash" width="0.7em" height="0.7em" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                  '<path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>' +
                                  '<path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>' +
                              '</svg>' +                       
                              '</div>' +
                            '</a>';
            

            if (p_kz_all == 1)
            { 

              if (String(row.IMPORT_EXCELFILENAME).startsWith('KV'))
              {
                pName = String(row.IMPORT_EXCELFILENAME).slice(8, 43)
              }
              else
              {
                pName = String(row.IMPORT_EXCELFILENAME).slice(5, 40)
              }

              if (row.KONTAKT_FIRMA != "")
              {
                excelkvText = String(row.KV_NUMMER).slice(0,11) + ' - ' + String(row.KONTAKT_FIRMA)
              }
              else
              {
                excelkvText = String(row.KV_NUMMER).slice(0,11) + ' - ' + String(row.KONTAKT_NACHNAME)
              }
              

              if (String(excelkvText).length > 32)
              {
                excelkvText = String(excelkvText).substr(0,32) + "\u2026"
              }
              
              str_excelAText = ''
              str_excelBText = ''

              if (s == 0)
              {
                  str_excelAText = '<span class="excelIconAText">A</span>'
                  str_excelBText = '<span class="excelIconBText">B</span>'
              }


              mR._dynamicContent_ = '<div class="offertEntry">' +    
                                        '<input type="hidden" id="hiddenOffertUID" value=' + row.UID + ' />' +
                                        '<div class="excelIcon" id="'+ String(row.KV_NUMMER).slice(0,6) +'" data-nachname="' + row.KONTAKT_NACHNAME + '" data-kundennummer="' + row.KONTAKT_KUNDENNUMMER + '" data-filename="' + row.IMPORT_EXCELFILENAME + '">' +
                                            str_excelAText + 
                                            '<img src="./src/images/excelIcon.png" title="'+ String(row.IMPORT_EXCELFILENAME) +' öffnen" width="20px">' +
                                           // '<span class="excelIconAText">A</span>' +
                                        '</div>' +
                                        getDatarowDocHTML('<p class="excel_offert_kv">' + excelkvText + '</p><p class="excel_offert_titel">' + pName + '</p>','','offert_titel') +  
                                        '<div class="excelIconB" id="'+ String(row.KV_NUMMER).slice(0,6) +'" data-nachname="' + row.KONTAKT_NACHNAME + '" data-kundennummer="' + row.KONTAKT_KUNDENNUMMER + '" data-filename="' + String(row.IMPORT_EXCELFILENAME).replace('KV ','') + '">' +
                                            str_excelBText + 
                                          '<img src="./src/images/excelIcon.png" title="'+ String(row.IMPORT_EXCELFILENAME) +' öffnen" width="20px">' +
                                          // '<span class="excelIconBText">B</span>' +
                                        '</div>' +   
                                        '<div class="folderIcon" id="'+ String(row.KV_NUMMER).slice(0,6) +'">' +                       
                                          '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" class="bi bi-folder2-open" viewBox="0 0 16 16">' +
                                            '<path d="M1 3.5A1.5 1.5 0 0 1 2.5 2h2.764c.958 0 1.76.56 2.311 1.184C7.985 3.648 8.48 4 9 4h4.5A1.5 1.5 0 0 1 15 5.5v.64c.57.265.94.876.856 1.546l-.64 5.124A2.5 2.5 0 0 1 12.733 15H3.266a2.5 2.5 0 0 1-2.481-2.19l-.64-5.124A1.5 1.5 0 0 1 1 6.14V3.5zM2 6h12v-.5a.5.5 0 0 0-.5-.5H9c-.964 0-1.71-.629-2.174-1.154C6.374 3.334 5.82 3 5.264 3H2.5a.5.5 0 0 0-.5.5V6zm-.367 1a.5.5 0 0 0-.496.562l.64 5.124A1.5 1.5 0 0 0 3.266 14h9.468a1.5 1.5 0 0 0 1.489-1.314l.64-5.124A.5.5 0 0 0 14.367 7H1.633z"></path>' +
                                          '</svg>' +                  
                                        '</div>' +                      
                                        '<div class="offertCount">' +
                                            '<div class="labelOffertCount">' +
                                               row.ANZAHL_TEILE + 
                                            '</div>' +
                                            '<div class="labelOffertIcon">' +
                                                '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-files" viewBox="0 0 16 16">' +
                                                  '<path d="M13 0H6a2 2 0 0 0-2 2 2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2 2 2 0 0 0 2-2V2a2 2 0 0 0-2-2zm0 13V4a2 2 0 0 0-2-2H5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1zM3 4a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4z"/>' +
                                                  '</svg>' +
                                            '</div>' +     
                                        '</div>' +
                                  '</div>'

               mR.KV_Nummer_B = ''
            }
            else
            {
              kvNummer = String(row.KV_NUMMER).split('/')

              if (kvNummer.length > 3)
              {

                  aufstellung = ' / ' + String(row.KV_4_AUFSTELLUNG)
              }
              else
              {

                  aufstellung = ''
              }

              // wenn offiziell 0 und uid_b leer dann ist nur inoffiziell vorhanden 
              if (row.KZ_OFFIZIELL == 0 && row.UID_B == null)
              {
                  mR._dynamicContent_ = '<div class="offertVariantEntryEmpty"></div>'
                  mR.KV_Nummer_B = '<div class="offertVariantEntry" id="' + row.UID + '">' +  
                                      getDatarowDocHTML(String(row.KV_0_JAHR).substring(2,4) + ' ' + String(row.KV_1_NUMMER).padStart(4,'0') + ' / ' + row.VARIANTE_KUERZEL + ' / ' + row.KV_2_TEIL  + aufstellung + ' - B','','offert_titel') +  
                                      //getDatarowDocHTML(String(row.KV_NUMMER_B),'','offert_titel') +                    
                                          '<div class="offertVariantEntryButtonContainer">' + 
                                          '<a id="a_action_icon_preview" class="navEntry_preview_offert_' + row.UID +'" data-uid="'+row.UID+'" id="open-offertPreviewWindow-button" href="#">' +
                                            '<div class="action_icon_preview">' +
                                              '<svg width="0.7em" height="0.7em" viewBox="0 0 16 16" class="bi bi-search" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                                '<path fill-rule="evenodd" d="M10.442 10.442a1 1 0 0 1 1.415 0l3.85 3.85a1 1 0 0 1-1.414 1.415l-3.85-3.85a1 1 0 0 1 0-1.415z"/>' +
                                                '<path fill-rule="evenodd" d="M6.5 12a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM13 6.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z"/>' +
                                              '</svg>' +
                                            '</div> ' +
                                          '</a>' +
                                          '<a id="a_action_icon_edit" class="navEntry_edit_offert_' + row.UID +'" id="open-offertindow-button" href="#">' +
                                            '<div class="action_icon_edit">' +
                                              '<svg class="bi bi-pencil" width="0.7em" height="0.7em" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                                '<path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"/>' +
                                                '<path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"/>' +
                                              '</svg>' +
                                            '</div>' +
                                          '</a>' + // copyIconHtml + 
                                          '<a id="a_action_icon_copy" class="navEntry_copy_offert_' + row.UID +'" id="open-offertindow-button" href="#">' +
                                            '<div class="action_icon_copy">' +
                                                '<svg xmlns="http://www.w3.org/2000/svg" width="0.7em" height="0.7em" fill="currentColor" class="bi bi-layers" viewBox="0 0 16 16">' +
                                                  '<path d="M8.235 1.559a.5.5 0 0 0-.47 0l-7.5 4a.5.5 0 0 0 0 .882L3.188 8 .264 9.559a.5.5 0 0 0 0 .882l7.5 4a.5.5 0 0 0 .47 0l7.5-4a.5.5 0 0 0 0-.882L12.813 8l2.922-1.559a.5.5 0 0 0 0-.882l-7.5-4zm3.515 7.008L14.438 10 8 13.433 1.562 10 4.25 8.567l3.515 1.874a.5.5 0 0 0 .47 0l3.515-1.874zM8 9.433 1.562 6 8 2.567 14.438 6 8 9.433z"/>' +
                                                '</svg>' +
                                            '</div>' +
                                          '</a>'           
                                        '</div>' +
                                      '</div>'
              }
              else
              {
                  mR._dynamicContent_ = '<div class="offertVariantEntry" id="' + row.UID + '">' +   
                                          getDatarowDocHTML(String(row.KV_0_JAHR).substring(2,4) + ' ' + String(row.KV_1_NUMMER).padStart(4,'0') + ' / ' + row.VARIANTE_KUERZEL + ' / ' + row.KV_2_TEIL  + aufstellung + ' - A','','offert_titel') +                                               

                                              '<div class="offertVariantEntryButtonContainer">' + 
                                              '<a id="a_action_icon_preview" class="navEntry_preview_offert_' + row.UID +'" data-uid="'+row.UID+'" id="open-offertPreviewWindow-button" href="#">' +
                                                '<div class="action_icon_preview">' +
                                                  '<svg width="0.7em" height="0.7em" viewBox="0 0 16 16" class="bi bi-search" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                                    '<path fill-rule="evenodd" d="M10.442 10.442a1 1 0 0 1 1.415 0l3.85 3.85a1 1 0 0 1-1.414 1.415l-3.85-3.85a1 1 0 0 1 0-1.415z"/>' +
                                                    '<path fill-rule="evenodd" d="M6.5 12a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM13 6.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z"/>' +
                                                  '</svg>' +
                                                '</div> ' +
                                              '</a>' +
                                              '<a id="a_action_icon_edit" class="navEntry_edit_offert_' + row.UID +'" id="open-offertindow-button" href="#">' +
                                                '<div class="action_icon_edit">' +
                                                  '<svg class="bi bi-pencil" width="0.7em" height="0.7em" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                                    '<path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"/>' +
                                                    '<path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"/>' +
                                                  '</svg>' +
                                                '</div>' +
                                                '</a>' + // copyIconHtml + 
                                                '<a id="a_action_icon_copy" class="navEntry_copy_offert_' + row.UID +'" id="open-offertindow-button" href="#">' +
                                                  '<div class="action_icon_copy">' +
                                                      '<svg xmlns="http://www.w3.org/2000/svg" width="0.7em" height="0.7em" fill="currentColor" class="bi bi-layers" viewBox="0 0 16 16">' +
                                                        '<path d="M8.235 1.559a.5.5 0 0 0-.47 0l-7.5 4a.5.5 0 0 0 0 .882L3.188 8 .264 9.559a.5.5 0 0 0 0 .882l7.5 4a.5.5 0 0 0 .47 0l7.5-4a.5.5 0 0 0 0-.882L12.813 8l2.922-1.559a.5.5 0 0 0 0-.882l-7.5-4zm3.515 7.008L14.438 10 8 13.433 1.562 10 4.25 8.567l3.515 1.874a.5.5 0 0 0 .47 0l3.515-1.874zM8 9.433 1.562 6 8 2.567 14.438 6 8 9.433z"/>' +
                                                      '</svg>' +
                                                  '</div>' +
                                                '</a>'   
                                            '</div>' +
                                          '</div>'

                  if (row.UID_B != null)
                  {
                    mR.KV_Nummer_B = '<div class="offertVariantEntry" id="' + row.UID_B + '">' +   
                                        getDatarowDocHTML(String(row.KV_0_JAHR).substring(2,4) + ' ' + String(row.KV_1_NUMMER).padStart(4,'0') + ' / ' + row.VARIANTE_KUERZEL + ' / ' + row.KV_2_TEIL  + aufstellung + ' - B','','offert_titel') +                                               
    
                                        '<div class="offertVariantEntryButtonContainer">' + 
                                        '<a id="a_action_icon_preview" class="navEntry_preview_offert_' + row.UID_B +'" data-uid="'+row.UID_B+'" id="open-offertPreviewWindow-button" href="#">' +
                                          '<div class="action_icon_preview">' +
                                            '<svg width="0.7em" height="0.7em" viewBox="0 0 16 16" class="bi bi-search" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                              '<path fill-rule="evenodd" d="M10.442 10.442a1 1 0 0 1 1.415 0l3.85 3.85a1 1 0 0 1-1.414 1.415l-3.85-3.85a1 1 0 0 1 0-1.415z"/>' +
                                              '<path fill-rule="evenodd" d="M6.5 12a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM13 6.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z"/>' +
                                            '</svg>' +
                                          '</div> ' +
                                        '</a>' +
                                        '<a id="a_action_icon_edit" class="navEntry_edit_offert_' + row.UID_B +'" id="open-offertindow-button" href="#">' +
                                          '<div class="action_icon_edit">' +
                                            '<svg class="bi bi-pencil" width="0.7em" height="0.7em" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                              '<path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"/>' +
                                              '<path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"/>' +
                                            '</svg>' +
                                          '</div>' +
                                          '</a>' + // copyIconHtml_B + 
                                          '<a id="a_action_icon_copy" class="navEntry_copy_offert_' + row.UID_B +'" id="open-offertindow-button" href="#">' +
                                            '<div class="action_icon_copy">' +
                                                '<svg xmlns="http://www.w3.org/2000/svg" width="0.7em" height="0.7em" fill="currentColor" class="bi bi-layers" viewBox="0 0 16 16">' +
                                                  '<path d="M8.235 1.559a.5.5 0 0 0-.47 0l-7.5 4a.5.5 0 0 0 0 .882L3.188 8 .264 9.559a.5.5 0 0 0 0 .882l7.5 4a.5.5 0 0 0 .47 0l7.5-4a.5.5 0 0 0 0-.882L12.813 8l2.922-1.559a.5.5 0 0 0 0-.882l-7.5-4zm3.515 7.008L14.438 10 8 13.433 1.562 10 4.25 8.567l3.515 1.874a.5.5 0 0 0 .47 0l3.515-1.874zM8 9.433 1.562 6 8 2.567 14.438 6 8 9.433z"/>' +
                                                '</svg>' +
                                            '</div>' +
                                          '</a>'    
                                      '</div>' +
                                    '</div>'
                  }
                  else
                  {
                    mR.KV_Nummer_B = '<div class="offertVariantEntryEmpty"></div>'
                  }
            
              }

            }


            mR.UID = row.UID;
            mR.UID_B = row.UID_B;
            mR.KV_Nummer = row.KV_NUMMER;
            mR.Excel_Filename = row.IMPORT_EXCELFILENAME;

            mR.Suche_Schluesselwort = row.SUCHE_SCHLUESSELWORT

            //mR.KV_Nummer_B = row.KV_NUMMER;
            mR.KV_0_Jahr = row.KV_0_JAHR;
            mR.KV_1_Nummer = row.KV_1_NUMMER;
            mR.AustellungsDatum = row.AUSTELLUNGSDATUM;
            mR.Kontakt = row.FK_KONTAKT_UID;
            mR.Betreff = row.BETREFF;
            mR.Anfrage_Datum = row.ANFRAGE_DATUM;
            mR.Anfrage_Art = row.ANFRAGE_ART;
            mR.fruehest_moegliche_Umsetzung = row.FRUEHEST_MOEGLICHE_UMSETZUNG;
            mR.geplante_Umsetzung = row.GEPLANTE_UMSETZUNG;
            mR.geplante_Fertigstellung = row.GEPLANTE_FERTIGSTELLUNG;
            // mR.Summe_Arbeitsaufwand = row.SUMME_ARBEITSAUFWAND;
            // mR.Summe_Materialaufwand = row.SUMME_MATERIALAUFWAND;
            mR.Anzahl_Arbeit_Pos = row.ANZAHL_ARBEIT_POS;
            mR.Summe_Arbeit_Stunden = row.SUMME_ARBEIT_STUNDEN;
            mR.Summe_Arbeit_Betrag = row.SUMME_ARBEIT_BETRAG;
            mR.Anzahl_Material_Pos = row.ANZAHL_MATERIAL_POS;
            mR.Summe_Material_Betrag = row.SUMME_MATERIAL_VERKAUFSPREIS;
            mR.Summe = row.SUMME;

            mR.Kontakt_Firma = row.KONTAKT_FIRMA
            mR.Kontakt_Vorname = row.KONTAKT_VORNAME
            mR.Kontakt_Nachname = row.KONTAKT_NACHNAME
            //mR.FK_Kontakt_Name = row.KONTAKT_NAME
            mR.Kontakt_Kundennummer = row.KONTAKT_KUNDENNUMMER
            mR.Kontakt_GoogleGUID = row.KONTAKT_GOOGLEGUID
            mR.Referenz = row.REFERENZ
            mR.Kontakt_Strasse = row.KONTAKT_STRASSE
            mR.Kontakt_Ort = row.KONTAKT_ORT
            mR.Kontakt_Email = row.KONTAKT_EMAIL

            mR.FK_OFFERTKOPIE_UID = row.FK_OFFERTKOPIE_UID
            mR.Kopie_KVNummer = row.KOPIE_KVNUMMER

            mR.Erstellt_Am = row.ERSTELLT_AM
            mR.Geaendert_Am = row.GEAENDERT_AM
  
            //console.log(mR);
            data_mR.push(mR);    


            $(document).on("click",'.navEntry_preview_offert_'+row.UID, function(e) 
            {                          
              var offertUID = row.UID
          
              console.log('index.js -- ipcRenderer.send -- fill-preview-offert-window ' + offertUID)              
              
              ipcRenderer.send('fill-preview-offert-window', [offertUID,row.KV_NUMMER])
              ipcRenderer.send('open-preview-offert-window','');      

              var options = {
                silent: false,
                printBackground: false,
                color: false,
                margin: {
                    marginType: 'printableArea'
                },
                landscape: false,
                pagesPerSheet: 1,
                collate: false,
                copies: 1,
                header: 'Header of the Page',
                footer: 'Footer of the Page'
            }

              let win = BrowserWindow.getFocusedWindow();

            //   win.webContents.print(options, (success, failureReason) => {
            //     if (!success) console.log(failureReason);
          
            //     console.log('Print Initiated');
            // });
        

              // win.webContents.printToPDF(pdf_options).then(data => {
              //     fs.writeFile(pdf_filepath, data, function (err) {
              //         if (err) {
              //             console.log(err);
              //         } else {
              //             console.log('PDF Generated Successfully');

              //             // load pdf file into window


              //             alert('pdf')
              //         }
              //     });
              // }).catch(error => {
              //     console.log(error)
              // });

            
              e.stopImmediatePropagation();
                                                     
            });      

            if (row.UID_B != null)
            {
              $(document).on("click",'.navEntry_copy_offert_'+row.UID_B, function(e) 
              {                          
                var offertUID = row.UID_B
                //alert('copy: ' + offertUID)
            
                console.log('index.js -- ipcRenderer.send -- copy-offert ' + offertUID)              
                              
                ipcRenderer.send('open-offert-window','')
                ipcRenderer.send('fill-edit-offert-window', [offertUID, 1])
  
                setTimeout(function () 
                {
                  console.log('page is loaded and 1 seconds has passed - fill-edit-offert-window-sum');   
                  ipcRenderer.send('fill-edit-offert-window-sum', [offertUID])
                }, 1500);
  
                e.stopImmediatePropagation();
                                                       
              });     
            }
            else
            {
              $(document).on("click",'.navEntry_copy_offert_'+row.UID, function(e) 
              {                          
                var offertUID = row.UID
                //alert('copy: ' + offertUID)
            
                console.log('index.js -- ipcRenderer.send -- copy-offert ' + offertUID)              
                              
                ipcRenderer.send('open-offert-window','')
                ipcRenderer.send('fill-edit-offert-window', [offertUID, 1])
  
                setTimeout(function () 
                {
                  console.log('page is loaded and 1 seconds has passed - fill-edit-offert-window-sum');   
                  ipcRenderer.send('fill-edit-offert-window-sum', [offertUID])
                }, 1500);
  
                e.stopImmediatePropagation();
                                                       
              });   
            }
                
            
               
            

            $(document).on("click",'.navEntry_add_offert_pos_'+row.UID, function(e) 
            {                          
              var offertUID = row.UID
          
              console.log('index.js -- ipcRenderer.send -- add-offert-pos ' + offertUID)              
                            
              ipcRenderer.send('open-offert-zuschnitt-window','');      
              ipcRenderer.send('fill-offert-zuschnitt-window', [offertUID])

              e.stopImmediatePropagation();
                                                     
            });                

       

            $(document).on("click",'.navEntry_edit_offert_'+row.UID, function(e) 
            {                          
              var offertUID = row.UID
          
              //alert('EDIT: ' + offertUID)
              console.log('index.js -- ipcRenderer.send -- fill-edit-offert-window ' + offertUID)              
              
              ipcRenderer.send('open-offert-window','') 
              ipcRenderer.send('fill-edit-offert-window', [offertUID, 0])

              setTimeout(function () 
              {
                console.log('page is loaded and 1 seconds has passed - fill-edit-offert-window-sum');   
                ipcRenderer.send('fill-edit-offert-window-sum', [offertUID])
              }, 1500);

              e.stopImmediatePropagation();
                                                     
            });   

            if (row.UID_B != null)
            {
                $(document).on("click",'.navEntry_edit_offert_'+row.UID_B, function(e) 
                {                          
                  var offertUID = row.UID_B
              
                  //alert(offertUID)
                  console.log('index.js -- ipcRenderer.send -- fill-edit-offert-window ' + offertUID)              
                  
                  ipcRenderer.send('open-offert-window','') 
                  ipcRenderer.send('fill-edit-offert-window', [offertUID, 0])
    
                  setTimeout(function () 
                  {
                    console.log('page is loaded and 1 seconds has passed - fill-edit-offert-window-sum');   
                    ipcRenderer.send('fill-edit-offert-window-sum', [offertUID])
                  }, 1500);
    
                  e.stopImmediatePropagation();
                                                        
                });   

                $(document).on("click",'.navEntry_preview_offert_'+row.UID_B, function(e) 
                {                          
                  var offertUID = row.UID_B
              
                  console.log('index.js -- ipcRenderer.send -- fill-preview-offert-window ' + offertUID)              
                  
                  ipcRenderer.send('fill-preview-offert-window', [offertUID, row.KV_NUMMER])
                  ipcRenderer.send('open-preview-offert-window','');      
    
                
                  e.stopImmediatePropagation();
                                                         
                });     
            }

            s++
          })

          //console.log('anzahl: ' + data_mR.length);
        
          resolve(data_mR);          
      })
})

}

function getAllDokumente(db, p_dokument_art)
{
  console.log('Inside getAllDokumente');

  return new Promise(function(resolve, reject)
  {            
    var mR = {};
    var o_pos = {};

    var data_o_pos = [];
    var data_mR = [];
  
    let sql = 'SELECT * FROM v_dokumente'

    if (p_dokument_art == 0)
    {
      sql = 'SELECT * FROM v_dokumente';
    }
    else
    {
      sql = 'SELECT * FROM v_dokumente WHERE FK_DOKUMENTENART_UID = ' + p_dokument_art;
    }      
              
    db.all(sql, [], (err, rows) => {
  
      if (err) {
        console.log('db error: ' + err)
      }
  
      rows.forEach((row) => 
      {

          var addSrc =  '<a id="a_action_icon_add_position" class="navEntry_addpos_document_' + row.UID +'" id="add-posiiton-button" href="#">' +
                          '<div class="action_icon_show_dok">' +                          
                            '<svg width="0.7em" height="0.7em" viewBox="0 0 16 16" class="bi bi-clipboard-plus" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                              '<path fill-rule="evenodd" d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1v-1z"/>' +
                              '<path fill-rule="evenodd" d="M9.5 1h-3a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h3a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5zm-3-1A1.5 1.5 0 0 0 5 1.5v1A1.5 1.5 0 0 0 6.5 4h3A1.5 1.5 0 0 0 11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3zM8 7a.5.5 0 0 1 .5.5V9H10a.5.5 0 0 1 0 1H8.5v1.5a.5.5 0 0 1-1 0V10H6a.5.5 0 0 1 0-1h1.5V7.5A.5.5 0 0 1 8 7z"/>' +
                            '</svg>' +
                          '</div>' +
                          '</a>'

          var downloadSrc = '<a id="a_action_icon_download" class="navEntry_download_document_' + row.UID +'" id="download-attachment-button" href="#">' +
                              '<div class="action_icon_show_dok">' +                          
                                '<svg width="0.7em" height="0.7em" viewBox="0 0 16 16" class="bi bi-download" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                    '<path fill-rule="evenodd" d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>' +
                                    '<path fill-rule="evenodd" d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3z"/>' +
                                '</svg>' +
                              '</div>' +
                              '</a>'
                              
            var showSrc = '<a id="a_action_icon_show" class="navEntry_show_document_' + row.UID +'" id="show-attachment-button" href="#">' +
                          '<div class="action_icon_show_dok">' +
                            '<svg width="0.7em" height="0.7em" viewBox="0 0 16 16" class="bi bi-search" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                                '<path fill-rule="evenodd" d="M10.442 10.442a1 1 0 0 1 1.415 0l3.85 3.85a1 1 0 0 1-1.414 1.415l-3.85-3.85a1 1 0 0 1 0-1.415z"/>' +
                                '<path fill-rule="evenodd" d="M6.5 12a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM13 6.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z"/>' +
                            '</svg>' +
                          '</div>' +
                          '</a>' 

            var editSrc = '<a id="a_action_icon_edit" class="navEntry_edit_document_' + row.UID +'" id="open-documentwindow-button" href="#">' +
                          '<div class="action_icon_edit_dok">' +
                            '<svg class="bi bi-pencil" width="0.7em" height="0.7em" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                              '<path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"/>' +
                              '<path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"/>' +
                            '</svg>' +
                            '</div>' +
                            '</a>' 

            var deleteSrc = '<a class="navEntry_delete_document_' + row.UID +'" data-uid='+ row.UID +'  data-name='+ row.NAME +' id="delete-document-button" href="#">' +
                            '<div class="action_icon_delete_dok">' +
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
          
          icon_dokart = ''
          switch(row.FK_DOKUMENTENART_UID)
          {
            case 2:
            icon_dokart = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-images" viewBox="0 0 16 16">' +
                            '<path d="M4.502 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z"/>' +
                            '<path d="M14.002 13a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2V5A2 2 0 0 1 2 3a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v8a2 2 0 0 1-1.998 2zM14 2H4a1 1 0 0 0-1 1h9.002a2 2 0 0 1 2 2v7A1 1 0 0 0 15 11V3a1 1 0 0 0-1-1zM2.002 4a1 1 0 0 0-1 1v8l2.646-2.354a.5.5 0 0 1 .63-.062l2.66 1.773 3.71-3.71a.5.5 0 0 1 .577-.094l1.777 1.947V5a1 1 0 0 0-1-1h-10z"/>' +
                          '</svg>'
                          break

            case 1:     
            icon_dokart = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-receipt-cutoff" viewBox="0 0 16 16">' +
                            '<path d="M3 4.5a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5zm0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5zm0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5zm0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5zm0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5zM11.5 4a.5.5 0 0 0 0 1h1a.5.5 0 0 0 0-1h-1zm0 2a.5.5 0 0 0 0 1h1a.5.5 0 0 0 0-1h-1zm0 2a.5.5 0 0 0 0 1h1a.5.5 0 0 0 0-1h-1zm0 2a.5.5 0 0 0 0 1h1a.5.5 0 0 0 0-1h-1zm0 2a.5.5 0 0 0 0 1h1a.5.5 0 0 0 0-1h-1z"/>' +
                            '<path d="M2.354.646a.5.5 0 0 0-.801.13l-.5 1A.5.5 0 0 0 1 2v13H.5a.5.5 0 0 0 0 1h15a.5.5 0 0 0 0-1H15V2a.5.5 0 0 0-.053-.224l-.5-1a.5.5 0 0 0-.8-.13L13 1.293l-.646-.647a.5.5 0 0 0-.708 0L11 1.293l-.646-.647a.5.5 0 0 0-.708 0L9 1.293 8.354.646a.5.5 0 0 0-.708 0L7 1.293 6.354.646a.5.5 0 0 0-.708 0L5 1.293 4.354.646a.5.5 0 0 0-.708 0L3 1.293 2.354.646zm-.217 1.198l.51.51a.5.5 0 0 0 .707 0L4 1.707l.646.647a.5.5 0 0 0 .708 0L6 1.707l.646.647a.5.5 0 0 0 .708 0L8 1.707l.646.647a.5.5 0 0 0 .708 0L10 1.707l.646.647a.5.5 0 0 0 .708 0L12 1.707l.646.647a.5.5 0 0 0 .708 0l.509-.51.137.274V15H2V2.118l.137-.274z"/>' +
                          '</svg>'
                          break         
                          
            case 3:     
            icon_dokart = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-house" viewBox="0 0 16 16">' +
                            '<path fill-rule="evenodd" d="M2 13.5V7h1v6.5a.5.5 0 0 0 .5.5h9a.5.5 0 0 0 .5-.5V7h1v6.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 13.5zm11-11V6l-2-2V2.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5z"/>' +
                            '<path fill-rule="evenodd" d="M7.293 1.5a1 1 0 0 1 1.414 0l6.647 6.646a.5.5 0 0 1-.708.708L8 2.207 1.354 8.854a.5.5 0 1 1-.708-.708L7.293 1.5z"/>' +
                          '</svg>'
                          break        
                          
            case 4:     
            icon_dokart = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-building" viewBox="0 0 16 16">' +
                            '<path fill-rule="evenodd" d="M14.763.075A.5.5 0 0 1 15 .5v15a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5V14h-1v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V10a.5.5 0 0 1 .342-.474L6 7.64V4.5a.5.5 0 0 1 .276-.447l8-4a.5.5 0 0 1 .487.022zM6 8.694L1 10.36V15h5V8.694zM7 15h2v-1.5a.5.5 0 0 1 .5-.5h2a.5.5 0 0 1 .5.5V15h2V1.309l-7 3.5V15z"/>' +
                            '<path d="M2 11h1v1H2v-1zm2 0h1v1H4v-1zm-2 2h1v1H2v-1zm2 0h1v1H4v-1zm4-4h1v1H8V9zm2 0h1v1h-1V9zm-2 2h1v1H8v-1zm2 0h1v1h-1v-1zm2-2h1v1h-1V9zm0 2h1v1h-1v-1zM8 7h1v1H8V7zm2 0h1v1h-1V7zm2 0h1v1h-1V7zM8 5h1v1H8V5zm2 0h1v1h-1V5zm2 0h1v1h-1V5zm0-2h1v1h-1V3z"/>' +
                          '</svg>'
                          break                                
          }

          icon_rechnungsbetrag =  '<span class="inline_value">€ ' + (Math.round(row.RECHNUNGSBETRAG * 100) / 100).toFixed(2) + '</span>' +
                                  '<div class="inline_icon">' +
                                    '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-cash" viewBox="0 0 16 16">' +
                                      '<path d="M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>' +
                                      '<path d="M0 4a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1V4zm3 0a2 2 0 0 1-2 2v4a2 2 0 0 1 2 2h10a2 2 0 0 1 2-2V6a2 2 0 0 1-2-2H3z"/>' +
                                    '</svg>' +
                                  '</div>' 
                                  
                                  
          
          icon_summePos =   '<span class="inline_value">€ ' + (Math.round(row.SUMME_POSITIONEN * 100) / 100).toFixed(2) + '</span>' +
                            '<div class="inline_icon">' +
                              '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-cash" viewBox="0 0 16 16">' +
                                '<path d="M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>' +
                                '<path d="M0 4a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1V4zm3 0a2 2 0 0 1-2 2v4a2 2 0 0 1 2 2h10a2 2 0 0 1 2-2V6a2 2 0 0 1-2-2H3z"/>' +
                              '</svg>' +
                            '</div>' 

          icon_anzahlPos = '<div class="inline_icon">' +
                              '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-diagram-3-fill" viewBox="0 0 16 16">' +
                              '<path fill-rule="evenodd" d="M6 3.5A1.5 1.5 0 0 1 7.5 2h1A1.5 1.5 0 0 1 10 3.5v1A1.5 1.5 0 0 1 8.5 6v1H14a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-1 0V8h-5v.5a.5.5 0 0 1-1 0V8h-5v.5a.5.5 0 0 1-1 0v-1A.5.5 0 0 1 2 7h5.5V6A1.5 1.5 0 0 1 6 4.5v-1zm-6 8A1.5 1.5 0 0 1 1.5 10h1A1.5 1.5 0 0 1 4 11.5v1A1.5 1.5 0 0 1 2.5 14h-1A1.5 1.5 0 0 1 0 12.5v-1zm6 0A1.5 1.5 0 0 1 7.5 10h1a1.5 1.5 0 0 1 1.5 1.5v1A1.5 1.5 0 0 1 8.5 14h-1A1.5 1.5 0 0 1 6 12.5v-1zm6 0a1.5 1.5 0 0 1 1.5-1.5h1a1.5 1.5 0 0 1 1.5 1.5v1a1.5 1.5 0 0 1-1.5 1.5h-1a1.5 1.5 0 0 1-1.5-1.5v-1z"/>' +
                              '</svg>' +
                            '</div>' +
                            '<span class="inline_value">' + row.ANZAHL_POSITIONEN + '</span>' 

                            

          mR.UID = row.UID;
          mR.Dateipfad = row.BLOB_PATH;
          mR.Dateiname2 = row.BLOB_NAME;
          mR.Dateiname = '<div class="dokEntry">' +
                            '<div class="dokEntry_typecolumn">'+mR._actions_+'</div>' +
                            getDatarowDocHTML(row.BELEGKREIS_NAME + ' ' + row.BELEGKREISNUMMER,icon_dokart,'titel') +              
                            //getDatarowDocHTML('Belegkreis',row.BELEGKREIS_NAME) +
                            //getDatarowDocHTML('Kostenstelle',row.KOSTENSTELLE_NAME) +
                            //getDatarowDocHTML('Konto',row.KONTO_NAME) +
                            //getDatarowDocHTML(icon_anzahlPos,icon_summePos,'rechnungsbetrag') +
                            getDatarowDocHTML('',icon_rechnungsbetrag,'rechnungsbetrag') +
                            // getDatarowDocHTML(icon_anzahlPos,row.ANZAHL_POSITIONEN) +
                            // getDatarowDocHTML(icon_rechnungsbetrag,'€ ' + (Math.round(row.RECHNUNGSBETRAG * 100) / 100).toFixed(2),'rechnungsbetrag') +                              
                          '</div>';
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
          mR.Belegkreis = row.BELEGKREIS_NAME;
          mR.IBAN = row.IBAN;
          mR.Kostenstelle = row.KOSTENSTELLE;
          mR.Kostenstelle_Name = row.KOSTENSTELLE_NAME;
          mR.Konto_Name = row.KONTO_NAME;
          mR.Konto_Name2 = row.KONTO_NAME2;
          mR.Offertnummer = row.OFFERTNUMMER;
          mR.Offertnummer2 = row.OFFERTNUMMER2;
          mR.Sonstiges = row.SONSTIGES;
          mR.Art = row.ART;
          mR.Rechnungsnummer = row.RECHNUNGSNUMMER;
          mR.Dokumentenart = row.DOKUMENTEN_ART;
          mR.Kontakt = row.KONTAKT_NAME;
          mR.Anzahl_Positionen = row.ANZAHL_POSITIONEN;

          console.log(mR);
          data_mR.push(mR);
        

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
                          '<div class="action_icon_edit_pos">' +
                            '<svg class="bi bi-pencil" width="0.7em" height="0.7em" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
                              '<path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"/>' +
                              '<path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"/>' +
                            '</svg>' +
                            '</div>' +
                            '</a>' 

            var deleteSrc = '<a class="navEntry_delete_position_' + row.UID +'" data-uid='+ row.UID +'  data-dok-uid='+ row.FK_DOKUMENT_UID +' id="delete-position-button" href="#">' +
                            '<div class="action_icon_delete_pos">' +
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


function getAllBelegkreise(db)
  {
    console.log('Inside getAllBelegkreise');
  
    return new Promise(function(resolve, reject)
    {            
      var mR = {};      
      var data_mR = [];
    
      let sql = 'SELECT * FROM v_belegkreise'
                
      db.all(sql, [], (err, rows) => {
    
        if (err) {
          console.log('db error: ' + err)
        }
    
        rows.forEach((row) => 
        {                                    
            mR = {};
  
            mR._dynamicContent_ = '<div class="belegkreisEntry">' +                                  
                                      getDatarowDocHTML(row.NAME+' - '+row.BESCHREIBUNG + '(' + row.ANZAHL_BUCHUNGEN + ')','','titel') +              
                                      getDatarowDocHTML('Saldo € '+ (Math.round(row.SUMME_BUCHUNGEN * 100) / 100).toFixed(2),'','rechnungsbetragBK') +
                                      //getDatarowDocHTML('Positionen',row.ANZAHL_POSITIONEN) +
                                      // getDatarowDocHTML(icon_rechnungsbetrag,'€ ' + (Math.round(row.RECHNUNGSBETRAG * 100) / 100).toFixed(2),'rechnungsbetrag') +                              
                                '</div>'
            mR.UID = row.UID;
            mR.Name = row.NAME;
            mR.Beschreibung = row.BESCHREIBUNG;      
            mR.Anzahl_Buchungen = row.ANZAHL_BUCHUNGEN;
            mR.Summe_Buchungen = row.SUMME_BUCHUNGEN; 
            mR.Summe_Einnahmen = parseFloat(row.SUMME_EINNAHMEN).toFixed(2);
            mR.Summe_Ausgaben = parseFloat(row.SUMME_AUSGABEN).toFixed(2);
                
            console.log(mR);
            data_mR.push(mR);
  
            
                    
          
  
          });
        
          console.log('anzahl: ' + data_mR.length);
        
          resolve(data_mR);  
        });  
      })        
  
  }  

function getAllBuchungenBelegkreis(db, p_belegkreis_uid)
{
  console.log('Inside getAllBuchungenBelegkreis');
  
  return new Promise(function(resolve, reject)
  {            
    var mR = {};      
    var data_mR = [];
  
    let sql = 'SELECT * FROM v_belegkreis_buchungen WHERE FK_BELEGKREIS_UID = ' + p_belegkreis_uid
              
    db.all(sql, [], (err, rows) => {
  
      if (err) {
        console.log('db error: ' + err)
      }
  
      saldo = 0 
      rows.forEach((row) => 
      {                                    
          mR = {};

          if (parseInt(row.BETRAG) > 0)
          {
            betrag_class = 'pos'
            icon_div = '<div class="buchung_icon">' +
                            '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-arrow-up-right-circle" viewBox="0 0 16 16">' +
                              '<path fill-rule="evenodd" d="M1 8a7 7 0 1 0 14 0A7 7 0 0 0 1 8zm15 0A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM5.854 10.803a.5.5 0 1 1-.708-.707L9.243 6H6.475a.5.5 0 1 1 0-1h3.975a.5.5 0 0 1 .5.5v3.975a.5.5 0 1 1-1 0V6.707l-4.096 4.096z"/>' +
                            '</svg>' +
                        '</div>'
          }
          else
          {
            betrag_class = 'neg'
            icon_div = '<div class="buchung_icon">' +
                          '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-arrow-down-right-circle" viewBox="0 0 16 16">' +
                              '<path fill-rule="evenodd" d="M1 8a7 7 0 1 0 14 0A7 7 0 0 0 1 8zm15 0A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM5.854 5.146a.5.5 0 1 0-.708.708L9.243 9.95H6.475a.5.5 0 1 0 0 1h3.975a.5.5 0 0 0 .5-.5V6.475a.5.5 0 1 0-1 0v2.768L5.854 5.146z"/>' +
                           '</svg>' +
                        '</div>'            
          }

          saldo = parseFloat(saldo) + parseFloat(String(row.BETRAG).replace('.','').replace(',','.'))

          mR._dynamicContent_ = '<div class="belegkreisBuchungEntry">' +       
                                    getDatarowDocHTML(row.KONTONUMMER,'','titel_buchung') +                              
                                    //getDatarowDocHTML(row.BELEGKREIS_JAHR +' - '+row.BELEGKREIS_FORTLNR,'','titel_buchung') +    
                                    getDatarowDocHTML(row.BUCHUNGSDATUM,'','titel_buchung_datum') +   
                                    getDatarowDocHTML(row.VERWENDUNGSZWECK,'','titel_buchung_verwendungszweck') +        
                                    getDatarowDocHTML('€ '+ row.BETRAG + icon_div,'','titel_buchung_betrag_'+betrag_class) +
                                    getDatarowDocHTML('€ '+ parseFloat(saldo).toFixed(2),'','titel_buchung_saldo') + 
                                    //getDatarowDocHTML('€ '+ (Math.round(row.BETRAG * 100) / 100).toFixed(2),'','titel_buchung_betrag_'+betrag_class) +
                                    //getDatarowDocHTML('Positionen',row.ANZAHL_POSITIONEN) +
                                    // getDatarowDocHTML(icon_rechnungsbetrag,'€ ' + (Math.round(row.RECHNUNGSBETRAG * 100) / 100).toFixed(2),'rechnungsbetrag') +                              
                              '</div>'
          mR.UID = row.UID;
          mR.FK_BELEGKREIS_UID = row.FK_BELEGKREIS_UID;
          mR.BUCHUNGSDATUM = row.BUCHUNGSDATUM;   
          mR.BETRAG = row.BETRAG;  
          mR.VERWENDUNGSZWECK = row.VERWENDUNGSZWECK;      
          mR.BELEGKREIS_JAHR = row.BELEGKREIS_JAHR;  
          mR.BELEGKREIS_FORTLNR = row.BELEGKREIS_FORTLNR;  
              
          console.log(mR);
          data_mR.push(mR);

        });
      
        console.log('anzahl: ' + data_mR.length);
      
        resolve(data_mR);  
      });  
    })  
}


function openExcelFile(strFilePath) 
{
  //ipcRenderer.send('open-offert-excel-window','');  

  //shell.openItem(path.join(__dirname, './src/components/windows/test.xlsx'));

  shell.openPath(strFilePath)

}

function openPDFFile(strFilePath) 
{
  shell.openPath(strFilePath)
}

function findByNameOpen(dir, name)
{

  fs.readdir(dir, (err, files) => 
  {
      if (err) 
      {
          throw err;
      }
  
      files.forEach(file => 
      {
          console.log(file)

          if (file.includes(name)) 
          {
              openExcelFile(String(dir) + file)
          }
      })
  })


}

function createDirectory(dirPath)
{
    if (!fs.existsSync(dirPath))
    {
        fs.mkdirSync(dirPath)
    }    
}

function createFileStructureKontakt(folderName)
{
    folderName = folderName

    main_dir = _filepath + "KontaktData\\"+folderName
    pdf_dir = _filepath + "KontaktData\\"+folderName+"\\PDF"
    images_dir = _filepath + "KontaktData\\"+folderName+"\\Bilder"
    rechnungen_dir = _filepath + "KontaktData\\"+folderName+"\\Rechnungen"
    sonstiges_dir = _filepath + "KontaktData\\"+folderName+"\\Sonstiges"
    mails_dir = _filepath + "KontaktData\\"+folderName+"\\Mails"
    verwaltungs_dir = _filepath + "KontaktData\\"+folderName+"\\Verwaltung"

    createDirectory(main_dir)
    createDirectory(pdf_dir)
    createDirectory(images_dir)
    createDirectory(rechnungen_dir)
    createDirectory(sonstiges_dir)
    createDirectory(mails_dir)
    createDirectory(verwaltungs_dir)
}


function refreshProjekteTableDetails(projekt_uid)
{
  sqliteSYNC.connect(dbPath)
  rows = sqliteSYNC.run("SELECT * FROM v_projekte WHERE UID = " + projekt_uid)
        
  $('.projektAktivitaetenRow').remove()

  if (rows.length == 0)
  {
      alert('Fehler!')
  }
  else
  {           

    pencil =  '<span class="editProjektbezeichnung">' +
                    '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-vector-pen" viewBox="0 0 16 16">' +
                      '<path fill-rule="evenodd" d="M10.646.646a.5.5 0 0 1 .708 0l4 4a.5.5 0 0 1 0 .708l-1.902 1.902-.829 3.313a1.5 1.5 0 0 1-1.024 1.073L1.254 14.746 4.358 4.4A1.5 1.5 0 0 1 5.43 3.377l3.313-.828L10.646.646zm-1.8 2.908-3.173.793a.5.5 0 0 0-.358.342l-2.57 8.565 8.567-2.57a.5.5 0 0 0 .34-.357l.794-3.174-3.6-3.6z"></path>' +
                      '<path fill-rule="evenodd" d="M2.832 13.228 8 9a1 1 0 1 0-1-1l-4.228 5.168-.026.086.086-.026z"></path>' +
                    '</svg>' +
               '</span>'

    details_projektTitel = pencil + rows[0].PROJEKTART_KUERZEL + ' ' + rows[0].PROJEKTNUMMER 

    details_projektBezeichnung = rows[0].PROJEKTBEZEICHNUNG

    $('.projektDetailsRow').html(details_projektTitel)
    $('.projektDetailsRowTitle').html(details_projektBezeichnung)    

    conAktivitaet = $('.projektAktivitaetenContainer')
    editIcon = '<svg class="bi bi-pencil" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"></path><path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"></path></svg>'
    deleteIcon = '<svg class="bi bi-trash" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"></path><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"></path></svg>'

    rows_schluesselwort = sqliteSYNC.run("SELECT * FROM v_projekt_schluesselwoerter WHERE PROJEKT_UID = " + projekt_uid)

    if (rows_schluesselwort.length == 0)
    {
        console.log('Keine Schlüsselwörter vorhanden')
    }
    else
    {       
      for (i = 0; i < rows_schluesselwort.length; ++i) 
      {
        //Datum
        //Schlueselwort
        //KZ_HAUPT

        console.log('i: ' + rows_schluesselwort[i].UID)

        if (rows_schluesselwort[i].KZ_HAUPT == 1)
        {
          cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt" checked disabled/>'
          htmlBlockBegin = '<div class="projektAktivitaetenRow projektAktivitaetenRowHaupt" id="' + rows_schluesselwort[i].UID + '">'
        }
        else
        {
          cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt" disabled/>'
          htmlBlockBegin = '<div class="projektAktivitaetenRow" id="' + rows_schluesselwort[i].UID + '">'
        }

        htmlBlock = htmlBlockBegin +
                        '<div class="projektAktivitaetenControlsEdit">' +
                            editIcon +
                        '</div>' +
                        '<div class="projektAktivitaetenControlsDel">' +
                            deleteIcon +
                        '</div>' +                            
                        '<div class="projektAktivitaetenDatum">' +
                            rows_schluesselwort[i].DATUM +
                        '</div>' +
                        '<div class="projektAktivitaetenTitle">' +
                            rows_schluesselwort[i].SCHLUESSELWORT +
                        '</div>' +
                        '<div class="projektAktivitaetenKZHaupt">' +
                           cbHaupt +
                        '</div>' +      
                     '</div>'

        conAktivitaet.append(htmlBlock)

      }
    }

  }   

  sqliteSYNC.close()
}


$(document).on('click','.projektEntry', function (event) 
{
    //$('.offertFormOverlayIndex').css('display','flex')

    $('.projektEntry').each(function(i)
    {
      $(this).removeClass('projektEntrySelected')
    })

    $(this).addClass('projektEntrySelected')
    p_uid = $(this).attr('id')

    console.log('click projektEntry: ' + p_uid)        

    refreshProjekteTableDetails(p_uid)

    $('.p_containerRight').show()
    //$('.offertFormOverlayIndex').css('display','none')
})

$(document).on('change','#selectProjektJahr', function (event) 
{
  var y = $('#selectProjektJahr').find(":selected").val()
  var p = $('input[name="projektArt"]:checked').val()

  console.log('filter y change: ' + y)
  console.log('filter p change: ' + p)

  if (y == 0 && p == 0)
  {
    refreshDataTableProjekt('projektTable',0,1,0,p)   
  }
  else
  {
    refreshDataTableProjekt('projektTable',0,0,y,p)   
  }
})

function refreshProjektTable()
{
  var y = $('#selectProjektJahr').find(":selected").val()
  var p = $('input[name="projektArt"]:checked').val()

  if (y == 0 && p == 0)
  {
    refreshDataTableProjekt('projektTable',0,1,0,p)   
  }
  else
  {
    refreshDataTableProjekt('projektTable',0,0,y,p)   
  }
}

$(document).on('click','input[name="projektArt"]', function (event) 
{
  var y = $('#selectProjektJahr').find(":selected").val()
  var p = $('input[name="projektArt"]:checked').val()

  console.log('filter y change: ' + y)
  console.log('filter p change: ' + p)

  if (y == 0 && p == 0)
  {
    refreshDataTableProjekt('projektTable',0,1,0,p)   
  }
  else
  {
    refreshDataTableProjekt('projektTable',0,0,y,p)   
  }
  
  
})


$(document).on('click','.popoutWindow#kunde', function (event) 
{
  console.log('popout')

  ipcRenderer.send('open-kunden-popoutWindow','')
})


$(document).on('click','#printProjekte', function (event)     
{   
  console.log('click printProjekte')

  ipcRenderer.send('open-projekt-preview-window','')
})

$(document).on('click','.open_kontakt', function (event)     
{   
  kUID = $(this).attr('data-uid')
  kTable = $('#kontaktTable').DataTable()

  console.log('click open kontakt window: ' + kUID)

  sqliteSYNC.connect(dbPath)
  rows_kontakt = sqliteSYNC.run('SELECT * FROM v_kontakte WHERE UID = ?',[kUID])

  if (rows_kontakt.length == 0)
  {
    console.log('Fehler Kein Kontakt gefunden')
  }
  else
  {
    ipcRenderer.send('open-contact-window','')      
    ipcRenderer.send('send-data-to-kunde-window', [rows_kontakt[0]])
  }

  sqliteSYNC.close()

})


$(document).on('click','.box1', function (event)     
{   
  console.log('click box1')
})

$(document).on('click','.box2', function (event)     
{   
  console.log('click box2')
})

$(document).on('click','.box3', function (event)     
{   
  console.log('click box3')
})

$(document).on('click','.box4', function (event)     
{   
  console.log('click box4')
})







  