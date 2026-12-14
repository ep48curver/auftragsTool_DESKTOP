window.$ = window.jQuery = require('../../js/jquery.min.js');

console.log('init materialWindows...');

const {ipcRenderer, ipcMain} = require('electron')

// var Globalize = require ( "globalize" )
// Globalize.load( require("cldr-data").entireMainFor("de"))

require('../../js/menu')
require('../../js/ipc')
require('../../js/modules/dateFunctions')

//var DateTimePicker = require('../../js/date-time-picker.min.js')

var connectToDB = require('../../js/modules/db/db');
var db = connectToDB();
console.log('1 connectToDB 8')

var v_UID;
var v_kz_aktuell;
var v_letzter_einkauf;
var v_artikelnummer;
var v_artikelname;
var v_fk_einheit_uid;
var v_fk_kontakt_uid;
var v_material_einheit;
var v_verkaufspreis;
var v_freundschaftspreis;
var v_einstandspreis;
var v_einkaufspreis;


var windowTitle = $('#edit_sidebar .inner h2');
var iF_kz_aktuell = $('#edit_material #aktuell');
var iF_kz_moebelstoff = $('#edit_material #kz_moebelstoff');
var iF_letzter_einkauf = $('#edit_material .letzterEinkaufText');
var iF_fortl_nummer = $('#edit_material #fortlNummer');
var iF_artikelnummer = $('#edit_material #artikelnummer');
var iF_artikelname = $('#edit_material #artikelname');
//var iF_einheit = $('#edit_material #einheit');
var sel_einheit = $('#edit_material #einheit');
var iF_material_einheit = $('#edit_material #material_einheit');
var sel_lieferant = $('#edit_material #lieferant');
var iF_verkaufspreis = $('#edit_material #verkaufspreis');
var iF_verkaufspreis_freund = $('#edit_material #verkaufspreis_freund');
var iF_einstandspreis = $('#edit_material #einstandspreis');
var iF_einkaufspreis = $('#edit_material #einkaufspreis');


var div_preisverlauf = $('#inner_mat_right');

ipcRenderer.on('empty-input-fields', (event, arg) => 
{
    windowTitle.html('Material hinzufügen');
    
    iF_kz_aktuell.val("");
    iF_kz_moebelstoff.val("");
    iF_letzter_einkauf.val("");
    iF_fortl_nummer.val("");
    iF_artikelnummer.val("");            
    iF_artikelname.val("");          
    sel_einheit.val("");
    iF_material_einheit.val("");
    sel_lieferant.val("");          
    iF_verkaufspreis.val("");                        
    iF_verkaufspreis_freund.val("");                        
    iF_einstandspreis.val("");                           
    iF_einkaufspreis.val("");   
    
    $(".edit_material_select").select2()
    $(".edit_lieferant_select").select2()

    $(".edit_material_select").val(-1).trigger('change')
    $(".edit_lieferant_select").val(-1).trigger('change')

    $('#addMaterial').show();
    $('#saveMaterial').hide();

}); // empty-input-fields

