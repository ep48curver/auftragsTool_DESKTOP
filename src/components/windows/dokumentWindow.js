window.$ = window.jQuery = require('../../js/jquery.min.js');

console.log('init dokumentWindow...');

const {ipcRenderer, ipcMain} = require('electron')

var app = require('@electron/remote'); 
var dialog = app.dialog;
var fs = require('fs');


require('../../js/menu')
require('../../js/ipc')
require('../objects/dokument');

var DateTimePicker = require('../../js/date-time-picker.min.js')

//var connectToDB = require('../../js/modules/db/db');

var db = connectToDB();
console.log('1 connectToDB 4')

var windowTitle = $('#edit_sidebar .inner h2');

var o_dokument = initDokument()

console.log('refresh Selects....')
//refreshSelects()

$(document).on("dragover", ".drop_document", function(event) {
    event.preventDefault();  
    event.stopPropagation();

    $(this).addClass('dragging');
    //alert("dragover!");
  });

  $(document).on("dragleave", ".drop_document", function(event) {
    event.preventDefault();  
    event.stopPropagation();

    $(this).removeClass('dragging');
    //alert("dragover!");
  });  

  $(document).on("drop", ".drop_document", function(event) {    
    event.preventDefault();  
    event.stopPropagation();
    $(this).removeClass('dragging');

    if(event.originalEvent.dataTransfer && event.originalEvent.dataTransfer.files.length) {
      event.preventDefault();
      event.stopPropagation();
      $(this).removeClass('dragging');
  
      var file = event.originalEvent.dataTransfer.files[0];
      setFileMetadata(file);

      // open attachment window if possible
      if (filetype == 'image/jpeg'|| filetype == 'image/gif' || filetype == 'image/png' || filetype == 'application/pdf')
      {

        ipcRenderer.send('open-attachment-window',[0]);

        p_row = new Array()

        p_row.UID = 0 
        p_row.BLOB_DOC = fs.readFileSync(file.path)
        p_row.BLOB_TYPE = file.type
        p_row.BLOB_NAME = file.name

        var blob_html = '<div class="doc_labels">' + 
                           '<div class="blob_path">' + 
                              p_row.BLOB_NAME + 
                           '</div>' + 
                           '<div class="blob_type">' + 
                              p_row.BLOB_TYPE + 
                           '</div>' +                            
                        '</div>'


        $('.drop_blobs').append(blob_html)        

        ipcRenderer.send('send-data-to-attachment-window',[p_row])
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

  

ipcRenderer.on('empty-input-fields-dokument', (event, arg) => 
{
    var formDiv = $('#edit_dokument .edit_form');
    console.log('dokumentWindows.js ---- ipc.ON empty-input-fields-dokument');

    console.log('show addbtn');
    console.log('hide savebtn');
    $('#addDokument').show();
    $('#saveDokument').hide();
        
    windowTitle.html('Dokument hinzufügen');

    $("#edit_dokument .edit_form .edit_dokument_field").each(function() {

        $(this).val("");

    })

    //refreshSelects()

    $('.select-dokumentenart').select2()
    $('.select-kontakt').select2()
    $('.select-belegkreis').select2()
    $('.select-kostenstelle').select2()
    $('.select-konto').select2()
    $('.select-konto2').select2()


    var $dokartSelect = $(".select-dokumentenart");
    var $kontaktSelect = $(".select-kontakt");
    var $belegkreisSelect = $(".select-belegkreis");
    var $kostenstelleSelect = $(".select-kostenstellen")
    var $kontoSelect = $(".select-konto")
    var $kontoSelect2 = $(".select-konto2")
    
    $("#blob_path").val('')
    $("#blob_name").val('')
    $("#blob_type").val('')
    $("#blob_size").val('')

    $belegkreisSelect.select2();
    $dokartSelect.select2();
    $kontaktSelect.select2();
    $kostenstelleSelect.select2();
    $kontoSelect.select2();
    $kontoSelect2.select2();
    
    $belegkreisSelect.val(-1).trigger('change')
    $kostenstelleSelect.val(-1).trigger('change')
    $kontoSelect.val(-1).trigger('change')
    $kontoSelect2.val(-1).trigger('change')
    $("#belegkreis_jahr").val('')
    $("#belegkreis_nummer").val('')

    $kontaktSelect.val(-1).trigger('change')
    
    // $kontaktSelect.on("select2:open", function (e) { console.log("select2:open", e); });
    // $kontaktSelect.on("select2:close", function (e) { console.log("select2:close", e); });
    // $kontaktSelect.on("select2:select", function (e) { console.log("select2:select", e); });
    // $kontaktSelect.on("select2:unselect", function (e) { console.log("select2:unselect", e); });
    
    $belegkreisSelect.on("change", function (e) 
    { 
      console.log("Belegkreis changed: " + $belegkreisSelect.val())

      $("#belegkreis_jahr").val('2020')

      var sql_query_nummer = "SELECT SUBSTR('000' || CAST (IFNULL(MAX(FORTLAUFENDE_NUMMER),0)+1 as text), -4, 4) next_number FROM belegkreis_position where fk_belegkreis_uid = " +  $belegkreisSelect.val()

      db.all(sql_query_nummer, [], (err, rows) => 
      {            
          if (err)
          {
              console.log('error in sql_query_dokumentenart: ' + err.message);
              resolve(-1);
          }
          rows.forEach((row) => 
          {
              if ($belegkreisSelect.val() != -1)
                $("#belegkreis_nummer").val(row.next_number)
          })
        
      })
      
    });

    $kontaktSelect.on("change", function (e) 
    { 
      console.log("Contact changed...")
      // $("#ort").val('Ort gesetzt!')
    });

    $dokartSelect.on("change", function (e) 
    { 
      console.log("Dokumentart changed: " + $(this).val())
      
    });

}); // empty-input-fields

ipcRenderer.on('fill-input-fields-dokument', (event, arg) => 
{
    // arg = row    
    console.log('dokumentWindows.js ---- ipc.ON fill-input-fields-dokument');
    console.log('arg[0]: ' + arg[0].UID);
    o_dokument.uid.value = arg[0].UID

    console.log('hide addbtn');
    console.log('show savebtn');    
    $('#addDokument').hide();
    $('#saveDokument').show();

    windowTitle.html('Dokument: ' + arg[0].UID + ' bearbeiten');

    var tmp
    var val

    console.log('SET NUMMER.....' + arg[0].BELEGKREISNUMMER)

    var bel_jahr //= arg[0].BELEGKREISNUMMER.substring(0,2)
    var bel_nummer //= arg[0].BELEGKREISNUMMER.substring(3,7)   

    try
    {
      bel_jahr = arg[0].BELEGKREISNUMMER.substring(0,2)
      bel_nummer = arg[0].BELEGKREISNUMMER.substring(3,7)    
    }
    catch {}
    

    $("#belegkreis_jahr").val('20' + bel_jahr)
    $("#belegkreis_nummer").val(bel_nummer)

    $.each(o_dokument, function(i,v) {

      console.log(i + ' ' + v.value + ' ' + v.type)

      tmp = ""
      val = ""

      if (i != 'uid')
      {
        tmp = $('#'+i);

        switch (i)
        {
          case 'blob_doc': bData = arg[0].BLOB_DOC; break;

          case 'blob_name': val = arg[0].BLOB_NAME; filename=val; tmp.val(val); break;
          case 'blob_path': val = arg[0].BLOB_PATH; filepath=val; tmp.val(val); break;
          case 'blob_size': val = arg[0].BLOB_SIZE; filesize=val; tmp.val(val); break;
          case 'blob_type': val = arg[0].BLOB_TYPE; filetype=val; tmp.val(val); break;

          case 'fk_dokumentenart_uid': 
            val = arg[0].FK_DOKUMENTENART_UID; 
            console.log('FK_DOKUMENTENART_UID: ' + arg[0].FK_DOKUMENTENART_UID);
            $('.select-dokumentenart').val(val); 
            $('.select-dokumentenart').trigger('change')
          break;

          case 'fk_kostenstelle_uid': 
            val = arg[0].FK_KOSTENSTELLE_UID; 
            console.log('FK_KOSTENSTELLE_UID: ' + arg[0].FK_KOSTENSTELLE_UID);
            $('.select-kostenstellen').val(val); 
            $('.select-kostenstellen').trigger('change')
          break;

          case 'fk_konto_uid': 
            val = arg[0].FK_KONTO_UID; 
            console.log('FK_KONTO_UID: ' + arg[0].FK_KONTO_UID);
            $('.select-konto').val(val); 
            $('.select-konto').trigger('change')
          break;     
          
          case 'fk_konto2_uid': 
            val = arg[0].FK_KONTO2_UID; 
            console.log('FK_KONTO2_UID: ' + arg[0].FK_KONTO2_UID);
            $('.select-konto2').val(val); 
            $('.select-konto2').trigger('change')
          break;             

          case 'offertnummer': 
            val = arg[0].OFFERTNUMMER; 
            console.log('OFFERTNUMMER: ' + arg[0].OFFERTNUMMER);
            tmp.val(val)
          break;        
          
          case 'offertnummer2': 
            val = arg[0].OFFERTNUMMER2; 
            console.log('OFFERTNUMMER2: ' + arg[0].OFFERTNUMMER2);
            tmp.val(val)
          break;            

          case 'fk_kontakt_uid':
            val = arg[0].FK_KONTAKT_UID; 
            console.log('FK_KONTAKT_UID: ' + arg[0].FK_KONTAKT_UID);
            $('.select-kontakt').val(val); 
            $('.select-kontakt').trigger('change')
          break;

          case 'fk_belegkreis_uid':
            val = arg[0].FK_BELEGKREIS_UID; 
            console.log('FK_BELEGKREIS_UID: ' + arg[0].FK_BELEGKREIS_UID);
            $('.select-belegkreis').val(val); 
            $('.select-belegkreis').trigger('change')
          break;          

          case 'name': val = arg[0].NAME; tmp.val(val); break;
          case 'ort': val = arg[0].ORT; tmp.val(val); break;
          case 'anlass': val = arg[0].ANLASS; tmp.val(val); break;
          case 'anlass_detail': val = arg[0].ANLASS_DETAIL; tmp.val(val); break;
          case 'fotograf': val = arg[0].FOTOGRAF; tmp.val(val); break;
          case 'kz_video': 
            if (arg[0].KZ_VIDEO == 1)
            {
              tmp.prop('checked', true)
            }
            else
            {
              tmp.prop('checked', false)
            } 
          break;
          case 'rechnungsdatum': val = arg[0].RECHNUNGSDATUM; tmp.val(val); break;
          case 'rechnungsbetrag': val = arg[0].RECHNUNGSBETRAG; tmp.val(val); break;
          case 'zahlungsdatum': val = arg[0].ZAHLUNGSDATUM; tmp.val(val); break;
          // case 'belegkreis': val = arg[0].BELEGKREIS; tmp.val(val); break;
          case 'iban': val = arg[0].IBAN; tmp.val(val); break;
          case 'kostenstelle': val = arg[0].KOSTENSTELLE; tmp.val(val); break;
          case 'sonstiges': val = arg[0].SONSTIGES; tmp.val(val); break;
          case 'art': break; // Dokumentenart

          default:                 
            break;

        }

      }

    })

    $('.select-dokumentenart').select2()
    $('.select-kontakt').select2()
    $('.select-belegkreis').select2()
    $('.select-kostenstellen').select2()
    $('.select-konto').select2()
    $('.select-konto2').select2()


    // $("#belegkreis_jahr").attr('disabled','disabled')
    // $("#belegkreis_nummer").attr('disabled','disabled')
});


function addDoumentDB(sql_insert_fields, sql_placeholder, form_data)
{
    console.log('addDocumentDB...');
    
    return new Promise(function (resolve, reject)
    {
              
      console.log('sqlINSERT: ' + sql_insert_fields);
      console.log('form_data: ' + form_data);
      
      sql_query = 'INSERT INTO dokument (' + sql_insert_fields + ') VALUES (' + sql_placeholder +')';

      console.log('SQL_QUERY: ' + sql_query)

      db.run(sql_query, form_data, function(err)
      {
          if (err)
          {
              console.log('error in createDokument: ' + err.message);
              return;
          }

          console.log('DOKUMENT ERSTELLT!');

      });

      resolve(1)
    })

}

function saveDoumentDB(uid, sql_update_fields, form_data)
{
    console.log('saveDocumentDB...');
    
    return new Promise(function (resolve, reject)
    {                    
      sql_query = 'UPDATE dokument SET ' + sql_update_fields + ' WHERE uid = ' + uid;         
      console.log('sql_query: ' + sql_query);

      db.run(sql_query, form_data, function(err)
      {
          if (err)
          {
              console.log('error in updateDokument: ' + err.message);
              return;
          }

          console.log('DOKUMENT GESPEICHERT!')
      });

      resolve(1)
    })

}

function addBelegkreisPositionDB()
{
    console.log('addBelegkreisDB...');
    
    let form_data_bk = new Array()

    return new Promise(function (resolve, reject)
    {
      //db = connectToDB()

      sql_query_bk = 'INSERT INTO belegkreis_position (FK_BELEGKREIS_UID, JAHR, FORTLAUFENDE_NUMMER, BETRAG) VALUES (?,?,?,?)'
      form_data_bk.push($(".select-belegkreis").val())
      form_data_bk.push($("#belegkreis_jahr").val())
      form_data_bk.push($("#belegkreis_nummer").val())
      form_data_bk.push($('#edit_dokument #rechnungsbetrag').val())

      db.run(sql_query_bk, form_data_bk, function(err)
      {
          if (err)
          {
              console.log('error in sql_query_bk: ' + err.message);
              resolve(-1)
          }

          console.log('Belegkreis Position ERSTELLT!');
      });

      resolve(1)
    })

}

function addDocumentPositionDB(dokUID)
{
    console.log('addDocumentPositionDB...');
    
    return new Promise(function (resolve, reject)
    {
          /* POSITION AUTOMATISCH ERSTELLEN ***/

          form_data_pos = new Array()                    

          form_data_pos.push('21_0001')
          form_data_pos.push('(autom. erstellt)')
          form_data_pos.push(dokUID)
          form_data_pos.push($('#rechnungsbetrag').val())
          form_data_pos.push(3) // Status OK bei autom. Erstellung

          sql_insert_fields_pos = 'FORTL_NUMMER, BEZEICHNUNG, FK_DOKUMENT_UID, BETRAG, FK_STATUS_UID'
          sql_placeholder_pos = '?,?,?,?,?'  // 5

          sql_query_pos = 'INSERT INTO dokument_position (' + sql_insert_fields_pos + ') VALUES (' + sql_placeholder_pos +')';

          db.run(sql_query_pos, form_data_pos, function(err)
          {
              if (err)
              {
                  alert('Fehler: ' + err.message)
                  console.log('error in createAutoPosiiton: ' + err.message);
                  return;
              }

              //alert('AUTOPOSITION ERSTELLT!')
              console.log('AUTOPOSITION ERSTELLT!')



          });


      resolve(1)
    })

}

function getLastInsertedUID()
{
    console.log('getLastInsertedUID...');
    
    return new Promise(function (resolve, reject)
    {
      sql_last_inserted_uid = "SELECT last_insert_rowid() last_inserted_uid"
      val_last_inserted_uid = -1

      db.all(sql_last_inserted_uid, [], (err, rows) => 
      {            
          if (err)
          {
              console.log('error in sql_last_inserted_uid: ' + err.message);
              resolve(-1);
          }
          rows.forEach((row) => 
          {
            val_last_inserted_uid = row.last_inserted_uid
            console.log('LAST INSERTED UID: ' + val_last_inserted_uid)
          })

          resolve(val_last_inserted_uid)

      })

    })

}

function createForm(p_obj, p_dokumentarten, p_kontakte, p_belegkreise, p_kostenstellen, p_konten, p_konten2)
{
    console.log('---CREATE FORM----');

    var formDiv = $('#edit_dokument .edit_form')
    var formDiv_collabsible_content_datei = formDiv.find(".wrap-collabsible.datei .collapsible-content .content-inner")

    var formDiv_collabsible_content_datei_blobs = formDiv.find(".wrap-collabsible.datei .collapsible-content .content-inner .drop_blobs")

    var formDiv_left = $('#edit_dokument .edit_form .edit_form_left');
    var formDiv_collabsible_content_info = $('#edit_dokument .edit_form').find(".wrap-collabsible.info .collapsible-content .content-inner")

    var formDiv_right = $('#edit_dokument .edit_form .edit_form_right');
    var formDiv_collabsible_content_buchhaltung = $('#edit_dokument .edit_form').find(".wrap-collabsible.buchhaltung .collapsible-content .content-inner")

    var v_field;

    v_filedrop = '<div class="drop_document">' +
                          '<svg xmlns="http://www.w3.org/2000/svg" width="150" height="150" fill="currentColor" class="bi bi-file-earmark-plus" viewBox="0 0 16 16">' +
                            '<path d="M8 6.5a.5.5 0 0 1 .5.5v1.5H10a.5.5 0 0 1 0 1H8.5V11a.5.5 0 0 1-1 0V9.5H6a.5.5 0 0 1 0-1h1.5V7a.5.5 0 0 1 .5-.5z"/>' +
                            '<path d="M14 4.5V14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2h5.5L14 4.5zm-3 0A1.5 1.5 0 0 1 9.5 3V1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V4.5h-2z"/>' +
                        '</svg>' +
                            '<input type="file" style="display:none" />' +          
                  '</div>' +
                  '<div class="drop_blobs">' + 
                  '</div>'

    formDiv_collabsible_content_datei.append(v_filedrop);     


    // Aufbau vom BlobTable


    v_filelables = '<div class="doc_labels"></div>'
    //formDiv_collabsible_content_datei.append(v_filelables);   
    $('.wrap-collabsible.datei .collapsible-content .content-inner .drop_blobs').append(v_filelables);
    console.log('Appending BLOB')

    $.each(p_obj, function(i,v) {

        console.log(i + ' ' + v.value + ' ' + v.type)

        if (i != 'uid')
        {
            var str_input; 

            if (i.startsWith('blob_'))
            {
              str_input = '<input type="'+v.type+'" class="form-control edit_dokument_field_disabled" id="'+i+'" name="'+i+'" disabled="disabled"/>'
            }
            else
            {
              if (v.type == "number")
              {
                str_input = '<input type="'+v.type+'" step=".01" class="form-control edit_dokument_field" id="'+i+'" name="'+i+'" />' 
              }
              else
              {
                str_input = '<input type="'+v.type+'" class="form-control edit_dokument_field" id="'+i+'" name="'+i+'" />' 
              }
            }

            switch(v.type)
            {
                case "date": 
                case "text":
                case "number": 
                case "checkbox":
                        
                    v_field = '<div class="form-group field">' +
                                '<label for="'+i+'">'+v.label+'</label>' +
                                 str_input + 
                               '</div>'              
                  break;


                case "fk_dokumentenart":

                  v_field = '<div class="form-group field">' +
                              '<label for="'+i+'">'+v.label+'</label>' +
                              '<select class="form-control select-dokumentenart" name="state">' +
                               p_dokumentarten + 
                              '</select>' +
                            '</div>'  

                  break;

                case "fk_kontakt":

                    v_field = '<div class="form-group field">' +
                                '<label for="'+i+'">'+v.label+'</label>' +
                                '<select class="form-control select-kontakt" name="state">' +
                                  p_kontakte +
                                '</select>' +
                              '</div>'  
  
                  break;             
                  
                case "fk_kostenstelle":

                    v_field = '<div class="form-group field">' +
                                '<label for="'+i+'">'+v.label+'</label>' +
                                '<select class="form-control select-kostenstellen" name="state">' +
                                  p_kostenstellen +
                                '</select>' +
                              '</div>'  
  
                  break;  

                  case "fk_konto":

                    v_field = '<div class="form-group field">' +
                                '<label for="'+i+'">'+v.label+'</label>' +
                                '<select class="form-control select-konto" name="state">' +
                                  p_konten +
                                '</select>' +
                              '</div>'  
  
                  break;                    


                  case "fk_konto2":

                    v_field = '<div class="form-group field">' +
                                '<label for="'+i+'">'+v.label+'</label>' +
                                '<select class="form-control select-konto2" name="state">' +
                                  p_konten2 +
                                '</select>' +
                              '</div>'  
  
                  break;                     

               case "fk_belegkreis":

                    v_field = '<div class="form-group field style_dd_belegkreis">' +
                                '<label for="'+i+'">'+v.label+'</label>' +
                                '<select class="form-control select-belegkreis" name="state">' +
                                   p_belegkreise +
                                '</select>' +
                              '</div>' +
                              '<div class="form-group field style_dd_belegkreis_jahr">' +
                                 '<label for="belegkreis_jahr">Jahr</label>' +
                                 '<input type="text" class="form-control edit_dokument_field" id="belegkreis_jahr" name="belegkreis_jahr"/>' +
                              '</div>'  +
                              '<div class="form-group field style_dd_belegkreis_nummer">' +
                                 '<label for="belegkreis_nummer">Nummer</label>' +
                                 '<input type="text" class="form-control edit_dokument_field" id="belegkreis_nummer" name="belegkreis_nummer"/>' +
                              '</div>' +
                              '<div class="break"></div>'
  
                  break;     



            }


            // Container befüllen

            switch (i)
            {
              case "blob_name":
              case "blob_size":
              case "blob_path":
              case "blob_type": 
                formDiv_collabsible_content_datei.find('.doc_labels').append(v_field)
                break;

              
              case "fk_dokumentenart_uid":
              case "fk_kontakt_uid":
              case "fk_belegkreis_uid":
              case "fk_konto_uid":
              case "fk_konto2_uid":
              // case "offertnummer":
              // case "offertnummer2":                
              case "fk_kostenstelle_uid":                
              //case "kostenstelle":
              //case "iban":
              case "rechnungsbetrag":
              case "rechnungsnummer":
              case "rechnungsdatum": 
              case "zahlungsdatum":
                formDiv_collabsible_content_buchhaltung.append(v_field)
                break;

              case "iban":
              case "kostenstelle":
                break;

              case "offertnummer":
              case "offertnummer2":                  
              default: formDiv_collabsible_content_info.append(v_field)
                break;
            }
        }

    })

}

function validateInput()
{
  var rc = true

  var dokArt = $(".select-dokumentenart")


  if ($('.select-belegkreis').val() == -1)
  {
    rc = false
    alert('Bitte wählen Sie einen Belegkreis aus.')
  }

  return rc
}


function refreshSelects()
{
    //alert('refreshSelects')

    db.close()
    console.log('1 connectToDB 5')
    db = connectToDB()

    /***** DOKUMENTARTEN SELECT **************/
    var options_dokumentenart = ""    
    var options_kontakt = ""
    var options_belegkreis = ""
    var options_kostenstellen = ""
    var options_konto = ""
    var options_konto2 = ""

    var sql_query_belegkreis = "SELECT * FROM belegkreis union select -1 UID, '' NAME, '--- Kein Belegkreis ---' BESCHREIBUNG";
    var sql_query_dokumentenart = "SELECT * FROM _stamm_dokumentenart";
    var sql_query_kontakt = "select UID, GOOGLE_GUID, KUNDENNUMMER, ORGANISATION, NAME from v_kontakte union select -1 UID, '' GOOGLE_GUID, '' KUNDENNUMMER, '' ORGANISATION, '--- Kein Kontakt ---'"
    var sql_query_kostenstellen = "SELECT uid, bezeichnung FROM _stamm_kostenstelle union select -1 uid, '--- Keine Kostenstelle ---' bezeichnung"
    var sql_query_konto = "SELECT * FROM _stamm_konto union select -1 uid, '--- Kein Konto ---' bezeichnung"
    var sql_query_konto2 = "SELECT * FROM _stamm_konto2 union select -1 uid, '--- Kein Konto ---' bezeichnung"

    db.all(sql_query_dokumentenart, [], (err, rows) => 
    {            
        if (err)
        {
            console.log('error in sql_query_dokumentenart: ' + err.message);
            resolve(-1);
        }
        
        rows.forEach((row) => 
        {
           options_dokumentenart += '<option value="'+row.uid+'">'+row.bezeichnung+'</option>'                          
        })

        db.all(sql_query_kontakt, [], (err, rows) => 
        {            
            if (err)
            {
                console.log('error in sql_query_kontakt: ' + err.message);
                resolve(-1);
            }
            
            //options_kontakt_kunden += '<optgroup label="Kunden">'
            console.log('forEach Kontakte ------------------------------------------------------')
            rows.forEach((row) => 
            {
              console.log('forEach Kontakte value: '+ row.NAME +' ------------------------------------------------------')
              options_kontakt += '<option value="'+row.UID+'">'+row.NAME+' (GUID: '+ row.GOOGLE_GUID + ' KN: '+ row.KUNDENNUMMER + ' ORG: '+ row.ORGANISATION +') </option>' 
            })
            //options_kontakt_kunden += '</optgroup>'

            db.all(sql_query_belegkreis, [], (err, rows) => 
            { 
              if (err)
              {
                  console.log('error in sql_query_belegkreis: ' + err.message);
                  resolve(-1);
              }              
              
              rows.forEach((row) => 
              {
                 options_belegkreis += '<option value="'+row.UID+'">'+row.NAME+'</option>'                          
              })


              db.all(sql_query_kostenstellen, [], (err, rows) => 
              {            
                  if (err)
                  {
                      console.log('error in sql_query_kostenstellen: ' + err.message);
                      resolve(-1);
                  }

                  rows.forEach((row) => 
                  {
                     options_kostenstellen += '<option value="'+row.uid+'">'+row.bezeichnung+'</option>'                          
                  })           
                  
                  db.all(sql_query_konto, [], (err, rows) => 
                  {            
                      if (err)
                      {
                          console.log('error in sql_query_konto: ' + err.message);
                          resolve(-1);
                      }
                  
                      rows.forEach((row) => 
                      {
                         options_konto += '<option value="'+row.uid+'">'+row.bezeichnung+'</option>'                          
                      })        

                  
                      db.all(sql_query_konto2, [], (err, rows) => 
                      {  
                        if (err)
                        {
                            console.log('error in sql_query_konto2: ' + err.message);
                            resolve(-1);
                        }

                        rows.forEach((row) => 
                        {
                           options_konto2 += '<option value="'+row.uid+'">'+row.bezeichnung+'</option>'                          
                        })  

                        // muss im letzten db.all sein falls mehrere nötig sind.. options_* nicht mehr verfügbar (undefined)
                        createForm(o_dokument, options_dokumentenart, options_kontakt, options_belegkreis, options_kostenstellen, options_konto, options_konto2)    
                      })


                  })


              })

            })

            
        })

    })    

}






var bData; // blob data for sql insert
var filetype; // file type for sql insert
var filepath; // file path for sql insert
var filesize; // file size for sql insert
var filename; // file size for sql insert

jQuery(document).ready(function($)
{
  // wird beim Start vom Program ausgeführt -->  Sollte alle 30Sek refreshen
  

    var sql_insert_fields = "";
    var sql_placeholder = "";
    var j = 0;

    refreshSelects()  
    
    $(".edit_form .wrap-collabsible .lbl-toggle").on('click',function(e) 
    { 
       var el = $(this).parent().find(".collapsible-content")
       var max_height = el.css("max-height")

       e.preventDefault()
       e.stopPropagation()  
       console.log('wrap-collabsible')       

       console.log('max_height: ' + max_height)

       if (max_height != "0px")
       {
          el.css("max-height","0px")
       }
       else
       {
          el.css("max-height","unset")
       }
       

    });  

    $(document).on('click','#addDokument', function (event)     
    {     
        let form_data_bk = new Array()
        let form_data = new Array()

        if (!validateInput())
          return

          addBelegkreisPositionDB().then(function(rc_addBelegkreisPosiitonDB)
          {                        
              getLastInsertedUID().then(function(rc_lastUID)
              {                              
                sql_insert_fields = "";
                sql_placeholder = "";
                j = 0;
        
                 $.each(o_dokument, function(i,v) {
        
                    console.log(i + ' ' + v.value + ' ' + v.type)
        
                    if (i != 'uid')
                    {            
                        var val = $('#edit_dokument #' + i).val();
        
                        switch(i)
                        {
                            case 'blob_doc': form_data.push(bData); break;
                            case 'blob_name': form_data.push(filename); break;
                            case 'blob_type': form_data.push(filetype); break;
                            case 'blob_path': form_data.push(filepath); break;
                            case 'blob_size': form_data.push(filesize); break;
        
                            case 'kz_video':
                              if ($('#kz_video').prop('checked') == true)
                              {
                                val = 1
                              }
                              else
                              {
                                val = 0
                              }
                              form_data.push(val)
                            break;
        
                            case 'fk_dokumentenart_uid': 
                              val = $('.select-dokumentenart').val()
                              form_data.push(val)
                              break;
        
                            case 'fk_kontakt_uid': 
                              val = $('.select-kontakt').val()
                              form_data.push(val)
                              break;      
                              
                            case 'fk_belegkreis_uid': 
                              val = $('.select-belegkreis').val()
                              form_data.push(val)
                              break;                         

                            case 'fk_kostenstelle_uid': 
                              val = $('.select-kostenstellen').val()
                              form_data.push(val)
                              break;

                            case 'fk_konto_uid': 
                              val = $('.select-konto').val()
                              form_data.push(val)
                              break;          
                              
                            case 'fk_konto2_uid': 
                              val = $('.select-konto2').val()
                              form_data.push(val)
                              break;                                  
                            
        
                            default: form_data.push(val); break;                    
                        }
        
                        console.log('value for '+ i +': ' + val);
        
        
                        // create insert string for statement
                        sql_insert_fields = sql_insert_fields + i;
                        sql_placeholder = sql_placeholder + '?';
        
                        if (j>0)
                        {
                            sql_insert_fields = sql_insert_fields + ', ';
                            sql_placeholder = sql_placeholder + ', ';
                        }
                    }   
            
                    j=j+1;
                })      

                form_data.push(rc_lastUID)

                // sql_insert_fields = sql_insert_fields.substring(0,sql_insert_fields.length-2)
                // sql_placeholder = sql_placeholder.substring(0,sql_placeholder.length-2)     

                sql_insert_fields = sql_insert_fields + 'fk_belegkreis_position_uid';
                sql_placeholder = sql_placeholder + '?';                

                var v_konto = form_data[10]
                var v_kostenstelle = form_data[11]

                addDoumentDB(sql_insert_fields, sql_placeholder, form_data).then(function(rc_addDocumentDB)
                {                  
                  // wenn beide befüllt soll eine automatische Position erstellt werden
                  if (v_konto != -1 && v_kostenstelle != -1)
                  {
                    console.log('Automatische Position wird erstellt...')
                    getLastInsertedUID().then(function(rc_lastDokUID)
                    {                 
                      addDocumentPositionDB(rc_lastDokUID).then(function(rc_addDocumentPositionDB)
                      {                     
                        
    
                      })
  
                    })

                  }
                  else
                  {
                    console.log('Keine Automatische Position')
                    
                  }


                
                })

                
              })

              console.log('Position added (promise)')                                           
          },
          function (err){
            //alert(0)                                
            console.log('error in addDocumentPositionDB')                                           
          });    
        

        /*************************************************************************************************/

        event.stopPropagation();
        event.preventDefault();             

        console.log('--dokumentWindows ipcMain.send draw')
        ipcRenderer.send('dokumentWindow-drawTable','');
    });





    $(document).on('click','#saveDokument', function (event)     
    {    
      let form_data = new Array();

      sql_update_fields = "";
      sql_placeholder = "";
      j = 0;
      var uid = 0

       $.each(o_dokument, function(i,v) {

          console.log(i + ' ' + v.value + ' ' + v.type)

          if (i != 'uid')
          {            
              var val = $('#edit_dokument #' + i).val();

              switch(i)
              {
                  case 'blob_doc': form_data.push(bData); break;
                  case 'blob_name': form_data.push(filename); break;
                  case 'blob_type': form_data.push(filetype); break;
                  case 'blob_path': form_data.push(filepath); break;
                  case 'blob_size': form_data.push(filesize); break;

                  case 'kz_video':
                    if ($('#kz_video').prop('checked') == true)
                    {
                      val = 1
                    }
                    else
                    {
                      val = 0
                    }
                    form_data.push(val)
                  break;

                  case 'fk_dokumentenart_uid': 
                    val = $('.select-dokumentenart').val()
                    form_data.push(val)
                    break;

                  case 'fk_kostenstelle_uid': 
                    val = $('.select-kostenstellen').val()
                    //alert(val)
                    form_data.push(val)
                    break;    
                    
                  case 'fk_konto_uid': 
                    val = $('.select-konto').val()
                    //alert(val)
                    form_data.push(val)
                    break;              
                    
                  case 'fk_konto2_uid': 
                    val = $('.select-konto2').val()
                    //alert(val)
                    form_data.push(val)
                    break;                      

                  case 'fk_kontakt_uid': 
                    val = $('.select-kontakt').val()
                    form_data.push(val)
                    break;          
                    
                  case 'fk_belegkreis_uid': 
                    val = $('.select-belegkreis').val()
                    form_data.push(val)
                    break;                        

                  default: form_data.push(val); break;                    
              }

              console.log('value for '+ i +': ' + val);

              sql_update_fields = sql_update_fields + i + ' = ?, ';     
              sql_placeholder = sql_placeholder + '?';

          }   
          else
          {
            console.log('!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!UIDvalue for uid ' + v.value);
            uid = v.value
            console.log('!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!UIDvalue for uid ' + uid);
          }
  
          j=j+1;
      })      

      sql_update_fields = sql_update_fields.substring(0,sql_update_fields.length-2);
         
      //console.log('form_data: ' + form_data);

      saveDoumentDB(uid, sql_update_fields, form_data).then(function(rc_saveDokumentDB)
      {  
        console.log('Document saved...')

      })

      // sql_query = 'UPDATE dokument SET ' + sql_update_fields + ' WHERE uid = ' + uid;         
      // console.log('sql_query: ' + sql_query);

      // db.run(sql_query, form_data, function(err)
      // {
      //     if (err)
      //     {
      //         console.log('error in updateDokument: ' + err.message);
      //         return;
      //     }

      //     console.log('DOKUMENT GESPEICHERT!')
      // });

      event.stopPropagation();
      event.preventDefault();             

      console.log('--dokumentWindows ipcMain.send draw')
      ipcRenderer.send('dokumentWindow-drawTable','');
    })


});