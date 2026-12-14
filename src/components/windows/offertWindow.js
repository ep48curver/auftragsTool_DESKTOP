window.$ = window.jQuery = require('../../js/jquery.min.js');
//window.$ = window.jQuery = require('../../js/jquery-1.12.4.min.js');
//window.$ = window.jQuery = require('../../js/jquery-ui.js');

console.log('init offertWindow...');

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

const path = require('path');  
// Importing BrowserWindow from Main
const BrowserWindow = app.BrowserWindow;

require('../../js/menu')
require('../../js/ipc')
require('../objects/offert');
require('../../js/modules/dateFunctions')
//require('../../js/modules/excelFunctions')

var async_DBMODULE = require('../../js/modules/db/async_db.js'); 

var connectToDB = require('../../js/modules/db/db');
var db = connectToDB();
console.log('1 connectToDB 22')

var windowTitle = $('#edit_sidebar .inner h2');

var o_offert = initOffert()

var pdf_filepath = path.join(__dirname, '../print1.pdf'); 
  
var pdf_options = {
    marginsType: 1,
    pageSize: 'A4',
    printBackground: true,
    printSelectionOnly: false,
    landscape: false
}

ipcRenderer.on('add-offert-pos-arbeit', (event, arg) => 
{    
    addPosArbeit()
})

ipcRenderer.on('add-offert-pos-pauschale', (event, arg) => 
{    
    addPosPauschale()
})

ipcRenderer.on('add-offert-pos-material', (event, arg) => 
{    
    $('.edit_material_select').select2('open')
})

// ipcRenderer.on('draw-table-offerte', (event, arg) => 
// {
//     alert('draw')
// })

ipcRenderer.on('empty-input-fields-offert', (event, arg) => 
{
    console.log('offertWindow.js ---- ipc.ON empty-input-fields-offert');

    emptyFields()

    $('.offertFormOverlay').css('display','none')
    $('#saveOffert').hide()
    $('#addOffert').show()
    
    console.log('tables emptied.. haha')

}); // empty-input-fields

function emptySelect(p_selectID)
{
    $(p_selectID).empty()    
}

function emptyFields()
{
    // Defautlvalue for creating both variants    

    $('input#kzOffiziell').val(2)

    $(".edit_kontakt_select").select2()
    $(".edit_kontakt2_select").select2()
    $(".edit_anfrageart_select").select2()
    $(".edit_offertvariante_select").select2()
    $(".editCopy_offertvariante_select").select2()

    emptySelect('.edit_kontakt_select')
    emptySelect('.edit_kontakt2_select')

    // emptySelect('.edit_anfrageart_select')
    // emptySelect('.edit_offertvariante_select')
    // emptySelect('.edit_kontakt_select')
    // emptySelect('.edit_kontakt_select')


    fillSelect('.edit_kontakt_select','v_ddl_kontakte','Kontakt auswählen...')
    fillSelect('.edit_kontakt2_select','v_ddl_kontakte','Zusatzkontakt auswählen...')

    // fillSelect('.edit_anfrageart_select','_stamm_anfrageart','Anfrageart auswählen...')
    // fillSelect('.edit_offertvariante_select','_stamm_offertvarianten','Offertvariante auswählen...')
    // fillSelect('.editCopy_offertvariante_select','_stamm_offertvarianten','Offertvariante auswählen...')
    // fillSelect('.edit_material_select','v_ddl_materialliste','Materialposition hinzufügen...')    

    // $(".edit_kontakt_select").val(-1).trigger('change')
    //$(".edit_kontakt2_select").val(-1).trigger('change')
    $(".edit_anfrageart_select").val(-1).trigger('change')
    //$(".edit_offertvariante_select").val(-1).trigger('change')
    $(".edit_offertvariante_select").val(-1)
    $(".edit_offertvariante_select").prop('disabled', false)
    $(".editCopy_offertvariante_select").val(-1).trigger('change')
    
    $(".edit_kontakt_firma_field").val("")
    if ($(".edit_kontakt_firma_field").hasClass("overwrite"))
    {
        $(".edit_kontakt_firma_field").removeClass("overwrite")
    }

    $(".edit_kontakt_vorname_field").val("")
    if ($(".edit_kontakt_vorname_field").hasClass("overwrite"))
    {
        $(".edit_kontakt_vorname_field").removeClass("overwrite")
    }

    $(".edit_kontakt_nachname_field").val("")
    if ($(".edit_kontakt_nachname_field").hasClass("overwrite"))
    {      
        $(".edit_kontakt_nachname_field").removeClass("overwrite")
    }

    $(".edit_kontakt_kn_field").val("")
    if ($(".edit_kontakt_kn_field").hasClass("overwrite"))
    {
        $(".edit_kontakt_kn_field").removeClass("overwrite")
    }

    $(".edit_kontakt_adresse_ow").val("")
    $(".edit_kontakt_adresse_ort").val("")
    $(".edit_kontakt_telefon_ow").val("")
    $(".edit_kontakt_email_ow").val("")


    $(".edit_kontakt_referenz_field").val("")

    // $('#datumOffert').datetimepicker({
    //     format: 'DD.MM.YYYY'
    //  });
     
    var d = new Date();

    var month = d.getMonth()+1;
    var day = d.getDate();
    
    var output = d.getFullYear() + '-' +
        (month<10 ? '0' : '') + month + '-' +
        (day<10 ? '0' : '') + day;
    
    $(".datumOffert").val(output)
    $(".datumOffertText").val(output)
    formatDateDDMMYYYY("datumOffert")

    var y = d.getFullYear()

    y = y.toString().substr(2,2)

    $(".edit_kvJahr").val(y)

    $(".datumAnfrage").val("")
    $(".datumAnfrageText").val("")

    $(".fruehUmsetzung").val("")
    $(".fruehUmsetzungText").val("")    
    $(".fruehUmsetzungInfo").val("")    

    $(".geplUmsetzung").val("")
    $(".geplUmsetzungText").val("")     

    $(".geplFertigstellung").val("")
    $(".geplFertigstellungText").val("")     


    async_DBMODULE.getMaxKVNummerJahr(d.getFullYear().toString()).then(function(result_kvNummer) 
    {
        $(".edit_kvNummer").val(result_kvNummer)
        num = $(".edit_kvNummer").val()

        async_DBMODULE.getMaxKVTeil(d.getFullYear().toString(), num).then(function(result_kvTeil) 
        {
            if (parseInt(result_kvTeil) <= 0)
                result_kvTeil = 1

            $(".edit_kvTeil").val(result_kvTeil)
            $(".edit_kvVariante").val('1')
            $(".edit_kvAufstellung").val('1')

            $(".lbl_offert_kvNummer").html(y + String(num).padStart(4,'0') + ' / U ' + ' / 1 - A')

            $('.edit_offertvariante_select').val(1).trigger('change')

            console.log('FERTIG')
        })        
    })       

    $("#datumAnfrage").val("")
    $("#fruehUmsetzung").val("")
    $("#geplUmsetzung").val("")
    $("geplFertigstellung").val("")

    $(".edit_kontakt_artanfrage_field").val("")
    
    //textarea
    $("#betreff").val("")

    $('.arbeitsaufwandTable').empty()
    $('.materialaufwandTable').empty()

    $('#gesArbeitsaufwandStd').val('0,00')
    $('#gesArbeitsaufwandPrEin').val('0,00')
    $('#sumMaterialaufwandNetto').val('0,00')
    $('#sumMaterialaufwand').val('0,00')

}

function emptyFieldsVariant(p_args)
{
    // 0 variantid
    // 1 kvjahr
    // 2 kvnummer
    // 3 variantKuerzel
    // 4 kz_offiziell

    $('.offertFormOverlay').css('display','none')

    $(".edit_kontakt_select").select2()
    $(".edit_kontakt2_select").select2()
    $(".edit_anfrageart_select").select2()
    $(".edit_offertvariante_select").select2()
    $(".editCopy_offertvariante_select").select2()

    $(".edit_kontakt_firma_field").val("")
    if ($(".edit_kontakt_firma_field").hasClass("overwrite"))
    {
        $(".edit_kontakt_firma_field").removeClass("overwrite")
    }

    $(".edit_kontakt_vorname_field").val("")
    if ($(".edit_kontakt_vorname_field").hasClass("overwrite"))
    {
        $(".edit_kontakt_vorname_field").removeClass("overwrite")
    }

    $(".edit_kontakt_nachname_field").val("")
    if ($(".edit_kontakt_nachname_field").hasClass("overwrite"))
    {      
        $(".edit_kontakt_nachname_field").removeClass("overwrite")
    }

    $(".edit_kontakt_kn_field").val("")
    if ($(".edit_kontakt_kn_field").hasClass("overwrite"))
    {
        $(".edit_kontakt_kn_field").removeClass("overwrite")
    }
    

    $(".edit_kontakt_select").val(-1).trigger('change')
    $(".edit_kontakt2_select").val(-1).trigger('change')
    $(".edit_anfrageart_select").val(-1).trigger('change')
    $(".edit_offertvariante_select").val(p_args[0]).trigger('change')
    $(".edit_offertvariante_select").prop('disabled', 'disabled')

    var d = new Date();

    var month = d.getMonth()+1;
    var day = d.getDate();
    
    var output = d.getFullYear() + '-' +
        (month<10 ? '0' : '') + month + '-' +
        (day<10 ? '0' : '') + day;
    
    $(".datumOffert").val(output)
    $(".datumOffertText").val(output)
    formatDateDDMMYYYY("datumOffert")

    //alert('kvnummer: ' + p_args[2])

    async_DBMODULE.getMaxKVNummerJahr(p_args[1],p_args[0]).then(function(result_kvNummer) 
    {
        if (p_args[0] == 3 || p_args[0] == 4)
        { 
            num = result_kvNummer
        }
        else
        {
            num = p_args[2]
        }

        $(".edit_kvNummer").val(result_kvNummer)
        //num = $(".edit_kvNummer").val()

        // num mit p_args[2] ersetzen
        num = p_args[2]

        async_DBMODULE.getMaxKVTeil(p_args[1], num, p_args[4]).then(function(result_kvTeil) 
        {
            if (parseInt(result_kvTeil) <= 0) 
                result_kvTeil = 1

            if (parseInt(p_args[4]) == 1)
            {
                // alert('set o')
                $('input#kzOffiziell').val(1)
                char_offiziell = 'A'
            }
                
            else
            {
                // alert('set i')
                $('input#kzOffiziell').val(0)
                char_offiziell = 'B'
            }
                
    
            $(".lbl_offert_kvNummer").html(String(p_args[1]).substring(2,4) + String(num).padStart(3,'0') + ' / '+ p_args[3] + ' / ' + result_kvTeil + ' - ' + char_offiziell)   
            //$(".lbl_offert_kvNummer").html(String(p_args[1]).substring(2,4) + String(num).padStart(3,'0') + ' / '+ char_offiziell + ' / '+ p_args[3] + ' / ' + result_kvTeil)
    
            $(".edit_kvJahr").val(String(p_args[1]).substring(2,4))
            $(".edit_kvNummer").val(String(num).padStart(3,'0'))
            $(".edit_kvTeil").val(result_kvTeil)
            $(".edit_kvVariante").val(p_args[3])
            $(".edit_kvAufstellung").val('1')
        })      

    })

    $("#datumAnfrage").val("")
    $("#fruehUmsetzung").val("")
    $("#geplUmsetzung").val("")
    $("geplFertigstellung").val("")

    $(".edit_kontakt_artanfrage_field").val("")
    
    //textarea
    $("#betreff").val("")

    $('.arbeitsaufwandTable').empty()
    $('.materialaufwandTable').empty()

    $('#gesArbeitsaufwandStd').val('0,00')
    $('#gesArbeitsaufwandPrEin').val('0,00')
    $('#sumMaterialaufwandNetto').val('0,00')
    $('#sumMaterialaufwand').val('0,00')
}

ipcRenderer.on('empty-input-fields-offert-variant', (event, arg) => 
{
    console.log('empty variante: ' + arg)

    emptyFieldsVariant(arg)

    $('#saveOffert').hide()
    $('#addOffert').show()
    
    console.log('tablesvariant emptied.. haha')

    console.log('kzOffiziell set...')
    $('input#kzOffiziell').val(arg[4])

})

ipcRenderer.on('fill-edit-offert-window', (event, arg) => 
{        
    emptyFields()
    offertUID = arg[0]
    kzCopy = arg[1]


    $(".edit_offertvariante_select").prop('disabled', 'disabled')

    $('#inp_offertUID').val(offertUID)
    //alert(offertUID)

    $('#newPartChkbox').prop('checked', false)
    $('#newKVChkbox').prop('checked', false)
    
    if (kzCopy == 1)
    {
        $('#addOffert').show()
        $('#saveOffert').hide()

        async_DBMODULE.getKVNummerByOffertUID(offertUID).then(function(result_kvNummer)
        {
            $('.dSwitchCopy').trigger('click')
            $('.offertFormOverlay').css('display','flex')
            $('.dialogPartAorB').show()

            $('.dialogLabel').html(result_kvNummer + ' kopieren')
            $('.dialogBody').html('')  

            dialogLabel = $('.dialogLabel').html()
            split_dialogLabel = String(dialogLabel).split('/')
        
            if (split_dialogLabel.length > 3)
            {
                $('.dSwitchDivide').hide()
                $('.dialogNewPartCheckbox').show()
            }
            else
            {
                $('.dSwitchDivide').show()
                $('.dialogNewPartCheckbox').hide()
            }

            $('.dialogLabelDivide').html(result_kvNummer + ' aufteilen')
            $('.dialogBodyDivideL').html(result_kvNummer + ' / 1')         
            $('.dialogBodyDivideR').html(result_kvNummer + ' / 2')   

            $('.arrowicon').show()
            $('.dialogSelect').show()
        })


    }
    else
    {
        $('#addOffert').hide()
        $('#saveOffert').show()

        $('.offertFormOverlay').css('display','none')
        //$(".edit_offertvariante_select").prop('disabled', 'disabled')
    }


    var query = "SELECT * FROM v_offerte WHERE UID = " + offertUID

    db.all(query, [], (err, rows) => 
    {
        if (err) 
        {
          console.log('DB Fehler: ' + err);
          throw err;
        }

        rows.forEach((row) => 
        {              
            $(".edit_kontakt_select").val(row.FK_KONTAKT_UID).trigger('change')
            $(".edit_kontakt2_select").val(row.FK_KONTAKT2_UID).trigger('change')
            $(".edit_anfrageart_select").val(row.FK_ANFRAGEART_UID).trigger('change')
            $(".edit_offertvariante_select").val(row.KV_3_VARIANTE).trigger('change')

            $(".edit_kontakt_firma_field").val(row.KONTAKT_FIRMA)
            $(".edit_kontakt_vorname_field").val(row.KONTAKT_VORNAME)
            $(".edit_kontakt_nachname_field").val(row.KONTAKT_NACHNAME)
            $(".edit_kontakt_kn_field").val(row.KONTAKT_GOOGLEGUID)

            $(".edit_kontakt_adresse_ow").val(row.KONTAKT_STRASSE)
            $(".edit_kontakt_adresse_ort").val(row.KONTAKT_ORT)
            $(".edit_kontakt_telefon_ow").val(row.KONTAKT_TEL)
            $(".edit_kontakt_email_ow").val(row.KONTAKT_EMAIL)
        
            $(".edit_kontakt_referenz_field").val(row.REFERENZ)
    
            // muss im Format yyyy-MM-dd gesetzt werden derzeit dd.mm.yyyy
            // var a = String(row.AUSTELLUNGSDATUM)            

            // var parts = a.split('.')
            // var chr_date = parts[2] + '-' + parts[1].toString().padStart(2,'0') + '-' + parts[0].toString().padStart(2,'0')
                    
            if (row.AUSTELLUNGSDATUM != "")
            {
                $(".datumOffert").val(formatDateForDateField(String(row.AUSTELLUNGSDATUM)))
                $(".datumOffertText").val(row.AUSTELLUNGSDATUM)
            }

            jahr = row.KV_0_JAHR
            jahr = jahr.substring(2,4)

            $(".edit_kvJahr").val(jahr)
            $(".edit_kvNummer").val(pad(row.KV_1_NUMMER,3))

            // get max kv2teil from kv
            // async_DBMODULE.getMaxKVTeil

            teil = ''

            if (kzCopy == 1)
            {
                async_DBMODULE.getMaxKVTeil(row.KV_0_JAHR,row.KV_1_NUMMER).then(function(result_kvTeil) 
                {
                    teil = row.KV_2_TEIL

                    $(".edit_kvTeil").val(String(result_kvTeil))
                    $(".edit_kvVariante").val(row.KV_3_VARIANTE)
                    $(".edit_kvAufstellung").val(row.KV_4_AUFSTELLUNG)
        
                    $(".lbl_offert_kvNummer").html(jahr+pad(row.KV_1_NUMMER,3)+' / '+String(parseInt(result_kvTeil))+' / '+row.VARIANTE_KUERZEL+' / '+row.KV_4_AUFSTELLUNG)
                    //$('.dialogBody').html(jahr+pad(row.KV_1_NUMMER,3)+' / '+String(parseInt(result_kvTeil)) +' / '+row.VARIANTE_KUERZEL+' / '+row.KV_4_AUFSTELLUNG + ' kopieren')
                })
            }
            else
            {
                teil = row.KV_2_TEIL

                $(".edit_kvTeil").val(String(teil))
                $(".edit_kvVariante").val(row.KV_3_VARIANTE)
                $(".edit_kvAufstellung").val(row.KV_4_AUFSTELLUNG)
    
                //$(".lbl_offert_kvNummer").html(jahr+pad(row.KV_1_NUMMER,3)+' / '+String(teil)+' / '+row.VARIANTE_KUERZEL+' / '+row.KV_4_AUFSTELLUNG)
                $(".lbl_offert_kvNummer").html(row.KV_NUMMER + ' - BEARBEITEN')
            }
            

            // $(".edit_kvTeil").val(String(teil))
            // $(".edit_kvVariante").val(row.KV_3_VARIANTE)
            // $(".edit_kvAufstellung").val(row.KV_4_AUFSTELLUNG)

            // $(".lbl_offert_kvNummer").html(jahr+pad(row.KV_1_NUMMER,3)+' / '+String(teil)+' / '+row.VARIANTE_KUERZEL+' / '+row.KV_4_AUFSTELLUNG)
    
            if (row.ANFRAGE_DATUM != "")
            {
                $(".datumAnfrage").val(formatDateForDateField(String(row.ANFRAGE_DATUM)))
                $(".datumAnfrageText").val(row.ANFRAGE_DATUM)
            }

            if (row.FRUEHEST_MOEGLICHE_UMSETZUNG != "")
            {
                $(".fruehUmsetzung").val(formatDateForDateField(String(row.FRUEHEST_MOEGLICHE_UMSETZUNG)))
                $(".fruehUmsetzungText").val(row.FRUEHEST_MOEGLICHE_UMSETZUNG)
            }
            $(".fruehUmsetzungInfo").val(row.FRUEHEST_MOEGLICHE_UMSETZUNG_TEXT)

            if (row.GEPLANTE_UMSETZUNG != "")
            {            
                $(".geplUmsetzung").val(formatDateForDateField(String(row.GEPLANTE_UMSETZUNG)))
                $(".geplUmsetzungText").val(row.GEPLANTE_UMSETZUNG)
            }

            if (row.GEPLANTE_FERTIGSTELLUNG != "")
            {            
                $(".geplFertigstellung").val(formatDateForDateField(String(row.GEPLANTE_FERTIGSTELLUNG)))
                $(".geplFertigstellungText").val(row.GEPLANTE_FERTIGSTELLUNG)
            }
        
            $(".edit_kontakt_artanfrage_field").val(row.ANFRAGE_ART)
            
            //textarea
            $("#betreff").val(row.BETREFF)            

            var table = $('.arbeitsaufwandTable')
            var count_rows = $('.aufwandTable-row').length
            var i = 1

            var query_arbeitsaufwand = "SELECT * FROM v_offert_arbeit WHERE FK_OFFERT_UID = " + offertUID + " ORDER BY OFFERT_POS"
            db.all(query_arbeitsaufwand, [], (err, rowsA) => 
            {
                if (err) 
                {
                  console.log('DB query_arbeitsaufwand: ' + err);
                  throw err;
                }
                
                var ms = $('select#multiselect')
                var msOptions = $('select#multiselect option')

                var msTo = $('select#multiselect_to')
                var msOptionsTo = $('select#multiselect_to option')

                msOptions.remove()
                msOptionsTo.remove()

                headerSumArbeitPart1 = 0
                headerSumArbeitPart1Container = $('.dividePosArbeit > .container > div.row')[0].children[0].children[0]

                headerSumArbeitPart2 = 0
                headerSumArbeitPart2Container = $('.dividePosArbeit > .container > div.row')[0].children[2].children[0]

                headerSumArbeitPart2Container.innerText = '€ 0,00'

                rowsA.forEach((rowA) => 
                {  
                    //
                    // multiselect - TEILEN
                    //

                    var o = new Option(String(rowA.UID) + ' - ' + rowA.BESCHREIBUNG + ' / ' + rowA.GESAMTBETRAG, rowA.UID)
                    ms.append(o)

                    headerSumArbeitPart1 += parseFloat(String(rowA.GESAMTBETRAG).replace('€','').replace(',','.').replace(' ',''))

                    if (rowA.KZ_PAUSCHALE == 0)
                    {
                        var html = '<div class="form-group row aufwandTable-row std" data-uid="'+rowA.UID+'" >' +                                                  
                                            '<div class="col-sm-1 remove_arbeitsaufwand_std" id="remove_arbeitsaufwand">' + 
                                                '<div class="row-pos-del">' +
                                                    '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-dash-circle-fill" viewBox="0 0 16 16">' +
                                                        '<path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM4.5 7.5a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1h-7z"/>' +
                                                    '</svg>' +                   
                                                '</div>' +      
                                                '<p class="row-pos-number">' + (count_rows+i) + '</p>' +          
                                                // '<p class="add_arbeitsaufwand_text_pos"><label for="arbeitsaufwandBeschreibung" id="mat_pos" class="col-form-label-pos-std">' +
                                                //     '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-alarm" viewBox="0 0 16 16">' +
                                                //         '<path d="M8.5 5.5a.5.5 0 0 0-1 0v3.362l-1.429 2.38a.5.5 0 1 0 .858.515l1.5-2.5A.5.5 0 0 0 8.5 9V5.5z"/>' +
                                                //         '<path d="M6.5 0a.5.5 0 0 0 0 1H7v1.07a7.001 7.001 0 0 0-3.273 12.474l-.602.602a.5.5 0 0 0 .707.708l.746-.746A6.97 6.97 0 0 0 8 16a6.97 6.97 0 0 0 3.422-.892l.746.746a.5.5 0 0 0 .707-.708l-.601-.602A7.001 7.001 0 0 0 9 2.07V1h.5a.5.5 0 0 0 0-1h-3zm1.038 3.018a6.093 6.093 0 0 1 .924 0 6 6 0 1 1-.924 0zM0 3.5c0 .753.333 1.429.86 1.887A8.035 8.035 0 0 1 4.387 1.86 2.5 2.5 0 0 0 0 3.5zM13.5 1c-.753 0-1.429.333-1.887.86a8.035 8.035 0 0 1 3.527 3.527A2.5 2.5 0 0 0 13.5 1z"/>' +
                                                //     '</svg>' +
                                                // '</label></p>' +
                                            '</div>' +                            
                                            '<div class="col-sm-1 arbeitsaufwandWS">' +
                                                '<input type="checkbox" class="form-control edit_offert_checkbox arbeitsaufwandWorkshop" id="arbeitsaufwandWorkshop" name="arbeitsaufwandBeschreibung" />' +
                                            '</div>' +                        
                                            '<div class="col-sm-4">' +
                                                '<input type="text" class="form-control edit_offert_field arbeitsaufwandBeschreibung" id="arbeitsaufwandBeschreibung" name="arbeitsaufwandBeschreibung" value="'+rowA.BESCHREIBUNG+'" />' +
                                            '</div>' +
                                            '<div class="col-sm-1">' +                                                                        
                                                '<input type="text" class="form-control edit_offert_field arbeitsaufwandStd" name="arbeitsaufwandStd" id="arbeitsaufwandStd" pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$" data-type="currency" placeholder="0,00" value="'+rowA.AUFWAND+'"></input>' +
                                            '</div>' +	             
                                            '<div class="col-sm-1">' +                                                
                                                '<input type="text" class="form-control edit_offert_field arbeitsaufwandeinzPreisNetto" name="arbeitsaufwandeinzPreisNetto" id="arbeitsaufwandeinzPreisNetto" pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$" data-type="currency" placeholder="€ 0,00" value="€ '+parseFloat(String(rowA.STUNDENSATZ_NETTO).replace('.',',')).toFixed(2)+'" disabled></input>' +
                                            '</div>' +	                                                        
                                            '<div class="col-sm-1">' +                                                
                                                '<input type="text" class="form-control edit_offert_field arbeitsaufwandeinzPreis" name="arbeitsaufwandeinzPreis" id="arbeitsaufwandeinzPreis" pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$" data-type="currency" placeholder="€ 0,00" value="'+rowA.STUNDENSATZ+'"></input>' +
                                            '</div>' +	
                                            '<div class="col-sm-2">' +                                                
                                                '<input type="text" class="form-control edit_offert_field arbeitsaufwandPreisNetto" name="arbeitsaufwandPreisNetto" id="arbeitsaufwandPreisNetto" pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$" data-type="currency" placeholder="€ 0,00" value="€ '+parseFloat(String(rowA.GESAMTBETRAG_NETTO).replace('.',',')).toFixed(2)+'" disabled></input>' +
                                            '</div>' +	                                           
                                            '<div class="col-sm-2">' +                                                
                                                '<input type="text" class="form-control edit_offert_field arbeitsaufwandPreis" name="arbeitsaufwandPreis" id="arbeitsaufwandPreis" pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$" data-type="currency" placeholder="€ 0,00" value="'+rowA.GESAMTBETRAG+'"></input>' +
                                            '</div>' +	
                                    '</div>'
                    }
                    else
                    {
                        var html = '<div class="form-group row aufwandTable-row p" data-uid="'+rowA.UID+'" >' +                                                                                             
                                            '<div class="col-sm-1 remove_arbeitsaufwand_pauschale" id="remove_arbeitsaufwand">' +
                                                '<div class="row-pos-del">' +
                                                    '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-dash-circle-fill" viewBox="0 0 16 16">' +
                                                        '<path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM4.5 7.5a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1h-7z"/>' +
                                                    '</svg>' +                    
                                                '</div>' +
                                                '<p class="row-pos-number">' + (count_rows+i) + '</p>' + 
                                                // '<p class="add_arbeitsaufwand_text_pos"><label for="arbeitsaufwandBeschreibung" id="mat_pos" class="col-form-label-pos-pauschale">'+                            
                                                //     '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-asterisk" viewBox="0 0 16 16">' +
                                                //     '<path d="M8 0a1 1 0 0 1 1 1v5.268l4.562-2.634a1 1 0 1 1 1 1.732L10 8l4.562 2.634a1 1 0 1 1-1 1.732L9 9.732V15a1 1 0 1 1-2 0V9.732l-4.562 2.634a1 1 0 1 1-1-1.732L6 8 1.438 5.366a1 1 0 0 1 1-1.732L7 6.268V1a1 1 0 0 1 1-1z"/>' +
                                                //     '</svg>' +                            
                                                // '</label></p>' +        
                                            '</div>' +         
                                            '<div class="col-sm-1 max50">' +        
                                            '</div>' +                                         
                                            '<div class="col-sm-4">' +
                                                '<input type="text" class="form-control edit_offert_field arbeitsaufwandBeschreibung" id="arbeitsaufwandBeschreibung" name="arbeitsaufwandBeschreibung" value="'+rowA.BESCHREIBUNG+'" />' +               
                                            '</div>' +   
                                            '<div class="col-sm-3">' +                                                
                                            '</div>' +	
                                            '<div class="col-sm-2">' +                                                
                                                '<input type="text" class="form-control edit_offert_field arbeitsaufwandPreisNetto" name="arbeitsaufwandPreisNetto" id="arbeitsaufwandPreisNetto" pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$" data-type="currency" placeholder="€ 0,00" value="€ '+parseFloat(String(rowA.GESAMTBETRAG_NETTO).replace('.',',')).toFixed(2)+'" disabled></input>' +
                                            '</div>' +	                                            
                                            '<div class="col-sm-2">' +                                                
                                                '<input type="text" class="form-control edit_offert_field arbeitsaufwandPreis" name="arbeitsaufwandPreis" id="arbeitsaufwandPreis" pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$" data-type="currency" placeholder="€ 0,00" value="'+rowA.GESAMTBETRAG+'"></input>' +
                                            '</div>' +	
                                    '</div>'

                    }

                    table.append(html)  

                    i = i + 1
                })

                headerSumArbeitPart1Container.innerText = '€ ' + String(parseFloat(headerSumArbeitPart1).toFixed(2)).replace('.',',')

            })


            var matTable = $('.materialaufwandTable')
            var mat_count_rows = $('.materialaufwandTable-row').length       
            var j = 1 
        
            var query_materialaufwand = "SELECT * FROM v_offert_material WHERE FK_OFFERT_UID = " + offertUID + " ORDER BY OFFERT_POS"
        
            db.all(query_materialaufwand, [], (err, rowsB) => 
            {
                if (err) 
                {
                  console.log('error in addMaterialPosition(): ' + err);
                  throw err;
                }
        
                var msMat = $('select#multiselectmat')
                var msMatOptions = $('select#multiselectmat option')

                var msMatTo = $('select#multiselectmat_to')
                var msMatOptionsTo = $('select#multiselectmat_to option')

                msMatOptions.remove()
                msMatOptionsTo.remove()

                headerSumMaterialPart1 = 0
                headerSumMaterialPart1Container = $('.dividePosMaterial > .container > div.row')[0].children[0].children[0]

                headerSumMaterialPart2 = 0
                headerSumMaterialPart2Container = $('.dividePosMaterial > .container > div.row')[0].children[2].children[0]

                headerSumMaterialPart2Container.innerText = '€ 0,00'

                rowsB.forEach((rowB) => 
                {  
                    //
                    // multiselect - TEILEN
                    //

                    var o = new Option(String(rowB.UID) + ' - ' + rowB.ARTIKELNAME + ' / ' + rowB.GESAMTBETRAG, rowB.UID)
                    msMat.append(o)

                    headerSumMaterialPart1 += parseFloat(String(rowB.GESAMTBETRAG).replace('€','').replace(',','.').replace(' ',''))
                    

                    var html = '<div class="form-group row materialaufwandTable-row" data-uid="'+rowB.UID+'" id="'+rowB.FK_MATERIAL_UID+'" >' +                        
                                    '<div class="col-sm-1 remove_materialaufwand" id="remove_materialaufwand">' + 
                                        '<div class="row-pos-del">' +
                                            '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-dash-circle-fill" viewBox="0 0 16 16">' +
                                                '<path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM4.5 7.5a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1h-7z"/>' +
                                            '</svg>' +                   
                                        '</div>' +      
                                        '<p class="row-pos-number">' + (mat_count_rows+j) + '</p>' +                                       
                                    '</div>' +                            
                                    '<div class="col-sm-1 max50">' +                                        
                                    '</div>' +                        
                                    '<div class="col-sm-4">' +
                                        '<input type="text" class="form-control edit_offert_field materialaufwandBeschreibung" id="materialaufwandBeschreibung" name="materialaufwandBeschreibung" value="'+ rowB.ARTIKELNAME  +'" />' +
                                    '</div>' +
                                    '<div class="col-sm-1">' +
                                        '<input type="text" class="form-control edit_offert_field materialaufwandEinheit" id="materialaufwandEinheit" name="materialaufwandEinheit" value="'+rowB.VERKAUFSEINHEIT+'" disabled/>' +
                                    '</div>' +                            
                                    '<div class="col-sm-1">' +
                                        '<input type="text" class="form-control edit_offert_field materialVPreisNetto" id="materialVPreisNetto" name="materialVPreisNetto" value="€ '+String(rowB.EINKAUFSPREIS_PRO_EINHEIT).replace('.',',')+'" disabled/>' +                         
                                    '</div>' +                                                    
                                    '<div class="col-sm-1">' +
                                        '<input type="text" class="form-control edit_offert_field materialVPreis" id="materialVPreis" name="materialVPreis" value="'+rowB.VERKAUFSPREIS+'" />' +                         
                                    '</div>' +                            
                                    '<div class="col-sm-1">' +                                                             
                                        '<input type="text" class="form-control edit_offert_field materialaufwandAnzahl" name="materialaufwandAnzahl" id="materialaufwandAnzahl" pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$" data-type="currency" placeholder="0,00" value="'+rowB.ANZAHL_VERKAUFSEINHEITEN+'"></input>' +
                                    '</div>' +	                        
                                    '<div class="col-sm-1">' +                                                                                                     
                                    '</div>' +                                    
                                    '<div class="col-sm-2">' +                                        
                                        '<input type="text" class="form-control edit_offert_field materialaufwandPreis" name="materialaufwandPreis" id="materialaufwandPreis" pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$" data-type="currency" placeholder="€ 0,00" value="'+rowB.GESAMTBETRAG+'"></input>' +
                                    '</div>' +	
                                '</div>'                    
        
                    matTable.append(html)  

                    j = j + 1
                });        

                headerSumMaterialPart1Container.innerText = '€ ' + String(parseFloat(headerSumMaterialPart1).toFixed(2)).replace('.',',')
        
            });    

        });     
        
    }); 
  
})

