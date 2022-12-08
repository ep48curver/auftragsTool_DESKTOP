const sqlite3 = require('sqlite3');
const util    = require('util');
const path = require('path');
const {ipcRenderer, ipcMain} = require('electron')

//              ///
//      _DEV_     ///
//              ///
const dbPath = path.resolve(__dirname, '../../../../test1.db');

//              ///
//      _BUILD_   ///
//              ///
//const dbPath = path.resolve(__dirname, '../../../../../test1.db');

let db = new sqlite3.Database(dbPath, sqlite3.OPEN_READWRITE, (err) => {
    if (err) {
        console.error(err.message);
    }
    console.log('Connected ASYNC to the database.');
});

db.run = util.promisify(db.run);
db.get = util.promisify(db.get);
db.all = util.promisify(db.all);


db.runOwnQuery = async function(p_query,p_data)
{
    // await db.run(p_query,[p_data],function(err) {
    //     return this.lastID
    // })

    const rc = await db.run(p_query,[p_data])

    return this.lastID
}

/**********************  KONTAKTE  ****************************************************************************/
db.findContactByGOOGLEGUID = async function(google_guid)
{
    const myContact = await db.get("SELECT uid FROM kontakt WHERE GOOGLE_GUID = ?", [google_guid])

    if (!myContact)
      return -1
    else
      return myContact.UID
}

db.findContactByGOOGLEGUIDSync = function(google_guid)
{
    const myContact = db.get("SELECT uid FROM kontakt WHERE GOOGLE_GUID = ?", [google_guid])

    if (!myContact)
      return -1
    else
      return myContact.UID
}

db.findContactByGOOGLEGUIDandSURNAME = async function(google_guid, surname)
{
    console.log('--- findContactByGOOGLEGUIDandSURNAME GOOGLE_GUID: ' + google_guid + ' Nachname: ' + surname)
    const myUID = await db.get("SELECT uid FROM kontakt WHERE GOOGLE_GUID = ?", [google_guid])

    if (!myUID)
    {
      console.log('Contact with GOOGLE_GUID NOT FOUND')
      return [ -1, google_guid ] // no contact --> INSERT
    }
    else
    {
      console.log('Contact with GOOGLE_GUID FOUND: ' + myUID.UID)
      console.log('Checking surename...')
      const myContact = await db.get("SELECT uid FROM kontakt WHERE GOOGLE_GUID = ? AND NACHNAME = ?", [google_guid, surname])

      if (!myContact)
        return [ 1, google_guid ] // myUID.UID --> DOPPELTE GUID
      else
        return [ 2, google_guid ] // myContact.UID --> UPDATE
    }
}

db.findContactByGOOGLEGUIDandSURNAMESync = async function(google_guid, surname, callback)
{
    console.log('--- findContactByGOOGLEGUIDandSURNAME GOOGLE_GUID: ' + google_guid + ' Nachname: ' + surname)
    const myUID = await db.get("SELECT uid FROM kontakt WHERE GOOGLE_GUID = ?", [google_guid])
    
    if (!myUID)
    {
      console.log('Contact with GOOGLE_GUID NOT FOUND')
      callback(-1, google_guid)
    }
    else
    {
      console.log('Contact with GOOGLE_GUID FOUND: ' + myUID.UID)
      console.log('Checking surename...')
      const myContact = await db.get("SELECT uid FROM kontakt WHERE GOOGLE_GUID = ? AND NACHNAME = ?", [google_guid, surname])

      if (!myContact)
        callback(1, google_guid)
      else
        callback(2, google_guid)
    }

    //callback(err, all)

}

db.delete_ALL = async function()
{    
    await db.run("delete from zuord_kontakt_kontaktart")
    await db.run("delete from kontakt_telefon")
    await db.run("delete from kontakt")
    console.log('ASYNC_DB delete_ALL()')
}

db.delete_kontaktzuordnungen = async function(kontakt_uid) 
{
    var query = "DELETE FROM zuord_kontakt_kontaktart WHERE kontakt_uid = " + kontakt_uid
    console.log('Q: ' + query)
    const rc = await db.run(query);

    return rc
}

/**********************  KONTAKTE  ****************************************************************************/


/**********************  OFFERTE  ****************************************************************************/


db.checkIfOffertExists = async function(p_kvJahr, p_kvNum)
{
    const exists = await db.get("SELECT uid FROM offert WHERE KZ_OFFIZIELL = 1 AND KV_0_JAHR = " + p_kvJahr + " AND KV_1_NUMMER = " + p_kvNum + " AND KV_2_TEIL = 1 AND KV_3_VARIANTE = 1 AND KV_4_AUFSTELLUNG = 1")

    if (!exists)
      return -1
    else
      return exists.UID
}

