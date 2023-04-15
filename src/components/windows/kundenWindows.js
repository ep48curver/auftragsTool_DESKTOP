window.$ = window.jQuery = require('../../js/jquery.min.js');

console.log('init kundenWindow...');

const {ipcRenderer, ipcMain} = require('electron')

const path = require('path')
const _filepath = "C:\\Software\\"




require('../../js/menu')
require('../../js/ipc')

var DateTimePicker = require('../../js/date-time-picker.min.js')

var sqliteSYNC = require("sqlite-sync")

var connectToDB = require('../../js/modules/db/db');
var db = connectToDB();
var fs = require('fs');

require('../objects/kunde');
require('../objects/adresse');

//              ///
//      _DEV_     ///
//              ///
const dbPath = path.resolve(__dirname, '../../../auftraege.db');

//              ///
//      _BUILD_   ///
//              ///
//const dbPath = path.resolve(__dirname, '../../../../auftraege.db');

sqliteSYNC.connect(dbPath)

var o_kunde = initKunde();
createForm(o_kunde);

var windowTitle = $('#edit_sidebar .inner');

kontaktUID = 0

ipcRenderer.on('empty-input-fields-kunde', (event, arg) => 
{
    console.log('kundenWindows.js ---- ipc.ON empty-input-fields-kunde');

    windowTitle.html('Kunden hinzufügen');
    
    /*
    iF_kz_aktuell.val("");
    */

    $('#addKunde').show();
    $('#saveKunde').hide();


}); // empty-input-fields

