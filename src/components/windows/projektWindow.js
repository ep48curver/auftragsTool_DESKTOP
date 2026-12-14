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
const ExcelJS = require('exceljs')

var _filepath = "C:\\Software\\"

console.log('__dirname: ' + __dirname)
laufwerksBuchstabe = __dirname.substring(0,1)
console.log('laufwerksBuchstabe: ' + laufwerksBuchstabe)

_filepath = laufwerksBuchstabe + ":\\Software\\"
console.log('_filepath: ' + _filepath)



var app = require('@electron/remote'); 
var dialog = app.dialog;
var fs = require('fs');


// Importing BrowserWindow from Main
const BrowserWindow = app.BrowserWindow;


require('../../js/menu')
require('../../js/ipc')
require('../objects/projekt');
require('../../js/modules/dateFunctions')
//require('../../js/modules/excelFunctions')

var connectToDB = require('../../js/modules/db/db');
var db = connectToDB();
console.log('1 connectToDB 24')

var windowTitle = $('#edit_sidebar .inner h2');

var _projekt = initProjekt()


ipcRenderer.on('empty-input-fields-projekt', (event, arg) => 
{
    console.log('projektWindow.js ---- ipc.ON empty-input-fields-projekt');

    emptyFields()
    
    $('#saveProjekt').hide()
    $('#addProjekt').show()
        
}); // empty-input-fields
  
function emptyFields()
{

    var d = new Date();

    var month = d.getMonth()+1
    var day = d.getDate()
    var year = d.getFullYear()
    
    var output = d.getFullYear() + '-' +
        (month<10 ? '0' : '') + month + '-' +
        (day<10 ? '0' : '') + day;

    console.log(d)
    console.log(year)
    console.log(month)
    console.log(day)

    // var rows = sqliteSYNC.run("SELECT SUBSTR('000' || CAST (IFNULL(MAX(P1_NUMMER),0)+1 as text), -4, 4) max_projektNummer FROM projekt WHERE P0_JAHR = 2022")
      
    // if (rows.length == 0)
    // {
    //    alert('Fehler!')
    // }
    // else
    // {
    //     console.log(rows[0].max_projektNummer)
        
    //     projektNum = String(year).substring(2,4) + String(rows[0].max_projektNummer)
    // }       

    projektNum = String(year).substring(2,4) + 'xxxx'

    $(".edit_projektnummer_field").val(projektNum)

    $(".edit_projektart_select").select2()

    emptySelect('.edit_projektart_select')

    fillSelect('.edit_projektart_select','v_ddl_projektarten','Projektart auswählen...')  

    $(".edit_projektart_select").val(-1).trigger('change')

    $(".edit_projektbezeichnung_field").val("")
}


function fillFilterGroup()
{
    // get all options

    oldOptions = $('input[type=radio][name=projektArt]')
    fieldSet = $('#filterProjekteRadioGroup')

    let sql = 'SELECT -1 as uid, "' + firstRowText + '" as bezeichnung UNION SELECT uid, bezeichnung FROM ' + targetTable

    db.all(sql, [], (err, rows) => 
    {
        if (err) 
        {
          console.log('DB Fehler: ' + err);
          throw err;
        }

        rows.forEach((row) => 
        {  
            //console.log('inner row: ' + row.uid)
            t_sel.append($('<option value='+ row.uid +'/>').text(row.bezeichnung));
        });        

    });    

}

function fillSelect(targetSelect, targetTable, firstRowText)
{
    var t_sel = $(targetSelect);

    let sql = 'SELECT -1 as uid, "' + firstRowText + '" as bezeichnung UNION SELECT uid, bezeichnung FROM ' + targetTable;
    
    db.all(sql, [], (err, rows) => 
    {
        if (err) 
        {
          console.log('DB Fehler: ' + err);
          throw err;
        }

        rows.forEach((row) => 
        {  
            //console.log('inner row: ' + row.uid)
            t_sel.append($('<option value='+ row.uid +'/>').text(row.bezeichnung));
        });        

    });    
}

function emptySelect(p_selectID)
{
    $(p_selectID).empty()    
}