ipcRenderer.on('fill-edit-offert-window-sum', (event, arg) => 
{          
    refreshArbeitsaufwandStd()  
    refreshArbeitsaufwandSums()

    refreshMaterialaufwandSum()
    refreshMaterialaufwandGesamt()
})


function pad (str, max) 
{
    str = str.toString();
    return str.length < max ? pad("0" + str, max) : str;
}

function addPosArbeit()
{
    var table = $('.arbeitsaufwandTable')

    var count_rows = $('.aufwandTable-row').length        

    var html = '<div class="form-group row aufwandTable-row std" data-uid="-1">' +                        
                    '<div class="col-sm-1 remove_arbeitsaufwand_std" id="remove_arbeitsaufwand">' + 
                        '<div class="row-pos-del">' +
                            '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-dash-circle-fill" viewBox="0 0 16 16">' +
                                '<path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM4.5 7.5a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1h-7z"/>' +
                            '</svg>' +                   
                        '</div>' +      
                        '<p class="row-pos-number">' + (count_rows+1) + '</p>' +          
                        // '<p class="add_arbeitsaufwand_text_pos"><label for="arbeitsaufwandBeschreibung" id="mat_pos" class="col-form-label-pos-std">' +
                        //     '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" class="bi bi-alarm" viewBox="0 0 16 16">' +
                        //         '<path d="M8.5 5.5a.5.5 0 0 0-1 0v3.362l-1.429 2.38a.5.5 0 1 0 .858.515l1.5-2.5A.5.5 0 0 0 8.5 9V5.5z"/>' +
                        //         '<path d="M6.5 0a.5.5 0 0 0 0 1H7v1.07a7.001 7.001 0 0 0-3.273 12.474l-.602.602a.5.5 0 0 0 .707.708l.746-.746A6.97 6.97 0 0 0 8 16a6.97 6.97 0 0 0 3.422-.892l.746.746a.5.5 0 0 0 .707-.708l-.601-.602A7.001 7.001 0 0 0 9 2.07V1h.5a.5.5 0 0 0 0-1h-3zm1.038 3.018a6.093 6.093 0 0 1 .924 0 6 6 0 1 1-.924 0zM0 3.5c0 .753.333 1.429.86 1.887A8.035 8.035 0 0 1 4.387 1.86 2.5 2.5 0 0 0 0 3.5zM13.5 1c-.753 0-1.429.333-1.887.86a8.035 8.035 0 0 1 3.527 3.527A2.5 2.5 0 0 0 13.5 1z"/>' +
                        //     '</svg>' +
                        // '</label></p>' +
                    '</div>' +                            
                    '<div class="col-sm-1 arbeitsaufwandWS">' +
                        '<input type="checkbox" class="form-control edit_offert_checkbox arbeitsaufwandWorkshop" id="arbeitsaufwandWorkshop" name="arbeitsaufwandBeschreibung" />' +
                    '</div>' +                        
                    '<div class="col-sm-4">' +
                        '<input type="text" class="form-control edit_offert_field arbeitsaufwandBeschreibung" id="arbeitsaufwandBeschreibung" name="arbeitsaufwandBeschreibung" value="Stundenarbeit Beschreibung" />' +
                    '</div>' +
                    '<div class="col-sm-1">' +                                                  
                        '<input type="text" class="form-control edit_offert_field arbeitsaufwandStd" name="arbeitsaufwandStd" id="arbeitsaufwandStd" pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$" data-type="currency" placeholder="0,00"></input>' +
                    '</div>' +	                        
                    '<div class="col-sm-1">' +                        
                        '<input type="text" class="form-control edit_offert_field arbeitsaufwandeinzPreisNetto" name="arbeitsaufwandeinzPreisNetto" id="arbeitsaufwandeinzPreisNetto" pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$" data-type="currency" placeholder="€ 0,00" disabled></input>' +
                    '</div>' +	                    
                    '<div class="col-sm-1">' +                        
                        '<input type="text" class="form-control edit_offert_field arbeitsaufwandeinzPreis" name="arbeitsaufwandeinzPreis" id="arbeitsaufwandeinzPreis" pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$" data-type="currency" placeholder="€ 0,00"></input>' +
                    '</div>' +	
                    '<div class="col-sm-2">' +                        
                        '<input type="text" class="form-control edit_offert_field arbeitsaufwandPreisNetto" name="arbeitsaufwandPreisNetto" id="arbeitsaufwandPreisNetto" pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$" data-type="currency" placeholder="€ 0,00" disabled></input>' +
                    '</div>' +	                    
                    '<div class="col-sm-2">' +                        
                        '<input type="text" class="form-control edit_offert_field arbeitsaufwandPreis" name="arbeitsaufwandPreis" id="arbeitsaufwandPreis" pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$" data-type="currency" placeholder="€ 0,00"></input>' +
                    '</div>' +	
               '</div>'


    if ($(".aufwandTable-row.std").length >= 1)
    {
        var v = $(".aufwandTable-row.std").last().find('#arbeitsaufwandeinzPreis').val()    
    }    

    table.append(html)      

    if ($(".aufwandTable-row.std").length > 1)
    {
        $(".aufwandTable-row.std").last().find('#arbeitsaufwandeinzPreis').val(v)
    }    

    $(".aufwandTable-row.std").last().find('#arbeitsaufwandBeschreibung').focus()
    $(".aufwandTable-row.std").last().find('#arbeitsaufwandBeschreibung').select()
    console.log('focus set')
}

