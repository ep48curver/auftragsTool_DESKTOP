window.navigation = window.navigation || {},
function(n) {
    navigation.menu = {
      constants: {
        sectionTemplate: '.section-template',
        contentContainer: '#wrapper',
        startSectionMenuItem: '#welcome-menu',
        startSection: '#welcome'
      },

      importSectionsToDOM: function() {
        // Chromium removed HTML Imports. Read only the app's local section files
        // synchronously so all sections exist before index.js ready handlers run.
        const fs = require('node:fs')
        const path = require('node:path')
        const container = document.querySelector(this.constants.contentContainer)
        if (!container) {
          // menu.js can also be loaded by auxiliary windows without #wrapper.
          // Do not create a fake container or import main-window sections there.
          console.warn('[navigation.menu] Skipping section imports: no ' + this.constants.contentContainer + ' in ' + location.href)
          return false
        }
        const links = document.querySelectorAll('link[rel="import"]')
        Array.prototype.forEach.call(links, function (link) {
          const url = new URL(link.getAttribute('href'), document.baseURI)
          if (url.protocol !== 'file:') throw new Error('Non-local section import blocked: ' + url.href)
          const { fileURLToPath } = require('node:url')
          const filename = fileURLToPath(url)
          const allowedRoot = path.resolve(__dirname, '../components/sections') + path.sep
          if (!path.resolve(filename).startsWith(allowedRoot)) {
            throw new Error('Section import outside allowed folder: ' + filename)
          }
          const markup = fs.readFileSync(filename, 'utf8')
          const parsed = new DOMParser().parseFromString(markup, 'text/html')
          const template = parsed.querySelector(navigation.menu.constants.sectionTemplate)
          if (!template) throw new Error('Missing section template: ' + filename)
          container.appendChild(document.importNode(template.content, true))
        })
        return true
      },

      setMenuOnClickEvent: function () {
        document.body.addEventListener('click', function (event) {
          if (event.target.dataset.section) {
            navigation.menu.hideAllSections()
            navigation.menu.showSection(event)          
          }
        })
      },

      showSection: function(event) {
        const sectionId = event.target.dataset.section
        //alert('sectionID: ' + sectionId)
        $('#' + sectionId).show()
        $('#' + sectionId + ' section').show()
      },

      showStartSection: function() {
        $(this.constants.startSectionMenuItem).click()
        $(this.constants.startSection).show()
        $(this.constants.startSection + ' section').show()
      },

      hideAllSections: function() {
        $(this.constants.contentContainer + ' section').hide()
      },

      init: function() {
        if (!this.importSectionsToDOM()) return
        this.setMenuOnClickEvent()
        this.showStartSection()
      }
    };

    n(function() {
        navigation.menu.init()
    })

}(jQuery);
