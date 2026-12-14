// This file is required by the index.html file and will
// be executed in the renderer process for that window.
// No Node.js APIs are available in this process because
// `nodeIntegration` is turned off. Use `preload.js` to
// selectively enable features needed in the rendering
// process.


const path = require('path');

// window.Module = {
//   INITIAL_MEMORY: 268435456,
// onRuntimeInitialized() {
//     console.log("memory:", Module.HEAPU8.buffer.byteLength);
//   }  
// };


const sqlite = require('sqlite3').verbose();
const electron = require('electron')
const {ipcRenderer, Accelerator} = require('electron')
const util    = require('util');
const shell = require('electron').shell;
const ExcelJS = require('exceljs')
const { exec } = require('child_process');

var app = require('@electron/remote'); 
var dialog = app.dialog;
var fs = require('fs');
var fs_extra = require('fs-extra')

var sqliteSYNC = require("./src/js/modules/db/native_sqlite_compat.js")
var moment = require('moment')
require('moment/locale/de')
console.log('moment/locale: ' + moment.locale())
console.log('moment/locales: ' + moment.locales())
//var testGlobal = app.getGlobal('G_filePath')

// moment.updateLocale('en', {
//   weekdaysShort : ["Son", "Mon", "Die", "Mit", "Don", "Fre", "Sam"]
// });

const csv = require('csv-parser');

require('./src/components/objects/kunde')
require('./src/components/objects/kunde_email')
require('./src/components/objects/lieferant')
require('./src/components/objects/dokument')
require('./src/components/objects/offert')
//require('./src/components/windows/offertePreview')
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
  "CF1_T": "Custom Field 1 - Label",
  "CF1_V": "Custom Field 1 - Value",       
  "CF2_T": "Custom Field 2 - Label",
  "CF2_V": "Custom Field 2 - Value",       

  "Organization": "Organization Name",

  "GroupMembership": "Labels",    // Labels von Google zum Auslesen der Kontaktart (Lieferant, Kunde, ...)
  "Name": "Name",                        // kompletter Name mit Pre/suffix
  
  "AdditionalName": "Additional Name",
  "BillingInformation": "Billing Information",
  "Birthday": "Birthday",

  "OrganizationName": "Organization Name",
  "FamilyName": "Last Name",
  "Gender": "Gender",
  "GivenName": "First Name",
  "GivenNameYomi": "Given Name Yomi",
  "NamePrefix": "Name Prefix",
  "NameSuffix": "Name Suffix",

  "Notes": "Notes",

  // complete adresse with street zip city country
  "AddressTypeA1": "Address 1 - Label",
  "AddressA1": "Address 1 - Formatted",
  "CityA1": "Address 1 - City",
  "CountryA1": "Address 1 - Country",
  "ExtendedAddressA1": "Address 1 - Extended Address",
  "PostalCodeA1": "Address 1 - Postal Code",
  "RegionA1": "Address 1 - Region",
  "StreetA1": "Address 1 - Street",

  "AddressTypeA2": "Address 2 - Label",
  "AddressA2": "Address 2 - Formatted",
  "CityA2": "Address 2 - City",
  "CountryA2": "Address 2 - Country",
  "ExtendedAddressA2": "Address 2 - Extended Address",
  "PostalCodeA2": "Address 2 - Postal Code",
  "RegionA2": "Address 2 - Region",
  "StreetA2": "Address 2 - Street",

  "AddressTypeA3": "Address 3 - Label",
  "AddressA3": "Address 3 - Formatted",
  "CityA3": "Address 3 - City",
  "CountryA3": "Address 3 - Country",
  "ExtendedAddressA3": "Address 3 - Extended Address",
  "PostalCodeA3": "Address 3 - Postal Code",
  "RegionA3": "Address 3 - Region",
  "StreetA3": "Address 3 - Street",  

  "AddressTypeA4": "Address 4 - Label",
  "AddressA4": "Address 4 - Formatted",
  "CityA4": "Address 4 - City",
  "CountryA4": "Address 4 - Country",
  "ExtendedAddressA4": "Address 4 - Extended Address",
  "PostalCodeA4": "Address 4 - Postal Code",
  "RegionA4": "Address 4 - Region",
  "StreetA4": "Address 4 - Street",    

  "Email1Type": "E-mail 1 - Label",
  "Email1Value": "E-mail 1 - Value",
  "Email2Type": "E-mail 2 - Label",
  "Email2Value": "E-mail 2 - Value",  
  "Email3Type": "E-mail 3 - Label",
  "Email3Value": "E-mail 3 - Value",  
  "Email4Type": "E-mail 4 - Label",
  "Email4Value": "E-mail 4 - Value",    

  "Phone1Type": "Phone 1 - Label",
  "Phone1Value": "Phone 1 - Value",
  "Phone2Type": "Phone 2 - Label",
  "Phone2Value": "Phone 2 - Value",  
  "Phone3Type": "Phone 3 - Label",
  "Phone3Value": "Phone 3 - Value",
  "Phone4Type": "Phone 3 - Label",
  "Phone4Value": "Phone 3 - Value"
  
}


var data_kundenCSV;

//const _filepath = "C:\\Software\\"
var _filepath = '..\\'

//              ///
//      _DEV_     ///
//              ///
const dbPath = path.resolve(__dirname, './auftraege.db');


//              ///
//      _BUILD_   ///
//              ///
//const dbPath = path.resolve(__dirname, '../auftraege.db');

sqliteSYNC.connect(dbPath)


//window.$ = window.jQuery = require('./src/js/jquery.min.js');
window.$ = window.jQuery = require('./src/js/jquery-3.7.1.js');
//window.$ = window.jQuery = require('./src/js/jquery-1.12.4.min.js');
//window.$ = window.jQuery = require('./src/js/jquery-ui.js');

require('./src/js/menu')
require('./src/js/dialog')
require( 'datatables.net' )( window, $ );

var connectToDB = require('./src/js/modules/db/db.js');
var async_DBMODULE = require('./src/js/modules/db/async_db.js');

const { SSL_OP_EPHEMERAL_RSA } = require('constants');
const { resolve } = require('dns');
const { con } = require("./src/js/modules/db/native_sqlite_compat.js");
const { start } = require('repl');

const BrowserWindow = app.BrowserWindow;
var pdf_filepath = path.join(__dirname, '../print1.pdf'); 
  
console.log('1 connectToDB')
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

ipcRenderer.on('show-Overlay', (event, arg) => 
{
  console.log('--- index.js ON show-Overlay ')

  $('.loadingOverlay').show()
  $('.loadingOverlayText').html('Lade Kontakte...')
})

ipcRenderer.on('draw-table-kunden', (event, arg) => 
{
  console.log('--- index.js ON draw-table-kunden:' + arg)

  setTimeout(function() 
  {

    // $('.loadingOverlay').show()
    // $('.loadingOverlayText').html('Lade Kontakte...')

    refreshDataTable('kontaktTable',0).then(function()
    {
      console.log('refreshDataTable finished.....')
      refreshOverlay()
    
    })

  },1)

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


ipcRenderer.on('show-protokoll-nw', (event, arg) => 
{
  console.log('--- index.js ON show-protokoll-nw UID: ' + arg)

  $('.navEntry_termine').click()
  setTimeout(function() 
  {
    $('.wrapperMenu_entry[id="protokoll"]').click()

    setTimeout(function() 
    {
      // if (wrapperEntry == "protokoll")
      // {
      //   $('.wrapperMenu_entry[id="' + wrapperEntry + '"]').click()
      // }
      
      var t = $("#terminTable").DataTable()
      t.search(arg[2]).draw()
      console.log('----------------SEARCHTEXT gesetzt!')
      
      setTimeout(function()
      {
        $('.terminEntry[id="' + arg[1] + '"]').parent().parent().trigger('click')  
      },50)
      
    },400)      
  },400)    
  
})

ipcRenderer.on('show-termin-nw', (event, arg) => 
{
  console.log('--- index.js ON show-termin-nw UID: ' + arg)
  
  $('.navEntry_termine').click()
  setTimeout(function() 
  {    
    var t = $("#terminTable").DataTable()

    tString = arg[2] + ' ' + arg[3]
    t.search(tString).draw()
    console.log('----------------SEARCHTEXT gesetzt!')
    
    setTimeout(function()
    {
      $('.terminEntry[id="' + arg[1] + '"]').parent().parent().trigger('click')  
    },50)
    
  },400)

});

ipcRenderer.on('show-termin-archiv-nw', (event, arg) => 
{
  console.log('--- index.js ON show-termin-archiv-nw UID: ' + arg)

  $('.navEntry_termine').click()
  setTimeout(function() 
  {
    $('.wrapperMenu_entry[id="archiv"]').click()

    setTimeout(function() 
    {      
      var t = $("#terminTable").DataTable()

      tString = arg[2] + ' ' + arg[3]
      t.search(tString).draw()    
      console.log('----------------SEARCHTEXT gesetzt!')
      
      setTimeout(function()
      {
        $('.terminEntry[id="' + arg[1] + '"]').parent().parent().trigger('click')  
      },50)
      
    },400)      
  },400)    
  
})

ipcRenderer.on('show-project-nw', (event, arg) => 
{
    console.log('--- index.js ON show-project-nw UID: ' + arg)

    $('.navEntry_projekte').click()

    setTimeout(function()
    {
      var t = $("#projektTable").DataTable()
      t.search(arg[1]).draw()
      setTimeout(function()
      {
        $('.projektEntry[id="' + arg[0] + '"]').trigger('click')  
      },50)

    },150)

})

ipcRenderer.on('show-offert-nw', (event, arg) => 
{
    console.log('--- index.js ON show-offert-nw UID: ' + arg)

    $('.navEntry_offerte').click()

    setTimeout(function()
    {
      var t = $("#offertTable").DataTable()
      t.search(arg[1]).draw()
      setTimeout(function()
      {
           $('.offertEntry').parents('tr').trigger('click')
      },50)

    },150)

})

ipcRenderer.on('show-aquise-nw', (event, arg) => 
{
    console.log('--- index.js ON show-aquise-nw UID: ' + arg)

    $('.navEntry_aquise').click()

    setTimeout(function()
    {
      var t = $("#aquiseTable").DataTable()
      t.search(arg[1]).draw()
      setTimeout(function()
      {
           $('.aquiseEntry').parents('tr').trigger('click')
      },50)

    },150)

})

ipcRenderer.on('show-divKunden-nw', (event, arg) => 
{
    console.log('--- index.js ON show-divKunden-nw UID: ' + arg)

    $('.navEntry_divKunden').click()

    setTimeout(function()
    {
      var t = $("#divKundenTable").DataTable()
      t.search(arg[1]).draw()
      setTimeout(function()
      {
           $('.divKundenEntry').parents('tr').trigger('click')
      },50)

    },150)

})


auftragstoolVersion = '7.0.2'

G_kundenMenuClicked = 0

function showDashboard()
{  
  $('.dashboardText').html('update')
}

function refreshOverlay()
{
  console.log('HIDE')
  $('.loadingOverlay').hide()       
}

jQuery(document).ready(function($)
{
  console.log('ready');     
  
  //$('.gradient-box').html('tba')

  $(".navigation #welcome").css("border-left","6px solid orange")
  $(".navigation #welcome").css("background-color","#003c6c")
  $('.navigation_entry[id="kollektionen"]').hide()
  $('.navigation_entry[id="dokumente"]').hide()
  $('.navigation_entry[id="buchhaltung"]').hide()
  $('.navigation_entry[id="materialliste"]').hide()
  //$('.navigation_entry[id="divKunden"]').hide()
  $("#wrapperMenu").hide();

  $('#offerte #alle')[0].innerHTML = 'Offerte ' + new Date().getFullYear().toString()
  $('#projekte #alle')[0].innerHTML = 'Projekte' // + new Date().getFullYear().toString()

  fp_tDF_rowDatumAb_val = flatpickr("#tDF_rowDatumAb_val", {
    altInput: true,
    altFormat: "ymd",
    dateFormat: "Y-m-d",
    weekNumbers: true,
    allowInput: true,
    locale: {
        firstDayOfWeek: 1
    }
  });

  fp_tDF_rowDatumBis_val = flatpickr("#tDF_rowDatumBis_val", {
    altInput: true,
    altFormat: "ymd",
    dateFormat: "Y-m-d",
    weekNumbers: true,
    allowInput: true,
    locale: {
        firstDayOfWeek: 1
    }    
  });  

  fp_tF_rowEingabedatum_val = flatpickr("#tF_rowEingabedatum_val", {
    altInput: true,
    altFormat: "ymd",
    dateFormat: "Y-m-d",
    weekNumbers: true,
    allowInput: true,
    locale: {
        firstDayOfWeek: 1
    }    
  });    

  fp_tF_rowDatumAb_val = flatpickr("#tF_rowDatumAb_val", {
    altInput: true,
    altFormat: "ymd",
    dateFormat: "Y-m-d",
    weekNumbers: true,
    allowInput: true,
    locale: {
        firstDayOfWeek: 1
    }    
  });    

  fp_tF_rowDatumBis_val = flatpickr("#tF_rowDatumBis_val", {
    altInput: true,
    altFormat: "ymd",
    dateFormat: "Y-m-d",
    weekNumbers: true,
    allowInput: true,
    locale: {
        firstDayOfWeek: 1
    }    
  });      

  fp_tF_BetragDatum_val = flatpickr("#kassa_transaktionsDatum", {
    altInput: true,
    altFormat: "ymd",
    dateFormat: "Y-m-d",
    weekNumbers: true,
    allowInput: true,
    locale: {
        firstDayOfWeek: 1
    }        
  });    
  
  // Budget

  fp_budget_zeitraumVon_val = flatpickr("#budget_inputZeitraumVon", {
    altInput: true,
    altFormat: "ymd",
    dateFormat: "Y-m-d",
    weekNumbers: true,
    allowInput: true,
    locale: {
        firstDayOfWeek: 1
    }        
  });    
  
  fp_budget_zeitraumBis_val = flatpickr("#budget_inputZeitraumBis", {
    altInput: true,
    altFormat: "ymd",
    dateFormat: "Y-m-d",
    weekNumbers: true,
    allowInput: true,
    locale: {
        firstDayOfWeek: 1
    }        
  });    

  fp_budget_rowbudgetDatum_val = flatpickr("#tF_rowbudgetDatum_val", {
    altInput: true,
    altFormat: "ymd",
    dateFormat: "Y-m-d",
    weekNumbers: true,
    allowInput: true,
    locale: {
        firstDayOfWeek: 1
    }        
  });    




  // flatpickr("#tDF_rowDatumBis_val", {});

  $(document).on('click', '.external-link', function (e) {
      e.preventDefault();

      const url = this.href;       
      exec('"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" --new-window ' + url);     
  });


   $(document).on( "click",'.local-file-link', function(e) {

    console.log('local-file-link')
    e.preventDefault();

    const path = $(this).attr('data-path');

    shell.openPath(path);
  });

  $('#freitextSearch').on('keyup', function () {
    table = $('#terminTable').DataTable()
    table.column(18).search(this.value).draw();
  });

  $('.a_action_icon_preview').on('click',function(e) 
  { 
     e.preventDefault()
     e.stopPropagation()  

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

  $(".navEntry_suche").click(function(evt) 
  {     
    console.log('suche click')

    // $('.loadingOverlay').show()
    // $('.loadingOverlayText').html('Lade Offerte...')
    hideAllSections()        
    $("#wrapper #suche").show()       
    $('#wrapperMenu #suche').addClass('wrapperMenu_entry_selected')

    displayActiveMenuEntry()
    $(".navigation #suche").css("border-left","6px solid orange") 
    $(".navigation #suche").css("background-color","#003c6c")
    
    refreshSuche('sucheTable')

    $(".topbar_title").html('Suche')
    //$("#wrapperMenu").hide()    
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

    },1)

  });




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

  $(".navEntry_aquise").click(function(evt) 
  {    
    console.log('aquise click')

    $('.loadingOverlay').show()
    $('.loadingOverlayText').html('Lade Kundenaquise...')
    hideAllSections()    
    $("#wrapper #aquise").show()       
    $('#aquise .wrapperMenu_entry').removeClass('wrapperMenu_entry_selected')  
    $('#wrapperMenu #aktiv').addClass('wrapperMenu_entry_selected')

    displayActiveMenuEntry()
    $(".navigation #aquise").css("border-left","6px solid orange") 
    $(".navigation #aquise").css("background-color","#003c6c")    
    $('.protokollContainer').empty()

    refreshDataTableAquise('aquiseTable',0).then(function()
    {
      console.log('refreshDataTableAquise finished')
      refreshOverlay()      
    })    

    $(".topbar_title").html('Kundenaquise')
    //$("#wrapperMenu").hide()        
  })

  $(".navEntry_divKunden").click(function(evt) 
  {    
    console.log('divKunden click')

    $('.loadingOverlay').show()
    $('.loadingOverlayText').html('Lade diverse Kunden ...')
    hideAllSections()    
    $("#wrapper #divKunden").show()       
    $('#divKunden .wrapperMenu_entry').removeClass('wrapperMenu_entry_selected')  
    $('#wrapperMenu #aktiv').addClass('wrapperMenu_entry_selected')

    displayActiveMenuEntry()
    $(".navigation #divKunden").css("border-left","6px solid orange") 
    $(".navigation #divKunden").css("background-color","#003c6c")    
    $('.protokollContainer').empty()

    refreshDataTableDivKunden('divKundenTable',0).then(function()
    {
      console.log('refreshDataTableDivKunden finished')
      refreshOverlay()      
    })    

    $(".topbar_title").html('diverse Kunden')
    //$("#wrapperMenu").hide()        
  })  

  $(".navEntry_offerte").click(function(evt) 
  {     
    console.log('offerte click')

    $('.loadingOverlay').show()
    $('.loadingOverlayText').html('Lade Offerte...')
    hideAllSections()    
    // $('div#offerte.navigation_entry').hide()
    $("#wrapper #offerte").show()     
    $('#offerte .wrapperMenu_entry').removeClass('wrapperMenu_entry_selected')  
    $('#wrapperMenu #uv').addClass('wrapperMenu_entry_selected')

    displayActiveMenuEntry()
    $(".navigation #offerte").css("border-left","6px solid orange") 
    $(".navigation #offerte").css("background-color","#003c6c")

    //refreshDataTableOffert('offertTable',0,1,new Date().getFullYear().toString()) 
    refreshDataTableOffert('offertTable',0,1,0) 

    $(".topbar_title").html('Offerte')
    //$("#wrapperMenu").hide()    
  });  

  $(".navEntry_projekte").click(function(evt) 
  {     
    $('.loadingOverlay').show()
    $('.loadingOverlayText').html('Lade Projekte...')

    setTimeout(function() 
    {
          hideAllSections()    
          $("#wrapper #projekte").show()   
          $('#wrapperMenu #alle').addClass('wrapperMenu_entry_selected')    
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
          
          $('.projektetableContainer .p_containerRight').hide()
          $(".topbar_title").html('Projekte')
          $("#wrapperMenu").hide()
    },1)
  });    

  $(".navEntry_termine").click(function(evt) 
  {     
    deactivate_timButtons()    
    $('.loadingOverlay').show()
    $('.loadingOverlayText').html('Lade Termine / Protokolle ...')
    
    setTimeout(function() 
    {   
      hideAllSections()    
      $("#wrapper #termine").show()     
      $('#termine .wrapperMenu_entry').removeClass('wrapperMenu_entry_selected')  
      $('#wrapperMenu #termin').addClass('wrapperMenu_entry_selected')  
  
      $('#add_protocol').hide()
      $('.buttonContainer_zeitraum_protokolle').hide()
      $('.terminBeziehungInsertRow').hide()
      $('.terminKassaInsertRow').hide()
      $('.terminetableContainer .p_containerRight').hide()
      // $('#add_terminbeziehung').prop('disabled',true)

      displayActiveMenuEntry()
      $(".navigation #termine").css("border-left","6px solid orange") 
      $(".navigation #termine").css("background-color","#003c6c")

      radios = $('input[name="modulArt"]')
      radios.get(0).setAttribute('checked',true)

      // radiosBez = $('input[name="modulArtBez"]')
      // radiosBez.get(0).setAttribute('checked',true)

      // d = new Date()
      // d.setDate(d.getDate() - 1)
      // month = d.getMonth()+1
      // day = d.getDate()
      // todayDate = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day 
      todayDate = '2001-01-01'
      $('#inputZeitraumVon').val(todayDate)

      //dBis = new Date(Date.now() + 12096e5)
      // dBis = new Date()
      // dBis.setDate(d.getDate() + 21)
      // monthBis = dBis.getMonth()+1
      // dayBis = dBis.getDate()      
      // bisDate = dBis.getFullYear() + '-' + ((''+monthBis).length<2 ? '0' : '') + monthBis + '-' + ((''+dayBis).length<2 ? '0' : '') + dayBis 
      bisDate = '9999-12-31'
      $('#inputZeitraumBis').val(bisDate)      

      fillDDMainuser('modulArt','selectMainuser')
      resetSecondRelation();
      // fillDDMainuser('modulArtBez','selectBeziehung')
      fillDD_TerminForm_AddTerminBeziehung('add_selectMainuser')
      fillDD_TerminForm_AddTerminBeziehung('addDF_selectMainuser')
      fillDD_TerminForm_AddTerminHauptArt('addDF_selectTerminhauptart')
      fillDD_TerminForm_AddTerminArt2('addDF_selectHauptterminart2')
      fillDD_TerminForm_AddTerminArt2('filter_selectTerminart2')

      fillDD_TerminForm_AddTerminPrioritaet('filter_selectPrio1')
      fillDD_TerminForm_AddTerminPrioritaet('filter_selectPrio2')
      fillDD_TerminForm_AddTerminPrioritaet('filter_selectPrio3')

      fillDD_TerminForm_AddTerminArt('filter_selectArt1')
      fillDD_TerminForm_AddTerminArt('filter_selectArt2')
      fillDD_TerminForm_AddTerminArt('filter_selectArt3')


      $("#mu_alle").prop("checked", true)
      $("#muBez_alle").prop("checked", true)
      $("#toggle-a").prop("checked", true)

      $('#selectMainuser').val(-1)
      $('#selectMainuser').trigger('change')

      $('#selectBeziehung').val(-1)
      $('#selectBeziehung').trigger('change')   

      refreshTerminhauptartFilter()
      termineParams = getTermineFilter()

      refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9]).then(function() {
        // refreshTermineKassen("terminKassenTable").then(function() {
        //   refreshTermineBeziehungen("terminBeziehungenTable")

        // })
      })
      //refreshTermineKassen("terminKassenTable")
    },1)

    //drawDataTable(1,0,0);    

    $(".topbar_title").html('Termine / Protokolle')
    $("#wrapperMenu").hide()

  });  


  $(".navEntry_budget").click(function(evt) 
  {     
    $('.loadingOverlay').show()
    $('.loadingOverlayText').html('Lade Budget...')
    
    budgetFilter_von = '2001-01-01'
    //DEV
    //budgetFilter_von = '2026-01-22'

    d = new Date()    
    month = d.getMonth()+1
    day = d.getDate()
    year = d.getFullYear()+1
    //year = d.getFullYear()
    bisDate = year + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day 

    budgetFilter_bis = bisDate

    //DEV
    //budgetFilter_bis = '2026-07-23'
    
    setTimeout(function() 
    {  
      hideAllSections()    
      $("#wrapper #budget").show()    

      displayActiveMenuEntry()
      $(".navigation #budget").css("border-left","6px solid orange") 
      $(".navigation #budget").css("background-color","#003c6c")    

      refreshBelegkreisFilter()

      fp_budget_zeitraumVon_val.setDate(budgetFilter_von,true)
      fp_budget_zeitraumBis_val.setDate(budgetFilter_bis,true)      

      // Budget monatlich is the default. Do not build the expensive original
      // Budget DataTable until the user explicitly opens its tab.
      $('#budgetOriginalView').hide()
      $('#budgetMonthlyView').show()
      $('#budget #wrapperMenu .wrapperMenu_entry').removeClass('wrapperMenu_entry_selected')
      $('#budgetMonatlichTab').addClass('wrapperMenu_entry_selected')
      $('.loadingOverlay').hide()

    },1)
  })

  // $(".navEntry_protocol").click(function(evt) 
  // {     
  //   //$('.loadingOverlay').show()
  //   $('.loadingOverlayText').html('Lade Protokolle...')

  //   hideAllSections()    
  //   $("#wrapper #protocol").show()    

  //   displayActiveMenuEntry()
  //   $(".navigation #protocol").css("border-left","6px solid orange") 
  //   $(".navigation #protocol").css("background-color","#003c6c")    

  //   refreshProtkolle('protocolTable')
  // })  
  

  function getDistinctKassaArten(p_datum_von,p_datum_bis)
  {      
      console.log('getDistinctKassaArten p_datum_von: ' + p_datum_von + ' p_datum_bis: ' + p_datum_bis)

      return new Promise(function (resolve, reject)
      {
          where_kassaArtSql = getBudgetFilter()
          kassaArtenSql = "select DISTINCT(kassa_art) as kassa_art, kassa_art_uid as kassa_art_uid from v_termine_kassen WHERE vorraus_transaktionsdatum >= '" + p_datum_von + "' and vorraus_transaktionsdatum <= '" + p_datum_bis + "'" + where_kassaArtSql + " order by kassa_reihenfolge"
          console.log('kassaArtenSql: ' + kassaArtenSql)
          sqliteSYNC.connect(dbPath)
          row_kassaArten = sqliteSYNC.run(kassaArtenSql)
          sqliteSYNC.close()

          resolve(row_kassaArten)
      })
  }

  function getDistinctKassaArtenSaldos(p_datum_von, p_datum_bis)
  {
      console.log('getDistinctKassaArtenSaldos p_datum_von: ' + p_datum_von + ' p_datum_bis: ' + p_datum_bis)
      return new Promise(function (resolve, reject)
      {
          where_kassaArtSql = getBudgetFilter()
          kassaArtenSaldoSql = "select DISTINCT(kassa_art) as kassa_art, kassa_art_uid as kassa_art_uid, sum(betrag) as saldo from v_termine_kassen WHERE vorraus_transaktionsdatum >= '" + p_datum_von + "' and vorraus_transaktionsdatum <= '" + p_datum_bis + "'" + where_kassaArtSql + " group by kassa_art order by kassa_reihenfolge"
          console.log('kassaArtenSql: ' + kassaArtenSql)

          sqliteSYNC.connect(dbPath)
          row_kassaArtenSaldo = sqliteSYNC.run(kassaArtenSaldoSql)
          sqliteSYNC.close()

          resolve(row_kassaArtenSaldo)
      })
  }

  function getDistinctDays(p_datum_von, p_datum_bis)
  {
      console.log('getDistinctDays p_datum_von: ' + p_datum_von + ' p_datum_bis: ' + p_datum_bis)
      return new Promise(function (resolve, reject)
      {
          where_kassaArtSql = getBudgetFilter()
          daysSql = "SELECT DISTINCT(vorraus_transaktionsdatum) as datum FROM v_termine_kassen WHERE vorraus_transaktionsdatum >= '" + p_datum_von + "' and vorraus_transaktionsdatum <= '" + p_datum_bis + "'" + where_kassaArtSql + " ORDER BY 1 ASC"
          console.log('daysSql: ' + daysSql)

          sqliteSYNC.connect(dbPath)
          row_days = sqliteSYNC.run(daysSql)
          sqliteSYNC.close()

          resolve(row_days)
      })
  }  

  function getDistinctTerminPerDay(p_datum)
  {
      return new Promise(function (resolve, reject)
      {
          termineSql = "SELECT DISTINCT(fk_termin_uid) as fk_termin_uid, vorraus_transaktionsdatum as datum, termin_ab as termin_datum FROM v_termine_kassen WHERE vorraus_transaktionsdatum = '" + p_datum + "' order by vorraus_transaktionsdatum asc, fk_termin_uid asc, kassa_art_uid asc"
          console.log('termineSql: ' + termineSql)

          sqliteSYNC.connect(dbPath)
          rows_termine = sqliteSYNC.run(termineSql)
          sqliteSYNC.close()

          resolve(rows_termine)
      })
  }  

  function getTerminKassaPerDayAndTermin(p_datum, p_termin_uid)
  {
      console.log('IN')
      return new Promise(function (resolve, reject)
      {          
          //daysSql = "SELECT DISTINCT(v.KASSA_ART_UID), count(v.uid) as ANZAHL, v.UID, v.fk_termin_uid, v.kassa_art, v.VORRAUS_TRANSAKTIONSDATUM, v.termin_ab as termin_datum, sum(v.betrag) as BETRAG, v.GRUND_TRANSAKTION, (SELECT BEZIEHUNG_BEZEICHNUNG FROM v_termine_budget WHERE UID = v.FK_TERMIN_UID) as terminBezeichnung,(SELECT TEXT_BEZIEHUNGEN FROM v_termine_budget WHERE UID = v.FK_TERMIN_UID) as textBeziehungen FROM v_termine_kassen v WHERE v.vorraus_transaktionsdatum = '" + p_datum + "' and v.fk_termin_uid = '" + p_termin_uid + "' group by KASSA_ART_UID order by vorraus_transaktionsdatum asc, fk_termin_uid asc, kassa_art_uid asc"
          daysSql = "SELECT v.KASSA_ART_UID as KASSA_ART_UID, COUNT(*) AS ANZAHL, MIN(v.UID) AS UID, v.FK_TERMIN_UID as FK_TERMIN_UID, MIN(v.KASSA_ART) AS KASSA_ART, v.VORRAUS_TRANSAKTIONSDATUM as VORRAUS_TRANSAKTIONSDATUM, v.TERMIN_AB AS TERMIN_DATUM, SUM(v.BETRAG) AS BETRAG, MIN(v.GRUND_TRANSAKTION) AS GRUND_TRANSAKTION, b.BEZIEHUNG_BEZEICHNUNG AS terminBezeichnung, b.TEXT_BEZIEHUNGEN AS textBeziehungen FROM v_termine_kassen v LEFT JOIN v_termine_budget b ON b.UID = v.FK_TERMIN_UID WHERE v.VORRAUS_TRANSAKTIONSDATUM = '" + p_datum + "' AND v.FK_TERMIN_UID = '" + p_termin_uid + "' GROUP BY v.KASSA_ART_UID, v.FK_TERMIN_UID, v.VORRAUS_TRANSAKTIONSDATUM, b.BEZIEHUNG_BEZEICHNUNG, b.TEXT_BEZIEHUNGEN ORDER BY v.VORRAUS_TRANSAKTIONSDATUM, v.FK_TERMIN_UID, v.KASSA_ART_UID"

          sqliteSYNC.connect(dbPath)
          row_days = sqliteSYNC.run(daysSql)
          sqliteSYNC.close()

          resolve(row_days)
      })
  }  

  function getAllKassePerDayandKassaArt(p_datum, p_termin_uid, p_kassa_art_uid)
  {
      return new Promise(function (resolve, reject)
      {          
          daysSql = "SELECT v.KASSA_ART_UID, v.UID, v.fk_termin_uid, v.kassa_art, v.VORRAUS_TRANSAKTIONSDATUM, v.termin_ab as termin_datum, v.betrag as BETRAG, v.GRUND_TRANSAKTION, (SELECT BEZIEHUNG_BEZEICHNUNG FROM v_termine_budget WHERE UID = v.FK_TERMIN_UID) as terminBezeichnung,(SELECT TEXT_BEZIEHUNGEN FROM v_termine_budget WHERE UID = v.FK_TERMIN_UID) as textBeziehungen FROM v_termine_kassen v WHERE v.vorraus_transaktionsdatum = '" + p_datum + "' and v.fk_termin_uid = '" + p_termin_uid + "' and v.kassa_art_uid = '" + p_kassa_art_uid + "' order by vorraus_transaktionsdatum asc, fk_termin_uid asc, kassa_art_uid asc"

          sqliteSYNC.connect(dbPath)
          row_days = sqliteSYNC.run(daysSql)
          sqliteSYNC.close()

          resolve(row_days)
      })    
  }

  function getBudgetTable(p_datatable_id,p_datum_von,p_datum_bis)
  {
      console.log('getBudgetTable')
      //$('.loadingOverlay').hide()

      var aktDate = new Date()
      let aktDay = aktDate.getDate().toString()
      let aktMonth = (aktDate.getMonth()+1).toString()
      let aktYear = aktDate.getFullYear().toString()        
      let currentDate = aktYear.toString().substring(2,4) + pad(aktMonth,2) + pad(aktDay,2)

      if ($("#"+p_datatable_id) !== undefined)
      {
          var t = $("#"+p_datatable_id).DataTable()
          t.destroy()

          $("#"+p_datatable_id).remove()
      }      

      arrayKassaArten = []
      budgetTableHTML = '<table id="budgetTable" class="display">'

      return new Promise(function (resolve, reject)
      {    
          budgetTableHeader = ''

          getBudgetTableHeader(p_datum_von, p_datum_bis).then(function(rc_tableheader)
          {              
              arrayKassaArten = rc_tableheader[0]              
              budgetTableHTML += rc_tableheader[1]

              budgetTableHTML += '<tbody></tbody>'
              budgetTableHTML += '</table>'
              $('.budgettableContainer').append(budgetTableHTML)

              refreshBudgetGetRowPerDatumAndTermin(p_datum_von, p_datum_bis).then(function()
              {
                  getDistinctKassaArtenSaldos(p_datum_von, p_datum_bis).then(function(rc_saldos) 
                  {
                      $('.loadingOverlay').hide()
                      gesSaldo = 0
                      budgetTableSaldoHTML = '<tfoot><tr><th></th><th></th>'

                      for(i=0;i<rc_saldos.length;++i)
                      {
                          gesSaldo += parseFloat(rc_saldos[i].saldo)
                          if (parseFloat(rc_saldos[i].saldo) > 0)
                          {
                              classN = "greenBackground"
                          }
                          else
                          {
                              classN = "redBackground"
                          }
                          budgetTableSaldoHTML += '<th colspan="4" class="budgetTable_saldofooter ' + classN + '">€ ' + parseFloat(rc_saldos[i].saldo).toFixed(2).replace('.',',') + '</th>'
                      }

                      budgetTableSaldoHTML += '<th>€ ' + parseFloat(gesSaldo).toFixed(2).replace('.',',') + '</th></tr></tfoot>'
                      
                      $('#budgetTable').append(budgetTableSaldoHTML)
                      //$('#budgetTable tbody').append(budgetTableSaldoHTML)

                      t = $('#'+p_datatable_id).DataTable( 
                        {            
                            fixedColumns: 
                            {
                              start: 2,
                              end: 1
                            },              
                            fixedHeader: 
                            {
                                header: true
                            },
                            paging: false,
                            scrollX: true,
                            scrollY: "650px",
                            scrollCollapse: true, 
                            // buttons: ['excel'],
                            buttons: [
                                {
                                    extend: 'excelHtml5',
                                    title: currentDate + '_Budget'
                                }
                            ],    
                            layout: {
                              topStart: 'buttons',
                              topEnd: 'search'
                            },
                            "info": false,
                            "language": { "search": "" }, 
                            order: [[3, 'asc']],
                            columnDefs: [{ targets: [0], className: 'budgetTable_Date', width: '100px',render: DataTable.render.datetime('YYMMDD,ddd','de') },
                                         { targets: [1], className: 'budgetTable_TerminBez', width: '250px'}]
                        })   
                  })

        
              })

                  
          })

      })
  }

  function getBudgetTableHeader(p_datum_von, p_datum_bis)
  {
      console.log('getBudgetTableHeader p_datum_von: ' + p_datum_von + ' p_datum_bis: ' + p_datum_bis)
      return new Promise(function (resolve, reject)
      {    
          budgetBlockHTML = '<th class="budgetTable_HeaderText_Datum">Datum</th><th data-dt-order="disable" class="budgetTable_HeaderText_Betrag">Betrag</th><th class="budgetTable_HeaderText_Text">Text</th><th class="budgetTable_HeaderText_Saldo">Saldo</th>'
          budgetTableHeaderHTML = '' 
          arrayKassaart = []

          getDistinctKassaArten(p_datum_von, p_datum_bis).then(function(rows_kassa)
          {
              budgetTableHeaderHTML = '<thead>' +
                                        '<tr>' +
                                            '<th rowspan="2">Termin<br>Datum</th>' +    
                                            '<th class="budgetTable_terminBez" rowspan="2">Terminbezeichnung</th>'                        
              maxColumns = rows_kassa.length

              // KassaArt - 1st level header
              for (i = 0; i < rows_kassa.length; ++i) 
              {
                  arrayKassaart.push(rows_kassa[i].kassa_art_uid)
                  budgetTableHeaderHTML += '<th colspan="4" class="dt-center budgetTable_kassaArt">' + rows_kassa[i].kassa_art + '</th>'
              }
              budgetTableHeaderHTML += '<th rowspan="2" class="dt-right budgetTable_gesamt">Gesamt</th>' +                                      
                                  '</tr><tr>' 

              // Detailblock for each KassaArt - 2nd level header                     
              for (i = 0; i < rows_kassa.length; ++i) 
              {
                  budgetTableHeaderHTML += budgetBlockHTML
              }                                   

              budgetTableHeaderHTML += '</tr></thead>'
            
              resolve([arrayKassaart,budgetTableHeaderHTML])
          })

      })
  }

  function refreshBudgetGetRowPerDatumAndTermin(p_datum_von, p_datum_bis)
  {
      console.log('refreshBudgetGetRowPerDatumAndTermin p_datum_von: ' + p_datum_von + ' p_datum_bis: ' + p_datum_bis)
      return new Promise(function (resolve, reject)
      {  
          saldos_kassaArt = []
          gesamtsaldo = 0

          budgetTableHTML = '<table id="budgetTable" class="display">'
          budgetTableBodyHTML = '<tbody>'

          getBudgetTableHeader(p_datum_von, p_datum_bis).then(function(rc_tableheader)
          {
              console.log('rc_tableheader: ' + rc_tableheader)
              budgetTableHTML += rc_tableheader[1]

              for(m=0;m<rc_tableheader[0].length;++m)
              {
                  saldos_kassaArt.push(0)
              }

              getDistinctDays(p_datum_von, p_datum_bis).then(function(rc_distinctDays) 
              {
                  for(i=0;i<rc_distinctDays.length;++i)
                  {
                      console.log('datum: ' + rc_distinctDays[i].datum)

                      getDistinctTerminPerDay(rc_distinctDays[i].datum).then(function(rc_distinctTermine)
                      {                                                          
                          for(j=0;j<rc_distinctTermine.length;j++)
                          {
                              //console.log('termin uid: ' + rc_distinctTermine[j].fk_termin_uid)
                              console.log('datum: ' + rc_distinctTermine[j].datum)

                              getTerminKassaPerDayAndTermin(rc_distinctTermine[j].datum, rc_distinctTermine[j].fk_termin_uid).then(function(rc_termineKassen)
                              {
                                  budgetTableBodyHTML_Row = '<tr>'

                                  gesamtsaldo = 0
                                  // loop max columns
                                  for (l=0;l<rc_tableheader[0].length;++l)
                                  {
                                      entryFound = 0

                                      // loop for every kassaart per day
                                      for (k=0;k<rc_termineKassen.length;++k)
                                      {            
                                          if (k==0 && l==0)                     
                                          {
                                            budgetTableBodyHTML_Row += '<td>' + rc_termineKassen[k].TERMIN_DATUM + '</td>'  
                                            budgetTableBodyHTML_Row += '<td id="' + rc_termineKassen[k].FK_TERMIN_UID + '"><span class="budgettextBezeichnung">' + rc_termineKassen[k].terminBezeichnung + '</span><br><span class="budgettextBeziehungen">' + String(rc_termineKassen[k].textBeziehungen).replace(/\,/g,'<br/>').replace('null','') + "</span>" + '</td>'           
                                          }                                                

                                          if (rc_termineKassen[k].KASSA_ART_UID == rc_tableheader[0][l])
                                          {
                                              //saldos_kassaArt[l] += parseFloat(rc_termineKassen[k].BETRAG)

                                              if (parseFloat(rc_termineKassen[k].BETRAG) > 0)
                                              {                                                 
                                                  classBetrag = 'greenCurrency'
                                              }
                                              else
                                              { 
                                                  classBetrag = 'redCurrency'
                                              }
  
                                              if (rc_termineKassen[k].ANZAHL > 1)
                                              {
                                                  multiple = '(+) '                                                  
                                                  console.log('multiple entries found: ' + rc_termineKassen[k].VORRAUS_TRANSAKTIONSDATUM + ' KASSA_ART: ' + rc_termineKassen[k].KASSA_ART_UID + ' TERMIN_UID: ' + rc_termineKassen[k].FK_TERMIN_UID)

                                                  //daysSql = "SELECT v.KASSA_ART_UID, v.UID, v.fk_termin_uid, v.kassa_art, v.VORRAUS_TRANSAKTIONSDATUM, v.termin_ab as termin_datum, v.betrag as BETRAG, v.GRUND_TRANSAKTION, (SELECT BEZIEHUNG_BEZEICHNUNG FROM v_termine_budget WHERE UID = v.FK_TERMIN_UID) as terminBezeichnung,(SELECT TEXT_BEZIEHUNGEN FROM v_termine_budget WHERE UID = v.FK_TERMIN_UID) as textBeziehungen FROM v_termine_kassen v WHERE v.vorraus_transaktionsdatum = '" + rc_termineKassen[k].VORRAUS_TRANSAKTIONSDATUM + "' and v.fk_termin_uid = '" + rc_termineKassen[k].FK_TERMIN_UID + "' and v.kassa_art_uid = '" + rc_termineKassen[k].KASSA_ART_UID + "' order by vorraus_transaktionsdatum asc, fk_termin_uid asc, kassa_art_uid asc"
                                                  daysSql = "SELECT v.KASSA_ART_UID as KASSA_ART_UID, v.UID as UID, v.FK_TERMIN_UID as FK_TERMIN_UID, v.KASSA_ART as KASSA_ART, v.VORRAUS_TRANSAKTIONSDATUM as VORRAUS_TRANSAKTIONSDATUM, v.TERMIN_AB AS TERMIN_DATUM, v.BETRAG as BETRAG, v.GRUND_TRANSAKTION as GRUND_TRANSAKTION, b.BEZIEHUNG_BEZEICHNUNG AS terminBezeichnung, b.TEXT_BEZIEHUNGEN AS textBeziehungen FROM v_termine_kassen v LEFT JOIN v_termine_budget b ON b.UID = v.FK_TERMIN_UID WHERE v.VORRAUS_TRANSAKTIONSDATUM = '" + rc_termineKassen[k].VORRAUS_TRANSAKTIONSDATUM + "' AND v.FK_TERMIN_UID = '" + rc_termineKassen[k].FK_TERMIN_UID + "' AND v.KASSA_ART_UID = '" + rc_termineKassen[k].KASSA_ART_UID + "' ORDER BY v.VORRAUS_TRANSAKTIONSDATUM ASC, v.FK_TERMIN_UID ASC, v.KASSA_ART_UID ASC"

                                                  sqliteSYNC.connect(dbPath)
                                                  row_days = sqliteSYNC.run(daysSql)
                                                  sqliteSYNC.close()

                                                  budgetTableBodyHTML_Row += '<td class="budgetTable_datum">' + getDefaultDateFormat(rc_termineKassen[k].VORRAUS_TRANSAKTIONSDATUM) + '</td>' 
                                                  budgetTableBodyHTML_Row_Betrag = '<td>'
                                                  budgetTableBodyHTML_Row_Grund = '<td class="budgetTable_grund">'
                                                  budgetTableBodyHTML_Row_Saldo = '<td>'

                                                  for (m=0;m<row_days.length;m++)
                                                  {                                 
                                                      if (parseFloat(row_days[m].BETRAG) > 0)
                                                      {                                                 
                                                          classBetrag = 'greenCurrency'
                                                      }
                                                      else
                                                      { 
                                                          classBetrag = 'redCurrency'
                                                      }                         
                                                      
                                                      saldos_kassaArt[l] += parseFloat(row_days[m].BETRAG)

                                                      if (parseFloat(saldos_kassaArt[l]) > 0)
                                                      {                                                 
                                                        classSaldo = 'greenBackground'
                                                      }
                                                      else
                                                      { 
                                                        classSaldo = 'redBackground'
                                                      }                                                      
                                                    
                                                      budgetTableBodyHTML_Row_Betrag += '<div id="' + row_days[m].UID + '" class="budgetTable_betrag budget_betrag ' + classBetrag +  '">€ ' + parseFloat(row_days[m].BETRAG).toFixed(2).replace('.',',') + '</div>'
                                                      budgetTableBodyHTML_Row_Grund += '<div id="' + row_days[m].UID + '" class="budget_grund">' + row_days[m].GRUND_TRANSAKTION + '</div>'
                                                      budgetTableBodyHTML_Row_Saldo += '<div id="' + row_days[m].UID + '" class="budget_saldo ' + classSaldo + '">€ ' + parseFloat(saldos_kassaArt[l]).toFixed(2).replace('.',',') + '</div>'
                                                  }

                                                  budgetTableBodyHTML_Row_Betrag += '</td>'
                                                  budgetTableBodyHTML_Row_Grund += '</td>'
                                                  budgetTableBodyHTML_Row_Saldo += '</td>'           
                                                  
                                                  budgetTableBodyHTML_Row += budgetTableBodyHTML_Row_Betrag
                                                  budgetTableBodyHTML_Row += budgetTableBodyHTML_Row_Grund
                                                  budgetTableBodyHTML_Row += budgetTableBodyHTML_Row_Saldo    
                                                  
                                                  entryFound = 1    


                                                  // budgetTableBodyHTML_Row += '<td class="budgetTable_datum">' + rc_termineKassen[k].VORRAUS_TRANSAKTIONSDATUM + '</td>' 
                                                  // budgetTableBodyHTML_Row += '<td class="' + classBetrag + '"><span>-40</span><br><span>+15</span></td>' 
                                                  // budgetTableBodyHTML_Row += '<td class="budgetTable_grund"><span>grund1</span><br><span>grund2</span></td>'
                                                  // budgetTableBodyHTML_Row += '<td class="' + classSaldo + '"><span>saldo1</span><br><span>saldo2</span></td>'
                                                  // budgetTableBodyHTML_Row += '<td class="' + classBetrag + '">betrag</td>' 
                                                  // budgetTableBodyHTML_Row += '<td class="budgetTable_grund">grund</td>'
                                                  // budgetTableBodyHTML_Row += '<td class="' + classSaldo + '">saldo</td>'                                                                                                            
                                              }
                                              else
                                              {
                                                  multiple = ''
                                              }

                                              if (rc_termineKassen[k].ANZAHL <= 1)                                              
                                              {
                                                  // fill td
                                                saldos_kassaArt[l] += parseFloat(rc_termineKassen[k].BETRAG)

                                                if (parseFloat(saldos_kassaArt[l]) > 0)
                                                {                                                 
                                                  classSaldo = 'greenBackground'
                                                }
                                                else
                                                { 
                                                  classSaldo = 'redBackground'
                                                }                                                

                                                budgetTableBodyHTML_Row += '<td class="budgetTable_datum">' + getDefaultDateFormat(rc_termineKassen[k].VORRAUS_TRANSAKTIONSDATUM) + '</td>' 
                                                budgetTableBodyHTML_Row += '<td id ="' + rc_termineKassen[k].UID + '" class="budgetTable_betrag ' + classBetrag + '">' + multiple + '€ ' + parseFloat(rc_termineKassen[k].BETRAG).toFixed(2).replace('.',',') + '</td>' 
                                                budgetTableBodyHTML_Row += '<td id ="' + rc_termineKassen[k].UID + '" class="budgetTable_grund">' + rc_termineKassen[k].GRUND_TRANSAKTION + '</td>'
                                                budgetTableBodyHTML_Row += '<td id ="' + rc_termineKassen[k].UID + '" class="' + classSaldo + '">€ ' + parseFloat(saldos_kassaArt[l]).toFixed(2).replace('.',',') + '</td>'         
                                                entryFound = 1                                   
                                              }
                                          }       
                                          else
                                          {
                                              // empty td
                                              // budgetTableBodyHTML += '<td></td>'
                                              // budgetTableBodyHTML += '<td></td>'
                                              // budgetTableBodyHTML += '<td></td>'                                          
                                          }                                                                            
                                      }

                                      if (entryFound == 0)
                                      {
                                          budgetTableBodyHTML_Row += '<td></td>'
                                          budgetTableBodyHTML_Row += '<td class="budgetTable_betrag"></td>'
                                          budgetTableBodyHTML_Row += '<td></td>'
                                          budgetTableBodyHTML_Row += '<td></td>'
                                      }

                                      if (l==(rc_tableheader[0].length-1) && k==(rc_termineKassen.length)) 
                                      {
                                          saldos_kassaArt.forEach(function(itemdata, itemindex)
                                          {
                                              gesamtsaldo += parseFloat(itemdata)
                                          })

                                          budgetTableBodyHTML_Row += '<td>€ ' + parseFloat(gesamtsaldo).toFixed(2).replace('.',',') + '</td>'
                                          budgetTableBodyHTML_Row += '</tr>'    
                                          //console.log(budgetTableBodyHTML_Row)                                                             
                                          console.log('end')
                                          $('#budgetTable tbody').append(budgetTableBodyHTML_Row)
                                          resolve(1)
                                      }
                                  }
                                  
                                  //console.log(budgetTableBodyHTML)

                              }) // getTerminKassaPerDayAndTermin
                          }
                          
                      }) //getDistinctTerminPerDay

                  }

              })

          })                           
          
      })

  }

  function refreshSuche(p_datatable_id)
  {
    console.log('refresh suche')

    return new Promise(function (resolve, reject)
     {
         var t = $("#"+p_datatable_id).DataTable()
         t.destroy()
   
        getAllSuche().then(function(obj_suche)
        {
          json_data = JSON.stringify(obj_suche)
                   
           fillDataTableSuche(p_datatable_id,json_data).then(function(rc_f)
           {          
             resolve(1)
           })           
        })
      })    
  }


  // Abhängiger zweiter Beziehungsfilter: basiert ausschließlich auf der
  // Ergebnismenge des ersten Filters, nicht auf einem UND/ODER-Umschalter.
  const secondRelationColumns = {
    1: 'FK_PROJEKT_UID', 2: 'FK_KONTAKT_UID', 3: 'FK_OFFERT_UID',
    4: 'FK_AQUISE_UID', 5: 'FK_DIVKUNDEN_UID'
  };
  let secondRelationAvailable = new Map();
  let secondRelationBaseSignature = '';
  let resettingTerminFilters = false;

  function ensureSecondRelationUI() {
    if ($('#secondRelationFilter').length) return;
    const $first = $('#selectMainuser');
    if (!$first.length) return;

    // Zwei Dropdowns in EINER Zeile innerhalb der bestehenden Terminklasse.
    // Dadurch wird der Filterblock nicht hoeher und der Detailbereich bleibt sichtbar.
    const $firstVisible = $first.next('.select2-container');
    const $row = $('<div id="relationFilterRow" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px;width:100%;min-width:0;box-sizing:border-box"></div>');
    const $ui = $('<div id="secondRelationFilter" style="width:100%;min-width:0;max-width:100%;overflow:hidden;box-sizing:border-box"></div>');
    $ui.append('<select id="secondRelationEntry" aria-label="Weitere Beziehung" title="Weitere Beziehung (alle Klassen)" style="width:100%"></select>');
    // Den urspruenglichen Select im DOM belassen, damit bestehende Handler funktionieren.
    $first.before($row);
    $row.append($first);
    if ($firstVisible.length) $row.append($firstVisible);
    $row.append($ui);
    $row.css('margin-top','2px');
    $first.css('width','100%');
    if ($firstVisible.length) {
      $firstVisible.css({width:'100%',minWidth:0,maxWidth:'100%',gridColumn:'1',gridRow:'1'});
    } else {
      $first.css({width:'100%',minWidth:0,maxWidth:'100%',gridColumn:'1',gridRow:'1'});
    }
    $('#secondRelationEntry').select2({width:'100%',placeholder:'Weitere Beziehung...'});
    $ui.css({gridColumn:'2',gridRow:'1'});
    $('#secondRelationEntry').next('.select2-container').css({width:'100%',minWidth:0,maxWidth:'100%'});
    // Lange Eintragsnamen duerfen die Dropdown-Breite nicht vergroessern.
    if (!$('#relationFilterFixedWidths').length) {
      $('<style id="relationFilterFixedWidths">' +
        '#relationFilterRow .select2-container{width:100%!important;min-width:0!important;max-width:100%!important;}' +
        '#relationFilterRow .select2-selection__rendered{overflow:hidden!important;text-overflow:ellipsis!important;white-space:nowrap!important;}' +
        '#relationFilterRow .select2-selection{box-sizing:border-box!important;}' +
        '</style>').appendTo('head');
    }
  }

  function resetSecondRelation() {
    ensureSecondRelationUI();
    secondRelationAvailable = new Map();
    secondRelationBaseSignature = '';
    // Nur den Platzhalter anzeigen; keine alte Beziehungsauswahl behalten.
    const $second = $('#secondRelationEntry');
    $second.empty().append(new Option('Weitere Beziehung...', '-1'));
    $second.val('-1').trigger('change.select2');
  }

  function querySecondRelationRows(sql) {
    sqliteSYNC.connect(dbPath);
    try { return sqliteSYNC.run(sql); }
    finally { sqliteSYNC.close(); }
  }

  function getRelationsForTerminIds(ids) {
    const result = new Map();
    if (!ids.length) return result;
    const all = new Map();
    for (let offset = 0; offset < ids.length; offset += 400) {
      const chunk = ids.slice(offset, offset + 400).join(',');
      const main = querySecondRelationRows(
        'SELECT UID, FK_TERMINBEZIEHUNGART_UID, FK_PROJEKT_UID, FK_KONTAKT_UID, ' +
        'FK_OFFERT_UID, FK_AQUISE_UID, FK_DIVKUNDEN_UID FROM termin WHERE UID IN (' + chunk + ')'
      );
      const extra = querySecondRelationRows(
        'SELECT fk_termin_uid, FK_TERMINBEZIEHUNG_ART_UID, FK_PROJEKT_UID, ' +
        'FK_KONTAKT_UID, FK_OFFERT_UID, FK_AQUISE_UID, FK_DIVKUNDEN_UID ' +
        'FROM termin_beziehung WHERE fk_termin_uid IN (' + chunk + ')'
      );
      for (const row of main) {
        const kind = Number(row.FK_TERMINBEZIEHUNGART_UID);
        const uid = Number(row[secondRelationColumns[kind]]);
        if (uid > 0) all.set(kind + ':' + uid, {kind, uid});
        if (!result.has(Number(row.UID))) result.set(Number(row.UID), new Set());
        if (uid > 0) result.get(Number(row.UID)).add(kind + ':' + uid);
      }
      for (const row of extra) {
        const kind = Number(row.FK_TERMINBEZIEHUNG_ART_UID);
        const uid = Number(row[secondRelationColumns[kind]]);
        if (uid > 0) all.set(kind + ':' + uid, {kind, uid});
        const terminId = Number(row.fk_termin_uid);
        if (!result.has(terminId)) result.set(terminId, new Set());
        if (uid > 0) result.get(terminId).add(kind + ':' + uid);
      }
    }
    secondRelationAvailable = all;
    return result;
  }

  function populateSecondRelationDropdown() {
    ensureSecondRelationUI();
    const kind = 0;
    const $entry = $('#secondRelationEntry');
    const old = resettingTerminFilters ? '-1' : $entry.val();
    $entry.empty().append(new Option('Weitere Beziehung...', '-1'));
    const choices = [...secondRelationAvailable.values()]
      .filter(item => !kind || item.kind === kind);
    if (choices.length) {
      const labels = querySecondRelationRows(
        'SELECT KAT, UID, BEZEICHNUNG FROM v_ddl_terminbeziehung'
      );
      const names = new Map(labels.map(row =>
        [Number(row.KAT) + ':' + Number(row.UID), row.BEZEICHNUNG]));
      const kinds = {1:'Projekt',2:'Kontakt',3:'Offert',4:'Aquise',5:'Diverse Kunden'};
      choices.sort((a,b) => String(names.get(a.kind+':'+a.uid)||'')
        .localeCompare(String(names.get(b.kind+':'+b.uid)||''),'de'));
      for (const item of choices) {
        const key = item.kind + ':' + item.uid;
        $entry.append(new Option(
          (names.get(key) || key), key
        ));
      }
    }
    // Vorherige Auswahl beim Neuladen der Ergebnismenge erhalten.
    $entry.val($entry.find('option').filter(function () { return this.value === old; }).length ? old : '-1');
    $entry.trigger('change.select2');
  }

  function applySecondRelationFilter(rows) {
    ensureSecondRelationUI();
    const selectedBeforeRefresh = resettingTerminFilters ? '-1' : $('#secondRelationEntry').val();
    const ids = rows.map(row => Number(row.uid))
      .filter(id => Number.isSafeInteger(id) && id > 0);
    const relationships = getRelationsForTerminIds(ids);
    populateSecondRelationDropdown();

    // Wichtig: Der Dropdown-Neuaufbau darf die aktive Auswahl nicht verlieren.
    const selected = selectedBeforeRefresh;
    if (!selected || selected === '-1') return rows;
    const match = /^(\d+):(\d+)$/.exec(selected);
    if (!match) return rows;
    const kind = Number(match[1]);
    const uid = Number(match[2]);
    const col = secondRelationColumns[kind];
    if (!col || !Number.isSafeInteger(uid) || uid <= 0) return rows;

    // Die Treffer direkt in SQLite ermitteln: Hauptbeziehung ODER
    // termin_beziehung. Damit funktioniert die Zuordnung auch dann,
    // wenn die Anzeige-Texte aus Views stammen.
    const matched = querySecondRelationRows(
      'SELECT UID AS termin_uid FROM termin WHERE FK_TERMINBEZIEHUNGART_UID = ' +
      kind + ' AND ' + col + ' = ' + uid +
      ' UNION SELECT FK_TERMIN_UID AS termin_uid FROM termin_beziehung ' +
      'WHERE FK_TERMINBEZIEHUNG_ART_UID = ' + kind + ' AND ' + col + ' = ' + uid
    );
    if (!Array.isArray(matched)) {
      console.error('Zweiter Beziehungsfilter: Datenbankabfrage fehlgeschlagen', matched);
      return rows;
    }
    const matchedIds = new Set(matched.map(r => Number(r.termin_uid)));
    const filtered = rows.filter(row => matchedIds.has(Number(row.uid)));
    console.log('Zweiter Beziehungsfilter', {
      selected, basis: rows.length, treffer: filtered.length
    });
    return filtered;
  }

  $(document).on('change', '#secondRelationEntry', function () {
    $('#filter_termine').trigger('click');
  });

  function refreshTermine(p_datatable_id, p_filter_Mainuserart=0, p_filterMainuserUID=0, p_filter_datumAb='', p_filter_datumBis='', p_filter_archiv=0, p_filter_terminProtokoll=0, p_filter_terminhauptart='', p_filter_prio='', p_filter_art='', p_filter_terminart2='')
  {
     console.log('refresh termine')
     $('.terminetableContainer .p_containerRight').hide()
     $('.loadingOverlay').hide()

     return new Promise(function (resolve, reject)
     {
         var t = $("#"+p_datatable_id).DataTable()
         t.destroy()
   
        getAllTermine(p_filter_Mainuserart, p_filterMainuserUID, p_filter_datumAb, p_filter_datumBis, p_filter_archiv,p_filter_terminProtokoll, p_filter_terminhauptart, p_filter_prio, p_filter_art, p_filter_terminart2).then(function(obj_termine)
        {
          obj_termine = applySecondRelationFilter(obj_termine);
          json_data = JSON.stringify(obj_termine)
                   
           fillDataTableTermine(p_datatable_id,json_data,p_filter_terminProtokoll).then(function(rc_f)
           {          
             resolve(1)
           })           
        })
      })
  }

  function refreshTerminDetails(p_termin_uid)
  {
    console.log('refreshTerminDetails')
    //fillDD_TerminForm_AddTerminBeziehung('addDF_selectMainuser')

    fillDD_TerminForm_AddTerminPrioritaet('addDF_selectPrio1')
    fillDD_TerminForm_AddTerminPrioritaet('addDF_selectPrio2')
    fillDD_TerminForm_AddTerminPrioritaet('addDF_selectPrio3')

    fillDD_TerminForm_AddTerminArt('addDF_selectTerminart1')
    fillDD_TerminForm_AddTerminArt('addDF_selectTerminart2')
    fillDD_TerminForm_AddTerminArt('addDF_selectTerminart3')

    let sql 
    let form_eingabeDatum, form_mainuserUID, form_freitext, form_kw, form_datumAb, form_zeitVon, form_zeitBis, form_datumBis
    let form_prio1, form_prio2, form_prio3, form_prioKommentar, form_art1, form_art2, form_art3

    //sql = "SELECT * FROM v_termine_protokolle WHERE UID = " + p_termin_uid
    sql = "SELECT * FROM mv_termine_alle_details WHERE UID = " + p_termin_uid
    saldoSql = "SELECT saldo as saldo FROM v_termine_kassensaldo WHERE FK_TERMIN_UID = " + p_termin_uid

    sqliteSYNC.connect(dbPath)
    row_saldo = sqliteSYNC.run(saldoSql)

    $('.terminKassenHeaderLabel')[0].innerHTML = 'Budget '

    for (i = 0; i < row_saldo.length; ++i) 
    {     
        $('.terminKassenHeaderLabel')[0].innerHTML = 'Budget € ' + parseFloat(row_saldo[i].saldo).toFixed(2).replace('.',',')
    }

    rows_termine = sqliteSYNC.run(sql)

    for (i = 0; i < rows_termine.length; ++i) 
    {         
        form_eingabeDatum = rows_termine[i].EINGABEDATUM
        split_eingabedatum = form_eingabeDatum.split(' ')

        form_eingabeDatum = split_eingabedatum[0]
        form_eingabeDatumtime = split_eingabedatum[1]

        form_terminhauptart_UID = rows_termine[i].FK_TERMINHAUPTART_UID
        form_terminart2_kuerzel = rows_termine[i].TERMINART2_KUERZEL

        switch (rows_termine[i].FK_TERMINBEZIEHUNGART_UID)
        {
          case 1: form_mainuserUID = rows_termine[i].FK_TERMINBEZIEHUNGART_UID + '_' + rows_termine[i].FK_PROJEKT_UID
            break

          case 2: form_mainuserUID = rows_termine[i].FK_TERMINBEZIEHUNGART_UID + '_' + rows_termine[i].FK_KONTAKT_UID
            break

          case 3: form_mainuserUID = rows_termine[i].FK_TERMINBEZIEHUNGART_UID + '_' + rows_termine[i].FK_OFFERT_UID
            break

          case 4: form_mainuserUID = rows_termine[i].FK_TERMINBEZIEHUNGART_UID + '_' + rows_termine[i].FK_AQUISE_UID
            break      
            
          case 5: form_mainuserUID = rows_termine[i].FK_TERMINBEZIEHUNGART_UID + '_' + rows_termine[i].FK_DIVKUNDEN_UID
            break              
        }

        form_freitext = rows_termine[i].FREITEXT
        form_kw = rows_termine[i].KW

        form_datumAb = rows_termine[i].TERMIN_AB
        form_zeitVon = rows_termine[i].VON
        form_zeitBis = rows_termine[i].BIS
        form_datumBis = rows_termine[i].TERMIN_BIS

        form_prio1 = rows_termine[i].FK_PRIORITAET_1
        form_prio2 = rows_termine[i].FK_PRIORITAET_2
        form_prio3 = rows_termine[i].FK_PRIORITAET_3

        form_prioKommentar = rows_termine[i].PRIO_KOMMENTAR

        form_art1 = rows_termine[i].FK_TERMINART_1
        form_art2 = rows_termine[i].FK_TERMINART_2
        form_art3 = rows_termine[i].FK_TERMINART_3

        form_terminText = rows_termine[i].TERMINTEXT
        form_kalenderText = rows_termine[i].TEXT_KALENDER
    }

    $('#tDF_rowEingabedatum_val').val(form_eingabeDatum)
    $('#tDF_rowEingabedatumtime_val').val(form_eingabeDatumtime)
    $('#addDF_selectTerminhauptart').val(form_terminhauptart_UID).trigger('change')
    $('#addDF_selectMainuser').val(form_mainuserUID).trigger('change')

    $('#tDF_rowTermint2_val').val(form_terminart2_kuerzel)

    $('#tDF_rowFreitext_val').val(form_freitext)  
    $('#tDF_rowKW_val').val(form_kw)  

    //$('#tDF_rowDatumAb_val').val(form_datumAb)
    fp_tDF_rowDatumAb_val.setDate(form_datumAb, true)
    $('#tDF_rowZeitVon_val').val(form_zeitVon)    
    $('#tDF_rowZeitBis_val').val(form_zeitBis)    
    //$('#tDF_rowDatumBis_val').val(form_datumBis)
    fp_tDF_rowDatumBis_val.setDate(form_datumBis, true)

    $('#addDF_selectPrio1').val(form_prio1).trigger('change')
    $('#addDF_selectPrio2').val(form_prio2).trigger('change')
    $('#addDF_selectPrio3').val(form_prio3).trigger('change')

    $('#tDF_rowPrioKommentar_val').val(form_prioKommentar)

    $('#addDF_selectTerminart1').val(form_art1).trigger('change')
    $('#addDF_selectTerminart2').val(form_art2).trigger('change')
    $('#addDF_selectTerminart3').val(form_art3).trigger('change')

    if (form_terminText != 'undefined')
    {
      $('#tDF_rowTermintext_val').val(form_terminText)
    }
    
    if (form_kalenderText != null)
    {
      form_kalenderText = form_kalenderText.replace(/[\n\r]+/g, '').replace(/\s{2,10}/g, ' ')    
      $('#tDF_rowKalendertext_val').val(form_kalenderText)
    }

    sqliteSYNC.close()
    console.log('refreshTerminDetails END...')
  }

  function refreshTermineKassen(p_datatable_id, p_termin_uid)
  { 
     $('.loadingOverlay').hide()

     return new Promise(function (resolve, reject)
     {
         var t = $("#"+p_datatable_id).DataTable()
         t.destroy()
   
        getAllTermineKassen(p_termin_uid).then(function(obj_kassen)
        {
          json_data = JSON.stringify(obj_kassen)
   
        }).then(function()
        {          
           fillDataTableTermineKassen(p_datatable_id,json_data).then(function(rc_f)
           {   
             resolve(1)
           })
           
         })

     })

  }

  function refreshTermineKassen(p_datatable_id, p_termin_uid)
  { 
     console.log('refreshTermineKassen')
     $('.loadingOverlay').hide()

     return new Promise(function (resolve, reject)
     {
         var t = $("#"+p_datatable_id).DataTable()
         t.destroy()
   
        getAllTermineKassen(p_termin_uid).then(function(obj_kassen)
        {
          json_data = JSON.stringify(obj_kassen)
      
           fillDataTableTermineKassen(p_datatable_id,json_data).then(function(rc_f)
           {   
            console.log('refreshTermineKassen RESOLVE...')
             resolve(1)
           })          

         })
      })
  }

  // function refreshTermineBeziehungen(p_datatable_id, p_termin_uid)
  // {    
  //    $('.loadingOverlay').hide()

  //    return new Promise(function (resolve, reject)
  //    {
  //        var t = $("#"+p_datatable_id).DataTable()
  //        t.destroy()
   
  //       getAllTermineBeziehungen(p_termin_uid).then(function(obj_beziehungen)
  //       {
  //         json_data = JSON.stringify(obj_beziehungen)
    
  //       }).then(function()
  //       {          
  //          fillDataTableTermineBeziehungen(p_datatable_id,json_data).then(function(rc_f)
  //          {       
  //            resolve(1)
  //          })
           
  //        })

  //    })

  // }

  function refreshTermineBeziehungen(p_datatable_id, p_termin_uid)
  {    
     console.log('refreshTermineBeziehungen')
     $('.loadingOverlay').hide()

     return new Promise(function (resolve, reject)
     {
         var t = $("#"+p_datatable_id).DataTable()
         t.destroy()
   
        getAllTermineBeziehungen(p_termin_uid).then(function(obj_beziehungen)
        {
          json_data = JSON.stringify(obj_beziehungen)
          
           fillDataTableTermineBeziehungen(p_datatable_id,json_data).then(function(rc_f)
           {       
            console.log('refreshTermineBeziehungen RESOLVE...')
             resolve(1)
           })
           
         })

     })

  }  

  $(document).on('click','#divKundenTable tbody tr', function (event) 
  {   
    divKunden_uid = $(this).find('.divKundenEntry').attr('id')
    console.log(divKunden_uid)

    $('#divKundenTable tr td').removeClass('aquiseEntrySelected')
    $(this).children().addClass('aquiseEntrySelected')    
   
    getDivKundenProtocols(divKunden_uid)
  })


  $(document).on('click','#aquiseTable tbody tr', function (event) 
  {   
    aquise_uid = $(this).find('.aquiseEntry').attr('id')
    console.log(aquise_uid)

    $('#aquiseTable tr td').removeClass('aquiseEntrySelected')
    $(this).children().addClass('aquiseEntrySelected')    

    getAquiseProtocols(aquise_uid)
  })

  $(document).on('click','#terminTable tbody tr', function (event) 
  {    
    beziehung_uid = $(this).children().first().children().attr('id')
    console.log(beziehung_uid)

    $('#terminTable tr td').removeClass('terminEntrySelected')
    $(this).children().addClass('terminEntrySelected')
    $('#selectedTerminUID').val(beziehung_uid)
    $('.terminetableContainer .p_containerRight').css('display','flex')
    //$('.p_containerRight').show()
    // $('#add_terminbeziehung').prop('disabled',false)

    if ($(this).children().first().children().hasClass('protocol'))
    {
        $('.terminKassen').hide()
        // $('.tDF_row.Mainuser').hide()
        // $('.tDF_row.Kalenderwoche').hide()
        // $('.tDF_row.DatumAb').hide()
        // $('.tDF_row.ZeitVon').hide()
        // $('.tDF_row.Prio1').hide()
        // $('.tDF_row.PrioKommentar').hide()
        // $('.tDF_row.Terminart1').hide()
        // $('.tDF_row.Termintext').hide()

        $(".terminBeziehungenHeaderLabel")[0].innerText = 'Protokolldetails'
      
        // refreshTermineBeziehungen("terminBeziehungenTable", beziehung_uid)
        // refreshTerminDetails(beziehung_uid)      

        // erheblicher Performanceschub bei Promise.all() !?!?!
        $('.terminetableContainer .p_containerRight').css('filter','blur(0px)')
        $('.tDF_row.Terminart1 .tDF_row_label')[0].innerText = 'Protokollarten'
        $('.tDF_row.Prio1').hide()
        $('.tDF_row.Kalendertext').hide()
        $('.tDF_row.Terminhauptart').hide()
        $('.tDF_row.Terminart2').hide()
        //$('#addDF_selectTerminart3').parent().css('display','flex')

        console.log('promise all start');
        Promise.all([refreshTermineBeziehungen("terminBeziehungenTable", beziehung_uid), refreshTerminDetails(beziehung_uid)])
        .then((values) => {
          console.log('promise all done');
          //$('.terminetableContainer .p_containerRight').css('filter','blur(0px)')
        })
        .catch((err) => {
          console.log("promise all error", err);
        })
    }
    else
    {
        $('.terminKassen').css('display','flex')
        $('.tDF_row.Terminhauptart').css('display','flex')
        $('.tDF_row.Terminart2').css('display','flex')
        $('.tDF_row.Mainuser').css('display','flex')
        $('.tDF_row.Kalenderwoche').css('display','flex')
        $('.tDF_row.DatumAb').css('display','flex')
        $('.tDF_row.ZeitVon').css('display','flex')
        $('.tDF_row.Prio1').css('display','flex')
        $('.tDF_row.PrioKommentar').css('display','flex')
        $('.tDF_row.Terminart1').css('display','flex')
        $('.tDF_row.Termintext').css('display','flex')
        $('.tDF_row.Kalendertext').css('display','flex')
        //$('#addDF_selectTerminart3').parent().hide()

        $(".terminBeziehungenHeaderLabel")[0].innerText = 'Termindetails'

        // refreshTermineKassen("terminKassenTable", beziehung_uid).then(function() {
        //   refreshTermineBeziehungen("terminBeziehungenTable", beziehung_uid)
        //   refreshTerminDetails(beziehung_uid)
        // })

        $('.terminetableContainer .p_containerRight').css('filter','blur(0px)')
        $('.tDF_row.Terminart1 .tDF_row_label')[0].innerText = 'Terminarten'
        console.log('promise all termine start');
        Promise.all([refreshTermineBeziehungen("terminBeziehungenTable", beziehung_uid), refreshTerminDetails(beziehung_uid), refreshTermineKassen("terminKassenTable", beziehung_uid)])
        .then((values) => {
          console.log('promise all termine done');
        })
        .catch((err) => {
          console.log("promise all termine error", err);
        })        
    }
  })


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

  $(document).on('click','#create_kunde', function (event)     
  {     
     ipcRenderer.send('open-contact-window','')      
     //ipcRenderer.send('send-data-to-kunde-window', [rows_kontakt[0]])     
     ipcRenderer.send('empty-fields-kunde-window','')
        
     sqliteSYNC.connect(dbPath)
     rows_newGUID = sqliteSYNC.run('SELECT MAX(GOOGLE_GUID)+1 AS NEW_GUID FROM kontakt',[])
   
     if (rows_newGUID.length == 0)
     {
       console.log('Fehler beim ermitteln der nächsten GOOGLE GUID')
     }
     else
     {        
       ipcRenderer.send('enable-input-controls',[rows_newGUID[0]])   
     }
   
     sqliteSYNC.close()
  })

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

        //$('.offertetableContainer .containerLeft').css('max-width','300px')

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

  })
  
  $(document).on( "change",'#spalte', function(e)   
  {     
    showMessageBox('info',$(this).val())    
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

    pathFile = _filepath + "KVData\\"

    ipcRenderer.send('open-attachment-window',[0])
  });

  $(document).on("dragover", ".pdfFilesRow", function(event) {
    event.preventDefault();  
    event.stopPropagation();

    $(this).addClass('dragging');
  });

  $(document).on("dragleave", ".pdfFilesRow", function(event) {
    event.preventDefault();  
    event.stopPropagation();

    $(this).removeClass('dragging');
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

  function checkKZHauptOffert(offertUID, maxCount)
  {
      selectSql = "SELECT count(*) as aktAnzahl FROM offert_schluesselwort WHERE FK_OFFERT_UID = ? AND KZ_HAUPT = 1"

      rows_aktAnzahl = sqliteSYNC.run(selectSql,[offertUID])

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

  $(document).on('click','.offertAktivitaetenControlsSave', function (event)     
  { 
     console.log('offertAktivitaetenControlsSave')

     sqliteSYNC.connect(dbPath)
     pUID = $(this).parent().attr('id')

     aktRow = $('.offertAktivitaetenRow[id="' + pUID + '"]')
     
     aktDatum = $('.aktivitaetDatum').val()
     aktBezeichnung = $('.aktivitaetTitle').val()

     if ($('.offertAktivitaetenRow[id="' + pUID + '"] .schluesselwortKZHaupt:checked').val() == 'on')
     {
         pKZHaupt = 1          
         if (!checkKZHaupt($('.offertEntrySelected').attr('id'), 5))
         { 
             showMessageBox('info','Es dürfen maximal 5 Hauptschlüsselwörter angelegt werden!')
             return
         }  
         aktRow.addClass('offertAktivitaetenRowHaupt')
     }
     else
     {
         pKZHaupt = 0
         aktRow.removeClass('offertAktivitaetenRowHaupt')
     }     

     udpateSql = "UPDATE offert_schluesselwort SET DATUM = ?, SCHLUESSELWORT = ?, KZ_HAUPT = ? WHERE UID = ?"
     console.log('udpateSql: ' + udpateSql)
     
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

     htmlBlock =     '<div class="offertAktivitaetenControlsEdit">' +
                         editIcon +
                     '</div>' +
                     '<div class="offertAktivitaetenControlsDel">' +
                         deleteIcon +
                     '</div>' +                            
                     '<div class="offertAktivitaetenDatum">' +
                          aktDatum +
                     '</div>' +
                     '<div class="offertAktivitaetenTitle">' +
                          aktBezeichnung + 
                     '</div>' +
                     '<div class="offertAktivitaetenKZHaupt">' +
                         cbHaupt +
                     '</div>' 
                 
     aktRow.append(htmlBlock)      
     
     sqliteSYNC.close()
  })

  $(document).on('click','.projektAktivitaetenControlsSave', function (event)     
  { 
      console.log('projektAktivitaetenControlsSave')

      sqliteSYNC.connect(dbPath)
      pUID = $(this).parent().attr('id')

      aktRow = $('.projektAktivitaetenRow[id="' + pUID + '"]')
      
      aktDatum = $('.aktivitaetDatum').val()
      aktBezeichnung = $('.aktivitaetTitle').val()

      if ($('.projektAktivitaetenRow[id="' + pUID + '"] .schluesselwortKZHaupt:checked').val() == 'on')
      {
          pKZHaupt = 1          
          if (!checkKZHaupt($('.projektEntrySelected').attr('id'), 5))
          { 
              showMessageBox('info','Es dürfen maximal 5 Hauptschlüsselwörter angelegt werden!')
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

      sqliteSYNC.close()

  })

  $(document).on('click','.offertAktivitaetenControlsCancelSave', function (event)     
  { 
    console.log('offertAktivitaetenControlsCancelSave')

    pUID = $(this).parent().attr('id')

    aktRow = $('.offertAktivitaetenRow[id="' + pUID + '"]')
    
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

    htmlBlock =     '<div class="offertAktivitaetenControlsEdit">' +
                        editIcon +
                    '</div>' +
                    '<div class="offertAktivitaetenControlsDel">' +
                        deleteIcon +
                    '</div>' +                            
                    '<div class="offertAktivitaetenDatum">' +
                         aktDatum +
                    '</div>' +
                    '<div class="offertAktivitaetenTitle">' +
                         aktBezeichnung + 
                    '</div>' +
                    '<div class="offertAktivitaetenKZHaupt">' +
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

  $(document).on('click','.offertAktivitaetenControlsAdd', function (event)     
  { 
     console.log('offertAktivitaetenControlsAdd')
     
     sqliteSYNC.connect(dbPath)

     pUID = $('.selected_offert_row #hiddenOffertUID').val()
     pDatum = $('.offertetableContainer .aktivitaetDatum').val()
     pAktivitaet = $('.offertetableContainer .aktivitaetTitle').val()
     pKZHaupt = 0

     if ($('.offertAktivitaetenRow[id="-1"] .schluesselwortKZHaupt:checked').val() == 'on')
     {
         pKZHaupt = 1

         if (!checkKZHauptOffert(pUID, 5))
         { 
             showMessageBox('info','Es dürfen maximal 5 Hauptschlüsselwörter angelegt werden!')
             return
         }          
     }
     else
     {
         pKZHaupt = 0
     }

     insertSql = "INSERT INTO offert_schluesselwort (FK_OFFERT_UID, DATUM, SCHLUESSELWORT, KZ_HAUPT) VALUES (?,?,?,?)"
     console.log('insertSql: ' + insertSql)
     
     new_pUID = sqliteSYNC.run(insertSql, [pUID, pDatum, pAktivitaet, pKZHaupt])  
     console.log('new_pUID: ' + new_pUID)

     conAktivitaet = $('.offertAktivitaetenContainer')
     $('.offertAktivitaetenRow[id="-1"]').remove()

     if (pKZHaupt == 1)
     {
       cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt" checked disabled/>'
       htmlBlockBegin = '<div class="offertAktivitaetenRow offertAktivitaetenRowHaupt" id="' + new_pUID + '">'
     }
     else
     {
       cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt" disabled/>'
       htmlBlockBegin = '<div class="offertAktivitaetenRow" id="' + new_pUID + '">'
     }     

     editIcon = '<svg class="bi bi-pencil" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"></path><path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"></path></svg>'
     deleteIcon = '<svg class="bi bi-trash" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"></path><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"></path></svg>'

     htmlBlock = htmlBlockBegin +
                     '<div class="offertAktivitaetenControlsEdit">' +
                         editIcon +
                     '</div>' +
                     '<div class="offertAktivitaetenControlsDel">' +
                         deleteIcon +
                     '</div>' +                            
                     '<div class="offertAktivitaetenDatum">' +
                         pDatum +
                     '</div>' +
                     '<div class="offertAktivitaetenTitle">' +
                         pAktivitaet + 
                     '</div>' +
                     '<div class="offertAktivitaetenKZHaupt">' +
                         cbHaupt +
                     '</div>' +      
                 '</div>'

     conAktivitaet.prepend(htmlBlock)

     $('#add_offertAktivitaet').prop('disabled',false)     

     sqliteSYNC.close()

  })

  $(document).on('click','.projektAktivitaetenControlsAdd', function (event)     
  { 
      console.log('projektAktivitaetenControlsAdd')

      sqliteSYNC.connect(dbPath)

      pUID = $('.projektEntrySelected').attr('id')
      pDatum = $('.aktivitaetDatum').val()
      pAktivitaet = $('.aktivitaetTitle').val()
      pKZHaupt = 0

      if ($('.projektAktivitaetenRow[id="-1"] .schluesselwortKZHaupt:checked').val() == 'on')
      {
          pKZHaupt = 1

          if (!checkKZHaupt(pUID, 5))
          { 
              showMessageBox('info','Es dürfen maximal 5 Hauptschlüsselwörter angelegt werden!')
              return
          }          
      }
      else
      {
          pKZHaupt = 0
      }


      insertSql = "INSERT INTO projekt_schluesselwort (PROJEKT_UID, DATUM, SCHLUESSELWORT, KZ_HAUPT) VALUES (?,?,?,?)"
      console.log('insertSql: ' + insertSql)
      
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

      conAktivitaet.prepend(htmlBlock)

      $('#add_projektAktivitaet').prop('disabled',false)

      sqliteSYNC.close()
  })    

  $(document).on('click','.offertAktivitaetenControlsEdit', function (event)     
  { 
      console.log('offertAktivitaetenControlsEdit')

      pUID = $(this).parent().attr('id')

      aktRow = $('.offertAktivitaetenRow[id="' + pUID + '"]')
      
      aktDatum = $('.offertAktivitaetenRow[id="' + pUID + '"] .offertAktivitaetenDatum')[0].innerText
      oldDatum = $('.offertAktivitaetenRow[id="' + pUID + '"] .offertAktivitaetenDatum')[0].innerText

      aktBezeichnung = $('.offertAktivitaetenRow[id="' + pUID + '"] .offertAktivitaetenTitle')[0].innerText
      oldBezeichnung = $('.offertAktivitaetenRow[id="' + pUID + '"] .offertAktivitaetenTitle')[0].innerText

      aktKZHaupt = 0
      oldKZHaupt = 0

      if ($('.offertAktivitaetenRow[id="' + pUID + '"] .schluesselwortKZHaupt:checked').val() == 'on')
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

      htmlBlock =     '<div class="offertAktivitaetenControlsSave">' +
                          saveIcon +
                      '</div>' +
                      '<div class="offertAktivitaetenControlsCancelSave">' +
                          cancelIcon +
                      '</div>' +                            
                      '<div class="offertAktivitaetenDatum">' +
                          '<input type="text" name="aktivitaetDatum" class="aktivitaetDatum" value="' + aktDatum + '">' +
                      '</div>' +
                      '<div class="offertAktivitaetenTitle">' +
                          '<input type="text" name="aktivitaetTitle" tabindex="-1" class="aktivitaetTitle" value="' + aktBezeichnung + '">' +
                      '</div>' +
                      '<div class="offertAktivitaetenKZHaupt">' +
                          cbHaupt +
                      '</div>' 
                  
      aktRow.append(htmlBlock)      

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
                          '<input type="text" name="aktivitaetTitle" tabindex="-1" class="aktivitaetTitle" value="' + aktBezeichnung + '">' +
                      '</div>' +
                      '<div class="projektAktivitaetenKZHaupt">' +
                          cbHaupt +
                      '</div>' 
                  
      aktRow.append(htmlBlock)

  })    

  $(document).on('click','.projektAktivitaetenControlsDel', function (event)     
  { 
      sqliteSYNC.connect(dbPath)
      console.log('projektAktivitaetenControlsDel')
      pUID = $(this).parent().attr('id')
      pBez = $(this).parent().find('.projektAktivitaetenTitle')[0].innerText

      confirmValue = showMessageBox('question','Sind sie sicher das sie das Schlüsselwort "' + pBez + '" löschen wollen?')

      if (!confirmValue)
      {
          deleteSql = "DELETE FROM projekt_schluesselwort WHERE UID = " + pUID
          console.log('deleteSql: ' + deleteSql)
          sqliteSYNC.run(deleteSql)          
          $('.projektAktivitaetenRow[id="' + pUID + '"]').remove()
      }      
      sqliteSYNC.close()
  })   

  $(document).on('click','.offertAktivitaetenControlsDel', function (event)     
  {       
      sqliteSYNC.connect(dbPath)
      console.log('offertAktivitaetenControlsDel')
      pUID = $(this).parent().attr('id')
      pBez = $(this).parent().find('.offertAktivitaetenTitle')[0].innerText

      stdHeight = parseInt($('.offerteSchluesselwortBox').css('height'))
      //alert(stdHeight)

      confirmValue = showMessageBox('question','Sind sie sicher das sie das Schlüsselwort "' + pBez + '" löschen wollen?')

      if (!confirmValue)
      {
          deleteSql = "DELETE FROM offert_schluesselwort WHERE UID = " + pUID
          console.log('deleteSql: ' + deleteSql)
          sqliteSYNC.run(deleteSql)          
          $('.offertAktivitaetenRow[id="' + pUID + '"]').remove()

          if ($('.offertAktivitaetenRow').length <= 7)
          {            
            stdHeight = parseInt($('.offerteSchluesselwortBox').css('height'))
            stdHeight -= 33
            console.log('stdHeight: ' + stdHeight)
            $('.offerteSchluesselwortBox').css('height',stdHeight+'px')      
            stdMargin = parseInt($('.offertetableContainer .containerMiddle').css('margin-top'))
            stdMargin -= 33
            console.log('stdMargin: ' + stdMargin)
      
            //DEV
            stdMargin = 650
            $('.offertetableContainer .containerMiddle').css('margin-top',stdMargin+'px')
            $('.offertetableContainer .containerRight').css('margin-top',stdMargin+'px')
          }
      }      
      sqliteSYNC.close()
  })   
  
  $(document).on('click','.projektAktivitaetenControlsCancel', function (event)     
  { 
      console.log('projektAktivitaetenControlsCancel')

      $('.projektAktivitaetenRow[id="-1"]').remove()
      $('#add_projektAktivitaet').prop('disabled',false)
  }) 

  $(document).on('click','.offertAktivitaetenControlsCancel', function (event)     
  { 
      console.log('offertAktivitaetenControlsCancel')

      $('.offertAktivitaetenRow[id="-1"]').remove()
      $('#add_offertAktivitaet').prop('disabled',false)

      if ($('.offertAktivitaetenRow').length <= 7)
      {
        stdHeight = parseInt($('.offerteSchluesselwortBox').css('height'))
        stdHeight -= 33
        $('.offerteSchluesselwortBox').css('height',stdHeight+'px')

        stdMargin = parseInt($('.offertetableContainer .containerMiddle').css('margin-top'))
        stdMargin -= 33
      }

      //DEV
      stdMargin = 650
      $('.offertetableContainer .containerMiddle').css('margin-top',stdMargin+'px')
      $('.offertetableContainer .containerRight').css('margin-top',stdMargin+'px')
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
                          '<input type="text" name="aktivitaetTitle" tabindex="-1" class="aktivitaetTitle">' +
                      '</div>' +
                      '<div class="projektAktivitaetenKZHaupt">' +
                          cbHaupt +
                      '</div>' +      
                  '</div>'

      cont.prepend(htmlBlock)
  })  


  $(document).on('click','#add_offertAktivitaet', function (event)     
  {     
      console.log('add')

      if ($('.offertAktivitaetenRow').length <= 7)
      {
        $('.offertAktivitaetenContainer').scrollTop(0)

        stdHeight = parseInt($('.offerteSchluesselwortBox').css('height'))
        stdHeight += 33
        console.log('stdHeight: ' + stdHeight)
        $('.offerteSchluesselwortBox').css('height',stdHeight+'px')
  
        stdMargin = parseInt($('.offertetableContainer .containerMiddle').css('margin-top'))
        stdMargin -= 60
        console.log('stdMargin: ' + stdMargin)
  
        // stdMargin -= 90
  
        //DEV
        stdMargin = 650
        $('.offertetableContainer .containerMiddle').css('margin-top',stdMargin+'px')
        $('.offertetableContainer .containerRight').css('margin-top',stdMargin+'px')        
      }

      var d = new Date();

      var month = d.getMonth()+1;
      var day = d.getDate();
      
      var aktDatum = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + d.getFullYear()
      
      $('#add_offertAktivitaet').prop('disabled',true)
      
      cont = $('.offertAktivitaetenContainer')

      addIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" class="bi bi-check2" viewBox="0 -2 16 16"><path d="M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0z"></path></svg>'
      deleteIcon = '<svg class="bi bi-trash" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"></path><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"></path></svg>'

      cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt">'

      htmlBlock = '<div class="offertAktivitaetenRow" id="-1">' +
                      '<div class="offertAktivitaetenControlsAdd">' +
                          addIcon +
                      '</div>' +
                      '<div class="offertAktivitaetenControlsCancel">' +
                          deleteIcon +
                      '</div>' +                            
                      '<div class="offertAktivitaetenDatum">' +
                          '<input type="text" name="aktivitaetDatum" class="aktivitaetDatum" value="' + aktDatum + '">' +
                      '</div>' +
                      '<div class="offertAktivitaetenTitle">' +
                          '<input type="text" name="aktivitaetTitle" tabindex="-1" class="aktivitaetTitle">' +
                      '</div>' +
                      '<div class="offertAktivitaetenKZHaupt">' +
                          cbHaupt +
                      '</div>' +      
                  '</div>'

      cont.prepend(htmlBlock)      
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
  
  $(document).on('click','.folderIconDivKunden', function (event)     
  {    
    kvFolder = $(this).attr('data-divKundenbezeichnung')
    console.log('kvFolder to open: ' + kvFolder)

    shell.openPath(_filepath + 'DivKundenData\\KV' + kvFolder)
  })

  $(document).on('click','.folderIconAquise', function (event)     
  {    
    kvFolder = $(this).attr('data-aquisebezeichnung')
    console.log('kvFolder to open: ' + kvFolder)

    shell.openPath(_filepath + 'KVAquiseData\\KV' + kvFolder)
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

        $('.offertetableContainer .containerMiddle').css('margin-left','380px')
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
      case 'aquise':

            switch($(this).attr('id'))
            {
              case 'aktiv': kz_abgeschlossen = 0
                break;

              case 'inaktiv': kz_abgeschlossen = 1
                break;
            }

            $('.protokollContainer').empty()
            refreshDataTableAquise('aquiseTable',kz_abgeschlossen).then(function()
            {
              console.log('refreshDataTableAquise finished')
              refreshOverlay()      
            })

      break;

      case 'divKunden':

            switch($(this).attr('id'))
            {
              case 'aktiv': kz_abgeschlossen = 0
                break;

              case 'inaktiv': kz_abgeschlossen = 1
                break;
            }

            $('.protokollContainer').empty()
            refreshDataTableDivKunden('divKundenTable',kz_abgeschlossen).then(function()
            {
              console.log('refreshDataTableDivKunden finished')
              refreshOverlay()      
            })

      break;      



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
              
              case "Alle": kontakt_art = 0;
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

        case 'termine':

        switch_terminProtokoll = 0
        termin_abgeschlossen = 0
        deactivate_timButtons()

            switch($(this).attr('id'))
            {
              case "termin": termin_abgeschlossen = 0 
                             switch_terminProtokoll = 0
                             $('.terminKassen').css('display','flex')
                             $('.terminetableContainer .p_containerRight').hide()
                             $('#add_termin').show()
                             $('#add_protocol').hide()
                             $('.buttonContainer_zeitraum_termine').show()
                             $('.buttonContainer_zeitraum_protokolle').hide()
                             $('.container_filterHauptart').show()
                             $('.container_filterTerimnart2').show()
                             $('.container_filterPrioritaeten').show()
                             $('.container_filterArten').show()
                             $('#filter_reset').trigger('click')

                            //  d = new Date()
                            //  d.setDate(d.getDate() - 1)
                            //  month = d.getMonth()+1
                            //  day = d.getDate()
                            //  todayDate = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day 
                            todayDate = '2001-01-01'
                             $('#inputZeitraumVon').val(todayDate)

                             //dBis = new Date(Date.now() + 12096e5)
                            //  dBis = new Date()
                            //  dBis.setDate(d.getDate() + 21)
                            //  monthBis = dBis.getMonth()+1
                            //  dayBis = dBis.getDate()      
                            //  bisDate = dBis.getFullYear() + '-' + ((''+monthBis).length<2 ? '0' : '') + monthBis + '-' + ((''+dayBis).length<2 ? '0' : '') + dayBis 
                            bisDate = '9999-12-31'
                             $('#inputZeitraumBis').val(bisDate)                             
                break;
              case "protokoll": termin_abgeschlossen = 0
                                switch_terminProtokoll = 1                          
                                $('.terminKassen').hide()
                                $('.terminetableContainer .p_containerRight').hide()
                                $('#add_termin').hide()
                                $('#add_protocol').show()       
                                $('.buttonContainer_zeitraum_termine').hide()
                                $('.buttonContainer_zeitraum_protokolle').show()        
                                $('.container_filterHauptart').hide()   
                                $('.container_filterTerimnart2').hide()       
                                $('.container_filterPrioritaeten').hide()
                                $('.container_filterArten').show()          
                                $('#filter_reset').trigger('click')           
                                
                                // d = new Date()
                                // d.setDate(d.getDate() - 28)
                                // month = d.getMonth()+1
                                // day = d.getDate()
                                // todayDate = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day 
                                todayDate = '2001-01-01'
                                $('#inputZeitraumVon').val(todayDate)

                                //dBis = new Date(Date.now() + 12096e5)
                                // dBis = new Date()
                                // dBis.setDate(d.getDate())
                                // monthBis = dBis.getMonth()+1
                                // dayBis = dBis.getDate()      
                                // bisDate = dBis.getFullYear() + '-' + ((''+monthBis).length<2 ? '0' : '') + monthBis + '-' + ((''+dayBis).length<2 ? '0' : '') + dayBis 
                                bisDate = '9999-12-31'
                                $('#inputZeitraumBis').val(bisDate)                                    

                break;
              case "terminProtokoll": termin_abgeschlossen = 0 
                                      switch_terminProtokoll = 2                           
                                      $('.terminKassen').css('display','flex')
                                      $('.terminetableContainer .p_containerRight').hide()
                                      $('#add_termin').show()
                                      $('#add_protocol').show()      
                                      $('.buttonContainer_zeitraum_termine').show()
                                      $('.buttonContainer_zeitraum_protokolle').show()                                                                                                                     
                break;
              case "archiv": termin_abgeschlossen = 1 
                             switch_terminProtokoll = 0                        
                             $('.terminKassen').css('display','flex')
                             $('.terminetableContainer .p_containerRight').hide()
                             $('#add_termin').show()
                             $('#add_protocol').show()             
                              $('.buttonContainer_zeitraum_termine').show()
                              $('.buttonContainer_zeitraum_protokolle').show()             
                              $('.container_filterHauptart').show()                 
                              $('.container_filterPrioritaeten').show()
                              $('.container_filterTerimnart2').show()
                             $('.container_filterArten').show()      
                             $('#filter_reset').trigger('click')                 
                break;
            }
        
            $('.loadingOverlay').show()
            $('.loadingOverlayText').html('Lade Termine / Protokolle ...')

            setTimeout(function() 
            {  
              // d = new Date()
              // d.setDate(d.getDate() - 3)
              // month = d.getMonth()+1
              // day = d.getDate()
              // todayDate = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day 
              // $('#inputZeitraumVon').val(todayDate)

              // //dBis = new Date(Date.now() + 12096e5)
              // dBis = new Date()
              // dBis.setDate(d.getDate() + 21)
              // monthBis = dBis.getMonth()+1
              // dayBis = dBis.getDate()      
              // bisDate = dBis.getFullYear() + '-' + ((''+monthBis).length<2 ? '0' : '') + monthBis + '-' + ((''+dayBis).length<2 ? '0' : '') + dayBis 
              // $('#inputZeitraumBis').val(bisDate)

              $("#mu_alle").prop("checked", true)
              $("#muBez_alle").prop("checked", true)
              $("#toggle-a").prop("checked", true)

              $('#selectMainuser').val(-1)
              $('#selectMainuser').trigger('change')

              $('#selectBeziehung').val(-1)
              $('#selectBeziehung').trigger('change')   

              termineParams = getTermineFilter()
              refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9])                 
            },1)
            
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

  $(document).on('click','#show_SOKETermine', function (event) 
  {   
    // SOKE-Fenster verbreitern, damit Datum und alle drei Balkenspalten
    // nebeneinander Platz haben (kein horizontaler Scrollbalken).
    $('.sideBar_TermineSOKE').css({
      'width': 'min(1050px, 96vw)',
      'max-width': '96vw',
      'box-sizing': 'border-box',
      'display': 'flex'
    });
    $('.termineSOKE_body').css({
      'overflow-x': 'hidden'
    });

    fillTermineSOKE()

    return false
  })

  $(document).on('click','.termineSOKE_closeBar_icon', function (event) 
  {   
    $('.sideBar_TermineSOKE').css('display','none')

    return false
  })


  $(document).on('click','.hideFilterTermine', function (event) 
  {   
    console.log('hide termineFilter')

    displayVal = $('.erwSucheTermine').css('display')

    if (displayVal == 'none')
    {
      $(this).css('height','0px')
      $('.erwSucheTermine').css('display','flex')
      //$('.hideFilterTermine_Text').html('Filter ausblenden')
      $(this).find('svg').css('transform','rotate(90deg)',)
    }
    else
    {
      $(this).css('height','25px')
      $('.erwSucheTermine').css('display','none')
      //$('.hideFilterTermine_Text').html('Filter einblenden')
      $(this).find('svg').css('transform','rotate(-90deg)',)
    }

    return false
  })

  $(document).on('click','.terminHistory_closeBar_icon', function (event) 
  {   
    $('.sideBar_TerminHistory').css('display','none')

    return false
  })

  $(document).on('click','.historyIcon', function (event) 
  {   
    terminUID = $(this).parent().attr('id')
    console.log('history ' + terminUID)

    istTermin = $(this).attr('data-termin')
    console.log('istTermin: ' + istTermin)

    if (istTermin == 1)
    {
      $('.terminHistory_header').html('Terminverlauf')
    }
    else
    {
      $('.terminHistory_header').html('Protokollverlauf')
    }

    fillTerminHistory(terminUID)
    $('.sideBar_TerminHistory').css('display','flex')

    //return false
  })

  $(document).on('click','.copyIconP', function (event) 
  {   
    terminUID = $(this).parent().attr('id')
    console.log('copy protocol' + terminUID)

    $('#copyTerminBeziehungen').val(terminUID)

    showProtocolForm()

    $('#hiddenVal_terminUID').val(terminUID)
    refreshTerminDetails(terminUID)

    $('.sideBar_addTermin').css('display','flex')
    $('#cb3-8')[0].checked = true

    fillDD_TerminForm_AddTerminPrioritaet('add_selectPrio1')
    fillDD_TerminForm_AddTerminPrioritaet('add_selectPrio2')
    fillDD_TerminForm_AddTerminPrioritaet('add_selectPrio3')
    fillDD_TerminForm_AddTerminArt('add_selectTerminart1')
    fillDD_TerminForm_AddTerminArt('add_selectTerminart2')
    fillDD_TerminForm_AddTerminArt('add_selectTerminart3')    

    var d = new Date()

    var month = d.getMonth()+1
    var day = d.getDate()      
    //var todayDate = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + d.getFullYear()
    var todayDate = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day 
    var actualTime = pad(d.getHours(),2) + ':' + pad(d.getMinutes(),2)

    console.log(todayDate)
    $('#tF_rowEingabedatum_val').val(todayDate)
    $('#tF_rowEingabedatumtime_val').val(actualTime)    

    $('#add_selectMainuser').val($('#addDF_selectMainuser').val())
    $('#add_selectMainuser').trigger('change')
    $('#tF_rowFreitext_val').val($('#tDF_rowFreitext_val').val())
    $('#tF_rowKW_val').val($('#tDF_rowKW_val').val())
    $('#tF_rowDatumAb_val').val($('#tDF_rowDatumAb_val').val())
    $('#tF_rowZeitVon_val').val($('#tDF_rowZeitVon_val').val())
    $('#tF_rowZeitBis_val').val($('#tDF_rowZeitBis_val').val())
    $('#tF_rowDatumBis_val').val($('#tDF_rowDatumBis_val').val())
    $('#add_selectPrio1').val($('#addDF_selectPrio1').val())
    $('#add_selectPrio1').trigger('change')
    $('#add_selectPrio2').val($('#addDF_selectPrio2').val())
    $('#add_selectPrio2').trigger('change')
    $('#add_selectPrio3').val($('#addDF_selectPrio3').val())
    $('#add_selectPrio3').trigger('change')
    $('#tF_rowPrioKommentar_val').val($('#tDF_rowPrioKommentar_val').val())
    $('#add_selectTerminart1').val($('#addDF_selectTerminart1').val())
    $('#add_selectTerminart1').trigger('change')
    $('#add_selectTerminart2').val($('#addDF_selectTerminart2').val())
    $('#add_selectTerminart2').trigger('change')
    $('#add_selectTerminart3').val($('#addDF_selectTerminart3').val())
    $('#add_selectTerminart3').trigger('change')      
    $('#tF_rowTermintext_val').val($('#tDF_rowTermintext_val').val())    
  })

  $(document).on('click','.copyIconT', function (event) 
  {   
    terminUID = $(this).parent().attr('id')
    console.log('copy termin' + terminUID)

    $('#copyTerminBeziehungen').val(terminUID)

    showTerminForm()

    $('#hiddenVal_terminUID').val(terminUID)
    refreshTerminDetails(terminUID)

    $('.sideBar_addTermin').css('display','flex')
    $('#cb3-8')[0].checked = false

    fillDD_TerminForm_AddTerminHauptArt('add_selectHauptterminart')
    fillDD_TerminForm_AddTerminArt2('add_selectHauptterminart2')
    fillDD_TerminForm_AddTerminPrioritaet('add_selectPrio1')
    fillDD_TerminForm_AddTerminPrioritaet('add_selectPrio2')
    fillDD_TerminForm_AddTerminPrioritaet('add_selectPrio3')
    fillDD_TerminForm_AddTerminArt('add_selectTerminart1')
    fillDD_TerminForm_AddTerminArt('add_selectTerminart2')
    fillDD_TerminForm_AddTerminArt('add_selectTerminart3')       

    var d = new Date()
    var month = d.getMonth()+1
    var day = d.getDate()
    
    //var todayDate = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + d.getFullYear()
    var todayDate = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day 
    var actualTime = pad(d.getHours(),2) + ':' + pad(d.getMinutes(),2)

    console.log(todayDate)
    //$('#tF_rowEingabedatum_val').val(todayDate)
    fp_tF_rowEingabedatum_val.setDate(todayDate,true)
    $('#tF_rowEingabedatumtime_val').val(actualTime)    

    $('#add_selectMainuser').val($('#addDF_selectMainuser').val())
    $('#add_selectMainuser').trigger('change')
    $('#tF_rowFreitext_val').val($('#tDF_rowFreitext_val').val())
    $('#tF_rowKW_val').val($('#tDF_rowKW_val').val())
    //$('#tF_rowDatumAb_val').val($('#tDF_rowDatumAb_val').val())
    fp_tF_rowDatumAb_val.setDate($('#tDF_rowDatumAb_val').val(),true)
    $('#tF_rowZeitVon_val').val($('#tDF_rowZeitVon_val').val())
    $('#tF_rowZeitBis_val').val($('#tDF_rowZeitBis_val').val())
    $('#tF_rowDatumBis_val').val($('#tDF_rowDatumBis_val').val())
    fp_tF_rowDatumBis_val.setDate($('#tDF_rowDatumBis_val').val(),true)
    $('#add_selectHauptterminart').val($('#addDF_selectTerminhauptart').val())
    $('#add_selectHauptterminart').trigger('change')
    $('#tF_rowTermint2_val').val($('#tDF_rowTermint2_val').val())
    
    $('#add_selectPrio1').val($('#addDF_selectPrio1').val())
    $('#add_selectPrio1').trigger('change')
    $('#add_selectPrio2').val($('#addDF_selectPrio2').val())
    $('#add_selectPrio2').trigger('change')
    $('#add_selectPrio3').val($('#addDF_selectPrio3').val())
    $('#add_selectPrio3').trigger('change')
    $('#tF_rowPrioKommentar_val').val($('#tDF_rowPrioKommentar_val').val())
    $('#add_selectTerminart1').val($('#addDF_selectTerminart1').val())
    $('#add_selectTerminart1').trigger('change')
    $('#add_selectTerminart2').val($('#addDF_selectTerminart2').val())
    $('#add_selectTerminart2').trigger('change')
    $('#add_selectTerminart3').val($('#addDF_selectTerminart3').val())
    $('#add_selectTerminart3').trigger('change')    
    $('#tF_rowTermintext_val').val($('#tDF_rowTermintext_val').val())    
  })

  $(document).on('click','.delIconP', function (event) 
  {   
    event.stopPropagation()

    if (!showMessageBox('question','Sind Sie sicher das sie das Protokoll endgültig löschen wollen?'))
    {
      terminUID = $(this).parent().attr('id')
      console.log('delete protocol' + terminUID)

      deleteProtocol(terminUID)

      $('.loadingOverlay').show()
      $('.loadingOverlayText').html('Lade Termine / Protokolle ...')    

      setTimeout(function() 
      {  
        termineParams = getTermineFilter()
        refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9])    
      },1)            
    }

  })

  $(document).on('click', 'div.tDF_row.Kalendertext', function (event) {
      console.log('Kalendertext clicked!', this);

      const text = $('#tDF_rowKalendertext_val').val();

      console.log('Clipboard value:', text);

      if (text === undefined || text === null) {
          console.warn('Element #tDF_rowKalendertext_val not found');
          return;
      }

      $('.loadingOverlay').show();

      try {
          copyToClipboard(text);
      } catch (err) {
          console.error('copyToClipboard failed:', err);
      } finally {
          setTimeout(function () {
              $('.loadingOverlay').hide();
          }, 50);
      }
  });

  function copyToClipboard(p_text)
  {
      navigator.clipboard.writeText(p_text).then(function()
      {
        // setTimeout(function()
        // {
        //   alert('[' + p_text + '] - in die Zwischenablage kopiert!')
          console.log('[' + p_text + '] - in die Zwischenablage kopiert!')
        // },500)     
      })

       
  }


  $(document).on('click','.archiveIcon', function (event) 
  {   
    terminUID = $(this).parent().attr('id')
  
    r = showMessageBox('question','Sind Sie sicher das Sie den Termin archivieren wollen?')
    console.log(r)

    if (!r)
    {
      console.log('archiviere: ' + terminUID)

      sqliteSYNC.connect(dbPath)
      var rows = sqliteSYNC.run("SELECT * FROM termin_kassa WHERE FK_TERMIN_UID = " + terminUID)
      sqliteSYNC.close()
            
      if (rows.length == 0)
      {
          archiviereTermin(terminUID)
          showMessageBox('info','Termin wurde archiviert!')

          termineParams = getTermineFilter()
          refreshTermine('terminTable',termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9])          
      }
      else
      {
          confirmValue = showMessageBox('question','Vorsicht es sind bei diesem Termin Budgeteinträge vorhanden! Sind sie sicher das den Termin archivieren wollen?')
          if (!confirmValue)
          {
            archiviereTermin(terminUID)
            showMessageBox('info','Termin wurde archiviert!')

            termineParams = getTermineFilter()
            refreshTermine('terminTable',termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9])            
          }
          else
          {
            console.log('cancel')
          }
      }
    }
    else
    {
      console.log('cancel ')
    }

    return false
  })

  $(document).on('click','.dearchiveIcon', function (event) 
  {   
    terminUID = $(this).parent().attr('id')
  
    r = showMessageBox('question','Sind Sie sicher das Sie den Termin wieder aktivieren wollen?')

    if (!r)
    {
      console.log('archive ' + terminUID)
      dearchiviereTermin(terminUID)
      showMessageBox('info','Termin wurde wieder aktiviert!')

      termineParams = getTermineFilter()
      refreshTermine('terminTable',termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9])
    }
    else
    {
      console.log('cancel ')
    }

    return false
  })

  $(document).on('click','.protocolIcon', function (event) 
  {
    terminUID = $(this).parent().attr('id')
    console.log('protocol ' + terminUID)

    $('#copyTerminBeziehungen').val(0)

    showProtocolForm()

    $('#hiddenVal_terminUID').val(terminUID)
    refreshTerminDetails(terminUID)

    $('.sideBar_addTermin').css('display','flex')
    $('#cb3-8')[0].checked = true

    //fillDD_TerminForm_AddTerminBeziehung('add_selectMainuser')
    fillDD_TerminForm_AddTerminPrioritaet('add_selectPrio1')
    fillDD_TerminForm_AddTerminPrioritaet('add_selectPrio2')
    fillDD_TerminForm_AddTerminPrioritaet('add_selectPrio3')
    fillDD_TerminForm_AddTerminArt('add_selectTerminart1')
    fillDD_TerminForm_AddTerminArt('add_selectTerminart2')
    fillDD_TerminForm_AddTerminArt('add_selectTerminart3')

    //$('#tF_rowEingabedatum_val').val($('#tDF_rowEingabedatum_val').val())
    fp_tF_rowEingabedatum_val.setDate($('#tDF_rowEingabedatum_val').val(),true)
    $('#tF_rowEingabedatumtime_val').val($('#tDF_rowEingabedatumtime_val').val())

    $('#add_selectMainuser').val($('#addDF_selectMainuser').val())
    $('#add_selectMainuser').trigger('change')
    $('#tF_rowFreitext_val').val($('#tDF_rowFreitext_val').val())
    $('#tF_rowKW_val').val($('#tDF_rowKW_val').val())
    //$('#tF_rowDatumAb_val').val($('#tDF_rowDatumAb_val').val())
    fp_tF_rowDatumAb_val.setDate($('#tDF_rowDatumAb_val').val(),true)
    $('#tF_rowZeitVon_val').val($('#tDF_rowZeitVon_val').val())
    $('#tF_rowZeitBis_val').val($('#tDF_rowZeitBis_val').val())    
    //$('#tF_rowDatumBis_val').val($('#tDF_rowDatumBis_val').val())
    fp_tF_rowDatumBis_val.setDate($('#tDF_rowDatumBis_val').val(),true)
    $('#add_selectPrio1').val($('#addDF_selectPrio1').val())
    $('#add_selectPrio1').trigger('change')
    $('#add_selectPrio2').val($('#addDF_selectPrio2').val())
    $('#add_selectPrio2').trigger('change')
    $('#add_selectPrio3').val($('#addDF_selectPrio3').val())
    $('#add_selectPrio3').trigger('change')
    $('#tF_rowPrioKommentar_val').val($('#tDF_rowPrioKommentar_val').val())
    $('#add_selectTerminart1').val($('#addDF_selectTerminart1').val())
    $('#add_selectTerminart1').trigger('change')
    $('#add_selectTerminart2').val($('#addDF_selectTerminart2').val())
    $('#add_selectTerminart2').trigger('change')
    $('#add_selectTerminart3').val($('#addDF_selectTerminart3').val())
    $('#add_selectTerminart3').trigger('change')    
    $('#tF_rowTermintext_val').val($('#tDF_rowTermintext_val').val())

    //return false
  })  

  $(document).on( "click",'.protocolRow', function(e) 
  {
      terminUID = $(this).attr('data-termin-uid')
      terminBezeichnung = $(this).find('div.protocolRowKTerminBezeichnung')[0].innerText
      console.log('show protocol: ' + terminUID)
      ipcRenderer.send('show-termin',[0,terminUID,terminBezeichnung])
  })

  $(document).on( "click",'.budgetTable_TerminBez ', function(e) 
  {
      terminUID = $(this).attr('id')      
      terminBezeichnung = $(this).children()[0].innerText
      terminDatum = $(this).parent().children().find('.budgetTable_Date').prevObject[0].innerText
      terminDatum = terminDatum.substring(0,6)

      getSql = "SELECT * FROM termin WHERE termin_abgeschlossen = 1 AND UID = " + terminUID
      sqliteSYNC.connect(dbPath)
      rows_archiv = sqliteSYNC.run(getSql,[])
    
      if (rows_archiv.length == 0)
      {
        // normaler Termin
        windowParam = 1
      }
      else
      {
        // archivierter Termin
        windowParam = 2
      }      
      sqliteSYNC.close()

      console.log('show termin: ' + terminUID)
      ipcRenderer.send('show-termin',[windowParam,terminUID,terminBezeichnung,terminDatum])
  })

  $(document).on( "click",'table#terminTable .artIconProjekt', function(e) 
  {
     console.log('öffne beziehung projekt')
     projektUID = $(this).parent().parent().children().first().children().attr('data-terminbez-uid')
     //projektBezeichnung = $(this).parent().parent().children()[4].innerText

     if ($(this).parent().parent().children().eq(4).hasClass('termin_TH_BeziehungBezeichnung'))
     {
       projektBezeichnung = $(this).parent().parent().children()[4].innerText
     } 
     else
     {
       projektBezeichnung = $(this).parent().parent().children()[2].innerText
     } 

     ipcRenderer.send('show-project',[projektUID, projektBezeichnung])
  })

  $(document).on( "click",'table#sucheTable .artIconProjekt', function(e) 
  {
     console.log('öffne beziehung projekt suche')
     projektUID = $(this).parent().first().children().attr('data-suche-uid')
     projektBezeichnung = $(this).parent().first().children().attr('data-suche-bez')
     ipcRenderer.send('show-project',[projektUID, projektBezeichnung])
  })  

  $(document).on( "click",'table#terminBeziehungenTable .artIconProjekt', function(e) 
  {
     console.log('öffne unterbeziehung projekt')
     projektUID = $(this).parent().parent().children().first().find('div.terminBeziehungEntry').attr('id')
     projektBezeichnung = $(this).parent().parent().children()[4].innerText
     ipcRenderer.send('show-project',[projektUID, projektBezeichnung])
  })  

  $(document).on( "click",'table#terminTable .artIconKontakt', function(e) 
  {
     console.log('öffne beziehung kontakt')
     kontaktUID = $(this).parent().parent().children().first().children().attr('data-terminbez-uid')

     ipcRenderer.send('open-contact-window','')   

     sqliteSYNC.connect(dbPath)
     rows_kontakt = sqliteSYNC.run('SELECT * FROM v_kontakte_edit WHERE UID = ?',[kontaktUID])
   
     if (rows_kontakt.length == 0)
     {
       console.log('Fehler Kein Kontakt gefunden')
     }
     else
     {
       //ipcRenderer.send('open-contact-window','')      
       ipcRenderer.send('send-data-to-kunde-window', [rows_kontakt[0]])
     }
   
     sqliteSYNC.close()
  })

  $(document).on( "click",'table#sucheTable .artIconKontakt', function(e) 
  {
     console.log('öffne kontakt suche')
     kontaktUID = $(this).parent().first().children().attr('data-suche-uid')

     ipcRenderer.send('open-contact-window','')   

     sqliteSYNC.connect(dbPath)
     rows_kontakt = sqliteSYNC.run('SELECT * FROM v_kontakte_edit WHERE UID = ?',[kontaktUID])
   
     if (rows_kontakt.length == 0)
     {
       console.log('Fehler Kein Kontakt gefunden')
     }
     else
     {
       //ipcRenderer.send('open-contact-window','')      
       ipcRenderer.send('send-data-to-kunde-window', [rows_kontakt[0]])
     }
   
     sqliteSYNC.close()
  })  
  
  $(document).on( "click",'table#terminBeziehungenTable .artIconKontakt', function(e) 
  {
     console.log('öffne beziehung kontakt')
     kontaktUID = $(this).parent().parent().children().first().find('div.terminBeziehungEntry').attr('id')

     ipcRenderer.send('open-contact-window','')   

     sqliteSYNC.connect(dbPath)
     rows_kontakt = sqliteSYNC.run('SELECT * FROM v_kontakte_edit WHERE UID = ?',[kontaktUID])
   
     if (rows_kontakt.length == 0)
     {
       console.log('Fehler Kein Kontakt gefunden')
     }
     else
     {
       //ipcRenderer.send('open-contact-window','')      
       ipcRenderer.send('send-data-to-kunde-window', [rows_kontakt[0]])
     }
   
     sqliteSYNC.close()
  })

  $(document).on( "click",'table#terminTable .artIconOffert', function(e) 
  {
     console.log('öffne beziehung offert')
     offertUID = $(this).parent().parent().children().first().children().attr('data-terminbez-uid')

    if ($(this).parent().parent().children().eq(4).hasClass('termin_TH_BeziehungBezeichnung'))
    {
      offertBezeichnung = $(this).parent().parent().children()[4].innerText
    } 
    else
    {
      offertBezeichnung = $(this).parent().parent().children()[2].innerText
    } 
     
     ipcRenderer.send('show-offert',[offertUID, offertBezeichnung])
  })  

  $(document).on( "click",'table#sucheTable .artIconOffert', function(e) 
  {
     console.log('öffne beziehung offert suche')
     offertUID = $(this).parent().first().children().attr('data-suche-uid')
     offertBezeichnung = $(this).parent().first().children().attr('data-suche-bez')
     ipcRenderer.send('show-offert',[offertUID, offertBezeichnung])
  })    

  $(document).on( "click",'table#terminBeziehungenTable .artIconOffert', function(e) 
  {
     console.log('öffne beziehung offert')
     offertUID = $(this).parent().parent().children().first().find('div.terminBeziehungEntry').attr('id')

    if ($(this).parent().parent().children().eq(4).hasClass('termin_TH_BeziehungBezeichnung'))
    {
      offertBezeichnung = $(this).parent().parent().children()[4].innerText
    } 
    else
    {
      offertBezeichnung = $(this).parent().parent().children()[2].innerText
    } 

     ipcRenderer.send('show-offert',[offertUID, offertBezeichnung])
  })    

  $(document).on( "click",'table#terminTable .artIconAquise', function(e) 
  {
     console.log('öffne beziehung aquise')
     aquiseUID = $(this).parent().parent().children().first().children().attr('data-terminbez-uid')

     //aquiseBezeichnung = $(this).parent().parent().children()[4].innerText
    if ($(this).parent().parent().children().eq(4).hasClass('termin_TH_BeziehungBezeichnung'))
    {
      aquiseBezeichnung = $(this).parent().parent().children()[4].innerText
    } 
    else
    {
      aquiseBezeichnung = $(this).parent().parent().children()[2].innerText
    } 

     split_aquiseBez = aquiseBezeichnung.split(' ')

     ipcRenderer.send('show-aquise',[aquiseUID, split_aquiseBez[0].substr(2)])
  }) 

  $(document).on( "click",'table#terminTable .artIconDivKunden', function(e) 
  {
     console.log('öffne beziehung aquise')
     divKundenUID = $(this).parent().parent().children().first().children().attr('data-terminbez-uid')
     //divKundenBezeichnung = $(this).parent().parent().children()[3].innerText

    if ($(this).parent().parent().children().eq(4).hasClass('termin_TH_BeziehungBezeichnung'))
    {
      divKundenBezeichnung = $(this).parent().parent().children()[4].innerText
    } 
    else
    {
      divKundenBezeichnung = $(this).parent().parent().children()[2].innerText
    } 

     console.log('divKundenUID: ' + divKundenUID)
     console.log('divKundenBezeichnung: ' + divKundenBezeichnung)

     split_divKundenBez = divKundenBezeichnung.split(' ')
     ipcRenderer.send('show-divKunden',[divKundenUID, split_divKundenBez[0].substr(2)])
  })   

  $(document).on( "click",'.toggle-vis-cb', function(e) 
  {
    e.preventDefault();

    var t = $('#materialTable').dataTable().api();    
    var column = t.column($(this).attr('data-column') );
    console.log('toggle Column: ' + column);

    // Toggle the visibility
    column.visible( ! column.visible() );
  });    

  $(document).on('click','.archiveDivKundenIcon', function (event) 
  {   
      divKundenUID = $(this).parent().attr('id')
      console.log('archive aquise: ' + divKundenUID)

      if (!showMessageBox('question','Sind Sie sicher das sie den diversen Kunden inaktiv setzen wollen?'))
      {
          archiveDivKunden(divKundenUID)
      }
  })

  $(document).on('click','.archiveAquiseIcon', function (event) 
  {   
      aquiseUID = $(this).parent().attr('id')
      console.log('archive aquise: ' + aquiseUID)

      if (!showMessageBox('question','Sind Sie sicher das sie die Aquise inaktiv setzen wollen?'))
      {
          archiveAquise(aquiseUID)
      }
  })

  $(document).on('click','.transferIconDivKunden', function (event) 
  {   
    console.log('click..')

    $('.sideBar_addDivKunden').css('display','flex')
    $('#hiddenVal_editDivKunden_KontaktUID').val($(this).parent().attr('id'))

    d = new Date()
    y = d.getFullYear().toString().substr(2,2)

    clicked_KVNummer = $(this).parent().parent().parent().children()[1].innerText
    clicked_googleGuid = $(this).parent().parent().parent().children()[2].innerText
    clicked_fkKontaktUID = $(this).parent().attr('data-kontaktUID')

    $("#add_selectKontaktDivKunden").select2()
    fillSelect('#add_selectKontaktDivKunden','v_ddl_kontakte','Kontakt auswählen...')

    setTimeout(function()
    {
      $('#add_selectKontaktDivKunden').val(clicked_fkKontaktUID)
      $('#add_selectKontaktDivKunden').trigger('change')
    },2000)

    clicked_vorname = $(this).parent().parent().parent().children()[3].innerText
    clicked_nachname = $(this).parent().parent().parent().children()[4].innerText
    clicked_email = $(this).parent().parent().parent().children()[5].innerText
    clicked_tel = $(this).parent().parent().parent().children()[6].innerText
    clicked_adresse = $(this).parent().parent().parent().children()[7].innerText
    clicked_ort = $(this).parent().parent().parent().children()[8].innerText
    clicked_status = $(this).parent().parent().parent().children()[9].innerText
    clicked_notiz = $(this).parent().parent().parent().children()[10].innerText

    $('.divKundenForm_KVNummer').html(clicked_KVNummer)
    $('#dkF_rowNachname_val').val('')
    $('#dkF_rowVorname_val').val('')
    $('#dkF_rowEmail_val').val('')
    $('#dkF_rowTelefon_val').val('')
    $('#dkF_rowAdresse_val').val('')
    $('#dkF_rowKundennummer_val').val('')
    $('#dkF_rowOrt_val').val('')
    $('#dkF_rowStatus_val').val('')
    $('#dkF_rowNotiztext_val').val('')

    $('#dkF_rowNachname_val').val(clicked_nachname)
    $('#dkF_rowVorname_val').val(clicked_vorname)
    $('#dkF_rowEmail_val').val(clicked_email)
    $('#dkF_rowTelefon_val').val(clicked_tel)
    $('#dkF_rowAdresse_val').val(clicked_adresse)
    $('#dkF_rowKundennummer_val').val(clicked_googleGuid)
    $('#dkF_rowOrt_val').val(clicked_ort)
    $('#dkF_rowStatus_val').val(clicked_status)
    $('#dkF_rowNotiztext_val').val(clicked_notiz)

    $('#save-action-addDivKunden').hide()
    $('#save-action-updateDivKunden').show()

    // if (clicked_googleGuid == "")
    // {
    //   $('.KontaktFehlt').html('Sie müssen noch einen Kontakt auswählen.')
    //   $('.KontaktFehlt').css('color','#ff4e4e')
    // }
    // else
    // {
    //   $('.KontaktFehlt').html('Kontakt schon vorausgefüllt.')
    //   $('.KontaktFehlt').css('color','#13b813')
    // }

  })

  $(document).on('click','.transferIcon', function (event) 
  {   
    console.log('click..')

    $('.sideBar_transformAquise').css('display','flex')

    $("#add_selecttransformKontaktAquise").select2()
    fillSelect('#add_selecttransformKontaktAquise','v_ddl_kontakte','Kontakt auswählen...')
    setTimeout(function()
    {
      $('#add_selecttransformKontaktAquise').val(clicked_fkKontaktUID)
      $('#add_selecttransformKontaktAquise').trigger('change')
    },2000)


    $('#hiddenVal_transformAquise_KontaktUID').val($(this).parent().attr('id'))

    d = new Date()
    y = d.getFullYear().toString().substr(2,2)

    clicked_KVNummer = $(this).parent().parent().parent().children()[1].innerText
    clicked_googleGuid = $(this).parent().parent().parent().children()[2].innerText
    clicked_fkKontaktUID = $(this).parent().attr('data-kontaktUID')

    clicked_vorname = $(this).parent().parent().parent().children()[3].innerText
    clicked_nachname = $(this).parent().parent().parent().children()[4].innerText
    clicked_email = $(this).parent().parent().parent().children()[5].innerText
    clicked_tel = $(this).parent().parent().parent().children()[6].innerText
    clicked_adresse = $(this).parent().parent().parent().children()[7].innerText
    clicked_ort = $(this).parent().parent().parent().children()[8].innerText
    clicked_status = $(this).parent().parent().parent().children()[9].innerText
    clicked_notiz = $(this).parent().parent().parent().children()[10].innerText

    $('#aF_rowNachname_val').val(clicked_nachname)
    $('#aF_rowVorname_val').val(clicked_vorname)
    $('#aF_rowEmail_val').val(clicked_email)
    $('#aF_rowTelefon_val').val(clicked_tel)
    $('#aF_rowAdresse_val').val(clicked_adresse)
    $('#aF_rowKundennummer_val').val(clicked_googleGuid)
    $('#aF_rowOrt_val').val(clicked_ort)
    $('#aF_rowStatus_val').val(clicked_status)
    $('#aF_rowNotiztext_val').val(clicked_notiz)

    if (clicked_googleGuid == "")
    {
      $('.KontaktFehlt').html('Sie müssen noch einen Kontakt auswählen.')
      $('.KontaktFehlt').css('color','#ff4e4e')
    }
    else
    {
      $('.KontaktFehlt').html('Kontakt schon vorausgefüllt.')
      $('.KontaktFehlt').css('color','#13b813')
      //ssetTimeout()

    }

    async_DBMODULE.getMaxKVNummerJahr(d.getFullYear().toString()).then(function(result_kvNummer) 
    {
        async_DBMODULE.getMaxKVTeil(d.getFullYear().toString(), result_kvNummer).then(function(result_kvTeil) 
        {
            if (parseInt(result_kvTeil) <= 0)
                result_kvTeil = 1

            transformKVNummer = y + String(result_kvNummer).padStart(4,'0') + ' / U ' + ' / 1 - A'

            $('.transform_auqiseForm_Header').html(clicked_KVNummer + ' --> KV' + transformKVNummer)

            console.log('FERTIG')
        })        
    })   

    

  })

  $(document).on('click','.reactivateIconDivKunden', function (event)     
  {    
    $('.sideBar_reactivateDivKunden').css('display','flex')

    $('#hiddenVal_reactivate_divKundenUID').val($(this).parent().attr('id'))

    clicked_KVNummer = $(this).parent().parent().parent().children()[1].innerText
    $('.reactivate_divKundenForm_Header').html(clicked_KVNummer + ' reaktivieren ')

    clicked_status = $(this).parent().parent().parent().children()[9].innerText
    $('#aDKF_rowStatus_val').val(clicked_status)
  })  

  $(document).on('click','.reactivateIconAquise', function (event)     
  {    
    $('.sideBar_reactivateAquise').css('display','flex')

    $('#hiddenVal_transformAquise_KontaktUID').val($(this).parent().attr('id'))

    clicked_KVNummer = $(this).parent().parent().parent().children()[1].innerText
    $('.reactivate_auqiseForm_Header').html(clicked_KVNummer + ' reaktivieren ')

    clicked_status = $(this).parent().parent().parent().children()[9].innerText
    $('#aRF_rowStatus_val').val(clicked_status)
  })  

  function archiviereTermin(terminUID)
  {
    console.log('archiviereTermin: ' + terminUID)
    sql = 'UPDATE termin SET TERMIN_ABGESCHLOSSEN = 1 WHERE UID = ' + terminUID     

    sqliteSYNC.connect(dbPath)     
    rc_update = sqliteSYNC.run(sql)  
    sqliteSYNC.close()    
  }

  function dearchiviereTermin(terminUID)
  {
    console.log('archiviereTermin: ' + terminUID)
    sql = 'UPDATE termin SET TERMIN_ABGESCHLOSSEN = 0 WHERE UID = ' + terminUID     

    sqliteSYNC.connect(dbPath)     
    rc_update = sqliteSYNC.run(sql)  
    sqliteSYNC.close()    
  }  

  function protocolTermin(terminUID)
  {
    console.log('protocolTermin: ' + terminUID)
    var d = new Date()
    var month = d.getMonth()+1
    var day = d.getDate()    
    //var todayDate = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + d.getFullYear()
    var todayDate = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day 
    var actualTime = pad(d.getHours(),2) + ':' + pad(d.getMinutes(),2)

    datumVal = todayDate + ' ' + actualTime

    insertSql = 'INSERT INTO protokoll (DATUM, TEXT) VALUES ("' + datumVal + '",(SELECT text_sonstiges FROM mv_termine WHERE UID = ' + terminUID + '))'
    console.log(insertSql)

    sqliteSYNC.connect(dbPath)     
    rc_insert = sqliteSYNC.run(insertSql)  
    sqliteSYNC.close()    
  }  

  function fillTermineSOKE()
  {
    console.log('fillTermineSOKE...')
    sql = 'SELECT * FROM v_soke ORDER BY TERMIN_AB ASC'

    sqliteSYNC.connect(dbPath)     
    rows_soke = sqliteSYNC.run(sql)  

    $('.termineSOKE_body').empty()

    for (i = 0; i < rows_soke.length; ++i)   
    {
        actDate = new Date(rows_soke[i].TERMIN_AB)
        var day = actDate.getDate()
        var month = actDate.getMonth()+1        
        dateWeekday = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + actDate.getFullYear() 
        weekday = getWeekday(dateWeekday)   
        //var actualTime = pad(actDate.getHours(),2) + ':' + pad(actDate.getMinutes(),2)    
        if (rows_soke[i].TERMIN_AB != "")
        {
          forDate = String(actDate.getFullYear()).substring(2,4) + ((''+month).length<2 ? '0' : '') + month + ((''+day).length<2 ? '0' : '') + day + ',' + weekday + '. ' //+ actualTime    
        }
        else
        {
          forDate = ''
        }
        

        htmlRow = '<div class="termineSOKE_body_Row" style="box-sizing:border-box;min-width:0;width:100%;display:flex">'
         htmlRow += '<div class="termineSOKE_body_Row_Datum">'
           htmlRow += forDate
         htmlRow += '</div>'
         // Einheitlicher Maßstab: ein Termin entspricht 7 Pixel Balkenlänge.
         // Anzahl zusätzlich rechts neben jedem farbigen Balken anzeigen.
         const sokeValues = [
           { count: Number(rows_soke[i].ANZAHL_SOKE) || 0, label: 'SOKE', color: '#f5a623' },
           { count: Number(rows_soke[i].ANZAHL_SONSTIGES) || 0, label: 'Sonstige', color: '#48a9f8' },
           { count: Number(rows_soke[i].ANZAHL_GESAMT) || 0, label: 'Gesamt', color: '#69c36d' }
         ];
         for (const item of sokeValues) {
           const count = Math.max(0, item.count);
           const barWidth = count * 7;
           htmlRow += '<div class="termineSOKE_body_Row_Anzahl" '
             + 'style="width:245px;min-width:245px;box-sizing:border-box;display:flex;align-items:center;padding:4px 8px;overflow:hidden" '
             + 'title="' + item.label + ': ' + count + '">'
             + '<div style="height:16px;width:' + barWidth + 'px;max-width:calc(100% - 34px);'
             + 'background:' + item.color + ';border-radius:3px;flex-shrink:1"></div>'
             + '<span style="margin-left:6px;min-width:24px;color:#fff;font-size:12px;'
             + 'font-weight:600;text-align:right;flex-shrink:0">' + count + '</span>'
             + '</div>';
         }
        htmlRow += '</div>'

        $('.termineSOKE_body').append(htmlRow)
    }    

    sqliteSYNC.close()    
  }

  function fillTerminHistory(terminUID)
  {
    sql = 'SELECT * FROM termin_historie WHERE FK_TERMIN_UID = ' + terminUID + ' ORDER BY DATUM ASC'
    console.log('fillTerminHistory: ' + terminUID)

    sqliteSYNC.connect(dbPath)     
    rows_historie = sqliteSYNC.run(sql)  

    $('.terminHistory_body').empty()

    for (i = 0; i < rows_historie.length; ++i)   
    {
        actDate = new Date(rows_historie[i].DATUM)
        var day = actDate.getDate()
        var month = actDate.getMonth()+1        
        dateWeekday = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + actDate.getFullYear() 
        weekday = getWeekday(dateWeekday)   
        var actualTime = pad(actDate.getHours(),2) + ':' + pad(actDate.getMinutes(),2)    
        forDate = String(actDate.getFullYear()).substring(2,4) + ((''+month).length<2 ? '0' : '') + month + ((''+day).length<2 ? '0' : '') + day + ',' + weekday + '. ' + actualTime    

        htmlRow = '<div class="terminHistory_body_Row">'
         htmlRow += '<div class="terminHistory_body_Row_Datum">'
           htmlRow += forDate
         htmlRow += '</div>'
         htmlRow += '<div class="terminHistory_body_Row_Ereignis">'
           htmlRow += rows_historie[i].EREIGNIS
         htmlRow += '</div>'
        htmlRow += '</div>'

        $('.terminHistory_body').append(htmlRow)
    }

    sqliteSYNC.close()    
  }

function optionalForeignKey(value)
{
    if (
        value === undefined ||
        value === null ||
        String(value).trim() === '' ||
        String(value).trim() === '0' ||
        String(value).trim() === '-1' ||
        String(value).trim().toLowerCase() === 'undefined'
    ) {
        return null;
    }

    const uid = Number(value);

    if (!Number.isSafeInteger(uid) || uid <= 0) {
        throw new Error('Invalid optional foreign-key UID: ' + value);
    }

    return uid;
}

  // function updateTermin()
  // {
  //    terminUID = $('.terminEntrySelected .terminEntry').attr('id')
  //    console.log('terminUID: ' + terminUID)

  //    form_eingabeDatum = $('#tDF_rowEingabedatum_val').val() + ' ' + $('#tDF_rowEingabedatumtime_val').val()
  //    //  form_eingabeDatum = formatDateforDB(form_eingabeDatum)
  //    console.log('form_eingabeDatum: ' + form_eingabeDatum)

  //    form_terminhauptart_uid = $('#addDF_selectTerminhauptart').val()
  //    form_terminhauptart_kuerzel = $('#addDF_selectTerminhauptart option:selected').text().substring(0,3)

  //    form_terminart2_kuerzel = $('#tDF_rowTermint2_val').val()

  //    form_mainuser = $('#addDF_selectMainuser').val()
  //    split_valMainuser = form_mainuser.split('_')

  //    form_beziehungart_uid = split_valMainuser[0]
  //    console.log('form_beziehungart_uid: ' + form_beziehungart_uid)

  //    form_beziehung_uid = split_valMainuser[1]
  //    console.log('form_beziehung_uid: ' + form_beziehung_uid)

  //    updateColumn = ""
  //    switch(form_beziehungart_uid)
  //    {
  //      case "1": updateColumn = ', FK_PROJEKT_UID = ?, FK_KONTAKT_UID = NULL, FK_OFFERT_UID = NULL, FK_AQUISE_UID = NULL, FK_DIVKUNDEN_UID = NULL'
  //        break
 
  //      case "2": updateColumn = ', FK_KONTAKT_UID = ?, FK_PROJEKT_UID = NULL, FK_OFFERT_UID = NULL, FK_AQUISE_UID = NULL, FK_DIVKUNDEN_UID = NULL'
  //        break
 
  //      case "3": updateColumn = ', FK_OFFERT_UID = ?, FK_PROJEKT_UID = NULL, FK_KONTAKT_UID = NULL, FK_AQUISE_UID = NULL, FK_DIVKUNDEN_UID = NULL'
  //        break

  //      case "4": updateColumn = ', FK_AQUISE_UID = ?, FK_OFFERT_UID = NULL, FK_PROJEKT_UID = NULL, FK_KONTAKT_UID = NULL, FK_DIVKUNDEN_UID = NULL'
  //        break         

  //      case "5": updateColumn = ', FK_DIVKUNDEN_UID = ?, FK_OFFERT_UID = NULL, FK_PROJEKT_UID = NULL, FK_KONTAKT_UID = NULL, FK_AQUISE_UID = NULL'
  //        break
  //    }

  //    console.log('form_mainuser: ' + form_mainuser)
  //    form_freitext = $('#tDF_rowFreitext_val').val()
  //    console.log('form_freitext: ' + form_freitext)
  //    form_kw = $('#tDF_rowKW_val').val()
  //    console.log('form_kw: ' + form_kw)


  //    form_datumAb = $('#tDF_rowDatumAb_val').val()
  //    //form_datumAb = formatDateforDB(form_datumAb)
  //    console.log('form_datumAb: ' + form_datumAb)

  //    form_datumBis = $('#tDF_rowDatumBis_val').val()
  //    //form_datumBis = formatDateforDB(form_datumBis)
  //    console.log('form_datumBis: ' + form_datumBis)

  //    check_datumAb = new Date(form_datumAb)
  //    check_datumBis = new Date(form_datumBis)

  //    if (check_datumAb > check_datumBis)
  //    {
  //       showMessageBox('info','Bis-Datum darf nicht kleiner als das Von-Datum sein!')
  //       return 0
  //    }

  //    form_zeitVon = $('#tDF_rowZeitVon_val').val()
  //    form_zeitBis = $('#tDF_rowZeitBis_val').val()

  //    form_prio1 = $('#addDF_selectPrio1').val()
  //    form_prio2 = $('#addDF_selectPrio2').val()
  //    form_prio3 = $('#addDF_selectPrio3').val()

  //    form_prioKommentar = $('#tDF_rowPrioKommentar_val').val()

  //    form_art1 = $('#addDF_selectTerminart1').val()
  //    form_art2 = $('#addDF_selectTerminart2').val()
  //    form_art3 = $('#addDF_selectTerminart3').val()

  //    from_terminText = $('#tDF_rowTermintext_val').val()

  //    var d = new Date()
  //    var month = d.getMonth()+1
  //    var day = d.getDate()
           
  //    var todayDate = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day 
  //    var actualTime = pad(d.getHours(),2) + ':' + pad(d.getMinutes(),2)
  //    form_erstelltAm = todayDate + ' ' + actualTime

  //    let updateSql = "UPDATE termin SET GEAENDERT_AM = ?, EINGABEDATUM = ?, FK_TERMINHAUPTART_UID = ?, TERMINHAUPTART_KUERZEL = ?, TERMINART2_KUERZEL = ?, FK_TERMINBEZIEHUNGART_UID = ?" + updateColumn + ", FREITEXT = ?, KW = ?, TERMIN_AB = ?, VON = ?, BIS = ?, TERMIN_BIS = ?, FK_PRIORITAET_1 = ?, FK_PRIORITAET_2 = ?, FK_PRIORITAET_3 = ?, PRIO_KOMMENTAR = ?, FK_TERMINART_1 = ?, FK_TERMINART_2 = ?, FK_TERMINART_3 = ?, TERMINTEXT = ? WHERE UID = ?"

  //    console.log('updateSql: ' + updateSql)


  //    sqliteSYNC.connect(dbPath)     
  //    update_UID = sqliteSYNC.run(updateSql, [form_erstelltAm, form_eingabeDatum, form_terminhauptart_uid, form_terminhauptart_kuerzel, form_terminart2_kuerzel, form_beziehungart_uid, form_beziehung_uid, form_freitext, form_kw, form_datumAb, form_zeitVon, form_zeitBis, form_datumBis, form_prio1, form_prio2, form_prio3, form_prioKommentar, form_art1, form_art2, form_art3, from_terminText, terminUID])  

  //    console.log('update erfolgreich: ' + update_UID)

  //    sqliteSYNC.close()     

  //    return 1
  // }



  function updateTermin()
  {
      // Optional foreign keys:
      // -1, 0 and empty values mean "no selection".
      function optionalForeignKey(value)
      {
          if (
              value === undefined ||
              value === null ||
              ['', '0', '-1', 'undefined', 'null'].includes(
                  String(value).trim().toLowerCase()
              )
          ) {
              return null;
          }

          const uid = Number(value);

          if (!Number.isSafeInteger(uid) || uid <= 0) {
              throw new Error(
                  'Invalid optional foreign-key UID: ' + value
              );
          }

          return uid;
      }

      function requiredForeignKey(value, fieldName)
      {
          if (
              value === undefined ||
              value === null ||
              String(value).trim() === ''
          ) {
              throw new Error(fieldName + ' is missing');
          }

          const uid = Number(value);

          if (!Number.isSafeInteger(uid) || uid <= 0) {
              throw new Error(
                  fieldName + ' has invalid UID: ' + value
              );
          }

          return uid;
      }

      // --------------------------------------------------
      // Appointment UID
      // --------------------------------------------------

      const terminUID =
          $('.terminEntrySelected .terminEntry').attr('id');

      console.log('updateTermin - terminUID:', terminUID);

      // --------------------------------------------------
      // Form values
      // --------------------------------------------------

      const form_eingabeDatum =
          $('#tDF_rowEingabedatum_val').val() + ' ' +
          $('#tDF_rowEingabedatumtime_val').val();

      console.log('Terminhauptart dropdown:', {
          exists: $('#addDF_selectTerminhauptart').length,
          value: $('#addDF_selectTerminhauptart').val(),
          selectedIndex: $('#addDF_selectTerminhauptart')[0]?.selectedIndex,
          options: $('#addDF_selectTerminhauptart option').length
      });

      const form_terminhauptart_uid =
          $('#addDF_selectTerminhauptart').val();

      const form_terminhauptart_kuerzel =
          $('#addDF_selectTerminhauptart option:selected')
              .text()
              .substring(0, 3);

      const form_terminart2_kuerzel =
          $('#tDF_rowTermint2_val').val();

      const form_mainuser =
          $('#addDF_selectMainuser').val();

      if (
          typeof form_mainuser !== 'string' ||
          !form_mainuser.includes('_')
      ) {
          showMessageBox(
              'info',
              'Bitte eine gültige Zuordnung auswählen!'
          );
          return 0;
      }

      const split_valMainuser = form_mainuser.split('_');

      const form_beziehungart_uid = split_valMainuser[0];
      const form_beziehung_uid = split_valMainuser[1];

      console.log('form_mainuser:', form_mainuser);
      console.log('form_beziehungart_uid:', form_beziehungart_uid);
      console.log('form_beziehung_uid:', form_beziehung_uid);

      // --------------------------------------------------
      // Relationship column
      // --------------------------------------------------

      let updateColumn = '';
      let relationshipColumnName = '';

      switch (form_beziehungart_uid)
      {
          case '1':
              relationshipColumnName = 'FK_PROJEKT_UID';
              updateColumn =
                  ', FK_PROJEKT_UID = ?' +
                  ', FK_KONTAKT_UID = NULL' +
                  ', FK_OFFERT_UID = NULL' +
                  ', FK_AQUISE_UID = NULL' +
                  ', FK_DIVKUNDEN_UID = NULL';
              break;

          case '2':
              relationshipColumnName = 'FK_KONTAKT_UID';
              updateColumn =
                  ', FK_KONTAKT_UID = ?' +
                  ', FK_PROJEKT_UID = NULL' +
                  ', FK_OFFERT_UID = NULL' +
                  ', FK_AQUISE_UID = NULL' +
                  ', FK_DIVKUNDEN_UID = NULL';
              break;

          case '3':
              relationshipColumnName = 'FK_OFFERT_UID';
              updateColumn =
                  ', FK_OFFERT_UID = ?' +
                  ', FK_PROJEKT_UID = NULL' +
                  ', FK_KONTAKT_UID = NULL' +
                  ', FK_AQUISE_UID = NULL' +
                  ', FK_DIVKUNDEN_UID = NULL';
              break;

          case '4':
              relationshipColumnName = 'FK_AQUISE_UID';
              updateColumn =
                  ', FK_AQUISE_UID = ?' +
                  ', FK_OFFERT_UID = NULL' +
                  ', FK_PROJEKT_UID = NULL' +
                  ', FK_KONTAKT_UID = NULL' +
                  ', FK_DIVKUNDEN_UID = NULL';
              break;

          case '5':
              relationshipColumnName = 'FK_DIVKUNDEN_UID';
              updateColumn =
                  ', FK_DIVKUNDEN_UID = ?' +
                  ', FK_OFFERT_UID = NULL' +
                  ', FK_PROJEKT_UID = NULL' +
                  ', FK_KONTAKT_UID = NULL' +
                  ', FK_AQUISE_UID = NULL';
              break;

          default:
              showMessageBox(
                  'info',
                  'Ungültige Beziehungsart: ' +
                  form_beziehungart_uid
              );
              return 0;
      }

      // --------------------------------------------------
      // Other form fields
      // --------------------------------------------------

      const form_freitext =
          $('#tDF_rowFreitext_val').val();

      const form_kw =
          $('#tDF_rowKW_val').val();

      const form_datumAb =
          $('#tDF_rowDatumAb_val').val();

      const form_datumBis =
          $('#tDF_rowDatumBis_val').val();

      const check_datumAb = new Date(form_datumAb);
      const check_datumBis = new Date(form_datumBis);

      if (check_datumAb > check_datumBis)
      {
          showMessageBox(
              'info',
              'Bis-Datum darf nicht kleiner als das Von-Datum sein!'
          );
          return 0;
      }

      const form_zeitVon =
          $('#tDF_rowZeitVon_val').val();

      const form_zeitBis =
          $('#tDF_rowZeitBis_val').val();

      const form_prio1 =
          $('#addDF_selectPrio1').val();

      const form_prio2 =
          $('#addDF_selectPrio2').val();

      const form_prio3 =
          $('#addDF_selectPrio3').val();

      const form_prioKommentar =
          $('#tDF_rowPrioKommentar_val').val();

      const form_art1 =
          $('#addDF_selectTerminart1').val();

      const form_art2 =
          $('#addDF_selectTerminart2').val();

      const form_art3 =
          $('#addDF_selectTerminart3').val();

      const form_terminText =
          $('#tDF_rowTermintext_val').val();

      // --------------------------------------------------
      // Current date/time
      // --------------------------------------------------

      const d = new Date();

      const todayDate =
          d.getFullYear() + '-' +
          String(d.getMonth() + 1).padStart(2, '0') + '-' +
          String(d.getDate()).padStart(2, '0');

      const actualTime =
          String(d.getHours()).padStart(2, '0') + ':' +
          String(d.getMinutes()).padStart(2, '0');

      const form_erstelltAm =
          todayDate + ' ' + actualTime;

      // --------------------------------------------------
      // SQL statement
      // --------------------------------------------------

      const updateSql =
          'UPDATE termin SET ' +
          'GEAENDERT_AM = ?, ' +
          'EINGABEDATUM = ?, ' +
          'FK_TERMINHAUPTART_UID = ?, ' +
          'TERMINHAUPTART_KUERZEL = ?, ' +
          'TERMINART2_KUERZEL = ?, ' +
          'FK_TERMINBEZIEHUNGART_UID = ?' +
          updateColumn +
          ', FREITEXT = ?' +
          ', KW = ?' +
          ', TERMIN_AB = ?' +
          ', VON = ?' +
          ', BIS = ?' +
          ', TERMIN_BIS = ?' +
          ', FK_PRIORITAET_1 = ?' +
          ', FK_PRIORITAET_2 = ?' +
          ', FK_PRIORITAET_3 = ?' +
          ', PRIO_KOMMENTAR = ?' +
          ', FK_TERMINART_1 = ?' +
          ', FK_TERMINART_2 = ?' +
          ', FK_TERMINART_3 = ?' +
          ', TERMINTEXT = ?' +
          ' WHERE UID = ?';

      // --------------------------------------------------
      // SQL parameters
      // --------------------------------------------------

      let updateParams;

      try
      {
          updateParams = [
              form_erstelltAm,
              form_eingabeDatum,

              // Protokolle have no Terminhauptart; store NULL instead.
              $('#termine .wrapperMenu_entry_selected').text().trim() === 'Protokolle'
                  ? optionalForeignKey(form_terminhauptart_uid)
                  : requiredForeignKey(
                      form_terminhauptart_uid,
                      'FK_TERMINHAUPTART_UID'
                  ),

              form_terminhauptart_kuerzel,
              form_terminart2_kuerzel,

              requiredForeignKey(
                  form_beziehungart_uid,
                  'FK_TERMINBEZIEHUNGART_UID'
              ),

              requiredForeignKey(
                  form_beziehung_uid,
                  relationshipColumnName
              ),

              form_freitext,
              form_kw,
              form_datumAb,
              form_zeitVon,
              form_zeitBis,
              form_datumBis,

              // These six fields now use optionalForeignKey().
              optionalForeignKey(form_prio1),
              optionalForeignKey(form_prio2),
              optionalForeignKey(form_prio3),

              form_prioKommentar,

              optionalForeignKey(form_art1),
              optionalForeignKey(form_art2),
              optionalForeignKey(form_art3),

              form_terminText,

              requiredForeignKey(
                  terminUID,
                  'Termin UID'
              )
          ];
      }
      catch (err)
      {
          console.error(
              'updateTermin: Parameter validation failed:',
              err
          );

          showMessageBox(
              'info',
              'Ungültige Termindaten: ' + err.message
          );

          return 0;
      }

      // --------------------------------------------------
      // Debug information
      // --------------------------------------------------

      const parameterNames = [
          'GEAENDERT_AM',
          'EINGABEDATUM',
          'FK_TERMINHAUPTART_UID',
          'TERMINHAUPTART_KUERZEL',
          'TERMINART2_KUERZEL',
          'FK_TERMINBEZIEHUNGART_UID',
          relationshipColumnName,
          'FREITEXT',
          'KW',
          'TERMIN_AB',
          'VON',
          'BIS',
          'TERMIN_BIS',
          'FK_PRIORITAET_1',
          'FK_PRIORITAET_2',
          'FK_PRIORITAET_3',
          'PRIO_KOMMENTAR',
          'FK_TERMINART_1',
          'FK_TERMINART_2',
          'FK_TERMINART_3',
          'TERMINTEXT',
          'UID'
      ];

      console.log('========== UPDATE TERMIN ==========');
      console.log('Appointment UID:', terminUID);
      console.log('SQL:', updateSql);

      console.table(
          updateParams.map((value, index) => ({
              parameter: index + 1,
              column: parameterNames[index],
              value: value
          }))
      );

      // --------------------------------------------------
      // Execute UPDATE
      // --------------------------------------------------

      let databaseConnected = false;

      try
      {
          sqliteSYNC.connect(dbPath);
          databaseConnected = true;

      // --------------------------------------------------
      // FOREIGN KEY DIAGNOSTIC
      // --------------------------------------------------

      const fkChecks = [
          ['FK_TERMINBEZIEHUNGART_UID', '_stamm_terminbeziehungart', updateParams[5]],
          [relationshipColumnName, {
              FK_PROJEKT_UID: 'projekt',
              FK_KONTAKT_UID: 'kontakt',
              FK_OFFERT_UID: 'offert',
              FK_AQUISE_UID: 'aquise',
              FK_DIVKUNDEN_UID: 'diverseKunden'
          }[relationshipColumnName], updateParams[6]],

          ['FK_PRIORITAET_1', '_stamm_terminprioritaet', updateParams[13]],
          ['FK_PRIORITAET_2', '_stamm_terminprioritaet', updateParams[14]],
          ['FK_PRIORITAET_3', '_stamm_terminprioritaet', updateParams[15]],

          ['FK_TERMINART_1', '_stamm_terminart', updateParams[17]],
          ['FK_TERMINART_2', '_stamm_terminart', updateParams[18]],
          ['FK_TERMINART_3', '_stamm_terminart', updateParams[19]]
      ];

      let invalidFK = false;

      for (const [column, table, uid] of fkChecks) {
          if (uid === null) {
              continue;
          }

          const result = sqliteSYNC.run(
              `SELECT UID FROM "${table}" WHERE UID = ?`,
              [uid]
          );

          if (result && result.error) {
              throw result.error;
          }

          // Adjust this check if your sqliteSYNC wrapper
          // returns SELECT results in a different format.
          if (!Array.isArray(result)) {
              throw new Error(
                  'Unexpected SELECT result format for ' + table
              );
          }

          if (result.length === 0) {
              console.error(
                  'INVALID FOREIGN KEY:',
                  column,
                  'Table:', table,
                  'UID:', uid
              );
              invalidFK = true;
          } else {
              console.log('FOREIGN KEY OK:', column, uid);
          }
      }

      if (invalidFK) {
          throw new Error(
              'One or more referenced database records do not exist.'
          );
      }          

          const updateResult = sqliteSYNC.run(
              updateSql,
              updateParams
          );

          // native_sqlite_compat.js returns { error }
          // when a SQL operation fails.
          if (
              updateResult &&
              typeof updateResult === 'object' &&
              updateResult.error
          ) {
              throw updateResult.error;
          }

          console.log(
              'updateTermin successful:',
              updateResult
          );

          return 1;
      }
      catch (err)
      {
          console.error(
              'updateTermin FAILED:',
              err
          );

          if (
              err.message &&
              err.message.includes(
                  'FOREIGN KEY constraint failed'
              )
          ) {
              console.error(
                  'Foreign-key failure for appointment:',
                  terminUID
              );

              console.error(
                  'Check relationship UID, priorities ' +
                  'and appointment types in the parameter table.'
              );
          }

          showMessageBox(
              'info',
              'Termin konnte nicht gespeichert werden: ' +
              err.message
          );

          return 0;
      }
      finally
      {
          if (databaseConnected)
          {
              sqliteSYNC.close();
          }
      }
  }



  function deleteProtocol(protocolUID)
  {
    console.log('function deleteProtocol ... ' + protocolUID)

    let deleteSql = "DELETE FROM termin WHERE uid = " + protocolUID
    let deleteMVSql = "DELETE FROM mv_protokolle WHERE uid = " + protocolUID
    let deleteBeziehungSql = "DELETE FROM termin_beziehung WHERE fk_termin_uid = " + protocolUID
    let deleteHistorieSql = "DELETE FROM termin_historie WHERE fk_termin_uid = " + protocolUID
    console.log('deleteSql: ' + deleteSql)

    sqliteSYNC.connect(dbPath)
    sqliteSYNC.run(deleteSql, [])    
    sqliteSYNC.run(deleteMVSql, [])    
    sqliteSYNC.run(deleteBeziehungSql, [])    
    sqliteSYNC.run(deleteHistorieSql, [])    
    sqliteSYNC.close()     

    //showMessageBox('info','Protokoll erfolgreich gelöscht!')

    event.stopPropagation()
  }

  function getBudgetFilter()
  {
      rc = ''
      const allBelegkreisArtValues = Array.from(document.querySelectorAll('input[name="belegkreisArt"]')).map(cb => ({
        id: cb.id,
        value: cb.value,
        checked: cb.checked
      }))

      if (allBelegkreisArtValues[0].checked == true)
      {
          console.log('-- ALLE checked')
          rc = ''
      }
      else
      {
          console.log('-- ALLE NOT checked')

          rc = ' AND KASSA_ART_UID IN ('
          // i=1 because first element is ALL option
          for (let i = 1; i < allBelegkreisArtValues.length; i++) 
          {
              // console.log(allBelegkreisArtValues[i].value)
              // console.log(allBelegkreisArtValues[i].checked)

              if (allBelegkreisArtValues[i].checked == true)
              {
                  rc += allBelegkreisArtValues[i].value                  
                  rc += ','
              }
          }
          rc = rc.slice(0, -1)
          rc += ')'          
      }
      console.log('RC: ' + rc)

      return rc
  }

  function getTermineFilter()
  {
    selectValue = $('input[name="modulArt"]:checked')[0].value
    ddValue = $('#selectMainuser').val()    

    if (parseInt(ddValue) == -1)
      ddValue = 0

    if (selectValue == 0 && ddValue != 0)
    {
      ddText = $('#selectMainuser').find(':selected')[0].innerText
      firstTwoCharText = ddText.substring(0,2)

      switch(firstTwoCharText)
      {
        case "GU": selectValue = 2
          break

        case "KV": selectValue = 3
          break

        case "XX": selectValue = 4
          break
        
        case "DK": selectValue = 5
          break

        default: selectValue = 1
          break
      }
    }
    console.log('selectValue: ' + selectValue)
    console.log('ddValue: ' + ddValue)
  
    // selectValueBeziehung = $('input[name="modulArtBez"]:checked')[0].value    
    // ddValueBeziehung = $('#selectBeziehung').val()
    
    // if (parseInt(ddValueBeziehung) == -1)
    //   ddValueBeziehung = 0

    // if (selectValueBeziehung == 0 && ddValueBeziehung != 0)
    // {
    //   ddTextBeziehung = $('#selectBeziehung').find(':selected')[0].innerText
    //   firstTwoCharTextBeziehung = ddTextBeziehung.substring(0,2)

    //   switch(firstTwoCharTextBeziehung)
    //   {
    //     case "GU": selectValueBeziehung = 2
    //       break

    //     case "KV": selectValueBeziehung = 3
    //       break

    //     case "XX": selectValueBeziehung = 4
    //       break       
          
    //     case "DK": selectValueBeziehung = 5
    //       break

    //     default: selectValueBeziehung = 1
    //       break
    //   }
    // }   
    // console.log('selectValueBeziehung: ' + selectValueBeziehung)
    // console.log('ddValueBeziehung: ' + ddValueBeziehung)

    logicalOperator = $('input[name="switch"]:checked').attr('val')
    console.log('logicalOperator (1-und,2-oder): ' + logicalOperator)

    val_datumAb = $('#inputZeitraumVon').val()
    var d = new Date(val_datumAb)
    var month = d.getMonth()+1
    if (isNaN(month))
    {     
      val_datumAb = ''     
      console.log('val_datumAb: NaN')
    }
    else
    {
      // var day = d.getDate()
      // val_datumAb = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + d.getFullYear()
      console.log('val_datumAb: ' + val_datumAb)
    }    

    val_datumBis = $('#inputZeitraumBis').val()
    var d = new Date(val_datumBis)
    var month = d.getMonth()+1
    if (isNaN(month))
    {     
      val_datumBis = ''     
      console.log('val_datumBis: NaN')
    }
    else
    {
      // var day = d.getDate()
      // val_datumBis = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + d.getFullYear()
      console.log('val_datumBis: ' + val_datumBis)
    }            

    // selected wrapperMenu
    wrapperMenuId = $('section#termine .wrapperMenu_entry_selected').attr('id')

    terminAbgeschlossen = 0
    switchTerminProtokoll = 0

    switch (wrapperMenuId)
    {
        case "termin": switchTerminProtokoll = 0
          break;

        case "protokoll": switchTerminProtokoll = 1
          break;

        case "terminProtokoll": switchTerminProtokoll = 2
            break;          

        case "archiv": terminAbgeschlossen = 1
            break;            
    }

    ////////////////////////////// Terminhauptart

      terminhauptart_sql = ''
      const allTerminhauptartValues = Array.from(document.querySelectorAll('input[name="terminHauptart"]')).map(cb => ({
        id: cb.id,
        value: cb.value,
        checked: cb.checked
      }))

      if (allTerminhauptartValues[0].checked == true)
      {
          console.log('-- ALLE checked')
          terminhauptart_sql = ''
      }
      else
      {
          console.log('-- ALLE NOT checked')

          terminhauptart_sql = ' FK_TERMINHAUPTART_UID IN ('
          // i=1 because first element is ALL option
          for (let i = 1; i < allTerminhauptartValues.length; i++) 
          {
              // console.log(allBelegkreisArtValues[i].value)
              // console.log(allBelegkreisArtValues[i].checked)

              if (allTerminhauptartValues[i].checked == true)
              {
                  terminhauptart_sql += allTerminhauptartValues[i].value                  
                  terminhauptart_sql += ','
              }
          }
          terminhauptart_sql = terminhauptart_sql.slice(0, -1)
          terminhauptart_sql += ')'          
      }    

    ///////////////////////////////

    filter_terminart2 = $('#filter_selectTerminart2').val()
    filter_terminart2_kuerzel = $('#filter_selectTerminart2').find(':selected').text()

    filter_terminart2_sql = ''
    if (filter_terminart2 != -1)
    {
      filter_terminart2_sql = ' (TERMINART2_KUERZEL = "' + filter_terminart2_kuerzel + '")'
    }

    console.log('filter_terminart2_sql: ' + filter_terminart2_sql)

    // Jede gewaehlte Prioritaet in allen drei Prioritaets-Spalten suchen.
    // Mehrere ausgewaehlte Werte sind innerhalb der Gruppe ODER-verknuepft.
    const selectedPrioIds = ['#filter_selectPrio1', '#filter_selectPrio2', '#filter_selectPrio3']
      .map(selector => Number($(selector).val()))
      .filter(uid => Number.isSafeInteger(uid) && uid > 0);
    const uniquePrioIds = [...new Set(selectedPrioIds)];
    prio_sql = uniquePrioIds.length
      ? '(' + uniquePrioIds.flatMap(uid => [1, 2, 3]
          .map(slot => 'FK_PRIORITAET_' + slot + ' = ' + uid)).join(' OR ') + ')'
      : '';
    console.log('prio_sql: ' + prio_sql);

    // Jede gewaehlte Art in allen drei Art-Spalten suchen.
    const selectedArtIds = ['#filter_selectArt1', '#filter_selectArt2', '#filter_selectArt3']
      .map(selector => Number($(selector).val()))
      .filter(uid => Number.isSafeInteger(uid) && uid > 0);
    const uniqueArtIds = [...new Set(selectedArtIds)];
    art_sql = uniqueArtIds.length
      ? '(' + uniqueArtIds.flatMap(uid => [1, 2, 3]
          .map(slot => 'FK_TERMINART_' + slot + ' = ' + uid)).join(' OR ') + ')'
      : '';

    console.log('art_sql: ' + art_sql)

    params = new Array
    //params.push(selectValue, ddValue, selectValueBeziehung, ddValueBeziehung, logicalOperator, val_datumAb, val_datumBis, terminAbgeschlossen, switchTerminProtokoll)
    params.push(selectValue, ddValue, val_datumAb, val_datumBis, terminAbgeschlossen, switchTerminProtokoll, terminhauptart_sql, prio_sql, art_sql, filter_terminart2_sql)

    return params
  }

  $(document).on('click','#save-action-insertTermin', function (event)     
  {   
      console.log('termin update!')

      if ($('#termine .wrapperMenu_entry_selected')[0].innerText == 'Protokolle')
      {
          if (!showMessageBox('question','Sind Sie sicher das sie das Protokoll ändern wollen?'))
          {
            terminUID = $('.terminEntrySelected .terminEntry').attr('id')
            
            if (updateTermin())
            {
                termineParams = getTermineFilter()
                refreshTermine('terminTable',termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9]).then(function() {
                  
                  console.log('uid sollte tr selecten: ' + terminUID)
                  $('.terminEntry[id="' + terminUID + '"]').parent().parent().trigger('click')             

                  //showMessageBox('info','Protokoll erfolgreich gespeichert!')
                })
            }

          }
      }
      else
      {
            terminUID = $('.terminEntrySelected .terminEntry').attr('id')
            
            if (updateTermin())
            {

                termineParams = getTermineFilter()
                refreshTermine('terminTable',termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9]).then(function() {
                  
                  console.log('uid sollte tr selecten: ' + terminUID)
                  $('.terminEntry[id="' + terminUID + '"]').parent().parent().trigger('click')

                  //showMessageBox('info','Termin erfolgreich gespeichert!')
                })                      

            }
      }
  })
  
  // $(document).on('change','#tF_rowEingabedatum_val', function (event)  
  // {    
  //     form_Eingabedatum = $('#tF_rowEingabedatum_val').val()
  //     console.log('eingabedatum changed: ' + form_Eingabedatum)

  //     dateWeek = getWeekNumber(new Date(form_Eingabedatum))
  //     $('#tF_rowKW_val').val(dateWeek[1])
  // })

  $(document).on('change','#tF_rowEingabedatum_val', function (event)  
  {    
      form_Eingabedatum = $('#tF_rowEingabedatum_val').val()

      actDate = new Date(form_Eingabedatum)
      var day = actDate.getDate()
      var month = actDate.getMonth()+1        
      dateWeekday = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + actDate.getFullYear() 
      weekday = getWeekday(dateWeekday)   
      $('#tF_rowEingabedatum_day').val(weekday)      
  })  

  $(document).on('change','#tF_rowDatumAb_val', function (event)  
  {    
      form_Eingabedatum = $('#tF_rowDatumAb_val').val()
      console.log('datum_ab changed: ' + form_Eingabedatum)

      //$('#tF_rowDatumBis_val').val($('#tF_rowDatumAb_val').val()) 

      dateWeek = getWeekNumber(new Date(form_Eingabedatum))
      $('#tF_rowKW_val').val(dateWeek[1])

      actDate = new Date(form_Eingabedatum)
      var day = actDate.getDate()
      var month = actDate.getMonth()+1        
      dateWeekday = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + actDate.getFullYear() 
      weekday = getWeekday(dateWeekday)   
      $('#tF_rowDatumAb_day').val(weekday)      

      form_zeitVon = $('#tF_rowZeitVon_val').val()
      form_zeitBis = $('#tF_rowZeitBis_val').val()      

      if (form_zeitVon == '' && form_zeitBis == '')
      {
        console.log('Zeiten sind leer..')
        $('#tF_rowDatumBis_val').val($('#tF_rowDatumAb_val').val()) 
        fp_tF_rowDatumBis_val.setDate(form_Eingabedatum,true)
      }      
  })  

  $(document).on('change','#tF_rowDatumBis_val', function (event)  
  {    
      from_Eingabedatum_von = $('#tF_rowDatumAb_val').val() 
      form_Eingabedatum = $('#tF_rowDatumBis_val').val()
      $('#tF_rowDatumBis_day').val('')

      actDateVon = new Date(from_Eingabedatum_von)
      actDate = new Date(form_Eingabedatum)

      console.log('actDateVon: ' + actDateVon)
      console.log('actDate: ' + actDate)

      if (actDate < actDateVon)
      {
          showMessageBox('info','Bis-Datum darf nicht kleiner als das Von-Datum sein!')
          return
      }

      var day = actDate.getDate()
      var month = actDate.getMonth()+1        
      dateWeekday = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + actDate.getFullYear() 
      weekday = getWeekday(dateWeekday)   
      $('#tF_rowDatumBis_day').val(weekday)      

      if (form_Eingabedatum != '')
      {
          $('#tF_rowZeitVon_val').val('')
          $('#tF_rowZeitBis_val').val('')      
      }      
  })  

  $(document).on('change','#tF_rowZeitVon_val', function (event)  
  {    
      var theTime
      var newTime

      form_Eingabedatum = $('#tF_rowDatumAb_val').val()
      form_ZeitVon = $('#tF_rowZeitVon_val').val()
      console.log('datum_ab changed: ' + form_ZeitVon)

      val_switch = $('#cb3-8')[0].checked

      if (!val_switch)
      {
          theTime = form_Eingabedatum + " " + form_ZeitVon
          newTime = new Date(Date.parse(theTime) + 30*60*1000)          
      }
      else
      {
          theTime = form_Eingabedatum + " " + form_ZeitVon
          newTime = new Date(Date.parse(theTime))
      }

      console.log('newTime changed: ' + newTime)

      console.log('Von-Zeit: ' + form_ZeitVon)
      console.log('Bis-Zeit: ' + form_Eingabedatum)
      
      if (form_ZeitVon == '')
      {
          $('#tF_rowZeitVon_val').val('')
          $('#tF_rowZeitBis_val').val('')
      }      
      else
      {
          newHours = pad(newTime.getHours(),2)
          newMinutes = pad(newTime.getMinutes(),2)

          newTime_str = newHours + ':' + newMinutes
          $('#tF_rowZeitBis_val').val(newTime_str)
      }

      if (form_ZeitVon != '')
      {
        fp_tF_rowDatumBis_val.setDate('',true)
      }
  }) 

  

  // $(document).on('change','#tDF_rowEingabedatum_val', function (event)  
  // {    
  //     form_Eingabedatum = $('#tDF_rowEingabedatum_val').val()
  //     console.log('eingabedatum changed: ' + form_Eingabedatum)

  //     dateWeek = getWeekNumber(new Date(form_Eingabedatum))
  //     $('#tDF_rowKW_val').val(dateWeek[1])
  // })  

  $(document).on('change','#kassa_transaktionsDatum', function (event)  
  {  
      form_transaktionsDatum = $('#kassa_transaktionsDatum').val()

      weekday = getWeekday(form_transaktionsDatum)
      $('#kassa_transaktionsDatum_Tag').val(weekday)
  })

  $(document).on('change','#tF_rowbudgetDatum_val', function (event)  
  {  
      form_transaktionsDatum = $('#tF_rowbudgetDatum_val').val()

      weekday = getWeekday(form_transaktionsDatum)
      $('#tF_rowbudgetDatum_day').val(weekday)
  })  

  $(document).on('change','#tDF_rowDatumAb_val', function (event)  
  {    
      form_Eingabedatum = $('#tDF_rowDatumAb_val').val()
      console.log('eingabedatum changed: ' + form_Eingabedatum)
      $('#tDF_rowDatumAb_day').val('')

      dateWeek = getWeekNumber(new Date(form_Eingabedatum))
      $('#tDF_rowKW_val').val(dateWeek[1])

      actDate = new Date(form_Eingabedatum)
      var day = actDate.getDate()
      var month = actDate.getMonth()+1        
      dateWeekday = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + actDate.getFullYear() 
      weekday = getWeekday(dateWeekday)   
      $('#tDF_rowDatumAb_day').val(weekday)

      form_zeitVon = $('#tDF_rowZeitVon_val').val()
      form_zeitBis = $('#tDF_rowZeitBis_val').val()

      if (form_zeitVon == '' && form_zeitBis == '')
      {
        console.log('Zeiten sind leer..')
        fp_tDF_rowDatumBis_val.setDate(form_Eingabedatum,true)
      }
  })  

  $(document).on('change','#tDF_rowDatumBis_val', function (event)  
  {    
      from_Eingabedatum_von = $('#tDF_rowDatumAb_val').val() 
      form_Eingabedatum = $('#tDF_rowDatumBis_val').val()
      $('#tDF_rowDatumBis_day').val('')

      actDateVon = new Date(from_Eingabedatum_von)
      actDate = new Date(form_Eingabedatum)

      console.log('actDateVon: ' + actDateVon)
      console.log('actDate: ' + actDate)

      if (actDate < actDateVon)
      {
          showMessageBox('info','Bis-Datum darf nicht kleiner als das Von-Datum sein!')
          return
      }

      var day = actDate.getDate()
      var month = actDate.getMonth()+1        
      dateWeekday = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + actDate.getFullYear() 
      weekday = getWeekday(dateWeekday)   
      $('#tDF_rowDatumBis_day').val(weekday)

      if (form_Eingabedatum != '')
      {
          $('#tDF_rowZeitVon_val').val('')
          $('#tDF_rowZeitBis_val').val('')      
      }
  })    

  $(document).on('change','#tDF_rowZeitVon_val', function (event)  
  {    
      form_Eingabedatum = $('#tDF_rowDatumAb_val').val()
      form_ZeitVon = $('#tDF_rowZeitVon_val').val()
      console.log('datum_ab changed: ' + form_ZeitVon)

      var theTime = form_Eingabedatum + " " + form_ZeitVon
      var newTime = new Date(Date.parse(theTime) + 30*60*1000)

      console.log('newTime changed: ' + newTime)

      console.log('Von-Zeit: ' + form_ZeitVon)
      console.log('Bis-Zeit: ' + form_Eingabedatum)

      if (form_ZeitVon == '')
      {
          $('#tDF_rowZeitVon_val').val('')
          $('#tDF_rowZeitBis_val').val('')
      }
      else
      {
          newHours = pad(newTime.getHours(),2)
          newMinutes = pad(newTime.getMinutes(),2)

          newTime_str = newHours + ':' + newMinutes
          $('#tDF_rowZeitBis_val').val(newTime_str)
      }

      if (form_ZeitVon != '')
      {
        fp_tDF_rowDatumBis_val.setDate('',true)
      }
  }) 
  

  // Terminklasse und Beziehungsauswahl synchron halten. Andere Filter bleiben unverändert.
  $(document).on('change', 'input[name="modulArt"]', function () {
    $('.terminetableContainer .p_containerRight').hide();
    fillDDMainuser('modulArt', 'selectMainuser');
    $('#selectMainuser').val('-1').trigger('change.select2');
    resetSecondRelation();

    // Dieselbe bestehende Tabellenfilter-Funktion wie bei "Daten filtern" nutzen.
    $('#filter_termine').trigger('click');
  });

  $(document).on('change', '#selectMainuser', function () {
    resetSecondRelation();
    $('#filter_termine').trigger('click');
  });

  // $(document).on('change','input[name="modulArt"]', function (event)     
  // {   
  //   // $('#add_terminbeziehung').prop('disabled',true)
  //   $('.terminetableContainer .p_containerRight').hide()
  //   fillDDMainuser('modulArt','selectMainuser')
  
  //   termineParams = getTermineFilter()
  //   refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8]).then(function() {
  //     refreshTermineKassen("terminKassenTable").then(function() {
  //       refreshTermineBeziehungen("terminBeziehungenTable")
  //       fillDDMainuser('modulArt','selectMainuser')
  //       fillDDMainuser('modulArtBez','selectBeziehung')
  //     })
  //   })
  // })
  
  // $(document).on('change','input[name="modulArtBez"]', function (event)     
  // {   
  //   $('.terminetableContainer .p_containerRight').hide()
  //   fillDDMainuser('modulArtBez','selectBeziehung')

  //   termineParams = getTermineFilter()
  //   refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8])
  // })
  
  // $(document).on('change','input[name="switch"]', function (event)     
  // {   
  //   $('.terminetableContainer .p_containerRight').hide()
  //   console.log('switch change')

  //   termineParams = getTermineFilter()
  //   refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8])    
  // })  
  
  // $(document).on('change','#selectMainuser', function (event)     
  // {   
  //   console.log('mainuser changed...')
  
  //   termineParams = getTermineFilter()
  //   refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8]).then(function() {
  //     refreshTermineKassen("terminKassenTable").then(function() {
  //       refreshTermineBeziehungen("terminBeziehungenTable")
  //     })
  //   })    
  // })
  
  $(document).on('change','#add_selectHauptterminart2', function (event)  
  {        
      console.log('terminart2 changed...')

      $('#tF_rowTermint2_val').val($('#add_selectHauptterminart2').val())      
  })  

  $(document).on('change','#addDF_selectHauptterminart2', function (event)  
  {        
      console.log('terminart2 changed...')

      $('#tDF_rowTermint2_val').val($('#addDF_selectHauptterminart2').val())      
  })    

  $(document).on('change','#add_selectKontaktDivKunden', function (event)  
  {    
      divKontaktUID = parseInt($('#add_selectKontaktDivKunden').val())
      console.log('kontakt changed...: ' + divKontaktUID)

      fillDivKundenform(divKontaktUID,0)
  })  

  $(document).on('change','#add_selectKontaktAquise', function (event)  
  {    
      aquiseKontaktUID = parseInt($('#add_selectKontaktAquise').val())
      console.log('kontakt changed...: ' + aquiseKontaktUID)

      fillAquiseform(aquiseKontaktUID,0)
  })  

  $(document).on('change','#add_selecttransformKontaktAquise', function (event)  
  {    
      aquiseKontaktUID = parseInt($('#add_selecttransformKontaktAquise').val())
      console.log('transformKontakt changed...: ' + aquiseKontaktUID)

      if (aquiseKontaktUID > 0)
      {
        $('.KontaktFehlt').html('Kontakt ausgefüllt.')
        $('.KontaktFehlt').css('color','#13b813')
      }
      
      fillAquiseform(aquiseKontaktUID,1)
  })  

  // $(document).on('change','#selectBeziehung', function (event)     
  // {   
  //     $('.terminetableContainer .p_containerRight').hide()
  //     console.log('beziehung changed...')
    
  //     termineParams = getTermineFilter()
  //     refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8])
  // })

  // $(document).on('change','#inputZeitraumVon', function (event)     
  // {   
  //     $('.terminetableContainer .p_containerRight').hide()
  //     console.log('zeitraum von changed...')

  //     termineParams = getTermineFilter()
  //     refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8])
  // })
  
  // $(document).on('change','#inputZeitraumBis', function (event)     
  // {   
  //     $('.terminetableContainer .p_containerRight').hide()
  //     console.log('zeitraum bis changed...')

  //     termineParams = getTermineFilter()
  //     refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8])
  // })

  // $(document).on('change','#cb3-8', function (event)     
  // {         
  //     console.log('Switch changed...')

  //     val_switch = $('#cb3-8')[0].checked

  //     if (!val_switch)
  //     {
  //         console.log('neuer Termin')
  //         showTerminForm()
  //     }
  //     else
  //     {
  //         console.log('neues Protokoll')
  //         showProtocolForm()
  //     }
  // })  
  
  $(document).on('click','#add_aquise', function (event)     
  {   
    console.log('click add aquise')

    $('.sideBar_addAquise').css('display','flex')

    neuAquiseNummer = getMaxAquiseNummer()
    aktJahr = new Date().getFullYear()
    neuKVNummer = aktJahr.toString().substring(2,4) + '9999 / ' + pad(neuAquiseNummer.toString(),4)

    $("#add_selectKontaktAquise").select2()
    fillSelect('#add_selectKontaktAquise','v_ddl_kontakte','Kontakt auswählen...')

    $('.auqiseForm_KVNummer').html(neuKVNummer)

    $('#tF_rowKundennummer_val').val('')
    $('#tF_rowNachname_val').val('')
    $('#tF_rowVorname_val').val('')
    $('#tF_rowEmail_val').val('')
    $('#tF_rowTelefon_val').val('')
    $('#tF_rowAdresse_val').val('')
    $('#tF_rowOrt_val').val('')
    $('#tF_rowStatus_val').val('')
    $('#tF_rowNotiztext_val').val('')

  })

  $(document).on('click','#add_divKunden', function (event)     
  {   
    console.log('click add divKunden')

    $('.sideBar_addDivKunden').css('display','flex')
    neuDivKundenNummer = getMaxDivKundenNummer()
    aktJahr = new Date().getFullYear()
    neuKVNummer = aktJahr.toString().substring(2,4) + '0001 / ' + pad(neuDivKundenNummer.toString(),4)    

    $("#add_selectKontaktDivKunden").select2()
    fillSelect('#add_selectKontaktDivKunden','v_ddl_kontakte','Kontakt auswählen...')    
    $('#add_selectKontaktDivKunden').val()
    $('#add_selectKontaktDivKunden').trigger('change')

    $('#dkF_rowNachname_val').val('')
    $('#dkF_rowVorname_val').val('')
    $('#dkF_rowEmail_val').val('')
    $('#dkF_rowTelefon_val').val('')
    $('#dkF_rowAdresse_val').val('')
    $('#dkF_rowKundennummer_val').val('')
    $('#dkF_rowOrt_val').val('')
    $('#dkF_rowStatus_val').val('')
    $('#dkF_rowNotiztext_val').val('')

    $('.divKundenForm_KVNummer').html(neuKVNummer)

    $('#save-action-addDivKunden').show()
    $('#save-action-updateDivKunden').hide()

  })

  function deactivate_timButtons()
  {
    $('#add2MonthsToBis').addClass('timeButton_deactivated')
    $('#add1YearToBis').addClass('timeButton_deactivated')
    $('#addMaxDateToBis_termine').addClass('timeButton_deactivated')

    $('#subtract2MonthsToBis').addClass('timeButton_deactivated')
    $('#subtractYearToBis').addClass('timeButton_deactivated')
    $('#addMaxDateToBis_protokolle').addClass('timeButton_deactivated')
  }

  $(document).on('click','#add2MonthsToBis', function (event)     
  {   
      vonDate = '2001-01-01'
      $('#inputZeitraumVon').val(vonDate)

      //dBis = new Date(Date.now() + 12096e5)
      dBis = new Date()
      dBis.setDate(d.getDate())
      dBis = new Date(dBis.setMonth(dBis.getMonth() + 2))
      monthBis = dBis.getMonth()+1
      dayBis = dBis.getDate()      
      bisDate = dBis.getFullYear() + '-' + ((''+monthBis).length<2 ? '0' : '') + monthBis + '-' + ((''+dayBis).length<2 ? '0' : '') + dayBis 
      $('#inputZeitraumBis').val(bisDate)       

      deactivate_timButtons()
      $('#add2MonthsToBis').removeClass('timeButton_deactivated')
      $('.loadingOverlay').show()
      $('.loadingOverlayText').html('Lade Termine / Protokolle ...')    

      setTimeout(function() 
      {  
        termineParams = getTermineFilter()
        refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9])    
      },1)          
  })

  $(document).on('click','#add1YearToBis', function (event)     
  {    
      vonDate = '2001-01-01'
      $('#inputZeitraumVon').val(vonDate)
      
      dBis = new Date()
      dBis.setDate(d.getDate())
      monthBis = dBis.getMonth()+1
      dayBis = dBis.getDate()      
      bisDate = (dBis.getFullYear()+1) + '-' + ((''+monthBis).length<2 ? '0' : '') + monthBis + '-' + ((''+dayBis).length<2 ? '0' : '') + dayBis       
      $('#inputZeitraumBis').val(bisDate)        

      deactivate_timButtons()
      $('#add1YearToBis').removeClass('timeButton_deactivated')
      $('.loadingOverlay').show()
      $('.loadingOverlayText').html('Lade Termine / Protokolle ...')    

      setTimeout(function() 
      {  
        termineParams = getTermineFilter()
        refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9])    
      },1)          
  })  

  $(document).on('click','#addMaxDateToBis_termine', function (event)     
  {   
      // d = new Date()
      // d.setDate(d.getDate() - 1)
      // month = d.getMonth()+1
      // day = d.getDate()
      // todayDate = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day 
      vonDate = '2001-01-01'
      $('#inputZeitraumVon').val(vonDate)
      
      maxDate = '9999-12-31'
      $('#inputZeitraumBis').val(maxDate) 

      deactivate_timButtons()
      $('#addMaxDateToBis_termine').removeClass('timeButton_deactivated')
      $('.loadingOverlay').show()
      $('.loadingOverlayText').html('Lade Termine / Protokolle ...')    

      setTimeout(function() 
      {  
        termineParams = getTermineFilter()
        refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9])    
      },1)          
  })    
  

  $(document).on('click','#subtract2MonthsToBis', function (event)     
  {   
      d = new Date()
      d.setDate(d.getDate() + 1)
      month = d.getMonth()+1
      day = d.getDate()
      todayDate = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day 
      $('#inputZeitraumBis').val(todayDate)

      //dBis = new Date(Date.now() + 12096e5)
      dBis = new Date()
      dBis.setDate(d.getDate())
      dBis = new Date(dBis.setMonth(dBis.getMonth() - 2))
      monthBis = dBis.getMonth()+1
      dayBis = dBis.getDate()      
      bisDate = dBis.getFullYear() + '-' + ((''+monthBis).length<2 ? '0' : '') + monthBis + '-' + ((''+dayBis).length<2 ? '0' : '') + dayBis 
      $('#inputZeitraumVon').val(bisDate)         

      deactivate_timButtons()
      $('#subtract2MonthsToBis').removeClass('timeButton_deactivated')      
      $('.loadingOverlay').show()
      $('.loadingOverlayText').html('Lade Termine / Protokolle ...')    

      setTimeout(function() 
      {  
        termineParams = getTermineFilter()
        refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9])    
      },1)          
  })

  $(document).on('click','#subtractYearToBis', function (event)     
  {   
      d = new Date()
      d.setDate(d.getDate() + 1)
      month = d.getMonth()+1
      day = d.getDate()
      todayDate = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day 
      $('#inputZeitraumBis').val(todayDate)
      
      dBis = new Date()
      dBis.setDate(d.getDate())
      monthBis = dBis.getMonth()+1
      dayBis = dBis.getDate()      
      bisDate = (dBis.getFullYear()-1) + '-' + ((''+monthBis).length<2 ? '0' : '') + monthBis + '-' + ((''+dayBis).length<2 ? '0' : '') + dayBis       
      $('#inputZeitraumVon').val(bisDate)     

      deactivate_timButtons()
      $('#subtractYearToBis').removeClass('timeButton_deactivated')      
      $('.loadingOverlay').show()
      $('.loadingOverlayText').html('Lade Termine / Protokolle ...')    

      setTimeout(function() 
      {  
        termineParams = getTermineFilter()
        refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9])    
      },1)          
  })  

  $(document).on('click','#addMaxDateToBis_protokolle', function (event)     
  {   
      // d = new Date()
      // d.setDate(d.getDate() + 1)
      // month = d.getMonth()+1
      // day = d.getDate()
      // todayDate = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day 
      vonDate = '2001-01-01'
      $('#inputZeitraumVon').val(vonDate)
      
      maxDate = '9999-12-31'
      $('#inputZeitraumBis').val(maxDate)     

      deactivate_timButtons()
      $('#addMaxDateToBis_protokolle').removeClass('timeButton_deactivated')      
      $('.loadingOverlay').show()
      $('.loadingOverlayText').html('Lade Termine / Protokolle ...')    

      setTimeout(function() 
      {  
        termineParams = getTermineFilter()
        refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9])    
      },1)          
  })      


  $(document).on('click','#add6MonthsToBis', function (event)     
  {   
    console.log('add6MonthsToBis')

    filter_DatumBis = new Date($('#inputZeitraumBis').val())
    new_DatumBis = new Date(filter_DatumBis.setMonth(filter_DatumBis.getMonth() + 6))

    console.log('new_DatumBis: ' + new_DatumBis)

    new_monthBis = new_DatumBis.getMonth()+1
    new_dayBis = new_DatumBis.getDate()      
    new_bisDate = new_DatumBis.getFullYear() + '-' + ((''+new_monthBis).length<2 ? '0' : '') + new_monthBis + '-' + ((''+new_dayBis).length<2 ? '0' : '') + new_dayBis     
    $('#inputZeitraumBis').val(new_bisDate)

    $('.loadingOverlay').show()
    $('.loadingOverlayText').html('Lade Termine / Protokolle ...')    

    setTimeout(function() 
    {  
      termineParams = getTermineFilter()
      refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9])    
    },1)    
  })
  
  $(document).on('click','#filter_termine', function (event)     
  {   
    console.log('filter_termine')

    $('.loadingOverlay').show()
    $('.loadingOverlayText').html('Lade Termine / Protokolle ...')
    
    setTimeout(function() 
    {  
      termineParams = getTermineFilter()
      refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9])    
    },1)
  })

  $(document).on('click','#filter_refresh_datumGleich', function (event)     
  {   
    $('.loadingOverlay').show()
    $('.loadingOverlayText').html('Lade Termine / Protokolle ...')
    
    setTimeout(function() 
    { 
      fillDDMainuser('modulArt','selectMainuser')
      //fillDDMainuser('modulArtBez','selectBeziehung')
      fillDD_TerminForm_AddTerminBeziehung('add_selectMainuser')
      fillDD_TerminForm_AddTerminBeziehung('addDF_selectMainuser')      
      
      termineParams = getTermineFilter()
      refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9])    
    },1)
  })

  // Terminhauptart filter: "Alle" is mutually exclusive with PRI/FIR/PRO/SON/INF.
  $(document).on('change', 'input[type="checkbox"][name="terminHauptart"]', function () {
    const $filters = $('input[type="checkbox"][name="terminHauptart"]');
    const $all = $filters.filter('[value="ta_alle"]');
    const $individual = $filters.not($all);

    if (this.value === 'ta_alle') {
      if (this.checked) {
        $individual.prop('checked', false);
      } else if (!$individual.is(':checked')) {
        $all.prop('checked', true);
      }
    } else {
      if (this.checked) {
        $all.prop('checked', false);
      } else if (!$individual.is(':checked')) {
        $all.prop('checked', true);
      }
    }
  });

  $(document).on('click','#filter_reset', function (event)     
  {   
    console.log('filter_reset')
    resettingTerminFilters = true;

    // Clear the Freitext search field and its active DataTables column filter.
    $('#freitextSearch').val('');
    if ($.fn.DataTable.isDataTable('#terminTable')) {
      $('#terminTable').DataTable().column(18).search('').draw();
    }

    $("#mu_alle").prop("checked", true)
    $("#muBez_alle").prop("checked", true)
    $("#toggle-a").prop("checked", true)

    // Beide Dropdowns gemeinsam zurücksetzen, ohne dabei zusätzliche
    // change-Handler/Filterläufe auszulösen.
    $('#selectMainuser').val('-1').trigger('change.select2');
    resetSecondRelation();

    $('#selectBeziehung').val(-1)
    $('#selectBeziehung').trigger('change')    

    $('#filter_selectTerminart2').val(-1)
    $('#filter_selectTerminart2').trigger('change') 

    $('#filter_selectPrio1').val(-1)
    $('#filter_selectPrio1').trigger('change') 

    $('#filter_selectPrio2').val(-1)
    $('#filter_selectPrio2').trigger('change')     

    $('#filter_selectPrio3').val(-1)
    $('#filter_selectPrio3').trigger('change')     

    $('#filter_selectArt1').val(-1)
    $('#filter_selectArt1').trigger('change') 

    $('#filter_selectArt2').val(-1)
    $('#filter_selectArt2').trigger('change')     

    $('#filter_selectArt3').val(-1)
    $('#filter_selectArt3').trigger('change')         

    $('input[type="checkbox"][name="terminHauptart"]').prop('checked',false)
    $('input[type="checkbox"][name="terminHauptart"][value="ta_alle"]').prop('checked',true)

    $('.loadingOverlay').show()
    $('.loadingOverlayText').html('Lade Termine / Protokolle ...')

    setTimeout(function() 
    {  
      termineParams = getTermineFilter()
      refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9]).then(function () {
        // Auch nach dem asynchronen Tabellenaufbau beide Select2-Anzeigen leeren.
        $('#selectMainuser').val('-1').trigger('change.select2');
        $('#secondRelationEntry').val('-1').trigger('change.select2');
        resettingTerminFilters = false;
      }).catch(function (error) {
        resettingTerminFilters = false;
        console.error('Terminfilter zurücksetzen:', error);
      });    
    },1)    
  })  



  $(document).on('click','#add_termin', function (event)     
  {   
    console.log('click add termin')

    $('.sideBar_addTermin').css('display','flex')

    showTerminForm()
    resetTerminProtocolForm()
  })

  $(document).on('click','#add_protocol', function (event)     
  {   
    console.log('click add_protocol')

    $('.sideBar_addTermin').css('display','flex')

    showProtocolForm()
    resetTerminProtocolForm()
  })

  function showTerminForm()
  {
      val_istProtokoll = 0
      $('#cb3-8')[0].checked = false      

      $('.tF_row.Hauptterminart').css('display','flex')
      $('.tF_row.Terminart2').css('display','flex')
      $('.tF_row.Prio1').css('display','flex')
      $('.tF_row.Prio2').css('display','flex')
      $('.tF_row.Prio3').css('display','flex')
      //$('.tF_row.Terminart3').hide()

      $('.tF_row.Terminart1 > .tF_row_label')[0].innerText = 'Terminart'
      $('.tF_row.Terminart2 > .tF_row_label')[0].innerText = 'Terminart'
      $('.tF_row.Terminart3 > .tF_row_label')[0].innerText = 'Terminart'

      $('.tF_row.Freitext > .tF_row_label')[0].innerText = 'Freitext'
  }

  function showProtocolForm()
  {
      val_istProtokoll = 1
      $('#cb3-8')[0].checked = true

      $('.tF_row.Hauptterminart').hide()
      $('.tF_row.HTerminart2').hide()

      $('.tF_row.Prio1').hide()      
      $('.tF_row.Prio2').hide()
      $('.tF_row.Prio3').hide()
      $('.tF_row.Terminart3').css('display','flex')

      $('.tF_row.Terminart1 > .tF_row_label')[0].innerText = 'Protokollart'
      $('.tF_row.Terminart2 > .tF_row_label')[0].innerText = 'Protokollart'
      $('.tF_row.Terminart3 > .tF_row_label')[0].innerText = 'Protokollart'

      $('.tF_row.Freitext > .tF_row_label')[0].innerText = 'Protokolltext'
  }  

  function resetTerminProtocolForm()
  {
      $('#hiddenVal_terminUID').val(0)

      fillDD_TerminForm_AddTerminHauptArt('add_selectHauptterminart')
      fillDD_TerminForm_AddTerminArt2('add_selectHauptterminart2')
      fillDD_TerminForm_AddTerminBeziehung('add_selectMainuser')
      fillDD_TerminForm_AddTerminPrioritaet('add_selectPrio1')
      fillDD_TerminForm_AddTerminPrioritaet('add_selectPrio2')
      fillDD_TerminForm_AddTerminPrioritaet('add_selectPrio3')
      fillDD_TerminForm_AddTerminArt('add_selectTerminart1')
      fillDD_TerminForm_AddTerminArt('add_selectTerminart2')
      fillDD_TerminForm_AddTerminArt('add_selectTerminart3')

      var d = new Date()

      var month = d.getMonth()+1
      var day = d.getDate()
      
      //var todayDate = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + d.getFullYear()
      var todayDate = d.getFullYear() + '-' + ((''+month).length<2 ? '0' : '') + month + '-' + ((''+day).length<2 ? '0' : '') + day 
      var actualTime = pad(d.getHours(),2) + ':' + pad(d.getMinutes(),2)

      console.log(todayDate)
      //$('#tF_rowEingabedatum_val').val(todayDate)
      fp_tF_rowEingabedatum_val.setDate(todayDate, true)
      $('#tF_rowEingabedatumtime_val').val(actualTime)
      //$('#tF_rowDatumAb_val').val(todayDate)  
      fp_tF_rowDatumAb_val.setDate(todayDate, true)

      weekNum = getWeekNumber(new Date(todayDate))
      $('#tF_rowKW_val').val(weekNum[1])

      $('#tF_rowFreitext_val').val('')
      // $('#tF_rowDatumAb_val').val('')
      $('#tF_rowZeitVon_val').val('')
      $('#tF_rowZeitBis_val').val('')
      //$('#tF_rowDatumBis_val').val('')
      fp_tF_rowDatumBis_val.setDate('',true)
      $('#tF_rowDatumBis_day').val('')

      $('#add_selectPrio1').val('-1')
      $('#add_selectPrio1').trigger('change')
      $('#add_selectPrio2').val('-1')
      $('#add_selectPrio2').trigger('change')
      $('#add_selectPrio3').val('-1')
      $('#add_selectPrio3').trigger('change')
      $('#tF_rowPrioKommentar_val').val('')
      $('#tF_rowZeitVon_val').val('')
      $('#add_selectTerminart1').val('-1')
      $('#add_selectTerminart1').trigger('change')
      $('#add_selectTerminart2').val('-1')
      $('#add_selectTerminart2').trigger('change')    
      $('#tF_rowTermintext_val').val('')    
  }

  $(document).on('click','#filter_budget', function (event)     
  {   
    console.log('filter_budget')

    $('.loadingOverlay').show()
    $('.loadingOverlayText').html('Lade Budget ...')
    
    setTimeout(function() 
    {  
      budgetFilter_von = $('#budget_inputZeitraumVon').val()
      budgetFilter_bis = $('#budget_inputZeitraumBis').val()

      budgetParams = getBudgetFilter()
      
      getBudgetTable('budgetTable',budgetFilter_von,budgetFilter_bis).then(function()
      {
          
      })   
    },1)
  })

  function getWeekNumber(d) 
  {
    // Copy date so don't modify original
    d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    // Set to nearest Thursday: current date + 4 - current day number
    // Make Sunday's day number 7
    d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay()||7));
    // Get first day of year
    var yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
    // Calculate full weeks to nearest Thursday
    var weekNo = Math.ceil(( ( (d - yearStart) / 86400000) + 1)/7);
    // Return array of year and week number
    return [d.getUTCFullYear(), weekNo];
  }

  function saveNewDivKunden()
  {
    console.log('saveNewDivKunden...')

    val_KVNummer = $('.divKundenForm_KVNummer').html()
    val_KVNummer_parts = val_KVNummer.toString().split('/')

    val_jahr = new Date().getFullYear().toString()
    val_nummer = parseInt(val_KVNummer_parts[1])
    val_kontaktUID = $('#add_selectKontaktDivKunden').val()
    if (val_kontaktUID == -1) val_kontaktUID = 'null'
    val_googleGuid = $('#dkF_rowKundennummer_val').val()
    if (val_googleGuid == "") val_googleGuid = 'null'
    val_nachname = $('#dkF_rowNachname_val').val()
    val_vorname = $('#dkF_rowVorname_val').val()
    val_email = $('#dkF_rowEmail_val').val()
    val_telefon = $('#dkF_rowTelefon_val').val()
    val_adresse = $('#dkF_rowAdresse_val').val()
    val_ort = $('#dkF_rowOrt_val').val()
    val_status = $('#dkF_rowStatus_val').val()
    val_notiz = $('#dkF_rowNotiztext_val').val()

    insertSql = 'INSERT INTO diverseKunden (JAHR, NUMMER, FK_KONTAKT_UID, K_GOOGLE_GUID, K_VORNAME, K_NACHNAME, K_EMAIL , K_TELEFON, K_ADRESSE, K_ORT, NOTIZ, KZ_ABGESCHLOSSEN, STATUS) '
    valuesSql = 'VALUES (' + val_jahr + ',' + val_nummer + ',' + val_kontaktUID + ',' + val_googleGuid + ',"' + val_vorname + '","' + val_nachname + '","' + val_email + '","' + val_telefon + '","' + val_adresse + '","' + val_ort + '","' + val_notiz + '",0,"' + val_status + '")'

    addSql = insertSql + valuesSql
    console.log('addSql: ' + addSql)

    sqliteSYNC.connect(dbPath)
    new_pUID = sqliteSYNC.run(addSql, [])  

    sqliteSYNC.close()    

    val_excelName = val_KVNummer_parts[0].toString().replace(' ','') + '_' + val_KVNummer_parts[1].toString().replace(' ','')
    console.log('val_excelName: ' + val_excelName)

    createFileStructureDivKunden(val_excelName)

    createNewDivKundenKVExcel(val_excelName,val_nachname,val_notiz).then(function()
    {
      filenameExcel = val_excelName + '_' + val_nachname + '.xlsx' //+ '__(' + p_notiz + ')'

      filename = _filepath + 'DivKunden\\KV' + filenameExcel
      filenameB = _filepath + 'DivKunden\\B\\' + filenameExcel
      writeDatatoExcel(10,val_excelName,filename,filenameB,val_googleGuid,val_vorname,val_nachname,val_email,val_telefon,val_adresse,val_ort)
    })    

    $('.sideBar_addDivKunden').hide()

    refreshDataTableDivKunden('divKundenTable',0).then(function()
    {
      console.log('refreshDataTablDivKunden finished')
      refreshOverlay()      
    })      
  }

  function saveNewAquise()
  {
    console.log('saveNewAquise...')

    val_KVNummer = $('.auqiseForm_KVNummer').html()
    val_KVNummer_parts = val_KVNummer.toString().split('/')

    val_jahr = new Date().getFullYear().toString()
    val_nummer = parseInt(val_KVNummer_parts[1])
    val_kontaktUID = $('#add_selectKontaktAquise').val()
    if (val_kontaktUID == -1) val_kontaktUID = 'null'
    val_googleGuid = $('#tF_rowKundennummer_val').val()
    if (val_googleGuid == "") val_googleGuid = 'null'
    val_nachname = $('#tF_rowNachname_val').val()
    val_vorname = $('#tF_rowVorname_val').val()
    val_email = $('#tF_rowEmail_val').val()
    val_telefon = $('#tF_rowTelefon_val').val()
    val_adresse = $('#tF_rowAdresse_val').val()
    val_ort = $('#tF_rowOrt_val').val()
    val_status = $('#tF_rowStatus_val').val()
    val_notiz = $('#tF_rowNotiztext_val').val()

    insertSql = 'INSERT INTO aquise (JAHR, NUMMER, FK_KONTAKT_UID, K_GOOGLE_GUID, K_VORNAME, K_NACHNAME, K_EMAIL , K_TELEFON, K_ADRESSE, K_ORT, NOTIZ, KZ_ABGESCHLOSSEN, STATUS) '
    valuesSql = 'VALUES (' + val_jahr + ',' + val_nummer + ',' + val_kontaktUID + ',' + val_googleGuid + ',"' + val_vorname + '","' + val_nachname + '","' + val_email + '","' + val_telefon + '","' + val_adresse + '","' + val_ort + '","' + val_notiz + '",0,"' + val_status + '")'

    addSql = insertSql + valuesSql
    console.log('addSql: ' + addSql)

    sqliteSYNC.connect(dbPath)
    new_pUID = sqliteSYNC.run(addSql, [])  

    sqliteSYNC.close()

    val_excelName = val_KVNummer_parts[0].toString().replace(' ','') + '_' + val_KVNummer_parts[1].toString().replace(' ','')

    createFileStructureKVAquise(val_excelName)

    createNewAquiseKVExcel(val_excelName,val_nachname,val_notiz).then(function()
    {
      filenameExcel = val_excelName + '_' + val_nachname + '.xlsx' //+ '__(' + p_notiz + ')'

      filename = _filepath + 'KVAquise\\KV' + filenameExcel
      filenameB = _filepath + 'KVAquise\\B\\' + filenameExcel
      writeDatatoExcel(10,val_excelName,filename,filenameB,val_googleGuid,val_vorname,val_nachname,val_email,val_telefon,val_adresse,val_ort)
    })
    
    $('.sideBar_addAquise').hide()

    refreshDataTableAquise('aquiseTable',0).then(function()
    {
      console.log('refreshDataTableAquise finished')
      refreshOverlay()      
    })    
  }

  function archiveDivKunden(p_divKundenUID)
  {
    console.log('archhive divKunden')

    sqliteSYNC.connect(dbPath)

    updateSql = 'UPDATE diverseKunden SET KZ_ABGESCHLOSSEN = 1 WHERE UID = ' + p_divKundenUID
    console.log('updateSql: ' + updateSql)
    update_UID = sqliteSYNC.run(updateSql, [])  

    sqliteSYNC.close()

    refreshDataTableDivKunden('divKundenTable',0).then(function()
    {
      console.log('refreshDataTableDivKunden finished')
      refreshOverlay()      
    })       
  }  


  function archiveAquise(p_aquiseUID)
  {
    console.log('archhive Aquise')

    sqliteSYNC.connect(dbPath)

    updateSql = 'UPDATE aquise SET KZ_ABGESCHLOSSEN = 1 WHERE UID = ' + p_aquiseUID
    console.log('updateSql: ' + updateSql)
    update_UID = sqliteSYNC.run(updateSql, [])  

    sqliteSYNC.close()

    refreshDataTableAquise('aquiseTable',0).then(function()
    {
      console.log('refreshDataTableAquise finished')
      refreshOverlay()      
    })       
  }

  function transformAquise(p_aquiseUID)
  {
    console.log('transformAquise...' + p_aquiseUID)

    sqliteSYNC.connect(dbPath)
    
    // KV_NUMMER 25000

    comb_KVNummer = $('.transform_auqiseForm_Header').html()
    kvIndex = comb_KVNummer.indexOf('KV')

    offert_KVNummer = comb_KVNummer.substring(kvIndex,comb_KVNummer.length+1).replace('  ',' ').replace('KV','').trim()
    offert_KVNummer_B = offert_KVNummer.replace(' A',' B')

    console.log('KVNummer: ' + offert_KVNummer)

    splitted_KVNummer = offert_KVNummer.split('/')
    splitted_year = splitted_KVNummer[0].substring(0,2)

    // 1. close aquise
    updateSql = "UPDATE aquise SET KZ_ABGESCHLOSSEN = 1, KV_NUMMER = ?, ABGESCHLOSSEN_AM = datetime('now','localtime') WHERE UID = ?"
    console.log('updateSql: ' + updateSql)
    const updateResult = sqliteSYNC.run(updateSql, ['KV' + splitted_KVNummer[0].trim(), p_aquiseUID])
    if (updateResult && updateResult.error) {
      sqliteSYNC.close()
      showMessageBox('info', 'Akquise konnte nicht abgeschlossen werden: ' + updateResult.error.message)
      return 0
    }

    offert_KZOffiziell = 1
    offert_KZOffiziell_B = 0

    offert_kv0jahr = '20' + splitted_year
    offert_kv1nummer = parseInt(splitted_KVNummer[0].substring(2,6))
    offert_kv2teil = 1
    offert_kv3variante = 1 // immer U
    offert_kv4aufstellung = 1

    offert_kontaktUID = $('#add_selecttransformKontaktAquise').val()    

    offert_kundennummer = $('#aF_rowKundennummer_val').val()
    offert_nachname = $('#aF_rowNachname_val').val()
    offert_vorname = $('#aF_rowVorname_val').val()
    offert_email = $('#aF_rowEmail_val').val()
    offert_telefon = $('#aF_rowTelefon_val').val()
    offert_strasse = $('#aF_rowAdresse_val').val()
    offert_ort = $('#aF_rowOrt_val').val()
    offert_betreff = $('#aF_rowNotiztext_val').val()

    // Exceldateiname
    // Datenbank

    offert_excelname = ""
    offert_firma = ""
    if (offert_nachname == "FIRMA")
    {
        offert_excelname = offert_vorname
        offert_firma = offert_vorname
    }
    else
    {
        offert_excelname = offert_nachname
        offert_firma = ""
    }


    offert_excelFileName = splitted_KVNummer[0].replace(' ','') + '_' + offert_excelname + '_' + offert_kundennummer + '__(' + offert_betreff + ').xlsx' 

    addOffertSql = 'INSERT INTO offert (KV_NUMMER, KZ_OFFIZIELL, KV_0_JAHR, KV_1_NUMMER, KV_2_TEIL, KV_3_VARIANTE, KV_4_AUFSTELLUNG, FK_KONTAKT_UID, KONTAKT_FIRMA, ' +
                                        'KONTAKT_VORNAME, KONTAKT_NACHNAME, KONTAKT_STRASSE, KONTAKT_ORT, KONTAKT_EMAIL, KONTAKT_KUNDENNUMMER, KONTAKT_TEL, BETREFF, IMPORT_EXCELFILENAME, FK_AQUISE_UID) '

    const offertValues = (kvNummer, offiziell, excelFilename) => [
      kvNummer, offiziell, offert_kv0jahr, offert_kv1nummer,
      offert_kv2teil, offert_kv3variante, offert_kv4aufstellung,
      offert_kontaktUID, offert_firma, offert_vorname, offert_nachname,
      offert_strasse, offert_ort, offert_email, offert_kundennummer,
      offert_telefon, offert_betreff, excelFilename, p_aquiseUID
    ]

    const addOffertSqlParameterized = addOffertSql +
      'VALUES (' + Array(19).fill('?').join(', ') + ')'

    console.log('addOffertSql (parameterized): ' + addOffertSqlParameterized)
    const updateA_UID = sqliteSYNC.run(addOffertSqlParameterized,
      offertValues(offert_KVNummer, offert_KZOffiziell, 'KV' + offert_excelFileName))
    if (updateA_UID && updateA_UID.error) {
      sqliteSYNC.close()
      showMessageBox('info', 'Offerte A konnte nicht angelegt werden: ' + updateA_UID.error.message)
      return 0
    }

    const updateB_UID = sqliteSYNC.run(addOffertSqlParameterized,
      offertValues(offert_KVNummer_B, offert_KZOffiziell_B, offert_excelFileName))
    if (updateB_UID && updateB_UID.error) {
      sqliteSYNC.close()
      showMessageBox('info', 'Offerte B konnte nicht angelegt werden: ' + updateB_UID.error.message)
      return 0
    }

    sqliteSYNC.close()

    //createFileStructureKV(splitted_KVNummer[0].replace(' ',''))

    excelFileName = $('.transform_auqiseForm_Header').html().substring(0,11)    
    copyAuqiseToOffertExcel(excelFileName,offert_excelFileName).then(function()
    {
      filename = _filepath + "KV\\KV" + offert_excelFileName
      filenameB = _filepath + "KV\\B\\" + offert_excelFileName

      writeDatatoExcel(11,offert_excelFileName.substr(0,6),filename,filenameB,offert_kundennummer,offert_vorname,offert_nachname,offert_email,offert_telefon,offert_strasse,offert_ort)

      srcFolder = _filepath + "KVAquiseData\\KV" + comb_KVNummer.substring(0,11)
      destFolder = _filepath + "KVData\\KV" + splitted_KVNummer[0].replace(' ','')
      copyFolder(srcFolder, destFolder)

      $('.sideBar_transformAquise').hide()

      refreshDataTableAquise('aquiseTable',0).then(function()
      {
        console.log('refreshDataTableAquise finished')
        refreshOverlay()      
      })
    }).catch(function(err) {
      console.error('Akquise-Excel konnte nicht kopiert werden:', err);
      showMessageBox('warning', 'Akquise-Excel konnte nicht kopiert werden: ' + err.message);
    })
  }

  function updateDivKunden(p_divKundenUID)
  {
    console.log('updateDivKunden...' + p_divKundenUID)

    val_kontaktUID = $('#add_selectKontaktDivKunden').val()
    if (val_kontaktUID == -1) val_kontaktUID = 'null'
    val_googleGuid = $('#dkF_rowKundennummer_val').val()
    if (val_googleGuid == "") val_googleGuid = 'null'

    val_nachname = $('#dkF_rowNachname_val').val()
    val_vorname = $('#dkF_rowVorname_val').val()
    val_email = $('#dkF_rowEmail_val').val()
    val_telefon = $('#dkF_rowTelefon_val').val()
    val_adresse = $('#dkF_rowAdresse_val').val()
    val_ort = $('#dkF_rowOrt_val').val()
    val_status = $('#dkF_rowStatus_val').val()
    val_notiz = $('#dkF_rowNotiztext_val').val()

    updateSql = 'UPDATE diverseKunden SET FK_KONTAKT_UID = ' + val_kontaktUID + 
                                        ', K_GOOGLE_GUID = ' + val_googleGuid + 
                                        ', K_VORNAME = "' + val_vorname + 
                                        '", K_NACHNAME = "' + val_nachname + 
                                        '", K_EMAIL = "' + val_email + 
                                        '", K_TELEFON = "' + val_telefon + 
                                        '", K_ADRESSE = "' + val_adresse + 
                                        '", K_ORT = "' + val_ort + 
                                        '", STATUS = "' + val_status +
                                        '", NOTIZ = "' + val_notiz +                                        
                                        '" WHERE UID = ' + p_divKundenUID 

    console.log('updateSql: ' + updateSql)

    sqliteSYNC.connect(dbPath)
    update_pUID = sqliteSYNC.run(updateSql, [])  

    sqliteSYNC.close()

    $('.sideBar_addDivKunden').hide()

    refreshDataTableDivKunden('divKundenTable',0).then(function()
    {
      console.log('refreshDataTableDivKunden finished')
      refreshOverlay()      
    })        
  }

  function updateAquise(p_aquiseUID)
  {
    console.log('updateAquise...' + p_aquiseUID)

    val_kontaktUID = $('#add_selecttransformKontaktAquise').val()
    if (val_kontaktUID == -1) val_kontaktUID = 'null'
    val_googleGuid = $('#aF_rowKundennummer_val').val()
    if (val_googleGuid == "") val_googleGuid = 'null'

    val_nachname = $('#aF_rowNachname_val').val()
    val_vorname = $('#aF_rowVorname_val').val()
    val_email = $('#aF_rowEmail_val').val()
    val_telefon = $('#aF_rowTelefon_val').val()
    val_adresse = $('#aF_rowAdresse_val').val()
    val_ort = $('#aF_rowOrt_val').val()
    val_status = $('#aF_rowStatus_val').val()
    val_notiz = $('#aF_rowNotiztext_val').val()

    // insertSql = 'INSERT INTO aquise (JAHR, NUMMER, FK_KONTAKT_UID, K_GOOGLE_GUID, K_VORNAME, K_NACHNAME, K_EMAIL , K_TELEFON, K_ADRESSE, K_ORT, NOTIZ) '
    // valuesSql = 'VALUES (' + val_jahr + ',' + val_nummer + ',' + val_kontaktUID + ',' + val_googleGuid + ',"' + val_vorname + '","' + val_nachname + '","' + val_email + '","' + val_telefon + '","' + val_adresse + '","' + val_ort + '","' + val_notiz + '")'

    updateSql = 'UPDATE aquise SET FK_KONTAKT_UID = ' + val_kontaktUID + 
                                ', K_GOOGLE_GUID = ' + val_googleGuid + 
                                ', K_VORNAME = "' + val_vorname + 
                                '", K_NACHNAME = "' + val_nachname + 
                                '", K_EMAIL = "' + val_email + 
                                '", K_TELEFON = "' + val_telefon + 
                                '", K_ADRESSE = "' + val_adresse + 
                                '", K_ORT = "' + val_ort + 
                                '", STATUS = "' + val_status +
                                '", NOTIZ = "' + val_notiz +                                        
                                '" WHERE UID = ' + p_aquiseUID 

    console.log('updateSql: ' + updateSql)

    sqliteSYNC.connect(dbPath)
    update_pUID = sqliteSYNC.run(updateSql, [])  

    sqliteSYNC.close()

    $('.sideBar_transformAquise').hide()

    refreshDataTableAquise('aquiseTable',0).then(function()
    {
      console.log('refreshDataTableAquise finished')
      refreshOverlay()      
    })        
  }

  function udpateStatusAquise(p_aquiseUID)
  {
    console.log('udpateStatusAquise: ' + p_aquiseUID)

    val_status = $('#aRF_rowStatus_val').val()

    updateSql = 'UPDATE aquise SET STATUS = "' + val_status + '" WHERE UID = ' + p_aquiseUID 

    console.log('updateSql: ' + updateSql)    

    sqliteSYNC.connect(dbPath)
    update_pUID = sqliteSYNC.run(updateSql, [])  

    sqliteSYNC.close()

    $('.sideBar_reactivateAquise').hide()    

    refreshDataTableAquise('aquiseTable',1).then(function()
    {
      console.log('refreshDataTableAquise finished')
      refreshOverlay()      
    })      
  }

  function reactivateDivKunden(p_divKundenUID)
  {
    console.log('reactivateDivKunden: ' + p_divKundenUID)

    val_status = $('#aDKF_rowStatus_val').val()

    updateSql = 'UPDATE diverseKunden SET STATUS = "' + val_status + '", KZ_ABGESCHLOSSEN = 0 WHERE UID = ' + p_divKundenUID 

    console.log('updateSql: ' + updateSql)    

    sqliteSYNC.connect(dbPath)
    update_pUID = sqliteSYNC.run(updateSql, [])  

    sqliteSYNC.close()

    $('.sideBar_reactivateDivKunden').hide()      

    refreshDataTableDivKunden('divKundenTable',1).then(function()
    {
      console.log('refreshDataTableDivKunden finished')
      refreshOverlay()      
    })          
  }  

  function reactivateAquise(p_aquiseUID)
  {
    console.log('reactivateAquise: ' + p_aquiseUID)

    val_status = $('#aRF_rowStatus_val').val()

    updateSql = 'UPDATE aquise SET STATUS = "' + val_status + '", KZ_ABGESCHLOSSEN = 0 WHERE UID = ' + p_aquiseUID 

    console.log('updateSql: ' + updateSql)    

    sqliteSYNC.connect(dbPath)
    update_pUID = sqliteSYNC.run(updateSql, [])  

    sqliteSYNC.close()

    $('.sideBar_reactivateAquise').hide()      

    refreshDataTableAquise('aquiseTable',1).then(function()
    {
      console.log('refreshDataTableAquise finished')
      refreshOverlay()      
    })          
  }  

  function copyAuqiseToOffertExcel(p_fileName, p_offert_fileName)
  {
    const dir_A = _filepath + 'KVAquise\\';
    const dir_B = _filepath + 'KVAquise\\B\\';
    const dir_KV_A = _filepath + 'KV\\';
    const dir_KV_B = _filepath + 'KV\\B\\';

    return Promise.all([
      findAquiseExcelByName(dir_A, 'KV' + p_fileName),
      findAquiseExcelByName(dir_B, p_fileName)
    ]).then(function(files) {
      const sourceA = path.join(dir_A, files[0]);
      const sourceB = path.join(dir_B, files[1]);
      const destA = path.join(dir_KV_A, 'KV' + p_offert_fileName);
      const destB = path.join(dir_KV_B, p_offert_fileName);

      // Check both source files and target folders before copying either file.
      for (const source of [sourceA, sourceB]) {
        if (!fs.statSync(source).isFile()) {
          throw new Error('Excel-Quelldatei ist keine Datei: ' + source);
        }
      }
      for (const destinationDir of [dir_KV_A, dir_KV_B]) {
        if (!fs.existsSync(destinationDir) || !fs.statSync(destinationDir).isDirectory()) {
          throw new Error('Excel-Zielordner fehlt: ' + destinationDir);
        }
      }

      fs.copyFileSync(sourceA, destA);
      fs.copyFileSync(sourceB, destB);
      console.log('Akquise-Excel A/B kopiert:', sourceA, sourceB);
      return 1;
    });
  }

  function createNewDivKundenKVExcel(p_kvNummer, p_nachname, p_notiz)
  {    
     return new Promise(function (resolve, reject)
     {
        new_filename = p_kvNummer + '_' + p_nachname //+ '__(' + p_notiz + ')'
    
        fs.copyFile(_filepath + 'KV22A.xlsx', _filepath + 'DivKunden\\KV'+new_filename+'.xlsx', (err) => 
        {
            if (err) throw err;
            console.log('!!!!!!File A was copied to destination!!!!!!!');
    
            fs.copyFile(_filepath + 'KV22B.xlsx', _filepath + 'DivKunden\\B\\'+new_filename+'.xlsx', (err) => 
            {
                if (err) throw err;
                console.log('!!!!!!File B was copied to destination!!!!!!!');           
                
                resolve(1)
            })
        })
      })
  }

  function createNewAquiseKVExcel(p_kvNummer, p_nachname, p_notiz)
  {    
     return new Promise(function (resolve, reject)
     {
        new_filename = p_kvNummer + '_' + p_nachname //+ '__(' + p_notiz + ')'
    
        fs.copyFile(_filepath + 'KV22A.xlsx', _filepath + 'KVAquise\\KV'+new_filename+'.xlsx', (err) => 
        {
            if (err) throw err;
            console.log('!!!!!!File A was copied to destination!!!!!!!');
    
            fs.copyFile(_filepath + 'KV22B.xlsx', _filepath + 'KVAquise\\B\\'+new_filename+'.xlsx', (err) => 
            {
                if (err) throw err;
                console.log('!!!!!!File B was copied to destination!!!!!!!');           
                
                resolve(1)
            })
        })
      })
  }
  
  function writeDatatoExcel(p_cellNumber, p_kvNummer, p_filename_A, p_filename_B, p_googleGuid, p_vorname, p_nachname, p_email, p_telefon, p_adresse, p_ort)
  {

      getExcel(p_filename_A).then(function(workbook)
      {
          workbook.eachSheet(function(worksheet, sheetId) 
          {
              console.log('WorksheetName: ' + worksheet.name)
              console.log('sheedID: ' + sheetId)        

              if (worksheet.name == 'Ohne KdNr.')
              {
                  // B4 Name
                  row_name = worksheet.getRow(4)
                  // 5 Straße
                  row_strasse = worksheet.getRow(5)
                  // 6 Ort
                  row_ort = worksheet.getRow(6)
                  // 7 Telefon
                  row_telefon = worksheet.getRow(7)
                  // 8 E-Mail
                  row_email = worksheet.getRow(8)
                  // 9 Kdnur
                  row_kdnr = worksheet.getRow(9)

                  // I 11 Datum
                  row_datum = worksheet.getRow(p_cellNumber)
                  // I 12 KV
                  row_kvnummer = worksheet.getRow(12)

                  row_name.getCell(2).value = p_nachname + ' ' + p_vorname
                  row_strasse.getCell(2).value = p_adresse
                  row_ort.getCell(2).value = p_ort
                  row_telefon.getCell(2).value = p_telefon
                  row_email.getCell(2).value = p_email
                  row_kdnr.getCell(2).value = p_googleGuid

                  // row_datum same row as KV Nummer B11
                  row_datum.getCell(2).value = p_kvNummer

                  row_kdnr.commit()
                  row_name.commit()
                  row_strasse.commit()
                  row_ort.commit()
                  row_telefon.commit()
                  row_email.commit()

                  row_datum.commit()
                  row_kvnummer.commit()

                  console.log('-------Writing Sheet "Ohne Kdnr.": ' + p_filename_A)
                  workbook.xlsx.writeFile(p_filename_A)

              }
          })
      })

      getExcel(p_filename_B).then(function(workbook)
      {
          workbook.eachSheet(function(worksheet, sheetId) 
          {
              console.log('WorksheetName: ' + worksheet.name)
              console.log('sheedID: ' + sheetId)        

              if (worksheet.name == 'Ohne KdNr.')
              {
                  // B4 Name
                  row_name = worksheet.getRow(4)
                  // 5 Straße
                  row_strasse = worksheet.getRow(5)
                  // 6 Ort
                  row_ort = worksheet.getRow(6)
                  // 7 Telefon
                  row_telefon = worksheet.getRow(7)
                  // 8 E-Mail
                  row_email = worksheet.getRow(8)
                  // 9 Kdnur
                  row_kdnr = worksheet.getRow(9)

                  // I 11 Datum
                  row_datum = worksheet.getRow(p_cellNumber)
                  // I 12 KV
                  row_kvnummer = worksheet.getRow(12)

                  row_name.getCell(2).value = p_nachname + ' ' + p_vorname
                  row_strasse.getCell(2).value = p_adresse
                  row_ort.getCell(2).value = p_ort
                  row_telefon.getCell(2).value = p_telefon
                  row_email.getCell(2).value = p_email
                  row_kdnr.getCell(2).value = p_googleGuid

                  // row_datum same row as KV Nummer B11
                  row_datum.getCell(2).value = p_kvNummer

                  row_kdnr.commit()
                  row_name.commit()
                  row_strasse.commit()
                  row_ort.commit()
                  row_telefon.commit()
                  row_email.commit()

                  row_datum.commit()
                  row_kvnummer.commit()

                  console.log('-------Writing Sheet "Ohne Kdnr.": ' + p_filename_B)
                  workbook.xlsx.writeFile(p_filename_B)

              }
          })
      })

  }

  $(document).on('click','#save-action-addAquise', function (event)     
  {   
    console.log('save action aquise')

    saveNewAquise()
  })

  $(document).on('click','#save-action-addDivKunden', function (event)     
  {   
    console.log('save action divKunden')

    saveNewDivKunden()
  })  

  $(document).on('click','#save-action-addTermin', function (event)     
  {   
    var d = new Date()

    val_switch = $('#cb3-8')[0].checked

    if (!val_switch)
    {
        console.log('neuer Termin')
        val_istProtokoll = 0
    }
    else
    {
        console.log('neues Protokoll')
        val_istProtokoll = 1
    }


    val_eingabeDatum = $('#tF_rowEingabedatum_val').val() + ' ' + $('#tF_rowEingabedatumtime_val').val()
    // var d = new Date(val_eingabeDatum)
    // var month = d.getMonth()+1
    // var day = d.getDate()
    // val_eingabeDatum = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + d.getFullYear()
    console.log('val_eingabeDatum: ' + val_eingabeDatum)

    val_eingabeDatumTime = $('#tF_rowEingabedatum_val').val()
    console.log('val_eingabeDatum: ' + val_eingabeDatum)

    val_Terminhauptart = $('#add_selectHauptterminart').val()
    console.log('val_Terminhauptart: ' + val_Terminhauptart)

    val_Terminhauptart_kuerzel = $('#add_selectHauptterminart option:selected').text().substring(0,3)
    console.log('val_Terminhauptart_kuerzel: ' + val_Terminhauptart_kuerzel)

    if (val_Terminhauptart == -1 && val_istProtokoll == 0)
    {
      alert('Hauptterminart muss ausgewählt werden!')
      return
    }

    val_Terminart2_kuerzel = $('#tF_rowTermint2_val').val()
    console.log('val_Terminart2_kuerzel: ' + val_Terminart2_kuerzel)

    val_Mainuser = $('#add_selectMainuser').val()
    console.log('val_Mainuser: ' + val_Mainuser)

    if (val_Mainuser == -1)
    {
      alert('Mainuser muss ausgewählt werden!')
      return
    }

    split_valMainuser = val_Mainuser.split('_')

    val_beziehungart_uid = split_valMainuser[0]
    console.log('val_beziehungart_uid: ' + val_beziehungart_uid)

    insertColumn = ""
    switch(val_beziehungart_uid)
    {
      case "1": insertColumn = 'FK_PROJEKT_UID'
        break

      case "2": insertColumn = 'FK_KONTAKT_UID'
        break

      case "3": insertColumn = 'FK_OFFERT_UID'
        break

      case "4": insertColumn = 'FK_AQUISE_UID'
        break        

      case "5": insertColumn = 'FK_DIVKUNDEN_UID'
        break
    }

    val_beziehung_uid = split_valMainuser[1]
    console.log('val_beziehung_uid: ' + val_beziehung_uid)

    val_freitext = $('#tF_rowFreitext_val').val()
    console.log('val_freitext: ' + val_freitext)

    val_kalenderwoche = $('#tF_rowKW_val').val()
    console.log('val_kalenderwoche: ' + val_kalenderwoche)

    val_datumAb = $('#tF_rowDatumAb_val').val()
    var d = new Date(val_datumAb)
    var month = d.getMonth()+1
    if (isNaN(month))
    {     
      val_datumAb = ''     
    }
    else
    {
      //var day = d.getDate()      
      console.log('val_datumAb: ' + val_datumAb)
    }    

    val_zeitVon = $('#tF_rowZeitVon_val').val()
    console.log('val_zeitVon: ' + val_zeitVon)
    
    val_zeitBis = $('#tF_rowZeitBis_val').val()
    console.log('val_zeitBis: ' + val_zeitBis)

    val_datumBis = $('#tF_rowDatumBis_val').val()
    var d = new Date(val_datumBis)
    var month = d.getMonth()+1
    if (isNaN(month))
    {     
      val_datumBis = ''     
    }
    else
    {
      console.log('val_datumBis: ' + val_datumBis)
    }

    val_Mainuser = $('#add_selectMainuser').val()
    console.log('val_Mainuser: ' + val_Mainuser)

    val_prio1 = $('#add_selectPrio1').val()
    if (val_prio1 == -1)
      val_prio1 = ""
    console.log('val_prio1: ' + val_prio1)

    val_prio2 = $('#add_selectPrio2').val()
    if (val_prio2 == -1)
      val_prio2 = ""
    console.log('val_prio2: ' + val_prio2)

    val_prio3 = $('#add_selectPrio3').val()
    if (val_prio3 == -1)
      val_prio3 = ""
    console.log('val_prio3: ' + val_prio3)

    val_prioKommentar = $('#tF_rowPrioKommentar_val').val()
    console.log('val_prioKommentar: ' + val_prioKommentar)

    val_terminart1 = $('#add_selectTerminart1').val()
    if (val_terminart1 == -1)
      val_terminart1 = ""
    console.log('val_terminart1: ' + val_terminart1)

    val_terminart2 = $('#add_selectTerminart2').val()
    if (val_terminart2 == -1)
      val_terminart2 = ""
    console.log('val_terminart2: ' + val_terminart2)

    val_terminart3 = $('#add_selectTerminart3').val()
    if (val_terminart3 == -1)
      val_terminart3 = ""
    console.log('val_terminart3 ' + val_terminart3)    

    val_termintext = $('#tF_rowTermintext_val').val()

    //insertSql = 'INSERT INTO termin (EINGABEDATUM, FK_TERMINBEZIEHUNGART_UID,' + insertColumn + ', FREITEXT, KW, TERMIN_AB, VON, BIS, TERMIN_BIS , PRIO_KOMMENTAR, TERMINTEXT, IST_PROTOKOLL'
    insertSql = 'INSERT INTO termin (ERSTELLT_AM, GEAENDERT_AM, EINGABEDATUM, FK_TERMINHAUPTART_UID, TERMINHAUPTART_KUERZEL, TERMINART2_KUERZEL, FK_TERMINBEZIEHUNGART_UID,' + insertColumn + ', FREITEXT, KW, TERMIN_AB, VON, BIS, TERMIN_BIS , PRIO_KOMMENTAR, TERMINTEXT, IST_PROTOKOLL'
    //valuesSql = 'VALUES ("' + val_eingabeDatum + '",' + val_beziehungart_uid + ',' + val_beziehung_uid + ',"' + val_freitext + '",' + val_kalenderwoche + ',"' + val_datumAb + '","' + val_zeitVon + '","' + val_zeitBis + '","' + val_datumBis + '","' + val_prioKommentar + '","' + val_termintext + '",' + val_istProtokoll 
    //valuesSql = 'VALUES ("' + val_eingabeDatum + '",' + val_beziehungart_uid + ',' + val_beziehung_uid + ',?,' + val_kalenderwoche + ',"' + val_datumAb + '","' + val_zeitVon + '","' + val_zeitBis + '","' + val_datumBis + '","' + val_prioKommentar + '","' + val_termintext + '",' + val_istProtokoll 
    valuesSql = 'VALUES (datetime("now", "localtime"),datetime("now", "localtime"),"' + val_eingabeDatum + '",' + val_Terminhauptart + ',"' + val_Terminhauptart_kuerzel + '","' + val_Terminart2_kuerzel + '",' + val_beziehungart_uid + ',' + val_beziehung_uid + ',?,' + val_kalenderwoche + ',"' + val_datumAb + '","' + val_zeitVon + '","' + val_zeitBis + '","' + val_datumBis + '","' + val_prioKommentar + '","' + val_termintext + '",' + val_istProtokoll 

    if (val_prio1 != "")
    {
      insertSql += ', FK_PRIORITAET_1 '
      valuesSql += ',' + val_prio1 
    }

    if (val_prio2 != "")
    {
      insertSql += ', FK_PRIORITAET_2 '
      valuesSql += ',' + val_prio2 
    }    

    if (val_prio3 != "")
    {
      insertSql += ', FK_PRIORITAET_3 '
      valuesSql += ',' + val_prio3 
    }        

    if (val_terminart1 != "")
    {
      insertSql += ', FK_TERMINART_1 '
      valuesSql += ',' + val_terminart1 
    }          

    if (val_terminart2 != "")
    {
      insertSql += ', FK_TERMINART_2 '
      valuesSql += ',' + val_terminart2 
    }         

    if (val_terminart3 != "")
    {
      insertSql += ', FK_TERMINART_3 '
      valuesSql += ',' + val_terminart3
    }      

    insertSql += ')'
    valuesSql += ')' 

    console.log(insertSql)
    console.log(valuesSql)

    insertSql = insertSql + valuesSql
    console.log(insertSql)

    sqliteSYNC.connect(dbPath)

    new_pUID = sqliteSYNC.run(insertSql, [val_freitext])  
    console.log('new_pUID: ' + new_pUID)

    if ($('#hiddenVal_terminUID').val() != 0)
    {
      //beziehungCopySql = 'INSERT INTO protokoll_beziehung(FK_PROTOKOLL_UID, FK_BEZIEHUNG_ART_UID, FK_KONTAKT_UID, FK_PROJEKT_UID, FK_OFFERT_UID) SELECT ' + new_pUID + ', FK_TERMINBEZIEHUNG_ART_UID, FK_KONTAKT_UID, FK_PROJEKT_UID, FK_OFFERT_UID FROM termin_beziehung WHERE FK_TERMIN_UID = ' + $('#hiddenVal_terminUID').val()
      beziehungCopySql = 'INSERT INTO termin_beziehung (ERSTELLT_AM, FK_TERMIN_UID, FK_TERMINBEZIEHUNG_ART_UID, FK_KONTAKT_UID, FK_PROJEKT_UID, FK_OFFERT_UID, FK_AQUISE_UID, FK_DIVKUNDEN_UID) SELECT datetime("now", "localtime"),' + new_pUID + ', FK_TERMINBEZIEHUNG_ART_UID, FK_KONTAKT_UID, FK_PROJEKT_UID, FK_OFFERT_UID, FK_AQUISE_UID, FK_DIVKUNDEN_UID FROM termin_beziehung WHERE FK_TERMIN_UID = ' + $('#hiddenVal_terminUID').val()
      new_beziehungUID = sqliteSYNC.run(beziehungCopySql, [])  
    }

    sqliteSYNC.close()

    $('.sideBar_addTermin').hide()

    termineParams = getTermineFilter()
    refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8],termineParams[9]).then(function() {
      refreshTermineKassen("terminKassenTable").then(function() {
        refreshTermineBeziehungen("terminBeziehungenTable")

        $('.terminetableContainer .p_containerRight').hide()

      })
    })
      
  })  

  $(document).on('click','#close-me-button-addDivKunden', function (event)     
  {   
    $('.sideBar_addDivKunden').hide()
  })  

  $(document).on('click','#save-action-updateDivKunden', function (event)     
  {   
    console.log('save-action-updateDivKunden')

    divKundenUID = $('#hiddenVal_editDivKunden_KontaktUID').val()

    updateDivKunden(divKundenUID)
  })  

  $(document).on('click','#close-me-button-addAquise', function (event)     
  {   
    $('.sideBar_addAquise').hide()
  })  

  $(document).on('click','#save-action-transformAquise', function (event)     
  {   
    console.log('save-action')

    aquiseUID = $('#hiddenVal_transformAquise_KontaktUID').val()

    updateAquise(aquiseUID)
  })  

  $(document).on('click','#save-action-reactivateDivKunden', function (event)     
  {   
    console.log('reactivate-action-divKunden')

    divKundenUID = $('#hiddenVal_reactivate_divKundenUID').val()

    reactivateDivKunden(divKundenUID)
  })  

  $(document).on('click','#save-action-reactivateAquise', function (event)     
  {   
    console.log('reactivate-action')

    aquiseUID = $('#hiddenVal_transformAquise_KontaktUID').val()

    udpateStatusAquise(aquiseUID)
  })  

  $(document).on('click','#transform-action-transformAquise', function (event)     
  {   
    console.log('transform-action')

    aquiseUID = $('#hiddenVal_transformAquise_KontaktUID').val()

    if ($('#add_selecttransformKontaktAquise').val() == null)
    {
      showMessageBox('warning','Kontakt darf nicht leer sein!')
      return
    }
      
    transformAquise(aquiseUID)
  })    

  $(document).on('click','#transform-action-reactivateAquise', function (event)     
  {   
    console.log('reactivate-action')

    aquiseUID = $('#hiddenVal_transformAquise_KontaktUID').val()
      
    reactivateAquise(aquiseUID)
  })      

  $(document).on('click','#close-me-button-transformAquise', function (event)     
  {   
    $('.sideBar_transformAquise').hide()
  })  

  $(document).on('click','#close-me-button-reactivateAquise', function (event)     
  {   
    $('.sideBar_reactivateAquise').hide()
  })    

  $(document).on('click','#close-me-button-reactivateDivKunden', function (event)     
  {   
    $('.sideBar_reactivateDivKunden').hide()
  })      

  $(document).on('click','#close-me-button-addTermin', function (event)     
  {   
    $('.sideBar_addTermin').hide()
  })  

  $(document).on('click','#add_terminkassa', function (event)     
  {   
    console.log('click add kassa')

    $('#updateTerminKassa').val(0)

    fillDDAddTerminKassaArt()
    fp_tF_BetragDatum_val.setDate('',true)
    //$('#kassa_transaktionsDatum').val('')
    $('#kassa_transaktionsDatum_Tag').val('')
    $('#kassa_transaktionsBetrag').val('')
    $('#kassa_transaktionsGrund').val('')
    $('.terminKassaInsertRow').css('display','flex')
  })

  $(document).on('click','.deleteBeziehungEntry', function (event)     
  {   
    uid = $(this).attr('id')
    console.log('click beziehung entry: ' + uid)

    bezName = $(this).parent().parent().parent().find('.terminBeziehung_TH_bezeichnung')[0].innerText

    confirmValue = showMessageBox('question','Sind sie sicher das sie die Beziehung zu ' + bezName +  ' löschen wollen?')

    if (!confirmValue)
    {
      deleteSql = "DELETE FROM termin_beziehung WHERE UID = ?"
      sqliteSYNC.connect(dbPath)
    
      confDel = sqliteSYNC.run(deleteSql, [uid])  
      console.log('confDel: ' + confDel)
  
      sqliteSYNC.close()

      refreshTermineBeziehungen("terminBeziehungenTable",$('#selectedTerminUID').val())
      $('#save-action-insertTermin').trigger('click')

      // $('.loadingOverlay').show()
      // $('.loadingOverlayText').html('Lade Termine / Protokolle ...')    

      // setTimeout(function() 
      // {  
      //   termineParams = getTermineFilter()
      //   refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8])    
      // },1)          
    }
    else
    {
      console.log('cancel')
    }
  })

  $(document).on('click','.editKassaEntry', function (event)     
  {   
    uid = $(this).attr('id')
    console.log('click kassa entry edit: ' + uid)

    $('#updateTerminKassa').val(1)
    $('#updateTerminKassaUID').val(uid)

    fillDDAddTerminKassaArt()
    $('.terminKassaInsertRow').css('display','flex')
    
    // fill data
    kassaKuerzel = $(this).parent().parent().parent().children().eq(1)[0].innerText
    kassaDatum = $(this).parent().parent().parent().children().eq(2)[0].innerText
    kassaBetrag = $(this).parent().parent().parent().find(':nth-child(4)')[0].innerText.replace(' €','')
    kassaGrund = $(this).parent().parent().parent().find(':nth-child(5)')[0].innerText 
    
    $('#insert_selectArt option:contains("' + kassaKuerzel + '")').attr('selected','selected')
    $('#insert_selectArt').trigger('change')

    kassaDatum = kassaDatum.slice(0, -4);
    console.log('kassaDatum: ' + kassaDatum)

    tempYear = "20" + kassaDatum.substr(0,2)
    console.log('tempYear: ' + tempYear)
    tempMonth = kassaDatum.substr(2,2)
    console.log('tempMonth: ' + tempMonth)
    tempDay = kassaDatum.substr(4,2)
    console.log('tempYetempDayar: ' + tempDay)

    temp_kassaDatum = tempYear + "-" + tempMonth + "-" + tempDay
    fp_tF_BetragDatum_val.setDate(temp_kassaDatum,true)
    //$('#kassa_transaktionsDatum').val(formatDateNewFormatForDateField(kassaDatum))
    $('#kassa_transaktionsBetrag').val(kassaBetrag)
    $('#kassa_transaktionsGrund').val(kassaGrund)
    
  })

  $(document).on('click','.deleteKassaEntry', function (event)     
  {   
    uid = $(this).attr('id')
    console.log('click kassa entry: ' + uid)

    kassaKuerzel = $(this).parent().parent().parent().children().eq(1)[0].innerText
    kassaBetrag = $(this).parent().parent().parent().find(':nth-child(4)')[0].innerText
    kassaGrund = $(this).parent().parent().parent().find(':nth-child(5)')[0].innerText

    confirmText = kassaKuerzel + ' - ' + kassaGrund + ' über ' + kassaBetrag     
    confirmValue = showMessageBox('question','Sind sie sicher das sie den Eintrag ' + confirmText + ' löschen wollen?')

    if (!confirmValue)
    {
      deleteSql = "DELETE FROM termin_kassa WHERE UID = ?"
      sqliteSYNC.connect(dbPath)
    
      confDel = sqliteSYNC.run(deleteSql, [uid])  
      console.log('confDel: ' + confDel)
  
      sqliteSYNC.close()

      refreshTermineKassen("terminKassenTable",$('#selectedTerminUID').val())
    }
    else
    {
      console.log('confirmValue 0')
    }
  })  
  

  $(document).on('click','#add_terminbeziehung', function (event)     
  {   
    console.log('click add beziehung')

    fillDDAddTerminBeziehung()
    $('.terminBeziehungInsertRow').css('display','flex')
  })

  $(document).on('click','.terminBeziehungControlsAdd', function (event)     
  {   
    console.log('insert beziehung db')

    terminUID = $('#selectedTerminUID').val()
    terminBeziehungartUID = ""
    terminBeziehungUID = ""

    insertSql = ""
    insertColumn = ""

    selVal = $('#insert_selectBeziehung').val()

    split_selVal = selVal.split('_')

    console.log('Kat: ' + split_selVal[0])
    console.log('UID: ' + split_selVal[1])

    terminBeziehungartUID = split_selVal[0]
    terminBeziehungUID = split_selVal[1]

    switch (split_selVal[0])
    {
      case "1": insertColumn = "FK_PROJEKT_UID"
        break

      case "2": insertColumn = "FK_KONTAKT_UID"
          break        

      case "3": insertColumn = "FK_OFFERT_UID"
        break      
        
      case "4": insertColumn = "FK_AQUISE_UID"
        break           

      case "5": insertColumn = "FK_DIVKUNDEN_UID"
        break
    }

    insertSql = "INSERT INTO termin_beziehung (ERSTELLT_AM, FK_TERMIN_UID, FK_TERMINBEZIEHUNG_ART_UID, " + insertColumn + ") VALUES (datetime('now', 'localtime')," + terminUID + "," + terminBeziehungartUID + "," + terminBeziehungUID + ")"
    console.log(insertSql)

    sqliteSYNC.connect(dbPath)
    
    new_pUID = sqliteSYNC.run(insertSql, [])  
    console.log('new_pUID: ' + new_pUID)

    sqliteSYNC.close()

    refreshTermineBeziehungen("terminBeziehungenTable", terminUID)
    $('#save-action-insertTermin').trigger('click')

    $('.terminBeziehungInsertRow').hide()

    // $('.loadingOverlay').show()
    // $('.loadingOverlayText').html('Lade Termine / Protokolle ...')    

    // setTimeout(function() 
    // {  
    //   termineParams = getTermineFilter()
    //   refreshTermine("terminTable",termineParams[0],termineParams[1],termineParams[2],termineParams[3],termineParams[4],termineParams[5],termineParams[6],termineParams[7],termineParams[8]).then(function() {
          
    //       console.log('uid sollte tr selecten: ' + terminUID)
    //       //$('#save-action-insertTermin').trigger('click')
    //       $('.terminEntry[id="' + terminUID + '"]').parent().parent().trigger('click')
    //   })
    // ,1})          
  })

  $(document).on('click','.terminBeziehungControlsCancel', function (event)     
  {   
    $('.terminBeziehungInsertRow').hide()
  })

  $(document).on('click','.terminKassaControlsAdd', function (event)     
  {   
    console.log('insert kassa db')

    insertUpdateSwitch = $('#updateTerminKassa').val()
    terminKasseUID = $('#updateTerminKassaUID').val()

    terminUID = $('#selectedTerminUID').val()
    terminKassaArt = $('#insert_selectArt').val()
    terminKassaDatum = $('#kassa_transaktionsDatum').val()
    terminKassaBetrag = $('#kassa_transaktionsBetrag').val()
    terminKassaGrund = $('#kassa_transaktionsGrund').val()

    sqliteSYNC.connect(dbPath)
    if (insertUpdateSwitch == 0)
    {
      insertSql = "INSERT INTO termin_kassa (FK_TERMIN_UID, KASSA_ART, VORRAUS_TRANSAKTIONSDATUM, BETRAG, GRUND_TRANSAKTION) VALUES (" + terminUID + "," + terminKassaArt + ",'" + terminKassaDatum + "','" + terminKassaBetrag.replace(',','.') + "','" + terminKassaGrund + "')"
      console.log(insertSql)
      
      new_pUID = sqliteSYNC.run(insertSql, [])  
      console.log('new_pUID: ' + new_pUID)
    }
    else
    {
      updateSql = "UPDATE termin_kassa SET KASSA_ART = " + terminKassaArt + ", VORRAUS_TRANSAKTIONSDATUM = '" + terminKassaDatum + "', BETRAG = '" + terminKassaBetrag.replace(',','.') + "', GRUND_TRANSAKTION = '" + terminKassaGrund + "' WHERE UID = " + terminKasseUID
      console.log(updateSql)

      updateUID = sqliteSYNC.run(updateSql, [])  
      console.log('updateUID: ' + updateUID)      
    }
    sqliteSYNC.close()

    refreshTermineKassen("terminKassenTable", terminUID)
    refreshTerminDetails(terminUID)
    $('.terminKassaInsertRow').hide()
  })

  $(document).on('click','.terminKassaControlsCancel', function (event)     
  {   
    $('.terminKassaInsertRow').hide()
  })

  startWindow()

});


function startWindow()
{
  var laufwerksBuchstabe

  console.log('__dirname: ' + __dirname)
  laufwerksBuchstabe = __dirname.substring(0,1)
  console.log('laufwerksBuchstabe: ' + laufwerksBuchstabe)

  _filepath = laufwerksBuchstabe + ":\\Software\\"
  console.log('_filepath: ' + _filepath)

  console.log(app.getGlobal('sharedObject').prop1)  
  startupParam = app.getGlobal('sharedObject').prop1[2]
  console.log('startupParam: '+ startupParam)

  switch(startupParam)
  {
    case 'Offerte': $(".navEntry_offerte").trigger('click')
      break;

    case 'Projekte': $('.navEntry_projekte').trigger('click')
      break;

    case 'Kontakte': $(".navEntry_kundenliste").trigger('click')
      break;

    case 'Aquise': $(".navEntry_aquise").trigger('click')
      break;

    case 'Termine': $(".navEntry_termine").trigger('click')
      break;      

    case 'Budget': $(".navEntry_budget").trigger('click')
      break;      
      
    case 'divKunden': $(".navEntry_divKunden").trigger('click')
      break;       

  }


}


function hideAllSections()
{
    $("#wrapper #kollektion").hide()  
    $("#wrapper #material").hide()    
    $("#wrapper #kunden").hide()
    $("#wrapper #dokumente").hide()
    $("#wrapper #dashboard").hide()
    $("#wrapper #buchhaltung").hide()
    $("#wrapper #aquise").hide()
    $("#wrapper #divKunden").hide()
    $("#wrapper #offerte").hide()
    $("#wrapper #projekte").hide()
    $("#wrapper #termine").hide()
    $("#wrapper #budget").hide()
    $("#wrapper #protocol").hide()
    $("#wrapper #suche").hide()

}

function displayActiveMenuEntry()
{

  $(".navigation #welcome").css("border-left","6px solid #004881")
  $(".navigation #welcome").css("background-color","#004881")

  $(".navigation #suche").css("border-left","6px solid #004881")
  $(".navigation #suche").css("background-color","#004881")  

  $(".navigation #kontakte").css("border-left","6px solid #004881")
  $(".navigation #kontakte").css("background-color","#004881")

  $(".navigation #termine").css("border-left","6px solid #004881")
  $(".navigation #termine").css("background-color","#004881")  

  $(".navigation #budget").css("border-left","6px solid #004881")
  $(".navigation #budget").css("background-color","#004881")    

  $(".navigation #protocol").css("border-left","6px solid #004881")
  $(".navigation #protocol").css("background-color","#004881")     

  $(".navigation #aquise").css("border-left","6px solid #004881")
  $(".navigation #aquise").css("background-color","#004881")  

  $(".navigation #divKunden").css("border-left","6px solid #004881")
  $(".navigation #divKunden").css("background-color","#004881")    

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
          if (data[google_contact_csv_fields.CF2_T] != 'Kundennummer')
          {
            console.log('broken_kundennummer')
            errorMessage = ' Text Kundennummer falsch!  | '
            broken_kundennummer++
            valid = 0
          }
          else
          {
            // Check ob Kundennummer != 0 
            if (data[google_contact_csv_fields.CF2_V] == '' || data[google_contact_csv_fields.CF2_V] === undefined)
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
          if (data[google_contact_csv_fields.CF1_T] != 'GUID')
          {
            errorMessage = errorMessage + ' Text GUID falsch!  | '
            broken_guid++
            valid = 0
          }
          else
          {
            if (data[google_contact_csv_fields.CF1_V] == '' || data[google_contact_csv_fields.CF1_V] === undefined) 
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

              div_row = '<div id="kontakt_row" class="kontakt_row_'+ data[google_contact_csv_fields.CF1_V] +'" data-uid="'+ data[google_contact_csv_fields.CF1_V] +'">'

              div_icon = '<div class="row_valid">' +
                            '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-check-square-fill" viewBox="0 0 16 16">' +
                              '<path d="M2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2H2zm10.03 4.97a.75.75 0 0 1 .011 1.05l-3.992 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.75.75 0 0 1 1.08-.022z"/>' +
                            '</svg>' +
                          '</div>'

              if ((data[google_contact_csv_fields.OrganizationName] != '' && data[google_contact_csv_fields.OrganizationName] !== undefined) )
              {
                div_content = '<div class="row_content">' +
                                  ' Zeile: ' + i + ' GUID: ' + data[google_contact_csv_fields.CF1_V] + ' Firma: ' + data[google_contact_csv_fields.OrganizationName] 
                              '</div>'
              }
              else
              {
                div_content = '<div class="row_content">' +
                                  ' Zeile: ' + i + ' GUID: ' + data[google_contact_csv_fields.CF1_V] + ' Nachname: ' + data[google_contact_csv_fields.FamilyName] 
                              '</div>'
              }
              
              arr_guid.push(parseInt(data[google_contact_csv_fields.CF1_V]))

              tempTable_importData.push( [ rowCounter, 
                                          data[google_contact_csv_fields.CF1_V], // Google GUID 1
                                          data[google_contact_csv_fields.CF2_V], // Kundenummer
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
  g_guid = element[1]             // 1  
  c_org = element[4]
  c_name = element[5]         
  c_vorname = element[7]
  c_nachname = element[8]            

  console.log('Checking: ' + element[1])

  sqliteSYNC.connect(dbPath)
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

  sqliteSYNC.close()

  t[0].innerHTML = t[0].innerText + ' -- Aktion: ' + aktionText
                      
  return g_guid

}


async function importDBNew()
{
  console.log('Start importDBNew');
  let imported = 0, skipped = 0, failed = 0;
  for (const element of tempTable_importData) {
    try {
      const result = await importContactRow(element);
      if (result === 'skipped') skipped++;
      else imported++;
    } catch (error) {
      failed++;
      console.error('Importfehler GUID ' + element[1], error);
    }
  }
  console.log('End importDBNew', { imported, skipped, failed });
  alert('Import abgeschlossen: ' + imported + ' importiert, ' + skipped +
    ' übersprungen, ' + failed + ' Fehler.');
}

function importContactRow(element)
{
    let insUID = -1;
    let rowStatus = -1;
    console.log('Checking GUID: ' + element[1]);
    sqliteSYNC.connect(dbPath);
    try {
      const rows = sqliteSYNC.run("SELECT uid AS contact_uid FROM kontakt WHERE GOOGLE_GUID = ?", [element[1]]);
      if (!Array.isArray(rows)) throw (rows && rows.error) || new Error('GUID-Abfrage fehlgeschlagen');
      if (rows.length > 1) {
        console.warn('Mehrdeutige GUID in Datenbank, übersprungen:', element[1]);
        return 'skipped';
      }
      if (rows.length === 1) {
        const matches = sqliteSYNC.run("SELECT uid AS contact_uid FROM kontakt WHERE GOOGLE_GUID = ? AND NACHNAME = ?", [element[1], element[8]]);
        if (!Array.isArray(matches)) throw (matches && matches.error) || new Error('Namensabfrage fehlgeschlagen');
        const overwrite = document.getElementById('ow_' + element[1]);
        if (!matches.length && !(overwrite && overwrite.checked)) {
          console.warn('Doppelte GUID ohne Freigabe, übersprungen:', element[1]);
          return 'skipped';
        }
        insUID = Number(rows[0].contact_uid);
        if (!Number.isSafeInteger(insUID) || insUID <= 0) throw new Error('Ungültige Kontakt-UID: ' + insUID);
        rowStatus = matches.length ? 2 : 1;
      }
    } finally {
      sqliteSYNC.close();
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
    //g_kunde.name.value = element[5]
    g_kunde.name.value = element[7] + ' ' + element[8]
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

    str_googleGuid = String(element[1]) + ' (' + String(g_kunde.name.value).replace('"',' ').replace('"',' ').replace('/',' ') + ')'

    sqliteSYNC.connect(dbPath);
    try {
      const begin = sqliteSYNC.run('BEGIN IMMEDIATE');
      if (begin && begin.error) throw begin.error;
      try {
        f_createKundeNEW(sqliteSYNC, g_kunde, listKontaktarten, rowStatus);
        const commit = sqliteSYNC.run('COMMIT');
        if (commit && commit.error) throw commit.error;
      } catch (error) {
        sqliteSYNC.run('ROLLBACK');
        throw error;
      }
    } finally {
      sqliteSYNC.close();
    }
    createFileStructureKontakt(str_googleGuid);
    return 'imported';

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
        console.log('NACH getAllKontakte')
      }).then(function()
      {
        console.log('NACH then??')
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


function refreshDataTableAquise(p_datatable_id, p_kz_abgeschlossen)
{
     console.log('refreshDataTableAquise...')        

     return new Promise(function (resolve, reject)
     {
         var t = $("#"+p_datatable_id).DataTable()
         t.destroy()

         getAllAquise(p_kz_abgeschlossen).then(function(obj_aquise)
         {
            json_data = JSON.stringify(obj_aquise)

            fillDataTableAquise(p_datatable_id,json_data,p_kz_abgeschlossen).then(function(rc_f)
            {
              resolve(1)  
            })

         })


      })   
}

function refreshDataTableDivKunden(p_datatable_id, p_kz_abgeschlossen)
{
     console.log('refreshDataTableDivKunden...')        

     return new Promise(function (resolve, reject)
     {
         var t = $("#"+p_datatable_id).DataTable()
         t.destroy()

         getAllDivKunden(p_kz_abgeschlossen).then(function(obj_divKunden)
         {
            json_data = JSON.stringify(obj_divKunden)

            fillDataTableDivKunden(p_datatable_id,json_data,p_kz_abgeschlossen).then(function(rc_f)
            {
              resolve(1)  
            })

         })

      })   
}

function refreshDataTableProjekt(p_datatable_id, p_kz_selectUID=0, p_kz_all=1, p_jahr=0, p_projektart=0, p_num=1, p_art_id=1)
{
  return new Promise(function (resolve, reject)
  {
        var t = $("#"+p_datatable_id).DataTable();
        t.destroy();

        if (p_kz_all == 1)
        {   
            $('.projektetableContainer .p_containerRight').show()
        }
        else
        {
            $('.projektetableContainer .p_containerRight').hide()         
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

function refreshTerminhauptartFilter()
{
  sqliteSYNC.connect(dbPath)
  var rows = sqliteSYNC.run("SELECT * FROM _stamm_terminhauptart ORDER BY UID")

  if (rows.length == 0)
  {
      alert('Fehler! - refreshTerminhauptartFilter')
  }
  else
  {
    $('input[name="terminHauptart"]').parent().remove()

    alle_opt = '<div class="hauptartFilteroption">' +
                  '<input type="checkbox" id="alle" name="terminHauptart" value="ta_alle" checked>' +
                  '<label for="alle">Alle</label>' +
                '</div>'

    $('.container_filterHauptart').append(alle_opt)
                                      
    for (i = 0; i < rows.length; ++i) 
    {
      console.log('i: ' + rows[i].uid)
      
      dyn_opt = '<div class="hauptartFilteroption">' +
                    '<input type="checkbox" class="" id="' + rows[i].KUERZEL + '" name="terminHauptart" value="' + rows[i].UID + '">' +                    
                    '<label title="' + rows[i].BESCHREIBUNG + '" + for="' + rows[i].KUERZEL + '">' + rows[i].KUERZEL + '</label>' +                    
                  '</div>'
      
      $('.container_filterHauptart').append(dyn_opt) 
    }                                                
  }

  console.log('Terminehauptart FILTER FILLED')
  sqliteSYNC.close()  
}

function refreshBelegkreisFilter()
{
  sqliteSYNC.connect(dbPath)
  var rows = sqliteSYNC.run("SELECT * FROM _stamm_belegkreis ORDER BY REIHENFOLGE")
        
  if (rows.length == 0)
  {
      alert('Fehler! - refreshBelegkreisFilter')
  }
  else
  {           
    // remove options (div)
    $('input[name="belegkreisArt"]').parent().remove()

    alle_opt = '<div class="belegkreisFilteroption">' +
                  '<input type="checkbox" id="bk_alle" name="belegkreisArt" value="0" checked="">' +
                  '<label class="belegkreisArtFilterLabel" for="alle">Alle</label>' +
                '</div>'

    $('.budget_filterBelegkreisContainer').append(alle_opt)          

    for (i = 0; i < rows.length; ++i) 
    {
      console.log('i: ' + rows[i].uid)
      
      dyn_opt = '<div class="belegkreisFilteroption">' +
                    '<input type="checkbox" class="" id="' + rows[i].KUERZEL + '" name="belegkreisArt" value="' + rows[i].UID + '">' +
                    // '<label class="belegkreisArtFilterLabel" for="' + rows[i].KUERZEL + '">' + rows[i].KUERZEL + ' - ' + rows[i].BESCHREIBUNG + '</label>' +                    
                    '<label class="belegkreisArtFilterLabel" title="' + rows[i].BESCHREIBUNG + '" + for="' + rows[i].KUERZEL + '">' + rows[i].KUERZEL + '</label>' +                    
                  '</div>'
      
      $('.budget_filterBelegkreisContainer').append(dyn_opt) 
    }    

  }     

  console.log('BELEGKREIS FILTER FILLED')
  sqliteSYNC.close()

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
      $('.offerteSchluesselwortBox').hide()
      $('.offertGallery').hide()
      //$('div#offerte.navigation_entry').hide()
  }
  else
  {
      $('.containerMiddle').hide()
      $('.containerMiddle').css('margin-left','390px')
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
                // excelIcon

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
                  var schluesselwortContainer = $(".offerteSchluesselwortBox")
  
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

                    //getOffertSchluesselwoerter(k_offertUID, kvBez)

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

                      splitExcelFilename = String(table.row(this).data().Excel_Filename).split('_')
                      offertContainerHeader = splitExcelFilename[0] + ' ' + splitExcelFilename[1]                      

                      getOffertProtokolle(k_offertUID)
                      if (table.row(this).data().Aquisenummer != "" && table.row(this).data().Aquisenummer != null)
                      {
                        offertContainerHeader += ' - ' + table.row(this).data().Aquisenummer
                      }                      
                      getOffertSchluesselwoerter(k_offertUID,offertContainerHeader)
                      
  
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

function fillDataTableProtkolle(datatable_id, json_data)
{     
    return new Promise(function (resolve, reject)
    {        
        var aktDate = new Date()
        let aktDay = aktDate.getDate().toString()
        let aktMonth = (aktDate.getMonth()+1).toString()
        let aktYear = aktDate.getFullYear().toString()
        let currentDate = aktYear.substring(2,2) + pad(aktMonth,2) + pad(aktDay,2)

        var t = $('#'+datatable_id).DataTable({});    
        t.destroy();    
      
        t = $('#'+datatable_id).DataTable( {

          data: JSON.parse(json_data),
          fixedHeader: {
            header: true
         },
         paging: false,
         scrollX: true,
         scrollY: '600px',
         scrollCollapse: true, 
        //  buttons: ['excel'],     
            buttons: [
                {
                    extend: 'excelHtml5',
                    title: currentDate + '_Protokolle'
                }
            ],          
         layout: {
          topStart: 'buttons',
          topEnd: 'search'
         },
         stateSave: true,
           
         columnDefs: [
           { 
              targets: [1], 
              render: DataTable.render.datetime('DD.MM.YYYY HH:mm')              
           },
           { 
              targets: [2], 
              render: DataTable.render.datetime('DD.MM.YYYY') 
           }           
          ],

         "columns" : [          
          { "data" : "uid", "visible":  false },            
          { "data" : "datum", className: "termin_TH_EingabeDatum"},
          { "data" : "erstellt_am", className: "dt-center"},
          { "data" : "text", "visible":  true, className: "termin_TH_BeziehungBezeichnung" },        
      ],             
        
        // "lengthMenu": [[10, 25, 50, -1], [10, 25, 50, "All"]],
        // "order": [[ 7, "asc" ]],        
        // "stripeClasses": [],
        // "bPaginate": false,
        "info": false,
        "searching": true,
        "language": { "search": "" },        
        //"sDom": '<"top"pi>rt<"bottom"fl><"clear">' // Pagination on top
      });

      resolve(1);
    })
};

function fillDataTableSuche(datatable_id, json_data)
{
    return new Promise(function (resolve, reject)
    {
        var t = $('#'+datatable_id).DataTable({});    
        t.destroy();    
      
        t = $('#'+datatable_id).DataTable( {

          data: JSON.parse(json_data),

          // columnDefs: [
          //   { 
          //      targets: [4], 
          //      render: DataTable.render.datetime('YYMMDD,ddd','de') 
 
          //   }
          //  ],
                  
          scrollY: '700px',

          "columns" : [
            { "data" : "_dynamicContent_", "visible":  false, className: "dt-center" }, 
            { "data" : "uid", "visible":  false },            
            { "data" : "art", "visible":  true },            
            { "data" : "bezeichnung", "visible":  true }, 
            { "data" : "schluesselwort", "visible":  true }
        ],    

        "lengthMenu": [[10, 25, 50, -1], [10, 25, 50, "All"]],
        "stripeClasses": [],
        "bPaginate": false,
        "info": false,
        "searching": true,
        "language": { "search": "" },
        //"sDom": '<"top"pi>rt<"bottom"fl><"clear">' // Pagination on top
      });

      resolve(1);
    })  
}

function fillDataTableAquise(datatable_id, json_data,p_kz_abgeschlossen)
{    

    if (p_kz_abgeschlossen == 1)
    {
      visible_aktionen = true
      visible_erstellt = false
      visible_transformiert = true
    }
    else
    {
      visible_aktionen = true
      visible_erstellt = true
      visible_transformiert = false
    }

    return new Promise(function (resolve, reject)
    { 
        var t = $('#'+datatable_id).DataTable({})
        t.destroy()

        t = $('#'+datatable_id).DataTable( {

          data: JSON.parse(json_data),
          fixedColumns: {
            start: 3
        },
          fixedHeader: {
            header: true
         },
         paging: false,      
         scrollX: false,
         scrollY: '550px',
         scrollCollapse: true, 
         layout: {
          // topStart: 'buttons',
          topEnd: 'search'
         },
         searchDelay: 300,           
         columnDefs: [
          //  { 
          //     targets: [15], 
          //     render: DataTable.render.datetime('YYMMDD,ddd HH:mm','de')          
          //  },
           { 
              targets: [14,15], 
              //render: DataTable.render.datetime('DD.MM.YYYY') 
              render: DataTable.render.datetime('YYMMDD,ddd','de') 
           }           
          ],

         "columns" : [
          { "data" : "_dynamicContent_", "visible":  visible_aktionen, "orderable": false, className: "dt-center aquise_TH_dC" },   
          { "data" : "uid", "visible":  false },                      
          { "data" : "jahr", "visible": false, className: "dt-center aquise_TH_jahr"},      
          { "data" : "nummer", "visible": false, className: "dt-center aquise_TH_nummer" },        
          { "data" : "KVNummer", "visible":  true, className: "dt-center aquise_TH_nummer" },          
          { "data" : "googleGuid", "visible":  true, className: "dt-center aquise_TH_nummer" },  
          { "data" : "vorname", className: "aquise_TH_vorname"},
          { "data" : "nachname", className: "aquise_TH_nachname"},
          { "data" : "email", className: "aquise_TH_email"},
          { "data" : "telefon", className: "aquise_TH_telefon"},
          { "data" : "adresse", className: "aquise_TH_adresse"},
          { "data" : "ort", className: "aquise_TH_ort"},
          { "data" : "status", className: "aquise_TH_status"}, 
          { "data" : "notiz", className: "aquise_TH_notiz"},                   
          { "data" : "erstellt_am", "visible":  visible_erstellt, className: "dt-center aquise_TH_nummer" },
          { "data" : "abgeschlossen_am", "visible":  visible_transformiert, className: "dt-center aquise_TH_nummer" },
          { "data" : "kvnummer", "visible":  visible_transformiert, className: "dt-center aquise_TH_nummer" }
      ],             
                
         "order": [[ 3, "asc" ]],                
        "info": false,
        "searching": true,
        "language": { "search": "" },        
        
      });


      
        resolve(1)
    })
}

function fillDataTableDivKunden(datatable_id, json_data,p_kz_abgeschlossen)
{    

    if (p_kz_abgeschlossen == 1)
    {
      visible_aktionen = true
      visible_erstellt = false
      visible_transformiert = true
    }
    else
    {
      visible_aktionen = true
      visible_erstellt = true
      visible_transformiert = false
    }

    return new Promise(function (resolve, reject)
    { 
        var t = $('#'+datatable_id).DataTable({})
        t.destroy()

        t = $('#'+datatable_id).DataTable( {

          data: JSON.parse(json_data),
          fixedColumns: {
            start: 3
        },
          fixedHeader: {
            header: true
         },
         paging: false,      
         scrollX: false,
         scrollY: '550px',
         scrollCollapse: true, 
         layout: {
          // topStart: 'buttons',
          topEnd: 'search'
         },
         searchDelay: 300,           
         columnDefs: [
          //  { 
          //     targets: [15], 
          //     render: DataTable.render.datetime('YYMMDD,ddd HH:mm','de')          
          //  },
           { 
              targets: [14,15], 
              //render: DataTable.render.datetime('DD.MM.YYYY') 
              render: DataTable.render.datetime('YYMMDD,ddd','de') 
           }           
          ],

         "columns" : [
          { "data" : "_dynamicContent_", "visible":  visible_aktionen, "orderable": false, className: "dt-center aquise_TH_dC" },   
          { "data" : "uid", "visible":  false },                      
          { "data" : "jahr", "visible": false, className: "dt-center aquise_TH_jahr"},      
          { "data" : "nummer", "visible": false, className: "dt-center aquise_TH_nummer" },        
          { "data" : "KVNummer", "visible":  true, className: "dt-center aquise_TH_nummer" },          
          { "data" : "googleGuid", "visible":  true, className: "dt-center aquise_TH_nummer" },  
          { "data" : "vorname", className: "aquise_TH_vorname"},
          { "data" : "nachname", className: "aquise_TH_nachname"},
          { "data" : "email", className: "aquise_TH_email"},
          { "data" : "telefon", className: "aquise_TH_telefon"},
          { "data" : "adresse", className: "aquise_TH_adresse"},
          { "data" : "ort", className: "aquise_TH_ort"},
          { "data" : "status", className: "aquise_TH_status"}, 
          { "data" : "notiz", className: "aquise_TH_notiz"},                   
          { "data" : "erstellt_am", "visible":  visible_erstellt, className: "dt-center aquise_TH_nummer" },
          { "data" : "abgeschlossen_am", "visible":  visible_transformiert, className: "dt-center aquise_TH_nummer" },
          { "data" : "kvnummer", "visible":  visible_transformiert, className: "dt-center aquise_TH_nummer" }
      ],             
                
         "order": [[ 3, "asc" ]],                
        "info": false,
        "searching": true,
        "language": { "search": "" },        
        
      });
      
        resolve(1)
    })
}

function fillDataTableTermine(datatable_id, json_data, filter_terminProtokoll)
{     
    // filter_terminProtokoll 0 - Termine, 1 - Protokolle

    return new Promise(function (resolve, reject)
    {        
        var start_fixedColumns = 9
        var colArt_visible
        var colPrio_visible
        var colArt3_visible
        var colTextkalender_visible
        
        switch (filter_terminProtokoll)
        {
          case 0: start_fixedColumns = 11
                  colArt_visible = true
                  colPrio_visible = true
                  colArt3_visible = true
                  colTextkalender_visible = false
                  excelTitle = "_Termine"
              break;
          case 1: start_fixedColumns = 9
                  colArt_visible = false
                  colPrio_visible = false
                  colArt3_visible = true
                  colTextkalender_visible = false
                  excelTitle = "_Protokolle"
              break; 
          case 2: colPrio_visible = true
                  colArt3_visible = true
                  colTextkalender_visible = false
                  excelTitle = "_TermineProtokolle"
              break;             
        }

        var aktDate = new Date()
        let aktDay = aktDate.getDate().toString()
        let aktMonth = (aktDate.getMonth()+1).toString()
        let aktYear = aktDate.getFullYear().toString()        
        let currentDate = aktYear.toString().substring(2,4) + pad(aktMonth,2) + pad(aktDay,2)
        
        var t = $('#'+datatable_id).DataTable({});    
        t.destroy();    
      
        t = $('#'+datatable_id).DataTable( {

          data: JSON.parse(json_data),
          fixedColumns: {
            start: start_fixedColumns
        },
          fixedHeader: {
            header: true
         },
         deferRender: true,
         bPaginate: true,
         iDisplayLength: 25,
         scrollX: true,
         scrollY: '440px',
         scrollCollapse: true, 
        //  buttons: ['colvis', 'csv', 'excel'],
            buttons: [
                {
                    extend: 'excelHtml5',
                    title: currentDate + excelTitle
                }
            ],             
         layout: {
          topStart: 'buttons',
          topEnd: 'search'
         },
         searchDelay: 300,
        //  stateSave: true,

        //  rowGroup: {
        //     dataSrc: 3
        //  },
        //  colReorder: {
        //   columns: ':not(:first-child, :nth-child(2), :nth-child(3), :nth-child(4))'
        //  },
           
         columnDefs: [
           { 
              targets: [20], 
              render: DataTable.render.datetime('YYMMDD,ddd HH:mm','de')          
           },
           { 
              targets: [7,11], 
              //render: DataTable.render.datetime('DD.MM.YYYY') 
              render: DataTable.render.datetime('YYMMDD,ddd','de') 
           }           
          ],

         "columns" : [
          { "data" : "_dynamicContent_", "visible":  true, orderable: false, className: "dt-center" },   
          { "data" : "uid", "visible":  false },                      
          { "data" : "fk_terminbeziehungart_uid", className: "termin_TH_Art", orderable: "false"},      
          { "data" : "terminhauptart_kuerzel", className: "termin_TH_Hauptart", "visible": colArt_visible },
          { "data" : "terminart2_kuerzel", className: "termin_TH_Hauptart", "visible": colArt_visible },
          { "data" : "beziehung_bezeichnung", "visible":  true, className: "dt-center termin_TH_BeziehungBezeichnung" },       
          { "data" : "text_beziehungen", "visible":  true, className: "termin_TH_textBeziehungen" },                                 
          { "data" : "termin_ab", className: "dt-center termin_TH_TerminAbBis" },
          { "data" : "kw", className: "dt-center" },
          { "data" : "von", className: "termin_TH_TerminZeitVonBis" },
          { "data" : "bis", className: "termin_TH_TerminZeitVonBis" },
          { "data" : "termin_bis", className: "termin_TH_TerminAbBis" },                      
          { "data" : "prio1", className: "termin_TH_Prio", orderable: false, visible: colPrio_visible },
          { "data" : "prio2", className: "termin_TH_Prio", orderable: false, visible: colPrio_visible },
          { "data" : "prio3", className: "termin_TH_Prio", orderable: false, visible: colPrio_visible },
          // { "data" : "prio_kommentar", "visible":  true },
          { "data" : "terminart_1", className: "termin_TH_TArt", orderable: false },
          { "data" : "terminart_2", className: "termin_TH_TArt", orderable: false },
          { "data" : "terminart_3", className: "termin_TH_TArt", orderable: false, visible: colArt3_visible },        
          { "data" : "freitext", className: "termin_TH_Freitext" },     
          { "data" : "termintext", className: "termin_TH_Freitext" },     
          { "data" : "geaendert_am", className: "dt-center termin_TH_LetzteAenderung"},           
          { "data" : "text_kalender", "visible": colTextkalender_visible, className: "termin_TH_textKalender" }
      ],             
        
        // "lengthMenu": [[10, 25, 50, -1], [10, 25, 50, "All"]],
        // "order": [[ 4, "asc" ],[ 6, "asc" ]],        
        "order": [[ 20, "desc" ]],  
        // "stripeClasses": [],
        // "bPaginate": false,
        "info": false,
        "searching": true,
        "language": { "search": "" },        
        //"sDom": '<"top"pi>rt<"bottom"fl><"clear">' // Pagination on top
      });

      resolve(1);
    })
};

function fillDataTableTermineKassen(datatable_id, json_data)
{  
    //console.log('json_data: ' + json_data);

    return new Promise(function (resolve, reject)
    {

        var t = $('#'+datatable_id).DataTable({});    
        t.destroy();    
      
        t = $('#'+datatable_id).DataTable( {

          data: JSON.parse(json_data),

          columnDefs: [
            { 
               targets: [4], 
               render: DataTable.render.datetime('YYMMDD,ddd','de') 
 
            }
           ],
                          
          "columns" : [
            { "data" : "_dynamicContent_", "visible":  true, className: "dt-center" }, 
            { "data" : "uid", "visible":  false },            
            { "data" : "fk_termin_uid", "visible":  false },
            { "data" : "kassa_art", className: "dt-center", "visible":  true },        
            { "data" : "transaktionsdatum", className: "termin_TH_transaktionsDatum dt-center", "visible":  true },
            { "data" : "betrag", className: "termin_TH_betrag",  "visible":  true },
            { "data" : "grund", className: "termin_TH_grund",  "visible":  true }
        ],    

        "lengthMenu": [[10, 25, 50, -1], [10, 25, 50, "All"]],
        "stripeClasses": [],
        "bPaginate": false,
        "info": false,
        "searching": false,
        "language": { "search": "" },
        //"sDom": '<"top"pi>rt<"bottom"fl><"clear">' // Pagination on top
      });

      resolve(1);
    })
};

function fillDataTableTermineBeziehungen(datatable_id, json_data)
{  
    console.log('fillDataTableTermineBeziehungen');
    //console.log('json_data: ' + json_data);

    return new Promise(function (resolve, reject)
    {
        var t = $('#'+datatable_id).DataTable({});    
        t.destroy();    
      
        t = $('#'+datatable_id).DataTable( {

          data: JSON.parse(json_data),
                          
          "columns" : [
            { "data" : "_dynamicContent_", "visible":  true, className: "dt-center" }, 
            { "data" : "uid", "visible":  false },            
            { "data" : "fk_termin_uid", "visible":  false },
            { "data" : "beziehung_art", className: "dt-center", "visible":  true },        
            { "data" : "beziehung_bezeichnung", className: "terminBeziehung_TH_bezeichnung", "visible":  true }
        ],    

        "order": [[ 0, "desc" ]], 
        "lengthMenu": [[10, 25, 50, -1], [10, 25, 50, "All"]],
        "stripeClasses": [],
        "bPaginate": false,
        "info": false,
        "searching": false,
        "language": { "search": "" },
        //"sDom": '<"top"pi>rt<"bottom"fl><"clear">' // Pagination on top
      });

      resolve(1);
    })
};


function fillDataTable(datatable_id, json_data,callback)
{  
    console.log('fillDataTable');
    //console.log('json_data: ' + json_data);

    return new Promise(function (resolve, reject)
    {
        var t = $('#'+datatable_id).DataTable({});    
        t.destroy();    

        var aktDate = new Date()
        let aktDay = aktDate.getDate().toString()
        let aktMonth = (aktDate.getMonth()+1).toString()
        let aktYear = aktDate.getFullYear().toString()      
        let currentDate = aktYear.toString().substring(2,4) + pad(aktMonth,2) + pad(aktDay,2)
      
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

                    buttons: [
                {
                    extend: 'excelHtml5',
                    title: currentDate + '_Kontakte'
                }
            ],             
         layout: {
          topStart: 'buttons',
          topEnd: 'search'
         },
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

          // paginate: true,
          // info: false,
          // topEnd: 'search',
          // bottomEnd: 'paging',
          data: JSON.parse(json_data),
                          
          "columns" : [
            { "data" : "UID", "visible":  false },
            { "data" : "_dynamicContent_","visible": true },
            { "data" : "KV_Nummer", "visible":  false },
            { "data" : "KV_Nummer_B", "visible":  showColumnB },
            { "data" : "RechnungsNr", "visible":  false },
            { "data" : "Excel_Filename", "visible":  false },
            { "data" : "Suche_Schluesselwort", "visible":  false },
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
            { "data" : "Geaendert_Am", "visible":  false  },
            { "data" : "Aquisenummer", "visible":  false  }

        ],    

        "bDestroy": true,
        "bLengthChange": false,
        //"lengthMenu": [[10, 25, 50, -1], [10, 25, 50,  "All"]],
        "order": [[ 2, "desc" ]],        
        "bPaginate": true,
        "pagingType": "full",
        "deferRender": true,
        "deferLoading": true,
        "info": true,
        "searching": true,
        "language": { "search": "", "lengthMenu": "_MENU_ / Seite ", "info": "Seite _PAGE_ von _PAGES_"},

        layout: {         
          topEnd: 'search'
         },
        // "stripeClasses": [],
        // "dom": '<flp<t>i>'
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
        "bLengthChange": false,
        //"lengthMenu": [[10, 25, 50, -1], [10, 25, 50,  "All"]],
        "order": [[ 3, "desc" ]],        
        "bPaginate": true,
        "pagingType": "full",
        "deferRender": true,
        "deferLoading": true,
        "info": true,
        "searching": true,
        "language": { "search": "", "lengthMenu": "_MENU_ / Seite ", "info": "Seite _PAGE_ von _PAGES_"},
        "stripeClasses": [],

        layout: {
          topEnd: 'search',
          bottomStart: 'info',
          bottomEnd: 'paging'
         },

        //"dom": '<"top"i>rt<"bottom"flp><"clear">'
        //"dom": '<flip<t>>',
        //"dom": '<"top"flip>rt<"bottom"><"clear">'
        //"dom": '<"top"flip>t'
        //"dom": 'f<"twrapperhead"li><"twrapper"p><t>'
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
// function getAllKontakteSYNC(p_kontakt_art)
// {
//     var mR = {};    
//     var data_mR = [];    
  
//     let sql 

//     switch (p_kontakt_art)
//     {
//       case 0: sql = 'SELECT * FROM v_kontakte ORDER BY GOOGLE_GUID DESC'; break;
//       case 6: sql = 'SELECT * FROM v_sub_lieferanten_dt ORDER BY GOOGLE_GUID DESC'; break;
//       case 7: sql = 'SELECT * FROM v_sub_kunden_dt ORDER BY GOOGLE_GUID DESC'; break;
//       case 8: sql = 'SELECT * FROM v_sub_sonstige ORDER BY GOOGLE_GUID DESC'; break;
//       case 9: sql = 'SELECT * FROM v_sub_private ORDER BY GOOGLE_GUID DESC'; break;
//       case 10: sql = 'SELECT * FROM v_sub_kollegen ORDER BY GOOGLE_GUID DESC'; break;
//       case 11: sql = 'SELECT * FROM v_sub_shows4kids ORDER BY GOOGLE_GUID DESC'; break;
//       case 12: sql = 'SELECT * FROM v_sub_familie ORDER BY GOOGLE_GUID DESC'; break;
//       case 13: sql = 'SELECT * FROM v_sub_aerzte ORDER BY GOOGLE_GUID DESC'; break;
//       case 14: sql = 'SELECT * FROM v_sub_restaurants ORDER BY GOOGLE_GUID DESC'; break;
//       case 15: sql = 'SELECT * FROM v_sub_behoerden ORDER BY GOOGLE_GUID DESC'; break;
//     }
  
//     console.log('vor db.all');

//     var tmp

//     sqliteSYNC.connect(dbPath)
//     rows_kontakte = sqliteSYNC.run(sql)

//     if (rows_kontakte.length == 0)
//     {
//         console.log('Keine Schlüsselwörter vorhanden')
//     }
//     else
//     {       
//       for (i = 0; i < rows_kontakte.length; ++i) 
//       {
//         //console.log(rows_kontakte[i].UID)

//         mR = {};
          
//         mR._actions_ = '<a id="a_action_icon_edit" class="open_kontakt" data-uid="' + rows_kontakte[i].UID + '" id="open-kundenWindow-button" href="#">' +
//                       '<div class="action_icon_edit">' +
//                          '<svg width="0.7em" height="0.7em" viewBox="0 0 16 16" class="bi bi-search" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
//                             '<path fill-rule="evenodd" d="M10.442 10.442a1 1 0 0 1 1.415 0l3.85 3.85a1 1 0 0 1-1.414 1.415l-3.85-3.85a1 1 0 0 1 0-1.415z"/>' +
//                             '<path fill-rule="evenodd" d="M6.5 12a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM13 6.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z"/>' +
//                          '</svg>' +
//                        '</div>' +
//                        '</a>' +
//                        '<div class="folderIconContact" id="'+ String(rows_kontakte[i].GOOGLE_GUID) +'" data-name="' + rows_kontakte[i].NAME + '">' +                       
//                        '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-folder2-open" viewBox="0 0 16 16">' +
//                          '<path d="M1 3.5A1.5 1.5 0 0 1 2.5 2h2.764c.958 0 1.76.56 2.311 1.184C7.985 3.648 8.48 4 9 4h4.5A1.5 1.5 0 0 1 15 5.5v.64c.57.265.94.876.856 1.546l-.64 5.124A2.5 2.5 0 0 1 12.733 15H3.266a2.5 2.5 0 0 1-2.481-2.19l-.64-5.124A1.5 1.5 0 0 1 1 6.14V3.5zM2 6h12v-.5a.5.5 0 0 0-.5-.5H9c-.964 0-1.71-.629-2.174-1.154C6.374 3.334 5.82 3 5.264 3H2.5a.5.5 0 0 0-.5.5V6zm-.367 1a.5.5 0 0 0-.496.562l.64 5.124A1.5 1.5 0 0 0 3.266 14h9.468a1.5 1.5 0 0 0 1.489-1.314l.64-5.124A.5.5 0 0 0 14.367 7H1.633z"></path>' +
//                        '</svg>' +                  
//                      '</div>'                               
              
//         mR.uid = rows_kontakte[i].UID;                         
//         mR.googleGuid = rows_kontakte[i].GOOGLE_GUID;
//         mR.kundennummer = rows_kontakte[i].KUNDENNUMMER;
//         mR.organisation = rows_kontakte[i].ORGANISATION;
//         mR.name = rows_kontakte[i].NAME;
//         mR.namePrefix = rows_kontakte[i].NAME_PREFIX;
//         mR.vorname = rows_kontakte[i].VORNAME;
//         mR.nachname = rows_kontakte[i].NACHNAME;
//         mR.nameSuffix = rows_kontakte[i].NAME_SUFFIX;
//         mR.notizen = rows_kontakte[i].NOTIZEN;
//         mR.sucheSchluesselwort = '<div class="kTableHeader_Schluesselwoerter">' + rows_kontakte[i].SUCHE_SCHLUESSELWORT + '</div'

//         tmp = rows_kontakte[i].GROUP_MEMBERSHIP;

//         mR.groupMembership = ""
//         if (tmp.indexOf('Lieferanten') > -1) 
//         {
//           mR.groupMembership += "<span class='label label-primary kontaktartLabel'>Lieferant</span>"
//         }

//         if (tmp.indexOf('Kunden') > -1) 
//         {
//           mR.groupMembership += "<span class='label label-success kontaktartLabel'>Kunde</span>"
//         }

//         if (tmp.indexOf('Sonstiges') > -1) 
//         {
//           mR.groupMembership += "<span class='label label-default kontaktartLabel'>Sonstiges</span>"
//         }     
        
//         if (tmp.indexOf('Privat') > -1) 
//         {
//           mR.groupMembership += "<span class='label label-info kontaktartLabel'>Privat</span>"
//         }          
        
//         if (tmp.indexOf('Kollegen') > -1) 
//         {
//           mR.groupMembership += "<span class='label label-warning kontaktartLabel'>Kollegen</span>"
//         }        
        
//         if (tmp.indexOf('Shows4Kids') > -1) 
//         {
//           mR.groupMembership += "<span class='label label-danger kontaktartLabel'>Shows4Kids</span>"
//         }           
        
//         if (tmp.indexOf('Ärzte') > -1) 
//         {
//           mR.groupMembership += "<span class='label label-danger kontaktartLabel'>Ärzte</span>"
//         }  
        
//         if (tmp.indexOf('Behörden') > -1) 
//         {
//           mR.groupMembership += "<span class='label label-danger kontaktartLabel'>Behörden</span>"
//         }            

//         if (tmp.indexOf('Restaurants') > -1) 
//         {
//           mR.groupMembership += "<span class='label label-danger kontaktartLabel'>Restaurants</span>"
//         }            
                  
//         if (mR.groupMembership == "")
//         {
//           mR.groupMembership = rows_kontakte[i].GROUP_MEMBERSHIP;
//         }
                  
//         data_mR.push(mR);

//         // $(document).on("click",'.open_kontakt_' + rows_kontakte[i].UID, function() {
//         //   console.log('click open kontakt window');
//         //   ipcRenderer.send('open-contact-window','');                 
//         //   ipcRenderer.send('send-data-to-kunde-window', [rows_kontakte[i]]);
//         // });
      
    
//         //console.log('anzahl: ' + data_mR.length)
    
    
//       }


//       return data_mR

//     }

//     sqliteSYNC.close()

    
// }

function getAllSuche()
{
  return new Promise(function(resolve, reject)
  {
      var mR = {};    
      var data_mR = [];    
    
      let sql = ''

      sql = "SELECT * FROM v_schluesselwoerter"

      sqliteSYNC.connect(dbPath)
      rows_suche = sqliteSYNC.run(sql)

      for (i = 0; i < rows_suche.length; ++i) 
      {
        mR = {}

        mR._dynamicContent_ = ''
        mR.uid = rows_suche[i].UID     
        mR.art = rows_suche[i].ART

        switch (rows_suche[i].ART)
        {

          case 1: mR.art = '<div class="artIconProjekt" title="Projekt" data-suche-art="1" data-suche-uid="' + rows_suche[i].UID + '" data-suche-bez="' + rows_suche[i].BEZEICHNUNG + '"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-wrench-adjustable" viewBox="0 0 16 16"><path d="M16 4.5a4.492 4.492 0 0 1-1.703 3.526L13 5l2.959-1.11c.027.2.041.403.041.61Z"></path><path d="M11.5 9c.653 0 1.273-.139 1.833-.39L12 5.5 11 3l3.826-1.53A4.5 4.5 0 0 0 7.29 6.092l-6.116 5.096a2.583 2.583 0 1 0 3.638 3.638L9.908 8.71A4.49 4.49 0 0 0 11.5 9Zm-1.292-4.361-.596.893.809-.27a.25.25 0 0 1 .287.377l-.596.893.809-.27.158.475-1.5.5a.25.25 0 0 1-.287-.376l.596-.893-.809.27a.25.25 0 0 1-.287-.377l.596-.893-.809.27-.158-.475 1.5-.5a.25.25 0 0 1 .287.376ZM3 14a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"></path></svg></div>'
            break

          case 2: mR.art = '<div class="artIconKontakt" title="Kontakt" data-suche-art="2" data-suche-uid="' + rows_suche[i].UID + '" data-suche-bez="' + rows_suche[i].BEZEICHNUNG + '"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-people-fill" viewBox="0 0 16 16"><path fill-rule="evenodd" d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1H7zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-5.784 6A2.238 2.238 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.325 6.325 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1h4.216zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"></path></svg></div>'
            break

          case 3: mR.art = '<div class="artIconOffert" title="Offert" data-suche-art="3" data-suche-uid="' + rows_suche[i].UID + '" data-suche-bez="' + rows_suche[i].BEZEICHNUNG + '"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-hammer" viewBox="0 0 16 16"><path d="M9.972 2.508a.5.5 0 0 0-.16-.556l-.178-.129a5.009 5.009 0 0 0-2.076-.783C6.215.862 4.504 1.229 2.84 3.133H1.786a.5.5 0 0 0-.354.147L.146 4.567a.5.5 0 0 0 0 .706l2.571 2.579a.5.5 0 0 0 .708 0l1.286-1.29a.5.5 0 0 0 .146-.353V5.57l8.387 8.873A.5.5 0 0 0 14 14.5l1.5-1.5a.5.5 0 0 0 .017-.689l-9.129-8.63c.747-.456 1.772-.839 3.112-.839a.5.5 0 0 0 .472-.334z"></path></svg></div>'
            break
        }

        mR.bezeichnung = rows_suche[i].BEZEICHNUNG        
        mR.schluesselwort = rows_suche[i].SCHLUESSELWORT

        data_mR.push(mR)
      }

      sqliteSYNC.close()
      resolve(data_mR)

  })
}

//function getAllTermine(filterMainuserArtUID=0, filterMainuserUID=0, filterBeziehungArtUID=0, filterBeziehungUID=0, filterLogicalOperator=0, filterDatumAb='', filterDatumBis='', filterArchiv=0, filterTerminProtokoll=0)
function getAllTermine(filterMainuserArtUID=0, filterMainuserUID=0, filterDatumAb='', filterDatumBis='', filterArchiv=0, filterTerminProtokoll=0, filterTerminhauptart='', filterTerminPrio='', filterTerminArt='', filterTerminArt2='')
{
  return new Promise(function(resolve, reject)
  {
    var mR = {};    
    var data_mR = [];    
  
    let sql = ''
    let whereSql = ''
    let subSql = ''

    console.log('filterMainuserArtUID: ' + filterMainuserArtUID)
    console.log('filterMainuserUID: ' + filterMainuserUID)
    console.log('filterTerminhauptart: ' + filterTerminhauptart)

    if (parseInt(filterMainuserUID) == -1)
      filterMainuserUID = 0

    // console.log('filterBeziehungArtUID: ' + filterBeziehungArtUID)
    // console.log('filterBeziehungUID: ' + filterBeziehungUID)

    console.log('filterDatumAb: ' + filterDatumAb) 
    console.log('filterDatumBis: ' + filterDatumBis)


    //0 v_termine - nur Termine
    //1 v_protokolle - nur Protokolle
    //2 v_termine_protokolle - beides
    switch (filterTerminProtokoll)
    {
      case 0: viewName = 'mv_termine'
              orderSql = "  ORDER BY VON IS NULL OR VON = '', VON ASC, BIS ASC" 
        break;
      case 1: viewName = 'mv_protokolle'
              orderSql = "  ORDER BY VON IS NULL OR VON = '', VON ASC, BIS ASC" 
        break; 
      case 2: viewName = 'mv_termine_protokolle_aktiv'
              orderSql = "  ORDER BY VON IS NULL OR VON = '', VON ASC, BIS ASC" 
        break;               
    }

    if (filterTerminProtokoll == 0)
    {
      if (filterArchiv == 0)
        {
          viewName = 'mv_termine '
        }
        else
        {
          viewName = 'mv_termine_archiv '
        }      
    }


    mainSql = "SELECT * FROM " + viewName

    // Beide Beziehungsarten gleich behandeln: Mainuser ODER Zusatzbeziehung.
    // Die Klammerung ist wichtig, damit Zeitraum/Prioritaet/Art auf beide
    // Alternativen wirken (kein ungekoppeltes SQL-OR).
    const firstClass = Number(filterMainuserArtUID) || 0;
    const firstUid = Number(filterMainuserUID) || 0;
    const relationColumns = {
      1: 'FK_PROJEKT_UID', 2: 'FK_KONTAKT_UID', 3: 'FK_OFFERT_UID',
      4: 'FK_AQUISE_UID', 5: 'FK_DIVKUNDEN_UID'
    };
    noFilterSet = 1;
    if (firstClass >= 1 && firstClass <= 5) {
      const firstCol = relationColumns[firstClass];
      const uidPart = firstUid > 0 ? ' AND ' + firstCol + ' = ' + firstUid : '';
      const mainMatch = '(FK_TERMINBEZIEHUNGART_UID = ' + firstClass + uidPart + ')';
      const extraMatch = 'UID IN (SELECT FK_TERMIN_UID FROM termin_beziehung ' +
        'WHERE FK_TERMINBEZIEHUNG_ART_UID = ' + firstClass + uidPart + ')';
      mainSql += ' WHERE (' + mainMatch + ' OR ' + extraMatch + ')';
      noFilterSet = 0;
    }
    if (filterTerminhauptart != '')
    {       
       if (noFilterSet == 0)
       {
          mainSql += " AND " + filterTerminhauptart
       }
       else
       {
          mainSql += " WHERE " + filterTerminhauptart
       }
       noFilterSet = 0
    }

    if (filterTerminArt2 != '')
    {       
       if (noFilterSet == 0)
       {
          mainSql += " AND " + filterTerminArt2
       }
       else
       {
          mainSql += " WHERE " + filterTerminArt2
       }
       noFilterSet = 0
    }

    if (filterTerminPrio != '')
    {
      if (noFilterSet == 0)
      {
        mainSql += " AND " + filterTerminPrio
      }
      else
      {
        mainSql += " WHERE " + filterTerminPrio
      }
      noFilterSet = 0
    }

    if (filterTerminArt != '')
    {
      if (noFilterSet == 0)
      {
        mainSql += " AND " + filterTerminArt
      }
      else
      {
        mainSql += " WHERE " + filterTerminArt
      }
      noFilterSet = 0
    }

    // Erster Filterblock Art + Beziehung

    console.log('mainSql: ' + mainSql)

    // if (filterBeziehungArtUID != 0 || filterBeziehungUID != 0)
    // {
    //     if (filterMainuserArtUID == 0 && filterMainuserUID == 0)
    //     {
    //         mainSql += " WHERE"
    //     }
    //     else
    //     {
    //         if (filterLogicalOperator == 1)
    //         {
    //             mainSql += " AND"
    //         }
    //         else
    //         {
    //             mainSql += " OR"
    //         }
            
    //     }

    //     if (filterBeziehungUID != 0)
    //     {
    //         switch (parseInt(filterBeziehungArtUID))
    //         {
    //             case 2: subSqlWhere = ' FK_KONTAKT_UID = ' + filterBeziehungUID
    //               break
          
    //             case 1: subSqlWhere = ' FK_PROJEKT_UID = ' + filterBeziehungUID
    //               break       
                  
    //             case 3: subSqlWhere = ' FK_OFFERT_UID = ' + filterBeziehungUID
    //               break      
                  
    //             case 4: subSqlWhere = ' FK_AQUISE_UID = ' + filterBeziehungUID
    //               break                    

    //             case 5: subSqlWhere = ' FK_DIVKUNDEN_UID = ' + filterBeziehungUID
    //               break                       
    //         }

    //         subSql = " UID IN (SELECT fk_termin_uid FROM termin_beziehung WHERE FK_TERMINBEZIEHUNG_ART_UID = " + filterBeziehungArtUID + " AND " + subSqlWhere + ")"
    //     }
    //     else
    //     {
    //         if (filterBeziehungArtUID != 0)
    //         {
    //             subSql = " UID IN (SELECT fk_termin_uid FROM termin_beziehung WHERE FK_TERMINBEZIEHUNG_ART_UID = " + filterBeziehungArtUID + ")"                           
    //         }

    //     }
    //     console.log('subSql: ' + subSql) 
    // }
    // else
    // {
    //     console.log('subSql: ' + subSql) 
    // }


    if (filterDatumAb != '')
    {
        if (noFilterSet)
          datumAbSql = " WHERE TERMIN_AB >= '" + filterDatumAb + "'"
        else
          datumAbSql = " AND TERMIN_AB >= '" + filterDatumAb + "'"
    }

    if (filterDatumBis != '')
    {
        if (noFilterSet && filterDatumAb == '')
          datumBisSql = " WHERE TERMIN_AB <= '" + filterDatumBis + "'"
        else
          datumBisSql = " AND TERMIN_AB <= '" + filterDatumBis + "'"
    }    

    sql = mainSql + subSql
    console.log('sql: ' + sql)

    if (filterDatumAb != '')
    {
        sql += datumAbSql 
    }

    if (filterDatumBis != '')
    {
        sql += datumBisSql 
    }    
    
    sql += orderSql
    console.log('sql (date):' + sql)

    sqliteSYNC.connect(dbPath)
    rows_termine = sqliteSYNC.run(sql)

    for (i = 0; i < rows_termine.length; ++i) 
    {
      //console.log('loop i:' + i)
      mR = {}

      terminbez_uid = 0
      switch (rows_termine[i].FK_TERMINBEZIEHUNGART_UID)
      {
        case 1: terminbez_uid = rows_termine[i].FK_PROJEKT_UID
          break

        case 2: terminbez_uid = rows_termine[i].FK_KONTAKT_UID
          break

        case 3: terminbez_uid = rows_termine[i].FK_OFFERT_UID
          break

        case 4: terminbez_uid = rows_termine[i].FK_AQUISE_UID
          break    
          
        case 5: terminbez_uid = rows_termine[i].FK_DIVKUNDEN_UID
          break
      }      

      if (rows_termine[i].IST_PROTOKOLL == 1)
      {
          mR._dynamicContent_ = '<div class="terminEntry protocol" id="' + rows_termine[i].UID + '" data-terminbezart-uid="' + rows_termine[i].FK_TERMINBEZIEHUNGART_UID  + '" data-terminbez-uid="' + terminbez_uid + '">' +                
                                  '<div class="historyIcon" title="Zeige Protokoll Historie" data-termin="0">' +
                                    '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-clock-history" viewBox="0 0 16 16">' +
                                        '<path d="M8.515 1.019A7 7 0 0 0 8 1V0a8 8 0 0 1 .589.022zm2.004.45a7 7 0 0 0-.985-.299l.219-.976q.576.129 1.126.342zm1.37.71a7 7 0 0 0-.439-.27l.493-.87a8 8 0 0 1 .979.654l-.615.789a7 7 0 0 0-.418-.302zm1.834 1.79a7 7 0 0 0-.653-.796l.724-.69q.406.429.747.91zm.744 1.352a7 7 0 0 0-.214-.468l.893-.45a8 8 0 0 1 .45 1.088l-.95.313a7 7 0 0 0-.179-.483m.53 2.507a7 7 0 0 0-.1-1.025l.985-.17q.1.58.116 1.17zm-.131 1.538q.05-.254.081-.51l.993.123a8 8 0 0 1-.23 1.155l-.964-.267q.069-.247.12-.501m-.952 2.379q.276-.436.486-.908l.914.405q-.24.54-.555 1.038zm-.964 1.205q.183-.183.35-.378l.758.653a8 8 0 0 1-.401.432z"/>' +
                                        '<path d="M8 1a7 7 0 1 0 4.95 11.95l.707.707A8.001 8.001 0 1 1 8 0z"/>' +
                                        '<path d="M7.5 3a.5.5 0 0 1 .5.5v5.21l3.248 1.856a.5.5 0 0 1-.496.868l-3.5-2A.5.5 0 0 1 7 9V3.5a.5.5 0 0 1 .5-.5"/>' +
                                    '</svg>' +
                                  '</div>' +                                                                       
                                  '<div class="copyIconP" title="Erstelle Kopie vom Protokoll">' +
                                    '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-copy" viewBox="0 0 16 16">' +
                                      '<path fill-rule="evenodd" d="M4 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1zM2 5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-1h1v1a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1v1z"/>' +
                                     '</svg>' +
                                  '</div>' +      
                                  '<div class="delIconP" title="Lösche Protokoll">' +
                                    '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-trash-fill" viewBox="0 0 16 16">' +
                                      '<path d="M2.5 1a1 1 0 0 0-1 1v1a1 1 0 0 0 1 1H3v9a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V4h.5a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1H10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1zm3 4a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 .5-.5M8 5a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-1 0v-7A.5.5 0 0 1 8 5m3 .5v7a.5.5 0 0 1-1 0v-7a.5.5 0 0 1 1 0"/>' +
                                    '</svg>' +
                                  '</div>' +                                                                  
                                '</div>'
      }
      else
      {
          mR._dynamicContent_ = '<div class="terminEntry" id="' + rows_termine[i].UID + '" data-terminbezart-uid="' + rows_termine[i].FK_TERMINBEZIEHUNGART_UID  + '" data-terminbez-uid="' + terminbez_uid + '">' +      
                                  '<div class="historyIcon" title="Zeige Termin Historie" data-termin="1">' +
                                    '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-clock-history" viewBox="0 0 16 16">' +
                                        '<path d="M8.515 1.019A7 7 0 0 0 8 1V0a8 8 0 0 1 .589.022zm2.004.45a7 7 0 0 0-.985-.299l.219-.976q.576.129 1.126.342zm1.37.71a7 7 0 0 0-.439-.27l.493-.87a8 8 0 0 1 .979.654l-.615.789a7 7 0 0 0-.418-.302zm1.834 1.79a7 7 0 0 0-.653-.796l.724-.69q.406.429.747.91zm.744 1.352a7 7 0 0 0-.214-.468l.893-.45a8 8 0 0 1 .45 1.088l-.95.313a7 7 0 0 0-.179-.483m.53 2.507a7 7 0 0 0-.1-1.025l.985-.17q.1.58.116 1.17zm-.131 1.538q.05-.254.081-.51l.993.123a8 8 0 0 1-.23 1.155l-.964-.267q.069-.247.12-.501m-.952 2.379q.276-.436.486-.908l.914.405q-.24.54-.555 1.038zm-.964 1.205q.183-.183.35-.378l.758.653a8 8 0 0 1-.401.432z"/>' +
                                        '<path d="M8 1a7 7 0 1 0 4.95 11.95l.707.707A8.001 8.001 0 1 1 8 0z"/>' +
                                        '<path d="M7.5 3a.5.5 0 0 1 .5.5v5.21l3.248 1.856a.5.5 0 0 1-.496.868l-3.5-2A.5.5 0 0 1 7 9V3.5a.5.5 0 0 1 .5-.5"/>' +
                                    '</svg>' +
                                  '</div>' +     
                                  '<div class="copyIconT" title="Erstelle Kopie vom Termin">' +
                                    '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-copy" viewBox="0 0 16 16">' +
                                      '<path fill-rule="evenodd" d="M4 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1zM2 5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-1h1v1a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1v1z"/>' +
                                     '</svg>' +
                                  '</div>'                                    
                                    // '<div class="archiveIcon">' +
                                    //   '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-archive-fill" viewBox="0 0 16 16">' +
                                    //     '<path d="M12.643 15C13.979 15 15 13.845 15 12.5V5H1v7.5C1 13.845 2.021 15 3.357 15zM5.5 7h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1 0-1M.8 1a.8.8 0 0 0-.8.8V3a.8.8 0 0 0 .8.8h14.4A.8.8 0 0 0 16 3V1.8a.8.8 0 0 0-.8-.8z"/>' +
                                    //   '</svg>' +
                                    // '</div>' +
                                    // '<div class="protocolIcon" title="Erstelle Protokoll wie Terminvorlage">' +
                                    //   '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-file-earmark-bar-graph-fill" viewBox="0 0 16 16">' +
                                    //     '<path d="M9.293 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.707A1 1 0 0 0 13.707 4L10 .293A1 1 0 0 0 9.293 0M9.5 3.5v-2l3 3h-2a1 1 0 0 1-1-1m.5 10v-6a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5m-2.5.5a.5.5 0 0 1-.5-.5v-4a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-.5.5zm-3 0a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5z"/>' +
                                    //   '</svg>' +
                                    // '</div>' //+                                
                                // '</div>'

          if (rows_termine[i].TERMIN_ABGESCHLOSSEN == 0)
          {
              mR._dynamicContent_ +=  '<div class="protocolIcon" title="Erstelle Protokoll wie Terminvorlage">' +
                                      '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-file-earmark-bar-graph-fill" viewBox="0 0 16 16">' +
                                        '<path d="M9.293 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.707A1 1 0 0 0 13.707 4L10 .293A1 1 0 0 0 9.293 0M9.5 3.5v-2l3 3h-2a1 1 0 0 1-1-1m.5 10v-6a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5m-2.5.5a.5.5 0 0 1-.5-.5v-4a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-.5.5zm-3 0a.5.5 0 0 1-.5-.5v-2a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-.5.5z"/>' +
                                      '</svg>' +
                                      '</div>' +
                                      '<div class="archiveIcon" title="Termin abschliessen / archivieren">' +
                                        '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-archive-fill" viewBox="0 0 16 16">' +
                                          '<path d="M12.643 15C13.979 15 15 13.845 15 12.5V5H1v7.5C1 13.845 2.021 15 3.357 15zM5.5 7h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1 0-1M.8 1a.8.8 0 0 0-.8.8V3a.8.8 0 0 0 .8.8h14.4A.8.8 0 0 0 16 3V1.8a.8.8 0 0 0-.8-.8z"/>' +
                                        '</svg>' +
                                      '</div>' 
            
          }
          else
          {
              mR._dynamicContent_ +=  '<div class="dearchiveIcon" title="Termin wieder aktivieren">' +
                                        '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-arrow-left-square" viewBox="0 0 16 16">' +
                                          '<path fill-rule="evenodd" d="M15 2a1 1 0 0 0-1-1H2a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1zM0 2a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm11.5 5.5a.5.5 0 0 1 0 1H5.707l2.147 2.146a.5.5 0 0 1-.708.708l-3-3a.5.5 0 0 1 0-.708l3-3a.5.5 0 1 1 .708.708L5.707 7.5z"/>' +
                                        '</svg>' +
                                      '</div>'             
          }

          mR._dynamicContent_ += '</div>'
      }



      mR.uid = rows_termine[i].UID   

      mR.fk_hauptterminart_uid = rows_termine[i].FK_TERMINHAUPTART_UID
      mR.terminhauptart_kuerzel = rows_termine[i].TERMINHAUPTART_KUERZEL
      mR.terminart2_kuerzel = rows_termine[i].TERMINART2_KUERZEL
      mR.eingabedatum = rows_termine[i].EINGABEDATUM
      mR.geaendert_am = rows_termine[i].GEAENDERT_AM

      switch (rows_termine[i].FK_TERMINBEZIEHUNGART_UID)
      {
        case 1: mR.fk_terminbeziehungart_uid = '<div class="artIconProjekt" title="Projekt"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-wrench-adjustable" viewBox="0 0 16 16"><path d="M16 4.5a4.492 4.492 0 0 1-1.703 3.526L13 5l2.959-1.11c.027.2.041.403.041.61Z"></path><path d="M11.5 9c.653 0 1.273-.139 1.833-.39L12 5.5 11 3l3.826-1.53A4.5 4.5 0 0 0 7.29 6.092l-6.116 5.096a2.583 2.583 0 1 0 3.638 3.638L9.908 8.71A4.49 4.49 0 0 0 11.5 9Zm-1.292-4.361-.596.893.809-.27a.25.25 0 0 1 .287.377l-.596.893.809-.27.158.475-1.5.5a.25.25 0 0 1-.287-.376l.596-.893-.809.27a.25.25 0 0 1-.287-.377l.596-.893-.809.27-.158-.475 1.5-.5a.25.25 0 0 1 .287.376ZM3 14a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"></path></svg></div>'
          break

        case 2: mR.fk_terminbeziehungart_uid = '<div class="artIconKontakt" title="Kontakt"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-people-fill" viewBox="0 0 16 16"><path fill-rule="evenodd" d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1H7zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-5.784 6A2.238 2.238 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.325 6.325 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1h4.216zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"></path></svg></div>'
          break

        case 3: mR.fk_terminbeziehungart_uid = '<div class="artIconOffert" title="Offert"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-hammer" viewBox="0 0 16 16"><path d="M9.972 2.508a.5.5 0 0 0-.16-.556l-.178-.129a5.009 5.009 0 0 0-2.076-.783C6.215.862 4.504 1.229 2.84 3.133H1.786a.5.5 0 0 0-.354.147L.146 4.567a.5.5 0 0 0 0 .706l2.571 2.579a.5.5 0 0 0 .708 0l1.286-1.29a.5.5 0 0 0 .146-.353V5.57l8.387 8.873A.5.5 0 0 0 14 14.5l1.5-1.5a.5.5 0 0 0 .017-.689l-9.129-8.63c.747-.456 1.772-.839 3.112-.839a.5.5 0 0 0 .472-.334z"></path></svg></div>'
          break

        case 4: mR.fk_terminbeziehungart_uid = '<div class="artIconAquise" title="Aquise"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-person-plus-fill" viewBox="0 0 16 16"><path d="M1 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6"></path><path fill-rule="evenodd" d="M13.5 5a.5.5 0 0 1 .5.5V7h1.5a.5.5 0 0 1 0 1H14v1.5a.5.5 0 0 1-1 0V8h-1.5a.5.5 0 0 1 0-1H13V5.5a.5.5 0 0 1 .5-.5"></path></svg></div>'
          break          

        case 5: mR.fk_terminbeziehungart_uid = '<div class="artIconDivKunden" title="diverse Kunden"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-person-lines-fill" viewBox="0 0 16 16"><path d="M6 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5 6s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1zM11 3.5a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 0 1h-4a.5.5 0 0 1-.5-.5m.5 2.5a.5.5 0 0 0 0 1h4a.5.5 0 0 0 0-1zm2 3a.5.5 0 0 0 0 1h2a.5.5 0 0 0 0-1zm0 3a.5.5 0 0 0 0 1h2a.5.5 0 0 0 0-1z"></path></svg></div>'
          break          
      }

      //const regex = /(^|[\s("'`])((?:(?:\.{1,2}\/)|(?:[\w.-]+\/)+)[\w.-]+(?:\?[^\s"'`<>()]+)?)/g;
      const regex = /\b[a-z]:\\[^\s<>"']+/gi;
      
      mR.beziehung_bezeichnung = rows_termine[i].BEZIEHUNG_BEZEICHNUNG     

      mR.freitext = rows_termine[i].FREITEXT

      mR.freitext = linkifyLocalWindowsPaths(linkifyUrls(mR.freitext));
      //mR.freitext = mR.freitext.replace(regex,'$1<a class="link" href="$2">$2</a>')

      mR.kw = rows_termine[i].KW
      mR.termin_ab = rows_termine[i].TERMIN_AB
      mR.von = rows_termine[i].VON
      mR.bis = rows_termine[i].BIS
      mR.termin_bis = rows_termine[i].TERMIN_BIS
      mR.prio1 = rows_termine[i].PRIO_1
      mR.prio2 = rows_termine[i].PRIO_2
      mR.prio3 = rows_termine[i].PRIO_3
      mR.prio_kommentar = rows_termine[i].PRIO_KOMMENTAR
      mR.terminart_1 = rows_termine[i].TERMINART_1
      mR.terminart_2 = rows_termine[i].TERMINART_2
      mR.terminart_3 = rows_termine[i].TERMINART_3
      mR.text_beziehungen = String(rows_termine[i].TEXT_BEZIEHUNGEN).replace(/\,/g,'<br/>').replace('null','<p class="info_KeineBeziehung">KEINE BEZIEHUNGEN</p>')
      mR.text_kalender = rows_termine[i].TEXT_KALENDER
      mR.saldo_heute = rows_termine[i].SALDO_HEUTE
      mR.termintext = rows_termine[i].TERMINTEXT
      if (mR.termintext == 'undefined')
      {
        mR.termintext = ''
      }
      // mR.termingrund = rows_termine[i].
      // mR.termnintext = rows_termine[i].

      data_mR.push(mR)      
    }

    sqliteSYNC.close()
    resolve(data_mR)
  })
}

function getAllTermineKassen(p_termin_uid)
{
  console.log('getAllTermineKassen')

  return new Promise(function(resolve, reject)
  {
    var mR = {};    
    var data_mR = [];    
  

    // Validate the appointment UID before executing SQL
    const terminUID = Number(p_termin_uid);

    if (!Number.isSafeInteger(terminUID) || terminUID <= 0) {
        console.warn(
            'getAllTermineKassen: Invalid TERMIN_UID:',
            p_termin_uid
        );

        resolve([]);
        return;
    }

    // Use a parameterized query for native SQLite
    const sql = "SELECT * FROM v_termine_kassen WHERE FK_TERMIN_UID = ?";

    sqliteSYNC.connect(dbPath);
    const rows_termine_kassen = sqliteSYNC.run(sql, [terminUID]);

    if (!Array.isArray(rows_termine_kassen)) {
        console.error(
            'getAllTermineKassen: SQLite query failed:',
            rows_termine_kassen
        );

        sqliteSYNC.close();
        reject(rows_termine_kassen?.error || new Error('SQLite query failed'));
        return;
    }    


    for (let i = 0; i < rows_termine_kassen.length; ++i) 
    {
      mR = {}

      mR._dynamicContent_ = '<div class="terminKassaEntry">' +    
                                '<div class="deleteKassaEntry" id="' + rows_termine_kassen[i].UID + '">' +
                                  '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-dash-circle-fill" viewBox="0 0 16 16"><path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM4.5 7.5a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1h-7z"></path></svg>' +
                                '</div>' +   
                                '<div class="editKassaEntry" id="' + rows_termine_kassen[i].UID + '">' +
                                  '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-pencil-square" viewBox="0 0 16 16">' +
                                    '<path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z"/>' +
                                    '<path fill-rule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z"/>' +
                                  '</svg>' +
                                '</div>' +     
                            '</div>'      

      mR.uid = rows_termine_kassen[i].UID         
      mR.fk_termin_uid = rows_termine_kassen[i].FK_TERMIN_UID
      mR.kassa_art = rows_termine_kassen[i].KASSA_ART
      mR.transaktionsdatum = rows_termine_kassen[i].VORRAUS_TRANSAKTIONSDATUM
      if (parseFloat(rows_termine_kassen[i].BETRAG) > 0)
        mR.betrag = '<span class="greenCurrency">' + parseFloat(rows_termine_kassen[i].BETRAG).toFixed(2).replace('.',',') + ' € </span>'
      else
        mR.betrag = '<span class="redCurrency">' + parseFloat(rows_termine_kassen[i].BETRAG).toFixed(2).replace('.',',') + ' € </span>'

      mR.grund = rows_termine_kassen[i].GRUND_TRANSAKTION      

      data_mR.push(mR)
    }

    sqliteSYNC.close()
    console.log('getAllTermineKassen RESOLVE...')
    resolve(data_mR)
  })
}

function getAllTermineBeziehungen(p_termin_uid)
{
  return new Promise(function(resolve, reject)
  {
    var mR = {};    
    var data_mR = [];    
  


    // Validate the appointment UID
    const terminUID = Number(p_termin_uid);

    if (!Number.isSafeInteger(terminUID) || terminUID <= 0) {
        console.warn(
            'getAllTermineBeziehungen: Invalid TERMIN_UID:',
            p_termin_uid
        );

        resolve([]);
        return;
    }

    // Use parameterized SQL
    const sql = "SELECT * FROM V_termine_beziehungen WHERE FK_TERMIN_UID = ? ORDER BY UID DESC";

    sqliteSYNC.connect(dbPath);

    const rows_termine_beziehungen = sqliteSYNC.run(sql, [terminUID]);

    // Check for SQLite errors
    if (!Array.isArray(rows_termine_beziehungen)) {
        console.error(
            'getAllTermineBeziehungen: SQLite query failed:',
            rows_termine_beziehungen
        );

        sqliteSYNC.close();

        reject(
            rows_termine_beziehungen?.error ||
            new Error('SQLite query failed')
        );
        return;
    }


    for (let i = 0; i < rows_termine_beziehungen.length; ++i) 
    {
      mR = {}

      terminBezUID = 0
      switch(rows_termine_beziehungen[i].FK_TERMINBEZIEHUNG_ART_UID)
      {
        case 1: terminBezUID = rows_termine_beziehungen[i].FK_PROJEKT_UID
          break

        case 2: terminBezUID = rows_termine_beziehungen[i].FK_KONTAKT_UID
          break

        case 3: terminBezUID = rows_termine_beziehungen[i].FK_OFFERT_UID
          break          
          
        case 4: terminBezUID = rows_termine_beziehungen[i].FK_AQUISE_UID
          break      
          
        case 5: terminBezUID = rows_termine_beziehungen[i].FK_DIVKUNDEN_UID
          break 
      }

      mR._dynamicContent_ = '<div class="terminBeziehungEntry" id="' + terminBezUID + '">' +
                                '<div class="deleteBeziehungEntry" id="' + rows_termine_beziehungen[i].UID + '">' +
                                  '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-dash-circle-fill" viewBox="0 0 16 16"><path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM4.5 7.5a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1h-7z"></path></svg>' +
                                '</div>' +                              
                            '</div>'

      mR.uid = rows_termine_beziehungen[i].UID         
      mR.fk_termin_uid = rows_termine_beziehungen[i].FK_TERMIN_UID
      //mR.beziehung_art = rows_termine_beziehungen[i].BEZIEHUNG_ART
      mR.beziehung_bezeichnung = rows_termine_beziehungen[i].BEZIEHUNG_BEZEICHNUNG 

      switch (rows_termine_beziehungen[i].FK_TERMINBEZIEHUNG_ART_UID)
      {
        case 1: mR.beziehung_art = '<div class="artIconProjekt" title="Projekt">' +
                                          '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-wrench-adjustable" viewBox="0 0 16 16">' +
                                                '<path d="M16 4.5a4.492 4.492 0 0 1-1.703 3.526L13 5l2.959-1.11c.027.2.041.403.041.61Z"></path>' +
                                                '<path d="M11.5 9c.653 0 1.273-.139 1.833-.39L12 5.5 11 3l3.826-1.53A4.5 4.5 0 0 0 7.29 6.092l-6.116 5.096a2.583 2.583 0 1 0 3.638 3.638L9.908 8.71A4.49 4.49 0 0 0 11.5 9Zm-1.292-4.361-.596.893.809-.27a.25.25 0 0 1 .287.377l-.596.893.809-.27.158.475-1.5.5a.25.25 0 0 1-.287-.376l.596-.893-.809.27a.25.25 0 0 1-.287-.377l.596-.893-.809.27-.158-.475 1.5-.5a.25.25 0 0 1 .287.376ZM3 14a1 1 0 1 1 0-2 1 1 0 0 1 0 2Z"></path>' +
                                              '</svg>' +
                                            '</div>'
          break

        case 2: mR.beziehung_art = '<div class="artIconKontakt" title="Kontakt">' +
                                    '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-people-fill" viewBox="0 0 16 16">' +
                                        '<path fill-rule="evenodd" d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1H7zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-5.784 6A2.238 2.238 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.325 6.325 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1h4.216zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"></path>' +
                                    '</svg>'+
                                  '</div>'
          break
            
        case 3: mR.beziehung_art = '<div class="artIconOffert" title="Offert">' +
                                    '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-hammer" viewBox="0 0 16 16">' +
                                      '<path d="M9.972 2.508a.5.5 0 0 0-.16-.556l-.178-.129a5.009 5.009 0 0 0-2.076-.783C6.215.862 4.504 1.229 2.84 3.133H1.786a.5.5 0 0 0-.354.147L.146 4.567a.5.5 0 0 0 0 .706l2.571 2.579a.5.5 0 0 0 .708 0l1.286-1.29a.5.5 0 0 0 .146-.353V5.57l8.387 8.873A.5.5 0 0 0 14 14.5l1.5-1.5a.5.5 0 0 0 .017-.689l-9.129-8.63c.747-.456 1.772-.839 3.112-.839a.5.5 0 0 0 .472-.334z"></path>' +
                                    '</svg>'+
                                    '</div>'
          break            

        case 4: mR.beziehung_art = '<div class="artIconAquise" title="Aquise">' +
                                    '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-people-fill" viewBox="0 0 16 16">' +
                                        '<path fill-rule="evenodd" d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1H7zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm-5.784 6A2.238 2.238 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.325 6.325 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1h4.216zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"></path>' +
                                    '</svg>'+
                                  '</div>'
          break         
          
        case 5: mR.beziehung_art = '<div class="artIconDivKunden" title="diverse Kunden">' +
                                    '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-person-lines-fill" viewBox="0 0 16 16">' + 
                                       '<path d="M6 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5 6s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1zM11 3.5a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 0 1h-4a.5.5 0 0 1-.5-.5m.5 2.5a.5.5 0 0 0 0 1h4a.5.5 0 0 0 0-1zm2 3a.5.5 0 0 0 0 1h2a.5.5 0 0 0 0-1zm0 3a.5.5 0 0 0 0 1h2a.5.5 0 0 0 0-1z"></path>' + 
                                     '</svg>' +
                                  '</div>'
          break              
      }      
      

      data_mR.push(mR)
    }

    sqliteSYNC.close()
    resolve(data_mR)
  })
}

function getMaxAquiseNummer()
{
    var rc   
    sqliteSYNC.connect(dbPath)
    rows_newKVNummer = sqliteSYNC.run('SELECT IFNULL(MAX(NUMMER),0)+1 AS NEW_KVNUMMER FROM aquise',[])
   
    if (rows_newKVNummer.length == 0)
    {
        rc = 0
    }
    else
    {
        rc = [rows_newKVNummer[0].NEW_KVNUMMER]
        console.log('RC: ' + rc)
    }

     sqliteSYNC.close()
     return rc
}

function getMaxDivKundenNummer()
{
    var rc   
    sqliteSYNC.connect(dbPath)
    rows_newKVNummer = sqliteSYNC.run('SELECT IFNULL(MAX(NUMMER),0)+1 AS NEW_KVNUMMER FROM diverseKunden',[])
   
    if (rows_newKVNummer.length == 0)
    {
        rc = 0
    }
    else
    {
        rc = [rows_newKVNummer[0].NEW_KVNUMMER]
        console.log('RC: ' + rc)
    }

     sqliteSYNC.close()
     return rc
}

function getAllAquise(p_kz_abgeschlossen)
{
  return new Promise(function(resolve, reject)
  {
    var mR = {};    
    var data_mR = [];    
  
    let sql 

    if (p_kz_abgeschlossen != 1)
    {
      sql = "SELECT * FROM v_aquisen ORDER BY ERSTELLT_AM ASC"
    }
    else
    {
      sql = "SELECT * FROM v_aquisen_abgeschlossen ORDER BY ABGESCHLOSSEN_AM DESC"
    }
    

    sqliteSYNC.connect(dbPath)
    rows_aquise = sqliteSYNC.run(sql)

    for (i = 0; i < rows_aquise.length; ++i) 
    {
      mR = {}

      mR.uid = rows_aquise[i].UID         

      tmp_KVNummer = rows_aquise[i].JAHR.toString().substr(2,4) + '9999_' + pad(rows_aquise[i].NUMMER.toString(),4)
      tmp_Filename = tmp_KVNummer + '_' + rows_aquise[i].K_NACHNAME + '.xlsx'

      mR._dynamicContent_ = '<div class="aquiseEntry" id="' + rows_aquise[i].UID + '" data-kontaktUID="' + rows_aquise[i].FK_KONTAKT_UID + '">' +    
                              '<div class="aquise_excelIcon" data-filename="' + tmp_Filename + '">' +
                                '<div class="aquise_excelIconText">A</div>' +
                                '<div class="aquise_excelIconImg"><img src="./src/images/excelIcon.png" title="' + tmp_Filename + ' öffnen" width="20px" height="18px"></div>' +    
                               '</div>' +       
                              '<div class="aquise_excelIconB" data-filename="' + tmp_Filename + '">' +
                                '<div class="aquise_excelIconText">B</div>' +
                                '<div class="aquise_excelIconImg"><img src="./src/images/excelIcon.png" title="' + tmp_Filename + ' öffnen" width="20px" height="18px"></div>' +    
                               '</div>' +
                               '<div class="folderIconAquise" id="'+ rows_aquise[i].UID +'" data-aquisebezeichnung="' + tmp_KVNummer + '">' +                       
                                   '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-folder2-open" viewBox="0 0 16 16">' +
                                        '<path d="M1 3.5A1.5 1.5 0 0 1 2.5 2h2.764c.958 0 1.76.56 2.311 1.184C7.985 3.648 8.48 4 9 4h4.5A1.5 1.5 0 0 1 15 5.5v.64c.57.265.94.876.856 1.546l-.64 5.124A2.5 2.5 0 0 1 12.733 15H3.266a2.5 2.5 0 0 1-2.481-2.19l-.64-5.124A1.5 1.5 0 0 1 1 6.14V3.5zM2 6h12v-.5a.5.5 0 0 0-.5-.5H9c-.964 0-1.71-.629-2.174-1.154C6.374 3.334 5.82 3 5.264 3H2.5a.5.5 0 0 0-.5.5V6zm-.367 1a.5.5 0 0 0-.496.562l.64 5.124A1.5 1.5 0 0 0 3.266 14h9.468a1.5 1.5 0 0 0 1.489-1.314l.64-5.124A.5.5 0 0 0 14.367 7H1.633z"></path>' +
                                   '</svg>' +                  
                               '</div>'                                
                               
      if (p_kz_abgeschlossen == 0)
      {
        mR._dynamicContent_ +=  '<div class="transferIcon">' +
                                '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-hammer" viewBox="0 0 16 16">' +
                                  '<path d="M9.972 2.508a.5.5 0 0 0-.16-.556l-.178-.129a5.009 5.009 0 0 0-2.076-.783C6.215.862 4.504 1.229 2.84 3.133H1.786a.5.5 0 0 0-.354.147L.146 4.567a.5.5 0 0 0 0 .706l2.571 2.579a.5.5 0 0 0 .708 0l1.286-1.29a.5.5 0 0 0 .146-.353V5.57l8.387 8.873A.5.5 0 0 0 14 14.5l1.5-1.5a.5.5 0 0 0 .017-.689l-9.129-8.63c.747-.456 1.772-.839 3.112-.839a.5.5 0 0 0 .472-.334z"></path>' +
                                '</svg>' +
                               '</div>' +                                                                                                                         
                            '<div class="archiveAquiseIcon" title="Aquise inaktiv setzen">' +
                              '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-archive-fill" viewBox="0 0 16 16">' +
                                '<path d="M12.643 15C13.979 15 15 13.845 15 12.5V5H1v7.5C1 13.845 2.021 15 3.357 15zM5.5 7h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1 0-1M.8 1a.8.8 0 0 0-.8.8V3a.8.8 0 0 0 .8.8h14.4A.8.8 0 0 0 16 3V1.8a.8.8 0 0 0-.8-.8z"/>' +
                              '</svg>' +
                            '</div>' + 
                            '</div>'
      }    
      else
      {
        mR._dynamicContent_ +=  '<div class="reactivateIconAquise" id="'+ rows_aquise[i].UID +'" data-aquisebezeichnung="' + tmp_KVNummer + '">' +                       
                                  '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-arrow-return-left" viewBox="0 0 16 16">' +
                                    '<path fill-rule="evenodd" d="M14.5 1.5a.5.5 0 0 1 .5.5v4.8a2.5 2.5 0 0 1-2.5 2.5H2.707l3.347 3.346a.5.5 0 0 1-.708.708l-4.2-4.2a.5.5 0 0 1 0-.708l4-4a.5.5 0 1 1 .708.708L2.707 8.3H12.5A1.5 1.5 0 0 0 14 6.8V2a.5.5 0 0 1 .5-.5"/>' +
                                  '</svg>' +                  
                               '</div>' 
                            '</div>'        
      }                           

       
      mR.jahr = rows_aquise[i].JAHR
      mR.nummer = rows_aquise[i].NUMMER
      mR.KVNummer = tmp_KVNummer
      mR.googleGuid = rows_aquise[i].K_GOOGLE_GUID
      mR.vorname = rows_aquise[i].K_VORNAME
      mR.nachname = rows_aquise[i].K_NACHNAME
      mR.email = rows_aquise[i].K_EMAIL
      mR.telefon = rows_aquise[i].K_TELEFON
      mR.adresse = rows_aquise[i].K_ADRESSE
      mR.ort = rows_aquise[i].K_ORT
      mR.status = rows_aquise[i].STATUS
      mR.notiz = rows_aquise[i].NOTIZ            
      mR.erstellt_am = rows_aquise[i].ERSTELLT_AM
      mR.abgeschlossen_am = rows_aquise[i].ABGESCHLOSSEN_AM
      mR.kvnummer = rows_aquise[i].KV_NUMMER

      data_mR.push(mR)
    }

    sqliteSYNC.close()
    resolve(data_mR)
  })
}

function getAllDivKunden(p_kz_abgeschlossen)
{
  return new Promise(function(resolve, reject)
  {
    var mR = {};    
    var data_mR = [];    
  
    let sql 

    if (p_kz_abgeschlossen != 1)
    {
      sql = "SELECT * FROM v_diverseKunden ORDER BY ERSTELLT_AM ASC"
    }
    else
    {
      sql = "SELECT * FROM v_diverseKunden_abgeschlossen ORDER BY ABGESCHLOSSEN_AM DESC"
    }
    

    sqliteSYNC.connect(dbPath)
    rows_divKunden = sqliteSYNC.run(sql)

    for (i = 0; i < rows_divKunden.length; ++i) 
    {
      mR = {}

      mR.uid = rows_divKunden[i].UID         

      tmp_KVNummer = rows_divKunden[i].JAHR.toString().substr(2,4) + '0001_' + pad(rows_divKunden[i].NUMMER.toString(),4)
      tmp_Filename = tmp_KVNummer + '_' + rows_divKunden[i].K_NACHNAME + '.xlsx'

      mR._dynamicContent_ = '<div class="divKundenEntry" id="' + rows_divKunden[i].UID + '" data-kontaktUID="' + rows_divKunden[i].FK_KONTAKT_UID + '">' +    
                              '<div class="divKunden_excelIcon" data-filename="' + tmp_Filename + '">' +
                                '<div class="divKunden_excelIconText">A</div>' +
                                '<div class="divKunden_excelIconImg"><img src="./src/images/excelIcon.png" title="' + tmp_Filename + ' öffnen" width="20px" height="18px"></div>' +    
                               '</div>' +       
                              '<div class="divKunden_excelIconB" data-filename="' + tmp_Filename + '">' +
                                '<div class="divKunden_excelIconText">B</div>' +
                                '<div class="divKunden_excelIconImg"><img src="./src/images/excelIcon.png" title="' + tmp_Filename + ' öffnen" width="20px" height="18px"></div>' +    
                               '</div>' +
                               '<div class="folderIconDivKunden" id="'+ rows_divKunden[i].UID +'" data-divKundenbezeichnung="' + tmp_KVNummer + '">' +                       
                                   '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-folder2-open" viewBox="0 0 16 16">' +
                                        '<path d="M1 3.5A1.5 1.5 0 0 1 2.5 2h2.764c.958 0 1.76.56 2.311 1.184C7.985 3.648 8.48 4 9 4h4.5A1.5 1.5 0 0 1 15 5.5v.64c.57.265.94.876.856 1.546l-.64 5.124A2.5 2.5 0 0 1 12.733 15H3.266a2.5 2.5 0 0 1-2.481-2.19l-.64-5.124A1.5 1.5 0 0 1 1 6.14V3.5zM2 6h12v-.5a.5.5 0 0 0-.5-.5H9c-.964 0-1.71-.629-2.174-1.154C6.374 3.334 5.82 3 5.264 3H2.5a.5.5 0 0 0-.5.5V6zm-.367 1a.5.5 0 0 0-.496.562l.64 5.124A1.5 1.5 0 0 0 3.266 14h9.468a1.5 1.5 0 0 0 1.489-1.314l.64-5.124A.5.5 0 0 0 14.367 7H1.633z"></path>' +
                                   '</svg>' +                  
                               '</div>'                                
                               
      if (p_kz_abgeschlossen == 0)
      {
        mR._dynamicContent_ +=  '<div class="transferIconDivKunden">' +
                                '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-hammer" viewBox="0 0 16 16">' +
                                  '<path d="M9.972 2.508a.5.5 0 0 0-.16-.556l-.178-.129a5.009 5.009 0 0 0-2.076-.783C6.215.862 4.504 1.229 2.84 3.133H1.786a.5.5 0 0 0-.354.147L.146 4.567a.5.5 0 0 0 0 .706l2.571 2.579a.5.5 0 0 0 .708 0l1.286-1.29a.5.5 0 0 0 .146-.353V5.57l8.387 8.873A.5.5 0 0 0 14 14.5l1.5-1.5a.5.5 0 0 0 .017-.689l-9.129-8.63c.747-.456 1.772-.839 3.112-.839a.5.5 0 0 0 .472-.334z"></path>' +
                                '</svg>' +
                               '</div>' +                                                                                                                         
                            '<div class="archiveDivKundenIcon" title="Diversen Kunden inaktiv setzen">' +
                              '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-archive-fill" viewBox="0 0 16 16">' +
                                '<path d="M12.643 15C13.979 15 15 13.845 15 12.5V5H1v7.5C1 13.845 2.021 15 3.357 15zM5.5 7h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1 0-1M.8 1a.8.8 0 0 0-.8.8V3a.8.8 0 0 0 .8.8h14.4A.8.8 0 0 0 16 3V1.8a.8.8 0 0 0-.8-.8z"/>' +
                              '</svg>' +
                            '</div>' + 
                            '</div>'
      }    
      else
      {
        mR._dynamicContent_ +=  '<div class="reactivateIconDivKunden" id="'+ rows_divKunden[i].UID +'" data-divKundenbezeichnung="' + tmp_KVNummer + '">' +                       
                                  '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-arrow-return-left" viewBox="0 0 16 16">' +
                                    '<path fill-rule="evenodd" d="M14.5 1.5a.5.5 0 0 1 .5.5v4.8a2.5 2.5 0 0 1-2.5 2.5H2.707l3.347 3.346a.5.5 0 0 1-.708.708l-4.2-4.2a.5.5 0 0 1 0-.708l4-4a.5.5 0 1 1 .708.708L2.707 8.3H12.5A1.5 1.5 0 0 0 14 6.8V2a.5.5 0 0 1 .5-.5"/>' +
                                  '</svg>' +                  
                               '</div>' 
                            '</div>'        
      }                           

       
      mR.jahr = rows_divKunden[i].JAHR
      mR.nummer = rows_divKunden[i].NUMMER
      mR.KVNummer = tmp_KVNummer
      mR.googleGuid = rows_divKunden[i].K_GOOGLE_GUID
      mR.vorname = rows_divKunden[i].K_VORNAME
      mR.nachname = rows_divKunden[i].K_NACHNAME
      mR.email = rows_divKunden[i].K_EMAIL
      mR.telefon = rows_divKunden[i].K_TELEFON
      mR.adresse = rows_divKunden[i].K_ADRESSE
      mR.ort = rows_divKunden[i].K_ORT
      mR.status = rows_divKunden[i].STATUS
      mR.notiz = rows_divKunden[i].NOTIZ            
      mR.erstellt_am = rows_divKunden[i].ERSTELLT_AM
      mR.abgeschlossen_am = rows_divKunden[i].ABGESCHLOSSEN_AM
      mR.kvnummer = rows_divKunden[i].KV_NUMMER

      data_mR.push(mR)
    }

    sqliteSYNC.close()
    resolve(data_mR)
  })
}

function getAllProtokolle()
{
  return new Promise(function(resolve, reject)
  {
    var mR = {};    
    var data_mR = [];    
  
    let sql 

    sql = "SELECT * FROM protokoll ORDER BY ERSTELLT_AM ASC"

    sqliteSYNC.connect(dbPath)
    rows_protkolle = sqliteSYNC.run(sql)

    for (i = 0; i < rows_protkolle.length; ++i) 
    {
      mR = {}

      // mR._dynamicContent_ = '<div class="terminKassaEntry">' +    
      //                           '<div class="deleteKassaEntry" id="' + rows_termine_kassen[i].UID + '">' +
      //                             '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-dash-circle-fill" viewBox="0 0 16 16"><path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM4.5 7.5a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1h-7z"></path></svg>' +
      //                           '</div>' +   
      //                           '<div class="editKassaEntry" id="' + rows_termine_kassen[i].UID + '">' +
      //                             '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-pencil-square" viewBox="0 0 16 16">' +
      //                               '<path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z"/>' +
      //                               '<path fill-rule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z"/>' +
      //                             '</svg>' +
      //                           '</div>' +     
      //                       '</div>'      

      mR.uid = rows_protkolle[i].UID         
      mR.datum = rows_protkolle[i].DATUM
      mR.erstellt_am = rows_protkolle[i].ERSTELLT_AM
      mR.text = rows_protkolle[i].TEXT

      data_mR.push(mR)
    }

    sqliteSYNC.close()
    resolve(data_mR)
  })
}

function getAllKontakte(p_kontakt_art, callback)
{
  return new Promise(function(resolve, reject)
  {
    var mR = {};    
    var data_mR = [];    
  
    let sql 

    switch (p_kontakt_art)
    {
      case 0: sql = 'SELECT * FROM v_kontakte_dt ORDER BY GOOGLE_GUID DESC'; break;
      case 6: sql = 'SELECT * FROM v_sub_lieferanten_dt ORDER BY GOOGLE_GUID DESC'; break;
      case 7: sql = 'SELECT * FROM v_sub_kunden_dt ORDER BY GOOGLE_GUID DESC'; break;
      case 8: sql = 'SELECT * FROM v_sub_sonstige_dt ORDER BY GOOGLE_GUID DESC'; break;
      case 9: sql = 'SELECT * FROM v_sub_private_dt ORDER BY GOOGLE_GUID DESC'; break;
      case 10: sql = 'SELECT * FROM v_sub_kollegen_dt ORDER BY GOOGLE_GUID DESC'; break;
      case 11: sql = 'SELECT * FROM v_sub_shows4kids_dt ORDER BY GOOGLE_GUID DESC'; break;
      case 12: sql = 'SELECT * FROM v_sub_familie_dt ORDER BY GOOGLE_GUID DESC'; break;
      case 13: sql = 'SELECT * FROM v_sub_aerzte_dt ORDER BY GOOGLE_GUID DESC'; break;
      case 14: sql = 'SELECT * FROM v_sub_restaurants_dt ORDER BY GOOGLE_GUID DESC'; break;
      case 15: sql = 'SELECT * FROM v_sub_behoerden_dt ORDER BY GOOGLE_GUID DESC'; break;
      default: sql = 'SELECT * FROM v_kontakte_dt ORDER BY GOOGLE_GUID DESC'; break;
    }
  
    console.log('vor db.all');

    var tmp

    sqliteSYNC.connect(dbPath)
    rows_kontakte = sqliteSYNC.run(sql)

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

    sqliteSYNC.close()
    resolve(data_mR)

    // console.log('vor sqliteSYNC.runAsync')
    // sqliteSYNC.runAsync(sql,[],function()
    // {

    // })
    // console.log('nach sqliteSYNC.runAsync')

    // sqliteSYNC.runAsync(sql,[],function()
    // {
    //   if (rows_kontakte.length == 0)
    //   {
    //       console.log('Keine Schlüsselwörter vorhanden')
    //   }
    //   else
    //   {       
    //     for (i = 0; i < rows_kontakte.length; ++i) 
    //     {
    //       //console.log(rows_kontakte[i].UID)
  
    //       mR = {};
            
    //       mR._actions_ = '<a id="a_action_icon_edit" class="open_kontakt" data-uid="' + rows_kontakte[i].UID + '" id="open-kundenWindow-button" href="#">' +
    //                     '<div class="action_icon_edit">' +
    //                        '<svg width="0.7em" height="0.7em" viewBox="0 0 16 16" class="bi bi-search" fill="currentColor" xmlns="http://www.w3.org/2000/svg">' +
    //                           '<path fill-rule="evenodd" d="M10.442 10.442a1 1 0 0 1 1.415 0l3.85 3.85a1 1 0 0 1-1.414 1.415l-3.85-3.85a1 1 0 0 1 0-1.415z"/>' +
    //                           '<path fill-rule="evenodd" d="M6.5 12a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM13 6.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0z"/>' +
    //                        '</svg>' +
    //                      '</div>' +
    //                      '</a>' +
    //                      '<div class="folderIconContact" id="'+ String(rows_kontakte[i].GOOGLE_GUID) +'" data-name="' + rows_kontakte[i].NAME + '">' +                       
    //                      '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-folder2-open" viewBox="0 0 16 16">' +
    //                        '<path d="M1 3.5A1.5 1.5 0 0 1 2.5 2h2.764c.958 0 1.76.56 2.311 1.184C7.985 3.648 8.48 4 9 4h4.5A1.5 1.5 0 0 1 15 5.5v.64c.57.265.94.876.856 1.546l-.64 5.124A2.5 2.5 0 0 1 12.733 15H3.266a2.5 2.5 0 0 1-2.481-2.19l-.64-5.124A1.5 1.5 0 0 1 1 6.14V3.5zM2 6h12v-.5a.5.5 0 0 0-.5-.5H9c-.964 0-1.71-.629-2.174-1.154C6.374 3.334 5.82 3 5.264 3H2.5a.5.5 0 0 0-.5.5V6zm-.367 1a.5.5 0 0 0-.496.562l.64 5.124A1.5 1.5 0 0 0 3.266 14h9.468a1.5 1.5 0 0 0 1.489-1.314l.64-5.124A.5.5 0 0 0 14.367 7H1.633z"></path>' +
    //                      '</svg>' +                  
    //                    '</div>'                               
                
    //       mR.uid = rows_kontakte[i].UID;                         
    //       mR.googleGuid = rows_kontakte[i].GOOGLE_GUID;
    //       mR.kundennummer = rows_kontakte[i].KUNDENNUMMER;
    //       mR.organisation = rows_kontakte[i].ORGANISATION;
    //       mR.name = rows_kontakte[i].NAME;
    //       mR.namePrefix = rows_kontakte[i].NAME_PREFIX;
    //       mR.vorname = rows_kontakte[i].VORNAME;
    //       mR.nachname = rows_kontakte[i].NACHNAME;
    //       mR.nameSuffix = rows_kontakte[i].NAME_SUFFIX;
    //       mR.notizen = rows_kontakte[i].NOTIZEN;
    //       mR.sucheSchluesselwort = '<div class="kTableHeader_Schluesselwoerter">' + rows_kontakte[i].SUCHE_SCHLUESSELWORT + '</div'
  
    //       tmp = rows_kontakte[i].GROUP_MEMBERSHIP;
  
    //       mR.groupMembership = ""

    //       if (tmp.indexOf('Lieferanten') > -1) 
    //       {
    //         mR.groupMembership += "<span class='label label-primary kontaktartLabel'>Lieferant</span>"
    //       }
  
    //       if (tmp.indexOf('Kunden') > -1) 
    //       {
    //         mR.groupMembership += "<span class='label label-success kontaktartLabel'>Kunde</span>"
    //       }
  
    //       if (tmp.indexOf('Sonstiges') > -1) 
    //       {
    //         mR.groupMembership += "<span class='label label-default kontaktartLabel'>Sonstiges</span>"
    //       }     
          
    //       if (tmp.indexOf('Privat') > -1) 
    //       {
    //         mR.groupMembership += "<span class='label label-info kontaktartLabel'>Privat</span>"
    //       }          
          
    //       if (tmp.indexOf('Kollegen') > -1) 
    //       {
    //         mR.groupMembership += "<span class='label label-warning kontaktartLabel'>Kollegen</span>"
    //       }        
          
    //       if (tmp.indexOf('Shows4Kids') > -1) 
    //       {
    //         mR.groupMembership += "<span class='label label-danger kontaktartLabel'>Shows4Kids</span>"
    //       }           
          
    //       if (tmp.indexOf('Ärzte') > -1) 
    //       {
    //         mR.groupMembership += "<span class='label label-danger kontaktartLabel'>Ärzte</span>"
    //       }  
          
    //       if (tmp.indexOf('Behörden') > -1) 
    //       {
    //         mR.groupMembership += "<span class='label label-danger kontaktartLabel'>Behörden</span>"
    //       }            
  
    //       if (tmp.indexOf('Restaurants') > -1) 
    //       {
    //         mR.groupMembership += "<span class='label label-danger kontaktartLabel'>Restaurants</span>"
    //       }            
                    
    //       if (mR.groupMembership == "")
    //       {
    //         mR.groupMembership = rows_kontakte[i].GROUP_MEMBERSHIP;
    //       }
                    
    //       data_mR.push(mR);
  
    //       // $(document).on("click",'.open_kontakt_' + rows_kontakte[i].UID, function() {
    //       //   console.log('click open kontakt window');
    //       //   ipcRenderer.send('open-contact-window','');                 
    //       //   ipcRenderer.send('send-data-to-kunde-window', [rows_kontakte[i]]);
    //       // });
        
      
    //       //console.log('anzahl: ' + data_mR.length)
      
      
    //     }
  
  
    //     resolve(data_mR)
  
    //   }


    // })



    // sqliteSYNC.close()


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

function getOffertSchluesselwoerter(offert_uid, kv_bez)
{
  console.log('inside getOffertSchluesselwoerter: ' + offert_uid)

  $('.offertetableContainerHeader')[0].innerText = kv_bez

  stdHeight = 200
  stdMargin = 220

  sqliteSYNC.connect(dbPath)
        
  $('.offertAktivitaetenRow').remove()

  conAktivitaet = $('.offertAktivitaetenContainer')
  editIcon = '<svg class="bi bi-pencil" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"></path><path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"></path></svg>'
  deleteIcon = '<svg class="bi bi-trash" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"></path><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"></path></svg>'

  rows_schluesselwort = sqliteSYNC.run("SELECT * FROM v_offert_schluesselwoerter WHERE FK_OFFERT_UID = " + offert_uid + " ORDER BY ERSTELLT_AM DESC") 
  rows_protokolle = sqliteSYNC.run("SELECT * FROM v_protokolle_module WHERE FK_OFFERT_UID = " + offert_uid + " OR MAIN_FK_OFFERT_UID = " + offert_uid) 

  if (rows_schluesselwort.length == 0)
  {
      console.log('Keine Schlüsselwörter vorhanden')

      $('.offerteSchluesselwortBox').css('height','200px')

      $('.offertetableContainer .containerMiddle').css('margin-top','650px')
      $('.offertetableContainer .containerRight').css('margin-top','650px')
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
        htmlBlockBegin = '<div class="offertAktivitaetenRow offertAktivitaetenRowHaupt" id="' + rows_schluesselwort[i].UID + '">'
      }
      else
      {
        cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt" disabled/>'
        htmlBlockBegin = '<div class="offertAktivitaetenRow" id="' + rows_schluesselwort[i].UID + '">'
      }

      htmlBlock = htmlBlockBegin +
                      '<div class="offertAktivitaetenControlsEdit">' +
                          editIcon +
                      '</div>' +
                      '<div class="offertAktivitaetenControlsDel">' +
                          deleteIcon +
                      '</div>' +                            
                      '<div class="offertAktivitaetenDatum">' +
                          rows_schluesselwort[i].DATUM +
                      '</div>' +
                      '<div class="offertAktivitaetenTitle">' +
                          rows_schluesselwort[i].SCHLUESSELWORT +
                      '</div>' +
                      '<div class="offertAktivitaetenKZHaupt">' +
                          cbHaupt +
                      '</div>' +      
                    '</div>'

      conAktivitaet.append(htmlBlock)

      if (i <= 4)
      {
        stdHeight += 33 
        stdMargin += 33   
      }
    }

    for (i = 0; i < rows_protokolle.length; ++i) 
    {
        if (i <= 5)
        {
          stdHeight += 25 
          stdMargin += 25 
        }        
    }

    //if (stdMargin > 400) stdMargin = 400    

    setTimeout(function () 
    {
      protHeight = parseInt($('.offertProtocols').css('height')) 
      console.log('protHeight: ' + protHeight)
      stdMargin += protHeight

      stdMargin -= 90
      console.log('stdHeight: ' + stdHeight)
      console.log('stdMargin: ' + stdMargin)    

      //DEV
      stdMargin = 650
      $('.offerteSchluesselwortBox').css('height',stdHeight+'px')
      $('.offertetableContainer .containerMiddle').css('margin-top',stdMargin+'px')
      $('.offertetableContainer .containerRight').css('margin-top',stdMargin+'px')
    }, 500)
  
    // protHeight = parseInt($('.offertProtocols').css('height')) 
    // console.log('protHeight: ' + protHeight)
    // stdMargin += protHeight

    // console.log('stdHeight: ' + stdHeight)
    // console.log('stdMargin: ' + stdMargin)    

    // $('.offerteSchluesselwortBox').css('height',stdHeight+'px')
    // $('.offertetableContainer .containerMiddle').css('margin-top',stdMargin+'px')
    // $('.offertetableContainer .containerRight').css('margin-top',stdMargin+'px')
  }

  $('.offerteSchluesselwortBox').show()
  

  sqliteSYNC.close()

}

function getOffertProtokolle(offert_uid)
{
    console.log('inside getOffertProtokolle')
    protokollContainer = $('.protokollContainer')
    protokollContainer.empty()

    sqliteSYNC.connect(dbPath)    
    protokollSql = "SELECT * FROM v_protokolle_module_grouped WHERE FK_OFFERT_UID = " + offert_uid + " OR MAIN_FK_OFFERT_UID = " + offert_uid + " OR OFFERT_UIDS LIKE '%" + offert_uid + "%' ORDER BY TERMIN_AB DESC, VON ASC LIMIT 100"  
    
    console.log('protokollSql: ' + protokollSql)
    var rows_protokolle = sqliteSYNC.run(protokollSql,[])

    for (i = 0; i < rows_protokolle.length; ++i) 
    {
        console.log('UID Protokoll: ' + rows_protokolle[i].UID)

        htmlBlockBegin = '<div class="protocolRow" id="' + rows_protokolle[i].UID + '" data-termin-uid="' + rows_protokolle[i].FK_TERMIN_UID + '">' 

        actDate = new Date(rows_protokolle[i].TERMIN_AB)
        var day = actDate.getDate()
        var month = actDate.getMonth()+1        
        dateWeekday = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + actDate.getFullYear() 
        weekday = getWeekday(dateWeekday)   
        //var actualTime = pad(actDate.getHours(),2) + ':' + pad(actDate.getMinutes(),2)    
        //forDate = String(actDate.getFullYear()).substring(2,4) + ((''+month).length<2 ? '0' : '') + month + ((''+day).length<2 ? '0' : '') + day + ',' + weekday + '. ' + actualTime    
        forDate = String(actDate.getFullYear()).substring(2,4) + ((''+month).length<2 ? '0' : '') + month + ((''+day).length<2 ? '0' : '') + day + ', ' + rows_protokolle[i].VON

        htmlBlockBegin +=   '<div class="protocolRowDatum">' +
                                forDate + 
                            '</div>' +
                            '<div class="protocolRowKTerminBezeichnung">' +
                                rows_protokolle[i].termin_bezeichnung +
                            '</div>' +      
                            '<div class="protocolRowKTerminBeziehungen">' +
                                String(rows_protokolle[i].BEZIEHUNGEN).replace(/\,/g,'<br>') +
                            '</div>' +                                                                 
                            '<div class="protocolRowFreitext">' +
                                rows_protokolle[i].freitext  + 
                            '</div>' 

        htmlBlockBegin += '</div>'

        protokollContainer.append(htmlBlockBegin)
    }    

    sqliteSYNC.close()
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
            //console.log(rows_projekte[i].UID)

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
                            
              //console.log(mR)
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
            mR.Aquisenummer = row.AQUISE_NUMMER
  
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

function findAquiseExcelByName(dir, name)
{
  return new Promise(function(resolve, reject)
  {
    fs.readdir(dir, { withFileTypes: true }, function(err, entries)
    {
      if (err) return reject(err);

      const matches = entries
        .filter(entry => entry.isFile()
          && entry.name.toLowerCase().endsWith('.xlsx')
          && !entry.name.startsWith('~$')
          && entry.name.toLowerCase().includes(String(name).toLowerCase()))
        .map(entry => entry.name);

      if (matches.length === 0) {
        return reject(new Error('Keine passende Excel-Datei in ' + dir +
          ' gefunden (Suchbegriff: ' + name + ')'));
      }
      if (matches.length > 1) {
        return reject(new Error('Mehrere passende Excel-Dateien in ' + dir +
          ': ' + matches.join(', ')));
      }
      resolve(matches[0]);
    });
  });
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

    protokollContainer = $('.protokollContainer')
    protokollContainer.empty()

    //protokollSql = "SELECT * FROM v_protokolle_module_grouped WHERE FK_PROJEKT_UID = " + projekt_uid + " OR MAIN_FK_PROJEKT_UID = " + projekt_uid + " OR PROJEKT_UIDS LIKE '%" + projekt_uid + ",%' OR PROJEKT_UIDS LIKE '%," + projekt_uid + "%'"
    protokollSql = "SELECT * FROM v_protokolle_module_grouped WHERE FK_PROJEKT_UID = " + projekt_uid + " OR MAIN_FK_PROJEKT_UID = " + projekt_uid + " OR PROJEKT_UIDS LIKE '%" + projekt_uid + "%' ORDER BY TERMIN_AB DESC, VON ASC"

    console.log('protokollSql: ' + protokollSql)
    var rows_protokolle = sqliteSYNC.run(protokollSql,[])

    for (i = 0; i < rows_protokolle.length; ++i) 
    {
        console.log('UID Protokoll: ' + rows_protokolle[i].UID)

        htmlBlockBegin = '<div class="protocolRow" id="' + rows_protokolle[i].UID + '" data-termin-uid="' + rows_protokolle[i].FK_TERMIN_UID + '">' 

        actDate = new Date(rows_protokolle[i].TERMIN_AB)
        var day = actDate.getDate()
        var month = actDate.getMonth()+1        
        dateWeekday = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + actDate.getFullYear() 
        weekday = getWeekday(dateWeekday)     
        //var actualTime = pad(actDate.getHours(),2) + ':' + pad(actDate.getMinutes(),2)  
        //forDate = String(actDate.getFullYear()).substring(2,4) + ((''+month).length<2 ? '0' : '') + month + ((''+day).length<2 ? '0' : '') + day + ',' + weekday + '. ' + actualTime
        forDate = String(actDate.getFullYear()).substring(2,4) + ((''+month).length<2 ? '0' : '') + month + ((''+day).length<2 ? '0' : '') + day + ', ' + rows_protokolle[i].VON

        htmlBlockBegin +=   '<div class="protocolRowDatum">' +
                                forDate  + 
                            '</div>' +
                            '<div class="protocolRowKTerminBezeichnung">' +
                                rows_protokolle[i].termin_bezeichnung +
                            '</div>' +         
                            '<div class="protocolRowKTerminBeziehungen">' +
                                String(rows_protokolle[i].BEZIEHUNGEN).replace(/\,/g,'<br>') +
                            '</div>' +                                                            
                            '<div class="protocolRowFreitext">' +
                                rows_protokolle[i].freitext  + 
                            '</div>' 


        htmlBlockBegin += '</div>'

        protokollContainer.append(htmlBlockBegin)
    }

  }   

  sqliteSYNC.close()
}

function getDivKundenProtocols(divKunden_uid)
{
    protokollContainer = $('.protokollContainer')
    protokollContainer.empty()

    sqliteSYNC.connect(dbPath)    
    protokollSql = "SELECT * FROM v_protokolle_module_grouped WHERE FK_DIVKUNDEN_UID = " + divKunden_uid + " OR MAIN_FK_DIVKUNDEN_UID = " + divKunden_uid + " OR DIVKUNDEN_UIDS LIKE '%" + divKunden_uid + "%' ORDER BY TERMIN_AB DESC, VON ASC"

    console.log('protokollSql: ' + protokollSql)
    var rows_protokolle = sqliteSYNC.run(protokollSql,[])

    for (i = 0; i < rows_protokolle.length; ++i) 
    {
        console.log('UID Protokoll: ' + rows_protokolle[i].UID)

        htmlBlockBegin = '<div class="protocolRow" id="' + rows_protokolle[i].UID + '" data-termin-uid="' + rows_protokolle[i].FK_TERMIN_UID + '">' 

        actDate = new Date(rows_protokolle[i].TERMIN_AB)
        var day = actDate.getDate()
        var month = actDate.getMonth()+1        
        dateWeekday = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + actDate.getFullYear() 
        weekday = getWeekday(dateWeekday)     
        //var actualTime = pad(actDate.getHours(),2) + ':' + pad(actDate.getMinutes(),2)  
        //forDate = String(actDate.getFullYear()).substring(2,4) + ((''+month).length<2 ? '0' : '') + month + ((''+day).length<2 ? '0' : '') + day + ',' + weekday + '. ' + actualTime
        forDate = String(actDate.getFullYear()).substring(2,4) + ((''+month).length<2 ? '0' : '') + month + ((''+day).length<2 ? '0' : '') + day + ', ' + rows_protokolle[i].VON

        htmlBlockBegin +=   '<div class="protocolRowDatum">' +
                                forDate  + 
                            '</div>' +
                            '<div class="protocolRowKTerminBezeichnung">' +
                                rows_protokolle[i].termin_bezeichnung +
                            '</div>' +         
                            '<div class="protocolRowKTerminBeziehungen">' +
                                String(rows_protokolle[i].BEZIEHUNGEN).replace(/\,/g,'<br>') +
                            '</div>' +                                                            
                            '<div class="protocolRowFreitext">' +
                                rows_protokolle[i].freitext  + 
                            '</div>' 

        htmlBlockBegin += '</div>'

        protokollContainer.append(htmlBlockBegin)
    }

    sqliteSYNC.close()
}

function getAquiseProtocols(aquise_uid)
{
    protokollContainer = $('.protokollContainer')
    protokollContainer.empty()

    sqliteSYNC.connect(dbPath)
    //protokollSql = "SELECT * FROM v_protokolle_module_grouped WHERE FK_PROJEKT_UID = " + projekt_uid + " OR MAIN_FK_PROJEKT_UID = " + projekt_uid + " OR PROJEKT_UIDS LIKE '%" + projekt_uid + ",%' OR PROJEKT_UIDS LIKE '%," + projekt_uid + "%'"
    protokollSql = "SELECT * FROM v_protokolle_module_grouped WHERE FK_AQUISE_UID = " + aquise_uid + " OR MAIN_FK_AQUISE_UID = " + aquise_uid + " OR AQUISE_UIDS LIKE '%" + aquise_uid + "%' ORDER BY TERMIN_AB DESC, VON ASC"

    console.log('protokollSql: ' + protokollSql)
    var rows_protokolle = sqliteSYNC.run(protokollSql,[])

    for (i = 0; i < rows_protokolle.length; ++i) 
    {
        console.log('UID Protokoll: ' + rows_protokolle[i].UID)

        htmlBlockBegin = '<div class="protocolRow" id="' + rows_protokolle[i].UID + '" data-termin-uid="' + rows_protokolle[i].FK_TERMIN_UID + '">' 

        actDate = new Date(rows_protokolle[i].TERMIN_AB)
        var day = actDate.getDate()
        var month = actDate.getMonth()+1        
        dateWeekday = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + actDate.getFullYear() 
        weekday = getWeekday(dateWeekday)     
        //var actualTime = pad(actDate.getHours(),2) + ':' + pad(actDate.getMinutes(),2)  
        //forDate = String(actDate.getFullYear()).substring(2,4) + ((''+month).length<2 ? '0' : '') + month + ((''+day).length<2 ? '0' : '') + day + ',' + weekday + '. ' + actualTime
        forDate = String(actDate.getFullYear()).substring(2,4) + ((''+month).length<2 ? '0' : '') + month + ((''+day).length<2 ? '0' : '') + day + ', ' + rows_protokolle[i].VON

        htmlBlockBegin +=   '<div class="protocolRowDatum">' +
                                forDate  + 
                            '</div>' +
                            '<div class="protocolRowKTerminBezeichnung">' +
                                rows_protokolle[i].termin_bezeichnung +
                            '</div>' +         
                            '<div class="protocolRowKTerminBeziehungen">' +
                                String(rows_protokolle[i].BEZIEHUNGEN).replace(/\,/g,'<br>') +
                            '</div>' +                                                            
                            '<div class="protocolRowFreitext">' +
                                rows_protokolle[i].freitext  + 
                            '</div>' 


        htmlBlockBegin += '</div>'

        protokollContainer.append(htmlBlockBegin)
    }

    sqliteSYNC.close()
}


  // $(document).on('click','#terminTable tbody tr', function (event) 
  // {    
  //   beziehung_uid = $(this).children().first().children().attr('id')
  //   console.log(beziehung_uid)

  //   $('#terminTable tr td').removeClass('terminEntrySelected')
  //   $(this).children().addClass('terminEntrySelected')
  //   $('#selectedTerminUID').val(beziehung_uid)
  //   $('.terminetableContainer .p_containerRight').css('display','flex')
  //   //$('.p_containerRight').show()
  //   // $('#add_terminbeziehung').prop('disabled',false)

  //   if ($(this).children().first().children().hasClass('protocol'))
  //   {
  //       $('.terminKassen').hide()
  //       $('.tDF_row.Mainuser').hide()
  //       $('.tDF_row.Kalenderwoche').hide()
  //       $('.tDF_row.DatumAb').hide()
  //       $('.tDF_row.ZeitVon').hide()
  //       $('.tDF_row.Prio1').hide()
  //       $('.tDF_row.PrioKommentar').hide()
  //       $('.tDF_row.Terminart1').hide()
  //       $('.tDF_row.Termintext').hide()

  //       $(".terminBeziehungenHeaderLabel")[0].innerText = 'Protokolldetails'
      
  //       refreshTermineBeziehungen("terminBeziehungenTable", beziehung_uid)
  //       refreshTerminDetails(beziehung_uid)      
  //   }
  //   else
  //   {
  //       $('.terminKassen').css('display','flex')
  //       $('.tDF_row.Mainuser').css('display','flex')
  //       $('.tDF_row.Kalenderwoche').css('display','flex')
  //       $('.tDF_row.DatumAb').css('display','flex')
  //       $('.tDF_row.ZeitVon').css('display','flex')
  //       $('.tDF_row.Prio1').css('display','flex')
  //       $('.tDF_row.PrioKommentar').css('display','flex')
  //       $('.tDF_row.Terminart1').css('display','flex')
  //       $('.tDF_row.Termintext').css('display','flex')

  //       $(".terminBeziehungenHeaderLabel")[0].innerText = 'Termindetails'

  //       refreshTermineKassen("terminKassenTable", beziehung_uid).then(function() {
  //         refreshTermineBeziehungen("terminBeziehungenTable", beziehung_uid)
  //         refreshTerminDetails(beziehung_uid)
  //       })
  //   }
  // })

$(document).on('click','.redCurrency, .greenCurrency, .redBackground, .greenBackground, .budget_grund, .budgetTable_grund', function (event) 
{
  budget_id = $(this).attr('id')
  //console.log('change budget: ' + budget_id)

  termin_datum = $(this).parent().parent().find('.budgetTable_Date')[0].innerText
  termin_bezeichnung = $(this).parent().parent().find('.budgetTable_TerminBez')[0].innerText
  termin_bezeichnung = termin_bezeichnung.split(/\r?\n/)

  $('.changeBudgetForm_terminDatum')[0].innerText = termin_datum
  $('.changeBudgetForm_terminBezeichnung')[0].innerText = termin_bezeichnung[0]
  
  $('.sideBar_changeBudget').css('display','flex')

  changeBudget(budget_id)

  event.stopPropagation()
})

function changeBudget(p_budget_id)
{
  console.log('change budget: ' + p_budget_id)

  $('#hiddenVal_changeBudget_UID').val(p_budget_id)

  sql = "SELECT vb.BEZEICHNUNG as BEZEICHNUNG, tk.VORRAUS_TRANSAKTIONSDATUM as VORRAUS_TRANSAKTIONSDATUM, tk.BETRAG as BETRAG, tk.GRUND_TRANSAKTION as GRUND_TRANSAKTION FROM termin_kassa tk, v_ddl_termin_belegkreise vb WHERE tk.KASSA_ART = vb.UID AND tk.UID = " + p_budget_id

  sqliteSYNC.connect(dbPath)
  rows_terminkassen = sqliteSYNC.run(sql)    

  for (i = 0; i < rows_terminkassen.length; ++i) 
  {
      terminBudget_KassaArt = rows_terminkassen[i].BEZEICHNUNG
      terminBudget_Datum = rows_terminkassen[i].VORRAUS_TRANSAKTIONSDATUM
      terminBudget_Betrag = rows_terminkassen[i].BETRAG
      terminBudget_Grund = rows_terminkassen[i].GRUND_TRANSAKTION
  }  

  sqliteSYNC.close()

  console.log('terminBudget_KassaArt: ' + terminBudget_KassaArt)
  console.log('terminBudget_Datum: ' + terminBudget_Datum)
  console.log('terminBudget_Betrag: ' + terminBudget_Betrag)
  console.log('terminBudget_Grund: ' + terminBudget_Grund)

  fillDDAddTerminKassaArtChangeBudget(terminBudget_KassaArt)
  fp_budget_rowbudgetDatum_val.setDate(terminBudget_Datum, true)

  actDate = new Date(terminBudget_Datum)
  var day = actDate.getDate()
  var month = actDate.getMonth()+1        
  dateWeekday = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + actDate.getFullYear() 
  weekday = getWeekday(dateWeekday)   
  $('#tF_rowbudgetDatum_day').val(weekday)    

  $('#cbF_betrag_val').val(terminBudget_Betrag)
  $('#cbF_grund_val').val(terminBudget_Grund)

}

function saveChangeBudget()
{
  u_budget_id = $('#hiddenVal_changeBudget_UID').val()
  console.log('saveChangeBudget: ' + u_budget_id)

  u_budgetArt = $('#add_selectBudgetArt').val()
  u_budgetDatum = $('#tF_rowbudgetDatum_val').val()
  u_budgetGrund = $('#cbF_grund_val').val()
  u_budgetBetrag = $('#cbF_betrag_val').val()

  console.log('u_budgetArt: ' + u_budgetArt)
  console.log('u_budgetDatum: ' + u_budgetDatum)
  console.log('u_budgetGrund: ' + u_budgetGrund)
  console.log('u_budgetBetrag: ' + u_budgetBetrag)

  updateSql = "UPDATE termin_kassa SET kassa_art = " + u_budgetArt + ", vorraus_transaktionsdatum = '" + u_budgetDatum + "', grund_transaktion = '" + u_budgetGrund + "', betrag = " + u_budgetBetrag + " WHERE UID = " + u_budget_id

  console.log('updateSql: ' + updateSql)
  sqliteSYNC.connect(dbPath)
  sqliteSYNC.run(updateSql)
  sqliteSYNC.close()

  $('.sideBar_changeBudget').hide()
  // When the monthly view is active, avoid rebuilding the expensive original
  // Budget DataTable. Notify the monthly view after the SQLite update completes.
  if ($('#budgetMonthlyView').is(':visible')) {
    $(document).trigger('budgetMonthlyBookingSaved')
  } else {
    $('#filter_budget').trigger('click')
  }

}


$(document).on('click','.changeBudget_closeBar_icon', function (event) 
{   
  $('.sideBar_changeBudget').css('display','none')

  return false
})

$(document).on('click','#close-me-button-changeBudget', function (event)     
{   
  $('.sideBar_changeBudget').hide()
})  

$(document).on('click','#save-action-changeBudget', function (event)     
{   
  console.log('save-action-changeBudget')

  saveChangeBudget()

})  
// $(document).on('click','.greenCurrency', function (event) 
// {
//   budget_id = $(this).attr('id')
//   console.log('change budget: ' + budget_id)
// })

// $(document).on('click','.redBackground', function (event) 
// {
//   budget_id = $(this).attr('id')
//   console.log('change budget: ' + budget_id)
// })

// $(document).on('click','.greenBackground', function (event) 
// {
//   budget_id = $(this).attr('id')
//   console.log('change budget: ' + budget_id)
// })

// $(document).on('click','.budget_grund', function (event) 
// {
//   budget_id = $(this).attr('id')
//   console.log('change budget: ' + budget_id)

//   event.stopPropagation()
// })

// $(document).on('click','.budgetTable_grund', function (event) 
// {
//   budget_id = $(this).attr('id')
//   console.log('change budget: ' + budget_id)  
// })

// $(document).on('click','.budget_saldo', function (event) 
// {
//   budget_id = $(this).attr('id')
//   console.log('change budget: ' + budget_id)
// })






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

    $('.projektetableContainer .p_containerRight').show()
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
  ipcRenderer.send('open-contact-window','')   
  kUID = $(this).attr('data-uid')
  //kTable = $('#kontaktTable').DataTable()

  console.log('click open kontakt window: ' + kUID)  

  sqliteSYNC.connect(dbPath)
  console.log('vor run sql')
  rows_kontakt = sqliteSYNC.run('SELECT * FROM v_kontakte_edit WHERE UID = ?',[kUID])
  console.log('nach run sql')

  if (rows_kontakt.length == 0)
  {
    console.log('Fehler Kein Kontakt gefunden')
  }
  else
  {
    console.log('ipcRenderer.send send-data-to-kunde-window')
    ipcRenderer.send('send-data-to-kunde-window', [rows_kontakt[0]])
  }

  sqliteSYNC.close()
})

$(document).on('click','.divKunden_excelIcon', function (event)     
{   
  filename = $(this).attr('data-filename')
  console.log('open: ' + filename)

  fName = 'KV' + filename.substring(0,11)
  fpath = _filepath + 'DivKunden\\'

  findByNameOpen(fpath, fName)
})

$(document).on('click','.divKunden_excelIconB', function (event)     
{   
  filename = $(this).attr('data-filename')
  console.log('openB: ' + filename)

  fName = filename.substring(0,11)
  fpath = _filepath + 'DivKunden\\B\\'

  findByNameOpen(fpath, fName)
})

$(document).on('click','.aquise_excelIcon', function (event)     
{   
  filename = $(this).attr('data-filename')
  console.log('open: ' + filename)

  fName = 'KV' + filename.substring(0,11)
  fpath = _filepath + 'KVAquise\\'

  findByNameOpen(fpath, fName)
})

$(document).on('click','.aquise_excelIconB', function (event)     
{   
  filename = $(this).attr('data-filename')
  console.log('openB: ' + filename)

  fName = filename.substring(0,11)
  fpath = _filepath + 'KVAquise\\B\\'

  findByNameOpen(fpath, fName)
})


function fillDD_TerminForm_AddProtokollArt(selectName)
{
  sql = "SELECT * FROM _stamm_protokollart"

  sqliteSYNC.connect(dbPath)
  rows_terminarten = sqliteSYNC.run(sql)  

  $('#' + selectName).empty()
  firstOption = new Option('-----',-1)
  $('#' + selectName).append(firstOption)

  for (i = 0; i < rows_terminarten.length; ++i) 
  {
      option_val = rows_terminarten[i].UID
      option = new Option(rows_terminarten[i].KUERZEL,option_val)                               
      $('#' + selectName).append(option)
  }
     
  $('#' + selectName).select2()  

  sqliteSYNC.close()
}

function fillDD_TerminForm_AddTerminHauptArt(selectName)
{
  sql = "SELECT * FROM _stamm_terminhauptart"

  sqliteSYNC.connect(dbPath)
  rows_terminarten = sqliteSYNC.run(sql)  

  $('#' + selectName).empty()
  firstOption = new Option('0 - Keine Auswahl',-1)
  $('#' + selectName).append(firstOption)

  for (i = 0; i < rows_terminarten.length; ++i) 
  {
      option_val = rows_terminarten[i].UID
      option = new Option(rows_terminarten[i].KUERZEL + ' - ' + rows_terminarten[i].BESCHREIBUNG,option_val)                               
      $('#' + selectName).append(option)
  }
     
  $('#' + selectName).select2()  

  sqliteSYNC.close()
}

function fillDD_TerminForm_AddTerminArt2(selectName)
{
  sql = "SELECT * FROM v_ddl_terminart2"

  sqliteSYNC.connect(dbPath)
  rows_terminarten = sqliteSYNC.run(sql)  

  $('#' + selectName).empty()
  firstOption = new Option('0 - Keine Auswahl',-1)
  $('#' + selectName).append(firstOption)

  for (i = 0; i < rows_terminarten.length; ++i) 
  {
      if (rows_terminarten[i].KUERZEL != null)
      {
        option_val = i + 1
        option = new Option(rows_terminarten[i].KUERZEL)                               
        $('#' + selectName).append(option)
      }
  }
     
  $('#' + selectName).select2()  

  sqliteSYNC.close()
}


function fillDD_TerminForm_AddTerminArt(selectName)
{
  sql = "SELECT * FROM _stamm_terminart"

  sqliteSYNC.connect(dbPath)
  rows_terminarten = sqliteSYNC.run(sql)  

  $('#' + selectName).empty()
  firstOption = new Option('0 - Keine Auswahl',-1)
  $('#' + selectName).append(firstOption)

  for (i = 0; i < rows_terminarten.length; ++i) 
  {
      option_val = rows_terminarten[i].UID
      option = new Option(rows_terminarten[i].KUERZEL,option_val)                               
      $('#' + selectName).append(option)
  }
     
  $('#' + selectName).select2()  

  sqliteSYNC.close()
}

function fillDD_TerminForm_AddTerminPrioritaet(selectName)
{
  sql = "SELECT * FROM _stamm_terminprioritaet"

  sqliteSYNC.connect(dbPath)
  rows_terminprioritaeten = sqliteSYNC.run(sql)  

  $('#' + selectName).empty()
  firstOption = new Option('0 - Keine Auswahl',-1)
  $('#' + selectName).append(firstOption)

  for (i = 0; i < rows_terminprioritaeten.length; ++i) 
  {
      option_val = rows_terminprioritaeten[i].UID
      option = new Option(rows_terminprioritaeten[i].KUERZEL,option_val)                               
      $('#' + selectName).append(option)
  }
     
  $('#' + selectName).select2()  

  sqliteSYNC.close()
}


function fillDD_TerminForm_AddTerminBeziehung(p_datatable_id)
{
  console.log('fillDD_TerminForm_AddTerminBeziehung')

  sql = "SELECT * FROM v_ddl_terminbeziehung"

  sqliteSYNC.connect(dbPath)
  rows_terminbeziehungen = sqliteSYNC.run(sql)  

  $('#' + p_datatable_id).empty()

  firstOption = new Option('0 - Keine Auswahl',-1)
  $('#' + p_datatable_id).append(firstOption)

  for (i = 0; i < rows_terminbeziehungen.length; ++i) 
  {
      optionText = rows_terminbeziehungen[i].BEZEICHNUNG  

      // if (rows_terminbeziehungen[i].SUCHE_SCHLUESSELWORT != "")
      // {
      //     optionText += ' [ ' + rows_terminbeziehungen[i].SUCHE_SCHLUESSELWORT  + ' ] '
      // }

      option_val = rows_terminbeziehungen[i].KAT + '_' + rows_terminbeziehungen[i].UID
      option = new Option(optionText,option_val)                               
      $('#' + p_datatable_id).append(option)
  }
     
  $('#' + p_datatable_id).select2()  

  sqliteSYNC.close()
}

function fillSelect(targetSelect, targetTable, firstRowText)
{
    dbAquise = connectToDB()

    var t_sel = $(targetSelect);
    t_sel.empty()

    let sql = 'SELECT -1 as uid, "' + firstRowText + '" as bezeichnung UNION SELECT uid, bezeichnung FROM ' + targetTable;
    
    dbAquise.all(sql, [], (err, rows) => 
    {
        if (err) 
        {
          console.log('DB Fehler: ' + err);
          throw err;
        }

        rows.forEach((row) => 
        {  
            //console.log('inner row: ' + row.uid)
            t_sel.append($('<option value='+ row.uid +'>').text(row.bezeichnung));
        });        

    });    

    dbAquise.close()

    // let sql = 'SELECT -1 as uid, "' + firstRowText + '" as bezeichnung UNION SELECT uid, bezeichnung FROM ' + targetTable

    // sqliteSYNC.connect(dbPath)
    // rows_aquisen = sqliteSYNC.run(sql)  

    //  $(targetSelect).empty()

    // for (i = 0; i < rows_aquisen.length; ++i) 
    // {
    //     option_val = rows_aquisen[i].UID
    //     option = new Option(rows_aquisen[i].BEZEICHNUNG,option_val)                               
    //     $(targetSelect).append(option)
    // }     

    // $(targetSelect).select2()  

    // sqliteSYNC.close()    
}

function fillDDAddTerminKassaArt()
{
  sql = "SELECT * FROM v_ddl_termin_belegkreise"

  sqliteSYNC.connect(dbPath)
  rows_terminkassen = sqliteSYNC.run(sql)  

  $('#insert_selectArt').empty()

  firstOption = new Option('-----',-1)
  $('#insert_selectArt').append(firstOption)  

  for (i = 0; i < rows_terminkassen.length; ++i) 
  {
      option_val = rows_terminkassen[i].UID
      option = new Option(rows_terminkassen[i].BEZEICHNUNG,option_val)                               
      $('#insert_selectArt').append(option)
  }
     
  $('#insert_selectArt').select2()  

  sqliteSYNC.close()
}

function fillDDAddTerminKassaArtChangeBudget(p_kassaArtBez)
{
  sql = "SELECT * FROM v_ddl_termin_belegkreise"

  sqliteSYNC.connect(dbPath)
  rows_terminkassen = sqliteSYNC.run(sql)  

  $('#add_selectBudgetArt').empty()

  firstOption = new Option('-----',-1)
  $('#add_selectBudgetArt').append(firstOption)  

  for (i = 0; i < rows_terminkassen.length; ++i) 
  {
      option_val = rows_terminkassen[i].UID
      option = new Option(rows_terminkassen[i].BEZEICHNUNG,option_val)                               
      $('#add_selectBudgetArt').append(option)
  }
     
  $('#add_selectBudgetArt').select2()  
  $('#add_selectBudgetArt option:contains("' + p_kassaArtBez + '")').attr('selected','selected')
  $('#add_selectBudgetArt').trigger('change')

  sqliteSYNC.close()
}


function fillDDAddTerminBeziehung()
{
  sql = "SELECT * FROM v_ddl_terminbeziehung"

  sqliteSYNC.connect(dbPath)
  rows_terminbeziehungen = sqliteSYNC.run(sql)  

  $('#insert_selectBeziehung').empty()

  firstOption = new Option('-----',-1)
  $('#insert_selectBeziehung').append(firstOption)  

  for (i = 0; i < rows_terminbeziehungen.length; ++i) 
  {
      optionText = rows_terminbeziehungen[i].BEZEICHNUNG  

      // if (rows_terminbeziehungen[i].SUCHE_SCHLUESSELWORT != "")
      // {
      //     optionText += ' [ ' + rows_terminbeziehungen[i].SUCHE_SCHLUESSELWORT  + ' ] '
      // }

      option_val = rows_terminbeziehungen[i].KAT + '_' + rows_terminbeziehungen[i].UID
      option = new Option(optionText,option_val)                               
      $('#insert_selectBeziehung').append(option)
  }
     
  $('#insert_selectBeziehung').select2()  

  sqliteSYNC.close()
}

function fillDDMainuser(inputName, ddName)
{
  const selectedClass = $('input[name="' + inputName + '"]:checked').val();
  const classNumber = Number(selectedClass);
  if (!Number.isInteger(classNumber) || classNumber < 0 || classNumber > 5) {
    console.error('Unbekannte Terminklasse für Dropdown:', selectedClass);
    return;
  }

  // Der Klassenwert ist bereits als Integer 0..5 validiert.
  // Keine Platzhalterbindung: auch ältere native_sqlite_compat-Versionen
  // sollen diese Abfrage zuverlässig einschränken.
  const dropdownSql = classNumber === 0
    ? 'SELECT * FROM v_ddl_terminbeziehung'
    : 'SELECT * FROM v_ddl_terminbeziehung WHERE KAT = ' + classNumber;
  const $dropdown = $('#' + ddName);
  let fetchedRows;

  sqliteSYNC.connect(dbPath);
  try {
    fetchedRows = sqliteSYNC.run(dropdownSql);
  } finally {
    sqliteSYNC.close();
  }

  if (!Array.isArray(fetchedRows)) {
    console.error('Dropdown-Abfrage fehlgeschlagen:', fetchedRows);
    return;
  }

  // Zusätzliche Kontrolle der Ergebnismenge, bevor Optionen erzeugt werden.
  // So gelangen selbst bei einer unerwartet ungefilterten SQL-Antwort
  // keine Einträge anderer Terminklassen in das Dropdown.
  const dropdownRows = classNumber === 0
    ? fetchedRows
    : fetchedRows.filter(row => Number(row.KAT) === classNumber);

  $dropdown.empty();
  $dropdown.append(new Option('Eintrag auswählen...', -1));
  for (const row of dropdownRows) {
    $dropdown.append(new Option(row.BEZEICHNUNG, row.UID));
  }
  $dropdown.val('-1');
  $dropdown.select2();
  $dropdown.trigger('change.select2');

  console.log('Terminklasse-Dropdown:', {
    klasse: classNumber,
    sql: dropdownSql,
    sqlDatensaetze: fetchedRows.length,
    gefilterteDatensaetze: dropdownRows.length,
    optionen: $dropdown.find('option').length
  });
}

function fillDivKundenform(p_kontakt_uid, p_transform=0)
{  
    let sql = 'SELECT * FROM v_kontakte WHERE UID = ' + p_kontakt_uid

    console.log(sql)

    if (isNaN(p_kontakt_uid)) return

    db_aquiseForm = connectToDB()

    if (p_transform == 0)
    {
        db_aquiseForm.all(sql, [], (err, rows) => 
        {
            if (err) 
            {
              console.log('DB Fehler: ' + err)
              throw err
            }

            rows.forEach((row) => 
            {              
              $('#dkF_rowKundennummer_val').val(row.GOOGLE_GUID)
              $('#dkF_rowNachname_val').val(row.NACHNAME)
              $('#dkF_rowVorname_val').val(row.VORNAME)

              if (row.EMAILS != null)
              {                
                  let sql_emails = 'SELECT * FROM v_ddl_kontaktdaten_emails WHERE fk_kontakt_uid = ' + p_kontakt_uid
                  let c_e = 0

                  db_aquiseForm.all(sql_emails, [], (err, rows_emails) => 
                  {
                      rows_emails.forEach((row_email) => 
                      {
                          if (c_e == 0) 
                          {
                              $('#dkF_rowEmail_val').val(row_email.bezeichnung)                            
                          }

                          c_e++
                      })

                  })
              }   

              if (row.TELEFONNUMMERN != null)
              {                            
                  let sql_nummern = 'SELECT * FROM v_ddl_kontaktdaten_telnummern WHERE fk_kontakt_uid = ' + p_kontakt_uid
                  let c_t = 0

                  db_aquiseForm.all(sql_nummern, [], (err, rows_nummern) => 
                  {
                      rows_nummern.forEach((row_nummer) => 
                      {
                          if (c_t == 0) 
                          {
                              $('#dkF_rowTelefon_val').val(row_nummer.bezeichnung)                            
                          }

                          c_t++
                      })
                  })                
              }


                if (row.ADRESSEN != null)
                {
                    let sql_adressen = 'SELECT * FROM v_ddl_kontaktdaten_adressen WHERE fk_kontakt_uid = ' + p_kontakt_uid
                    let c_a = 0

                    db_aquiseForm.all(sql_adressen, [], (err, rows_adressen) => 
                    {
                        rows_adressen.forEach((row_adresse) => 
                        {
                            if (c_a == 0) 
                            {
                                $('#dkF_rowAdresse_val').val(row_adresse.strasse)
                                $('#dkF_rowOrt_val').val(row_adresse.plz + ' ' + row_adresse.ort)
                            }

                            c_a++
                        })

                    })         
                }          


            })
        })
    }

    db_aquiseForm.close()
}


function fillAquiseform(p_kontakt_uid, p_transform=0)
{  
    let sql = 'SELECT * FROM v_kontakte WHERE UID = ' + p_kontakt_uid

    console.log(sql)

    if (isNaN(p_kontakt_uid)) return

    db_aquiseForm = connectToDB()

    if (p_transform == 0)
    {
        db_aquiseForm.all(sql, [], (err, rows) => 
        {
            if (err) 
            {
              console.log('DB Fehler: ' + err)
              throw err
            }

            rows.forEach((row) => 
            {              
              $('#tF_rowKundennummer_val').val(row.GOOGLE_GUID)
              $('#tF_rowNachname_val').val(row.NACHNAME)
              $('#tF_rowVorname_val').val(row.VORNAME)

              if (row.EMAILS != null)
              {                
                  let sql_emails = 'SELECT * FROM v_ddl_kontaktdaten_emails WHERE fk_kontakt_uid = ' + p_kontakt_uid
                  let c_e = 0

                  db_aquiseForm.all(sql_emails, [], (err, rows_emails) => 
                  {
                      rows_emails.forEach((row_email) => 
                      {
                          if (c_e == 0) 
                          {
                              $('#tF_rowEmail_val').val(row_email.bezeichnung)                            
                          }

                          c_e++
                      })

                  })
              }   

              if (row.TELEFONNUMMERN != null)
              {                            
                  let sql_nummern = 'SELECT * FROM v_ddl_kontaktdaten_telnummern WHERE fk_kontakt_uid = ' + p_kontakt_uid
                  let c_t = 0

                  db_aquiseForm.all(sql_nummern, [], (err, rows_nummern) => 
                  {
                      rows_nummern.forEach((row_nummer) => 
                      {
                          if (c_t == 0) 
                          {
                              $('#tF_rowTelefon_val').val(row_nummer.bezeichnung)                            
                          }

                          c_t++
                      })
                  })                
              }


                if (row.ADRESSEN != null)
                {
                    let sql_adressen = 'SELECT * FROM v_ddl_kontaktdaten_adressen WHERE fk_kontakt_uid = ' + p_kontakt_uid
                    let c_a = 0

                    db_aquiseForm.all(sql_adressen, [], (err, rows_adressen) => 
                    {
                        rows_adressen.forEach((row_adresse) => 
                        {
                            if (c_a == 0) 
                            {
                                $('#tF_rowAdresse_val').val(row_adresse.strasse)
                                $('#tF_rowOrt_val').val(row_adresse.plz + ' ' + row_adresse.ort)
                            }

                            c_a++
                        })

                    })         
                }          


            })
        })
    }
    else
    {
              db_aquiseForm.all(sql, [], (err, rows) => 
        {
            if (err) 
            {
              console.log('DB Fehler: ' + err)
              throw err
            }

            rows.forEach((row) => 
            {              
              $('#aF_rowKundennummer_val').val(row.GOOGLE_GUID)
              $('#aF_rowNachname_val').val(row.NACHNAME)
              $('#aF_rowVorname_val').val(row.VORNAME)

              if (row.EMAILS != null)
              {                
                  let sql_emails = 'SELECT * FROM v_ddl_kontaktdaten_emails WHERE fk_kontakt_uid = ' + p_kontakt_uid
                  let c_e = 0

                  db_aquiseForm.all(sql_emails, [], (err, rows_emails) => 
                  {
                      rows_emails.forEach((row_email) => 
                      {
                          if (c_e == 0) 
                          {
                              $('#aF_rowEmail_val').val(row_email.bezeichnung)                            
                          }

                          c_e++
                      })

                  })
              }   

              if (row.TELEFONNUMMERN != null)
              {                            
                  let sql_nummern = 'SELECT * FROM v_ddl_kontaktdaten_telnummern WHERE fk_kontakt_uid = ' + p_kontakt_uid
                  let c_t = 0

                  db_aquiseForm.all(sql_nummern, [], (err, rows_nummern) => 
                  {
                      rows_nummern.forEach((row_nummer) => 
                      {
                          if (c_t == 0) 
                          {
                              $('#aF_rowTelefon_val').val(row_nummer.bezeichnung)                            
                          }

                          c_t++
                      })
                  })                
              }


                if (row.ADRESSEN != null)
                {
                    let sql_adressen = 'SELECT * FROM v_ddl_kontaktdaten_adressen WHERE fk_kontakt_uid = ' + p_kontakt_uid
                    let c_a = 0

                    db_aquiseForm.all(sql_adressen, [], (err, rows_adressen) => 
                    {
                        rows_adressen.forEach((row_adresse) => 
                        {
                            if (c_a == 0) 
                            {
                                $('#aF_rowAdresse_val').val(row_adresse.strasse)
                                $('#aF_rowOrt_val').val(row_adresse.plz + ' ' + row_adresse.ort)
                            }

                            c_a++
                        })

                    })         
                }          


            })
        })
    }


    db_aquiseForm.close()
}

function createFileStructureKV(folderName)
{
    folderName = "KV" + folderName

    main_dir = _filepath + "KVData\\"+folderName
    pdf_dir = _filepath + "KVData\\"+folderName+"\\PDF"
    images_dir = _filepath + "KVData\\"+folderName+"\\Bilder"
    images_pkbs_dir = _filepath + "KVData\\"+folderName+"\\Bilder\\PKBS"
    images_plik_dir = _filepath + "KVData\\"+folderName+"\\Bilder\\PLIK"
    images_pmea_dir = _filepath + "KVData\\"+folderName+"\\Bilder\\PMEA"
    images_puma_dir = _filepath + "KVData\\"+folderName+"\\Bilder\\PUMA"
    images_pvbn_dir = _filepath + "KVData\\"+folderName+"\\Bilder\\PVBN"
    images_pvbv_dir = _filepath + "KVData\\"+folderName+"\\Bilder\\PVBV"    

    rechnungen_dir = _filepath + "KVData\\"+folderName+"\\Rechnungen"
    sonstiges_dir = _filepath + "KVData\\"+folderName+"\\Sonstiges"
    mails_dir = _filepath + "KVData\\"+folderName+"\\Mails"
    verwaltungs_dir = _filepath + "KVData\\"+folderName+"\\Verwaltung"

    createDirectory(main_dir)
    createDirectory(pdf_dir)
    createDirectory(images_dir)
    createDirectory(rechnungen_dir)
    createDirectory(sonstiges_dir)
    createDirectory(mails_dir)
    createDirectory(verwaltungs_dir)

    createDirectory(images_pkbs_dir)
    createDirectory(images_plik_dir)
    createDirectory(images_pmea_dir)
    createDirectory(images_puma_dir)
    createDirectory(images_pvbn_dir)
    createDirectory(images_pvbv_dir)    
}

function createFileStructureKVAquise(folderName)
{
    folderName = "KV" + folderName

    main_dir = _filepath + "KVAquiseData\\"+folderName
    pdf_dir = _filepath + "KVAquiseData\\"+folderName+"\\PDF"
    images_dir = _filepath + "KVAquiseData\\"+folderName+"\\Bilder"
    images_pkbs_dir = _filepath + "KVAquiseData\\"+folderName+"\\Bilder\\PKBS"
    images_plik_dir = _filepath + "KVAquiseData\\"+folderName+"\\Bilder\\PLIK"
    images_pmea_dir = _filepath + "KVAquiseData\\"+folderName+"\\Bilder\\PMEA"
    images_puma_dir = _filepath + "KVAquiseData\\"+folderName+"\\Bilder\\PUMA"
    images_pvbn_dir = _filepath + "KVAquiseData\\"+folderName+"\\Bilder\\PVBN"
    images_pvbv_dir = _filepath + "KVAquiseData\\"+folderName+"\\Bilder\\PVBV"    

    rechnungen_dir = _filepath + "KVAquiseData\\"+folderName+"\\Rechnungen"
    sonstiges_dir = _filepath + "KVAquiseData\\"+folderName+"\\Sonstiges"
    mails_dir = _filepath + "KVAquiseData\\"+folderName+"\\Mails"
    verwaltungs_dir = _filepath + "KVAquiseData\\"+folderName+"\\Verwaltung"

    createDirectory(main_dir)
    createDirectory(pdf_dir)
    createDirectory(images_dir)
    createDirectory(rechnungen_dir)
    createDirectory(sonstiges_dir)
    createDirectory(mails_dir)
    createDirectory(verwaltungs_dir)

    createDirectory(images_pkbs_dir)
    createDirectory(images_plik_dir)
    createDirectory(images_pmea_dir)
    createDirectory(images_puma_dir)
    createDirectory(images_pvbn_dir)
    createDirectory(images_pvbv_dir)    
}

function createFileStructureDivKunden(folderName)
{
    folderName = "KV" + folderName

    main_dir = _filepath + "DivKundenData\\"+folderName
    pdf_dir = _filepath + "DivKundenData\\"+folderName+"\\PDF"
    images_dir = _filepath + "DivKundenData\\"+folderName+"\\Bilder"
    images_pkbs_dir = _filepath + "DivKundenData\\"+folderName+"\\Bilder\\PKBS"
    images_plik_dir = _filepath + "DivKundenData\\"+folderName+"\\Bilder\\PLIK"
    images_pmea_dir = _filepath + "DivKundenData\\"+folderName+"\\Bilder\\PMEA"
    images_puma_dir = _filepath + "DivKundenData\\"+folderName+"\\Bilder\\PUMA"
    images_pvbn_dir = _filepath + "DivKundenData\\"+folderName+"\\Bilder\\PVBN"
    images_pvbv_dir = _filepath + "DivKundenData\\"+folderName+"\\Bilder\\PVBV"    

    rechnungen_dir = _filepath + "DivKundenData\\"+folderName+"\\Rechnungen"
    sonstiges_dir = _filepath + "DivKundenData\\"+folderName+"\\Sonstiges"
    mails_dir = _filepath + "DivKundenData\\"+folderName+"\\Mails"
    verwaltungs_dir = _filepath + "DivKundenData\\"+folderName+"\\Verwaltung"

    createDirectory(main_dir)
    createDirectory(pdf_dir)
    createDirectory(images_dir)
    createDirectory(rechnungen_dir)
    createDirectory(sonstiges_dir)
    createDirectory(mails_dir)
    createDirectory(verwaltungs_dir)

    createDirectory(images_pkbs_dir)
    createDirectory(images_plik_dir)
    createDirectory(images_pmea_dir)
    createDirectory(images_puma_dir)
    createDirectory(images_pvbn_dir)
    createDirectory(images_pvbv_dir)    
}


async function copyFolder(srcFolder, destFolder) 
{
  const source = _filepath + "KV"
  const destination = "C:\\temp";

  try 
  {
    await fs_extra.copy(srcFolder, destFolder, { recursive: true });
    console.log("Folder copied successfully!");
  } 
  catch (err) 
  {
    console.error("Error copying folder:", err);
  }
}

function showMessageBox(p_type, p_message)
{
    // type info, warning, error

    var options

    if (p_type == 'info')
    {
        options = {
              type: p_type,
              buttons: ["Ok"],
              defaultId: 0,
              cancelId:0,
              detail: '',
              message: p_message
            }
    }

    if (p_type == 'question')
    {
        options = {
              type: p_type,
              buttons: ["Ok","Cancel"],
              defaultId: 0,
              cancelId:0,
              detail: '',
              message: p_message
            }
    }

    return dialog.showMessageBoxSync(null,options)
}

function linkifyUrls(text) {
    const regex = /\bhttps?:\/\/[^\s<>"']+/gi;

    return text.replace(regex, function (url) {
        return '<a href="' + url + '" target="_blank" class="external-link">' +
               url +
               '</a>';
    });
}

function linkifyLocalWindowsPaths(text) {
    const regex = /\b[a-z]:\\[^\s<>"']+/gi;

    return text.replace(regex, function (path) {
        const escapedPath = path
            .replace(/&/g, '&amp;')
            .replace(/"/g, '&quot;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');

        return '<a href="#" class="local-file-link" data-path="' +
               escapedPath +
               '">' +
               escapedPath +
               '</a>';
    });
}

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


  
