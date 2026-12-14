// Modules to control application life and create native browser window
const {app, BrowserWindow, ipcMain, webContents, globalShortcut} = require('electron');
// Phase 1 compatibility bridge. Replace renderer remote calls with IPC in Phase 2.
const remoteMain = require('@electron/remote/main');
remoteMain.initialize();
// Temporary legacy compatibility: enable before renderer scripts execute.
// Exclude remote web content (such as the Google Contacts window).
app.on('web-contents-created', (_event, contents) => {
  const prefs = contents.getLastWebPreferences();
  if (prefs && prefs.nodeIntegration === true && prefs.sandbox === false) {
    remoteMain.enable(contents);
  }
});

const { dialog } = require('electron')
const path = require('path');
const { create } = require('domain');
var fs = require('fs');

const window = require('electron').BrowserWindow;

global.sharedObject = {prop1: process.argv}

const C_SHOW_DEV_TOOLS = !app.isPackaged && process.env.AUFTRAGSTOOL_DEVTOOLS === '1';

let mainWindows = new Set()

let mainWindow
let mainWindow2
let kollektionWindow
let materialWindow
let contactWindow
let kundenWindow
let kundenWindowPopout
let documentWindow
let offertWindow
let offertPreviewWindow
let offertZuschnittWindow
let offertExcelWindow
let projektWindow
let projektPreviewWindow

let attachmentWindow
let document_addPosWindow