ipcRenderer.on('fill-input-fields-kunde', (event, arg) => 
{
    // arg = row    
    console.log('kundenWindows.js ---- ipc.ON fill-input-fields-kunde');
    //console.log('arg[0]: ' + arg[0].UID);

    kontaktUID = arg[0].UID
    windowTitle.html(arg[0].GOOGLE_GUID + ' - ' + arg[0].NACHNAME + ' ' + arg[0].VORNAME);

    $('#add_kontaktAktivitaet').prop('disabled',false) 

    $(".email_row1").css("display","none")
    $(".p_email1_art").empty()
    $(".p_email1_email").empty()
    $(".email_row2").css("display","none")
    $(".p_email2_art").empty()
    $(".p_email2_email").empty()    
    $(".email_row3").css("display","none")
    $(".p_email3_art").empty()
    $(".p_email3_email").empty()    
    $(".email_row4").css("display","none")
    $(".p_email4_art").empty()
    $(".p_email4_email").empty()    

    $(".telefon_row1").css("display","none")
    $(".p_telefon1_art").empty()
    $(".p_telefon1_nummer").empty()
    $(".telefon_row2").css("display","none")
    $(".p_telefon2_art").empty()
    $(".p_telefon2_nummer").empty()    
    $(".telefon_row3").css("display","none")
    $(".p_telefon3_art").empty()
    $(".p_telefon3_nummer").empty()    
    $(".telefon_row4").css("display","none")
    $(".p_telefon4_art").empty()
    $(".p_telefon4_nummer").empty()       

    $(".adresse_row1").css("display","none")
    $(".p_adresse1_art").empty()
    $(".p_adresse1_adresse").empty()    
    
    $(".adresse_row2").css("display","none")
    $(".p_adresse2_art").empty()
    $(".p_adresse2_adresse").empty()    

    $(".adresse_row3").css("display","none")
    $(".p_adresse3_art").empty()
    $(".p_adresse3_adresse").empty()    

    $(".adresse_row4").css("display","none")
    $(".p_adresse4_art").empty()
    $(".p_adresse4_adresse").empty()        

    var arr_arten
    var arr_emails
    var arr_adressen

    var x

    if (arg[0].EMAILS != null)
    {           
        arr_arten  = arg[0].EMAILS_ARTEN.split(",") 
        arr_emails = arg[0].EMAILS.split(",")

        console.log('arten Length: ' + arr_arten.length)
        console.log('Length: ' + arr_emails.length)

        x=1
        for (let e of arr_emails)
        {
            $(".email_row"+x).css("display","block")

            $(".p_email"+x+"_art").append(arr_arten[x-1])
            $(".p_email"+x+"_email").append(arr_emails[x-1])            

            x=x+1
        }

    }

    var arr_tel_arten
    var arr_tel_nummern

    x = 0

    if (arg[0].TELEFONNUMMERN != null)
    {           
        arr_tel_arten  = arg[0].TELEFON_ARTEN.split(",") 
        arr_tel_nummern = arg[0].TELEFONNUMMERN.split(",")

        console.log('arten Length: ' + arr_tel_arten.length)
        console.log('Length: ' + arr_tel_nummern.length)

        x=1
        for (let e of arr_tel_nummern)
        {
            if (arr_tel_nummern[x-1] != "undefined")
            {
                $(".telefon_row"+x).css("display","block")
                $(".p_telefon"+x+"_art").append(arr_tel_arten[x-1])
                $(".p_telefon"+x+"_nummer").append(arr_tel_nummern[x-1])            
            }

            x=x+1
        }

    }    
    


    var arr_adr_arten
    var arr_adr_adressen

    x = 0

    if (arg[0].ADRESSEN != null)
    {           
        arr_adr_arten  = arg[0].ADRESS_ARTEN.split(",") 
        arr_adr_adressen = arg[0].ADRESSEN.split(",")

        console.log('arten Length: ' + arr_adr_arten.length)
        console.log('Length: ' + arr_adr_adressen.length)

        x=1
        for (let e of arr_adr_adressen)
        {
           
            if (arr_adr_adressen[x-1] != "undefined")
            {
                $(".adresse_row"+x).css("display","block")
                $(".p_adresse"+x+"_art").append(arr_adr_arten[x-1])
                $(".p_adresse"+x+"_adresse").append(arr_adr_adressen[x-1])            
            }

            x=x+1
        }

    }   

    kontaktAktivitaetContainer = $('.kontaktAktivitaetenContainer')
    $('.kontaktAktivitaetenRow').remove()

    editKIcon = '<svg class="bi bi-pencil" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"></path><path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"></path></svg>'
    deleteKIcon = '<svg class="bi bi-trash" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"></path><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"></path></svg>'

    var rows_sw = sqliteSYNC.run("SELECT * FROM kontakt_schluesselwort WHERE FK_KONTAKT_UID = ?",[arg[0].UID])
        
    if (rows_sw.length == 0)
    {
        console.log('Keine Schlüssewörter gefunden!')
    }
    else
    {           
    
      for (i = 0; i < rows_sw.length; ++i) 
      {
        console.log('UID: ' + rows_sw[i].UID)
        
        if (rows_sw[i].KZ_HAUPT == 1)
        {
          cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt" checked disabled/>'
        }
        else
        {
          cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt" disabled/>'
        }

        htmlBlockBegin = '<div class="kontaktAktivitaetenRow" id="' + rows_sw[i].UID + '">' 


        htmlBlockBegin += '<div class="kontaktAktivitaetenControlsEdit">' +
                                editKIcon +
                            '</div>' +
                            '<div class="kontaktAktivitaetenControlsDel">' +
                                deleteKIcon +
                            '</div>' +                            
                            '<div class="kontaktAktivitaetenDatum">' +
                                rows_sw[i].DATUM  + 
                            '</div>' +
                            '<div class="kontaktAktivitaetenTitle">' +
                                rows_sw[i].SCHLUESSELWORT  + 
                            '</div>' +
                            '<div class="kontaktAktivitaetenKZHaupt">' +
                                cbHaupt +
                            '</div>' 

        htmlBlockBegin += '</div>'

        kontaktAktivitaetContainer.append(htmlBlockBegin)
      }    
  
    }   









    var tmp
    var val
    
    $.each(o_kunde, function(i,v) {

      //console.log(i + ' ' + v.value + ' ' + v.type)

      tmp = ""
      val = ""

      if (i != 'uid' && i != 'group_membership')
      {
        tmp = $('#'+i);

        switch (i)
        {        
          case 'uid': val = arg[0].UID; tmp.val(val); break;
          case 'google_guid': val = arg[0].GOOGLE_GUID; tmp.val(val); break;
          case 'kundennummer': val = arg[0].KUNDENNUMMER; tmp.val(val); break;
          case 'organisation': val = arg[0].ORGANISATION; tmp.val(val); break;
          case 'name': val = arg[0].NAME; tmp.val(val); break;
          case 'name_prefix': val = arg[0].NAME_PREFIX; tmp.val(val); break;
          case 'vorname': val = arg[0].VORNAME; tmp.val(val); break;
          case 'nachname': val = arg[0].NACHNAME; tmp.val(val); break;
          case 'name_suffix': val = arg[0].NAME_SUFFIX; tmp.val(val); break;
          case 'notizen': val = arg[0].NOTIZEN; tmp.val(val); break;
          case 'group_membership': val = arg[0].GROUP_MEMBERSHIP; tmp.val(val); break;

          default:      
            break;

        }

      }

    })
    
});