ipcRenderer.on('fill-input-fields', (event, arg) => 
{
    $('#addMaterial').hide();
    $('#saveMaterial').show();

    var string_arg = arg + ''; // for string casting to use split
    var arg_values = string_arg.split(",");

    materialUID = arg_values[0];    

    let sql = 'SELECT UID, '+
                     'KZ_AKTUELL, '+
                        'KZ_MOEBELSTOFF,'+
                        'LETZTER_EINKAUF,'+
                        'FORTLAUFENDE_NUMMER,'+
                        'ARTIKELNUMMER,'+
                        'ARTIKELNAME,'+
                        'FK_EINHEIT_UID,'+
                        'FK_KONTAKT_UID,'+
                        'MATERIAL_EINHEIT,'+
                        'VERKAUFSPREIS_OFFIZIEL,'+
                        'VERKAUFSPREIS_FREUND,'+
                        'EINSTANDSPREIS,'+
                        'EINKAUFSPREIS'+
                ' FROM MATERIAL WHERE UID=' + materialUID;

    let sql_verlauf = 'SELECT * FROM v_material_preisverlauf WHERE FK_MATERIAL_UID = ' + materialUID + ' ORDER BY VON DESC'                
    
    db.all(sql, [], (err, rows) => 
    {

        if (err) 
        {
          console.log('DB Fehler: ' + err);
          throw err;
        }

        rows.forEach((row) => 
        {  
            v_kz_aktuell = row.KZ_AKTUELL;
            v_kz_moebelstoff = row.KZ_MOEBELSTOFF;            
            v_letzter_einkauf = row.LETZER_EINKAUF;
            v_artikelnummer = row.ARTIKELNUMMER;
            v_artikelname = row.ARTIKELNAME;
            v_fortlnummer = row.FORTLAUFENDE_NUMMER;
            v_lieferant = row.LIEFERANT;
            v_einheit = row.EINHEIT;
            v_material_einheit = row.MATERIAL_EINHEIT;
            v_verkaufspreis = row.VERKAUFSPREIS_OFFIZIEL;
            v_freundschaftspreis = row.VERKAUFSPREIS_FREUND
            v_einstandspreis = row.EINSTANDSPREIS;
            v_einkaufspreis = row.EINKAUFSPREIS;

            console.log('ARTIKELNUMMER: ' + v_artikelnummer);

            // setting title of edit_window            
            windowTitle.html(v_artikelname + ' bearbeiten');
                    

            // fill input fields with data

            if (row.KZ_AKTUELL == 1)
            {
                iF_kz_aktuell.prop('checked',true)
            }
            else
            {
                iF_kz_aktuell.prop('checked',false)
            }
            iF_kz_aktuell.val(row.KZ_AKTUELL);

            if (row.KZ_MOEBELSTOFF == 1)
            {
                iF_kz_moebelstoff.prop('checked',true)
            }
            else
            {
                iF_kz_moebelstoff.prop('checked',false)
            }
            iF_kz_moebelstoff.val(row.KZ_AKTUELL);

            iF_letzter_einkauf.val(row.LETZTER_EINKAUF);

            if (row.LETZTER_EINKAUF != "")
            {
                $(".letzterEinkauf").val(formatDateForDateField(String(row.LETZTER_EINKAUF)))
                $(".letzterEinkaufText").val(row.LETZTER_EINKAUF)
            }

            iF_artikelnummer.val(row.ARTIKELNUMMER);            
            console.log('AN: ' + row.ARTIKELNUMMER);
            iF_artikelname.val(row.ARTIKELNAME);                    
            iF_fortl_nummer.val(row.FORTLAUFENDE_NUMMER);

            sel_einheit.val(row.FK_EINHEIT_UID);
            iF_material_einheit.val(row.MATERIAL_EINHEIT);
            sel_lieferant.val(row.FK_KONTAKT_UID);            
            iF_einkaufspreis.val(row.EINKAUFSPREIS);     
            formatCurrency($('#einkaufspreis'),true,"blur")
            iF_einstandspreis.val(row.EINSTANDSPREIS);                            
            formatCurrency($('#einstandspreis'),true,"blur")
            iF_verkaufspreis.val(row.VERKAUFSPREIS_OFFIZIEL);                        
            formatCurrency($('#verkaufspreis'),true,"blur")
            iF_verkaufspreis_freund.val(row.VERKAUFSPREIS_FREUND);                                  
            formatCurrency($('#verkaufspreis_freund'),true,"blur")

            $(".edit_material_select").select2()
            $(".edit_lieferant_select").select2()

        });

        
    }); // db.all
    
    let rightContainer = $('#inner_mat_right')

    rightContainer.empty();    

    db.all(sql_verlauf, [], (err, rows) => 
    {

        if (err) 
        {
          console.log('DB Fehler: ' + err);
          throw err;
        }

        var htmlBlock
        var vp_o_icon
        var vp_f_icon
        var ek_icon
        var ei_icon


        rows.forEach((row) => 
        {  
            vp_o_icon = ''
            vp_f_icon = ''
            ek_icon = ''
            ei_icon = ''

            if (row.VERKAUFSPREIS_OFFIZIEL != row.VERKAUFSPREIS_OFFIZIEL_AKT)
            {
                vp_o_icon = '<div class="p_icon">' +
                                '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-arrow-up-circle-fill" viewBox="0 0 16 16">' +
                                    '<path d="M16 8A8 8 0 1 0 0 8a8 8 0 0 0 16 0zm-7.5 3.5a.5.5 0 0 1-1 0V5.707L5.354 7.854a.5.5 0 1 1-.708-.708l3-3a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 5.707V11.5z"/>' +
                                '</svg>' +
                            '</div>'
            }

            if (row.VERKAUFSPREIS_FREUND != row.VERKAUFSPREIS_FREUND_AKT)
            {
                vp_f_icon = '<div class="p_icon">' +
                                '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-arrow-up-circle-fill" viewBox="0 0 16 16">' +
                                    '<path d="M16 8A8 8 0 1 0 0 8a8 8 0 0 0 16 0zm-7.5 3.5a.5.5 0 0 1-1 0V5.707L5.354 7.854a.5.5 0 1 1-.708-.708l3-3a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 5.707V11.5z"/>' +
                                '</svg>' +
                            '</div>'                
            }

            if (row.EINKAUFSPREIS != row.EINKAUFSPREIS_AKT)
            {
                ek_icon = '<div class="p_icon">' +
                                '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-arrow-up-circle-fill" viewBox="0 0 16 16">' +
                                    '<path d="M16 8A8 8 0 1 0 0 8a8 8 0 0 0 16 0zm-7.5 3.5a.5.5 0 0 1-1 0V5.707L5.354 7.854a.5.5 0 1 1-.708-.708l3-3a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 5.707V11.5z"/>' +
                                '</svg>' +
                            '</div>'                
            }

            if (row.EINSTANDSPREIS != row.EINSTANDSPREIS_AKT)
            {
                ei_icon = '<div class="p_icon">' +
                                '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-arrow-up-circle-fill" viewBox="0 0 16 16">' +
                                    '<path d="M16 8A8 8 0 1 0 0 8a8 8 0 0 0 16 0zm-7.5 3.5a.5.5 0 0 1-1 0V5.707L5.354 7.854a.5.5 0 1 1-.708-.708l3-3a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 5.707V11.5z"/>' +
                                '</svg>' +
                            '</div>'                
            }            


            htmlBlock = '<div class="preisverlauf_row">' +
                            '<div class="preisverlauf_column">' +
                                '<p class="preisverlauf_von">Von: ' + row.VON + '</p>' +
                            '</div>' +
                            '<div class="preisverlauf_column">' +
                                '<p class="preisverlauf_bis">Bis: ' + row.BIS + '</p>' +
                            '</div>' +              
                            '<div class="preisverlauf_column">' +
                                '<p class="preisverlauf_p">' + 
                                    'VP Offiziel: ' + row.VERKAUFSPREIS_OFFIZIEL +                  
                                '</p>' +
                            '</div>' +                                
                            '<div class="preisverlauf_column">' +
                                '<p class="preisverlauf_p">' +
                                    'VP Freund: ' + row.VERKAUFSPREIS_FREUND +
                                '</p>' +
                            '</div>' +          
                            '<div class="preisverlauf_column">' +
                                '<p class="preisverlauf_p">' + 
                                    'Einstandspreis: ' + row.EINSTANDSPREIS +
                                '</p>' +
                            '</div>' +                                  
                            '<div class="preisverlauf_column">' +
                                '<p class="preisverlauf_p">' + 
                                    'Einkaufspreis: ' + row.EINKAUFSPREIS +
                                '</p>' +
                            '</div>' +                                                                                                                                                                                     
                        '</div>' 
                
            rightContainer.append(htmlBlock)

        })
        
    })


});