function createWindow () 
{
  // Create the browser window.
  mainWindow = new BrowserWindow({
    width: 2560,
    height: 1080,
    frame: false,
    resizable: true,
    icon: path.join(__dirname, './src/images/appLogo.ico'),
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false, // Temporary legacy renderer compatibility
      sandbox: false, // Temporary legacy compatibility
      preload: path.join(__dirname, 'preload.js')
    }
  })

  mainWindow.removeMenu();
  // and load the index.html of the app.
  mainWindow.loadFile(
    path.join(__dirname, 'index.html')
  ).catch(err => {
      console.error('HTML LOAD FAILED:', err);
  });

  // // Open the DevTools.
  // if (C_SHOW_DEV_TOOLS)
  // {
  //   mainWindow.webContents.openDevTools()
  //   //mainWindow2.webContents.openDevTools()
  // }

  mainWindow.webContents.openDevTools({ mode: 'detach' });

  mainWindow.webContents.on(
      'did-fail-load',
      (event, errorCode, errorDescription, validatedURL) => {
          console.error(
              'PAGE LOAD FAILED:',
              errorCode,
              errorDescription,
              validatedURL
          );
      }
  );

  mainWindow.webContents.on(
      'render-process-gone',
      (event, details) => {
          console.error('RENDERER CRASHED:', details);
      }
  );

  mainWindow.webContents.on(
      'console-message',
      (details) => {
          console.log('RENDERER:', details.message);
      }
  );

  //mainWindows.add(mainWindow)


  /*ProjektBearbeiten Window *********************************************************************/
  projektWindow = new BrowserWindow({frame: false,
    width: 1200,
    height: 690,
    resizable: true,
    frame: false,
    backgroundColor: '#312450',
    show: false,
    //icon: path.join(__dirname, 'assets/icons/png/64x64.png'),
    parent: mainWindow,
    webPreferences: {
      nodeIntegration: true
    ,
      contextIsolation: false, // Temporary legacy renderer compatibility
      sandbox: false,}
  })

  //mainWindow.loadFile(path.join(__dirname, 'index.html'))

  const fs = require('node:fs');

  const projektPath = path.join(
    __dirname,
    'src',
    'components',
    'windows',
    'projektWindow.html'
  );

  console.log('PROJEKT HTML EXISTS:', fs.existsSync(projektPath));

  projektWindow.loadFile(projektPath).catch(console.error);

  // projektWindow.loadFile(path.join(__dirname, 'src', 'components', 'windows', 'projektWindow.html')).catch(err => {
  //     console.error('HTML LOAD FAILED:', err);
  // });

  projektWindow.removeMenu();

  // projektWindow.webContents.openDevTools({
  //   mode: 'detach'
  // });

  if (C_SHOW_DEV_TOOLS)
    projektWindow.webContents.openDevTools();
  
  projektWindow.on('close', function(e)
  {  
    e.preventDefault();
    projektWindow.hide();  
    
    mainWindow.focus();
    mainWindow.webContents.focus();    
  });
  /*ProjektBearbeiten Window *********************************************************************/

  /* Mainwindow2 Window *********************************************************************/
  mainWindow2 = new BrowserWindow({
    width: 1900,
    height: 950,
    frame: false,
    resizable: true,
    show: false,
    parent: mainWindow,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false, // Temporary legacy renderer compatibility
      sandbox: false,  // ganz wichtig für den Zugriff auf die node_modules im renderer.js
      // preload: path.join(__dirname, 'preload.js'),
      // contextIsolation: false, // Temporary: legacy renderer requires direct Node access
      sandbox: false
    }
  })
  
  mainWindow2.loadFile('./index.html');
  mainWindow2.removeMenu()

  if (C_SHOW_DEV_TOOLS)
    mainWindow2.webContents.openDevTools();
  
  mainWindow2.on('close', function(e)
  {  
    e.preventDefault();
    mainWindow2.hide();  
    
    mainWindow.focus();
    mainWindow.webContents.focus();    
  });
  /* Mainwindow2 Window *********************************************************************/

  /*BearbeitenOffert Window *********************************************************************/
  offertWindow = new BrowserWindow({frame: false,
    width: 1800,
    height: 950,
    resizable: true,
    frame: true,
    backgroundColor: '#312450',
    show: false,
    //icon: path.join(__dirname, 'assets/icons/png/64x64.png'),
    parent: mainWindow,
    webPreferences: {
      nodeIntegration: true
    ,
      contextIsolation: false, // Temporary legacy renderer compatibility
      sandbox: false,}
  })

  offertWindow.loadFile('./src/components/windows/offertWindow.html');
  offertWindow.removeMenu();

  if (C_SHOW_DEV_TOOLS)
    offertWindow.webContents.openDevTools();
  
  offertWindow.on('close', function(e)
  {  
    e.preventDefault();
    offertWindow.hide();  
    
    mainWindow.focus();
    mainWindow.webContents.focus();    
  });
  /*BearbeitenOffert Window *********************************************************************/

  /*Offertvorschau Window *********************************************************************/
  offertPreviewWindow = new BrowserWindow({frame: false,
    width: 1800,
    height: 950,
    resizable: true,
    frame: true,
    backgroundColor: '#312450',
    show: false,
    //icon: path.join(__dirname, 'assets/icons/png/64x64.png'),
    parent: mainWindow,
    webPreferences: {
      nodeIntegration: true
    ,
      contextIsolation: false, // Temporary legacy renderer compatibility
      sandbox: false,}
  })

  offertPreviewWindow.loadFile('./src/components/windows/offertePreview2.html');
  //offertPreviewWindow.loadFile('./src/components/windows/print1.pdf');
  offertPreviewWindow.removeMenu();

  if (C_SHOW_DEV_TOOLS)
    offertPreviewWindow.webContents.openDevTools();
  
  offertPreviewWindow.on('close', function(e)
  {  
    e.preventDefault();
    offertPreviewWindow.hide();  
    
    mainWindow.focus();
    mainWindow.webContents.focus();    
  });
  /*Offertvorschau Window *********************************************************************/


    /*Projektdruckvorschau Window *********************************************************************/
    projektPreviewWindow = new BrowserWindow({frame: false,
      width: 1800,
      height: 950,
      resizable: true,
      frame: true,
      backgroundColor: '#312450',
      show: false,
      //icon: path.join(__dirname, 'assets/icons/png/64x64.png'),
      parent: mainWindow,
      webPreferences: {
        nodeIntegration: true
      ,
      contextIsolation: false, // Temporary legacy renderer compatibility
      sandbox: false,}
    })
  
    projektPreviewWindow.loadFile('./src/components/windows/projektDruckvorschau.html');    
    projektPreviewWindow.removeMenu();
  
    if (C_SHOW_DEV_TOOLS)
      projektPreviewWindow.webContents.openDevTools();
    
    projektPreviewWindow.on('close', function(e)
    {  
      e.preventDefault();
      projektPreviewWindow.hide();  
      
      mainWindow.focus();
      mainWindow.webContents.focus();    
    });
    /*Projektdruckvorschau Window *********************************************************************/

  /*OffertZuschnitt Window *********************************************************************/
  offertZuschnittWindow = new BrowserWindow({frame: false,
    width: 1800,
    height: 950,
    resizable: true,
    frame: false,
    backgroundColor: '#312450',
    show: false,
    //icon: path.join(__dirname, 'assets/icons/png/64x64.png'),
    parent: mainWindow,
    skipTaskbar: true,
    webPreferences: {
      nodeIntegration: true
    ,
      contextIsolation: false, // Temporary legacy renderer compatibility
      sandbox: false,}
  })

  offertZuschnittWindow.loadFile('./src/components/windows/offertZuschnitt.html');
  offertZuschnittWindow.removeMenu();

  if (C_SHOW_DEV_TOOLS)
    offertZuschnittWindow.webContents.openDevTools();
  
  offertZuschnittWindow.on('close', function(e)
  {  
    e.preventDefault();
    offertZuschnittWindow.hide();  
    
    mainWindow.focus();
    mainWindow.webContents.focus();    
  });
  /*OffertZuschnitt Window *********************************************************************/

  /*OffertExcel Window *********************************************************************/
  offertExcelWindow = new BrowserWindow({frame: false,
    width: 1800,
    height: 950,
    resizable: true,
    frame: true,
    backgroundColor: '#312450',
    show: false,
    //icon: path.join(__dirname, 'assets/icons/png/64x64.png'),
    parent: mainWindow,
    webPreferences: {
      nodeIntegration: true
    ,
      contextIsolation: false, // Temporary legacy renderer compatibility
      sandbox: false,}
  })

  //offertExcelWindow.loadFile('./src/templates/KV20.xlsx');
  // offertExcelWindow.loadFile('./src/components/windows/test.xlsx');
  
  // offertExcelWindow.removeMenu();

  // if (C_SHOW_DEV_TOOLS)
  //   offertExcelWindow.webContents.openDevTools();
  
  // offertExcelWindow.on('close', function(e)
  // {  
  //   e.preventDefault();
  //   offertExcelWindow.hide();  
    
  //   mainWindow.focus();
  //   mainWindow.webContents.focus();    
  // });
  /*OffertExcel Window *********************************************************************/

  /*BearbeiteKunde PopoutWindow *********************************************************************/
  kundenWindowPopout = new BrowserWindow({frame: false,
    width: 1500,
    height: 950,
    //minWidth: 1800,
    //minHeight: 900,
    resizable: true,
    frame: true,
    backgroundColor: '#312450',
    show: false,
    //icon: path.join(__dirname, 'assets/icons/png/64x64.png'),
    parent: mainWindow,
    webPreferences: {
      nodeIntegration: true
    ,
      contextIsolation: false, // Temporary legacy renderer compatibility
      sandbox: false,}
  })

  kundenWindowPopout.loadFile('./src/components/popouts/kundenWindowPopout.html');
  kundenWindowPopout.removeMenu();

  if (C_SHOW_DEV_TOOLS)
  kundenWindowPopout.webContents.openDevTools();
  //materialWindow.show();

  // for closing with default Windows UI (when its shown)
  kundenWindowPopout.on('close', function(e)
  {  
    e.preventDefault();
    kundenWindowPopout.hide();  
    
    mainWindow.focus();
    mainWindow.webContents.focus();    
  });
  /*BearbeiteKunde PopoutWindow *********************************************************************/

  /*BearbeiteKunde Window *********************************************************************/
  kundenWindow = new BrowserWindow({frame: false,
    width: 1500,
    height: 950,
    //minWidth: 1800,
    //minHeight: 900,
    resizable: true,
    frame: true,
    backgroundColor: '#312450',
    show: false,
    //icon: path.join(__dirname, 'assets/icons/png/64x64.png'),
    parent: mainWindow,
    webPreferences: {
      nodeIntegration: true
    ,
      contextIsolation: false, // Temporary legacy renderer compatibility
      sandbox: false,}
  })

  kundenWindow.loadFile('./src/components/windows/kundenWindow.html');
  kundenWindow.removeMenu();

  if (C_SHOW_DEV_TOOLS)
  kundenWindow.webContents.openDevTools();
  //materialWindow.show();

  // for closing with default Windows UI (when its shown)
  kundenWindow.on('close', function(e)
  {  
    e.preventDefault();
    kundenWindow.hide();  
    
    mainWindow.focus();
    mainWindow.webContents.focus();    
  });
  /*BearbeiteKunde Window *********************************************************************/


  /*BearbeitenKollektion Window *********************************************************************/
  kollektionWindow = new BrowserWindow({frame: false,
    width: 1600,
    height: 950,
    //minWidth: 1800,
    //minHeight: 900,
    resizable: true,
    frame: true,
    backgroundColor: '#312450',
    show: false,
    //icon: path.join(__dirname, 'assets/icons/png/64x64.png'),
    parent: mainWindow,
    webPreferences: {
      nodeIntegration: true
    ,
      contextIsolation: false, // Temporary legacy renderer compatibility
      sandbox: false,}
  })

  kollektionWindow.loadFile('./src/components/windows/kollektionWindow.html');
  kollektionWindow.removeMenu();

  if (C_SHOW_DEV_TOOLS)
    kollektionWindow.webContents.openDevTools();

  // for closing with default Windows UI (when its shown)
  kollektionWindow.on('close', function(e)
  {  
    e.preventDefault();
    kollektionWindow.hide();  
    
    mainWindow.focus();
    mainWindow.webContents.focus();    
  });
  /*BearbeitenKollektion Window *********************************************************************/



  /*BearbeiteMaterial Window *********************************************************************/
  materialWindow = new BrowserWindow({frame: false,
    width: 1600,
    height: 950,
    //minWidth: 1800,
    //minHeight: 900,
    resizable: true,
    frame: true,
    backgroundColor: '#312450',
    show: false,
    //icon: path.join(__dirname, 'assets/icons/png/64x64.png'),
    parent: mainWindow,
    webPreferences: {
      nodeIntegration: true
    ,
      contextIsolation: false, // Temporary legacy renderer compatibility
      sandbox: false,}
  })

  materialWindow.loadFile('./src/components/windows/materialWindow.html');
  materialWindow.removeMenu();

  if (C_SHOW_DEV_TOOLS)
    materialWindow.webContents.openDevTools();
  //materialWindow.show();

  // for closing with default Windows UI (when its shown)
  materialWindow.on('close', function(e)
  {  
    e.preventDefault();
    materialWindow.hide();  
    
    mainWindow.focus();
    mainWindow.webContents.focus();    
  });
  /*BearbeiteMaterial Window *********************************************************************/

  /*BearbeiteDokument Window *********************************************************************/
  documentWindow = new BrowserWindow({frame: false,
    width: 1600,
    height: 950,
    //minWidth: 1800,
    //minHeight: 900,
    resizable: true,
    frame: true,
    backgroundColor: '#312450',
    show: false,
    //icon: path.join(__dirname, 'assets/icons/png/64x64.png'),
    parent: mainWindow,
    webPreferences: {
      nodeIntegration: true
    ,
      contextIsolation: false, // Temporary legacy renderer compatibility
      sandbox: false,}
  })

  documentWindow.loadFile('./src/components/windows/dokumentWindow.html');
  documentWindow.removeMenu();

  if (C_SHOW_DEV_TOOLS)
    documentWindow.webContents.openDevTools();
  

  // for closing with default Windows UI (when its shown)
  documentWindow.on('close', function(e)
  {  
    e.preventDefault();
    documentWindow.hide();  
    
    mainWindow.focus();
    mainWindow.webContents.focus();    
  });
  /*BearbeiteMaterial Window *********************************************************************/

  /*BearbeiteKontakte Window *********************************************************************/
  contactWindow = new BrowserWindow({frame: false,
    width: 1200,
    height: 880,
    //minWidth: 1800,
    //minHeight: 900,
    resizable: true,
    frame: true,
    backgroundColor: '#312450',
    show: false,
    //icon: path.join(__dirname, 'assets/icons/png/64x64.png'),
    parent: mainWindow,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  })

  if (C_SHOW_DEV_TOOLS) contactWindow.webContents.openDevTools();
  //contactWindow.loadFile('./src/components/windows/materialWindow.html');
  contactWindow.loadURL('https://contacts.google.com')
  contactWindow.removeMenu();

  // for closing with default Windows UI (when its shown)
  contactWindow.on('close', function(e)
  {  
    e.preventDefault();
    contactWindow.hide();  
    
    mainWindow.focus();
    mainWindow.webContents.focus();    
  });
  /*BearbeiteKontakte Window *********************************************************************/
  


  /*Attachment Window *********************************************************************/
  attachmentWindow = new BrowserWindow({frame: false,
    width: 1200,
    height: 880,
    //minWidth: 1800,
    //minHeight: 900,
    resizable: true,
    frame: true,
    backgroundColor: '#312450',
    show: false,
    //icon: path.join(__dirname, 'assets/icons/png/64x64.png'),
    parent: mainWindow,
    webPreferences: {
      plugins: true,
      nodeIntegration: true
    ,
      contextIsolation: false, // Temporary legacy renderer compatibility
      sandbox: false,}
  })

  if (C_SHOW_DEV_TOOLS)  
    attachmentWindow.webContents.openDevTools();
    
  attachmentWindow.loadFile('./src/components/windows/attachmentWindow.html');
  attachmentWindow.removeMenu();

  // for closing with default Windows UI (when its shown)
  attachmentWindow.on('close', function(e)
  {  
    e.preventDefault();
    attachmentWindow.hide();  
    
    mainWindow.focus();
    mainWindow.webContents.focus();    
  });

  /*Attachment Window *********************************************************************/

  /*Dokument - Add Position Window *********************************************************************/
 document_addPosWindow = new BrowserWindow({frame: false,
  width: 1200,
  height: 880,
  //minWidth: 1800,
  //minHeight: 900,
  resizable: true,
  frame: true,
  backgroundColor: '#312450',
  show: false,
  //icon: path.join(__dirname, 'assets/icons/png/64x64.png'),
  parent: mainWindow,
  webPreferences: {
    plugins: true,
    nodeIntegration: true
  ,
      contextIsolation: false, // Temporary legacy renderer compatibility
      sandbox: false,}
})

