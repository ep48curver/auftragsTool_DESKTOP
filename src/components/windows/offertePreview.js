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

ipcRenderer.on('fill-preview-offert-window', (event, arg) => 
{        
    fillOffertPreviewByUID(arg)
})




function fillOffertPreviewByUID(offert_uid)
{ 
    console.log('getOffertByUID: ' + offert_uid)

    var contact_text = ""

    let sql = 'SELECT * FROM v_offerte WHERE UID = ' + offert_uid
    
    db.all(sql, [], (err, rows) => 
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
                    // Kontakt Firma
                    case 0:
                        if (row.KONTAKT_FIRMA != "")                       
                            contact_text = row.KONTAKT_FIRMA; 
                        else
                            $(this).hide()
                    break;

                    // Kontakt Name
                    case 1: 
                        if (row.KONTAKT_NAME != "")                        
                            contact_text = row.KONTAKT_NAME;
                        else
                            $(this).hide()
                    break;

                    // Kontakt Strasse
                    case 2: 
                        if (row.KONTAKT_STRASSE != "")                        
                            contact_text = row.KONTAKT_STRASSE;
                        else
                            $(this).hide()
                    break;            
                    
                    // Kontakt Ort
                    case 3: 
                        if (row.KONTAKT_ORT != "")              
                        {
                            $(this).show()
                            contact_text = row.KONTAKT_ORT;
                        }          
                        else
                            $(this).hide()
                    break;     
                    
                    // Kontakt Tel
                    case 4: 
                        if (row.KONTAKT_TEL != "")                        
                            contact_text = row.KONTAKT_TEL;
                        else
                            $(this).hide()
                    break;                          

                    // Kontakt Email
                    case 5: 
                        if (row.KONTAKT_EMAIL != "")                        
                            contact_text = row.KONTAKT_EMAIL;
                        else
                            $(this).hide()                    
                    break;                 

                    // Kontakt Kundennummer
                    case 6: 
                        if (row.KONTAKT_KUNDENNUMMER != "")                        
                            contact_text = row.KONTAKT_KUNDENNUMMER;
                        else
                            $(this).hide()                                           
                    break;                                                
                }

                $(this).find('.contact_details_value')[0].innerHTML = contact_text                
            })
                        
            try
            {
                $('.pageContainer').find('.print_offert_details_header_title')[0].innerText = 'Unverbindliches Richtoffert ' + row.KV_NUMMER        
            }
            catch (err) { console.log('Abgefanen undefined') }

            try
            {
                $('.pageContainer').find('.print_offert_details_header_kv')[0].innerText = 'KV ' + row.KV_NUMMER
            }
            catch (err) { console.log('Abgefanen undefined') }
            
            
            $('.offert_details_row').each(function(idx)
            {
                switch (idx)
                {
                    case 0:
                        if (row.REFERENZ != "")                       
                            contact_text = row.REFERENZ; 
                        else
                            $(this).hide()                        
                    break;
                    
                    case 1: 
                        if (row.ANFRAGE_DATUM != "")                       
                            contact_text = row.ANFRAGE_DATUM; 
                        else
                            $(this).hide()                                            
                    break;                             

                    case 2: 
                        if (row.ANFRAGE_ART != "")                       
                            contact_text = row.ANFRAGE_ART; 
                        else
                            $(this).hide()                            
                    break;                          
                    
                    case 3: 
                        if (row.FRUEHEST_MOEGLICHE_UMSETZUNG != "")                       
                            contact_text = row.FRUEHEST_MOEGLICHE_UMSETZUNG; 
                        else
                            $(this).hide()                    
                    break;                             

                    case 4: 
                        if (row.GEPLANTE_UMSETZUNG != "")                       
                            contact_text = row.GEPLANTE_UMSETZUNG; 
                        else
                            $(this).hide()                                                 
                    break;                                                

                    case 5: 
                        if (row.GEPLANTE_FERTIGSTELLUNG != "")                       
                            contact_text = row.GEPLANTE_FERTIGSTELLUNG; 
                        else
                            $(this).hide()                                               
                    break;                                                
                }

                $(this).find('.offert_details_value')[0].innerHTML = contact_text                    
            })

            try
            {
                $('.pageContainer').find('.print_offert_betreff_value')[0].innerText = row.BETREFF
            }
            catch (err) { console.log('Abgefanen undefined') }
            
            try
            {
                $('.pageContainer').find('.print_offert_arbeitsaufwand_footer_sumAufwand')[0].innerText = parseFloat(row.SUMME_ARBEIT_STUNDEN).toFixed(2) + ' Std'
            }  
            catch (err) { console.log('Abgefanen undefined') }

            try
            {
                $('.pageContainer').find('.print_offert_arbeitsaufwand_footer_sumPreis')[0].innerText = '€ ' + parseFloat(row.SUMME_ARBEIT_BETRAG).toFixed(2)            
            }
            catch (err) { console.log('Abgefanen undefined') }

            try
            {
                $('.pageContainer').find('.print_offert_materialaufwand_footer_sumPreis')[0].innerText = '€ ' + parseFloat(row.SUMME_GESAMT_BETRAG).toFixed(2)
            }
            catch (err) { console.log('Abgefanen undefined') }
            

        });        

    });    


    $('.print_offert_arbeitsaufwand_positionen').empty()

    let sql_pos_aufwand = 'SELECT * FROM offert_arbeit WHERE FK_OFFERT_UID = '+offert_uid+' ORDER BY OFFERT_POS'
    let html = ""

    db.all(sql_pos_aufwand, [], (err, rows) => 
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

    let sql_pos_material = 'SELECT * FROM offert_material WHERE FK_OFFERT_UID = '+offert_uid+' ORDER BY OFFERT_POS'

    db.all(sql_pos_material, [], (err, rows) => 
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
                        '<div class="offert_materialaufwand_pos_row_anzahl_verkaufseinheiten">'+parseFloat(row.ANZAHL_VERKAUFSEINHEITEN).toFixed(2)+' '+row.VERKAUFSEINHEIT+'     a</div>' +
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
    console.log('-- offertePreview ready')
    //fillOffertPreviewByUID(24)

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