function addPosPauschale()
{
    var table = $('.arbeitsaufwandTable')

    var count_rows = $('.aufwandTable-row').length        

    var html = '<div class="form-group row aufwandTable-row p" data-uid="-1">' +                        
                    '<div class="col-sm-1 remove_arbeitsaufwand_pauschale" id="remove_arbeitsaufwand">' +
                        '<div class="row-pos-del">' +
                            '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-dash-circle-fill" viewBox="0 0 16 16">' +
                                '<path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM4.5 7.5a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1h-7z"/>' +
                            '</svg>' +                    
                        '</div>' +
                        '<p class="row-pos-number">' + (count_rows+1) + '</p>' + 
                        // '<p class="add_arbeitsaufwand_text_pos"><label for="arbeitsaufwandBeschreibung" id="mat_pos" class="col-form-label-pos-pauschale">'+                            
                        //     '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-asterisk" viewBox="0 0 16 16">' +
                        //       '<path d="M8 0a1 1 0 0 1 1 1v5.268l4.562-2.634a1 1 0 1 1 1 1.732L10 8l4.562 2.634a1 1 0 1 1-1 1.732L9 9.732V15a1 1 0 1 1-2 0V9.732l-4.562 2.634a1 1 0 1 1-1-1.732L6 8 1.438 5.366a1 1 0 0 1 1-1.732L7 6.268V1a1 1 0 0 1 1-1z"/>' +
                        //     '</svg>' +                            
                        // '</label></p>' +        
                    '</div>' +         
                    '<div class="col-sm-1 max50">' +        
                    '</div>' +                                         
                    '<div class="col-sm-4">' +
                        '<input type="text" class="form-control edit_offert_field arbeitsaufwandBeschreibung" id="arbeitsaufwandBeschreibung" name="arbeitsaufwandBeschreibung" value="Pauschale" />' +
                    '</div>' +
                    '<div class="col-sm-3">' +                                                   
                    '</div>' +	                        
                    '<div class="col-sm-2">' +
                        '<input type="text" class="form-control edit_offert_field arbeitsaufwandPreisNetto" name="arbeitsaufwandPreisNetto" id="arbeitsaufwandPreisNetto" pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$" data-type="currency" placeholder="€ 0,00" disabled></input>' +
                    '</div>' +	
                    '<div class="col-sm-2">' +                      
                        '<input type="text" class="form-control edit_offert_field arbeitsaufwandPreis" name="arbeitsaufwandPreis" id="arbeitsaufwandPreis" pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$" data-type="currency" placeholder="€ 0,00"></input>' +
                    '</div>' +	
               '</div>'

    table.append(html)     

    $(".aufwandTable-row.p").last().find('#arbeitsaufwandBeschreibung').focus()
    $(".aufwandTable-row.p").last().find('#arbeitsaufwandBeschreibung').select()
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

function fillKontaktData(uid)
{
    var f_firma = $('.edit_kontakt_firma_field')
    var f_vorname = $('.edit_kontakt_vorname_field')
    var f_nachname = $('.edit_kontakt_nachname_field')
    var f_kundennummer = $('.edit_kontakt_kn_field')

    var sel_email = $('.edit_kontakt_email_select')
    var sel_telnr = $('.edit_kontakt_tel_select')
    var sel_adr = $('.edit_kontakt_adresse_select')

    sel_email.select2()
    sel_telnr.select2()
    sel_adr.select2()

    sel_email.empty().trigger('change')
    $('.count_e').html('0')
    sel_telnr.empty().trigger('change')
    $('.count_t').html('0')
    sel_adr.empty().trigger('change')
    $('.count_a').html('0')


    let sql = 'SELECT * FROM v_kontakte WHERE UID = ' + uid

    db.all(sql, [], (err, rows) => 
    {
        if (err) 
        {
          console.log('DB Fehler: ' + err);
          throw err;
        }

        rows.forEach((row) => 
        {              
            if (f_firma.val() == "")
            {
                f_firma.removeClass('overwrite')
                f_firma.val(row.ORGANISATION)
            }
            else
            {
                if (f_firma.val() != row.ORGANISATION) 
                {
                    //f_firma.addClass('overwrite')        
                    f_firma.val(row.ORGANISATION)     
                }              
                else
                {
                    f_firma.removeClass('overwrite')
                }  
                
            }

            if (f_vorname.val() == "")
            {
                f_vorname.removeClass('overwrite')
                f_vorname.val(row.VORNAME)
            }
            else
            {
                if (f_vorname.val() != row.VORNAME) 
                {
                    //f_vorname.addClass('overwrite')
                    f_vorname.val(row.VORNAME)
                }            
                else
                {
                    f_vorname.removeClass('overwrite')
                }                                       
            }

            if (f_nachname.val() == "")
            {
                f_nachname.removeClass('overwrite')
                f_nachname.val(row.NACHNAME)
            }            
            else
            {         
                if (f_nachname.val() != row.NACHNAME) 
                {
                    //f_nachname.addClass('overwrite') 
                    f_nachname.val(row.NACHNAME)
                }   
                else
                {
                    f_nachname.removeClass('overwrite')
                }
            }

            f_kundennummer.val(row.GOOGLE_GUID)

            $('.edit_kontakt_adresse_ow').val('')
            $('.edit_kontakt_adresse_ort').val('')
            $('.edit_kontakt_telefon_ow').val('')
            $('.edit_kontakt_email_ow').val('')
         
            if (row.EMAILS != null)
            {                
                let sql_emails = 'SELECT * FROM v_ddl_kontaktdaten_emails WHERE fk_kontakt_uid = ' + uid
                let c_e = 0

                db.all(sql_emails, [], (err, rows_emails) => 
                {
                    rows_emails.forEach((row_email) => 
                    {
                        console.log('Email: ' + row_email.bezeichnung)
                        $('.edit_kontakt_email_select').append($('<option>', {
                            value: row_email.uid,
                            text: row_email.bezeichnung
                        }));

                        if (c_e == 0) 
                        {
                            $('.edit_kontakt_email_ow').val(row_email.bezeichnung)                            
                        }

                        c_e++
                    })

                    console.log('Count E: ' + c_e)
                    $('.count_e').html(c_e)
                })
            }   
  
            if (row.TELEFONNUMMERN != null)
            {                            
                let sql_nummern = 'SELECT * FROM v_ddl_kontaktdaten_telnummern WHERE fk_kontakt_uid = ' + uid
                let c_t = 0

                db.all(sql_nummern, [], (err, rows_nummern) => 
                {
                    rows_nummern.forEach((row_nummer) => 
                    {
                        console.log('Telnr: ' + row_nummer.bezeichnung)
                        $('.edit_kontakt_tel_select').append($('<option>', {
                            value: row_nummer.uid,
                            text: row_nummer.bezeichnung
                        }));

                        if (c_t == 0) 
                        {
                            $('.edit_kontakt_telefon_ow').val(row_nummer.bezeichnung)                            
                        }

                        c_t++
                    })

                    console.log('Count T: ' + c_t)
                    $('.count_t').html(c_t)
                })                
            }
            
            $('.edit_kontakt_adresse_ort').val('')
            if (row.ADRESSEN != null)
            {
                let sql_adressen = 'SELECT * FROM v_ddl_kontaktdaten_adressen WHERE fk_kontakt_uid = ' + uid
                let c_a = 0

                db.all(sql_adressen, [], (err, rows_adressen) => 
                {
                    rows_adressen.forEach((row_adresse) => 
                    {
                        console.log('Telnr: ' + row_adresse.bezeichnung)
                        $('.edit_kontakt_adresse_select').append($('<option>', {
                            value: row_adresse.uid,
                            text: row_adresse.bezeichnung
                        }));

                        if (c_a == 0) 
                        {
                            $('.edit_kontakt_adresse_ow').val(row_adresse.strasse)
                            $('.edit_kontakt_adresse_ort').val(row_adresse.plz + ' ' + row_adresse.ort)
                        }

                        c_a++
                    })

                    console.log('Count A: ' + c_a)
                    $('.count_a').html(c_a)
                })         
            }
        });        

    });   

}


function refreshArbeitsaufwandSums()
{
    var sum_std = 0
    var t_std = ""
    var n_std = 0

    var sum_preis = 0
    var t_preis = ""
    var n_preis = 0    

    var sum_preis2 = 0
    var t_preis2 = ""
    var n_preis2 = 0

    var t1 = ""

    $('.aufwandTable-row.std').each(function(e)
    {        
        t_std = $(this).find('#arbeitsaufwandStd').val()
        n_std = parseFloat(t_std.replace(',','.'))
        //n_std = parseFloat(t_std)

        if(isNaN(n_std))
        {         
            n_std = parseFloat("0,00")
        }

        sum_std = parseFloat(sum_std) + parseFloat(n_std)


        t_preis = $(this).find('#arbeitsaufwandeinzPreis').val()
        n_preis = parseFloat(t_preis.substr(1,t_preis.length-1).replace(',','.'))

        if(isNaN(n_preis))
        {         
            n_preis = parseFloat("0,00")
        }

        
        sum_preis = parseFloat(n_std) * parseFloat(n_preis)       
        sum_preis_netto = sum_preis / 1.2
        t1 = sum_preis.toString()

        $(this).find('#arbeitsaufwandPreisNetto').val(sum_preis_netto.toString().replace('.',','))
        formatCurrency($(this).find('#arbeitsaufwandPreisNetto'), true, "blur");    

        $(this).find('#arbeitsaufwandPreis').val(t1.replace('.',','))
        formatCurrency($(this).find('#arbeitsaufwandPreis'), true, "blur");    
    })


    var t2 = ""
    var t2_netto = ""

    $('.aufwandTable-row').each(function(e)
    { 
        t_preis2 = $(this).find('#arbeitsaufwandPreis').val()
        n_preis2 = parseFloat(t_preis2.substr(1,t_preis2.length-1).replace(',','.'))

        if(isNaN(n_preis2))
        {         
            n_preis2 = parseFloat("0,00")
        }
        sum_preis2 = parseFloat(sum_preis2) + parseFloat(n_preis2)   
        sum_preis2_netto = parseFloat(sum_preis2 / 1.2).toFixed(2)

        n_preis_netto = parseFloat(n_preis2 / 1.2).toFixed(2)

        t2 = sum_preis2.toString()
        t2_netto = sum_preis2_netto.toString()

        $(this).find('#arbeitsaufwandPreisNetto').val(n_preis_netto.toString().replace('.',','))
        formatCurrency($(this).find('#arbeitsaufwandPreisNetto'), true, "blur");          
    })

    $('#gesArbeitsaufwandPrEinNetto').val(t2_netto.replace('.',','))
    formatCurrency($('#gesArbeitsaufwandPrEinNetto'), true, "blur");

    $('#gesArbeitsaufwandPrEin').val(t2.replace('.',','))
    formatCurrency($('#gesArbeitsaufwandPrEin'), true, "blur");

}

function refreshArbeitsaufwandStd()
{
    console.log('!!!!!!! refreshArbeitsaufwandStd')

    var sum_std = 0
    var t_std = ""
    var n_std = 0

    var sum_preis = 0
    var t_preis = ""
    var n_preis = 0    


    $('.aufwandTable-row.std').each(function(e)
    {
        t_std = $(this).find('#arbeitsaufwandStd').val()
        n_std = parseFloat(t_std.replace(',','.'))
        //n_std = parseFloat(t_std)

        if(isNaN(n_std))
        {         
            n_std = parseFloat("0,00")
        }

        sum_std = parseFloat(sum_std) + parseFloat(n_std)


        t_preis = $(this).find('#arbeitsaufwandeinzPreis').val()
        n_preis = parseFloat(t_preis.substr(1,t_preis.length-1).replace(',','.'))

        if(isNaN(n_preis))
        {         
            n_preis = parseFloat("0,00")
        }

        n_preis_netto = parseFloat(n_preis / 1.2).toFixed(2)
        sum_preis = parseFloat(n_std * n_preis).toFixed(2)       
    
        var t = sum_preis.toString()

        //Konvert
        $(this).find('#arbeitsaufwandeinzPreisNetto').val(n_preis_netto.toString().replace('.',','))
        formatCurrency($(this).find('#arbeitsaufwandeinzPreisNetto'), true, "blur");                

        $(this).find('#arbeitsaufwandPreis').val(t.replace('.',','))
        formatCurrency($(this).find('#arbeitsaufwandPreis'), true, "blur");                
    })

    var sum_std = 0
    var t_std = ""
    var n_std = 0    
    var t3 = ""

    $('.aufwandTable-row').each(function(e)
    {
        t_std = $(this).find('#arbeitsaufwandStd').val()
        try
        {
            n_std = parseFloat(t_std.replace(',','.'))

            if(isNaN(n_std))
            {         
                n_std = parseFloat("0,00")
            }
            
            sum_std = parseFloat(parseFloat(sum_std) + n_std).toFixed(2)
            console.log('arbeitsaufwandSTD ---- ' + sum_std.toString())
            t3 = sum_std.toString()            
        }
        catch (e1)
        {
            console.log('TYPEERROR CATCHED')  
        }
        
        //n_std = parseFloat(t_std)

        // if(isNaN(n_std))
        // {         
        //     n_std = parseFloat("0,00")
        // }
        
        // sum_std = parseFloat(parseFloat(sum_std) + n_std).toFixed(2)
        // console.log('arbeitsaufwandSTD ---- ' + sum_std.toString())
        // t3 = sum_std.toString()
    })

    $('#gesArbeitsaufwandStd').val(t3.replace('.',','))
    formatCurrency($('#gesArbeitsaufwandStd'), false, "blur"); 

}

function refreshMaterialaufwandGesamt()
{
    console.log('!!!!!!! refreshMaterialaufwandGesamt')

    var sum_preis = 0
    var t_preis = ""
    var n_preis = 0   

    $('.materialaufwandTable-row').each(function(e)
    {        
        t_preis = $(this).find('#materialaufwandPreis').val()
        console.log('t_preis: ' + t_preis)
        n_preis = parseFloat(t_preis.substr(1,t_preis.length-1).replace(',','.'))

        if(isNaN(n_preis))
        {         
            n_preis = parseFloat("0,00")
        }
    
        sum_preis = parseFloat(parseFloat(sum_preis) + parseFloat(n_preis)).toFixed(2)
        console.log('sum_preis: ' + sum_preis)
    })

    sum_preis_netto = sum_preis / 1.2

    $('#sumMaterialaufwand').val(sum_preis.toString().replace('.',','))
    formatCurrency($('#sumMaterialaufwand'), true, "blur");     

    $('#sumMaterialaufwandNetto').val(sum_preis_netto.toString().replace('.',','))
    formatCurrency($('#sumMaterialaufwandNetto'), true, "blur");         
}

function refreshMaterialaufwandSum()
{
    console.log('!!!!!!! refreshMaterialaufwandSum')

    var ges_preis = 0
    var t_std = ""
    var n_std = 0

    var sum_preis = 0
    var t_preis = ""
    var n_preis = 0    

    var sum_stk = 0
    var t_stk = ""
    var n_stk = 0

    var t = ""
    var t2 = ""

    $('.materialaufwandTable-row').each(function(e)
    {
        t_preis = $(this).find('#materialVPreis').val()
        console.log('t_preis: ' + t_preis)
        n_preis = parseFloat(t_preis.substr(1,t_preis.length-1).replace(',','.'))

        if(isNaN(n_preis))
        {         
            n_preis = parseFloat("0,00")
        }
    
        t_stk = $(this).find('#materialaufwandAnzahl').val()
        console.log('t_stk: ' + t_stk)
        n_stk = parseFloat(t_stk.replace(',','.'))
        //n_stk = parseFloat(t_stk)

        if(isNaN(n_stk))
        {         
            n_stk = parseFloat("0,00")
        }

        sum_preis = parseFloat(parseFloat(n_stk) * parseFloat(n_preis)).toFixed(2)        
        t2 = sum_preis.toString()

        $(this).find('#materialaufwandPreis').val(t2.replace('.',','))
        formatCurrency($(this).find('#materialaufwandPreis'), true, "blur");             
                
        ges_preis = parseFloat(parseFloat(ges_preis) + parseFloat(sum_preis)).toFixed(2)
        t = ges_preis.toString()
    })

    ges_preis_netto = ges_preis / 1.2

    $('#sumMaterialaufwand').val(t.replace('.',','))
    formatCurrency($('#sumMaterialaufwand'), true, "blur"); 

    $('#sumMaterialaufwandNetto').val(ges_preis_netto.toString().replace('.',','))
    formatCurrency($('#sumMaterialaufwandNetto'), true, "blur"); 
}


function formatNumber(n) {
  // format number 1000000 to 1,234,567

  return n.replace(/\D/g, "")
  //return n.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ".")
}


function formatCurrency(input, addSymbol, blur) 
{
  // appends $ to value, validates decimal side
  // and puts cursor back in right position.
  

  var input_val = input.val();
  

  if (input_val === "") { return; }
  
  // original length
  var original_len = input_val.length;

  // initial caret position 
  var caret_pos = input.prop("selectionStart");
    
  // check for decimal
  if (input_val.indexOf(",") >= 0) 
  {

    // get position of first decimal
    // this prevents multiple decimals from
    // being entered
    var decimal_pos = input_val.indexOf(",");

    // split number by decimal point
    var left_side = input_val.substring(0, decimal_pos);
    var right_side = input_val.substring(decimal_pos);

    // add commas to left side of number
    left_side = formatNumber(left_side);


    // validate right side
    right_side = formatNumber(right_side);
    
    // On blur make sure 2 numbers after decimal
    if (blur === "blur") {
      right_side += "00";
    }
    
    // Limit decimal to only 2 digits
    right_side = right_side.substring(0, 2);

    // join number by .
    if (addSymbol)
    {
        input_val = "€ " + left_side + "," + right_side;
    }
    else
    {
        input_val = left_side + "," + right_side;        
    }
    

  } 
  else 
  {
    // no decimal entered
    // add commas to number
    // remove all non-digits
    input_val = formatNumber(input_val);

    if (addSymbol)
    {
        input_val = "€ " + input_val;
    }
    else
    {
        input_val = input_val;
    }    
        
    // final formatting
    if (blur === "blur") 
    {
      input_val += ",00";
    }
  }
  
  // send updated string to input
  input.val(input_val);

  // put caret back in the right position
  var updated_len = input_val.length;
  caret_pos = updated_len - original_len + caret_pos;

  if (addSymbol)
  {
    input[0].setSelectionRange(caret_pos, caret_pos);
  }
  else
  {
    
  }
}

function addMaterialPosition(matUID)
{
    if (matUID === undefined) { return }

    var table = $('.materialaufwandTable')
    var count_rows = $('.materialaufwandTable-row').length        

    var sql = "SELECT * FROM v_materialliste WHERE UID = ?"    

    db.all(sql, [matUID], (err, rows) => 
    {
        if (err) 
        {
          console.log('error in addMaterialPosition(): ' + err);
          throw err;
        }

        rows.forEach((row) => 
        {  
            var html = '<div class="form-group row materialaufwandTable-row" data-uid="'+matUID+'" id="'+matUID+'" >' +                        
                            '<div class="col-sm-1 remove_materialaufwand" id="remove_materialaufwand">' + 
                                '<div class="row-pos-del">' +
                                    '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" class="bi bi-dash-circle-fill" viewBox="0 0 16 16">' +
                                        '<path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0zM4.5 7.5a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1h-7z"/>' +
                                    '</svg>' +                   
                                '</div>' +      
                                '<p class="row-pos-number">' + (count_rows+1) + '</p>' +                                       
                            '</div>' +                            
                            '<div class="col-sm-1 max50">' +                                
                            '</div>' +                        
                            '<div class="col-sm-4">' +
                                '<input type="text" class="form-control edit_offert_field materialaufwandBeschreibung" id="materialaufwandBeschreibung" name="materialaufwandBeschreibung" value="'+ row.ARTIKELNAME  +'" />' +
                            '</div>' +
                            '<div class="col-sm-1">' +
                                '<input type="text" class="form-control edit_offert_field materialaufwandEinheit" id="materialaufwandEinheit" name="materialaufwandEinheit" value="'+row.NAME_EINHEIT+'" disabled/>' +
                            '</div>' +                            
                            '<div class="col-sm-1">' +
                                '<input type="text" class="form-control edit_offert_field materialVPreisNetto" id="materialVPreisNetto" name="materialVPreisNetto" value="'+row.EINKAUFSPREIS+'" disabled/>' +                               
                            '</div>' +                                                        
                            '<div class="col-sm-1">' +
                                '<input type="text" class="form-control edit_offert_field materialVPreis" id="materialVPreis" name="materialVPreis" value="'+row.VERKAUFSPREIS_OFFIZIEL+'" />' +                               
                            '</div>' +                            
                            '<div class="col-sm-1">' +                                                    
                                '<input type="text" class="form-control edit_offert_field materialaufwandAnzahl" name="materialaufwandAnzahl" id="materialaufwandAnzahl" pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$" data-type="currency" placeholder="0,00"></input>' +
                            '</div>' +	                        
                            '<div class="col-sm-1">' +                                                                                    
                            '</div>' +	                                                    
                            '<div class="col-sm-2">' +                                
                                '<input type="text" class="form-control edit_offert_field materialaufwandPreis" name="materialaufwandPreis" id="materialaufwandPreis" pattern="^\$\d{1,3}(,\d{3})*(\.\d+)?$" data-type="currency" placeholder="€ 0,00"></input>' +
                            '</div>' +	
                        '</div>'                    

            table.append(html)  

            $('.materialaufwandTable-row').last().find('#materialaufwandBeschreibung').focus()
            $('.materialaufwandTable-row').last().find('#materialaufwandBeschreibung').select()
        });        

    });    

}

function createNewKVExcel(p_kvNummer, p_nachname, p_kundenNummer, p_betreff)
{    
    new_filename = p_kvNummer + '_' + p_nachname + '_' + p_kundenNummer + '__(' + p_betreff + ')'

    fs.copyFile(_filepath + 'KV22A.xlsx', _filepath + 'KV\\KV'+new_filename+'.xlsx', (err) => 
    {
        if (err) throw err;
        // console.log('!!!!!!File A was copied to destination!!!!!!!');

        fs.copyFile(_filepath + 'KV22B.xlsx', _filepath + 'KV\\B\\'+new_filename+'.xlsx', (err) => 
        {
            if (err) throw err;
            // console.log('!!!!!!File B was copied to destination!!!!!!!');            
        })
    })
}


function getFilenamesOLDKV_B(param_KZOffiziell)
{
    if (param_KZOffiziell == 1)
    {
        dir = _filepath + 'OLDKV\\A'
    }
    else
    {
        dir = _filepath + 'OLDKV\\B'
    }
    

    fs.readdir(dir, (err, files) => 
    {
        if (err) 
        {
            throw err;
        }
    
        files.forEach(file => 
        {
            spl_file = String(file).split(' ')

            if (param_KZOffiziell == 1)
            {
                // KV 20001 Krammer.xlsx
                char_AB = 'A'
                old_kvnummer = spl_file[1]
            }
            else
            {
                // 20001 Kramer.xlsx
                char_AB = 'B'
                old_kvnummer = spl_file[0]
            }

            //old_kvnummer = spl_file[0]

            kvJahrShort = old_kvnummer.substring(0,2)
            kvJahr = '20' + old_kvnummer.substring(0,2)

            new_kvnummer = kvJahrShort + String(parseInt(old_kvnummer.substring(2))).padStart(3,'0') + ' / ? / 1 - ' + char_AB


            new_kzoffiziell = param_KZOffiziell
            new_kv0jahr = kvJahr
            new_kv1nummer = parseInt(old_kvnummer.substring(2))
            new_kv2teil = 1
            new_kv3variante = 1
            new_kv4aufstellung = 1
            new_kontaktnachname = ''
            
            console.log('NEW: ' + new_kvnummer)

            rc=0
            if (param_KZOffiziell == 1)
            {
                async_DBMODULE.checkIfOffertExists(new_kv0jahr, new_kv1nummer).then((checkExists) =>
                {
                    console.log('CheckExists: ' + checkExists)

                    if (checkExists != -1)
                    {
                        // checkExists --> UID from Offert --> update IMPORT_EXCELFILENAME
    
                        console.log('updateFilename: ' + file)
                        rc = async_DBMODULE.updateImportExcelFilename(checkExists, file)
                    }
                    else
                    {
                        rc = async_DBMODULE.importOldOffert(new_kvnummer, new_kzoffiziell, new_kv0jahr, new_kv1nummer, new_kontaktnachname, new_kv2teil, new_kv3variante, new_kv4aufstellung)
                    }
                })         

            }
            else // wenn nur B dann A mit erstellen für die Anzeige in der übersicht
            {
                rc = async_DBMODULE.importOldOffert(new_kvnummer, new_kzoffiziell, new_kv0jahr, new_kv1nummer, new_kontaktnachname, new_kv2teil, new_kv3variante, new_kv4aufstellung, file)

                new_kzoffiziell = 1
                new_kvnummer = kvJahrShort + String(parseInt(old_kvnummer.substring(2))).padStart(3,'0') + ' / ? / 1 - A'

                rc2 = async_DBMODULE.importOldOffert(new_kvnummer, new_kzoffiziell, new_kv0jahr, new_kv1nummer, new_kontaktnachname, new_kv2teil, new_kv3variante, new_kv4aufstellung, file)
            }


            if (rc == 1)
            {
                console.log('oldkvnummer imported: ' + old_kvnummer)
            }
        })
    })
}

jQuery(document).ready(function($)
{
    console.log('ready offertWindow')


    headerSumArbeitPart1Container = $('.dividePosArbeit > .container > div.row')[0].children[0].children[0]
    headerSumArbeitPart2Container = $('.dividePosArbeit > .container > div.row')[0].children[2].children[0]

    headerSumMaterialPart1Container = $('.dividePosMaterial > .container > div.row')[0].children[0].children[0]
    headerSumMaterialPart2Container = $('.dividePosMaterial > .container > div.row')[0].children[2].children[0]

    

    $('button#multiselect_rightAll').on('click', function(e)
    {
        console.log('refresh')

        headerSumArbeitPart1Container.innerText = '€ 0,00'

        setTimeout(function() 
        {
            alert('timeout')
            $('#multiselect_to').trigger('change')

        },40)
    })

    $('button#multiselect_leftAll').on('click', function(e)
    {
        console.log('refresh left')

        headerSumArbeitPart2Container.innerText = '€ 0,00'

        setTimeout(function() 
        {
            $('#multiselect').trigger('change')
            
        },40)
    })

    $('button#multiselectmat_rightAll').on('click', function(e)
    {
        console.log('refresh mat')

        headerSumMaterialPart1Container.innerText = '€ 0,00'

        setTimeout(function() 
        {
            $('#multiselectmat_to').trigger('change')

        },40)
    })

    $('button#multiselectmat_leftAll').on('click', function(e)
    {
        console.log('refresh left')

        headerSumMaterialPart2Container.innerText = '€ 0,00'

        setTimeout(function() 
        {
            $('#multiselectmat').trigger('change')
            
        },40)
    })



    $("#multiselect").on('DOMNodeInserted', "option", function(e)
    {
        console.log('DOMNodeInserted fired ------------')
        sum = 0

        //if ($('select#multiselect_to option').length > 0)
        {
            collUID = []
            queryWhere = '('
            $('select#multiselect option').each(function(i,v)
            {
                console.log('I: ' + i + ' V: ' + v.value)
                if (i > 0) 
                    queryWhere += ', '

                queryWhere += String(v.value)
                collUID.push(v.value)
            })
            queryWhere += ')'

            var query = "SELECT SUM(GESAMTBETRAG_FORMATIERT) SUMME_GESAMTBETRAG FROM v_offert_arbeit WHERE UID in " + queryWhere

            db.all(query, [], (err, rows) => 
            {
                if (err) 
                {
                    console.log('DB Fehler: ' + err);
                    throw err;
                }
        
                rows.forEach((row) => 
                {     
                    sum = parseFloat(String(row.SUMME_GESAMTBETRAG).replace(' ',''))

                    headerSumArbeitPart1Container.innerText = '€ ' + String(parseFloat(sum).toFixed(2)).replace('.',',')
                })
            })

        }

    })

    $('.radioA_B').on('change', function (e) 
    {
        //alert($(this).val())

        v = $(this).val()

        if (v == 'A')
        {
            str = String($('.dialogBody').html()).replace('- B','- A')
        }
        else
        {
          str = String($('.dialogBody').html()).replace('- A','- B')
        }
    
        $('.dialogBody').html(str)

        $('.editCopy_offertvariante_select').trigger('change')
        //$('.dialogBody')
    })

    $('#multiselect').on('change', function (e) 
    {
        changedOption = $(this).val()
        console.log('change multiselect: ' + changedOption)

        sum = 0
        headerSumArbeitPart1Container.innerText = '€ 0,00'

        // split_text = String($('select#multiselect option:selected').text()).split('/')
        // negBetrag = split_text[1].replace(' ','')

        $('select#multiselect option').each(function(i,v)
        {
            console.log('I: ' + i + ' V: ' + v)

            if (v.value != changedOption)
            {
                var query = "SELECT GESAMTBETRAG_FORMATIERT FROM v_offert_arbeit WHERE UID = " + v.value

                db.all(query, [], (err, rows) => 
                {
                    if (err) 
                    {
                      console.log('DB Fehler: ' + err);
                      throw err;
                    }
            
                    rows.forEach((row) => 
                    {     
                        sum += parseFloat(String(row.GESAMTBETRAG_FORMATIERT).replace(' ',''))
                        console.log('new sum multiselect: ' + sum)
                        
                    })

                    //headerSumArbeitPart1Container.innerText = '€ ' + String(parseFloat(sum).toFixed(2)).replace('.',',') + ' ( - ' + negBetrag + ' )'
                    headerSumArbeitPart1Container.innerText = '€ ' + String(parseFloat(sum).toFixed(2)).replace('.',',')
                })

            }

        })




    })

    $("#multiselect_to").on('DOMNodeInserted', "option", function(e)
    {
        console.log('DOMNodeInserted fired ------------')
        sum = 0

        collUID = []
        queryWhere = '('
        $('select#multiselect_to option').each(function(i,v)
        {
            console.log('I: ' + i + ' V: ' + v.value)
            if (i > 0) 
                queryWhere += ', '

            queryWhere += String(v.value)
            collUID.push(v.value)
        })
        queryWhere += ')'

        var query = "SELECT SUM(GESAMTBETRAG_FORMATIERT) SUMME_GESAMTBETRAG FROM v_offert_arbeit WHERE UID in " + queryWhere

        db.all(query, [], (err, rows) => 
        {
            if (err) 
            {
                console.log('DB Fehler: ' + err);
                throw err;
            }
    
            rows.forEach((row) => 
            {     
                sum = parseFloat(String(row.SUMME_GESAMTBETRAG).replace(' ',''))

                console.log('setting: ' + '€ ' + String(parseFloat(sum).toFixed(2)).replace('.',','))
                headerSumArbeitPart2Container.innerText = '€ ' + String(parseFloat(sum).toFixed(2)).replace('.',',')
            })
        })

    })

    $('#multiselect_to').on('change', function (e) 
    {
        changedOption = $(this).val()
        console.log('change multiselect_to: ' + changedOption)

        sum = 0
        headerSumArbeitPart2Container.innerText = '€ 0,00'

        $('select#multiselect_to option').each(function(i,v)
        {
            console.log('I: ' + i + ' V: ' + v)

            if (v.value != changedOption)
            {
                var query = "SELECT GESAMTBETRAG_FORMATIERT FROM v_offert_arbeit WHERE UID = " + v.value

                db.all(query, [], (err, rows) => 
                {
                    if (err) 
                    {
                      console.log('DB Fehler: ' + err);
                      throw err;
                    }
            
                    rows.forEach((row) => 
                    {     
                        sum += parseFloat(String(row.GESAMTBETRAG_FORMATIERT).replace(' ',''))
                        console.log('new sum multiselect_to: ' + sum)
                    })

                    headerSumArbeitPart2Container.innerText = '€ ' + String(parseFloat(sum).toFixed(2)).replace('.',',')
                })

            }

        })
    })


    $("#multiselectmat").on('DOMNodeInserted', "option", function(e)
    {
        console.log('DOMNodeInserted fired ------------')
        sum = 0

        collUID = []
        queryWhere = '('
        $('select#multiselectmat option').each(function(i,v)
        {
            console.log('I: ' + i + ' V: ' + v.value)
            if (i > 0) 
                queryWhere += ', '

            queryWhere += String(v.value)
            collUID.push(v.value)
        })
        queryWhere += ')'

        var query = "SELECT SUM(SUMME_VERKAUFSPREIS) SUMME_GESAMTBETRAG FROM v_offert_material WHERE UID in " + queryWhere

        db.all(query, [], (err, rows) => 
        {
            if (err) 
            {
                console.log('DB Fehler: ' + err);
                throw err;
            }
    
            rows.forEach((row) => 
            {     
                sum = parseFloat(String(row.SUMME_GESAMTBETRAG).replace(' ',''))

                console.log('setting: ' + '€ ' + String(parseFloat(sum).toFixed(2)).replace('.',','))
                headerSumMaterialPart1Container.innerText = '€ ' + String(parseFloat(sum).toFixed(2)).replace('.',',')
            })
        })

    })

    $('#multiselectmat').on('change', function (e) 
    {
        changedOption = $(this).val()
        console.log('change multiselectmat: ' + changedOption)

        sum_mat = 0
        headerSumMaterialPart1Container.innerText = '€ 0,00'

        $('select#multiselectmat option').each(function(i,v)
        {
            console.log('I: ' + i + ' V: ' + v)

            if (v.value != changedOption)
            {
                var query = "SELECT SUMME_VERKAUFSPREIS FROM v_offert_material WHERE UID = " + v.value

                db.all(query, [], (err, rows) => 
                {
                    if (err) 
                    {
                      console.log('DB Fehler: ' + err);
                      throw err;
                    }
            
                    rows.forEach((row) => 
                    {     
                        sum_mat += parseFloat(String(row.SUMME_VERKAUFSPREIS).replace(' ',''))
                        console.log('new sum_mat: ' + sum_mat)

                        headerSumMaterialPart1Container.innerText = '€ ' + String(parseFloat(sum_mat).toFixed(2)).replace('.',',')
                    })
                })

            }

        })
    })


    $("#multiselectmat_to").on('DOMNodeInserted', "option", function(e)
    {
        console.log('DOMNodeInserted fired ------------')
        sum = 0

        collUID = []
        queryWhere = '('
        $('select#multiselectmat_to option').each(function(i,v)
        {
            console.log('I: ' + i + ' V: ' + v.value)
            if (i > 0) 
                queryWhere += ', '

            queryWhere += String(v.value)
            collUID.push(v.value)
        })
        queryWhere += ')'

        var query = "SELECT SUM(SUMME_VERKAUFSPREIS) SUMME_GESAMTBETRAG FROM v_offert_material WHERE UID in " + queryWhere

        db.all(query, [], (err, rows) => 
        {
            if (err) 
            {
                console.log('DB Fehler: ' + err);
                throw err;
            }
    
            rows.forEach((row) => 
            {     
                sum = parseFloat(String(row.SUMME_GESAMTBETRAG).replace(' ',''))

                console.log('setting: ' + '€ ' + String(parseFloat(sum).toFixed(2)).replace('.',','))
                headerSumMaterialPart2Container.innerText = '€ ' + String(parseFloat(sum).toFixed(2)).replace('.',',')
            })
        })

    })

    $('#multiselectmat_to').on('change', function (e) 
    {
        changedOption = $(this).val()
        console.log('change multiselectmat_to: ' + changedOption)

        sum = 0
        headerSumMaterialPart2Container.innerText = '€ 0,00'

        $('select#multiselectmat_to option').each(function(i,v)
        {
            console.log('I: ' + i + ' V: ' + v)

            if (v.value != changedOption)
            {
                var query = "SELECT SUMME_VERKAUFSPREIS FROM v_offert_material WHERE UID = " + v.value

                db.all(query, [], (err, rows) => 
                {
                    if (err) 
                    {
                      console.log('DB Fehler: ' + err);
                      throw err;
                    }
            
                    rows.forEach((row) => 
                    {     
                        sum += parseFloat(String(row.SUMME_VERKAUFSPREIS).replace(' ',''))
                        console.log('new sum: ' + sum)

                        headerSumMaterialPart2Container.innerText = '€ ' + String(parseFloat(sum).toFixed(2)).replace('.',',')
                    })
                })

            }

        })
    })


    $(document).on('click','.dSwitchCopy', function (event)     
    { 
        $(this).css('background-color', '#ff000069')

        $('.dialogCopy').css('border','1px solid orange')
        $('.dSwitchDivide').css('background-color', 'transparent')

        $('.dialogContainerCopy').css('display','flex')
        $('.dialogContainerDivide').css('display','none')

        setTimeout(function() {
            $('.editCopy_offertvariante_select').val(1).trigger('change')
            $('.edit_offertvariante_select').val(1).trigger('change')
        },550)

        $('#save-action-editDialog').html('Kopieren')
    })

    $(document).on('click','.dSwitchDivide', function (event)     
    { 
        $(this).css('background-color', '#ff000069')

        $('.dialogCopy').css('border','1px solid #5cb85c')
        $('.dSwitchCopy').css('background-color', 'transparent')

        $('.dialogContainerCopy').css('display','none')
        $('.dialogContainerDivide').css('display','flex')

        $('#save-action-editDialog').html('Teilen')

        $('#multiselect').trigger('change')
        $('#multiselectmat').trigger('change')

    })



    $(document).on('click','#save-action-editDialog', function (event)     
    { 

        bgColor_Copy = $('.dSwitchCopy').css('background-color')
        bgColor_Divide = $('.dSwitchDivide').css('background-color')

        console.log('copy: ' + bgColor_Copy)
        console.log('divide: ' + bgColor_Divide)


        //
        // KOPIEREN
        //

        if (bgColor_Copy != 'rgba(0, 0, 0, 0)')
        {
            $('#copyKV').val(1)

            if ($('select#c_offertvariante').val() != -1)
            {
                //
                // Kopieren als neuer KV

                if (($('#newKVChkbox')[0].checked))
                {
                    $('.edit_offertvariante_select').val($('select#c_offertvariante').val()).trigger('change')  
                    $('#kvAufstellung').val(1)
                }
                else
                {
                    if (($('#newPartChkbox')[0].checked))
                    {
                        //
                        // Kopieren als neue Aufstellung vom Teil

                    }
                    else
                    {
                        //
                        // Kopieren als neuer Teil mit Aufstellung 1

                        $('#kvAufstellung').val(1)
                    }
                }


                if ($('#editChkbox')[0].checked)
                {
                        $('.offertFormOverlay').css('display','none')
                }
                else
                {
                        $('#addOffert').trigger('click')
                }
            }
            else
            {
                if ($('#newPartChkbox')[0].checked)
                {
                    if ($('#editChkbox')[0].checked)
                    {
                            $('.offertFormOverlay').css('display','none')
                    }
                    else
                    {
                            $('#addOffert').trigger('click')
                    }
                }
                else
                {
                    alert('Bitte OffertVariante auswählen!')
                    //$('.edit_offertvariante_select').val(1).trigger('change')  
                }
                
            }
        }
        else 
        {
            //
            // TEILEN
            //



            //
            // 1. Teil 1 updaten - KV Nummer
            //

            v_offertUID = $('#inp_offertUID').val()

            part1_KVNummer = $('.dialogBodyDivideL').html()
            part2_KVNummer = $('.dialogBodyDivideR').html()

            updateQuery = "UPDATE offert SET KV_NUMMER = '" + part1_KVNummer + "' WHERE uid = " + v_offertUID

            db.run(updateQuery, [], async function(err)
            {
                if (err)
                {
                    console.log('error in updateOffertPart1: ' + err.message);
                    return;
                }

                console.log('Offert Teil1 aktualisiert')


            })

            //
            // 2. Teil 2 Offert erstellen
            //

            // KV_NUMMER, KV_4_AUFSTELLUNG updaten

            // wenn neuer KV aufstellung = 1
            // wenn neue Aufstellung setzen 
            // oder einfach Kopie

            if (($('#newKVChkbox')[0].checked))
            {
                val_KV_4_AUFSTELLUNG = 1
            }
            else
            {
                if (($('#newPartChkbox')[0].checked))
                {
                    val_KV_4_AUFSTELLUNG = $('#kvAufstellung').val()
                }
                else
                {
                    val_KV_4_AUFSTELLUNG = 2
                }
            }
              

            insertQuery = "INSERT INTO offert (KV_NUMMER," + 
                                             "KV_0_JAHR," +
                                             "KV_1_NUMMER," +
                                             "KV_2_TEIL," +
                                             "KV_3_VARIANTE," +
                                             "KV_4_AUFSTELLUNG," +
                                             "KZ_OFFIZIELL," +
                                             "FK_KONTAKT_UID," +
                                             "KONTAKT_FIRMA," +
                                             "KONTAKT_VORNAME," +
                                             "KONTAKT_NACHNAME," +
                                             "KONTAKT_STRASSE," +
                                             "KONTAKT_ORT," +
                                             "KONTAKT_EMAIL," +
                                             "KONTAKT_KUNDENNUMMER," +
                                             "KONTAKT_TEL," +
                                             "FK_KONTAKT2_UID," +
                                             "REFERENZ," +
                                             "AUSTELLUNGSDATUM," +
                                             "BETREFF," +
                                             "ANFRAGE_DATUM," +
                                             "FK_ANFRAGEART_UID," +
                                             "ANFRAGE_ART," +
                                             "FRUEHEST_MOEGLICHE_UMSETZUNG," +
                                             "FRUEHEST_MOEGLICHE_UMSETZUNG_TEXT," +
                                             "GEPLANTE_UMSETZUNG," +
                                             "GEPLANTE_FERTIGSTELLUNG) " +
                                            ' SELECT "' + part2_KVNummer + '", ' +
                                                     "KV_0_JAHR, " + 
                                                     "KV_1_NUMMER, " + 
                                                     "KV_2_TEIL, " + 
                                                     "KV_3_VARIANTE, " + 
                                                     val_KV_4_AUFSTELLUNG + ", " + 
                                                     "KZ_OFFIZIELL, " + 
                                                     "FK_KONTAKT_UID, " + 
                                                     "KONTAKT_FIRMA, " + 
                                                     "KONTAKT_VORNAME, " + 
                                                     "KONTAKT_NACHNAME, " + 
                                                     "KONTAKT_STRASSE, " + 
                                                     "KONTAKT_ORT, " + 
                                                     "KONTAKT_EMAIL, " + 
                                                     "KONTAKT_KUNDENNUMMER, " + 
                                                     "KONTAKT_TEL, " + 
                                                     "FK_KONTAKT2_UID, " + 
                                                     "REFERENZ, " + 
                                                     "AUSTELLUNGSDATUM, " + 
                                                     "BETREFF, " + 
                                                     "ANFRAGE_DATUM, " + 
                                                     "FK_ANFRAGEART_UID, " + 
                                                     "ANFRAGE_ART, " + 
                                                     "FRUEHEST_MOEGLICHE_UMSETZUNG, " + 
                                                     "FRUEHEST_MOEGLICHE_UMSETZUNG_TEXT, " + 
                                                     "GEPLANTE_UMSETZUNG, " + 
                                                     "GEPLANTE_FERTIGSTELLUNG " + 
                                               "FROM offert WHERE uid = " + v_offertUID

            console.log(insertQuery)

            db.run(insertQuery, [], async function(err)
            {
                if (err)
                {
                    console.log('error in addOffertPart2: ' + err.message);
                    return;
                }
    
                insertUID = this.lastID

                console.log('Offert Teil2 erstellt: ' + insertUID)

                //
                // 3. Postionen anpassen von Teil1 auf Teil2 umhängen
                //

                countArbeitPart1 = $('select#multiselect option').length
                countArbeitPart2 = $('select#multiselect_to option').length

                countMaterialPart1 = $('select#multiselectmat option').length
                countMaterialPart2 = $('select#multiselectmat_to option').length

                if (countArbeitPart2 > 0)
                {
                    posUpdateQuery = "UPDATE offert_arbeit SET FK_OFFERT_UID = " + insertUID + " WHERE uid in "

                    inQuery = "("
                    $('select#multiselect_to option').each(function(i,v)
                    {
                        // v.value
                        // v.text
                        if (i > 0)
                            inQuery += ','

                        inQuery += v.value
                    })
                    inQuery += ")"

                    posUpdateQuery += inQuery

                    db.run(posUpdateQuery, [], async function(err)
                    {
                        if (err)
                        {
                            console.log('error in posUpdateQuery: ' + err.message);
                            return;
                        }

                        console.log('Arbeitspositionen erfolgreich zu Teil2 verschoben')
                    })
                }

                if (countMaterialPart2 > 0)
                {
                    posMatUpdateQuery = "UPDATE offert_material SET FK_OFFERT_UID = " + insertUID + " WHERE uid in "

                    inQuery = "("
                    $('select#multiselectmat_to option').each(function(i,v)
                    {
                        // v.value
                        // v.text
                        if (i > 0)
                            inQuery += ','

                        inQuery += v.value
                    })
                    inQuery += ")"

                    posMatUpdateQuery += inQuery

                    db.run(posMatUpdateQuery, [], async function(err)
                    {
                        if (err)
                        {
                            console.log('error in posMatUpdateQuery: ' + err.message);
                            return;
                        }

                        console.log('Materialpositionen erfolgreich zu Teil2 verschoben')
                    })
                }

                ipcRenderer.send('offertWindow-drawTable',[ insertUID ]);
                

            })


        }



    })
    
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

    $('.materialaufwandTable').empty()
    $('.arbeitsaufwandTable').empty()

    $('#previewOffert').on('click', function(e) 
    {
        ipcRenderer.send('open-preview-offert-window','');

        let win = BrowserWindow.getFocusedWindow();
        
        win.webContents.printToPDF(pdf_options).then(data => {
            fs.writeFile(pdf_filepath, data, function (err) {
                if (err) {
                    console.log(err);
                } else {
                    console.log('PDF Generated Successfully');
                    alert('pdf')
                }
            });
        }).catch(error => {
            console.log(error)
        });
    })

    fillSelect('.edit_kontakt_select','v_ddl_kontakte','Kontakt auswählen...')
    fillSelect('.edit_kontakt2_select','v_ddl_kontakte','Zusatzkontakt auswählen...')
    fillSelect('.edit_anfrageart_select','_stamm_anfrageart','Anfrageart auswählen...')
    fillSelect('.edit_offertvariante_select','_stamm_offertvarianten','Offertvariante auswählen...')
    fillSelect('.editCopy_offertvariante_select','_stamm_offertvarianten','Offertvariante auswählen...')
    fillSelect('.edit_material_select','v_ddl_materialliste','Materialposition hinzufügen...')
    
    $('.edit_kontakt_select').select2()
    $('.edit_kontakt2_select').select2()
    $('.edit_anfrageart_select').select2()
    $('.edit_offertvariante_select').select2()
    $('.editCopy_offertvariante_select').select2()
    $('.edit_kontakt_adresse_select').select2()
    $('.edit_kontakt_tel_select').select2()
    $('.edit_kontakt_email_select').select2()
    $('.edit_material_select').select2()

    $('#multiselect').multiselect()
    $('#multiselectmat').multiselect()

    $('#newPartChkbox').on('change', function(e) 
    {
        offertVar = $('.editCopy_offertvariante_select').val()
        createNewPart = $('#newPartChkbox')[0].checked

        if(createNewPart)
        {
            $('.arrowIcon').hide()
            $('.dialogSelect').hide()

            $('#newKVChkbox').prop('checked', false)

            copyLabel = $('.dialogLabel').html()
            split_copyLabel = String(copyLabel).split('/')

            p_jahr = '20' + String(split_copyLabel[0]).substring(0,2)
            p_num = parseInt(String(split_copyLabel[0]).substring(2,6))

            p_variantKuerzel = String(split_copyLabel[1])
            p_teil = String(split_copyLabel[2])

            async_DBMODULE.getMaxKVAufstellung(p_jahr, p_num, p_teil).then(function(result_kvAufstellung) 
            {
                async_DBMODULE.getOffertVarianteUIDbyKuerzel(p_variantKuerzel).then(function(result_variantUID)
                {
                    kv_num = String(split_copyLabel[0])
                    kv_teil = String(split_copyLabel[0]).substring('kopieren','+1')
    
                    pLabel = kv_num + ' / ' + p_variantKuerzel + ' / ' + p_teil + ' / ' + result_kvAufstellung
                    $('.dialogBody').html(pLabel)
                    $(".lbl_offert_kvNummer").html(pLabel)
    
                    $('#kvJahr').val(String(kv_num).substring(0,2))
                    $('#kvNummer').val(String(kv_num).substring(2,6))
                    $('#kvTeil').val(parseInt(p_teil))              
                    $('#kvVariante').val(p_variantKuerzel)
                    $('#kvAufstellung').val(result_kvAufstellung)
    
                    $('.edit_offertvariante_select').val(result_variantUID).trigger('change')

                })

            })


        }
        else
        {
            $('.arrowIcon').show()
            $('.dialogSelect').show()
        }
    })

    $('#newKVChkbox').on('change', function(e)
    {
        offertVar = $('.editCopy_offertvariante_select').val()

        $('.arrowIcon').show()
        $('.dialogSelect').show()

        createNewKV = $('#newKVChkbox')[0].checked
        var actDate = new Date()

        $('#newPartChkbox').prop('checked', false)

        if (offertVar != -1)
        {
            if(createNewKV)
            {
                $('.dialogPartAorB').hide()

                async_DBMODULE.getMaxKVNummerJahr(actDate.getFullYear()).then(function(result_kvNummer) 
                {
                    async_DBMODULE.getOffertVarianteKuerzel(offertVar).then(function(result_kvKuerzel) 
                    {
                        kv_kzoffiziell = $('.radioA_B:checked').val()

                        pLabel = String(actDate.getFullYear()).substring(2,4) + result_kvNummer + ' / ' + result_kvKuerzel + ' / 1'  + ' - A' 
                        $('.dialogBody').html(pLabel)
                        $(".lbl_offert_kvNummer").html(pLabel)

                        $('#kvJahr').val(String(actDate.getFullYear()).substring(2,4))
                        $('#kvNummer').val(result_kvNummer)
                        $('#kvTeil').val(1)              
                        $('#kvVariante').val(result_kvKuerzel)
    
                        $('.edit_offertvariante_select').val(offertVar).trigger('change')                       
                    })
                })
            }
            else
            {
                $('.dialogPartAorB').show()

                async_DBMODULE.getOffertVarianteKuerzel(offertVar).then(function(result_kvKuerzel) 
                {
                    copyLabel = $('.dialogLabel').html()
                    split_copyLabel = String(copyLabel).split('/')
    
                    p_jahr = '20' + String(split_copyLabel[0]).substring(0,2)
                    p_num = parseInt(String(split_copyLabel[0]).substring(2,6))
    
                    async_DBMODULE.getMaxKVTeil(p_jahr, p_num).then(function(result_kvTeil) 
                    {
                        kv_num = String(split_copyLabel[0])
                        kv_teil = String(split_copyLabel[0]).substring('kopieren','+1')

                        kv_kzoffiziell = $('.radioA_B:checked').val()
        
                        pLabel = kv_num + ' / ' + result_kvKuerzel + ' / ' + result_kvTeil + ' - ' + kv_kzoffiziell
                        $('.dialogBody').html(pLabel)
                        $(".lbl_offert_kvNummer").html(pLabel)
        
                        $('#kvJahr').val(String(kv_num).substring(0,2))
                        $('#kvNummer').val(String(kv_num).substring(2,6))
                        $('#kvTeil').val(result_kvTeil)              
                        $('#kvVariante').val(result_kvKuerzel)
    
                        $('.edit_offertvariante_select').val(offertVar).trigger('change')
                    })
                })
            }

        }
        else
        {
            $('.dialogBody').html('')
        }     
    })
    
    $('.editCopy_offertvariante_select').on('change', function (e) 
    {
        l_uid = $(this).val()
        console.log('setz id: ' + l_uid)

        createNewKV = $('#newKVChkbox')[0].checked

        oldLabel = $(".lbl_offert_kvNummer").html()
        console.log('oldlabel: ' + oldLabel)

        split_oldLabel = String(oldLabel).split('/')


        console.log(split_oldLabel[1])
        console.log(split_oldLabel[2])

        kv_num = String(split_oldLabel[0])
        kv_variante = String(split_oldLabel[2])
        kv_teil = String(split_oldLabel[1])

        // 0, 2, 1
        var actDate = new Date()

        if (l_uid != -1)
        {
            if(createNewKV)
            {
                async_DBMODULE.getMaxKVNummerJahr(actDate.getFullYear()).then(function(result_kvNummer) 
                {
                    // async_DBMODULE.getMaxKVCountRECHNUNGJahr(actDate.getFullYear()).then(function(result_reNummer) 
                    // {
                        async_DBMODULE.getOffertVarianteKuerzel(l_uid).then(function(result_kvKuerzel) 
                        {
                            pLabel = String(actDate.getFullYear()).substring(2,4) + result_kvNummer + ' / ' + result_kvKuerzel + ' / 1 - A'
                            $('.dialogBody').html(pLabel)
                            $(".lbl_offert_kvNummer").html(pLabel)

                            $('#kvJahr').val(String(actDate.getFullYear()).substring(2,4))
                            $('#kvNummer').val(result_kvNummer)
                            $('#kvTeil').val(1)              
                            $('#kvVariante').val(result_kvKuerzel)
                            //$('#rechnungsNr').val(result_reNummer)
        
                            $('.edit_offertvariante_select').val(l_uid).trigger('change')                       
                        })

                    //})
                })
            }
            else
            {
                async_DBMODULE.getOffertVarianteKuerzel(l_uid).then(function(result_kvKuerzel) 
                {
                    copyLabel = $('.dialogLabel').html()
                    split_copyLabel = String(copyLabel).split('/')
    
                    p_jahr = '20' + String(split_copyLabel[0]).substring(0,2)
                    p_num = parseInt(String(split_copyLabel[0]).substring(2,6))

                    if ($('.radioA_B:checked').val() == 'A')
                    {
                        kz_offiziell = 1
                    }
                    else
                    {
                        kz_offiziell = 0
                    }
    
                    async_DBMODULE.getMaxKVTeil(p_jahr, p_num, kz_offiziell).then(function(result_kvTeil) 
                    {
                        // async_DBMODULE.getMaxKVCountRECHNUNGJahr(p_jahr).then(function(result_reNummer) 
                        // {
                            kv_num = String(split_copyLabel[0])
                            kv_teil = String(split_copyLabel[0]).substring('kopieren','+1')

                            kv_kzoffiziell = $('.radioA_B:checked').val()
            
                            pLabel = kv_num + ' / ' + result_kvKuerzel + ' / ' + result_kvTeil + ' - ' + kv_kzoffiziell

                            $('.dialogBody').html(pLabel)
                            $(".lbl_offert_kvNummer").html(pLabel)
            
                            $('#kvJahr').val(String(kv_num).substring(0,2))
                            $('#kvNummer').val(String(kv_num).substring(2,6))
                            $('#kvTeil').val(result_kvTeil)              
                            $('#kvVariante').val(result_kvKuerzel)
                            //$('#rechnungsNr').val(result_reNummer)
        
                            $('.edit_offertvariante_select').val(l_uid).trigger('change')
                        //})
                    })
                })
            }

        }
        else
        {
            $('.dialogBody').html('')
        }

    })

    $('.edit_offertvariante_select').on('change', function (e) 
    {
        k_uid = $('.edit_offertvariante_select').val()
        oldtext = $(".lbl_offert_kvNummer").html()

        split_oldText = String(oldtext).split('/')

        if (split_oldText.length <= 3)
        {
            if (k_uid != -1)
            {
                async_DBMODULE.getOffertVarianteKuerzel(k_uid).then(function(result_kvKuerzel) 
                {
                    if (!(String($(".lbl_offert_kvNummer").html()).indexOf("BEARBEITEN") >= 0))
                    {
                        //pLabel = String(oldtext).replace('?',result_kvKuerzel)
                        pLabel = split_oldText[0] + ' / ' + result_kvKuerzel + ' / ' + split_oldText[2]
                        $(".lbl_offert_kvNummer").html(pLabel)
                    }

                })
            }
        }


        if ((String(oldtext).indexOf("BEARBEITEN") >= 0))
        {
            if (k_uid != -1)
            {
                async_DBMODULE.getOffertVarianteKuerzel(k_uid).then(function(result_kvKuerzel) 
                {
                    pLabel = split_oldText[0] + ' / ' + result_kvKuerzel + ' / ' + split_oldText[2]
    
                    $(".lbl_offert_kvNummer").html(pLabel)
                    $('#kvVariante').val(result_kvKuerzel)
        
                })
            }
            else
            {
            }
        }
        


    });


    $('.edit_kontakt_select').on('change', function (e) 
    {
        k_uid = $('.edit_kontakt_select').val()

        if (k_uid != null)
        {
           fillKontaktData(k_uid)
        }
    });

    $('#kontaktAdresse').on('change', function (e) 
    //$('.edit_kontakt_adresse_select').on('change', function (e) 
    {
        m_uid = $('.edit_kontakt_adresse_select').val()

        if (m_uid != null)
        {
            $('#edit_kontakt_adresse_ort').val('ORT!!!')            
        }        
    });

    $('.edit_material_select').on('change', function (e) 
    {
        m_uid = $('.edit_material_select').val()

        if (m_uid != null)
        {
            console.log('MaterialUID: ' + m_uid)
            addMaterialPosition(m_uid)
        }
    });    

    $('.edit_kontakt_select').val(-1).trigger('change')
    $('.edit_kontakt2_select').val(-1).trigger('change')
    $('.edit_kontakt_adresse_select').val(-1).trigger('change')
    $('.edit_kontakt_tel_select').val(-1).trigger('change')
    $('.edit_kontakt_email_select').val(-1).trigger('change')
    $('.edit_material_select').val(-1).trigger('change')
    $('.edit_anfrageart_select').val(-1).trigger('change')
    $('.edit_offertvariante_select').val(-1).trigger('change')



    $('.add_arbeitsaufwand_std').on('click', function (e) 
    {
        addPosArbeit()    
    })

    $('.add_arbeitsaufwand_pauschale').on('click', function (e) 
    {
        addPosPauschale()  
    })    

    $("input[data-type='currency']").on("click", function() {
        $(this).select();
    });
    $("input").focus(function() {
        $(this).select();
    });
    $("input").focusin(function() {
        $(this).select();
    })

    $(document).on("focusout",'#arbeitsaufwandStd:input', function(e)   
    {
        formatCurrency($(this), false, "blur");
        refreshArbeitsaufwandStd()
        refreshArbeitsaufwandSums()
    })        

    $(document).on("blur",'#gesArbeitsaufwandPrEin:input[data-type="currency"]', function(e)   
    {
        formatCurrency($(this), true, "blur");
    })    

    $(document).on("blur",'#arbeitsaufwandeinzPreis:input[data-type="currency"]', function(e)   
    {
        formatCurrency($(this), true, "blur");        
        refreshArbeitsaufwandStd()
        //refreshMaterialaufwandGesamt()
    })    

    $(document).on("focusout",'#arbeitsaufwandeinzPreis:input[data-type="currency"]', function(e)   
    {
        formatCurrency($(this), true, "blur");        
        refreshArbeitsaufwandStd()
        refreshArbeitsaufwandSums()
    })       

    $(document).on("blur",'#materialVPreis:input', function(e)   
    {
        formatCurrency($(this), true, "blur");
        //refreshMaterialaufwandSum();
    })    

    $(document).on("focusout",'#materialVPreis:input', function(e)   
    {
        formatCurrency($(this), true, "blur");
        refreshMaterialaufwandSum();
    })        

    $(document).on("focusout",'#materialaufwandAnzahl:input', function(e)   
    {
        formatCurrency($(this), false, "blur");
        refreshMaterialaufwandSum()        
    })

    $(document).on("blur",'#materialaufwandPreis:input', function(e)   
    {
        formatCurrency($(this), true, "blur");
        refreshMaterialaufwandSum()
    })    
        

    $(document).on("focus",'#arbeitsaufwandStd:input', function(e)   
    { 
        //alert('focus')
    })

    $(document).on("blur",'#arbeitsaufwandPreis:input[data-type="currency"]', function(e)   
    {        
        console.log('blur - arbeitsaufwandPreis')
        formatCurrency($(this), true, "blur");
        //refreshArbeitsaufwandEinzGesamt()
        refreshArbeitsaufwandSums()        
    })    

    // $(document).on("keyup",".datumOffertText:input", function(e)    
    // {
    //     console.log('check for dot: ' +  $(this).val())
    //     CheckForDot($(this).val(), "datumOffertText")
    // })

    $(document).on("blur",".datumOffertText:input", function(e)    
    {
        console.log('CheckFor2Dots: ' +  $(this).val())
        var c = CheckFor2Dots($(this).val(), "datumOffertText")
    
        if (c == 0)
        {
            console.log('CheckForOneDot: ' +  $(this).val())
            CheckForOneDot($(this).val(), "datumOffertText")
        }        
    })

    // $(document).on("keyup",".datumAnfrageText:input", function(e)    
    // {
    //     console.log('check for dot: ' +  $(this).val())
    //     CheckForDot($(this).val(), "datumAnfrageText")
    // })

    $(document).on("blur",".datumAnfrageText:input", function(e)    
    {     
        console.log('CheckFor2Dots: ' +  $(this).val())
        var c = CheckFor2Dots($(this).val(), "datumAnfrageText")
    
        if (c == 0)
        {
            console.log('CheckForOneDot: ' +  $(this).val())
            CheckForOneDot($(this).val(), "datumAnfrageText")
        }            
    })

    // $(document).on("keyup",".fruehUmsetzungText:input", function(e)    
    // {
    //     console.log('check for dot: ' +  $(this).val())
    //     CheckForDot($(this).val(), "fruehUmsetzungText")
    // })

    $(document).on("blur",".fruehUmsetzungText:input", function(e)    
    {
        console.log('CheckFor2Dots: ' +  $(this).val())
        var c = CheckFor2Dots($(this).val(), "fruehUmsetzungText")
    
        if (c == 0)
        {
            console.log('CheckForOneDot: ' +  $(this).val())
            CheckForOneDot($(this).val(), "fruehUmsetzungText")
        }            
    })    

    // $(document).on("keyup",".geplUmsetzungText:input", function(e)    
    // {
    //     console.log('check for dot: ' +  $(this).val())
    //     CheckForDot($(this).val(), "geplUmsetzungText")
    // })

    $(document).on("blur",".geplUmsetzungText:input", function(e)    
    {
        console.log('CheckFor2Dots: ' +  $(this).val())
        var c = CheckFor2Dots($(this).val(), "geplUmsetzungText")
    
        if (c == 0)
        {
            console.log('CheckForOneDot: ' +  $(this).val())
            CheckForOneDot($(this).val(), "geplUmsetzungText")
        }            
    })    

    // $(document).on("keyup",".geplFertigstellungText:input", function(e)    
    // {
    //     console.log('check for dot: ' +  $(this).val())
    //     CheckForDot($(this).val(), "geplFertigstellungText")
    // })

    $(document).on("blur",".geplFertigstellungText:input", function(e)    
    {
        console.log('CheckFor2Dots: ' +  $(this).val())
        var c = CheckFor2Dots($(this).val(), "geplFertigstellungText")
    
        if (c == 0)
        {
            console.log('CheckForOneDot: ' +  $(this).val())
            CheckForOneDot($(this).val(), "geplFertigstellungText")
        }    
    })    
    
    $(document).on( "click",'#remove_arbeitsaufwand', function(e)   
    {
        var count_rows = $('.aufwandTable-row').length   
        var clicked_num = $(this).find('.row-pos-number').html()  
        //alert('clicked: ' + clicked_num)

        var p_row = $(this).parent()
        var uid = p_row.attr('data-uid')
        p_row.remove()

        if (uid != -1)
        {
            async_DBMODULE.deleteOffertPosition("Arbeit",uid)
        }

        var i=0
        var num=0
        $('.arbeitsaufwandTable .row-pos-number').each(function(e)
        {
           // alert($(this).html())
            var t = $(this).html()            
            var n = parseInt(t)

            if (n <= clicked_num)
            {
                $(this).html(n)
            }
            else
            {
                //alert(i + ' + ' + 1)
                num = parseInt(1 + i)
                //alert('num:'  + num)
                $(this).html(num)
            }

            i++
        })

        refreshArbeitsaufwandSums()

        
    })

    $(document).on( "click",'#remove_materialaufwand', function(e)   
    {
        var count_rows = $('.materialaufwandTable-row').length   
        var clicked_num = $(this).find('.row-pos-number').html()          

        var p_row = $(this).parent()
        var uid = p_row.attr('data-uid')
        p_row.remove()

        if (uid != -1)
        {
            async_DBMODULE.deleteOffertPosition("Material",uid)
        }

        var i=0
        var num=0
        $('.materialaufwandTable .row-pos-number').each(function(e)
        {
           // alert($(this).html())
            var t = $(this).html()            
            var n = parseInt(t)

            if (n <= clicked_num)
            {
                $(this).html(n)
            }
            else
            {
                //alert(i + ' + ' + 1)
                num = parseInt(1 + i)
                //alert('num:'  + num)
                $(this).html(num)
            }

            i++
        })

        refreshMaterialaufwandGesamt()

    })

    $(document).on('click','#addOffert', async function (event) 
    {    
        console.log('Get KZOffiziell')

        p_kz_offiziell = $('input#kzOffiziell').val()


        // 2 - beide Arten
        // 1 - offiziell
        // 0 - inoffiziell

        console.log('p_kz_offiziell: ' + p_kz_offiziell)

        p_offert = initOffert()
        
        p_offert.uid.value = -1        
        p_offert.kv_0_jahr.value = "20"+$('#kvJahr').val()
        p_offert.kv_1_nummer.value = $('#kvNummer').val()
        p_offert.kv_2_teil.value = $('#kvTeil').val()
        if ($('.edit_offertvariante_select').val() != -1)
        {
            p_offert.kv_3_variante.value = $('.edit_offertvariante_select').val()

            if (p_offert.kv_3_variante.value == 3 || p_offert.kv_3_variante.value == 4)
            {
                p_offert.rechnungsnr.value = await async_DBMODULE.getMaxKVCountRECHNUNGJahr(p_offert.kv_0_jahr.value)
                p_offert.rechnungsnr.value = $('#kvJahr').val() + p_offert.rechnungsnr.value 
            }
            else
            {
                p_offert.rechnungsnr.value = ''
            }
            
        }
        else
        {
            alert('Offert Variante fehlt!')
            $('.edit_offertvariante_select').select2('open')
            return
        }

        //p_offert.kv_3_variante.value = $('.edit_offertvariante_select').val()

        p_offert.kv_4_aufstellung.value = $('#kvAufstellung').val()

        p_offert.kv_nummer.value = $('.lbl_offert_kvNummer').html()
        //p_offert.kv_nummer.value = $('#kvJahr').val() + p_offert.kv_1_nummer.value + '/' + p_offert.kv_2_teil.value + '/' + p_offert.kv_3_variante.value + '/' + p_offert.kv_4_aufstellung.value

        p_offert.fk_kontakt_uid.value = $(".edit_kontakt_select").val()
        p_offert.kontakt_firma.value = $(".edit_kontakt_firma_field").val()

        p_offert.kontakt_vorname.value = $(".edit_kontakt_vorname_field").val()
        p_offert.kontakt_nachname.value = $(".edit_kontakt_nachname_field").val()

        if ($('.edit_kontakt_adresse_ow').val() != '')
        {
            p_offert.kontakt_strasse.value = $(".edit_kontakt_adresse_ow").val()
            p_offert.kontakt_ort.value = $(".edit_kontakt_adresse_ort").val()
        }
        else
        {
            p_offert.kontakt_strasse.value = $(".edit_kontakt_adresse_select").text()
            p_offert.kontakt_ort.value = $(".edit_kontakt_adresse_ort").val()
        }

        if ($('.edit_kontakt_email_ow').val() != '')
        {
            p_offert.kontakt_email.value = $(".edit_kontakt_email_ow").val()
        }
        else
        {
            p_offert.kontakt_email.value = $(".edit_kontakt_email_select").text()
        }        

        if ($('.edit_kontakt_telefon_ow').val() != '')
        {
            p_offert.kontakt_tel.value = $(".edit_kontakt_telefon_ow").val()
        }
        else
        {
            p_offert.kontakt_tel.value = $(".edit_kontakt_telefon_select").text()
        }             
        
        p_offert.kontakt_kn.value = $(".edit_kontakt_kn_field").val()
        
        p_offert.fk_kontakt2_uid.value = $(".edit_kontakt2_select").val()

        p_offert.fk_anfrageart_uid.value = $(".edit_anfrageart_select").val()
        p_offert.anfrage_art.value = $(".edit_kontakt_artanfrage_field").val()

        p_offert.referenz.value = $(".edit_kontakt_referenz_field").val()
        p_offert.austellungsdatum.value = $(".datumOffertText").val()
        p_offert.betreff.value = $("#betreff").val()
        p_offert.anfrage_datum.value = $(".datumAnfrageText").val()
        p_offert.fruehest_moegliche_umsetzung.value = $(".fruehUmsetzungText").val()
        p_offert.fruehest_moegliche_umsetzung_text.value = $(".fruehUmsetzungInfo").val()
        p_offert.geplante_umsetzung.value = $(".geplUmsetzungText").val()
        p_offert.geplante_fertigstellung.value = $(".geplFertigstellungText").val()
  
        copy_offertUID = null
        // wenn aus Kopier erstellt Referenz mitspeichern
        if ($('#copyKV').val() == 1)
        {
            if (!$('#newKVChkbox')[0].checked)
            {
                v = $('.radioA_B:checked').val()

                if (v == 'A')
                {
                    p_kz_offiziell = 1
                }
                else
                {
                    p_kz_offiziell = 0
                }
    
                copy_offertUID = parseInt($('#inp_offertUID').val())
                $('#copyKV').val(0)
            }
            else
            {
                copy_offertUID = parseInt($('#inp_offertUID').val())
                $('#copyKV').val(0)         
            }
        }
        else
        {
            copy_offertUID = null
        }      

    
        var sql_insert_fields = 'KV_0_JAHR, ' +
                                'KV_1_NUMMER, ' +
                                'KV_2_TEIL, ' +
                                'KV_3_VARIANTE, ' +
                                'KV_4_AUFSTELLUNG, ' +
                                'KV_NUMMER, ' +
                                'FK_KONTAKT_UID, ' +
                                'KONTAKT_FIRMA, ' +
                                'KONTAKT_VORNAME, ' +
                                'KONTAKT_NACHNAME,' +
                                'KONTAKT_STRASSE, ' +
                                'KONTAKT_ORT, ' +
                                'KONTAKT_EMAIL, ' +
                                'KONTAKT_TEL, ' +
                                'KONTAKT_KUNDENNUMMER, ' +
                                'FK_KONTAKT2_UID, ' +
                                'REFERENZ, ' +
                                'AUSTELLUNGSDATUM, ' +
                                'BETREFF, ' +
                                'ANFRAGE_DATUM, ' +
                                'FK_ANFRAGEART_UID, ' +
                                'ANFRAGE_ART, ' +
                                'FRUEHEST_MOEGLICHE_UMSETZUNG, ' +
                                'FRUEHEST_MOEGLICHE_UMSETZUNG_TEXT, ' +                                
                                'GEPLANTE_UMSETZUNG, ' +
                                'GEPLANTE_FERTIGSTELLUNG, ' +
                                'FK_OFFERTKOPIE_UID, ' +
                                'RECHNUNGSNR '                                                  

        var sql_data = '"' + p_offert.kv_0_jahr.value + '",' +
                            p_offert.kv_1_nummer.value + ',' +
                            p_offert.kv_2_teil.value + ',' +
                            p_offert.kv_3_variante.value + ',' +
                            p_offert.kv_4_aufstellung.value + ',' +
                      '"' + p_offert.kv_nummer.value + '",' +
                            p_offert.fk_kontakt_uid.value + ',' +
                       '"' + p_offert.kontakt_firma.value + '",' +
                       '"' + p_offert.kontakt_vorname.value + '",' +
                       '"' + p_offert.kontakt_nachname.value + '",' +
                       '"' + p_offert.kontakt_strasse.value + '",' +
                       '"' + p_offert.kontakt_ort.value + '",' +
                       '"' + p_offert.kontakt_email.value + '",' +
                       '"' + p_offert.kontakt_tel.value + '",' +
                       '"' + p_offert.kontakt_kn.value + '",' +
                       p_offert.fk_kontakt2_uid.value + ',' +
                       '"' + p_offert.referenz.value + '",' +
                       '"' + p_offert.austellungsdatum.value + '",' +
                       '"' + p_offert.betreff.value + '",' +
                       '"' + p_offert.anfrage_datum.value + '",' +
                       p_offert.fk_anfrageart_uid.value + ',' +
                       '"' + p_offert.anfrage_art.value + '",' +
                       '"' + p_offert.fruehest_moegliche_umsetzung.value + '",' +
                       '"' + p_offert.fruehest_moegliche_umsetzung_text.value + '",' +
                       '"' + p_offert.geplante_umsetzung.value + '",' +
                       '"' + p_offert.geplante_fertigstellung.value + '",' +
                       '"' + copy_offertUID + '",' +
                       '"' + p_offert.rechnungsnr.value + '"'


        if (p_kz_offiziell == 2)
        {
            //p_offert.kv_nummer.value += ' - B'
            
            dirName = $('#kvJahr').val() + $('#kvNummer').val()
            createFileStructureKV(dirName)

            if (p_offert.kontakt_nachname.value == 'FIRMA')
            {
                excel_Nachname = String(p_offert.kontakt_firma.value).replace(/ /g, "_")
            }
            else
            {
                excel_Nachname = p_offert.kontakt_nachname.value
            }


            //createNewKVExcel(String(p_offert.kv_nummer.value).slice(0,6), p_offert.kontakt_nachname.value, p_offert.kontakt_kn.value, String(p_offert.betreff.value).slice(0,100).replace(/\n/g,'__').replace(/ /g, "_"))
            createNewKVExcel(String(p_offert.kv_nummer.value).slice(0,6), excel_Nachname, p_offert.kontakt_kn.value, String(p_offert.betreff.value).slice(0,100).replace(/\n/g,'__').replace(/ /g, "_"))

            // excelFilenameA = 'KV' + String(p_offert.kv_nummer.value).slice(0,6) + '_' +  p_offert.kontakt_nachname.value + '_' +  p_offert.kontakt_kn.value + '__(' +  String(p_offert.betreff.value).slice(0,100).replace(/\n/g,'__').replace(/ /g, "_") + ').xlsx'
            // excelFilenameB = String(p_offert.kv_nummer.value).slice(0,6) + '_' +  p_offert.kontakt_nachname.value + '_' +  p_offert.kontakt_kn.value + '__(' +  String(p_offert.betreff.value).slice(0,100).replace(/\n/g,'__').replace(/ /g, "_") + ').xlsx'
            excelFilenameA = 'KV' + String(p_offert.kv_nummer.value).slice(0,6) + '_' +  excel_Nachname + '_' +  p_offert.kontakt_kn.value + '__(' +  String(p_offert.betreff.value).slice(0,100).replace(/\n/g,'__').replace(/ /g, "_") + ').xlsx'
            excelFilenameB = String(p_offert.kv_nummer.value).slice(0,6) + '_' + excel_Nachname + '_' +  p_offert.kontakt_kn.value + '__(' +  String(p_offert.betreff.value).slice(0,100).replace(/\n/g,'__').replace(/ /g, "_") + ').xlsx'            

            sql_data_2a = '"' + p_offert.kv_0_jahr.value + '",' +
                                p_offert.kv_1_nummer.value + ',' +
                                p_offert.kv_2_teil.value + ',' +
                                p_offert.kv_3_variante.value + ',' +
                                p_offert.kv_4_aufstellung.value + ',' +
                        '"' + p_offert.kv_nummer.value + '",' +
                                p_offert.fk_kontakt_uid.value + ',' +
                        '"' + p_offert.kontakt_firma.value + '",' +
                        '"' + p_offert.kontakt_vorname.value + '",' +
                        '"' + p_offert.kontakt_nachname.value + '",' +
                        '"' + p_offert.kontakt_strasse.value + '",' +
                        '"' + p_offert.kontakt_ort.value + '",' +
                        '"' + p_offert.kontakt_email.value + '",' +
                        '"' + p_offert.kontakt_tel.value + '",' +
                        '"' + p_offert.kontakt_kn.value + '",' +
                        p_offert.fk_kontakt2_uid.value + ',' +
                        '"' + p_offert.referenz.value + '",' +
                        '"' + p_offert.austellungsdatum.value + '",' +
                        '"' + p_offert.betreff.value + '",' +
                        '"' + p_offert.anfrage_datum.value + '",' +
                        p_offert.fk_anfrageart_uid.value + ',' +
                        '"' + p_offert.anfrage_art.value + '",' +
                        '"' + p_offert.fruehest_moegliche_umsetzung.value + '",' +
                        '"' + p_offert.fruehest_moegliche_umsetzung_text.value + '",' +
                        '"' + p_offert.geplante_umsetzung.value + '",' +
                        '"' + p_offert.geplante_fertigstellung.value + '",' +
                        '"' + copy_offertUID + '",' +
                        '"' + p_offert.rechnungsnr.value + '"'

            p_offert.kv_nummer.value = String(p_offert.kv_nummer.value).replace('- A','- B')

            sql_data_2b = '"' + p_offert.kv_0_jahr.value + '",' +
                                p_offert.kv_1_nummer.value + ',' +
                                p_offert.kv_2_teil.value + ',' +
                                p_offert.kv_3_variante.value + ',' +
                                p_offert.kv_4_aufstellung.value + ',' +
                        '"' + p_offert.kv_nummer.value + '",' +
                                p_offert.fk_kontakt_uid.value + ',' +
                        '"' + p_offert.kontakt_firma.value + '",' +
                        '"' + p_offert.kontakt_vorname.value + '",' +
                        '"' + p_offert.kontakt_nachname.value + '",' +
                        '"' + p_offert.kontakt_strasse.value + '",' +
                        '"' + p_offert.kontakt_ort.value + '",' +
                        '"' + p_offert.kontakt_email.value + '",' +
                        '"' + p_offert.kontakt_tel.value + '",' +
                        '"' + p_offert.kontakt_kn.value + '",' +
                        p_offert.fk_kontakt2_uid.value + ',' +
                        '"' + p_offert.referenz.value + '",' +
                        '"' + p_offert.austellungsdatum.value + '",' +
                        '"' + p_offert.betreff.value + '",' +
                        '"' + p_offert.anfrage_datum.value + '",' +
                        p_offert.fk_anfrageart_uid.value + ',' +
                        '"' + p_offert.anfrage_art.value + '",' +
                        '"' + p_offert.fruehest_moegliche_umsetzung.value + '",' +
                        '"' + p_offert.fruehest_moegliche_umsetzung_text.value + '",' +
                        '"' + p_offert.geplante_umsetzung.value + '",' +
                        '"' + p_offert.geplante_fertigstellung.value + '",' +
                        '"' + copy_offertUID + '",' +
                        '"' + p_offert.rechnungsnr.value + '"'                       

            sql_query = 'INSERT INTO offert (' + sql_insert_fields + ', KZ_OFFIZIELL, IMPORT_EXCELFILENAME) VALUES (' + sql_data_2a +', 1, "' + excelFilenameA + '")';
            sql_query_B = 'INSERT INTO offert (' + sql_insert_fields + ', KZ_OFFIZIELL, IMPORT_EXCELFILENAME) VALUES (' + sql_data_2b +', 0, "' + excelFilenameB + '")';
        }
        else
        {
            sql_query = 'INSERT INTO offert (' + sql_insert_fields + ', KZ_OFFIZIELL) VALUES (' + sql_data +', 1)';
            sql_query_B = 'INSERT INTO offert (' + sql_insert_fields + ', KZ_OFFIZIELL) VALUES (' + sql_data +', 0)';
        }



        console.log(sql_query)
        //alert(p_kz_offiziell)

        var insertUID = 0


        if (p_kz_offiziell == 2)
        {
            //alert(2)

            db.run(sql_query, [], async function(err)
            {
                if (err)
                {
                    console.log('error in addOffert: ' + err.message);
                    return;
                }
    
                //alert('OFFERT ERSTELLT with UID: ' + this.lastID)
                insertUID = this.lastID
    
                //
                // Erstelle B Variante
                //
    
                db.run(sql_query_B, [], async function(err)
                {
                    if (err)
                    {
                        console.log('error in addOffert (sql_query_B): ' + err.message);
                        return;
                    }
    
                    insertUID_B = this.lastID
    
                    sql_insert_stmt = "INSERT INTO offert_arbeit (FK_OFFERT_UID, OFFERT_POS, KZ_PAUSCHALE, KZ_WORKSHOP, BESCHREIBUNG, AUFWAND, STUNDENSATZ, GESAMTBETRAG) VALUES "
                    sql_insert_stmt_B = "INSERT INTO offert_arbeit (FK_OFFERT_UID, OFFERT_POS, KZ_PAUSCHALE, KZ_WORKSHOP, BESCHREIBUNG, AUFWAND, STUNDENSATZ, GESAMTBETRAG) VALUES "
                    sql_insert_values = ""
                    sql_insert_values_B = ""
        
                    $('.aufwandTable-row').each(function(idx) 
                    {
                        var off_pos = initOffert_Arbeit_Positon()
        
                        off_pos.fk_offert_uid = insertUID
                        off_pos.offert_pos = idx+1
        
                        if ($(this).hasClass('std'))
                        { off_pos.kz_pauschale = 0 }
                        else
                        { off_pos.kz_pauschale = 1 }
                        
                        if ($(this).find("#arbeitsaufwandWorkshop").prop('checked'))
                        { off_pos.kz_workshop = 1 }
                        else
                        { off_pos.kz_workshop = 0 }
        
                        off_pos.beschreibung = $(this).find("#arbeitsaufwandBeschreibung").val()
        
                        if (off_pos.kz_pauschale == 0)
                        {
                            off_pos.aufwand = $(this).find("#arbeitsaufwandStd").val()                            
                            off_pos.stundensatz = $(this).find("#arbeitsaufwandeinzPreis").val()                            
                        }
                        else
                        {
                            off_pos.aufwand = ''
                            off_pos.stundensatz = ''
                        }            
                       
                        off_pos.gesamtbetrag = $(this).find("#arbeitsaufwandPreis").val()
        
        
                        if (idx > 0) sql_insert_values = sql_insert_values + ','
        
                        sql_insert_values = sql_insert_values + 
                                            '(' +
                                            off_pos.fk_offert_uid + ',' + 
                                            off_pos.offert_pos + ',' + 
                                            off_pos.kz_pauschale + ',' + 
                                            off_pos.kz_workshop + ',' + 
                                            '"' + off_pos.beschreibung + '",' + 
                                            '"' + off_pos.aufwand + '",' + 
                                            '"' + off_pos.stundensatz + '",' + 
                                            '"' + off_pos.gesamtbetrag + '"' +
                                            ')' 
        
                        if (idx > 0) sql_insert_values_B = sql_insert_values_B + ','
    
                        sql_insert_values_B = sql_insert_values_B + 
                                            '(' +
                                            insertUID_B + ',' + 
                                            off_pos.offert_pos + ',' + 
                                            off_pos.kz_pauschale + ',' + 
                                            off_pos.kz_workshop + ',' + 
                                            '"' + off_pos.beschreibung + '",' + 
                                            '"' + off_pos.aufwand + '",' + 
                                            '"' + off_pos.stundensatz + '",' + 
                                            '"' + off_pos.gesamtbetrag + '"' +
                                            ')'                                     
                                                                                       
                    })
        
                    if (sql_insert_values != "")
                    {
                        sql_insert_stmt = sql_insert_stmt + sql_insert_values        
                        var arbPosCreated = await async_DBMODULE.addOffertPosition(sql_insert_stmt)
                        //alert('arbPosCreated: ' + arbPosCreated)
    
                        sql_insert_stmt_B = sql_insert_stmt_B + sql_insert_values_B        
                        var arbPosCreated_B = await async_DBMODULE.addOffertPosition(sql_insert_stmt_B)
                    }
                    
                    var sql_insert_stmt_mat = "INSERT INTO offert_material (FK_OFFERT_UID, OFFERT_POS, FK_MATERIAL_UID, ARTIKELNAME, VERKAUFSEINHEIT, VERKAUFSPREIS, ANZAHL_VERKAUFSEINHEITEN, GESAMTBETRAG) VALUES "
                    var sql_insert_values_mat = ""  
    
                    var sql_insert_stmt_mat_B = "INSERT INTO offert_material (FK_OFFERT_UID, OFFERT_POS, FK_MATERIAL_UID, ARTIKELNAME, VERKAUFSEINHEIT, VERKAUFSPREIS, ANZAHL_VERKAUFSEINHEITEN, GESAMTBETRAG) VALUES "
                    var sql_insert_values_mat_B = ""  
    
                    $('.materialaufwandTable-row').each(function(idx) 
                    {
                        var off_pos_mat = initOffert_Material_Positon()
        
                        off_pos_mat.fk_offert_uid = insertUID
                        off_pos_mat.offert_pos = idx+1
        
                        off_pos_mat.fk_material_uid = $(this).attr('id')
        
                        off_pos_mat.artikelname = $(this).find("#materialaufwandBeschreibung").val()
                        off_pos_mat.verkaufseinheit = $(this).find("#materialaufwandEinheit").val()
                        off_pos_mat.verkaufspreis = $(this).find("#materialVPreis").val()
                        off_pos_mat.anzahl_verkaufseinheiten = $(this).find("#materialaufwandAnzahl").val()
                        off_pos_mat.gesamtbetrag = $(this).find("#materialaufwandPreis").val()
        
                        if (idx > 0) sql_insert_values_mat = sql_insert_values_mat + ','
        
                        sql_insert_values_mat = sql_insert_values_mat + 
                                            '(' +
                                            off_pos_mat.fk_offert_uid + ',' + 
                                            off_pos_mat.offert_pos + ',' + 
                                            off_pos_mat.fk_material_uid + ',' + 
                                            '"' + off_pos_mat.artikelname + '",' + 
                                            '"' + off_pos_mat.verkaufseinheit + '",' + 
                                            '"' + off_pos_mat.verkaufspreis + '",' + 
                                            '"' + off_pos_mat.anzahl_verkaufseinheiten + '",' + 
                                            '"' + off_pos_mat.gesamtbetrag + '"' +
                                            ')' 
    
                        if (idx > 0) sql_insert_values_mat_B = sql_insert_values_mat_B + ','
    
                        sql_insert_values_mat_B = sql_insert_values_mat_B + 
                                            '(' +
                                            insertUID_B + ',' + 
                                            off_pos_mat.offert_pos + ',' + 
                                            off_pos_mat.fk_material_uid + ',' + 
                                            '"' + off_pos_mat.artikelname + '",' + 
                                            '"' + off_pos_mat.verkaufseinheit + '",' + 
                                            '"' + off_pos_mat.verkaufspreis + '",' + 
                                            '"' + off_pos_mat.anzahl_verkaufseinheiten + '",' + 
                                            '"' + off_pos_mat.gesamtbetrag + '"' +
                                            ')'                                         
                                                                                       
                    })
        
                    if (sql_insert_values_mat != "")
                    {
                        sql_insert_stmt_mat = sql_insert_stmt_mat + sql_insert_values_mat        
                        var matPosCreated = await async_DBMODULE.addOffertPosition(sql_insert_stmt_mat)
                        //alert('matPosCreated: ' + matPosCreated)
    
                        sql_insert_stmt_mat_B = sql_insert_stmt_mat_B + sql_insert_values_mat_B       
                        var matPosCreated_B = await async_DBMODULE.addOffertPosition(sql_insert_stmt_mat_B)
                    }
    
                    saveXLS(insertUID,'A').then(function(pVal)
                    {
                        //saveXLS(insertUID_B,'B')
                        ipcRenderer.send('offertWindow-drawTable',[ insertUID ]);
                    })
                    

                    //ipcRenderer.send('offertWindow-drawTable',[ insertUID ]);
                })
    
    
            });        

        }
        else
        {
            //alert(p_kz_offiziell)

            if (p_kz_offiziell == 1)
            {
                sql = sql_query
            }
            else
            {
                sql = sql_query_B
            }

            db.run(sql, [], async function(err)
            {
                if (err)
                {
                    console.log('error in addOffert: ' + err.message);
                    return;
                }
    
                insertUID = this.lastID       

                sql_insert_stmt = "INSERT INTO offert_arbeit (FK_OFFERT_UID, OFFERT_POS, KZ_PAUSCHALE, KZ_WORKSHOP, BESCHREIBUNG, AUFWAND, STUNDENSATZ, GESAMTBETRAG) VALUES "
                sql_insert_values = ""

                //
                // AufwandTable
                // 

                $('.aufwandTable-row').each(function(idx) 
                {
                    var off_pos = initOffert_Arbeit_Positon()
    
                    off_pos.fk_offert_uid = insertUID
                    off_pos.offert_pos = idx+1
    
                    if ($(this).hasClass('std'))
                    { off_pos.kz_pauschale = 0 }
                    else
                    { off_pos.kz_pauschale = 1 }
                    
                    if ($(this).find("#arbeitsaufwandWorkshop").prop('checked'))
                    { off_pos.kz_workshop = 1 }
                    else
                    { off_pos.kz_workshop = 0 }
    
                    off_pos.beschreibung = $(this).find("#arbeitsaufwandBeschreibung").val()
    
                    if (off_pos.kz_pauschale == 0)
                    {
                        off_pos.aufwand = $(this).find("#arbeitsaufwandStd").val()                            
                        off_pos.stundensatz = $(this).find("#arbeitsaufwandeinzPreis").val()                            
                    }
                    else
                    {
                        off_pos.aufwand = ''
                        off_pos.stundensatz = ''
                    }            
                   
                    off_pos.gesamtbetrag = $(this).find("#arbeitsaufwandPreis").val()
    
    
                    if (idx > 0) sql_insert_values = sql_insert_values + ','
    
                    sql_insert_values = sql_insert_values + 
                                        '(' +
                                        off_pos.fk_offert_uid + ',' + 
                                        off_pos.offert_pos + ',' + 
                                        off_pos.kz_pauschale + ',' + 
                                        off_pos.kz_workshop + ',' + 
                                        '"' + off_pos.beschreibung + '",' + 
                                        '"' + off_pos.aufwand + '",' + 
                                        '"' + off_pos.stundensatz + '",' + 
                                        '"' + off_pos.gesamtbetrag + '"' +
                                        ')' 
                                
                                                                                   
                })

                if (sql_insert_values != "")
                {
                    sql_insert_stmt = sql_insert_stmt + sql_insert_values        
                    var arbPosCreated = await async_DBMODULE.addOffertPosition(sql_insert_stmt)
                    //alert('arbPosCreated: ' + arbPosCreated)

                }
                
                sql_insert_stmt_mat = "INSERT INTO offert_material (FK_OFFERT_UID, OFFERT_POS, FK_MATERIAL_UID, ARTIKELNAME, VERKAUFSEINHEIT, VERKAUFSPREIS, ANZAHL_VERKAUFSEINHEITEN, GESAMTBETRAG) VALUES "
                sql_insert_values_mat = ""  



                $('.materialaufwandTable-row').each(function(idx) 
                {
                    var off_pos_mat = initOffert_Material_Positon()
    
                    off_pos_mat.fk_offert_uid = insertUID
                    off_pos_mat.offert_pos = idx+1
    
                    off_pos_mat.fk_material_uid = $(this).attr('id')
    
                    off_pos_mat.artikelname = $(this).find("#materialaufwandBeschreibung").val()
                    off_pos_mat.verkaufseinheit = $(this).find("#materialaufwandEinheit").val()
                    off_pos_mat.verkaufspreis = $(this).find("#materialVPreis").val()
                    off_pos_mat.anzahl_verkaufseinheiten = $(this).find("#materialaufwandAnzahl").val()
                    off_pos_mat.gesamtbetrag = $(this).find("#materialaufwandPreis").val()
    
                    if (idx > 0) sql_insert_values_mat = sql_insert_values_mat + ','
    
                    sql_insert_values_mat = sql_insert_values_mat + 
                                        '(' +
                                        off_pos_mat.fk_offert_uid + ',' + 
                                        off_pos_mat.offert_pos + ',' + 
                                        off_pos_mat.fk_material_uid + ',' + 
                                        '"' + off_pos_mat.artikelname + '",' + 
                                        '"' + off_pos_mat.verkaufseinheit + '",' + 
                                        '"' + off_pos_mat.verkaufspreis + '",' + 
                                        '"' + off_pos_mat.anzahl_verkaufseinheiten + '",' + 
                                        '"' + off_pos_mat.gesamtbetrag + '"' +
                                        ')' 
                                  
                                                                                   
                })
    
                if (sql_insert_values_mat != "")
                {
                    sql_insert_stmt_mat = sql_insert_stmt_mat + sql_insert_values_mat        
                    var matPosCreated = await async_DBMODULE.addOffertPosition(sql_insert_stmt_mat)
                    //alert('matPosCreated: ' + matPosCreated)

                }

                saveXLS(insertUID)

                ipcRenderer.send('offertWindow-drawTable',[ insertUID ]);

            })
        }



 
        

    })


    $(document).on('click','#saveOffert', async function (event) 
    {        
        p_offert = initOffert()        

        p_offert.uid.value = offertUID
        p_offert.kv_0_jahr.value = "20"+$('#kvJahr').val()
        p_offert.kv_1_nummer.value = $('#kvNummer').val()
        p_offert.kv_2_teil.value = $('#kvTeil').val()
        p_offert.kv_3_variante.value = $('.edit_offertvariante_select').val()
        p_offert.kv_4_aufstellung.value = $('#kvAufstellung').val()
        p_offert.kv_nummer.value = $('#kvJahr').val() + p_offert.kv_1_nummer.value + '/' + p_offert.kv_2_teil.value + '/' + p_offert.kv_3_variante.value + '/' + p_offert.kv_4_aufstellung.value
        p_offert.fk_kontakt_uid.value = $(".edit_kontakt_select").val()
        p_offert.kontakt_firma.value = $(".edit_kontakt_firma_field").val()

        p_offert.kontakt_vorname.value = $(".edit_kontakt_vorname_field").val()
        p_offert.kontakt_nachname.value = $(".edit_kontakt_nachname_field").val()        

        if ($('.edit_kontakt_adresse_ow').val() != '')
        {
            p_offert.kontakt_strasse.value = $(".edit_kontakt_adresse_ow").val()
            p_offert.kontakt_ort.value = $(".edit_kontakt_adresse_ort").val()
        }
        else
        {
            p_offert.kontakt_strasse.value = $(".edit_kontakt_adresse_select").text()
            p_offert.kontakt_ort.value = $(".edit_kontakt_adresse_ort").val()
        }

        if ($('.edit_kontakt_email_ow').val() != '')
        {
            p_offert.kontakt_email.value = $(".edit_kontakt_email_ow").val()
        }
        else
        {
            p_offert.kontakt_email.value = $(".edit_kontakt_email_select").text()
        }        

        if ($('.edit_kontakt_telefon_ow').val() != '')
        {
            p_offert.kontakt_tel.value = $(".edit_kontakt_telefon_ow").val()
        }
        else
        {
            p_offert.kontakt_tel.value = $(".edit_kontakt_telefon_select").text()
        }       

        p_offert.kontakt_kn.value = $(".edit_kontakt_kn_field").val()
        
        p_offert.fk_kontakt2_uid.value = $(".edit_kontakt2_select").val()
        p_offert.referenz.value = $(".edit_kontakt_referenz_field").val()
        p_offert.austellungsdatum.value = $(".datumOffertText").val()
        p_offert.betreff.value = $("#betreff").val()
        p_offert.anfrage_datum.value = $(".datumAnfrageText").val()

        p_offert.fk_anfrageart_uid.value = $(".edit_anfrageart_select").val()
        p_offert.anfrage_art.value = $(".edit_kontakt_artanfrage_field").val()

        p_offert.fruehest_moegliche_umsetzung.value = $(".fruehUmsetzungText").val()
        p_offert.fruehest_moegliche_umsetzung_text.value = $(".fruehUmsetzungInfo").val()
        p_offert.geplante_umsetzung.value = $(".geplUmsetzungText").val()
        p_offert.geplante_fertigstellung.value = $(".geplFertigstellungText").val()

        var update_sql = "UPDATE offert SET FK_KONTAKT_UID = " + p_offert.fk_kontakt_uid.value + "," +
                                        "KONTAKT_VORNAME = '" + p_offert.kontakt_vorname.value + "'," + 
                                        "KONTAKT_NACHNAME = '" + p_offert.kontakt_nachname.value + "'," + 
                                        "KONTAKT_FIRMA = '" + p_offert.kontakt_firma.value + "'," + 
                                        "KONTAKT_STRASSE = '" + p_offert.kontakt_strasse.value + "'," + 
                                        "KONTAKT_ORT = '" + p_offert.kontakt_ort.value + "'," + 
                                        "KONTAKT_EMAIL = '" + p_offert.kontakt_email.value + "'," + 
                                        "KONTAKT_KUNDENNUMMER = '" + p_offert.kontakt_kn.value + "'," + 
                                        "KONTAKT_TEL = '" + p_offert.kontakt_tel.value + "'," + 
                                        "FK_KONTAKT2_UID = " + p_offert.fk_kontakt2_uid.value + "," +
                                        "REFERENZ = '" + p_offert.referenz.value + "'," + 
                                        "AUSTELLUNGSDATUM = '" + p_offert.austellungsdatum.value + "'," + 
                                        "BETREFF = '" + p_offert.betreff.value + "'," + 
                                        "ANFRAGE_DATUm = '" + p_offert.anfrage_datum.value + "'," + 
                                        "FK_ANFRAGEART_UID = " + p_offert.fk_anfrageart_uid.value + "," +
                                        "ANFRAGE_ART = '" + p_offert.anfrage_art.value + "'," + 
                                        "FRUEHEST_MOEGLICHE_UMSETZUNG = '" + p_offert.fruehest_moegliche_umsetzung.value + "'," + 
                                        "FRUEHEST_MOEGLICHE_UMSETZUNG_TEXT = '" + p_offert.fruehest_moegliche_umsetzung_text.value + "'," + 
                                        "GEPLANTE_UMSETZUNG = '" + p_offert.geplante_umsetzung.value + "'," + 
                                        "GEPLANTE_FERTIGSTELLUNG = '" + p_offert.geplante_fertigstellung.value + "' " + 
                            "WHERE UID = " + p_offert.uid.value

        db.run(update_sql, [], async function(err)
        {
            if (err)
            {
                console.log('error in updateOffert: ' + err.message);
                return;
            }

            //alert('OFFERT ERSTELLT with UID: ' + this.lastID)            

            $('.aufwandTable-row').each(async function(idx) 
            {
                offertPosType = "Arbeit"
                offertPosUID = $(this).attr('data-uid')
                var offertPosExists = await async_DBMODULE.checkIfOffertPositionExists(offertPosType, offertPosUID)

                var sql_insert_stmt = "INSERT INTO offert_arbeit (FK_OFFERT_UID, OFFERT_POS, KZ_PAUSCHALE, KZ_WORKSHOP, BESCHREIBUNG, AUFWAND, STUNDENSATZ, GESAMTBETRAG) VALUES "
                var sql_insert_values = ""
        
                if (offertPosExists == -1)
                {                    
                    
                    //newPosition
                    var off_pos = initOffert_Arbeit_Positon()

                    off_pos.fk_offert_uid = p_offert.uid.value
                    off_pos.offert_pos = idx+1
    
                    if ($(this).hasClass('std'))
                    { off_pos.kz_pauschale = 0 }
                    else
                    { off_pos.kz_pauschale = 1 }
                    
                    if ($(this).find("#arbeitsaufwandWorkshop").prop('checked'))
                    { off_pos.kz_workshop = 1 }
                    else
                    { off_pos.kz_workshop = 0 }
    
                    off_pos.beschreibung = $(this).find("#arbeitsaufwandBeschreibung").val()
    
                    if (off_pos.kz_pauschale == 0)
                    {
                        off_pos.aufwand = $(this).find("#arbeitsaufwandStd").val()                            
                        off_pos.stundensatz = $(this).find("#arbeitsaufwandeinzPreis").val()                            
                    }
                    else
                    {
                        off_pos.aufwand = ''
                        off_pos.stundensatz = ''
                    }            
                   
                    off_pos.gesamtbetrag = $(this).find("#arbeitsaufwandPreis").val()
        
                    //if (idx > 0) sql_insert_values = sql_insert_values + ','
    
                    sql_insert_values = sql_insert_values + 
                                        '(' +
                                        off_pos.fk_offert_uid + ',' + 
                                        off_pos.offert_pos + ',' + 
                                        off_pos.kz_pauschale + ',' + 
                                        off_pos.kz_workshop + ',' + 
                                        '"' + off_pos.beschreibung + '",' + 
                                        '"' + off_pos.aufwand + '",' + 
                                        '"' + off_pos.stundensatz + '",' + 
                                        '"' + off_pos.gesamtbetrag + '"' +
                                        ')'                     

                    if (sql_insert_values != "")
                    {
                        sql_insert_stmt = sql_insert_stmt + sql_insert_values        
                        var arbPosCreated = await async_DBMODULE.addOffertPosition(sql_insert_stmt)
                        //alert('arbPosCreated: ' + arbPosCreated)
                    }                                        
                }
                else
                {                                                            
                    var off_pos = initOffert_Arbeit_Positon()

                    off_pos.uid = offertPosExists
                    off_pos.fk_offert_uid = p_offert.uid.value
                    off_pos.offert_pos = idx+1

                    if ($(this).hasClass('std'))
                    { off_pos.kz_pauschale = 0 }
                    else
                    { off_pos.kz_pauschale = 1 }
                    
                    if ($(this).find("#arbeitsaufwandWorkshop").prop('checked'))
                    { off_pos.kz_workshop = 1 }
                    else
                    { off_pos.kz_workshop = 0 }
    
                    off_pos.beschreibung = $(this).find("#arbeitsaufwandBeschreibung").val()
    
                    if (off_pos.kz_pauschale == 0)
                    {
                        off_pos.aufwand = $(this).find("#arbeitsaufwandStd").val()                            
                        off_pos.stundensatz = $(this).find("#arbeitsaufwandeinzPreis").val()                            
                    }
                    else
                    {
                        off_pos.aufwand = ''
                        off_pos.stundensatz = ''
                    }            
                   
                    off_pos.gesamtbetrag = $(this).find("#arbeitsaufwandPreis").val()               
                                        
                    var update_sql = "UPDATE offert_arbeit SET OFFERT_POS = " + off_pos.offert_pos + "," +
                                                    "KZ_PAUSCHALE = '" + off_pos.kz_pauschale + "'," + 
                                                    "KZ_WORKSHOP = '" + off_pos.kz_workshop + "'," + 
                                                    "BESCHREIBUNG = '" +  off_pos.beschreibung + "'," + 
                                                    "AUFWAND = '" + off_pos.aufwand + "'," + 
                                                    "STUNDENSATZ = '" + off_pos.stundensatz + "'," + 
                                                    "GESAMTBETRAG = '" + off_pos.gesamtbetrag + "'" + 
                                        "WHERE UID = " + off_pos.uid

                    var arbPosUpdated = await async_DBMODULE.addOffertPosition(update_sql)
                    //alert('arbPosUpdated: ' + arbPosUpdated)
                }



            })

            $('.materialaufwandTable-row').each(async function(idx) 
            {
                offertPosType = "Material"
                offertPosUID = $(this).attr('data-uid')
                var offertPosExists = await async_DBMODULE.checkIfOffertPositionExists(offertPosType, offertPosUID)

                var sql_insert_stmt_mat = "INSERT INTO offert_material (FK_OFFERT_UID, OFFERT_POS, FK_MATERIAL_UID, ARTIKELNAME, VERKAUFSEINHEIT, VERKAUFSPREIS, ANZAHL_VERKAUFSEINHEITEN, GESAMTBETRAG) VALUES "
                var sql_insert_values_mat = ""

                if (offertPosExists == -1)
                {   
                    var off_pos_mat = initOffert_Material_Positon()

                    off_pos_mat.fk_offert_uid = p_offert.uid.value
                    off_pos_mat.offert_pos = idx+1
    
                    off_pos_mat.fk_material_uid = $(this).attr('data-uid')
    
                    off_pos_mat.artikelname = $(this).find("#materialaufwandBeschreibung").val()
                    off_pos_mat.verkaufseinheit = $(this).find("#materialaufwandEinheit").val()
                    off_pos_mat.verkaufspreis = $(this).find("#materialVPreis").val()
                    off_pos_mat.anzahl_verkaufseinheiten = $(this).find("#materialaufwandAnzahl").val()
                    off_pos_mat.gesamtbetrag = $(this).find("#materialaufwandPreis").val()
    
                    //if (idx > 0) sql_insert_values_mat = sql_insert_values_mat + ','
    
                    sql_insert_values_mat = sql_insert_values_mat + 
                                        '(' +
                                        off_pos_mat.fk_offert_uid + ',' + 
                                        off_pos_mat.offert_pos + ',' + 
                                        off_pos_mat.fk_material_uid + ',' + 
                                        '"' + off_pos_mat.artikelname + '",' + 
                                        '"' + off_pos_mat.verkaufseinheit + '",' + 
                                        '"' + off_pos_mat.verkaufspreis + '",' + 
                                        '"' + off_pos_mat.anzahl_verkaufseinheiten + '",' + 
                                        '"' + off_pos_mat.gesamtbetrag + '"' +
                                        ')' 
                
                    if (sql_insert_values_mat != "")
                    {
                        sql_insert_stmt_mat = sql_insert_stmt_mat + sql_insert_values_mat
                        //alert('INSERT --> ' +  sql_insert_stmt_mat)
                        var matPosCreated = await async_DBMODULE.addOffertPosition(sql_insert_stmt_mat)
                        //alert('matPosCreated: ' + matPosCreated)
                    }   
                            

                }
                else
                {
                    var off_pos_mat = initOffert_Material_Positon()

                    off_pos_mat.uid = offertPosExists
                    
                    off_pos_mat.fk_kontakt_uid = p_offert.uid.value
                    off_pos_mat.offert_pos = idx+1
                    //off_pos_mat.fk_material_uid = $(this).attr('data-uid')                    
    
                    off_pos_mat.artikelname = $(this).find("#materialaufwandBeschreibung").val()
                    off_pos_mat.verkaufseinheit = $(this).find("#materialaufwandEinheit").val()
                    off_pos_mat.verkaufspreis = $(this).find("#materialVPreis").val()
                    off_pos_mat.anzahl_verkaufseinheiten = $(this).find("#materialaufwandAnzahl").val()
                    off_pos_mat.gesamtbetrag = $(this).find("#materialaufwandPreis").val()                    

                    var update_sql = "UPDATE offert_material SET OFFERT_POS = " + off_pos_mat.offert_pos + "," +
                                                                // "FK_MATERIAL_UID = '" + off_pos_mat.fk_material_uid + "'," + 
                                                                "ARTIKELNAME = '" + off_pos_mat.artikelname + "'," + 
                                                                "VERKAUFSEINHEIT = '" +  off_pos_mat.verkaufseinheit + "'," + 
                                                                "VERKAUFSPREIS = '" + off_pos_mat.verkaufspreis + "'," + 
                                                                "ANZAHL_VERKAUFSEINHEITEN = '" + off_pos_mat.anzahl_verkaufseinheiten + "'," + 
                                                                "GESAMTBETRAG = '" + off_pos_mat.gesamtbetrag + "'" + 
                                                    "WHERE UID = " + off_pos_mat.uid

                    var matPosUpdated = await async_DBMODULE.addOffertPosition(update_sql)
                    //alert('matPosUpdated: ' + matPosUpdated)
                }

            })
            
            saveXLS(p_offert.uid.value)

            ipcRenderer.send('offertWindow-drawTable',[ p_offert.uid.value ])

        })
    })
})





// https://crlcu.github.io/multiselect/


kvNummer = ''

//const workbook = new ExcelJS.Workbook()



async function getExcel(filename)
{
    workbook = new ExcelJS.Workbook()
    await workbook.xlsx.readFile(filename)

    return workbook
}

async function saveXLS(p_offert_uid, p_kz_initialCreate="")
{
    rowCounter = 0

    console.log('----------SAVEXLS: ' + p_offert_uid)
    async_DBMODULE.getALLFirstTeilOffertFromKV(p_offert_uid).then(function(result_offert)
    {
        console.log('result_offert.UID: ' + result_offert.UID)

        sql = 'SELECT * FROM v_offerte WHERE UID = ' + result_offert.UID

        db.all(sql, [], (err, rowsA) => 
        {
              if (err) 
              {
                console.log('excelFunctions getoffert db error: ' + err)
              }    
              
              // OFFERT ROW
              rowsA.forEach((rowA) => 
              {
                  sheetCounter = 1
                  kzOffiziell = rowA.KZ_OFFIZIELL

                  filenameExcel = String(rowA.IMPORT_EXCELFILENAME)
                  //filenameExcel = String(rowA.IMPORT_EXCELFILENAME)
                  //filenameExcelB = String(filenameExcel).substring(2)


                    if (p_kz_initialCreate != 'A' && p_kz_initialCreate != 'B')
                    {
                        if (result_offert.KZ_OFFIZIELL == 1)
                        {
                            filename = _filepath + 'KV\\' + filenameExcel
                        }
                        else
                        {
                            filename = _filepath + 'KV\\B\\' + filenameExcel
                        }
                    }
                    else
                    {
                        if (p_kz_initialCreate == 'A')
                        {
                            filename = _filepath + 'KV\\' + filenameExcel
                        }
                        else
                        {
                            filename = _filepath + 'KV\\B\\' + filenameExcel
                        }
                    }
                    

                  console.log('-------------------------------------Filename: ' + filename)

                  if (parseInt(result_offert.KV_0_JAHR) >= 2022)
                  {
                    if ((parseInt(result_offert.KV_0_JAHR) == 2022 && parseInt(result_offert.KV_1_NUMMER) > 99) || parseInt(result_offert.KV_0_JAHR) > 2022)
                    {
                
                        getExcel(filename).then(function(workbook)
                        {

                            sql_offert = 'SELECT * FROM v_offerte WHERE UID = ' + p_offert_uid

                            db.all(sql_offert, [], (err, rows) => 
                            {
                                if (err) 
                                {
                                    console.log('excelFunctions getoffert db error: ' + err)
                                }    
                                
                                // OFFERT ROW
                                rows.forEach((row) => 
                                {
                                    kvNummer = row.KV_NUMMER

                                                        //
                                    // Nummerierung checken für jede Änderung
                                    //
                                    var1Counter = 1
                                    var2Counter = 1 
                                    var3Counter = 1 
                                    var4Counter = 1 
                                    var5Counter = 1 


                                        console.log('------- WORKSHEET OHNE KDNR wird angepasst -----------------')

                                    if (parseInt(row.KV_2_TEIL) == 1)
                                    {

                                        workbook.eachSheet(function(worksheet, sheetId) 
                                        {
                                            console.log('WorksheetName: ' + worksheet.name)
                                            console.log('sheedID: ' + sheetId)

                                            v_kzOffiziell = ""
                                            if (row.KZ_OFFIZIELL == 1)
                                            {
                                            v_kzOffiziell = "A"
                                            }
                                            else
                                            {
                                            v_kzOffiziell = "B"
                                            }

                                            if (worksheet.name == 'Ohne KdNr.')
                                            {
                                                // B4 Name
                                                row_name = worksheet.getRow(4)
                                                // 5 Straße
                                                row_strasse = worksheet.getRow(5)
                                                // 6 Ort
                                                row_ort = worksheet.getRow(6)
                                                // 7 Telefon
                                                row_telefon = worksheet.getRow(7)
                                                // 8 E-Mail
                                                row_email = worksheet.getRow(8)
                                                // 9 Kdnur
                                                row_kdnr = worksheet.getRow(9)

                                                // I 11 Datum
                                                row_datum = worksheet.getRow(11)
                                                // I 12 KV
                                                row_kvnummer = worksheet.getRow(12)

                                                row_name.getCell(2).value = row.KONTAKT_NACHNAME + ' ' + row.KONTAKT_VORNAME
                                                row_strasse.getCell(2).value = row.KONTAKT_STRASSE
                                                row_ort.getCell(2).value = row.KONTAKT_ORT
                                                row_telefon.getCell(2).value = row.KONTAKT_TEL
                                                row_email.getCell(2).value = row.KONTAKT_EMAIL
                                                row_kdnr.getCell(2).value = parseInt(row.KONTAKT_KUNDENNUMMER)

                                                // row_datum same row as KV Nummer B11
                                                row_datum.getCell(2).value = parseInt(String(row.KV_NUMMER).replace(/\s/g,'').replace('-','/').substring(0,6))
                                                row_datum.getCell(9).value = row.AUSTELLUNGSDATUM

                                                //row_kvnummer.getCell(9).value = String(row.KV_NUMMER).replace(/\s/g,'').replace('-','/')

                                                row_name.commit()
                                                row_strasse.commit()
                                                row_ort.commit()
                                                row_telefon.commit()
                                                row_email.commit()

                                                row_datum.commit()
                                                row_kvnummer.commit()

                                                console.log('-------Writing Sheet "Ohne Kdnr.": ' + filename)
                                                workbook.xlsx.writeFile(filename)

                                            }


                                            // var1 = 'U_' + row.KV_2_TEIL 
                                            // var2 = 'K_' + row.KV_2_TEIL 
                                            // var3 = 'R_' + row.KV_2_TEIL 
                                            // var4 = 'R2_' + row.KV_2_TEIL 
                                            // var5 = 'O_' + row.KV_2_TEIL 

                                            // if (String(worksheet.name).includes(var1)) var1Counter++
                                            // if (String(worksheet.name).includes(var2)) var2Counter++
                                            // if (String(worksheet.name).includes(var3)) var3Counter++
                                            // if (String(worksheet.name).includes(var4)) var4Counter++
                                            // if (String(worksheet.name).includes(var5)) var5Counter++


                                            sheetCounter++
                                            //workbook.removeWorksheet(sheetId)
                                        })
            
                                    }
                                    else
                                    {
                                        v_kzOffiziell = ""
                                        if (row.KZ_OFFIZIELL == 1)
                                        {
                                        v_kzOffiziell = "A"
                                        }
                                        else
                                        {
                                        v_kzOffiziell = "B"
                                        }

                                        workbook.eachSheet(function(worksheet, sheetId) 
                                        {
                                            console.log('WorksheetName: ' + worksheet.name)
                                            console.log('sheedID: ' + sheetId)

                                            sheetCounter++
                                        })

                                    }


                                    switch(row.VARIANTE_KUERZEL)
                                    {
                                        case 'K': worksheetName = 'K_' + row.KV_2_TEIL + '  ' + String(v_kzOffiziell) + '  ' + String(sheetCounter)
                                            break
                        
                                        case 'U': worksheetName = 'U_' + row.KV_2_TEIL + '  ' + String(v_kzOffiziell) + '  ' + String(sheetCounter)
                                        break
                                        
                                        case 'R': worksheetName = 'R_' + row.KV_2_TEIL + '  ' + String(v_kzOffiziell) + '  ' + String(sheetCounter)
                                        break
                                        
                                        case 'R2': worksheetName = 'R2_' + row.KV_2_TEIL + '  ' + String(v_kzOffiziell) + '  ' + String(sheetCounter)
                                        break
                                        
                                        case 'O': worksheetName = 'O_' + row.KV_2_TEIL + '  ' + String(v_kzOffiziell) + '  ' + String(sheetCounter)
                                        break                  
                                    }


                                    console.log('kvNummer: ' + kvNummer)
                                    //const sheet = workbook.addWorksheet('My Sheet', {properties:{tabColor:{argb:'FFC0000'}}});
                                    
                                    //const sheet = workbook.addWorksheet(worksheetName)

                                    if (v_kzOffiziell == "A")
                                    {
                                        sheet = workbook.addWorksheet(worksheetName, {properties:{tabColor:{argb:'FFFFFFFF'}}})
                                    }
                                    else
                                    {
                                        sheet = workbook.addWorksheet(worksheetName, {properties:{tabColor:{argb:'FF000000'}}})
                                    }                                    

                                    sheet.columns = 
                                    [
                                        { header: 'A', key: 'A', width: 10 },
                                        { header: 'B', key: 'B', width: 30 },
                                        { header: 'C', key: 'C', width: 15 },
                                        { header: 'D', key: 'D', width: 10 },
                                        { header: 'E', key: 'E', width: 2 },
                                        { header: 'F', key: 'F', width: 8 },
                                        { header: 'G', key: 'G', width: 12 },
                                        { header: 'H', key: 'H', width: 8 },
                                        { header: 'I', key: 'I', width: 12 }
                                    ]
                                    
                                    firstRow = sheet.getRow(1)
                                    firstRow.getCell(3).value = ''
                                    firstRow.getCell(4).value = ''
                                    firstRow.getCell(5).value = ''
                                    firstRow.getCell(6).value = ''
                                    firstRow.getCell(7).value = ''
                                    firstRow.getCell(8).value = ''
                                    firstRow.getCell(9).value = ''            

                                    addExcelrow_contact(sheet,1,'Firma',row.KONTAKT_FIRMA)
                                    addExcelrow_contact(sheet,2,'Name',row.KONTAKT_NACHNAME + ' ' + row.KONTAKT_VORNAME)
                                    addExcelrow_contact(sheet,3,'Strasse',row.KONTAKT_STRASSE)
                                    addExcelrow_contact(sheet,4,'Ort',row.KONTAKT_ORT)
                                    addExcelrow_contact(sheet,5,'Tel',row.KONTAKT_TEL)
                                    addExcelrow_contact(sheet,6,'E-Mail',row.KONTAKT_EMAIL)

                                    sheet.mergeCells('B7:G8')
                                    //sheet.mergeCells('H8:I8')
                                    addExcelrow_header(sheet,7,String(kvNummer).slice(0,6),row.ERSTELLT_AM,kvNummer)
                                    
                                    sheet.getRow(9).height = 20
                                    addExcelrow_offertData(sheet,9,'Kontaktperson: ')
                                    sheet.getRow(10).height = 20
                                    addExcelrow_offertData(sheet,10,'Datum Anfrage: ',row.ANFRAGE_DATUM)
                                    sheet.getRow(11).height = 20
                                    addExcelrow_offertData(sheet,11,'Art Anfrage: ',row.ANFRAGEART_TEXT)
                                    sheet.getRow(12).height = 20
                                    addExcelrow_offertData(sheet,12,'früheste Umsetzung: ',row.FRUHEST_MOEGLICHE_UMSETZUNG)
                                    
                                    sheet.mergeCells('B13:I13')
                                    addExcelrow_betreff(sheet,13,row.BETREFF)
                                    sheet.getRow(13).height = 50
                                    sheet.getRow(13).alignment = { vertical: 'top' }
                                    
                                    // sheet.mergeCells('A14:B14')
                                    sheet.getRow(14).height = 35
                                    // sheet.mergeCells('A16:B16')
        
                                    var v_summe_arbeit_stunden = row.SUMME_ARBEIT_STUNDEN
                                    var v_summe_arbeit_netto = row.SUMME_ARBEIT_BETRAG_NETTO
                                    var v_summe_arbeit_brutto = row.SUMME_ARBEIT_BETRAG

                                    if (isNaN(v_summe_arbeit_stunden)) v_summe_arbeit_stunden = 0
                                    if (isNaN(v_summe_arbeit_netto)) v_summe_arbeit_netto = 0
                                    if (isNaN(v_summe_arbeit_brutto)) v_summe_arbeit_brutto = 0

                                    sql_arbeitsaufwand = 'SELECT * FROM v_offert_arbeit WHERE FK_OFFERT_UID = ' + p_offert_uid + ' ORDER BY OFFERT_POS ASC'
                                    db.all(sql_arbeitsaufwand, [], (err, rows_arbeitsaufwand) => 
                                    {
                                            if (err) 
                                            {
                                            console.log('excelFunctions sql_arbeitsaufwand db error: ' + err)
                                            }      
                                    
                                            rowCounter = 14
                                            sheet.mergeCells('A14:B14')
                                            row = sheet.getRow(rowCounter)
                                            console.log('row: ' + row)
                                            row.getCell(1).value = 'Arbeitsaufwand'
                                            row.getCell(1).font = { size: 10, italic: true }
                                            row.getCell(1).alignment = { wrapText: true, horizontal: 'left', vertical: 'top' }
                                            row.getCell(4).value = 'Menge'
                                            row.getCell(4).font = { size: 10, italic: true }
                                            row.getCell(4).alignment = { wrapText: true, horizontal: 'left', vertical: 'top' }
                                            row.getCell(6).value = 'netto /Std.'
                                            row.getCell(6).font = { size: 10, italic: true }
                                            row.getCell(6).alignment = { wrapText: true, horizontal: 'center' }
                                            row.getCell(7).value = 'netto Gesamt'
                                            row.getCell(7).font = { size: 10, italic: true }
                                            row.getCell(7).alignment = { wrapText: true, horizontal: 'center' }
                                            row.getCell(8).value = 'brutto /Std.'
                                            row.getCell(8).font = { size: 10, italic: true }
                                            row.getCell(8).alignment = { wrapText: true, horizontal: 'center' }
                                            row.getCell(9).value = 'brutto Gesamt'
                                            row.getCell(9).font = { size: 10, italic: true }
                                            row.getCell(9).alignment = { wrapText: true, horizontal: 'center' }
                                            row.commit()
                        
                                            rows_arbeitsaufwand.forEach((row_arbeitsaufwand) => 
                                            {
                                                console.log('UID: ' + row_arbeitsaufwand.UID)
                                                console.log('rowCounter: ' + rowCounter)
                                                addExcelrow_arbeitsaufwand(sheet,rowCounter,row_arbeitsaufwand.OFFERT_POS,
                                                                                            row_arbeitsaufwand.BESCHREIBUNG,
                                                                                            parseFloat(row_arbeitsaufwand.AUFWAND_FORMATIERT),
                                                                                            parseFloat(row_arbeitsaufwand.STUNDENSATZ_NETTO),
                                                                                            '€ ' + String(parseFloat(row_arbeitsaufwand.GESAMTBETRAG_NETTO).toFixed(2)).replace('.',','),
                                                                                            row_arbeitsaufwand.STUNDENSATZ,
                                                                                            row_arbeitsaufwand.GESAMTBETRAG)
                        
                        
                        
                        
                                                rowCounter++
                                            })
                        
                                            str_merge = 'A' + parseInt(rowCounter+1) + ':B' + parseInt(rowCounter+1)
                                            sheet.mergeCells(str_merge)
                                            row_footer = sheet.getRow(rowCounter+1)
                                            row_footer.getCell(1).value = 'Gesamter Arbeitsaufwand2'
                                            row_footer.getCell(1).font = { size: 10 , italic: true}
                                        
                                            row_footer.getCell(4).value = parseFloat(v_summe_arbeit_stunden).toFixed(2).replace('.',',') + ' Std'
                                            row_footer.getCell(4).alignment = { horizontal: 'right', vertical: 'middle'}
                                            row_footer.getCell(4).font = { size: 10 }
                                            // row_footer.getCell(4).border = { bottom: {style:'double', color: {argb:'FF000000'} } }
                                        
                                            // row_footer.getCell(6).value = '€ 0,00'
                                            // row_footer.getCell(6).alignment = { horizontal: 'center', vertical: 'middle'}
                                            // row_footer.getCell(6).font = { size: 10 }
                                        
                                            row_footer.getCell(7).value = '€ ' + parseFloat(v_summe_arbeit_netto).toFixed(2).replace('.',',')
                                            row_footer.getCell(7).alignment = { horizontal: 'right', vertical: 'middle'}
                                            row_footer.getCell(7).font = { size: 10 }    
                                        
                                            // row_footer.getCell(8).value = '€ 0,00'
                                            // row_footer.getCell(8).alignment = { horizontal: 'center', vertical: 'middle'}
                                            // row_footer.getCell(8).font = { size: 10 }
                                        
                                            row_footer.getCell(9).value = '€ ' + parseFloat(v_summe_arbeit_brutto).toFixed(2).replace('.',',')
                                            row_footer.getCell(9).alignment = { horizontal: 'right', vertical: 'middle'}
                                            row_footer.getCell(9).font = { size: 10 }
                                            
                                            row_footer.getCell(1).border = { top: { style: 'thin', color: { argb: 'FF000000 '}}}
                                            row_footer.getCell(2).border = { top: { style: 'thin', color: { argb: 'FF000000 '}}}
                                            row_footer.getCell(3).border = { top: { style: 'thin', color: { argb: 'FF000000 '}}}
                                            row_footer.getCell(4).border = { top: { style: 'thin', color: { argb: 'FF000000 '}}}
                                            row_footer.getCell(5).border = { top: { style: 'thin', color: { argb: 'FF000000 '}}}
                                            row_footer.getCell(6).border = { top: { style: 'thin', color: { argb: 'FF000000 '}}}
                                            row_footer.getCell(7).border = { top: { style: 'thin', color: { argb: 'FF000000 '}}, bottom: {style:'double', color: {argb:'FF000000'} }}
                                            row_footer.getCell(8).border = { top: { style: 'thin', color: { argb: 'FF000000 '}}}
                                            row_footer.getCell(9).border = { top: { style: 'thin', color: { argb: 'FF000000 '}}, bottom: {style:'double', color: {argb:'FF000000'} }}
                                            row_footer.commit()                              
                                    
                                            console.log('-------Writing Arbeitsaufwand: ' + filename)
                                            workbook.xlsx.writeFile(filename)
                                        
                                            console.log('excel saved added')
                                    })



                                    var v_summe_material_netto = row.SUMME_MATERIAL_VERKAUFSPREIS_NETTO
                                    var v_summe_material_brutto = row.SUMME_MATERIAL_VERKAUFSPREIS

                                    var v_summe_gesamt_netto = parseFloat(v_summe_arbeit_netto) + parseFloat(v_summe_material_netto)
                                    var v_summe_gesamt_brutto = parseFloat(v_summe_arbeit_brutto) + parseFloat(v_summe_material_brutto)
                                    var v_summe_ust = parseFloat(v_summe_gesamt_brutto) - parseFloat(v_summe_gesamt_netto)

                                    sql_materialaufwand = 'SELECT * FROM v_offert_material WHERE FK_OFFERT_UID = ' + p_offert_uid + ' ORDER BY OFFERT_POS ASC'
                                    db.all(sql_materialaufwand, [], (err, rows_materialaufwand) => 
                                    {
                                            if (err) 
                                            {
                                            console.log('excelFunctions sql_arbeitsaufwand db error: ' + err)
                                            }    

                                            rowCounter = rowCounter + 3

                                            row_mergeCells = 'A' + parseInt(rowCounter) + ':B' + parseInt(rowCounter)
                                            console.log('row_megeCells: ' + row_mergeCells)
                                            sheet.mergeCells(row_mergeCells)
                                            row = sheet.getRow(rowCounter)
                                            console.log('row: ' + row)
                                            row.getCell(1).value = 'Materialaufwand'
                                            row.getCell(1).font = { size: 10, italic: true }
                                            row.getCell(1).alignment = { wrapText: true, horizontal: 'left', vertical: 'top' }
                                            row.getCell(4).value = 'Menge'
                                            row.getCell(4).font = { size: 10, italic: true }
                                            row.getCell(4).alignment = { wrapText: true, horizontal: 'left', vertical: 'top' }
                                            row.getCell(6).value = 'netto /Einheit.'
                                            row.getCell(6).font = { size: 10, italic: true }
                                            row.getCell(6).alignment = { wrapText: true, horizontal: 'center' }
                                            row.getCell(7).value = 'netto Gesamt'
                                            row.getCell(7).font = { size: 10, italic: true }
                                            row.getCell(7).alignment = { wrapText: true, horizontal: 'center' }
                                            row.getCell(8).value = 'brutto /Einheit.'
                                            row.getCell(8).font = { size: 10, italic: true }
                                            row.getCell(8).alignment = { wrapText: true, horizontal: 'center' }
                                            row.getCell(9).value = 'brutto Gesamt'
                                            row.getCell(9).font = { size: 10, italic: true }
                                            row.getCell(9).alignment = { wrapText: true, horizontal: 'center' }
                                            row.commit()

                                            rows_materialaufwand.forEach((row_materialaufwand) => 
                                            {

                                            addExcelrow_materialaufwand(sheet,rowCounter,row_materialaufwand.OFFERT_POS,
                                                                                        row_materialaufwand.ARTIKELNAME,
                                                                                        row_materialaufwand.ANZAHL_VERKAUFSEINHEITEN + ' ' + row_materialaufwand.VERKAUFSEINHEIT,
                                                                                        '€ ' + String(parseFloat(row_materialaufwand.VERKAUFSPREIS_PRO_EINHEIT_NETTO).toFixed(2)).replace('.',','),
                                                                                        '€ ' + String(parseFloat(row_materialaufwand.SUMME_VERKAUFSPREIS_NETTO).toFixed(2)).replace('.',','),
                                                                                        '€ ' + String(parseFloat(row_materialaufwand.VERKAUFSPREIS_PRO_EINHEIT).toFixed(2)).replace('.',','),
                                                                                        '€ ' + String(parseFloat(row_materialaufwand.SUMME_VERKAUFSPREIS).toFixed(2)).replace('.',',')
                                                                                        )

                                            rowCounter++ 
                                            })

                                            row_footer = sheet.getRow(rowCounter+1)
                                            row_footer.getCell(1).value = 'Gesamter Materialaufwand'

                                            row_footer.getCell(7).value = '€ ' + parseFloat(v_summe_material_netto).toFixed(2).replace('.',',')
                                            row_footer.getCell(7).alignment = { horizontal: 'right', vertical: 'middle'}
                                            row_footer.getCell(7).font = { size: 10 }    

                                            row_footer.getCell(9).value = '€ ' + parseFloat(v_summe_material_brutto).toFixed(2).replace('.',',') 
                                            row_footer.getCell(9).alignment = { horizontal: 'right', vertical: 'middle'}
                                            row_footer.getCell(9).font = { size: 10 }    

                                            row_footer.getCell(1).border = { top: { style: 'thin', color: { argb: 'FF000000 '}}}
                                            row_footer.getCell(2).border = { top: { style: 'thin', color: { argb: 'FF000000 '}}}
                                            row_footer.getCell(3).border = { top: { style: 'thin', color: { argb: 'FF000000 '}}}
                                            row_footer.getCell(4).border = { top: { style: 'thin', color: { argb: 'FF000000 '}}}
                                            row_footer.getCell(5).border = { top: { style: 'thin', color: { argb: 'FF000000 '}}}
                                            row_footer.getCell(6).border = { top: { style: 'thin', color: { argb: 'FF000000 '}}}
                                            row_footer.getCell(7).border = { top: { style: 'thin', color: { argb: 'FF000000 '}}, bottom: {style:'double', color: {argb:'FF000000'} }}
                                            row_footer.getCell(8).border = { top: { style: 'thin', color: { argb: 'FF000000 '}}}
                                            row_footer.getCell(9).border = { top: { style: 'thin', color: { argb: 'FF000000 '}}, bottom: {style:'double', color: {argb:'FF000000'} }}

                                            row_footer.commit()

                                            rowCounter = rowCounter + 4
                                            addExcelrow_zusammenstellung(sheet, rowCounter, v_summe_arbeit_stunden, v_summe_arbeit_netto, v_summe_material_netto, 0, v_summe_ust, v_summe_gesamt_brutto)
                                            console.log('-------Writing Materialaufwand: ' + filename)
                                            workbook.xlsx.writeFile(filename)


                                            if (p_kz_initialCreate == "A")
                                            {
                                                uidB = parseInt(p_offert_uid) + parseInt(1)
                                                saveXLS(uidB,"B")
                                            }
                                            return 1
                                    })

                                    // rowCounter = rowCounter + 3
                                    // addExcelrow_zusammenstellung(sheet, rowCounter, 0, 0, 0, 0, 0)

                                    // workbook.xlsx.writeFile(filename)


                                })
                            })

                            //workbook.xlsx.writeFile(filename)
                            return 1
                        })

                    }
                }
    
              })
    
              
        })

    })

    
}

function addExcelrow_arbeitsaufwand(p_workSheet, p_rowNumber, p_val_pos, p_val_beschreibung, p_val_aufwand, p_val_std_netto, p_val_sumstd_netto, p_val_std_brutto, p_val_sumstd_brutto)
{
    console.log('VAL_POS: ' + p_val_pos)
    console.log('p_rowNumber: ' + p_rowNumber)
    console.log('row: ' + row)

    row_data = p_workSheet.getRow(p_rowNumber+1)
    row_data.getCell(1).value = p_val_pos + '. Pos' //'1. Pos'
    row_data.getCell(1).font = { size: 8 }

    txt_merge = 'B' + String(parseInt(p_rowNumber+1)) + ':C' + String(parseInt(p_rowNumber+1))
    p_workSheet.mergeCells(txt_merge)

    row_data.getCell(2).value = p_val_beschreibung 
    row_data.getCell(2).alignment = { horizontal: 'left', vertical: 'top', wrapText: true}
    row_data.getCell(2).font = { size: 8 }

    row_data.getCell(4).value = p_val_aufwand
    row_data.getCell(4).numFmt = '0.00' 
    row_data.getCell(4).alignment = { horizontal: 'right', vertical: 'top'}
    row_data.getCell(4).font = { size: 8 }

    row_data.getCell(5).value = 'à'
    row_data.getCell(5).alignment = { horizontal: 'right', vertical: 'middle'}
    row_data.getCell(5).font = { size: 8 }

    row_data.getCell(6).value = p_val_std_netto
    row_data.getCell(6).numFmt = '0.00'
    row_data.getCell(6).alignment = { horizontal: 'right', vertical: 'middle'}
    row_data.getCell(6).font = { size: 8 }

    row_data.getCell(7).value = p_val_sumstd_netto
    row_data.getCell(7).alignment = { horizontal: 'right', vertical: 'middle'}
    row_data.getCell(7).font = { size: 10 }

    row_data.getCell(8).value = p_val_std_brutto
    row_data.getCell(8).alignment = { horizontal: 'right', vertical: 'middle'}
    row_data.getCell(8).font = { size: 8 }

    row_data.getCell(9).value = p_val_sumstd_brutto
    row_data.getCell(9).alignment = { horizontal: 'right', vertical: 'middle'}
    row_data.getCell(9).font = { size: 10 }

    row_data.commit()
}

function addExcelrow_materialaufwand(p_workSheet, p_rowNumber, p_val_pos, p_val_beschreibung, p_val_menge, p_val_vpeinheit_netto, p_val_sumvpeinheit_netto, p_val_vpeinheit_brutto, p_val_sumvpeinheit_brutto)
{
    row_data = p_workSheet.getRow(p_rowNumber+1)
    row_data.getCell(1).value = p_val_pos + '. Pos' 
    row_data.getCell(1).font = { size: 8 }

    txt_merge = 'B' + String(parseInt(p_rowNumber+1)) + ':C' + String(parseInt(p_rowNumber+1))
    p_workSheet.mergeCells(txt_merge)

    row_data.getCell(2).value = p_val_beschreibung
    row_data.getCell(2).alignment = { horizontal: 'left', vertical: 'top'}
    row_data.getCell(2).font = { size: 8 }

    row_data.getCell(4).value = p_val_menge
    row_data.getCell(4).alignment = { horizontal: 'right', vertical: 'top'}
    row_data.getCell(4).font = { size: 8 }

    row_data.getCell(5).value = 'à'
    row_data.getCell(5).alignment = { horizontal: 'right', vertical: 'middle'}
    row_data.getCell(5).font = { size: 8 }

    row_data.getCell(6).value = p_val_vpeinheit_netto
    row_data.getCell(6).alignment = { horizontal: 'right', vertical: 'middle'}
    row_data.getCell(6).font = { size: 8 }

    row_data.getCell(7).value = p_val_sumvpeinheit_netto
    row_data.getCell(7).alignment = { horizontal: 'right', vertical: 'middle'}
    row_data.getCell(7).font = { size: 10 }

    row_data.getCell(8).value = p_val_vpeinheit_brutto
    row_data.getCell(8).alignment = { horizontal: 'right', vertical: 'middle'}
    row_data.getCell(8).font = { size: 8 }

    row_data.getCell(9).value = p_val_sumvpeinheit_brutto
    row_data.getCell(9).alignment = { horizontal: 'right', vertical: 'middle'}
    row_data.getCell(9).font = { size: 10 }

    row_data.commit()
}

function addExcelrow_contact(p_workSheet, p_rowNumber, p_label, p_value)
{
    row = p_workSheet.getRow(p_rowNumber)
    row.getCell(1).value = p_label + ':'
    row.getCell(2).value = p_value
    row.commit()
}

function addExcelrow_zusammenstellung(p_workSheet, p_rowNumber, p_sum_arbstd, p_sum_arbeitsaufwand, p_sum_materialaufwand, p_sum_aufwand_netto, p_sum_ust, p_sum_aufwand_brutto)
{
    str_merge = 'B' + p_rowNumber + ':H' + p_rowNumber
    p_workSheet.mergeCells(str_merge)

    row = p_workSheet.getRow(p_rowNumber)
    row.getCell(2).value = 'Zusammenstellung'
    row.getCell(2).font = { size: 14, bold: true}
    row.getCell(2).alignment = { vertical: 'middle', horizontal: 'center'}
    row.commit()
    
    row_arbeitsaufwand = p_workSheet.getRow(p_rowNumber+1)
    row_materialaufwand = p_workSheet.getRow(p_rowNumber+2)
    row_gesamtNetto = p_workSheet.getRow(p_rowNumber+3)
    row_gesamtUST = p_workSheet.getRow(p_rowNumber+4)
    row_gesamtBrutto = p_workSheet.getRow(p_rowNumber+5)

    row_arbeitsaufwand.getCell(2).value = 'Arbeitsaufwand'
    row_arbeitsaufwand.getCell(4).value = parseFloat(p_sum_arbstd).toFixed(2).replace('.',',') + ' Std'
    row_arbeitsaufwand.getCell(4).alignment = { vertical: 'middle', horizontal: 'right'}

    str_merge_arbeitsaufwand = 'G' + parseInt(p_rowNumber+1) + ':H' + parseInt(p_rowNumber+1)
    p_workSheet.mergeCells(str_merge_arbeitsaufwand)
    row_arbeitsaufwand.getCell(7).value = '€ ' + parseFloat(p_sum_arbeitsaufwand).toFixed(2).replace('.',',')
    row_arbeitsaufwand.getCell(7).alignment = { vertical: 'middle', horizontal: 'right'}

    row_materialaufwand.getCell(2).value = 'Materialaufwand'
    str_merge_materialaufwand = 'G' + parseInt(p_rowNumber+2) + ':H' + parseInt(p_rowNumber+2)
    p_workSheet.mergeCells(str_merge_materialaufwand)
    row_materialaufwand.getCell(7).value = '€ ' + parseFloat(p_sum_materialaufwand).toFixed(2).replace('.',',')
    row_materialaufwand.getCell(7).alignment = { vertical: 'middle', horizontal: 'right'}
    row_materialaufwand.getCell(2).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
    row_materialaufwand.getCell(3).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
    row_materialaufwand.getCell(4).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
    row_materialaufwand.getCell(5).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
    row_materialaufwand.getCell(6).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
    row_materialaufwand.getCell(7).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
    row_materialaufwand.getCell(8).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }

    gesamtaufwandNetto = parseFloat(p_sum_arbeitsaufwand) + parseFloat(p_sum_materialaufwand)
    row_gesamtNetto.getCell(2).value = 'Gesamtaufwand netto'
    str_merge_gesamtNetto = 'G' + parseInt(p_rowNumber+3) + ':H' + parseInt(p_rowNumber+3)
    p_workSheet.mergeCells(str_merge_gesamtNetto)
    row_gesamtNetto.getCell(7).value = '€ ' + parseFloat(gesamtaufwandNetto).toFixed(2).replace('.',',')
    row_gesamtNetto.getCell(7).alignment = { vertical: 'middle', horizontal: 'right'}

    row_gesamtUST.getCell(2).value = 'Ust. 20%'
    row_gesamtUST.getCell(2).font = { size: 10 }
    str_merge_gesamtUST = 'G' + parseInt(p_rowNumber+4) + ':H' + parseInt(p_rowNumber+4)
    p_workSheet.mergeCells(str_merge_gesamtUST)
    row_gesamtUST.getCell(7).value = '€ ' + parseFloat(p_sum_ust).toFixed(2).replace('.',',')
    row_gesamtUST.getCell(7).alignment = { vertical: 'middle', horizontal: 'right'}

    row_gesamtBrutto.getCell(2).value = 'Gesamtaufwand brutto'
    row_gesamtBrutto.getCell(2).font = { size: 12, bold: true}
    row_gesamtBrutto.getCell(2).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }

    row_gesamtBrutto.getCell(7).value = '€ ' + parseFloat(p_sum_aufwand_brutto).toFixed(2).replace('.',',')
    row_gesamtBrutto.getCell(7).alignment = { vertical: 'middle', horizontal: 'right'}
    str_merge_gesamtBrutto = 'G' + parseInt(p_rowNumber+5) + ':H' + parseInt(p_rowNumber+5)
    p_workSheet.mergeCells(str_merge_gesamtBrutto)
    row_gesamtBrutto.getCell(7).font = { size: 12, bold: true}
    row_gesamtBrutto.getCell(7).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }

    row_arbeitsaufwand.commit()
    row_materialaufwand.commit()
    row_gesamtNetto.commit()
    row_gesamtUST.commit()
    row_gesamtBrutto.commit()
}