if (C_SHOW_DEV_TOOLS)  
  document_addPosWindow.webContents.openDevTools();
  
document_addPosWindow.loadFile('./src/components/windows/dokument_addPosWindow.html');
document_addPosWindow.removeMenu();

// for closing with default Windows UI (when its shown)
document_addPosWindow.on('close', function(e)
{  
  e.preventDefault();
  document_addPosWindow.hide();  
  
  mainWindow.focus();
  mainWindow.webContents.focus();    
});

/*Dokument - Add Position Window *********************************************************************/







  /********************************************************************************************************************************************/
  /*                                                                                                                                          */
  /*                        IPC Eventhandling                                                                                                 */
  /*                                                                                                                                          */                                      
  /********************************************************************************************************************************************/

  //const { app, BrowserWindow, ipcMain } = require('electron');
  const { execFile } = require('child_process');

  ipcMain.handle('open-chrome', async (event, url) => {
      execFile(
          'cmd.exe',
          ['/c', 'start', '', 'chrome', url],
          (error) => {
              if (error) {
                  console.error('Could not open Chrome:', error);
              }
          }
      );
  });

  ipcMain.on('show-loadingAnimation', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on --- show-loadingAnimation: ' + arg);
    
    event.sender.send('show-loadingAnimation','') 
  });

  ipcMain.on('show-devTools-index',  (event, arg) => 
  {
    console.log('main-js -- ipcMain.on -- show-devTools-index');
    
    mainWindow.webContents.openDevTools()
  });

  ipcMain.on('hide-devTools-index',  (event, arg) => 
  {
    console.log('main-js -- ipcMain.on -- hide-devTools-index');
    
    //mainWindow.webContents.open
  });  

  ipcMain.on('get-file-from-filedialog',  (event, arg) => 
  {
    console.log('main-js -- ipcMain.on -- get-file-from-filedialog');
    
    mainWindow.webContents.send('read-file',arg);
    event.sender.send('read-file', arg);       
  });

  ipcMain.on('projektWindow-drawTable',  (event, arg) => 
  {
    console.log('main-js -- ipcMain.on -- draw-table Projekte - arg: UID: ' + arg);

    projektWindow.hide();
    mainWindow.webContents.send('draw-table-projekte',arg);
    event.sender.send('draw-table-projekte', arg);           
  });

  ipcMain.on('offertWindow-drawTable',  (event, arg) => 
  {
    console.log('main-js -- ipcMain.on -- draw-table Offerte - arg: UID: ' + arg);

    offertWindow.hide();
    mainWindow.webContents.send('draw-table-offerte',arg);
    event.sender.send('draw-table-offerte', arg);           
  });

  ipcMain.on('kollektionWindow-drawTable',  (event, arg) => 
  {
    console.log('main-js -- ipcMain.on -- draw-table Kollektion');

    kollektionWindow.hide();
    mainWindow.webContents.send('draw-table-kollektion',arg);
    event.sender.send('draw-table-kollektion', arg);       
  });

  ipcMain.on('materielWindow-drawTable',  (event, arg) => 
  {
    console.log('main-js -- ipcMain.on -- draw-table Material');

    materialWindow.hide();
    mainWindow.webContents.send('draw-table',arg);
    event.sender.send('draw-table', arg);       
  });
  
  ipcMain.on('dokumentWindow-drawTable',  (event, arg) => 
  {
    console.log('main-js -- ipcMain.on -- draw-table Dokumente');

    documentWindow.hide()
    mainWindow.webContents.send('draw-table-dokumente',arg);
    event.sender.send('draw-table-dokumente', arg);       
  });  
  
  ipcMain.on('dokument_addPosWindow-drawTable',  (event, arg) => 
  {
    console.log('main-js -- ipcMain.on -- dokument_addPosWindow-drawTable');
    console.log('arg: ' + arg)

    document_addPosWindow.hide()
    mainWindow.webContents.send('draw-table-dokumente',arg);
    event.sender.send('draw-table-dokumente', arg);  
    // mainWindow.webContents.send('draw-table-dokument-positionen',arg);
    // event.sender.send('draw-table', arg);       
  });    
  
  ipcMain.on('open-kunden-popoutWindow', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on --- open-kunden-popoutWindow [arg]: ' + arg);
    
    kundenWindowPopout.show();    
  });

  ipcMain.on('open-kunden-window', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on --- open-kunden-window [arg]: ' + arg);
    
    kundenWindow.show();    
  });

  ipcMain.on('open-kollektion-window', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on --- open-kollektion-window [arg]: ' + arg);
    
    kollektionWindow.show();    
  });

  ipcMain.on('open-material-window', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on --- open-material-window [arg]: ' + arg);
    
    materialWindow.show();    
  });

  ipcMain.on('open-offert-window', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on --- open-offert-window [arg]: ' + arg);
    
    offertWindow.show();    
  });  

  ipcMain.on('open-projekt-window', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on --- open-projekt-window [arg]: ' + arg);
    
    projektWindow.show();       
  });  

  ipcMain.on('show-termin', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on --- show-termin [arg]: ' + arg[0] + ' ' + arg[1] + ' ' + arg[2]);
    
    if (arg[0] == 0)
    {
       var newWindow = createNewMainWindow(arg, "protokoll")   
    }
    else
    {
       if (arg[0] == 1)
       {
          var newWindow = createNewMainWindow(arg, "termin")   
       }
       else
       {
          var newWindow = createNewMainWindow(arg, "termin-archiv")   
       }
       
    }

    
    console.log('newWindow id: ' + newWindow.id)
  });  

  ipcMain.on('show-project', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on --- show-project [arg]: ' + arg[0] + ' ' + arg[1]);
        
    var newWindow = createNewMainWindow(arg, "projekt")   
    console.log('newWindow id: ' + newWindow.id)
  });  

  ipcMain.on('show-offert', (event, arg) => 
    {
      console.log('main.js -- ipcMain.on --- show-offert [arg]: ' + arg[0] + ' ' + arg[1]);
          
      var newWindow = createNewMainWindow(arg, "offert")   
      console.log('newWindow id: ' + newWindow.id)
  });    

  ipcMain.on('show-aquise', (event, arg) => 
    {
      console.log('main.js -- ipcMain.on --- show-aquise [arg]: ' + arg[0] + ' ' + arg[1]);
          
      var newWindow = createNewMainWindow(arg, "aquise")   
      console.log('newWindow id: ' + newWindow.id)
  });      

  ipcMain.on('show-divKunden', (event, arg) => 
    {
      console.log('main.js -- ipcMain.on --- show-divKunden [arg]: ' + arg[0] + ' ' + arg[1]);
          
      var newWindow = createNewMainWindow(arg, "divKunden")   
      console.log('newWindow id: ' + newWindow.id)
  });  


  ipcMain.on('open-projekt-preview-window', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on --- open-projekt-preview-window [arg]: ' + arg);
    
    projektPreviewWindow.show();    
  });  


  ipcMain.on('open-preview-offert-window', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on --- open-preview-offert-window [arg]: ' + arg);
    
    offertPreviewWindow.show();    
  });  

  ipcMain.on('open-offert-zuschnitt-window', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on --- open-offert-zuschnitt-window [arg]: ' + arg);
    
    offertZuschnittWindow.show();    
  });    

  ipcMain.on('open-offert-excel-window', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on --- open-offert-excel-window [arg]: ' + arg);
    
    offertExcelWindow.show();    
  });   

  ipcMain.on('create-pdf-offert', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on ---  create-pdf-offert[arg]: ' + arg);
    
    offertPreviewWindow.webContents.send('create-pdf-offert', arg);
    //event.sender.send('create-pdf-offert', arg);    
  });  
 
  ipcMain.on('enable-input-controls', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on --- enable-input-controls [arg]: ' + arg);
    
    kundenWindow.webContents.send('enable-input-controls', arg)
    event.sender.send('enable-input-controls', ''); 
  });
  

  ipcMain.on('open-contact-window', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on --- open-contact-window [arg]: ' + arg);
    
    kundenWindow.show();    
  });

  ipcMain.on('open-document-window', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on --- open-document-window [arg]: ' + arg);
    
    documentWindow.show();    
  });  

  ipcMain.on('open-attachment-window', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on --- open-attachment-window [arg]: ' + arg);
    
    attachmentWindow.show();    
  });  

  ipcMain.on('open-document-position-window', (event, arg) => 
  {
    console.log('main.js -- ipcMain.on --- open-document-position-window [arg]: ' + arg);
    
    document_addPosWindow.show();    
  });    

  ipcMain.on('empty-fields-kollektion-window', (event, arg) => 
  {    
    console.log('main.js -- ipcMain.on -- request empty-fields-kollektion-window');
    
    kollektionWindow.webContents.send('empty-input-fields-kollektion', '');
    event.sender.send('empty-input-fields-kollektion', '');    
  });     

  ipcMain.on('empty-fields-material-window', (event, arg) => 
  {    
    console.log('main.js -- ipcMain.on -- request empty-fields-material-window');
    
    materialWindow.webContents.send('empty-input-fields', '');
    event.sender.send('empty-input-fields', '');    
  });     

  ipcMain.on('empty-fields-projekt-window', (event, arg) => 
  {    
    console.log('main.js -- ipcMain.on -- request empty-fields-projekt-window');
    
    projektWindow.webContents.send('empty-input-fields-projekt', '');
    event.sender.send('empty-input-fields-projekt', '');    
  });


  ipcMain.on('empty-fields-offert-window', (event, arg) => 
  {    
    console.log('main.js -- ipcMain.on -- request empty-fields-offert-window');
    
    offertWindow.webContents.send('empty-input-fields-offert', '');
    event.sender.send('empty-input-fields-offert', '');    
  });

  ipcMain.on('empty-fields-offert-window-variant', (event, arg) => 
  {    
    console.log('main.js -- ipcMain.on -- request empty-fields-offert-window-variant');
    
    offertWindow.webContents.send('empty-input-fields-offert-variant', arg);
    event.sender.send('empty-input-fields-offert-variant', arg);    
  });

  ipcMain.on('fill-preview-offert-window', (event, arg) => 
  {    
    console.log('main.js -- ipcMain.on -- request fill-preview-offert-window', arg);
    
    offertPreviewWindow.webContents.send('fill-preview-offert-window', arg);
    event.sender.send('fill-preview-offert-window', arg);    
  });

  ipcMain.on('fill-edit-offert-window', (event, arg) => 
  {    
    console.log('main.js -- ipcMain.on -- request fill-edit-offert-window', arg);
    
    offertWindow.webContents.send('fill-edit-offert-window', arg);
    event.sender.send('fill-edit-offert-window', arg);    
  });  

  ipcMain.on('fill-offert-zuschnitt-window', (event, arg) => 
  {    
    console.log('main.js -- ipcMain.on -- request fill-offert-zuschnitt-window', arg);
    
    offertZuschnittWindow.webContents.send('fill-offert-zuschnitt-window', arg);
    event.sender.send('fill-offert-zuschnitt-window', arg);    
  });

  ipcMain.on('fill-edit-offert-window-sum', (event, arg) => 
  {    
    console.log('main.js -- ipcMain.on -- request fill-edit-offert-window-sum', arg);
    
    offertWindow.webContents.send('fill-edit-offert-window-sum', arg);
    event.sender.send('fill-edit-offert-window-sum', arg);    
  });  

  ipcMain.on('empty-fields-kunde-window', (event, arg) => 
  {    
    console.log('main.js -- ipcMain.on -- request empty-fields-kunde-window');
    
    kundenWindow.webContents.send('empty-input-fields-kunde', '');
    event.sender.send('empty-input-fields-kunde', '');    
  });  

  ipcMain.on('empty-fields-document-window', (event, arg) => 
  {    
    console.log('main.js -- ipcMain.on -- request empty-fields-document-window');
    
    documentWindow.webContents.send('empty-input-fields-dokument', '');
    event.sender.send('empty-input-fields-dokument', '');    
  });  

  ipcMain.on('empty-fields-document-position-window', (event, arg) => 
  {    
    console.log('main.js -- ipcMain.on -- request empty-fields-document-position-window');
    
    document_addPosWindow.webContents.send('empty-input-fields-dokument-position', arg);
    event.sender.send('empty-input-fields-dokument-position', arg);    
  });    

  ipcMain.on('send-data-to-kollektion-window', (event, arg) => 
  {    
    console.log('main.js -- ipcMain.on -- request send-data-to-kollektion-window');
    
    kollektionWindow.webContents.send('fill-input-fields-kollektion', arg);
    event.sender.send('fill-input-fields-kollektion', arg);    
  });   

  ipcMain.on('send-data-to-material-window', (event, arg) => 
  {    
    console.log('main.js -- ipcMain.on -- request send-data-to-material-window');
    
    materialWindow.webContents.send('fill-input-fields', arg);
    event.sender.send('fill-input-fields', arg);    
  });   

  ipcMain.on('send-data-to-kunde-window', (event, arg) => 
  {    
    console.log('main.js -- ipcMain.on -- request send-data-to-kunde-window');
    console.log('arg: ' + arg);
    
    kundenWindow.webContents.send('fill-input-fields-kunde', arg);
    event.sender.send('fill-input-fields-kunde', arg);    
  });    

  ipcMain.on('send-data-to-document-window', (event, arg) => 
  {    
    console.log('main.js -- ipcMain.on -- request send-data-to-document-window');
    console.log('arg: ' + arg);
    
    documentWindow.webContents.send('fill-input-fields-dokument', arg);
    event.sender.send('fill-input-fields-dokument', arg);    
  });      

  ipcMain.on('send-data-to-attachment-window', (event, arg) => 
  {    
    console.log('main.js -- ipcMain.on -- request send-data-to-attachment-window');
    console.log('arg: ' + arg);
    
    attachmentWindow.webContents.send('open-blob-file', arg);
    event.sender.send('open-blob-file', arg);    
  });      
  
  ipcMain.on('send-data-to-document-position-window', (event, arg) => 
  {    
    console.log('main.js -- ipcMain.on -- request send-data-to-document-position-window');
    console.log('arg: ' + arg);
    
    document_addPosWindow.webContents.send('fill-input-fields-dokument-posiiton', arg);
    event.sender.send('fill-input-fields-dokument-posiiton', arg);    
  });        

  ipcMain.on('close-projekt-window', (event, arg) => 
  {      
    let focusedWindow = window.getFocusedWindow();
  
    focusedWindow.hide();          
    //materialWindow.hide()

    mainWindow.focus();
    mainWindow.webContents.focus();
  });

  ipcMain.on('close-offert-window', (event, arg) => 
  {      
    let focusedWindow = window.getFocusedWindow();
  
    focusedWindow.hide();          
    //materialWindow.hide()

    mainWindow.focus();
    mainWindow.webContents.focus();
  });

  ipcMain.on('close-offert-zuschnitt-window', (event, arg) => 
  {        
    console.log('close-offert-zuschnitt-window')

    let focusedWindow = window.getFocusedWindow()
    focusedWindow.hide();

    mainWindow.focus();
    mainWindow.webContents.focus();    
  });
  
  ipcMain.on('close-kollektion-window', (event, arg) => 
  {      
    let focusedWindow = window.getFocusedWindow();
  
    focusedWindow.hide();          
    //materialWindow.hide()

    mainWindow.focus();
    mainWindow.webContents.focus();
  });


  // for closing with user defined button
  ipcMain.on('close-material-window', (event, arg) => 
  {      
    let focusedWindow = window.getFocusedWindow();
  
    focusedWindow.hide();          
    //materialWindow.hide()

    mainWindow.focus();
    mainWindow.webContents.focus();
  });

  
  ipcMain.on('close-kunde-window', (event, arg) => 
  {      
    let focusedWindow = window.getFocusedWindow();
  
    focusedWindow.hide();          
    //materialWindow.hide()

    mainWindow.focus();
    mainWindow.webContents.focus();

    mainWindow.webContents.send('show-Overlay',arg);
    event.sender.send('show-Overlay', arg);    

    mainWindow.webContents.send('draw-table-kunden',arg);
    event.sender.send('draw-table-kunden', arg);    
  });

  

  ipcMain.on('close-dokument-window', (event, arg) => 
  {      
    let focusedWindow = window.getFocusedWindow();
  
    focusedWindow.hide();          
    //materialWindow.hide()

    mainWindow.focus();
    mainWindow.webContents.focus();
  });

  // createNewMainWindow(0, "termin") 

 } // function createWindow

