/*******************************************************************************************/
/* !!!! GANZ WICHTIG für die Verwendung von jQuery beim Builden mit ElectronBuilder !!!!!  */
/*******************************************************************************************/

// All of the Node.js APIs are available in the preload process.
// It has the same sandbox as a Chrome extension.

require('module').globalPaths.push(__dirname + '/node_modules');

// Legacy sql.js preload removed: database access now uses native SQLite.

window.addEventListener('DOMContentLoaded', () => {
  const replaceText = (selector, text) => {
    const element = document.getElementById(selector)
    if (element) element.innerText = text
  }

  for (const type of ['chrome', 'node', 'electron']) {
    replaceText(`${type}-version`, process.versions[type])
  }
})


