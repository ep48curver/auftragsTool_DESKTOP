window.$ = window.jQuery = require('../../js/jquery.min.js');

const { SSL_OP_NO_SESSION_RESUMPTION_ON_RENEGOTIATION } = require('constants');
const {ipcRenderer, ipcMain} = require('electron')

var app = require('@electron/remote'); 
var dialog = app.dialog;
var fs = require('fs');

const path = require('path');  
// Importing BrowserWindow from Main
const BrowserWindow = app.BrowserWindow;

//const _filepath = "C:\\temp\\"
var _filepath = "C:\\Software\\"
//const _filepath = "F:\\Privat Polsterer ORIGINAL 211105\\Software\\"

console.log('__dirname: ' + __dirname)
laufwerksBuchstabe = __dirname.substring(0,1)
console.log('laufwerksBuchstabe: ' + laufwerksBuchstabe)

_filepath = laufwerksBuchstabe + ":\\Software\\"
console.log('_filepath: ' + _filepath)

var connectToDB = require('../../js/modules/db/db');
var db = connectToDB();
console.log('1 connectToDB 9')


var pdf_filepath = path.join(__dirname, '../print2.pdf'); 
  
var pdf_options = {
    marginsType: 0,
    pageSize: 'A4',
    printBackground: true,
    printSelectionOnly: false,
    landscape: false
}