db.importOldOffert = async function(p_kvNummer, p_KZOffiziell, p_kvJahr, p_kvNum, p_kontaktNachname, p_kvTeil=1, p_kvVariante=1, p_kvAufstellung=1, p_filename='')
{
    insert_sql = "INSERT INTO offert (KV_NUMMER, KV_0_JAHR, KV_1_NUMMER, KV_2_TEIL, KV_3_VARIANTE, KV_4_AUFSTELLUNG, KZ_OFFIZIELL, KONTAKT_NACHNAME, IMPORT_EXCELFILENAME) " +
                 "VALUES ('" + p_kvNummer + "'," + p_kvJahr + "," + p_kvNum + "," + p_kvTeil + "," + p_kvVariante + "," + p_kvAufstellung + "," + p_KZOffiziell + ",'" + p_kontaktNachname + "','" + p_filename + "')"

    console.log(insert_sql)

    await db.run(insert_sql)

    return 1
}

db.updateImportExcelFilename = async function(p_offertUID, p_filename)
{
    var sql = "UPDATE offert SET IMPORT_EXCELFILENAME = '" + p_filename + "' WHERE UID = " + p_offertUID
    
    await db.run(sql)

    return 1
}

db.getOffertVarianteKuerzel = async function(p_uid)
{
    var sql = 'select kuerzel from _stamm_offertvarianten WHERE uid = ' + p_uid

    return new Promise (async function(resolve,reject)
    {    
        offertVariante = await db.get(sql)

        if (!offertVariante)
            resolve (-1)
        else
            resolve (offertVariante.kuerzel)
    })
}

db.getOffertVarianteUIDbyKuerzel = async function(p_kuerzel)
{
    var sql = 'select uid from _stamm_offertvarianten WHERE kuerzel = trim("' + p_kuerzel + '")'

    return new Promise (async function(resolve,reject)
    {    
        offertVariante = await db.get(sql)

        if (!offertVariante)
            resolve (-1)
        else
            resolve (offertVariante.uid)
    })
}

db.getCountOffertVarianten = async function()
{
    var sql = 'select count(*) as anzahl from _stamm_offertvarianten'
    return new Promise (async function(resolve,reject)
    {    
        offert = await db.get(sql)

        if (!offert)
            resolve (-1)
        else
            resolve (offert.anzahl)
    })
}


db.addOffertPosition = async function(sql)
{
    return new Promise (async function(resolve,reject)
    {        
        console.log(sql)
        await db.run(sql)            
        //alert('Positionen erstellt')
        
        resolve(1)
    })
}

db.deleteOffertPosition = async function(type, uid)
{    
    if (type == "Arbeit")
    {
        await db.run("DELETE FROM offert_arbeit WHERE UID = " + uid)
        console.log('delete arbeit pos: ' + uid)
    }
    else
    {
        await db.run("DELETE FROM offert_material WHERE UID = " + uid)
        console.log('delete material pos: ' + uid)
    }        

    return 1
}

db.checkIfOffertPositionExists = async function(offertType, offertPosUID)
{
    return new Promise (async function(resolve,reject)
    {
        var offert = ""

        if (offertType == "Arbeit")
        {
            offert = await db.get("SELECT uid FROM offert_arbeit WHERE UID = ?", [offertPosUID])
        }
        else
        {
            offert = await db.get("SELECT uid FROM offert_material WHERE UID = ?", [offertPosUID])
        }        

        if (!offert)
          resolve (-1)
        else
          resolve (offert.UID)
    })

}

db.deleteOffert = async function(offert_uid)
{
    await db.run("DELETE FROM offert_arbeit WHERE FK_OFFERT_UID = " + offert_uid)
    await db.run("DELETE FROM offert_material WHERE FK_OFFERT_UID = " + offert_uid)
    await db.run("DELETE FROM offert WHERE UID = " + offert_uid)
    //alert('Offert gelöscht')

    ipcRenderer.send('offertWindow-drawTable','');
}
/**********************  OFFERTE  ****************************************************************************/


