window.$ = window.jQuery = require('../../js/jquery.min.js');

console.log('init dokument_addPosWindow...');

const {ipcRenderer, ipcMain} = require('electron')

var app = require('@electron/remote'); 
var dialog = app.dialog;
var fs = require('fs');


require('../../js/menu')
require('../../js/ipc')
require('../objects/dokument_position');

var DateTimePicker = require('../../js/date-time-picker.min.js')

var connectToDB = require('../../js/modules/db/db');
console.log('1 connectToDB 3')
var db = connectToDB();

var windowTitle = $('#edit_sidebar .inner h2');

var o_dokument_position = initDokument_Position()

var G_fk_dokument_uid
var G_dokument_position_uid

function pad (str, max) {
  str = str.toString();
  return str.length < max ? pad("0" + str, max) : str;
}


ipcRenderer.on('empty-input-fields-dokument-position', (event, arg) => 
{
    var last_uid
    var formDiv = $('#edit_position .inner');
    console.log('dokument_addPosWindow.js ---- ipc.ON empty-input-fields-dokument-position');

    // get last number cast to int
    var sql = "select IFNULL(MAX(CAST(substr(FORTL_NUMMER,4,4) as INTEGER)),0) LAST_UID from v_dokument_positionen WHERE FK_DOKUMENT_UID = " + arg

    console.log('sql: ' + sql)

    db.all(sql, [], (err, rows) => 
    {            
        if (err)
        {
            console.log('error in sql_query_material: ' + err.message);
            resolve(-1);
        }    

        var fortlNummer = "";
        var year = new Date().getFullYear().toString().substr(2,2)
        last_uid = rows[0].LAST_UID + 1
        fortlNummer = year + "_" + pad(last_uid,4)
        console.log('fortlNummer: ' + fortlNummer)
        $("#fortl_nummer").val(fortlNummer)
    })



    console.log('SETTING POSITION DOKUMENT_UID: ' + arg)
    o_dokument_position.uid = arg;

    console.log('show addbtn');
    console.log('hide savebtn');
    $('#addPosition').show();
    $('#savePosition').hide();
        
    windowTitle.html('Position hinzufügen');

    $("#edit_position .inner .edit_position_field").each(function() {

        if ($(this).attr('id') != "fortl_nummer")
        {
           $(this).val("");
        }

    })

    $('.select-material').select2()
    $('.select-status').select2()
    $('.select-kontakt-pruefer').select2()
    $('.select-konto').select2()
    $('.select-konto2').select2()
    $('.select-kostenstellen').select2()

    var $kostenstelleSelect = $(".select-kostenstellen")
    var $kontoSelect = $(".select-konto")
    var $kontoSelect2 = $(".select-konto2")

    $kostenstelleSelect.val(-1).trigger('change')
    $kontoSelect.val(-1).trigger('change')
    $kontoSelect2.val(-1).trigger('change')    

})