ipcRenderer.on('create-pdf-offert', (event, arg) => 
{       
    console.log('ipcRenderer on ---- create-pdf-offert: ' + arg)

    //fillOffertPreviewByUID(arg[0])

    //alert('create-pdf: ' + arg)

    // setTimeout(function(){

        //printpdf
        var pdf_options = {
            marginsType: 1,
            pageSize: 'A4',
            printBackground: true,
            printSelectionOnly: false,
            landscape: false
        }
        
        let win = BrowserWindow.getFocusedWindow();

        win.webContents.printToPDF(pdf_options).then(pdfData => 
        {
            pdfBlob = new Blob([new Uint8Array(pdfData, 0, pdfData.length)])
            filename = String(arg[1]).replace(/\s/g,'').replace(/\//g,'_')
            folder = "KV"+String(filename).slice(0,6)

            dir = _filepath + 'KVData\\'+folder+'\\PDF'

            if (!fs.existsSync(dir)){
                fs.mkdirSync(dir);
            }

            fs.writeFile(_filepath + 'KVData\\'+folder+'\\PDF\\KV'+filename+'.pdf', pdfData, function (err) {
                if (err) {
                    console.log(err);
                } else {
                    console.log('PDF Generated Successfully');

                    //win.close()
                    //alert('KV' + filename + '.pdf' + ' erfolgreich erstellt.')
                    win.hide()

                    ipcRenderer.send('offertWindow-drawTable',[ arg[0] ]);
                }
            })
        }).catch(error =>
        {
            console.log(error)
        })

    // },500)
})

ipcRenderer.on('fill-preview-offert-window', (event, arg) => 
{        
    //arg[0] offerUID
    //arg[1] KVNummer

    fillOffertPreviewByUID(arg[0])

    // setTimeout(function(){
    //     //printpdf
    //     var pdf_options = {
    //         marginsType: 1,
    //         pageSize: 'A4',
    //         printBackground: true,
    //         printSelectionOnly: false,
    //         landscape: false
    //     }
        
    //     let win = BrowserWindow.getFocusedWindow();

    //     win.webContents.printToPDF(pdf_options).then(pdfData => 
    //     {
    //         pdfBlob = new Blob([new Uint8Array(pdfData, 0, pdfData.length)])
    //         filename = String(arg[1]).replace(/\s/g,'').replace(/\//g,'_')
    //         folder = "KV"+String(filename).slice(0,5)

    //         dir = 'C:\\temp\\PDF\\'+folder

    //         if (!fs.existsSync(dir)){
    //             fs.mkdirSync(dir);
    //         }

    //         fs.writeFile('C:\\temp\\PDF\\'+folder+'\\KV'+filename+'.pdf', pdfData, function (err) {
    //             if (err) {
    //                 console.log(err);
    //             } else {
    //                 console.log('PDF Generated Successfully');

    //                 alert('PDF Generated Successfully')
    //             }
    //         })
    //     }).catch(error =>
    //     {
    //         console.log(error)
    //     })
    // },500)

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
                        {
                            contact_text = row.KONTAKT_FIRMA; 
                            $(this).show()
                        }                
                        else
                            $(this).hide()
                    break;

                    // Kontakt Name
                    case 1: 
                        if (row.KONTAKT_VORNAME != "" || row.KONTAKT_NACHNAME != "")            
                        {
                            contact_text = row.KONTAKT_VORNAME + ' ' + row.KONTAKT_NACHNAME;
                            $(this).show()
                        }            
                        else
                            $(this).hide()
                    break;

                    // Kontakt Strasse
                    case 2: 
                        if (row.KONTAKT_STRASSE != "")            
                        {
                            contact_text = row.KONTAKT_STRASSE;
                            $(this).show()
                        }            
                        else
                            $(this).hide()
                    break;            
                    
                    // Kontakt Ort
                    case 3: 
                        if (row.KONTAKT_ORT != "")              
                        {                            
                            contact_text = row.KONTAKT_ORT;
                            $(this).show()
                        }          
                        else
                            $(this).hide()
                    break;     
                    
                    // Kontakt Tel
                    case 4: 
                        if (row.KONTAKT_TEL != "")        
                        {
                            contact_text = row.KONTAKT_TEL;
                            $(this).show()
                        }
                        else
                            $(this).hide()
                    break;                          

                    // Kontakt Email
                    case 5: 
                        if (row.KONTAKT_EMAIL != "")      
                        {
                            contact_text = row.KONTAKT_EMAIL;
                            $(this).show()
                        }
                        else
                            $(this).hide()                    
                    break;                 

                    // Kontakt Kundennummer
                    case 6: 
                        if (row.KONTAKT_KUNDENNUMMER != "")      
                        {
                            contact_text = row.KONTAKT_KUNDENNUMMER;
                            $(this).show()
                        }                  
                        else
                            $(this).hide()                                           
                    break;                                                
                }

                $(this).find('.contact_details_value')[0].innerHTML = contact_text                
            })

            try
            {            
                $('.page').find('.print_offert_details_header_date')[0].innerText = 'Datum ' + getWeekday(row.AUSTELLUNGSDATUM) + '. ' + row.AUSTELLUNGSDATUM
            }
            catch (err) { console.log('Abgefanen undefined') }            

            try
            {
                $('.page').find('.print_offert_details_header_title')[0].innerText = row.VARIANTE_TEXT + ' ' + row.KV_NUMMER        
            }
            catch (err) { console.log('Abgefanen undefined') }

            try
            {
                $('.page').find('.print_offert_details_header_kv')[0].innerText = row.KV_NUMMER
            }
            catch (err) { console.log('Abgefanen undefined') }
            
            

            
            $('.offert_details_row').each(function(idx)
            {
                switch (idx)
                {
                    case 0:
                        if (row.REFERENZ != "")                       
                        {
                            contact_text = row.REFERENZ; 
                            $(this).show()
                        }
                        else
                            $(this).hide()                        
                    break;
                    
                    case 1: 
                        if (row.ANFRAGE_DATUM != "")                       
                        {
                            contact_text = getWeekday(row.ANFRAGE_DATUM) + '. ' + row.ANFRAGE_DATUM
                            $(this).show()
                        }
                        else
                            $(this).hide()                                            
                    break;                             

                    case 2: 

                        if (row.ANFRAGEART_TEXT != "" && row.ANFRAGEART_TEXT != null)
                        {
                            contact_text = row.ANFRAGEART_TEXT
                            $(this).show()

                            if (row.ANFRAGE_ART != "")                       
                            {
                                contact_text = contact_text + ' (' + row.ANFRAGE_ART + ')'                              
                            }
                        }
                        else
                        {
                            if (row.ANFRAGE_ART != "")                       
                            {
                                contact_text = row.ANFRAGE_ART
                                $(this).show()
                            }
                            else
                            {
                                $(this).hide()
                            }
                        }                      
                    break;                          
                    
                    case 3: 
                        if (row.FRUEHEST_MOEGLICHE_UMSETZUNG != "" && row.FRUEHEST_MOEGLICHE_UMSETZUNG != null)                       
                        {
                            contact_text = getWeekday(row.FRUEHEST_MOEGLICHE_UMSETZUNG) + '. ' + row.FRUEHEST_MOEGLICHE_UMSETZUNG
                            $(this).show()

                            if (row.FRUEHEST_MOEGLICHE_UMSETZUNG_TEXT != "")                       
                            {
                                contact_text = contact_text + ' (' + row.FRUEHEST_MOEGLICHE_UMSETZUNG_TEXT + ')'                                   
                            }
                        }
                        else
                        {
                            if (row.FRUEHEST_MOEGLICHE_UMSETZUNG_TEXT != "" && row.FRUEHEST_MOEGLICHE_UMSETZUNG_TEXT != null)                       
                            {
                                contact_text = row.FRUEHEST_MOEGLICHE_UMSETZUNG_TEXT 
                                $(this).show()
                            }
                            else
                            {
                                $(this).hide()         
                            }
                            
                        }                                                    
                    break;                             

                    case 4: 
                        if (row.GEPLANTE_UMSETZUNG != "")      
                        {                 
                            contact_text = getWeekday(row.GEPLANTE_UMSETZUNG) + '. ' + row.GEPLANTE_UMSETZUNG
                            $(this).show()
                        }
                        else
                            $(this).hide()                                                 
                    break;                                                

                    case 5: 
                        if (row.GEPLANTE_FERTIGSTELLUNG != "")     
                        {                  
                            contact_text = getWeekday(row.GEPLANTE_FERTIGSTELLUNG) + '. ' + row.GEPLANTE_FERTIGSTELLUNG
                            $(this).show()
                        }
                        else
                            $(this).hide()                                               
                    break;                                                
                }

                $(this).find('.offert_details_value')[0].innerHTML = contact_text                    
            })

            try
            {
                $('.page').find('.print_offert_betreff_value')[0].innerText = row.BETREFF
            }
            catch (err) { console.log('Abgefanen undefined') }
            
            try
            {
                var p1 = 0

                if (isNaN(parseFloat(row.SUMME_ARBEIT_STUNDEN)))
                {    
                    p1 = parseFloat(0).toFixed(2)
                }
                else
                {                 
                    p1 = parseFloat(row.SUMME_ARBEIT_STUNDEN).toFixed(2).replace('.',',')
                }

                $('.page').find('.print_offert_arbeitsaufwand_footer_sumAufwand_BOTTOM')[0].innerText = p1 + ' Std'
                $('.page').find('.print_offert_aufwand_zusammenstellung_arbeitsaufwand_sumStd')[0].innerText = p1 + ' Std'                
            }  
            catch (err) { console.log('Abgefanen undefined') }

            try
            {
                var p2 = 0

                if (isNaN(parseFloat(row.SUMME_ARBEIT_BETRAG)))
                {
                    p2 = parseFloat(0).toFixed(2)
                    
                    p5 = parseFloat(row.SUMME_MATERIAL_VERKAUFSPREIS_NETTO).toFixed(2).replace('.',',')
                }
                else
                {
                    p2 = parseFloat(row.SUMME_ARBEIT_BETRAG).toFixed(2).replace('.',',')
                    p5 = parseFloat(row.SUMME_ARBEIT_BETRAG_NETTO) + parseFloat(row.SUMME_MATERIAL_VERKAUFSPREIS_NETTO)

                    num_netto = parseFloat(String(row.SUMME_ARBEIT_BETRAG).replace('€ '))               
                    num_netto = parseFloat(num_netto / 1.2).toFixed(2)
                    num_ust = parseFloat(num_netto * 0.2).toFixed(2)

                }
                
                $('.page').find('.print_offert_arbeitsaufwand_footer_sumGespreisNetto_BOTTOM')[0].innerText = '€ ' + String(num_netto).replace('.',',')
                $('.page').find('.print_offert_arbeitsaufwand_footer_sumPreis_MIDDLE')[0].innerText = '€ ' + String(num_ust).replace('.',',')
                $('.page').find('.print_offert_arbeitsaufwand_footer_sumGespreisBrutto_BOTTOM')[0].innerText = '€ ' + p2
                $('.page').find('.print_offert_aufwand_zusammenstellung_arbeitsaufwand_sumPreis')[0].innerText = '€ ' + String(num_netto).replace('.',',')              
                $('.page').find('.print_offert_aufwand_zusammenstellung_gesamtaufwand_sumPreis')[0].innerText = '€ ' + parseFloat(p5).toFixed(2).replace('.',',')
                
            }
            catch (err) { console.log('Abgefanen undefined') }

            try
            {
                var p3 = 0

                if (isNaN(parseFloat(row.SUMME_MATERIAL_VERKAUFSPREIS)))
                {
                    p3 = parseFloat(0).toFixed(2)
                }
                else
                {
                    p3 = parseFloat(row.SUMME_MATERIAL_VERKAUFSPREIS).toFixed(2).replace('.',',')

                    num_netto = parseFloat(String(row.SUMME_MATERIAL_VERKAUFSPREIS).replace('€ '))               
                    num_netto = parseFloat(num_netto / 1.2).toFixed(2)
                    num_ust = parseFloat(num_netto * 0.2).toFixed(2)
                }    

                $('.page').find('.print_offert_materialaufwand_footer_sumPreis')[0].innerText = '€ ' + String(num_netto).replace('.',',')
                $('.page').find('.print_offert_materialaufwand_footer_sumPreis_MIDDLE')[0].innerText = '€ ' + String(num_ust).replace('.',',')
                $('.page').find('.print_offert_materialaufwand_footer_sumPreis_BOTTOM')[0].innerText = '€ ' + String(num_netto).replace('.',',')
                $('.page').find('.print_offert_materialaufwand_footer_sumPreisBrutto_BOTTOM')[0].innerText = '€ ' + p3 
                $('.page').find('.print_offert_aufwand_zusammenstellung_materialaufwand_sumPreis')[0].innerText = '€ ' + String(num_netto).replace('.',',')             
            }
            catch (err) { console.log('Abgefanen undefined') }        

            try
            {
                var p4 = 0

                if (isNaN(parseFloat(row.SUMME)))
                {
                    p4 = parseFloat(0).toFixed(2)
                    p6 = parseFloat(p5).toFixed(2).replace('.',',')
                }
                else
                {
                    p4 = parseFloat(row.SUMME).toFixed(2).replace('.',',')
                    p6 = parseFloat(parseFloat(p4) - p5).toFixed(2).replace('.',',')
                }    
                     
                $('.page').find('.print_offert_aufwand_zusammenstellung_ust_sumPreis')[0].innerText = '€ ' + p6  
                $('.page').find('.print_offert_aufwand_zusammenstellung_gesamtaufwandBrutto_sumPreis')[0].innerText = '€ ' + p4     
                
                
            }
            catch (err) { console.log('Abgefanen undefined') }                                

        });        

    });    


    $('.offert_arbeitsaufwand_pos_row').remove()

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

            if (isNaN(parseFloat(String(row.GESAMTBETRAG).replace('€ ',''))))
            {
                num_gesamtbetrag = parseFloat(0).toFixed(2)
            }
            else
            {
                num_gesamtbetrag = parseFloat(String(row.GESAMTBETRAG).replace('€ ','').replace(',','.'))
                num_gesamtbetrag = parseFloat(num_gesamtbetrag / 1.2).toFixed(2).replace('.',',')
            }             

            if (row.KZ_PAUSCHALE == 0)
            {

                if (isNaN(parseFloat(String(row.STUNDENSATZ).replace('€ ',''))))
                {
                    num_stundensatz = parseFloat(0).toFixed(2)
                }
                else
                {
                    num_stundensatz = parseFloat(String(row.STUNDENSATZ).replace('€ ','').replace(',','.'))
                    num_stundensatz = parseFloat(num_stundensatz / 1.2).toFixed(2).replace('.',',')
                }    

                html = '<div class="offert_arbeitsaufwand_pos_row">' +
                            '<div class="offert_arbeitsaufwand_pos_row_counter">'+row.OFFERT_POS+'. Pos.</div>' +
                            '<div class="offert_arbeitsaufwand_pos_row_kz_pauschale"></div>' +
                            '<div class="offert_arbeitsaufwand_pos_row_beschreibung">'+row.BESCHREIBUNG+'</div>' +
                            '<div class="offert_arbeitsaufwand_pos_row_aufwand">'+row.AUFWAND+' Std</div>' +
                            '<div class="offert_arbeitsaufwand_pos_row_zuje">à</div>' +
                            '<div class="offert_arbeitsaufwand_pos_row_preis">€ '+num_stundensatz+'</div>' +
                            '<div class="offert_arbeitsaufwand_pos_row_gespreis">€ '+num_gesamtbetrag+'</div>' +
                            '<div class="offert_arbeitsaufwand_pos_row_preis">€ '+parseFloat(String(row.STUNDENSATZ).replace('€ ','')).toFixed(2).replace('.',',')+'</div>' +
                            '<div class="offert_arbeitsaufwand_pos_row_gespreis">€ '+parseFloat(String(row.GESAMTBETRAG).replace('€ ','')).toFixed(2).replace('.',',')+'</div>' +
                        '</div>'	

            }
            else
            {
                html = '<div class="offert_arbeitsaufwand_pos_row">' +
                        '<div class="offert_arbeitsaufwand_pos_row_counter">'+row.OFFERT_POS+'. Pos.</div>' +
                        '<div class="offert_arbeitsaufwand_pos_row_kz_pauschale"></div>' +
                        '<div class="offert_arbeitsaufwand_pos_row_beschreibung">'+row.BESCHREIBUNG+'</div>' +
                        '<div class="offert_arbeitsaufwand_pos_row_aufwand"></div>' +
                        '<div class="offert_arbeitsaufwand_pos_row_zuje"></div>' +
                        '<div class="offert_arbeitsaufwand_pos_row_preis"></div>' +
                        '<div class="offert_arbeitsaufwand_pos_row_gespreis">€ '+num_gesamtbetrag+'</div>' +
                        '<div class="offert_arbeitsaufwand_pos_row_preis"></div>' +
                        '<div class="offert_arbeitsaufwand_pos_row_gespreis">€ '+parseFloat(String(row.GESAMTBETRAG).replace('€ ','')).toFixed(2).replace('.',',')+'</div>' +                        
                    '</div>'	                
            }
              
            $('.print_offert_arbeitsaufwand_positionen').append(html)
        });        

    });    


    $('.offert_materialaufwand_pos_row').remove()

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
            if (isNaN(parseFloat(String(row.VERKAUFSPREIS).replace('€ ',''))))
            {
                num_verkaufspreis = parseFloat(0).toFixed(2)
            }
            else
            {
                num_verkaufspreis = parseFloat(String(row.VERKAUFSPREIS).replace('€ ','').replace(',','.'))
                num_verkaufspreis = parseFloat(num_verkaufspreis / 1.2).toFixed(2).replace('.',',')
            }    
            
            if (isNaN(parseFloat(String(row.GESAMTBETRAG).replace('€ ',''))))
            {
                num_gesamtbetrag = parseFloat(0).toFixed(2)
            }
            else
            {
                num_gesamtbetrag = parseFloat(String(row.GESAMTBETRAG).replace('€ ','').replace(',','.'))
                num_gesamtbetrag = parseFloat(num_gesamtbetrag / 1.2).toFixed(2).replace('.',',')
            }  
            
            
            html = '<div class="offert_materialaufwand_pos_row">' +
                        '<div class="offert_materialaufwand_pos_row_counter">'+row.OFFERT_POS+'. Pos.</div>' +
                        '<div class="offert_materialaufwand_pos_row_artikelname">'+row.ARTIKELNAME+'</div>' +
                        '<div class="offert_materialaufwand_pos_row_anzahl_verkaufseinheiten">'+row.ANZAHL_VERKAUFSEINHEITEN+' ' + row.VERKAUFSEINHEIT + '</div>' +   
                        '<div class="offert_materialaufwand_pos_row_zuje">à</div>' +          
                        '<div class="offert_materialaufwand_pos_row_verkaufspreis">€ '+num_verkaufspreis+'</div>' +                      
                        '<div class="offert_materialaufwand_pos_row_gespreis">€ '+num_gesamtbetrag+'</div>' +
                        //'<div class="offert_materialaufwand_pos_row_verkaufspreis">€ '+parseFloat(String(row.VERKAUFSPREIS).replace('€ ','')).toFixed(2).replace('.',',')+'</div>' +                      
                        '<div class="offert_materialaufwand_pos_row_verkaufspreis">'+row.VERKAUFSPREIS+'</div>' +                      
                        //'<div class="offert_materialaufwand_pos_row_gespreis">€ '+parseFloat(String(row.GESAMTBETRAG).replace('€ ','')).toFixed(2).replace('.',',')+'</div>' +
                        '<div class="offert_materialaufwand_pos_row_gespreis">'+row.GESAMTBETRAG+'</div>' +
                    '</div>'	

            //console.log(html)                    

            $('.print_offert_materialaufwand_positionen').append(html)
        });        

    });        

}