function createForm(p_obj)
{
    console.log('---CREATE FORM----');
    console.log(p_obj);

    var formDiv = $('#edit_kunde .inner_formDiv');
    formDiv.empty();
    var v_field;      

    $.each(p_obj, function(i,v) {

        //console.log(i + ' ' + v.value + ' ' + v.type)

        if (i != 'uid' && i != 'group_membership')
        {
            var str_input; 
            v_field = ""

            str_input = '<input type="'+v.type+'" class="form-control edit_kunde_field" id="'+i+'" name="'+i+'" disabled="disabled"/>'

            switch(v.type)
            {
                case "date": 
                case "text":
                case "number": 
                case "checkbox":
                        
                    v_field = '<div class="form-group field">' +
                                 '<div class="row_100">' +
                                    '<label class="kundenFormLabel" for="'+i+'">'+v.label+'</label>' +
                                    str_input + 
                                  '</div>' +
                               '</div>'

                
                break;

                case "datetime": 
                    
                break;



            }

            //console.log('F ' + v_field);

            formDiv.append(v_field);

            console.log('I: ' + i + ' -- value: ' + v.value + ' --type: ' + v.type)
        }

    })




}


function createDirectory(dirPath)
{
    if (!fs.existsSync(dirPath))
    {
        fs.mkdirSync(dirPath)
    }    
}

function createFileStructureKV(folderName)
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



function createALLContactFileStructure()
{
    sql = 'SELECT GOOGLE_GUID, NAME FROM kontakt ORDER BY GOOGLE_GUID ASC'

    db.all(sql, [], (err, rows) => 
    {
            if (err) 
            {
            console.log('createALLKVFileStructure db error: ' + err)
            }        

            rows.forEach((row) => 
            {
                str_googleGuid = String(row.GOOGLE_GUID) + ' (' + String(row.NAME).replace('"',' ').replace('"',' ').replace('/',' ') + ')'
                //str_googleGuid = String(row.GOOGLE_GUID) 

                console.log('create structure for: ' + str_googleGuid)
                createFileStructureKV(str_googleGuid)
            })

    })
}

