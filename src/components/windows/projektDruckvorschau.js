window.$ = window.jQuery = require('../../js/jquery.min.js')

const path = require('path')

//              ///
//      _DEV_     ///
//              ///
const dbPath = path.resolve(__dirname, '../../../auftraege.db');

//              ///
//      _BUILD_   ///
//              ///
//const dbPath = path.resolve(__dirname, '../../../../auftraege.db');

var sqliteSYNC = require("../../js/modules/db/native_sqlite_compat.js")
sqliteSYNC.connect(dbPath)

console.log('init projektWindow...');

const {ipcRenderer} = require('electron')

var app = require('@electron/remote'); 
var dialog = app.dialog;
var fs = require('fs');


// Importing BrowserWindow from Main
const BrowserWindow = app.BrowserWindow;


require('../../js/menu')
require('../../js/ipc')
require('../../js/modules/dateFunctions')
//require('../../js/modules/excelFunctions')

var _filepath = "C:\\Software\\"

console.log('__dirname: ' + __dirname)
laufwerksBuchstabe = __dirname.substring(0,1)
console.log('laufwerksBuchstabe: ' + laufwerksBuchstabe)

_filepath = laufwerksBuchstabe + ":\\Software\\"
console.log('_filepath: ' + _filepath)


jQuery(document).ready(function($)
{
    console.log('-- projektDruckvorschau ready')

    $(document).on('click','.buttonPDFPrintContainer',function (event)     
    { 
       let win = BrowserWindow.getFocusedWindow();

    //    kvnummer = $('.print_offert_details_header_kv').text()
    //    kvnummer = String(kvnummer).replace(/\s/g,'').replace(/\//g,'_')
    //    kvfolder = "KV"+String(kvnummer).slice(0,6)

    //    dir = _filepath + "KVData\\"+kvfolder

    //    if (!fs.existsSync(dir))
    //    {
    //        fs.mkdirSync(dir)
    //    }


       let dialogOptions = 
       {
           //Placeholder 1
           title: "Speichern Projektliste",
           
           //Placeholder 2
           defaultPath : _filepath, //+ "KVData\\"+kvfolder+"\\KV"+kvnummer+".pdf",
           
           //Placeholder 4
           buttonLabel : "Save projekt PDF",
           
           //Placeholder 3
           filters :[
           //  {name: 'Images', extensions: ['jpg', 'png', 'gif']},
           //  {name: 'Movies', extensions: ['mkv', 'avi', 'mp4']},
            {name: 'PDF', extensions: ['pdf']},
            {name: 'All Files', extensions: ['*']}
           ]
       }

       dialog.showSaveDialog(win, dialogOptions).then((filename) =>
       {
           alert(filename)
           console.log(filename)

           var pdf_options = {
               marginsType: 1,
               pageSize: 'A4',
               printBackground: true,
               printSelectionOnly: false,
               landscape: false
           }
           
           win.webContents.printToPDF(pdf_options).then(pdfData => 
           {
               pdfBlob = new Blob([new Uint8Array(pdfData, 0, pdfData.length)])

               fs.writeFile(filename.filePath, pdfData, function (err) {
                   if (err) {
                       console.log(err);
                   } else {
                       console.log('PDF Generated Successfully');



                       alert('PDF Generated Successfully')
                   }
               })
           }).catch(error =>
           {
               console.log(error)
           })
       })



       

    })


})