function addProjekt()
{
    console.log('addProjekt...')

    var projektArtSelect = $(".edit_projektart_select")

    // wurde schon in emptyFields gesetzt
    //_projekt.projektnummer.value = 

    _projekt.p0_jahr.value = '20' + String($(".edit_projektnummer_field").val()).substring(0,2) 
    _projekt.p1_nummer.value = String($(".edit_projektnummer_field").val()).substring(2,6)
    _projekt.p2_art.value = projektArtSelect.val()
    _projekt.projektbezeichnung.value = $(".edit_projektbezeichnung_field").val()

    var rows = sqliteSYNC.run("SELECT kuerzel FROM _stamm_projektarten WHERE UID = ?",[_projekt.p2_art.value])
  
    if (rows.length == 0)
    {
      // console.log('Contact with GOOGLE_GUID NOT FOUND')
      rowStatus = -1
    }
    else
    {
        _vkuerzel = rows[0].KUERZEL
        
    }   

    console.log(_projekt)

    projekt_sql = "INSERT INTO projekt (PROJEKTNUMMER,P0_JAHR,P1_NUMMER,P2_ART,PROJEKTBEZEICHNUNG,EXCELFILENAME) VALUES(?,?,?,?,?,?)"

    var id_rows_projekt = -1
    sqliteSYNC.connect(dbPath)
    id_rows_projekt = sqliteSYNC.run(projekt_sql,[_projekt.projektnummer.value,_projekt.p0_jahr.value,_projekt.p1_nummer.value,_projekt.p2_art.value,_projekt.projektbezeichnung.value,''])

    console.log('projekt angelegt: ' + id_rows_projekt)

    p_folderName = _vkuerzel + ' ' +_projekt.projektnummer.value + ' (' + _projekt.projektbezeichnung.value + ')'
    createFileStructureProjekt(p_folderName)

    console.log('projektordner angelegt: ' + p_folderName)

    createNewProjektExcel(_projekt.projektnummer.value, _projekt.projektbezeichnung.value, _vkuerzel)

    ipcRenderer.send('projektWindow-drawTable',[ id_rows_projekt ])
}


function createDirectory(dirPath)
{
    if (!fs.existsSync(dirPath))
    {
        fs.mkdirSync(dirPath)
    }    
}

function createFileStructureProjekt(folderName)
{
    main_dir = _filepath + "ProjektData\\"+folderName
    pdf_dir = _filepath + "ProjektData\\"+folderName+"\\PDF"
    images_dir = _filepath + "ProjektData\\"+folderName+"\\Bilder"
    rechnungen_dir = _filepath + "ProjektData\\"+folderName+"\\Rechnungen"
    sonstiges_dir = _filepath + "ProjektData\\"+folderName+"\\Sonstiges"
    mails_dir = _filepath + "ProjektData\\"+folderName+"\\Mails"
    verwaltungs_dir = _filepath + "ProjektData\\"+folderName+"\\Verwaltung"

    createDirectory(main_dir)
    createDirectory(pdf_dir)
    createDirectory(images_dir)
    createDirectory(rechnungen_dir)
    createDirectory(sonstiges_dir)
    createDirectory(mails_dir)
    createDirectory(verwaltungs_dir)
}

function createNewProjektExcel(p_projektNummer, p_projektBezeichnung, p_projektKuerzel)
{
    fPath = p_projektKuerzel + ' ' + p_projektNummer + ' (' + p_projektBezeichnung + ')'

    //alert('create: ' + p_kvNummer)
    new_filename = p_projektKuerzel + '_' + p_projektNummer + '__(' + p_projektBezeichnung + ')'

    fs.copyFile(_filepath + 'Projektvorlage.xlsx', _filepath + 'ProjektData\\' + fPath + '\\Verwaltung\\' + new_filename+'.xlsx', (err) => 
    {
        if (err) throw err;
        console.log('Projektvorlage kopiert: ' + new_filename);        
    });
}





jQuery(document).ready(function($)
{


    $(document).on('click','#addProjekt', function (event) 
    {
        p = $('#projektart').val()

        if (p == -1)
        {
            alert('Sie müssen eine Projektart auswählen!')
        }
        else
        {
            addProjekt()
        }
    })

    $(document).on('click','#saveProjekt', function (event) 
    {
        alert('saveProjekt')
    })

    $(document).on('click','#close-me-button-projekt', function (event) 
    {        
        event.stopImmediatePropagation()
        event.preventDefault()

        ipcRenderer.send('close-projekt-window','')
    })

    $('.edit_projektart_select').on('change', function (e) 
    {
        p_uid = $('.edit_projektart_select').val()
        var d = new Date();
        var year = d.getFullYear()

        if (p_uid == -1 || p_uid == null)
        {
            projektNum = String(year).substring(2,4) + 'xxxx'
            $(".edit_projektnummer_field").val(projektNum)
        }
        else
        {
            var rows = sqliteSYNC.run("SELECT SUBSTR('000' || CAST (IFNULL(MAX(P1_NUMMER),0)+1 as text), -4, 4) max_projektNummer FROM projekt WHERE P0_JAHR = ? AND P2_ART = ?",[year,p_uid])
        
            if (rows.length == 0)
            {
                alert('Fehler!')
            }
            else
            {
                console.log(rows[0].max_projektNummer)
                
                projektNum = String(year).substring(2,4) + String(rows[0].max_projektNummer)
                $(".edit_projektnummer_field").val(projektNum)

                _projekt.projektnummer.value = projektNum
            }       

        }

        
    });
})