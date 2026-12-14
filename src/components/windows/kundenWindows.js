window.$ = window.jQuery = require('../../js/jquery.min.js');

console.log('init kundenWindow...');

const {ipcRenderer, ipcMain} = require('electron')

const path = require('path')
var _filepath = "C:\\Software\\"

console.log('__dirname: ' + __dirname)
laufwerksBuchstabe = __dirname.substring(0,1)
console.log('laufwerksBuchstabe: ' + laufwerksBuchstabe)

_filepath = laufwerksBuchstabe + ":\\Software\\"
console.log('_filepath: ' + _filepath)


require('../../js/menu')
require('../../js/ipc')

var DateTimePicker = require('../../js/date-time-picker.min.js')

var sqliteSYNC = require("../../js/modules/db/native_sqlite_compat.js")

var connectToDB = require('../../js/modules/db/db');

console.log('1 connectToDB 7')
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

ipcRenderer.on('enable-input-controls', (event, arg) => 
{
    console.log('kundenWindows.js ---- ipc.ON enable-input-controls arg: ' + arg)

    console.log('NEW GUID: ' + arg[0].NEW_GUID)

    $('input#google_guid').prop('disabled', false)
    $('input#google_guid').val(arg[0].NEW_GUID)

    $('input#kundennummer').prop('disabled', false)
    $('input#organisation').prop('disabled', false)
    //$('input#name').prop('disabled', false)
    $('input#name_prefix').prop('disabled', false)    
    $('input#vorname').prop('disabled', false)
    $('input#nachname').prop('disabled', false)
    $('input#name_suffix').prop('disabled', false)    
    $('input#notizen').prop('disabled', false)

    $('#add_kontaktAktivitaet').prop('disabled',true)
    $('#create-kunde-button-kunde').show()
    $('.kontaktArtContainer').show()
    $('#addEmail').hide()
    $('#addPhone').hide()
    $('#addAddress').hide()

    $('.loadOverlayKunde').hide()
})

ipcRenderer.on('empty-input-fields-kunde', (event, arg) => 
{
    console.log('kundenWindows.js ---- ipc.ON empty-input-fields-kunde')

    windowTitle.html('Neuen Kontakt erstellen')
    
    $('input#kA_Lieferant').prop('checked', false)
    $('input#kA_Kunde').prop('checked', false)
    $('input#kA_Sonstiges').prop('checked', false)
    $('input#kA_Privat').prop('checked', false)
    $('input#kA_Kollege').prop('checked', false)    
    $('input#kA_Shows4Kids').prop('checked', false)
    $('input#kA_Familie').prop('checked', false)
    $('input#kA_Arzt').prop('checked', false)
    $('input#kA_Restaurant').prop('checked', false)
    $('input#kA_Behoerde').prop('checked', false)        

    $('input#google_guid').val("")
    $('input#kundennummer').val("")
    $('input#organisation').val("")
    $('input#name').val("")
    $('input#name_prefix').val("")
    $('input#vorname').val("")
    $('input#nachname').val("")
    $('input#name_suffix').val("")
    $('input#notizen').val("")

    clearMultiformData()

    $('.errorBar').hide()
    $('#addKunde').show()
    $('#saveKunde').hide()

    $('.loadOverlayKunde').show()

}); // empty-input-fields