function createNewMainWindow(arg, shownModule="")
{
  mainWindow2 = new BrowserWindow({
    width: 1900,
    height: 950,
    frame: false,
    resizable: true,
    show: true,
    //parent: mainWindow,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false, // Temporary legacy renderer compatibility
      sandbox: false,  // ganz wichtig für den Zugriff auf die node_modules im renderer.js
      // preload: path.join(__dirname, 'preload.js'),
      // contextIsolation: false, // Temporary: legacy renderer requires direct Node access
      sandbox: false
    }
  })
  
  global.sharedObject.prop1 = []

  mainWindow2.loadFile('./index.html');
  mainWindow2.removeMenu()

  if (C_SHOW_DEV_TOOLS)
    mainWindow2.webContents.openDevTools();

  webContentsString = ""
  switch(shownModule)
  {
    case "termin": webContentsString = 'show-termin-nw'
      break

    case "termin-archiv": webContentsString = 'show-termin-archiv-nw'
      break      

    case "protokoll": webContentsString = 'show-protokoll-nw'
      break

    case "projekt": webContentsString = 'show-project-nw'
      break

    case "offert": webContentsString = 'show-offert-nw'
      break

    case "aquise": webContentsString = 'show-aquise-nw'
      break      

    case "divKunden": webContentsString = 'show-divKunden-nw'
      break
  }

    setTimeout(function() 
    {
      mainWindow2.webContents.send(webContentsString,arg);
      console.log('webContents send ' + webContentsString + ': ' + arg)

    },5000)

  mainWindows.add(mainWindow2)
  
  return mainWindow2
}


// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {

  // Removed obsolete allowRendererProcessReuse setting; rebuild sqlite3 for Electron instead. 
  app.commandLine.appendSwitch('js-flags', '--max-old-space-size=8192');  
  
  createWindow()  
  
  app.on('activate', function () {
    // On macOS it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })

  /*
  /* SHORTCUTS
  */

  globalShortcut.register('CommandOrControl+Shift+A', (event) => 
  {  
    console.log('SHORTCUT --> CommandOrControl + Shift + A')
    
    offertWindow.webContents.send('add-offert-pos-arbeit', [])
  })  

  globalShortcut.register('CommandOrControl+Shift+P', (event) => 
  {  
    console.log('SHORTCUT --> CommandOrControl + Shift + P')
    
    offertWindow.webContents.send('add-offert-pos-pauschale', [])
  })    

  globalShortcut.register('CommandOrControl+Shift+M', (event) => 
  {  
    console.log('SHORTCUT --> CommandOrControl + Shift + M')
    
    offertWindow.webContents.send('add-offert-pos-material', [])        
  })    

})

// Quit when all windows are closed.
app.on('window-all-closed', function () {
  // On macOS it is common for applications and their menu bar
  // to stay active until the user quits explicitly with Cmd + Q
  if (process.platform !== 'darwin') app.quit()
})

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and require them here.