/**********************  OFFERTE ZUSCHNITT  ****************************************************************************/
db.addOffertzuschnittPos = async function(offertUID, zuschnittPosNum, pos)
{    
    var sql = "INSERT INTO offert_zuschnitt_POS (FK_OFFERTZUSCHNITT_UID, OFFERTZUSCHNITT_POS, LAENGE, BREITE, RADIUS, X_POS, Y_POS) " +
                                        " VALUES (" + offertUID + "," + zuschnittPosNum + "," + pos.laenge.value + "," + pos.breite.value + "," + pos.radius.value + "," + pos.x_pos.value + "," + pos.y_pos.value + ")"

    await db.run(sql)
    console.log('insert zuschnittPos offert ' + offertUID + ' pos: ' + zuschnittPosNum)

    return 1
}

db.updateOffertzuschnittPos = async function(offertUID, zuschnittPosNum, pos)
{    
    var sql = "UPDATE offert_zuschnitt_POS SET laenge = " + pos.laenge.value + "," + " breite = " + pos.breite.value + "," + " radius = " + pos.radius.value + "," + " x_pos = " + pos.x_pos.value + ", y_pos = " + pos.y_pos.value + " " +
              "WHERE FK_OFFERTZUSCHNITT_UID = " + offertUID + " AND OFFERTZUSCHNITT_POS = " + zuschnittPosNum
    
    await db.run(sql)
    console.log('update zuschnittPos offert ' + offertUID + ' pos: ' + zuschnittPosNum)

    return 1
}

db.deleteOffertzuschnittPos = async function(offertUID, zuschnittPosNum)
{    

    await db.run("DELETE FROM offert_zuschnitt_pos WHERE FK_OFFERTZUSCHNITT_UID = " + offertUID +" AND OFFERTZUSCHNITT_POS = " + zuschnittPosNum)
    console.log('delete zuschnittPos offert ' + offertUID + ' pos: ' + zuschnittPosNum)

    return 1
}
/**********************  OFFERTE ZUSCHNITT  ****************************************************************************/


db.saveBuchungen = async function(arrBuchungen, belegkreisUID)
{
    var sql = 'INSERT INTO belegkreis_import (FK_BELEGKREIS_UID, KONTONUMMER, VERWENDUNGSZWECK, BUCHUNGSDATUM, VALUTADATUM, BETRAG, WAEHRUNG) VALUES ' 
    // INSERT INTO belegkreis_import (KONTONUMMER, VERWENDUNGSZWECK, BUCHUNGSDATUM, VALUTADATUM, BETRAG, WAEHRUNG) 
    //     VALUES
    //     ('AT1','aaslkfjdsf','22.03.2022','24.02.2022','213,95','EUR'),
    //     ('AT2','aaslkfjdsf','22.03.2022','24.02.2022','213,95','EUR')

    sql_row = ""

    for(i=0;i<arrBuchungen.length;i++)
    {
        sql_row = sql_row + '(' + belegkreisUID + ',' +
                                '"' + arrBuchungen[i][0] + '",' + 
                                '"' + arrBuchungen[i][1] + '",' +
                                '"' + arrBuchungen[i][2] + '",' + 
                                '"' + arrBuchungen[i][3] + '",' + 
                                '"' + arrBuchungen[i][4] + '",' + 
                                '"' + arrBuchungen[i][5] + '")' 
                 
        if ((i+1) != arrBuchungen.length)   
        {
            sql_row = sql_row + ','
        }       

        
    }

    sql = sql + sql_row

    console.log('SQL: ', sql)
    await db.run(sql)

    return 1
   
}


db.getExcelFilenameByOffertUID = async function(offertUID)
{
    var query = "SELECT IMPORT_EXCELFILENAME FROM v_offerte WHERE UID = " + offertUID

    const filename = await db.get(query)

    if (!filename)
      return -1
    else
      return filename.IMPORT_EXCELFILENAME   
}


db.getKVNummerByOffertUID = async function(offertUID)
{
    var query = "SELECT KV_NUMMER FROM v_offerte WHERE UID = " + offertUID

    const kvNummer = await db.get(query)

    if (!kvNummer)
      return -1
    else
      return kvNummer.KV_NUMMER   
}

db.getFirstTeilOffertFromKV = async function(offertUID)
{
    var query = "SELECT uid FROM offert WHERE kv_0_jahr = (select kv_0_jahr from offert where uid = " + offertUID + ") " +
                                         "AND kv_1_nummer = (select kv_1_nummer from offert where uid = " + offertUID + ") " +
                                         "AND kv_2_teil = 1 " +
                                         "AND kv_4_aufstellung = 1" 
                                        // "AND KZ_OFFIZIELL = 1"

    const kvNummer = await db.get(query)

    if (!kvNummer)
      return -1
    else
      return kvNummer.UID   

}

