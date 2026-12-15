#!/usr/bin/env node
'use strict';

/**
 * Extract t('日本語'...) usages from client/src and compare with en.json.
 * Reports missing translations and unused catalog entries.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const EN_JSON = path.join(SRC, 'i18n', 'locales', 'en.json');

const T_CALL = /\bt\(\s*(['"])([\s\S]*?)\1/g;

function walk(dir, files) {
  fs.readdirSync(dir).forEach(name => {
    const full = path.join(dir, name);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      if (name === 'locales') {
        return;
      }
      walk(full, files);
      return;
    }
    if (/\.(tsx?|jsx?)$/.test(name) && name !== 'i18n-check.js') {
      files.push(full);
    }
  });
}

function unescape(str, quote) {
  return str
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\\\/g, '\\')
    .replace(new RegExp('\\\\' + quote, 'g'), quote);
}

function extractKeys(filePath) {
  const text = fs.readFileSync(filePath, 'utf8');
  const keys = [];
  let match;
  T_CALL.lastIndex = 0;
  while ((match = T_CALL.exec(text)) !== null) {
    keys.push(unescape(match[2], match[1]));
  }
  return keys;
}

function main() {
  const files = [];
  walk(SRC, files);

  const used = new Set();
  files.forEach(file => {
    extractKeys(file).forEach(key => used.add(key));
  });

  const catalog = JSON.parse(fs.readFileSync(EN_JSON, 'utf8'));
  const catalogKeys = Object.keys(catalog);

  const missing = Array.from(used).filter(key => !Object.prototype.hasOwnProperty.call(catalog, key)).sort();
  const unused = catalogKeys.filter(key => !used.has(key)).sort();

  if (missing.length === 0 && unused.length === 0) {
    console.log('i18n-check OK: ' + used.size + ' keys, en catalog in sync.');
    process.exit(0);
  }

  if (missing.length) {
    console.error('Missing en translations (' + missing.length + '):');
    missing.forEach(key => console.error('  - ' + JSON.stringify(key)));
  }
  if (unused.length) {
    console.error('Unused en catalog entries (' + unused.length + '):');
    unused.forEach(key => console.error('  - ' + JSON.stringify(key)));
  }
  process.exit(1);
}

main();
