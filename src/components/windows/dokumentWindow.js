window.$ = window.jQuery = require('../../js/jquery.min.js');

console.log('init dokumentWindow...');

const {ipcRenderer, ipcMain} = require('electron')

var app = require('electron').remote; 
var dialog = app.dialog;
var fs = require('fs');

require('../../js/menu')
require('../../js/ipc')

var DateTimePicker = require('../../js/date-time-picker.min.js')

var connectToDB = require('../../js/modules/db/db');
var db = connectToDB();


require('../objects/dokument');

var o_dokument = initDokument();

createForm(o_dokument);


var windowTitle = $('#edit_sidebar .inner h2');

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


}); // empty-input-fields

ipcRenderer.on('fill-input-fields-dokument', (event, arg) => 
{
    // arg = row    
    console.log('dokumentWindows.js ---- ipc.ON fill-input-fields-dokument');
    console.log('arg[0]: ' + arg[0].UID);

    console.log('hide addbtn');
    console.log('show savebtn');    
    $('#addDokument').hide();
    $('#saveDokument').show();

    windowTitle.html(arg[0].NAME + ' bearbeiten');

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
          case 'blob_doc': break;

          case 'blob_name': val = arg[0].BLOB_NAME; tmp.val(val); break;
          case 'blob_path': val = arg[0].BLOB_PATH; tmp.val(val); break;
          case 'blob_size': val = arg[0].BLOB_SIZE; tmp.val(val); break;
          case 'blob_type': val = arg[0].BLOB_TYPE; tmp.val(val); break;

          case 'name': val = arg[0].NAME; tmp.val(val); break;
          case 'ort': val = arg[0].ORT; tmp.val(val); break;
          case 'anlass': val = arg[0].ANLASS; tmp.val(val); break;

          

          default:                 
            break;

        }

      }

    })
});


function createForm(p_obj)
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
              str_input = '<input type="'+v.type+'" class="form-control edit_dokument_field" id="'+i+'" name="'+i+'" disabled="disabled"/>'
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
                console.log('value for '+ i +': ' + val);

                switch(i)
                {
                    case 'blob_doc': form_data.push(bData); break;
                    case 'blob_name': form_data.push(filename); break;
                    case 'blob_type': form_data.push(filetype); break;
                    case 'blob_path': form_data.push(filepath); break;
                    case 'blob_size': form_data.push(filesize); break;
                    default: form_data.push(val); break;                    
                }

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

    /*
    $(document).on('click','#addFile', function (event)     
    {  

        dialog.showOpenDialog().then((data) => {

            console.log('THEN!!!!: ' + data.filePaths[0]);                    
            path = data.filePaths[0];
        
            if (data === undefined || path == null)
              return;

            $('#dok_pfad').val(path);

            filetype = path.substr(path.length - 3);                        
            filepath = path;
            bData = fs.readFileSync(path);        

        });


    });
    */


});