function fillSelect(targetSelect, targetTable)
{
    //target_select = '#select_einheit';
    //target_table = '_stamm_einheit';

    var t_sel = $(targetSelect);

    let sql = 'SELECT * FROM ' + targetTable;
    
    db.all(sql, [], (err, rows) => 
    {
        if (err) 
        {
          console.log('DB Fehler: ' + err);
          throw err;
        }

        rows.forEach((row) => 
        {  
            // console.log('inner row: ' + row.uid)
            t_sel.append($('<option value='+ row.uid +'/>').text(row.bezeichnung));
        });        

    });    

}

function validateInputArtikel()
{
    var valid = true;

    if (iF_artikelname.val() == null || iF_artikelname.val() == "")
    {
        showErrorMessage('artikelname','Der Artikelnahme fehlt!');
        valid = false;
    }
    else
    {
        $("#fehler_artikelname").css("display","none");
    }

    // if (iF_fortl_nummer.val() == null || iF_fortl_nummer.val() == "")
    // {
    //     showErrorMessage('fortlNummer','Der fortlaufende Nummer fehlt!');
    //     valid = false;
    // }
    // else
    // {
    //     $("#fehler_fortlNummer").css("display","none");
    // }    


    if (valid)
    {
        hideAllErrorMessages();
        return true;
    }        
    else
    {
        return false;
    }   
    
}

