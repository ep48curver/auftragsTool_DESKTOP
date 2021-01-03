window.$ = window.jQuery = require('../../js/jquery.min.js');

console.log('init dokumentWindow...');

const {ipcRenderer, ipcMain} = require('electron')

var app = require('electron').remote; 
var dialog = app.dialog;
var fs = require('fs');


require('../../js/menu')
require('../../js/ipc')
require('../objects/dokument');

var DateTimePicker = require('../../js/date-time-picker.min.js')

var connectToDB = require('../../js/modules/db/db');
var db = connectToDB();

var windowTitle = $('#edit_sidebar .inner h2');

var o_dokument = initDokument()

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
    var formDiv = $('#edit_dokument .inner');
    console.log('dokumentWindows.js ---- ipc.ON empty-input-fields-dokument');

    console.log('show addbtn');
    console.log('hide savebtn');
    $('#addDokument').show();
    $('#saveDokument').hide();
        
    windowTitle.html('Dokument hinzufügen');

    $("#edit_dokument .inner .edit_dokument_field").each(function() {

        $(this).val("");

    })

    $('.select-dokumentenart').select2()
    $('.select-kontakt').select2()
    $('.select-belegkreis').select2()

    var $kontaktSelect = $(".select-kontakt");
    
    $kontaktSelect.select2();
    
    // $kontaktSelect.on("select2:open", function (e) { console.log("select2:open", e); });
    // $kontaktSelect.on("select2:close", function (e) { console.log("select2:close", e); });
    // $kontaktSelect.on("select2:select", function (e) { console.log("select2:select", e); });
    // $kontaktSelect.on("select2:unselect", function (e) { console.log("select2:unselect", e); });
    
    $kontaktSelect.on("change", function (e) 
    { 
      // Ort von Kontakt übernehmen

      console.log("change")

      $("#ort").val('Ort gesetzt!')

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
});


function createForm(p_obj, p_dokumentarten, p_kontakte, p_belegkreise)
{
    console.log('---CREATE FORM----');

    var formDiv = $('#edit_dokument .inner');
    var v_field;

    v_filedrop = '<div class="drop_document">' +
                            'Dokument hier reinziehen' +       
                            '<input type="file" style="display:none" />' +          
                            '</div>'
    formDiv.append(v_filedrop);     

    $.each(p_obj, function(i,v) {

        console.log(i + ' ' + v.value + ' ' + v.type)

        if (i != 'uid')
        {
            var str_input; 

            if (i.startsWith('blob_'))
            {
              str_input = '<input type="'+v.type+'" class="form-control edit_dokument_field" id="'+i+'" name="'+i+'" disabled="disabled" style="dislay:none"/>'
            }
            else
            {
              str_input = '<input type="'+v.type+'" class="form-control edit_dokument_field" id="'+i+'" name="'+i+'" />' 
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

                case "date": 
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

                  case "fk_belegkreis":

                    v_field = '<div class="form-group field">' +
                                '<label for="'+i+'">'+v.label+'</label>' +
                                '<select class="form-control select-belegkreis" name="state">' +
                                   p_belegkreise +
                                '</select>' +
                              '</div>'  
  
                  break;     



            }

            //console.log('F ' + v_field);

            formDiv.append(v_field);
        }

    })

}

var bData; // blob data for sql insert
var filetype; // file type for sql insert
var filepath; // file path for sql insert
var filesize; // file size for sql insert
var filename; // file size for sql insert

jQuery(document).ready(function($)
{
    var sql_insert_fields = "";
    var sql_placeholder = "";
    var j = 0;

    /***** DOKUMENTARTEN SELECT **************/
    var options_dokumentenart = ""    
    var options_kontakt = ""
    var options_belegkreis = ""

    var sql_query_belegkreis = "SELECT * FROM belegkreis";
    var sql_query_dokumentenart = "SELECT * FROM _stamm_dokumentenart";
    var sql_query_kontakt = "select UID, GOOGLE_GUID, KUNDENNUMMER, ORGANISATION, NAME from v_kontakte union select -1 UID, '' GOOGLE_GUID, '' KUNDENNUMMER, '' ORGANISATION, '--- Kein Kontakt ---'"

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
            rows.forEach((row) => 
            {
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
                // muss im letzten db.all sein falls mehrere nötig sind.. options_* nicht mehr verfügbar (undefined)
                createForm(o_dokument, options_dokumentenart, options_kontakt, options_belegkreis)
            })

            
        })

    })    
    

    

    $(document).on('click','#addDokument', function (event)     
    {     
        let form_data = new Array();
        
        /*      
        if (!validateInputArtikel())
          return;        
          */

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

        sql_insert_fields = sql_insert_fields.substring(0,sql_insert_fields.length-2)
        sql_placeholder = sql_placeholder.substring(0,sql_placeholder.length-2)  

        console.log('sqlINSERT: ' + sql_insert_fields);
        console.log('form_data: ' + form_data);
        
        sql_query = 'INSERT INTO dokument (' + sql_insert_fields + ') VALUES (' + sql_placeholder +')';

        //sql_data = getValueObject(form_data);    

        db.run(sql_query, form_data, function(err)
        {
            if (err)
            {
                console.log('error in createDokument: ' + err.message);
                return;
            }

            alert('DOKUMENT ERSTELLT!');
        });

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

      sql_query = 'UPDATE dokument SET ' + sql_update_fields + ' WHERE uid = ' + uid;         
      console.log('sql_query: ' + sql_query);

      db.run(sql_query, form_data, function(err)
      {
          if (err)
          {
              console.log('error in updateDokument: ' + err.message);
              return;
          }

          alert('DOKUMENT GESPEICHERT!');
      });

      event.stopPropagation();
      event.preventDefault();             

      console.log('--dokumentWindows ipcMain.send draw')
      ipcRenderer.send('dokumentWindow-drawTable','');
    })


});