db.getALLFirstTeilOffertFromKV = async function(offertUID)
{
    var query = "SELECT * FROM offert WHERE kv_0_jahr = (select kv_0_jahr from offert where uid = " + offertUID + ") " +
                                         "AND kv_1_nummer = (select kv_1_nummer from offert where uid = " + offertUID + ") " +
                                         "AND kv_2_teil = 1 " +
                                         "AND kv_4_aufstellung = 1 " +
                                         "AND KZ_OFFIZIELL = (select kz_offiziell from offert where uid = " + offertUID + ") "

    const offert = await db.get(query)

    if (!offert)
      return -1
    else
      return offert

}

db.getMaxKVNummerJahr = async function(kvJahr, kvVariantUID=0)
{
    if (kvVariantUID == 3 || kvVariantUID == 4)
    {
        var query_max_kvNummer = "SELECT SUBSTR('00' || CAST (IFNULL(MAX(KV_1_NUMMER),0)+1 as text), -3, 3) max_kvNummer FROM offert WHERE kv_0_jahr = " +  kvJahr + " AND KV_3_VARIANTE IN (3,4)"
    }
    else
    {
        var query_max_kvNummer = "SELECT SUBSTR('00' || CAST (IFNULL(MAX(KV_1_NUMMER),0)+1 as text), -3, 3) max_kvNummer FROM offert WHERE kv_0_jahr = " +  kvJahr
    }

    const kvNummer = await db.get(query_max_kvNummer)

    if (!kvNummer)
      return -1
    else
      return kvNummer.max_kvNummer    
}

// Anzahl der Rechnungen im Jahr
db.getMaxKVCountRECHNUNGJahr = async function(kvJahr)
{
    var query_max_kvNummer = "SELECT SUBSTR('00' || CAST (IFNULL(count(*),0)+1 as text), -3, 3) max_kvNummer FROM offert WHERE kv_0_jahr = " +  kvJahr + " AND KV_3_VARIANTE IN (3,4)"

    const kvNummer = await db.get(query_max_kvNummer)

    if (!kvNummer)
      return -1
    else
      return kvNummer.max_kvNummer    
}

// Höchste KV Nummer (Variante Rechnung)
db.getMaxKVNummerRECHNUNGJahr = async function(kvJahr)
{
    var query_max_kvNummer = "SELECT SUBSTR('00' || CAST (IFNULL(MAX(KV_1_NUMMER),0)+1 as text), -3, 3) max_kvNummer FROM offert WHERE kv_0_jahr = " +  kvJahr + " AND KV_3_VARIANTE IN (3,4)"

    const kvNummer = await db.get(query_max_kvNummer)

    if (!kvNummer)
      return -1
    else
      return kvNummer.max_kvNummer    
}


db.getMaxKVTeil = async function(kvJahr, kvNummer, kvKZOffiziell=1)
{
    var query_max_kvTeil = "SELECT IFNULL(MAX(KV_2_TEIL),0)+1 max_kvTeil FROM offert WHERE kv_0_jahr = " +  kvJahr + " AND kv_1_nummer = " + kvNummer + " AND kz_offiziell = " + kvKZOffiziell

    const kvTeil = await db.get(query_max_kvTeil)

    if (!kvTeil)
      return -1
    else
      return kvTeil.max_kvTeil    
}

db.getMaxKVAufstellung = async function(kvJahr, kvNummer, kvTeil)
{
    var query_max_kvAufstellung = "SELECT IFNULL(MAX(KV_4_AUFSTELLUNG),-1)+1 max_kvAufstellung FROM offert WHERE kv_0_jahr = " +  kvJahr + " AND kv_1_nummer = " + kvNummer + " AND kv_2_teil = " + kvTeil

    const kvAufstellung = await db.get(query_max_kvAufstellung)

    if (!kvAufstellung)
      return -1
    else
      return kvAufstellung.max_kvAufstellung    
}

db.getOffertPositionenArbeit = async function(p_offert_uid)
{
    var query = "SELECT * FROM v_offert_arbeit WHERE fk_offert_uid =  " +  p_offert_uid 

    const addPosArbeit = await db.get(query)

    if (!addPosArbeit)
      return -1
    else
      return addPosArbeit   
}

db.getBetragPositionArbeit = async function(posArbeit_uid)
{
    var query = "SELECT GESAMTBETRAG_FORMATIERT betrag FROM v_offert_arbeit WHERE fk_offert_uid =  " +  posArbeit_uid 

    const posArbeit = await db.get(query)

    if (!posArbeit)
      return -1
    else
      return posArbeit.betrag    
}


module.exports = db;