function addExcelrow_header(p_workSheet, p_rowNumber, p_value, p_datum, p_kvNummer)
{
  row = p_workSheet.getRow(p_rowNumber)
  row.getCell(2).value = parseInt(p_value)
  row.getCell(2).font = {
    name: 'Arial',
    color: { argb: 'FF000000' },
    family: 2,
    size: 18,
    bold: true
  };
  row.getCell(2).alignment = { vertical: 'middle', horizontal: 'center'}

  row.getCell(8).value = 'Datum'
  row.getCell(9).value = String(p_datum).slice(0,10)  
  row.getCell(9).alignment = { vertical: 'middle', horizontal: 'center'}
  row.getCell(9).font = { size: 8 }

  row2 = p_workSheet.getRow(p_rowNumber+1)
  row2.getCell(9).value = String(kvNummer).replace(/\s/g,'').replace('-','/')
  row2.getCell(9).alignment = { vertical: 'middle', horizontal: 'center'}
  row2.getCell(9).font = { bold: true, size: 8 }


  row2.getCell(1).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
  row2.getCell(2).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
  row2.getCell(3).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
  row2.getCell(4).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
  row2.getCell(5).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
  row2.getCell(6).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
  row2.getCell(7).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
  row2.getCell(8).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
  row2.getCell(9).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }


  row.commit()
  row2.commit()
}

