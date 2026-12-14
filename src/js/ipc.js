const {ipcRenderer} = require('electron')
const electron = require('electron')
const ipc = electron.ipcRenderer

window.ipc = window.ipc || {},
function(n) {
    ipc.messaging = {

      sendOpenMaterialWindowEvent: function() {
        console.log('ipc send open-material-window');
        ipcRenderer.send('open-material-window', '')
      },

      sendOpenMaterialContactEvent: function() {
        console.log('ipc send open-contact-window');
        ipcRenderer.send('open-contact-window', '')
      },      

      sendCloseProjektWindowEvent: function() {
        console.log('ipc send close-projekt-window');
        ipcRenderer.send('close-projekt-window', '')
      },

      sendCloseOffertWindowEvent: function() {
        console.log('ipc send close-offert-window');
        ipcRenderer.send('close-offert-window', '')
      },

      sendCloseOffertZuschnittWindowEvent: function() {
        console.log('ipc send close-offert-zuschnitt-window');
        ipcRenderer.send('close-offert-zuschnitt-window', '')
      },      

      sendCloseKollektionWindowEvent: function() {
        console.log('ipc send close-kollektion-window');
        ipcRenderer.send('close-kollektion-window', '')
      },

      sendCloseMaterialWindowEvent: function() {
        console.log('ipc send close-material-window');
        ipcRenderer.send('close-material-window', '')
      },

      sendCloseKundeWindowEvent: function() {
        console.log('ipc send close-kunde-window');
        ipcRenderer.send('close-kunde-window', '')
      },

      sendCloseDokumentWindowEvent: function() {
        console.log('ipc send close-dokumente-window');
        ipcRenderer.send('close-dokument-window', '')
      },      

      sendClosePositionWindowEvent: function() {
        console.log('ipc send close-position-window');
        ipcRenderer.send('close-position-window', '')
      },          

      /*
      sendOpenSecondWindowEvent: function() {
        ipcRenderer.send('open-second-window', 'an-argument')
      },

      sendCloseSecondWindowEvent: function() {
        ipcRenderer.send('close-second-window', 'an-argument')
      },
      */

      init: function() {

        console.log('init ipcEvents...');

        $('#open-materialwindow-button').click( function () {
          console.log('open materialWindow...')
          ipc.messaging.sendOpenMaterialWindowEvent()
        })        


        $('#open-contactwindow-button').click( function () {
          console.log('open kotanktWindow...')
          ipc.messaging.sendOpenContactWindowEvent()
        })                

        $('#close-me-button-projekt').click( function (e) {
          console.log('close projektWindow...')

          e.preventDefault()
          e.stopImmediatePropagation()
          
          ipc.messaging.sendCloseProjektWindowEvent()
        })    

        $('#close-me-button-offert').click( function () {
          console.log('close offertWindow...')
          ipc.messaging.sendCloseOffertWindowEvent()
        })    

        $('#close-me-button-editDialog').click( function () {
          console.log('close offertWindow...')
          ipc.messaging.sendCloseOffertWindowEvent()
        })    

        $('#close-me-button-offert-zuschnitt').click( function () {
          console.log('close offertZuschnittWindow...')
          ipc.messaging.sendCloseOffertZuschnittWindowEvent()
        })            

        $('#close-me-button-kunde').click( function () {
          console.log('close kundeWindow...')
          ipc.messaging.sendCloseKundeWindowEvent()
        })     

        $('#close-me-button-kollektion').click( function () {
          console.log('close kollektionwindow...')
          ipc.messaging.sendCloseMaterialWindowEvent()
        })    

        $('#close-me-button-material').click( function () {
          console.log('close materialWindow...')
          ipc.messaging.sendCloseMaterialWindowEvent()
        })                

        $('#close-me-button-dokument').click( function () {
          console.log('close dokumentWindow...')
          ipc.messaging.sendCloseDokumentWindowEvent()
        })              

        $('#close-me-button-position').click( function () {
          console.log('close positionWindow...')
          ipc.messaging.sendCloseDokumentWindowEvent()
        })              



        /*
        $('#open-secondwindow-button').click( function () {
          ipc.messaging.sendOpenSecondWindowEvent()
        })

        $('#close-me-button').click( function () {
          ipc.messaging.sendCloseSecondWindowEvent()
        })
        */

      }
    };

    n(function() {
        ipc.messaging.init();
    })

}(jQuery);
