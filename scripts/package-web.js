'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { crc32 } = require('node:zlib');

const files = [
  'LICENSE.txt',
  'README-ja.md',
  'README.md',
  'THIRD_PARTY_NOTICES.md',
  'app.js',
  'characters.en.relations.jsonc',
  'characters.relations.jsonc',
  'index.html',
  'jsonc-parser-LICENSE.txt',
  'shared.css',
  'web.css'
];
const buildDirectory = process.argv[2] ?? path.join(__dirname, '../dist/web');
const output = process.argv[3] ?? path.join(__dirname, '../dist/character-relationship-chart-web.zip');
const dosDate = 0x2821; // 2000-01-01; the ZIP stores local date fields, not an epoch.
const version = 20;

function packageWeb() {
  const localEntries = [];
  const directory = [];
  let offset = 0;
  for (const file of files) {
    const name = Buffer.from(file, 'ascii');
    const data = fs.readFileSync(path.join(buildDirectory, file));
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(version, 4);
    // Uncompressed entries with fixed metadata make the ZIP a function of file bytes.
    local.writeUInt16LE(dosDate, 12);
    local.writeUInt32LE(crc32(data), 14);
    local.writeUInt32LE(data.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    localEntries.push(local, name, data);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(version, 4);
    local.copy(central, 6, 4, 28);
    central.writeUInt32LE(offset, 42);
    directory.push(central, name);
    offset += local.length + name.length + data.length;
  }

  const entries = Buffer.concat(directory);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(files.length, 8);
  end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(entries.length, 12);
  end.writeUInt32LE(offset, 16);
  fs.writeFileSync(output, Buffer.concat([...localEntries, entries, end]), { flag: 'wx' });
  console.log(path.resolve(output));
}

packageWeb();