function addExcelrow_offertData(p_workSheet, p_rowNumber, p_label, p_value)
{
  row = p_workSheet.getRow(p_rowNumber)

  row.getCell(2).value = p_label
  row.getCell(2).alignment = { vertical: 'middle', horizontal: 'right'}

  row.getCell(3).value = p_value
}

function addExcelrow_betreff(p_workSheet, p_rowNumber, p_value)
{
  row = p_workSheet.getRow(p_rowNumber)

  row.getCell(1).value = 'Betreff:'
  row.getCell(1).font = { bold: true }

  row.getCell(2).value = p_value
  row.getCell(2).font = { bold: true }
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
    folderName = "KV" + folderName

    main_dir = _filepath + "KVData\\"+folderName
    pdf_dir = _filepath + "KVData\\"+folderName+"\\PDF"
    images_dir = _filepath + "KVData\\"+folderName+"\\Bilder"
    images_pkbs_dir = _filepath + "KVData\\"+folderName+"\\Bilder\\PKBS"
    images_plik_dir = _filepath + "KVData\\"+folderName+"\\Bilder\\PLIK"
    images_pmea_dir = _filepath + "KVData\\"+folderName+"\\Bilder\\PMEA"
    images_puma_dir = _filepath + "KVData\\"+folderName+"\\Bilder\\PUMA"
    images_pvbn_dir = _filepath + "KVData\\"+folderName+"\\Bilder\\PVBN"
    images_pvbv_dir = _filepath + "KVData\\"+folderName+"\\Bilder\\PVBV"    

    rechnungen_dir = _filepath + "KVData\\"+folderName+"\\Rechnungen"
    sonstiges_dir = _filepath + "KVData\\"+folderName+"\\Sonstiges"
    mails_dir = _filepath + "KVData\\"+folderName+"\\Mails"
    verwaltungs_dir = _filepath + "KVData\\"+folderName+"\\Verwaltung"

    createDirectory(main_dir)
    createDirectory(pdf_dir)
    createDirectory(images_dir)
    createDirectory(rechnungen_dir)
    createDirectory(sonstiges_dir)
    createDirectory(mails_dir)
    createDirectory(verwaltungs_dir)

    createDirectory(images_pkbs_dir)
    createDirectory(images_plik_dir)
    createDirectory(images_pmea_dir)
    createDirectory(images_puma_dir)
    createDirectory(images_pvbn_dir)
    createDirectory(images_pvbv_dir)    
}

function createALLKVFileStructure()
{
    sql = 'SELECT KV_NUMMER FROM v_offerte ORDER BY UID ASC'

    db.all(sql, [], (err, rows) => 
    {
            if (err) 
            {
            console.log('createALLKVFileStructure db error: ' + err)
            }        


            rows.forEach((row) => 
            {
                str_kvNummer = String(row.KV_NUMMER).slice(0,6)

                console.log('create structure for: ' + str_kvNummer)
                createFileStructureKV(str_kvNummer)
            })

    })
}