function hideAllErrorMessages()
{
    $("div .alert-danger").each(function(){
        $(this).hide();
    })
}

function showErrorMessage(fieldID, msg)
{
    var field = $('#'+fieldID);
    var fieldContainer = field.parent();

    // already shown
    if (fieldContainer.find('#fehler_'+fieldID).length) {
        field.focus();
        return;
    }

    var div = '<div id="fehler_'+fieldID+'" class="alert alert-danger" role="alert">'+msg+'</div>';

    fieldContainer.prepend(div);
    field.focus();

}

function formatNumber(n) {
    // format number 1000000 to 1,234,567
    return n.replace(/\D/g, "").replace(/\B(?=(\d{3})+(?!\d))/g, ",")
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


/*
******************

    DOCUMENT READY

***************
********************

*/





jQuery(document).ready(function($)
{
    $("#fehler_ArtikelName").css("display","none");

    $('#kz_moebelstoff').on('change','', function (event)     
    {            
        var t_ep = $('#einkaufspreis').val()
        t_ep = t_ep.substr(2,t_ep.length)       
        n_ep = parseFloat(t_ep.replace(',','.') * 1.05).toFixed(2) 
        n_ept = parseFloat(t_ep.replace(',','.') * 1.00).toFixed(2) 
        n_eip = parseFloat(t_ep.replace(',','.') * 1.15).toFixed(2) 

        if ($(this).prop('checked') == true)
        {
            if ((parseFloat(t_ep.replace(',','.'))+50).toFixed(2) < 80)
            {
                n_vp = parseFloat(80).toFixed(2)
            }
            else
            {
                n_vp = parseFloat(n_ept) + 50
                n_vp = parseFloat(n_vp).toFixed(2)
            }
        }
        else
        {
            n_vp = parseFloat(n_ept.replace(',','.') * 1.5).toFixed(2)
        }

        $('#verkaufspreis').val(n_vp.replace('.',','))
        formatCurrency($('#verkaufspreis'), true, "blur"); 

    })

    $(document).on('click','#addMaterial', function (event)     
    {                     
        if (!validateInputArtikel())
          return;        
        
        var val_kz_aktuell
        var val_kz_moebelstoff

        if (iF_kz_aktuell.prop('checked') == true)
        {
            val_kz_aktuell = 1
        }
        else
        {
            val_kz_aktuell = 0
        }

        if (iF_kz_moebelstoff.prop('checked') == true)
        {
            val_kz_moebelstoff = 1
        }
        else
        {
            val_kz_moebelstoff = 0
        }        

        let data = [ 
            val_kz_aktuell,
            val_kz_moebelstoff,
            iF_letzter_einkauf.val(),
            iF_artikelnummer.val(),
            iF_artikelname.val(),
            iF_fortl_nummer.val(),
            sel_einheit.val(),
            iF_material_einheit.val(),
            sel_lieferant.val(),
            iF_verkaufspreis.val(),
            iF_verkaufspreis_freund.val(),                        
            iF_einstandspreis.val(),
            iF_einkaufspreis.val()];        
        

        let data_sql = 'INSERT INTO MATERIAL (KZ_AKTUELL, '+
                                             'KZ_MOEBELSTOFF, '+ 
                                             'LETZTER_EINKAUF, '+ 
                                             'ARTIKELNUMMER, '+ 
                                             'ARTIKELNAME, '+ 
                                             'FORTLAUFENDE_NUMMER, '+
                                             'FK_EINHEIT_UID, '+ 
                                             'MATERIAL_EINHEIT, '+ 
                                             'FK_KONTAKT_UID, '+ 
                                             'VERKAUFSPREIS_OFFIZIEL, '+ 
                                             'VERKAUFSPREIS_FREUND, '+ 
                                             'EINSTANDSPREIS, '+ 
                                             'EINKAUFSPREIS) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)';

        db.run(data_sql, data, function(err) {

            if (err)
            {
                console.log('Fehler beim Hinzufügen: ' + err.message);
                return;
            }

            console.log('--materiajwindows INSERT ipcMain.send draw')
            ipcRenderer.send('materielWindow-drawTable','');
            //alert('Material erfolgreich hinzugefügt!');

        });

        event.stopPropagation();
        event.preventDefault();             

    });

    $(document).on('click','#saveMaterial', function (event) 
    {        
        if (!validateInputArtikel())
          return;        

          var val_kz_aktuell
          var val_kz_moebelstoff

          if (iF_kz_aktuell.prop('checked') == true)
          {
              val_kz_aktuell = 1
          }
          else
          {
              val_kz_aktuell = 0
          }

          if (iF_kz_moebelstoff.prop('checked') == true)
          {
            val_kz_moebelstoff = 1
          }
          else
          {
            val_kz_moebelstoff = 0
          }          

        let data = [ 
                     val_kz_aktuell,
                     val_kz_moebelstoff,
                     iF_letzter_einkauf.val(),
                     iF_artikelnummer.val(),
                     iF_artikelname.val(),
                     iF_fortl_nummer.val(),
                     sel_einheit.val(),
                     iF_material_einheit.val(),
                     sel_lieferant.val(),
                     iF_verkaufspreis.val(),
                     iF_verkaufspreis_freund.val(),                        
                     iF_einstandspreis.val(),
                     iF_einkaufspreis.val(),
                     materialUID ];

        let data_sql = 'UPDATE MATERIAL SET KZ_AKTUELL = ?, '+ 
                                           'KZ_MOEBELSTOFF = ?, '+ 
                                           'LETZTER_EINKAUF = ?, '+ 
                                           'ARTIKELNUMMER = ?, '+ 
                                           'ARTIKELNAME = ?, '+ 
                                           'FORTLAUFENDE_NUMMER = ?, '+ 
                                           'FK_EINHEIT_UID = ?, '+ 
                                           'MATERIAL_EINHEIT = ?, '+ 
                                           'FK_KONTAKT_UID = ?, '+ 
                                           'VERKAUFSPREIS_OFFIZIEL = ?, '+ 
                                           'VERKAUFSPREIS_FREUND = ?, '+ 
                                           'EINSTANDSPREIS = ?, '+
                                           'EINKAUFSPREIS = ? '+ 
                                           'WHERE UID = ?';


        db.run(data_sql, data, function(err) {

            if (err)
            {
                alert('Fehler beim Update: ' + err.Message)
                console.log('Fehler beim Update: ' + err.message);
                return;
            }

            console.log('--materiajwindows ipcMain.send draw')
            ipcRenderer.send('materielWindow-drawTable','');

            //alert('Material erfolgreich gespeichert!');

        });

        event.stopPropagation();
        event.preventDefault();

    });    

    fillSelect('.edit_material_select','_stamm_einheit');
    fillSelect('.edit_lieferant_select','v_ddl_kontakte_lieferant');

    $("input[data-type='currency']").on("click", function() {
        $(this).select();
    });
    $("input").focus(function() {
        $(this).select();
    });
    $("input").focusin(function() {
        $(this).select();
    })

    // $(document).on("keyup",'#einkaufspreis:input[data-type="currency"]', function(e)   
    // {        
    //     formatCurrency($(this), true);        
    // })

    $(document).on("blur",".letzterEinkaufText:input", function(e)    
    {
        console.log('CheckFor2Dots: ' +  $(this).val())
        var c = CheckFor2Dots($(this).val(), "letzterEinkaufText")
    
        if (c == 0)
        {
            console.log('CheckForOneDot: ' +  $(this).val())
            CheckForOneDot($(this).val(), "letzterEinkaufText")
        }
    })

    $(document).on("blur",'#einkaufspreis:input[data-type="currency"]', function(e)   
    {  
        var t_ep = ""
        var n_ep = 0    // Einkaufspreis        
        var n_ept = 0
        var n_vp = 0    // Verkaufspreis
        var n_eip = 0   // Einstandspreis

        formatCurrency($(this), true, "blur");     
        
        t_ep = $('#einkaufspreis').val()
        t_ep = t_ep.substr(2,t_ep.length)       

        // t_ep = Globalize.numberParser(t_ep)

        n_ep = parseFloat(t_ep.replace(',','.') * 1.05).toFixed(2) 
        n_ept = parseFloat(t_ep.replace(',','.') * 1.00).toFixed(2) 
        n_eip = parseFloat(t_ep.replace(',','.') * 1.15).toFixed(2) 

        $('#einstandspreis').val(n_ep.replace('.',','))
        formatCurrency($('#einstandspreis'), true, "blur");         

        if ($('#kz_moebelsteoff').prop('checked') == true)
        {
            if ((parseFloat(t_ep.replace(',','.'))+50).toFixed(2) < 80)
            {
                n_vp = parseFloat(80).toFixed(2)
            }
            else
            {
                n_vp = parseFloat(n_ept) + 50
                n_vp = parseFloat(n_vp).toFixed(2)
            }
        }
        else
        {
            n_vp = parseFloat(n_ept.replace(',','.') * 1.5).toFixed(2)
        }

        $('#verkaufspreis').val(n_vp.replace('.',','))
        formatCurrency($('#verkaufspreis'), true, "blur");         

        $('#verkaufspreis_freund').val(n_eip.replace('.',','))
        formatCurrency($('#verkaufspreis_freund'), true, "blur");         
    })      


    $(document).on("blur",'#einstandspreis:input[data-type="currency"]', function(e)   
    {       
        formatCurrency($(this), true, "blur");        
    })       


    $(document).on("blur",'#verkaufspreis:input[data-type="currency"]', function(e)   
    {           
        formatCurrency($(this), true, "blur");    
    })       

    $(document).on("blur",'#verkaufspreis_freund:input[data-type="currency"]', function(e)   
    {       
        formatCurrency($(this), true, "blur");
    })   
 

})
















    // var options = {
    //     lang: 'DE', // default 'EN'. One of 'EN', 'zh-CN'
    //     format: 'dd.MM.yyyy', // default 'yyyy-MM-dd'
    //     default: new Date(), // default `new Date()`. If `default` type is string, then it will be parsed to `Date` instance by `format` . Or it can be a `Date` instance
    //     min: '01.01.1980', // min date value, `{String | Date}`, default `new Date(1900, 0, 1, 0, 0, 0, 0)`
    //     max: '31.12.2080' // max date value, `{String | Date}`, default `new Date(2100, 11, 31, 23, 59, 59, 999)`
    //   }

    // var config = {        
    //         day: ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'],
    //         shortDay: ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'],
    //         MDW: 'D, dd.MM',
    //         YM: 'yyyy.MM',
    //         OK: 'OK',
    //         CANCEL: 'Abbrechen',
    //         CLEAR: 'Leeren'          
    // }
    // // var datePicker = new DateTimePicker.Date(options,config)
    // // datePicker.hide();

    // $(document).on('click','#letzterEinkauf', function (event)     
    // {     
    //     datePicker.show();
    //     datePicker.on('selected', function (formatDate, now) 
    //     {
    //         // formatData = 2016-10-19
    //         // now = Date instance -> Wed Oct 19 2016 20:28:12 GMT+0800 (CST)
    //         dateFormat: 'dd:mm:yyyy',
    //         console.log('Datum: ' + formatDate);
    //         iF_letzter_einkauf.val(formatDate)


    //         datePicker.hide();
    //       })
    //       datePicker.on('cleared', function () {
    //         // clicked clear btn
    //       })        
    // });

