// var async_DBModule = require("./db/async_db.js")
kvNummer = ''

const workbook = new ExcelJS.Workbook()

async function getExcel(filename)
{
    await workbook.xlsx.readFile(filename)

    return workbook
}

function saveXLS(p_offert_uid)
{
  // if (jahr < 22)
  // {
  //     fpath = 'C:\\temp\\OLDKV\\A\\'
  //     spl_filename = String(filename).split(' ')

  //     //alert('search ' + spl_filename[1])
  //     filename = findByNameOpen(fpath, spl_filename[1]+' ')
  // }
  // else
  // {
  //   if (num <= 79)
  //   {
  //       fpath = 'C:\\temp\\OLDKV\\A\\'
  //       spl_filename = String(filename).split(' ')

  //       filename = findByNameOpen(fpath, spl_filename[1]+' ')
  //   }
  //   else
  //   {
  //       fpath = 'C:\\temp\\KV\\'
  //       // new
  //       filename = findByNameOpen(fpath, filename)           
  //   }
  
  // }


    async_DBMODULE.getFirstTeilOffertFromKV(p_offert_uid).then(function(result_offert_uid)
    {
        console.log('result_offert_uid: ' + result_offert_uid)

        sql = 'SELECT * FROM v_offerte WHERE UID = ' + result_offert_uid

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
                  
                  filename = _filepath + 'KV\\' + String(rowA.IMPORT_EXCELFILENAME)

                  kzOffiziell = rowA.KZ_OFFIZIELL

                  console.log('filename: ' + filename)
                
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
                              workbook.eachSheet(function(worksheet, sheetId) 
                              {
                                console.log('WorksheetName: ' + worksheet.name)
                                console.log('sheedID: ' + sheetId)

                                sheetCounter++
                                //workbook.removeWorksheet(sheetId)
                              })



                              switch(row.VARIANTE_KUERZEL)
                              {
                                  case 'K': worksheetName = 'K_' + row.KV_2_TEIL + '  ' + String(sheetCounter)
                                    break
                  
                                  case 'U': worksheetName = 'U_' + row.KV_2_TEIL + '  ' + String(sheetCounter)
                                  break
                                  
                                  case 'R': worksheetName = 'R_' + row.KV_2_TEIL + '  ' + String(sheetCounter)
                                  break
                                  
                                  case 'R2': worksheetName = 'R2_' + row.KV_2_TEIL + '  ' + String(sheetCounter)
                                  break
                                  
                                  case 'O': worksheetName = 'O_' + row.KV_2_TEIL + '  ' + String(sheetCounter)
                                  break                  
                              }


                              console.log('kvNummer: ' + kvNummer)
                              //const sheet = workbook.addWorksheet('My Sheet', {properties:{tabColor:{argb:'FFC0000'}}});
                              const sheet = workbook.addWorksheet(worksheetName)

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
                            
                              addExcelrow_contact(sheet,1,'Firma',row.KONTAKT_FIRMA)
                              addExcelrow_contact(sheet,2,'Name',row.KONTAKT_NACHNAME + ' ' + row.KONTAKT_VORNAME)
                              addExcelrow_contact(sheet,3,'Strasse',row.KONTAKT_STRASSE)
                              addExcelrow_contact(sheet,4,'Ort',row.KONTAKT_ORT)
                              addExcelrow_contact(sheet,5,'Tel',row.KONTAKT_TEL)
                              addExcelrow_contact(sheet,6,'E-Mail',row.KONTAKT_EMAIL)

                              sheet.mergeCells('B7:G8')
                              sheet.mergeCells('H8:I8')
                              addExcelrow_header(sheet,7,row.VARIANTE_TEXT + ' ' + kvNummer,row.ERSTELLT_AM,kvNummer)
                            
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
                                                                                    row_arbeitsaufwand.AUFWAND,
                                                                                    '€ ' + String(parseFloat(row_arbeitsaufwand.STUNDENSATZ_NETTO).toFixed(2)).replace('.',','),
                                                                                    '€ ' + String(parseFloat(row_arbeitsaufwand.GESAMTBETRAG_NETTO).toFixed(2)).replace('.',','),
                                                                                    row_arbeitsaufwand.STUNDENSATZ,
                                                                                    row_arbeitsaufwand.GESAMTBETRAG)
                  
                  
                  
                  
                                        rowCounter++
                                    })
                  
                                    str_merge = 'A' + parseInt(rowCounter+1) + ':B' + parseInt(rowCounter+1)
                                    sheet.mergeCells(str_merge)
                                    row_footer = sheet.getRow(rowCounter+1)
                                    row_footer.getCell(1).value = 'Gesamter Arbeitsaufwand3'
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
                                    workbook.xlsx.writeFile(filename)
                              })

                              // rowCounter = rowCounter + 3
                              // addExcelrow_zusammenstellung(sheet, rowCounter, 0, 0, 0, 0, 0)

                              // workbook.xlsx.writeFile(filename)


                           })
                      })

                      //workbook.xlsx.writeFile(filename)
                  })
    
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

    row_data.getCell(4).value = p_val_aufwand + ' Std'
    row_data.getCell(4).alignment = { horizontal: 'right', vertical: 'top'}
    row_data.getCell(4).font = { size: 8 }

    row_data.getCell(5).value = 'à'
    row_data.getCell(5).alignment = { horizontal: 'right', vertical: 'middle'}
    row_data.getCell(5).font = { size: 8 }

    row_data.getCell(6).value = p_val_std_netto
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
  row.getCell(2).value = p_value
  row.getCell(2).font = {
    name: 'Arial',
    color: { argb: 'FF000000' },
    family: 2,
    size: 18,
    bold: true
  };
  row.getCell(2).alignment = { vertical: 'middle', horizontal: 'center'}

  row.getCell(8).value = 'Datum'
  row.getCell(9).value = p_datum

  row2 = p_workSheet.getRow(p_rowNumber+1)
  row2.getCell(8).value = kvNummer
  row2.getCell(8).alignment = { vertical: 'middle', horizontal: 'center'}
  row2.getCell(8).font = { bold: true }


  row2.getCell(1).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
  row2.getCell(2).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
  row2.getCell(3).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
  row2.getCell(4).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
  row2.getCell(5).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
  row2.getCell(6).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
  row2.getCell(7).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }
  row2.getCell(8).border = { bottom: {style:'thin', color: {argb:'FF000000'} } }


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