window.$ = window.jQuery = require('../../js/jquery.min.js');

console.log('init dokument_addPosWindow...');

const {ipcRenderer, ipcMain} = require('electron')

var app = require('electron').remote; 
var dialog = app.dialog;
var fs = require('fs');


require('../../js/menu')
require('../../js/ipc')
require('../objects/dokument_position');

var DateTimePicker = require('../../js/date-time-picker.min.js')

var connectToDB = require('../../js/modules/db/db');
var db = connectToDB();

var windowTitle = $('#edit_sidebar .inner h2');

var o_dokument_position = initDokument_Position()


ipcRenderer.on('empty-input-fields-dokument-position', (event, arg) => 
{
    var formDiv = $('#edit_position .inner');
    console.log('dokument_addPosWindow.js ---- ipc.ON empty-input-fields-dokument-position');

    console.log('SETTING POSITION DOKUMENT_UID: ' + arg)
    o_dokument_position.uid = arg;

    console.log('show addbtn');
    console.log('hide savebtn');
    $('#addPosition').show();
    $('#savePosition').hide();
        
    windowTitle.html('Position hinzufügen');

    $("#edit_position .inner .edit_position_field").each(function() {

        $(this).val("");

    })

    $('.select-material').select2()
})


function createForm(p_obj, p_materialen)
{
    console.log('---CREATE FORM----');

    var formDiv = $('#edit_position .inner');
    var v_field;

    $.each(p_obj, function(i,v) {

        console.log(i + ' ' + v.value + ' ' + v.type)

        if (i != 'uid')
        {
            var str_input; 

            str_input = '<input type="'+v.type+'" class="form-control edit_position_field" id="'+i+'" name="'+i+'" />' 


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
                
                case "fk_material":

                  v_field = '<div class="form-group field">' +
                              '<label for="'+i+'">'+v.label+'</label>' +
                              '<select class="form-control select-material" name="state">' +
                               p_materialen + 
                              '</select>' +
                            '</div>'  

                  break;

                // case "fk_kontakt":

                //     v_field = '<div class="form-group field">' +
                //                 '<label for="'+i+'">'+v.label+'</label>' +
                //                 '<select class="form-control select-kontakt" name="state">' +
                //                   p_kontakte
                //                 '</select>' +
                //               '</div>'  
  
                //   break;                  



            }
            //console.log('F ' + v_field);

            formDiv.append(v_field);
        }

    })

}



jQuery(document).ready(function($)
{
    var options_material = ""    
    var sql_query_material = "select UID, ARTIKELNAME from material union select -1, 'Kein Material ausgewählt'";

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

        createForm(o_dokument_position, options_material)
    })



    $(document).on('click','#addPosition', function (event)     
    {     
        let form_data = new Array();
        
        sql_insert_fields = "";
        sql_placeholder = "";
        j = 0;

         $.each(o_dokument_position, function(i,v) {

            console.log(i + ' ' + v.value + ' ' + v.type)

            if (i != 'uid')
            {            
                var val = $('#edit_position #' + i).val();

                switch(i)
                {
                    // case 'kz_video':
                    //   if ($('#kz_video').prop('checked') == true)
                    //   {
                    //     val = 1
                    //   }
                    //   else
                    //   {
                    //     val = 0
                    //   }
                    //   form_data.push(val)
                    // break;

                    case 'fk_dokument_uid':
                      val = o_dokument_position.uid
                      form_data.push(val)
                      break;

                    case 'fk_material_uid': 
                      val = $('.select-material').val()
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
        
        sql_query = 'INSERT INTO dokument_position (' + sql_insert_fields + ') VALUES (' + sql_placeholder +')';

        //sql_data = getValueObject(form_data);    

        db.run(sql_query, form_data, function(err)
        {
            if (err)
            {
                console.log('error in createDokumentPosition: ' + err.message);
                return;
            }

            alert('DOKUMENT_POSITION ERSTELLT!');
        });

        event.stopPropagation();
        event.preventDefault();             

        //console.log('--dokument_addPosWindows ipcMain.send draw')
        //ipcRenderer.send('dokument_addPosWindow-drawTable','');

    });    
    
})