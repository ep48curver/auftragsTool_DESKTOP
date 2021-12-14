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


db.findContactByGOOGLEGUID = async function(google_guid)
{
    const myContact = await db.get("SELECT uid FROM kontakt WHERE GOOGLE_GUID = ?", [google_guid])

    if (!myContact)
      return -1
    else
      return myContact.UID
}

db.delete_ALL = async function()
{    
    await db.run("delete from zuord_kontakt_kontaktart")
    await db.run("delete from kontakt_telefon")
    await db.run("delete from kontakt")
    console.log('ASYNC_DB delete_ALL()')
}

db.addOffertPosition = async function(sql)
{
    return new Promise (async function(resolve,reject)
    {        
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

// empty all data from db
db.delete_kontaktzuordnungen = async function(kontakt_uid) 
{
    var query = "DELETE FROM zuord_kontakt_kontaktart WHERE kontakt_uid = " + kontakt_uid
    console.log('Q: ' + query)
    const rc = await db.run(query);

    return rc
}

db.getMaxKVJahr = async function(kvJahr)
{
    var query_max_kvNummer = "SELECT SUBSTR('00' || CAST (IFNULL(MAX(KV_1_NUMMER),0)+1 as text), -3, 3) max_kvNummer FROM offert WHERE kv_0_jahr = " +  kvJahr

    const kvNummer = await db.get(query_max_kvNummer)

    if (!kvNummer)
      return -1
    else
      return kvNummer.max_kvNummer    
}

db.getMaxKVTeil = async function(kvJahr, kvNummer)
{
    var query_max_kvTeil = "SELECT IFNULL(MAX(KV_2_TEIL),-1)+1 max_kvTeil FROM offert WHERE kv_0_jahr = " +  kvJahr + " AND kv_1_nummer = " + kvNummer

    const kvTeil = await db.get(query_max_kvTeil)

    if (!kvTeil)
      return -1
    else
      return kvTeil.max_kvTeil    
}

module.exports = db;









