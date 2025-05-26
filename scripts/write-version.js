const fs = require('fs');
const path = require('path');

const version = new Date().toISOString();
const outFile = path.resolve(__dirname, '../public/version.json');

fs.writeFileSync(outFile, JSON.stringify({ version }, null, 2));
console.log('Version written:', version);