ipcRenderer.on('fill-input-fields-kunde', (event, arg) => 
{
    $('.loadOverlayKunde').hide()
    sqliteSYNC.connect(dbPath)
    // arg = row    
    console.log('kundenWindows.js ---- ipc.ON fill-input-fields-kunde');
    //console.log('arg[0]: ' + arg[0].UID);

    $('#create-kunde-button-kunde').hide()
    $('.errorBar').hide()

    kontaktUID = arg[0].UID
    windowTitle.html(arg[0].GOOGLE_GUID + ' - ' + arg[0].NACHNAME + ' ' + arg[0].VORNAME);

    $('#add_kontaktAktivitaet').prop('disabled',false) 
    $('.kontaktArtContainer').hide()
    $('#addEmail').show()
    $('#addPhone').show()
    $('#addAddress').show()

    clearMultiformData()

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
    


    // Load all address records first. Old imports may contain literal
    // "undefined" strings; filtering after LIMIT would hide valid addresses.
    const adresseRows = sqliteSYNC.run(
        "SELECT ADRESS_ART, ADRESSE_FORMATIERT, STRASSE, PLZ, ORT, STADT " +
        "FROM kontakt_adresse WHERE FK_KONTAKT_UID = ? ORDER BY ROWID",
        [kontaktUID]
    );

    function cleanAddressValue(value) {
        if (value == null) return '';
        const text = String(value).trim();
        return /^(undefined|null)$/i.test(text) ? '' : text;
    }

    if (!Array.isArray(adresseRows)) {
        console.error('Could not load contact addresses:', adresseRows);
    } else {
        const validAddresses = adresseRows.map(function(adresse) {
            const art = cleanAddressValue(adresse.ADRESS_ART);
            const formatted = cleanAddressValue(adresse.ADRESSE_FORMATIERT);
            const street = cleanAddressValue(adresse.STRASSE);
            const plz = cleanAddressValue(adresse.PLZ);
            const city = cleanAddressValue(adresse.ORT) || cleanAddressValue(adresse.STADT);
            const fallback = [street, [plz, city].filter(Boolean).join(' ')].filter(Boolean).join(', ');
            return { art: art, address: formatted || fallback };
        }).filter(function(adresse) {
            return adresse.address !== '';
        }).slice(0, 4);

        validAddresses.forEach(function(adresse, index) {
            const rowNumber = index + 1;
            $('.p_adresse' + rowNumber + '_art').text(adresse.art);
            $('.p_adresse' + rowNumber + '_adresse').text(adresse.address);
            $('.adresse_row' + rowNumber).css('display', 'block');
        });
    }

    kontaktAktivitaetContainer = $('.kontaktAktivitaetenContainer')
    $('.kontaktAktivitaetenRow').remove()

    //sqliteSYNC.connect(dbPath)

    editKIcon = '<svg class="bi bi-pencil" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M11.293 1.293a1 1 0 0 1 1.414 0l2 2a1 1 0 0 1 0 1.414l-9 9a1 1 0 0 1-.39.242l-3 1a1 1 0 0 1-1.266-1.265l1-3a1 1 0 0 1 .242-.391l9-9zM12 2l2 2-9 9-3 1 1-3 9-9z"></path><path fill-rule="evenodd" d="M12.146 6.354l-2.5-2.5.708-.708 2.5 2.5-.707.708zM3 10v.5a.5.5 0 0 0 .5.5H4v.5a.5.5 0 0 0 .5.5H5v.5a.5.5 0 0 0 .5.5H6v-1.5a.5.5 0 0 0-.5-.5H5v-.5a.5.5 0 0 0-.5-.5H3z"></path></svg>'
    deleteKIcon = '<svg class="bi bi-trash" width="16px" height="16px" viewBox="0 0 16 16" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"></path><path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4L4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"></path></svg>'

    var rows_sw = sqliteSYNC.run("SELECT * FROM v_kontakt_schluesselwoerter WHERE FK_KONTAKT_UID = ?",[arg[0].UID])
        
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

    protokollContainer = $('.protokollContainer')
    protokollContainer.empty()

    //protokollSql = "SELECT * FROM v_protokolle_module_grouped WHERE FK_KONTAKT_UID = " + arg[0].UID + " OR MAIN_FK_KONTAKT_UID = " + arg[0].UID + " OR KONTAKT_UIDS LIKE '%" + arg[0].UID + ",%' OR KONTAKT_UIDS LIKE '%," + arg[0].UID + "%'"
    protokollSql = "SELECT * FROM v_protokolle_module_grouped WHERE FK_KONTAKT_UID = " + arg[0].UID + " OR MAIN_FK_KONTAKT_UID = " + arg[0].UID + " OR KONTAKT_UIDS LIKE '%" + arg[0].UID + "%' ORDER BY TERMIN_AB DESC, VON ASC"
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

    //sqliteSYNC.close()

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
    
    sqliteSYNC.close()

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
    $('input#name').parent().parent().hide()
    $('input#name_suffix').parent().parent().hide()
    $('input#name_prefix').parent().parent().hide()

    $(document).on('click','#create-kunde-button-kunde', function (event)     
    {        
        $('.errorBar').empty()

        // validate data        
        valid = 1        
        if ($('input#google_guid').val() == "")
        {
            $('.errorBar').show()
            $('.errorBar').append('<div class="errorBar_entry">Google GUID fehlt!</div>')
            valid = 0
        }

        if ($('input#vorname').val() == "")
        {
            $('.errorBar').show()
            $('.errorBar').append('<div class="errorBar_entry">Vorname fehlt!</div>')
            valid = 0
        }
            
        if ($('input#nachname').val() == "")
        {
            $('.errorBar').show()
            $('.errorBar').append('<div class="errorBar_entry">Nachname fehlt!</div>')
            valid = 0
        }            

        //Alle ::: Kunden ::: * myContacts
        groupMembership = 'Alle ::: '

        kontaktArten_UID = []        
        if ($('.kontaktArtContainer input#kA_Lieferant').prop('checked'))
        {
            kontaktArten_UID.push(6)
            groupMembership += 'Lieferanten ::: '
        }

        if ($('.kontaktArtContainer input#kA_Kunde').prop('checked'))
        {
            kontaktArten_UID.push(7)
            groupMembership += 'Kunden ::: '
        }        

        if ($('.kontaktArtContainer input#kA_Sonstiges').prop('checked'))
        {
            kontaktArten_UID.push(8)
            groupMembership += 'Sonstiges ::: '
        }         
        
        if ($('.kontaktArtContainer input#kA_Privat').prop('checked'))
        {
            kontaktArten_UID.push(9)
            groupMembership += 'Privat ::: '
        }

        if ($('.kontaktArtContainer input#kA_Kollege').prop('checked'))
        {
            kontaktArten_UID.push(10)
            groupMembership += 'Kollegen ::: '
        }             

        if ($('.kontaktArtContainer input#kA_Shows4Kids').prop('checked'))
        {
            kontaktArten_UID.push(11)
            groupMembership += 'Shows4Kids ::: '
        }

        if ($('.kontaktArtContainer input#kA_Familie').prop('checked'))
        {
            kontaktArten_UID.push(12)
            groupMembership += 'Familie ::: '
        }        

        if ($('.kontaktArtContainer input#kA_Arzt').prop('checked'))
        {
            kontaktArten_UID.push(13)
            groupMembership += 'Ärzte ::: '
        }          

        if ($('.kontaktArtContainer input#kA_Restaurant').prop('checked'))
        {
            kontaktArten_UID.push(14)
            groupMembership += 'Restaurants ::: '
        }          

        if ($('.kontaktArtContainer input#kA_Behoerde').prop('checked'))
        {
            kontaktArten_UID.push(15)
            groupMembership += 'Behörden ::: '
        }          

        groupMembership += '* myContacts'

        if (kontaktArten_UID.length == 0)
        {
            valid = 0
            $('.errorBar').show()
            $('.errorBar').append('<div class="errorBar_entry">Zumindest eine Kontaktart muss ausgewählt werden!</div>')            
        }

        rows_newGUID = sqliteSYNC.run('SELECT MAX(GOOGLE_GUID)+1 AS NEW_GUID FROM kontakt',[])

        if (rows_newGUID[0].NEW_GUID != $('input#google_guid').val())
        {
            valid = 0
            $('.errorBar').show()
            $('.errorBar').append('<div class="errorBar_entry">Nächsthöhere Google GUID muss ' + rows_newGUID[0].NEW_GUID + ' lauten</div>')            
        }


        if (valid == 1)
        {
            sql_googleGuid = $('input#google_guid').val()
            sql_kundennummer = $('input#kundennummer').val()
            sql_organisation = $('input#organisation').val()
            //sql_name = $('input#name').val()
            sql_name_prefix = $('input#name_prefix').val()
            sql_vorname = $('input#vorname').val()
            sql_nachname = $('input#nachname').val()
            sql_name_suffix = $('input#name_suffix').val()
            sql_notizen = $('input#notizen').val()

            sql_name = sql_vorname + ' ' + sql_nachname
    
            //sqliteSYNC.connect(dbPath)
            insertSql = "INSERT INTO kontakt (GOOGLE_GUID, GROUP_MEMBERSHIP, KUNDENNUMMER, ORGANISATION, NAME, NAME_PREFIX, VORNAME, NACHNAME, NAME_SUFFIX, NOTIZEN) " +
                        "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)"
            console.log('insertSql: ' + insertSql)
            
            insert_kontaktUID = sqliteSYNC.run(insertSql, [sql_googleGuid, groupMembership, sql_kundennummer, sql_organisation, sql_name, sql_name_prefix, sql_vorname, sql_nachname, sql_name_suffix, sql_notizen])  
            kontaktUID = insert_kontaktUID

            console.log('Insert erfolgreich: ' + insert_kontaktUID)

            // wenn Insert erfolgreich UID um die kontaktarten zu verwenden
            if (insert_kontaktUID)
            {
                $.each(kontaktArten_UID, function(key, value) 
                {
                    console.log('index: '+ key + ' hat den Wert: ' + value)

                    kAinsertSql = "INSERT INTO zuord_kontakt_kontaktart VALUES (?,?)"
                    insert_kAinsertSql = sqliteSYNC.run(kAinsertSql, [insert_kontaktUID, value])  

                    console.log('insert_kAinsertSql: ' + insert_kAinsertSql)
                })

                // Google GUID (Vorname Nachname)
                foldernameKontakt = sql_googleGuid + ' (' + sql_vorname + ' ' + sql_nachname + ')' 
                createFileStructureKontakt(foldernameKontakt)
                alert('Kontakt erfolgreich angelegt. Nun können Schlüsselwörter und Email, Telefon sowie Adressdaten eingetragen werden.')
                $('#create-kunde-button-kunde').hide()
                $('#add_kontaktAktivitaet').prop('disabled',false)

                $('#addEmail').show()
                $('#addPhone').show()
                $('#addAddress').show()
            }

            //sqliteSYNC.close()
        }

    })

    $(document).on('click','#addEmail', function (event)     
    {     
        if ($(".email_row4").css('display') == 'none')
        {
            $(".inputemail_row").css("display","flex")
        }        
    })

    $(document).on('click','#addPhone', function (event)     
    {
        if ($(".telefon_row4").css('display') == 'none')
        {        
            $(".inputtelefon_row").css("display","flex")        
        }
    })    

    $(document).on('click','#addAddress', function (event)     
    {      
        if ($(".adresse_row4").css('display') == 'none')
        {        
            $(".inputadress_row").css("display","flex")        
        }        
          
    })        

    $(document).on('click','.inputEmail_cancel', function (event)     
    {      
        $(".inputemail_row").css("display","none")

        $('#emailArt').val('')
        $('#email').val('')
    }) 

    $(document).on('click','.inputEmail_save', function (event)     
    {      
        console.log('email save')

        sqliteSYNC.connect(dbPath)
        kUID = kontaktUID
        console.log('kUID: ' + kUID)
        emailArt = $('#emailArt').val()
        console.log('emailArt: ' + emailArt)
        email = $('#email').val()
        console.log('email: ' + email)

        $('#emailArt').val('')
        $('#email').val('')

        insertSql = "INSERT INTO kontakt_email (FK_KONTAKT_UID, EMAIL_ART, EMAIL) VALUES (?,?,?)"
        console.log('insertSql: ' + insertSql)
        //sqliteSYNC.connect(dbPath)
        new_UID = sqliteSYNC.run(insertSql, [kUID,emailArt,email])  
        console.log('new_UID: ' + new_UID)
        sqliteSYNC.close()

        $('.inputemail_row').hide()

        display_css1 = $(".email_row1").css('display')
        display_css2 = $(".email_row2").css('display')
        display_css3 = $(".email_row3").css('display')
        display_css4 = $(".email_row4").css('display')

        break_display = 0
        if (display_css1 == 'none')
        {
            $('.p_email1_art')[0].innerText = emailArt
            $('.p_email1_email')[0].innerText = email

            $(".email_row1").css('display','block')
            break_display = 1
        }
        
        if (display_css2 == 'none' && break_display == 0)            
        {
            $('.p_email2_art')[0].innerText = emailArt
            $('.p_email2_email')[0].innerText = email

            $(".email_row2").css('display','block')
            break_display = 1
        }

        if (display_css3 == 'none' && break_display == 0)            
        {
            $('.p_email3_art')[0].innerText = emailArt
            $('.p_email3_email')[0].innerText = email

            $(".email_row3").css('display','block')
            break_display = 1
        }

        if (display_css4 == 'none' && break_display == 0)
        {
            $('.p_email4_art')[0].innerText = emailArt
            $('.p_email4_email')[0].innerText = email

            $(".email_row4").css('display','block')
            break_display = 1
        }

    }) 
    
    $(document).on('click','.inputTelefon_cancel', function (event)     
    {      
        $(".inputtelefon_row").css("display","none")   
    }) 

    $(document).on('click','.inputTelefon_save', function (event)     
    {      
        console.log('telefon save')

        sqliteSYNC.connect(dbPath)
        kUID = kontaktUID
        console.log('kUID: ' + kUID)
        telefonArt = $('#telefonArt').val()
        console.log('telefonArt: ' + telefonArt)
        telefon = $('#telefon').val()
        console.log('telefon: ' + telefon)

        $('#telefonArt').val('')
        $('#telefon').val('')        

        insertSql = "INSERT INTO kontakt_telefon (FK_KONTAKT_UID, TELEFON_ART, TELEFON) VALUES (?,?,?)"
        console.log('insertSql: ' + insertSql)
        //sqliteSYNC.connect(dbPath)
        new_UID = sqliteSYNC.run(insertSql, [kUID,telefonArt,telefon])  
        console.log('new_UID: ' + new_UID)
        sqliteSYNC.close()        

        $('.inputtelefon_row').hide()

        display_css1 = $(".telefon_row1").css('display')
        display_css2 = $(".telefon_row2").css('display')
        display_css3 = $(".telefon_row3").css('display')
        display_css4 = $(".telefon_row4").css('display')        

        break_display = 0
        if (display_css1 == 'none')
        {
            $('.p_telefon1_art')[0].innerText = telefonArt
            $('.p_telefon1_nummer')[0].innerText = telefon

            $(".telefon_row1").css('display','block')
            break_display = 1
        }
        
        if (display_css2 == 'none' && break_display == 0)            
        {
            $('.p_telefon2_art')[0].innerText = telefonArt
            $('.p_telefon2_nummer')[0].innerText = telefon

            $(".telefon_row2").css('display','block')
            break_display = 1
        }

        if (display_css3 == 'none' && break_display == 0)            
        {
            $('.p_telefon3_art')[0].innerText = telefonArt
            $('.p_telefon3_nummer')[0].innerText = telefon

            $(".telefon_row3").css('display','block')
            break_display = 1
        }

        if (display_css4 == 'none' && break_display == 0)
        {
            $('.p_telefon4_art')[0].innerText = telefonArt
            $('.p_telefon4_nummer')[0].innerText = telefon

            $(".telefon_row4").css('display','block')
            break_display = 1
        }
    }) 
    
    $(document).on('click','.inputAdresse_cancel', function (event)     
    {             
        $(".inputadress_row").css("display","none")   

        $('#adresselArt').val('')
        $('#strasse').val('')     
        $('#postleitzahl').val('')
        $('#ort').val('')
    })     
    
    $(document).on('click','.inputAdresse_save', function (event)     
    {      
        console.log('adresse save')

        sqliteSYNC.connect(dbPath)
        kUID = kontaktUID
        console.log('kUID: ' + kUID)
        adresseArt = $('#adresseArt').val()
        console.log('adresseArt: ' + adresseArt)
        strasse = $('#strasse').val()
        console.log('strasse: ' + strasse)
        postleitzahl = $('#postleitzahl').val()
        console.log('postleitzahl: ' + postleitzahl)
        ort = $('#ort').val()
        console.log('ort: ' + ort)

        adresseFormatiert = strasse + ' ' + postleitzahl + ' ' + ort

        $('#adresselArt').val('')
        $('#strasse').val('')     
        $('#postleitzahl').val('')
        $('#ort').val('')        

        insertSql = "INSERT INTO kontakt_adresse (FK_KONTAKT_UID, ADRESS_ART, STRASSE, PLZ, ORT, ADRESSE_FORMATIERT) VALUES (?,?,?,?,?,?)"
        console.log('insertSql: ' + insertSql)
        //sqliteSYNC.connect(dbPath)
        new_UID = sqliteSYNC.run(insertSql, [kUID,adresseArt,strasse,postleitzahl,ort,adresseFormatiert])  
        console.log('new_UID: ' + new_UID)
        sqliteSYNC.close()         

        $('.inputadress_row').hide()

        display_css1 = $(".adresse_row1").css('display')
        display_css2 = $(".adresse_row2").css('display')
        display_css3 = $(".adresse_row3").css('display')
        display_css4 = $(".adresse_row4").css('display')            

        break_display = 0
        if (display_css1 == 'none')
        {
            $('.p_adresse1_art')[0].innerText = adresseArt
            $('.p_adresse1_adresse')[0].innerText = adresseFormatiert

            $(".adresse_row1").css('display','block')
            break_display = 1
        }
        
        if (display_css2 == 'none' && break_display == 0)            
        {
            $('.p_adresse2_art')[0].innerText = adresseArt
            $('.p_adresse2_adresse')[0].innerText = adresseFormatiert

            $(".adresse_row2").css('display','block')
            break_display = 1
        }

        if (display_css3 == 'none' && break_display == 0)            
        {
            $('.p_adresse3_art')[0].innerText = adresseArt
            $('.p_adresse3_adresse')[0].innerText = adresseFormatiert

            $(".adresse_row3").css('display','block')
            break_display = 1
        }

        if (display_css4 == 'none' && break_display == 0)
        {
            $('.p_adresse4_art')[0].innerText = adresseArt
            $('.p_adresse4_adresse')[0].innerText = adresseFormatiert

            $(".adresse_row4").css('display','block')
            break_display = 1
        }        
    })     

    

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
  
        cont.prepend(htmlBlock)        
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
        sqliteSYNC.connect(dbPath)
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

        sqliteSYNC.close()
    })       

    $(document).on('click','.kontaktAktivitaetenControlsAdd', function (event)     
    { 
        console.log('add')
      
        //sqliteSYNC.connect(dbPath)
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
  
        conAktivitaet.prepend(htmlBlock)
  
        $('#add_kontaktAktivitaet').prop('disabled',false)        

        sqliteSYNC.close()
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
        //sqliteSYNC.connect(dbPath)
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


    $(document).on( "click",'.protocolRow', function(e) 
    {
        terminUID = $(this).attr('data-termin-uid')
        console.log('show termin: ' + terminUID)
        ipcRenderer.send('show-termin',[0,terminUID])
    })


});


function clearMultiformData()
{
    $('.kontaktAktivitaetenRow').remove()

    $(".inputemail_row").css("display","none")
    $(".inputtelefon_row").css("display","none")
    $(".inputadress_row").css("display","none")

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
    laufwerksBuchstabe = __dirname.substring(0,1)
    _filepath = laufwerksBuchstabe + ":\\Software\\"
    console.log('_filepath: ' + _filepath)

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