ipcRenderer.on('fill-input-fields-dokument-posiiton', (event, arg) => 
{
    // arg = row    
    console.log('dokumentWindows.js ---- ipc.ON fill-input-fields-dokument-position');
    console.log('arg[0]: ' + arg[0].UID);
    o_dokument_position.uid = arg[0].UID
    G_dokument_position_uid = arg[0].UID
    //o_dokument_posiiton.fk_dokument_uid.value = arg[0].FK_DOKUMENT_UID

    console.log('hide addbtn');
    console.log('show savebtn');    
    $('#addPosition').hide();
    $('#savePosition').show();

    windowTitle.html('Position: ' + arg[0].UID + ' bearbeiten');

    var tmp
    var val

    $.each(o_dokument_position, function(i,v) {

        console.log(i + ' ' + v.value + ' ' + v.type)
  
        tmp = ""
        val = ""
  
        if (i != 'uid')
        {
          tmp = $('#'+i);
  
          switch (i)
          {
            case 'fortl_nummer': val = arg[0].FORTL_NUMMER; tmp.val(val); break;
            case 'bezeichnung': val = arg[0].BEZEICHNUNG; tmp.val(val); break;
            case 'standort': val = arg[0].STANDORT; tmp.val(val); break;

            case 'fk_kontakt_pruefer_uid':
              val = arg[0].FK_KONTAKT_PRUEFER_UID              
              console.log('FK_KONTAKT_PRUEFER_UID: ' + arg[0].FK_KONTAKT_PRUEFER_UID);
              $('.select-kontakt-pruefer').val(val); 
              $('.select-kontakt-pruefer').trigger('change')  
              break;

            case 'fk_status_uid': 
              val = arg[0].FK_STATUS_UID              
              console.log('FK_STATUS_UID: ' + arg[0].FK_STATUS_UID);
              $('.select-status').val(val); 
              $('.select-status').trigger('change')              
              break;

            case 'fk_dokument_uid': 
              val = arg[0].FK_DOKUMENT_UID
              G_fk_dokument_uid = val
              console.log('FK_DOKUMENT_UID: ' + arg[0].FK_DOKUMENT_UID);
            break;
  
            case 'fk_material_uid':
              val = arg[0].FK_MATERIAL_UID; 
              console.log('FK_MATERIAL_UID: ' + arg[0].FK_MATERIAL_UID);
              $('.select-material').val(val); 
              $('.select-material').trigger('change')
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


            case 'betrag': val = arg[0].BETRAG; tmp.val(val); break;
            case 'kostenstelle': val = arg[0].KOSTENSTELLE; tmp.val(val); break;
            case 'lebensdauer': val = arg[0].LEBENSDAUER; tmp.val(val); break;
            case 'komission': val = arg[0].KOMISSION; tmp.val(val); break;
            case 'sonstiges': val = arg[0].SONSTIGES; tmp.val(val); break;
            case 'material_menge': val = arg[0].MATERIAL_MENGE; tmp.val(val); break;
  
            default:                 
              break;
  
          }
  
        }
  
      })
  
      $('.select-material').select2()
      $('.select-status').select2()
      $('.select-kontakt-pruefer').select2()
      $('.select-konto').select2()
      $('.select-konto2').select2()
      $('.select-kostenstellen').select2()      
})


function createForm(p_obj, p_materialen, p_status, p_kontakt_pruefer, p_kostenstellen, p_konto, p_konto2)
{
    console.log('---CREATE FORM----');

    var formDiv = $('#edit_position .inner');
    var v_field;
    
    $.each(p_obj, function(i,v) {

        console.log(i + ' ' + v.value + ' ' + v.type)

        v_field = ""
        if (i != 'uid')
        {
            var str_input; 

            switch (i)
            {
              case 'fortl_nummer': str_input = '<input type="'+v.type+'" class="form-control edit_position_field" id="'+i+'" name="'+i+'" disabled/>' 
                break;

              case 'betrag': str_input = '<input type="number" min="0" step="0.01" data-number-to-fixed="2" class="form-control edit_position_field" id="'+i+'" name="'+i+'" />'
                break;

              default: str_input = '<input type="'+v.type+'" class="form-control edit_position_field" id="'+i+'" name="'+i+'" />' 
                break;
            }


            switch(v.type)
            {
                case "date": 
                case "text":
                case "currency": 
                case "checkbox":
                case "number":
                        
                    v_field = '<div class="form-group field">' +
                                 '<label for="'+i+'">'+v.label+'</label>' +
                                 str_input + 
                               '</div>'              
                  break;

                case "date": 
                  break;                              

                case "fk_kontakt_pruefer":

                  v_field = '<div class="form-group field">' +
                              '<label for="'+i+'">'+v.label+'</label>' +
                              '<select class="form-control select-kontakt-pruefer" name="state">' +
                                p_kontakt_pruefer
                              '</select>' +
                            '</div>'  

                  break;

                case "fk_status":

                    v_field = '<div class="form-group field">' +
                                '<label for="'+i+'">'+v.label+'</label>' +
                                '<select class="form-control select-status" name="state">' +
                                 p_status + 
                                '</select>' +
                              '</div>'  
  
                    break;

                case "fk_material":

                  v_field = '<div class="form-group field">' +
                              '<label for="'+i+'">'+v.label+'</label>' +
                              '<select class="form-control select-material" name="state">' +
                               p_materialen + 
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
                                  p_konto +
                                '</select>' +
                              '</div>'  
  
                  break;                    


                  case "fk_konto2":

                    v_field = '<div class="form-group field">' +
                                '<label for="'+i+'">'+v.label+'</label>' +
                                '<select class="form-control select-konto2" name="state">' +
                                  p_konto2 +
                                '</select>' +
                              '</div>'  
  
                  break;          

                case "fk_dokument":
                  '<div class="form-group field">' +
                    '<label for="'+i+'">'+v.label+'</label>' +
                    '<input type="'+v.type+'" class="form-control edit_position_field" id="'+i+'" name="'+i+'" disabled/>' + 
                  '</div>' 
                  break;

                case "fk_keyvalue":
                  break;

            }



            //console.log('F ' + v_field);

            formDiv.append(v_field);
        }

    })

}

