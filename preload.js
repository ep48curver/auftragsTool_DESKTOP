/*******************************************************************************************/
/* !!!! GANZ WICHTIG für die Verwendung von jQuery beim Builden mit ElectronBuilder !!!!!  */
/*******************************************************************************************/

// All of the Node.js APIs are available in the preload process.
// It has the same sandbox as a Chrome extension.

require('module').globalPaths.push(__dirname + '/node_modules');

const initSqlJs = require('sql.js');

window.initSql = async function() {
  return initSqlJs({
    locateFile: file => `node_modules/sql.js/dist/${file}`,
    INITIAL_MEMORY: 256 * 1024 * 1024,
    ALLOW_MEMORY_GROWTH: true
  });
};

window.addEventListener('DOMContentLoaded', () => {
  const replaceText = (selector, text) => {
    const element = document.getElementById(selector)
    if (element) element.innerText = text
  }

  for (const type of ['chrome', 'node', 'electron']) {
    replaceText(`${type}-version`, process.versions[type])
  }
})


