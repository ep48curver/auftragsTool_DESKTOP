"use strict";
// Phase 2 transitional adapter: retains sqlite-sync's synchronous API and return shapes,
// but executes against SQLite on disk, not the 16 MiB sql.js/Emscripten heap.
// This is deliberately NOT the final asynchronous main-process IPC architecture.
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');
let db = null;
let activePath = null;
function ensureOpen() {
  if (!db) throw new Error('SQLite database not connected; call connect(path) first');
  return db;
}
function connect(filename) {
  if (typeof filename !== 'string' || !filename) throw new TypeError('Database path required');
  const resolved = path.resolve(filename);
  // Never silently create a blank database when the original file is missing.
  if (!fs.existsSync(resolved)) throw new Error('Database file missing: ' + resolved);
  if (db && activePath === resolved) return api;
  close();
  db = new DatabaseSync(resolved, { open: true, readOnly: false });
  activePath = resolved;
  db.exec('PRAGMA busy_timeout = 5000');
  return api;
}
function close() {
  if (db) db.close();
  db = null;
  activePath = null;
}
function safeNumber(value) {
  if (typeof value === 'bigint') {
    const n = Number(value);
    if (!Number.isSafeInteger(n)) throw new RangeError('SQLite integer exceeds JS safe integer range');
    return n;
  }
  if (Array.isArray(value)) return value.map(safeNumber);
  if (value && typeof value === 'object' && !Buffer.isBuffer(value) && !(value instanceof Uint8Array)) {
    return Object.fromEntries(Object.entries(value).map(([key,val]) => [key,safeNumber(val)]));
  }
  return value;
}
// Transitional compatibility for legacy appointment filters. SQLite's strict
// double-quoted-string handling treats "Flex 1" as an identifier, not text.
// Only rewrite the known TERMINART2_KUERZEL comparison in SELECT queries;
// never globally replace quoted SQL identifiers.
function normalizeLegacyTerminartFilter(sql) {
  if (typeof sql !== 'string' || !/^\s*SELECT\b/i.test(sql)) return sql;
  return sql.replace(/(\bTERMINART2_KUERZEL\s*=\s*)"([^"\r\n]*)"/gi,
    (_match, prefix, value) => prefix + "'" + value.replace(/'/g, "''") + "'");
}

// Also supports legacy diverseKunden INSERT values quoted with double quotes.
function normalizeLegacyTerminInsertValues(sql) {
  if (
    typeof sql !== 'string' ||
    !/^\s*INSERT\s+INTO\s+(?:["`\[]?termin["`\]]?|["`\[]?aquise["`\]]?|["`\[]?diverseKunden["`\]]?)\s*\(/i.test(sql)
  ) {
    return sql;
  }

  const valuesMatch = /\bVALUES\s*\(/gi.exec(sql);
  if (!valuesMatch) return sql;

  const start = valuesMatch.index + valuesMatch[0].length;
  let result = sql.slice(0, start);
  let inSingle = false;

  for (let i = start; i < sql.length; i++) {
    const ch = sql[i];

    if (ch === "'") {
      if (inSingle && sql[i + 1] === "'") {
        result += "''";
        i++;
      } else {
        inSingle = !inSingle;
        result += ch;
      }
    } else if (ch === '"' && !inSingle) {
      let value = '';
      let j = i + 1;

      for (; j < sql.length; j++) {
        if (sql[j] === '"') {
          if (sql[j + 1] === '"') {
            value += '"';
            j++;
            continue;
          }
          break;
        }
        value += sql[j];
      }

      if (j === sql.length) {
        result += sql.slice(i);
        break;
      }

      result += "'" + value.replace(/'/g, "''") + "'";
      i = j;
    } else {
      result += ch;
    }
  }

  return result;
}

// Legacy diverseKunden UPDATE statements build text values with double quotes.
// Restrict conversion to known text columns in this one table.
function normalizeLegacyDiverseKundenUpdate(sql) {
  if (typeof sql !== 'string' ||
      !/^\s*UPDATE\s+(?:["`\[]?diverseKunden["`\]]?)\s+SET\b/i.test(sql)) return sql;

  return sql.replace(
    /(\b(?:K_VORNAME|K_NACHNAME|K_EMAIL|K_TELEFON|K_ADRESSE|K_ORT|STATUS|NOTIZ)\s*=\s*)"((?:[^"]|"")*)"/gi,
    (_match, prefix, value) => prefix + "'" + value.replace(/""/g, '"').replace(/'/g, "''") + "'"
  );
}

function run(sql, params, callback) {
  if (typeof params === 'function') { callback = params; params = []; }
  if (params == null) params = [];
  if (!Array.isArray(params)) throw new TypeError('SQL bind parameters must be an array');
  const database = ensureOpen();
  let result;
  try {
    // const normalizedSql = normalizeLegacyTerminartFilter(sql).replace(
    // /datetime\s*\(\s*"now"\s*,\s*"localtime"\s*\)/gi,
    // "datetime('now', 'localtime')"
    // );

    const normalizedSql = normalizeLegacyDiverseKundenUpdate(normalizeLegacyTerminInsertValues(
        normalizeLegacyTerminartFilter(sql).replace(
            /\bdatetime\s*\(\s*"now"\s*,\s*"localtime"\s*\)/gi,
            "datetime('now', 'localtime')"
        )
    ));

    const stmt = database.prepare(normalizedSql);
    const binds = params.map(v => v === undefined ? null : v);
    if (stmt.columns().length > 0) {
      result = safeNumber(stmt.all(...binds));
    } else {
      const info = stmt.run(...binds);
      const verb = sql.trimStart().match(/^([A-Za-z]+)/)?.[1]?.toUpperCase();
      result = verb === 'INSERT' || verb === 'REPLACE'
        ? safeNumber(info.lastInsertRowid)
        : safeNumber(info.changes);
    }
  } catch (err) {
    // Legacy sqlite-sync returns {error} instead of throwing for SQL failures.
    // Preserve that behavior for compatibility while still logging the failure.
    console.error('[native-sqlite-compat]', err.message, sql);
    result = { error: err };
  }
  if (typeof callback === 'function') { callback(result); return api; }
  return result;
}
function runAsync(sql, params, callback) {
  return run(sql, params, callback);
}
const api = { connect, con: connect, close, run, runAsync };
module.exports = api;