jQuery(document).ready(function($)
{
    //console.log('-- offertePreview ready')
    //fillOffertPreviewByUID(24)

     $(document).on('click','.buttonPrintContainer',function (event)     
     { 
        //window.print()

        var options = {
            silent: false,
            printBackground: true,
            margins: [ { marginType: "none" } ]
           
        }

          let win = BrowserWindow.getFocusedWindow();

          win.webContents.print(options, (success, failureReason) => {
            if (!success) console.log(failureReason);
      
            console.log('Print Initiated');
        });
     })

     $(document).on('click','.buttonPDFPrintContainer',function (event)     
     { 
        let win = BrowserWindow.getFocusedWindow();

        kvnummer = $('.print_offert_details_header_kv').text()
        kvnummer = String(kvnummer).replace(/\s/g,'').replace(/\//g,'_')
        kvfolder = "KV"+String(kvnummer).slice(0,6)

        dir = _filepath + "KVData\\"+kvfolder

        if (!fs.existsSync(dir))
        {
            fs.mkdirSync(dir)
        }


        let dialogOptions = 
        {
            //Placeholder 1
            title: "Save file",
            
            //Placeholder 2
            defaultPath : _filepath + "KVData\\"+kvfolder+"\\KV"+kvnummer+".pdf",
            
            //Placeholder 4
            buttonLabel : "Save Offert",
            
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