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

db.addOffertPositionen = async function(sql)
{
    return new Promise (async function(resolve,reject)
    {
        await db.run(sql)            
        //alert('Positionen erstellt')
        
        resolve(1)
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

// any kind of other function ...

// and then export your module

module.exports = db;









