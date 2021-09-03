window.$ = window.jQuery = require('../../js/jquery.min.js');

console.log('init offertWindow...');

const {ipcRenderer, ipcMain} = require('electron')

var app = require('electron').remote; 
var dialog = app.dialog;
var fs = require('fs');

const path = require('path');  
// Importing BrowserWindow from Main
const BrowserWindow = app.BrowserWindow;



var connectToDB = require('../../js/modules/db/db');
var db = connectToDB();


var pdf_filepath = path.join(__dirname, '../print2.pdf'); 
  
var pdf_options = {
    marginsType: 0,
    pageSize: 'A4',
    printBackground: true,
    printSelectionOnly: false,
    landscape: false
}


function fillOffertPreviewByUID(offert_uid)
{ 
    console.log('getOffertByUID: ' + offert_uid)

    var contact_text = ""

    let sql = 'SELECT * FROM v_offerte WHERE UID = ?'
    
    db.all(sql, [offert_uid], (err, rows) => 
    {
        if (err) 
        {
          console.log('DB Fehler: ' + err);
          throw err;
        }

        rows.forEach((row) => 
        {              
            $('.contact_details_row').each(function(idx)
            {
                switch (idx)
                {
                    case 0: contact_text = row.KONTAKT_FIRMA; break;
                    case 1: contact_text = row.KONTAKT_NAME; break;                             
                    case 2: contact_text = row.KONTAKT_STRASSE; break;                          
                    case 3: contact_text = row.KONTAKT_ORT; break;                          
                    case 4: contact_text = row.KONTAKT_TEL; break;                          
                    case 5: contact_text = row.KONTAKT_EMAIL; break;                             
                    case 6: contact_text = row.KONTAKT_KUNDENNUMMER; break;                                                
                }

                $(this).find('.contact_details_value')[0].innerHTML = contact_text                
            })

            $('.print_offert_details_header_title')[0].innerHTML = 'Unverbindliches Richtoffert ' + row.KV_NUMMER
            $('.print_offert_details_header_kv')[0].innerHTML = 'KV ' + row.KV_NUMMER
            
            $('.offert_details_row').each(function(idx)
            {
                switch (idx)
                {
                    case 0: contact_text = row.REFERENZ; break;
                    case 1: contact_text = row.ANFRAGE_DATUM; break;                             
                    case 2: contact_text = row.ANFRAGE_ART; break;                          
                    case 3: contact_text = row.FRUEHEST_MOEGLICHE_UMSETZUNG; break;                             
                    case 4: contact_text = row.GEPLANTE_UMSETZUNG; break;                                                
                    case 5: contact_text = row.GEPLANTE_FERTIGSTELLUNG; break;                                                
                }

                $(this).find('.offert_details_value')[0].innerHTML = contact_text                    
            })

            $('.print_offert_betreff_value')[0].innerHTML = row.BETREFF

            $('.print_offert_arbeitsaufwand_footer_sumAufwand')[0].innerHTML = parseFloat(row.SUMME_ARBEITSAUFWAND).toFixed(2) + ' Std'
            $('.print_offert_arbeitsaufwand_footer_sumPreis')[0].innerHTML = '€ ' + parseFloat(row.SUMME_ARBEIT_BETRAG).toFixed(2)
            $('.print_offert_materialaufwand_footer_sumPreis')[0].innerHTML = '€ ' + parseFloat(row.SUMME_GESAMT_BETRAG).toFixed(2)
            
            

        });        

    });    


    $('.print_offert_arbeitsaufwand_positionen').empty()

    let sql_pos_aufwand = "SELECT * FROM offert_arbeit WHERE FK_OFFERT_UID = ? ORDER BY OFFERT_POS"
    let html = ""

    db.all(sql_pos_aufwand, [offert_uid], (err, rows) => 
    {
        if (err) 
        {
          console.log('DB Fehler: ' + err);
          throw err;
        }

        rows.forEach((row) => 
        {                          
            html = '<div class="offert_arbeitsaufwand_pos_row">' +
                        '<div class="offert_arbeitsaufwand_pos_row_counter">'+row.OFFERT_POS+'. Pos.</div>' +
                        '<div class="offert_arbeitsaufwand_pos_row_kz_pauschale"></div>' +
                        '<div class="offert_arbeitsaufwand_pos_row_beschreibung">'+row.BESCHREIBUNG+'</div>' +
                        '<div class="offert_arbeitsaufwand_pos_row_aufwand">'+parseFloat(row.AUFWAND).toFixed(2)+' Std a</div>' +
                        '<div class="offert_arbeitsaufwand_pos_row_preis">€ '+parseFloat(row.STUNDENSATZ).toFixed(2)+'</div>' +
                        '<div class="offert_arbeitsaufwand_pos_row_gespreis">€ '+parseFloat(row.GESAMTBETRAG).toFixed(2)+'</div>' +
                    '</div>'	
              
            $('.print_offert_arbeitsaufwand_positionen').append(html)
        });        

    });    



    $('.print_offert_materialaufwand_positionen').empty()

    let sql_pos_material = "SELECT * FROM offert_material WHERE FK_OFFERT_UID = ? ORDER BY OFFERT_POS"    

    db.all(sql_pos_material, [offert_uid], (err, rows) => 
    {
        if (err) 
        {
          console.log('DB Fehler: ' + err);
          throw err;
        }

        rows.forEach((row) => 
        {                          
            html = '<div class="offert_materialaufwand_pos_row">' +
                        '<div class="offert_materialaufwand_pos_row_counter">'+row.OFFERT_POS+'. Pos.</div>' +
                        '<div class="offert_materialaufwand_pos_row_artikelname">'+row.ARTIKELNAME+'</div>' +
                        '<div class="offert_materialaufwand_pos_row_anzahl_verkaufseinheiten">'+row.ANZAHL_VERKAUFSEINHEITEN+' '+row.VERKAUFSEINHEIT+'     a</div>' +
                        '<div class="offert_materialaufwand_pos_row_verkaufspreis">€ '+parseFloat(row.VERKAUFSPREIS).toFixed(2)+'</div>' +                      
                        '<div class="offert_materialaufwand_pos_row_gespreis">€ '+parseFloat(row.GESAMTBETRAG).toFixed(2)+'</div>' +
                    '</div>'	

            //console.log(html)                    

            $('.print_offert_materialaufwand_positionen').append(html)
        });        

    });        



}



jQuery(document).ready(function($)
{
    fillOffertPreviewByUID(1)

    //alert('ready')

        // let win = BrowserWindow.getFocusedWindow();
        
        // win.webContents.printToPDF(pdf_options).then(data => {
        //     fs.writeFile(pdf_filepath, data, function (err) {
        //         if (err) {
        //             console.log(err);
        //         } else {
        //             console.log('PDF Generated Successfully');
        //            // alert('pdf')
        //         }
        //     });
        // }).catch(error => {
        //     console.log(error)
        // });
})