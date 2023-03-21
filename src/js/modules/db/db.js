
const path = require('path');
const sqlite = require('sqlite3').verbose();

//              ///
//      _DEV_     ///
//              ///
const dbPath = path.resolve(__dirname, '../../../../auftraege.db');
//              ///
//      _BUILD_   ///
//              ///
//const dbPath = path.resolve(__dirname, '../../../../../auftraege.db');

console.log('dbPath: ' + dbPath);



connectToDB = function () {

    var db = new sqlite.Database(dbPath, (err) => 
    {
        if (err) 
        {
    
          console.log('FEHLER bei der Verbindung mit der Datenbank... Bitte Pfad überprüfen: ' + dbPath)
    
          return console.error(err.message);
        }
      
        console.log('ERFOLGREICH mit der Datenbank verbunden!');
      });

      return db;

};
module.exports  = connectToDB;







