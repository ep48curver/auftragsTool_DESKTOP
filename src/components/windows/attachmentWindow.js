window.$ = window.jQuery = require('../../js/jquery.min.js');

console.log('init dokumentWindow...');

const {ipcRenderer, ipcMain} = require('electron')

var app = require('@electron/remote'); 
var dialog = app.dialog;
var fs = require('fs');
var fs_e = require('fs-extra');

require('../../js/menu')
require('../../js/ipc')

var DateTimePicker = require('../../js/date-time-picker.min.js')

var connectToDB = require('../../js/modules/db/db');

console.log('1 connectToDB 2')
var db = connectToDB();


require('../objects/dokument');

var o_dokument = initDokument();

ipcRenderer.on('open-blob-file', (event, arg) => 
{
    console.log('attachmentWindows.js IPC.ON arg: ' + arg[0].UID);
    console.log('blob_name: ' + arg[0].BLOB_NAME);

    container = $('#show_attachment');

    switch(arg[0].BLOB_TYPE)
    {
        case "image/jpeg":
        case "image/png":
        case "image/gif":
            var imgBlob = new Blob([arg[0].BLOB_DOC], { type: `image/jpeg` })  
            var url = URL.createObjectURL(imgBlob);
            var img = new Image();
            img.src = url;

            container.empty();
            container.append(img);
        break;
            
        
        case "application/pdf":
            var pdfBlob = new Blob([arg[0].BLOB_DOC], { type: `application/pdf` }) 
            var tmpPath = 'c:/tmp/'+arg[0].BLOB_NAME

            let reader = new FileReader()
            reader.onload = function() 
            {
                if (reader.readyState == 2)
                {
                    var buffer = new Buffer.from(reader.result);                 
                    fs_e.outputFile(tmpPath,buffer, err => {

                        var pdf = '<iframe src="'+tmpPath+'" type="application/pdf" width="100%" height="100%">' +
                                  '</iframe>';

                        container.empty();
                        container.append(pdf);
                        
                    })
                }
            }
            reader.readAsArrayBuffer(pdfBlob);                        
        break;

        case "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet":
            break;
        

    }

}); 


jQuery(document).ready(function($)
{



});