function checkKZHauptKontakt(kontaktUID, maxCount)
{
    selectSql = "SELECT count(*) as aktAnzahl FROM kontakt_schluesselwort WHERE FK_KONTAKT_UID = ? AND KZ_HAUPT = 1"

    rows_aktAnzahl = sqliteSYNC.run(selectSql,[kontaktUID])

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

oldBezeichnung = ''
oldDatum = ''
oldKZHaupt = 0

jQuery(document).ready(function($)
{
    $(document).on('click','#add_kontaktAktivitaet', function (event)     
    { 
        console.log('add_kontaktAktivitaet')

        var d = new Date();
  
        var month = d.getMonth()+1;
        var day = d.getDate();
          
        var aktDatum = ((''+day).length<2 ? '0' : '') + day  + '.' + ((''+month).length<2 ? '0' : '') + month + '.' + d.getFullYear()
        
        $('#add_kontaktAktivitaet').prop('disabled',true)        
  
        cont = $('.kontaktAktivitaetenContainer')
  
        addIcon = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" class="bi bi-check2" viewBox="0 -2 16 16"><path d="M13.854 3.646a.5.5 0 0 1 0 .708l-7 7a.5.5 0 0 1-.708 0l-3.5-3.5a.5.5 0 1 1 .708-.708L6.5 10.293l6.646-6.647a.5.5 0 0 1 .708 0z"></path></svg>'
        deleteIcon = '<svg class="bi bi-trash" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"></path><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"></path></svg>'
  
        cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt">'
  
        htmlBlock = '<div class="kontaktAktivitaetenRow" id="-1">' +
                        '<div class="kontaktAktivitaetenControlsAdd">' +
                            addIcon +
                        '</div>' +
                        '<div class="kontaktAktivitaetenControlsCancel">' +
                            deleteIcon +
                        '</div>' +                            
                        '<div class="kontaktAktivitaetenDatum">' +
                            '<input type="text" name="aktivitaetDatum" class="aktivitaetDatumKontakt" value="' + aktDatum + '">' +
                        '</div>' +
                        '<div class="kontaktAktivitaetenTitle">' +
                            '<input type="text" name="aktivitaetTitle" class="aktivitaetTitleKontakt">' +
                        '</div>' +
                        '<div class="kontaktAktivitaetenKZHaupt">' +
                            cbHaupt +
                        '</div>' +      
                    '</div>'
  
        cont.append(htmlBlock)        
    })

    $(document).on('click','.kontaktAktivitaetenControlsEdit', function (event)     
    {   
        kUID = $(this).parent().attr('id')

        console.log('kontaktAktivitaetenControlsEdit: ' + kUID)

        aktRow = $('.kontaktAktivitaetenRow[id="' + kUID + '"]')
        
        aktDatum = $('.kontaktAktivitaetenRow[id="' + kUID + '"] .kontaktAktivitaetenDatum')[0].innerText
        oldDatum = $('.kontaktAktivitaetenRow[id="' + kUID + '"] .kontaktAktivitaetenDatum')[0].innerText
  
        aktBezeichnung = $('.kontaktAktivitaetenRow[id="' + kUID + '"] .kontaktAktivitaetenTitle')[0].innerText
        oldBezeichnung = $('.kontaktAktivitaetenRow[id="' + kUID + '"] .kontaktAktivitaetenTitle')[0].innerText
  
        aktKZHaupt = 0
        oldKZHaupt = 0
        if ($('.kontaktAktivitaetenRow[id="' + kUID + '"] .schluesselwortKZHaupt:checked').val() == 'on')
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
  
        htmlBlock =     '<div class="kontaktAktivitaetenControlsSave">' +
                            saveIcon +
                        '</div>' +
                        '<div class="kontaktAktivitaetenControlsCancelSave">' +
                            cancelIcon +
                        '</div>' +                            
                        '<div class="kontaktAktivitaetenDatum">' +
                            '<input type="text" name="aktivitaetDatum" class="aktivitaetDatumKontakt" value="' + aktDatum + '">' +
                        '</div>' +
                        '<div class="kontaktAktivitaetenTitle">' +
                            '<input type="text" name="aktivitaetTitle" class="aktivitaetTitleKontakt" value="' + aktBezeichnung + '">' +
                        '</div>' +
                        '<div class="kontaktAktivitaetenKZHaupt">' +
                            cbHaupt +
                        '</div>' 
                    
        aktRow.append(htmlBlock)        
    })

    $(document).on('click','.kontaktAktivitaetenControlsDel', function (event)     
    { 
        console.log('kontaktAktivitaetenControlsDel')
        pUID = $(this).parent().attr('id')
        pBez = $(this).parent().find('.kontaktAktivitaetenTitle')[0].innerText
  
        confirmValue = confirm('Sind sie sicher das sie das Schlüsselwort "' + pBez + '" löschen wollen?')
  
        if (confirmValue)
        {
            deleteSql = "DELETE FROM kontakt_schluesselwort WHERE UID = " + pUID
            console.log('deleteSql: ' + deleteSql)
            sqliteSYNC.run(deleteSql)          
            $('.kontaktAktivitaetenRow[id="' + pUID + '"]').remove()
        }      
    })       

    $(document).on('click','.kontaktAktivitaetenControlsAdd', function (event)     
    { 
        console.log('add')
        
        kUID = kontaktUID
        console.log('kUID: ' + kUID)
        pDatum = $('.aktivitaetDatumKontakt').val()
        pAktivitaet = $('.aktivitaetTitleKontakt').val()
        pKZHaupt = 0

        if ($('.kontaktAktivitaetenRow[id="-1"] .schluesselwortKZHaupt:checked').val() == 'on')
        {
            pKZHaupt = 1
  
            if (!checkKZHauptKontakt(kUID, 5))
            { 
                alert('Es dürfen maximal 5 Hauptschlüsselwörter angelegt werden!')
                return
            }          
        }
        else
        {
            pKZHaupt = 0
        }
  
  
        insertSql = "INSERT INTO kontakt_schluesselwort (FK_KONTAKT_UID, DATUM, SCHLUESSELWORT, KZ_HAUPT) VALUES (?,?,?,?)"
        console.log('insertSql: ' + insertSql)
        sqliteSYNC.connect(dbPath)
        new_pUID = sqliteSYNC.run(insertSql, [kUID, pDatum, pAktivitaet, pKZHaupt])  
        console.log('new_pUID: ' + new_pUID)
  
        conAktivitaet = $('.kontaktAktivitaetenContainer')
        $('.kontaktAktivitaetenRow[id="-1"]').remove()
  
        if (pKZHaupt == 1)
        {
          cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt" checked disabled/>'
          htmlBlockBegin = '<div class="kontaktAktivitaetenRow kontaktAktivitaetenRowHaupt" id="' + new_pUID + '">'
        }
        else
        {
          cbHaupt = '<input type="checkbox" name="schluesselwortKZHaupt" class="schluesselwortKZHaupt" disabled/>'
          htmlBlockBegin = '<div class="kontaktAktivitaetenRow" id="' + new_pUID + '">'
        }
  
        editIcon = '<svg class="bi bi-pencil" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"></path><path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"></path></svg>'
        deleteIcon = '<svg class="bi bi-trash" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"></path><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"></path></svg>'
  
        htmlBlock = htmlBlockBegin +
                        '<div class="kontaktAktivitaetenControlsEdit">' +
                            editIcon +
                        '</div>' +
                        '<div class="kontaktAktivitaetenControlsDel">' +
                            deleteIcon +
                        '</div>' +                            
                        '<div class="kontaktAktivitaetenDatum">' +
                            pDatum +
                        '</div>' +
                        '<div class="kontaktAktivitaetenTitle">' +
                            pAktivitaet + 
                        '</div>' +
                        '<div class="kontaktAktivitaetenKZHaupt">' +
                            cbHaupt +
                        '</div>' +      
                    '</div>'
  
        conAktivitaet.append(htmlBlock)
  
        $('#add_kontaktAktivitaet').prop('disabled',false)        
    })

    $(document).on('click','.kontaktAktivitaetenControlsCancel', function (event)     
    { 
        console.log('cancel add')
  
        $('.kontaktAktivitaetenRow[id="-1"]').remove()
        $('#add_kontaktAktivitaet').prop('disabled',false)        
    })

    
    $(document).on('click','.kontaktAktivitaetenControlsCancelSave', function (event)     
    { 
        console.log('cancel update')

        kUID = $(this).parent().attr('id')
  
        aktRow = $('.kontaktAktivitaetenRow[id="' + kUID + '"]')
        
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
  
        htmlBlock =     '<div class="kontaktAktivitaetenControlsEdit">' +
                            editIcon +
                        '</div>' +
                        '<div class="kontaktAktivitaetenControlsDel">' +
                            deleteIcon +
                        '</div>' +                            
                        '<div class="kontaktAktivitaetenDatum">' +
                             aktDatum +
                        '</div>' +
                        '<div class="kontaktAktivitaetenTitle">' +
                             aktBezeichnung + 
                        '</div>' +
                        '<div class="kontaktAktivitaetenKZHaupt">' +
                            cbHaupt +
                        '</div>' 
                    
        aktRow.append(htmlBlock)            
    }) 

    $(document).on('click','.kontaktAktivitaetenControlsSave', function (event)     
    { 
        kUID = $(this).parent().attr('id')

        aktRow = $('.kontaktAktivitaetenRow[id="' + kUID + '"]')
        
        aktDatum = $('.aktivitaetDatumKontakt').val()
        aktBezeichnung = $('.aktivitaetTitleKontakt').val()
  
        if ($('.kontaktAktivitaetenRow[id="' + kUID + '"] .schluesselwortKZHaupt:checked').val() == 'on')
        {
            pKZHaupt = 1          
            if (!checkKZHauptKontakt($('.kontaktEntrySelected').attr('id'), 5))
            { 
                alert('Es dürfen maximal 5 Hauptschlüsselwörter angelegt werden!')
                return
            }  
            aktRow.addClass('kontaktAktivitaetenRowHaupt')
        }
        else
        {
            pKZHaupt = 0
            aktRow.removeClass('kontaktAktivitaetenRowHaupt')
        }
        
        udpateSql = "UPDATE kontakt_schluesselwort SET DATUM = ?, SCHLUESSELWORT = ?, KZ_HAUPT = ? WHERE UID = ?"
        console.log('udpateSql: ' + udpateSql)
        sqliteSYNC.connect(dbPath)
        update_kUID = sqliteSYNC.run(udpateSql, [aktDatum, aktBezeichnung, pKZHaupt, kUID])  
        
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
  
        htmlBlock =     '<div class="kontaktAktivitaetenControlsEdit">' +
                            editIcon +
                        '</div>' +
                        '<div class="kontaktAktivitaetenControlsDel">' +
                            deleteIcon +
                        '</div>' +                            
                        '<div class="kontaktAktivitaetenDatum">' +
                             aktDatum +
                        '</div>' +
                        '<div class="kontaktAktivitaetenTitle">' +
                             aktBezeichnung + 
                        '</div>' +
                        '<div class="kontaktAktivitaetenKZHaupt">' +
                            cbHaupt +
                        '</div>' 
                    
        aktRow.append(htmlBlock)    
    })


});