function validateInput()
{
  var rc = true;

  if ($('.select-material').val() == -1 && $('#bezeichnung').val() == '')
  {
    alert('Bitte zumindest ein Material auswählen oder eine Bezeichnung eingeben!')
    rc = false
  }

  return rc
}



jQuery(document).ready(function($)
{
    var options_material = ""    
    var sql_query_material = "select UID, ARTIKELNAME from material union select -1, 'Kein Material ausgewählt'"

    var options_status = ""
    var sql_query_status = "select uid, bezeichnung from _stamm_dokumentenpositionstatus"

    var options_kontakt_pruefer = ""
    var sql_query_kontakt_pruefer = "select UID, GOOGLE_GUID, KUNDENNUMMER, ORGANISATION, NAME from v_kontakte union select -1 UID, '' GOOGLE_GUID, '' KUNDENNUMMER, '' ORGANISATION, '--- Kein Kontakt ---'"

    var options_kostenstellen = ""
    var options_konto = ""
    var options_konto2 = ""

    var sql_query_kostenstellen = "SELECT uid, bezeichnung FROM _stamm_kostenstelle union select -1 uid, '--- Keine Kostenstelle ---' bezeichnung"
    var sql_query_konto = "SELECT * FROM _stamm_konto union select -1 uid, '--- Kein Konto ---' bezeichnung"
    var sql_query_konto2 = "SELECT * FROM _stamm_konto2 union select -1 uid, '--- Kein Konto ---' bezeichnung"    

    db.all(sql_query_material, [], (err, rows) => 
    {            
        if (err)
        {
            console.log('error in sql_query_material: ' + err.message);
            resolve(-1);
        }
        
        rows.forEach((row) => 
        {
            options_material += '<option value="'+row.UID+'">'+row.ARTIKELNAME+'</option>'                          
        })

        db.all(sql_query_status, [], (err, rows) =>
        {
            if (err)
            {
                console.log('error in sql_query_status: ' + err.message);
                resolve(-1);
            }

            rows.forEach((row) => 
            {
                options_status += '<option value="'+row.uid+'">'+row.bezeichnung+'</option>'                          
            })

            db.all(sql_query_kontakt_pruefer, [], (err, rows) => 
            {            
                if (err)
                {
                    console.log('error in sql_query_kontakt_pruefer: ' + err.message);
                    resolve(-1);
                }
                                
                rows.forEach((row) => 
                {
                  options_kontakt_pruefer += '<option value="'+row.UID+'">'+row.NAME+' (GUID: '+ row.GOOGLE_GUID + ' KN: '+ row.KUNDENNUMMER + ' ORG: '+ row.ORGANISATION +') </option>' 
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
                            createForm(o_dokument_position, options_material, options_status, options_kontakt_pruefer, options_kostenstellen, options_konto, options_konto2)                            
                        })
                        
                    })
                    
                })
    
                
            })
            
        })
        
    })



    $(document).on('click','#addPosition', function (event)     
    {     
        if (!validateInput()) return

        let form_data = new Array();
        
        sql_insert_fields = "";
        sql_placeholder = "";
        j = 0;
        addField = false
        p_uid = ""

         $.each(o_dokument_position, function(i,v) {

            console.log(i + ' ' + v.value + ' ' + v.type)

            if (i != 'uid')
            {            
                var val = $('#edit_position #' + i).val();

                addField = true
                switch(i)
                {
                    // just for the view
                    case 'status_name':
                    case 'pruefer_name':
                    case 'material_name': addField = false
                      break;
                  
                    case 'fk_kontakt_pruefer_uid': 
                        val = $('.select-kontakt-pruefer').val()
                        form_data.push(val)
                      break;                           

                    case 'fk_status_uid':
                        val = $('.select-status').val()
                        form_data.push(val)                      
                      break;

                    case 'fk_dokument_uid':
                      val = o_dokument_position.uid
                      form_data.push(val)
                      break;

                    case 'fk_material_uid': 
                      val = $('.select-material').val()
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
                if (addField)
                {
                  sql_insert_fields = sql_insert_fields + i;
                  sql_placeholder = sql_placeholder + '?';

                  if (j>0)
                  {
                      sql_insert_fields = sql_insert_fields + ', ';
                      sql_placeholder = sql_placeholder + ', ';
                  }
                }
            }   
    
            j=j+1;
        })      

        sql_insert_fields = sql_insert_fields.substring(0,sql_insert_fields.length-2)
        sql_placeholder = sql_placeholder.substring(0,sql_placeholder.length-2)  

        console.log('sqlINSERT: ' + sql_insert_fields);
        console.log('form_data: ' + form_data);
        
        sql_query = 'INSERT INTO dokument_position (' + sql_insert_fields + ') VALUES (' + sql_placeholder +')';

        //sql_data = getValueObject(form_data);    

        db.run(sql_query, form_data, function(err)
        {
            if (err)
            {
                console.log('error in createDokumentPosition: ' + err.message);
                return;
            }

            //alert('DOKUMENT_POSITION ERSTELLT!');
        });

        event.stopPropagation();
        event.preventDefault();             

        console.log('--dokument_addPosWindows ipcMain.send draw' + o_dokument_position.uid)        
        ipcRenderer.send('dokument_addPosWindow-drawTable',o_dokument_position.uid);

    });    

    $(document).on('click','#savePosition', function (event)     
    {    
      if (!validateInput()) return

      let form_data = new Array();

      sql_update_fields = "";
      sql_placeholder = "";
      j = 0;
      addField = false
      p_uid = ""
      p_dokument_uid = ""

       $.each(o_dokument_position, function(i,v) {

          console.log(i + ' ' + v.value + ' ' + v.type)

          if (i != 'uid')
          {            
              var val = $('#edit_position #' + i).val();

              addField = true
              switch(i)
              {
                  case 'status_name':
                  case 'pruefer_name':                
                  case 'material_name': addField = false
                    break;

                  case 'fk_kontakt_pruefer_uid': 
                        val = $('.select-kontakt-pruefer').val()
                        form_data.push(val)
                    break;                        

                  case 'pruefer_name':
                    addField = false
                    break;

                  case 'fk_status_uid':
                        val = $('.select-status').val()
                        form_data.push(val)                      
                    break;

                  case 'fk_dokument_uid':                                                            
                    addField = false
                    break;

                  case 'fk_material_uid': 
                    val = $('.select-material').val()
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

              if (addField)
              {
                 sql_update_fields = sql_update_fields + i + ' = ?, ';     
                 sql_placeholder = sql_placeholder + '?';
              }

          }   
  
          j=j+1;
      })      

      sql_update_fields = sql_update_fields.substring(0,sql_update_fields.length-2);
         
      //console.log('form_data: ' + form_data);

      sql_query = 'UPDATE dokument_position SET ' + sql_update_fields + ' WHERE uid = ' + G_dokument_position_uid         
      console.log('sql_query: ' + sql_query);

      db.run(sql_query, form_data, function(err)
      {
          if (err)
          {
              console.log('error in updatePosition: ' + err.message);
              return;
          }

          //alert('POSITION GESPEICHERT!');
      });

      event.stopPropagation();
      event.preventDefault();             

      console.log('--dokumentWindows ipcMain.send draw')
      ipcRenderer.send('dokument_addPosWindow-drawTable',G_fk_dokument_uid)
    })    
    
})