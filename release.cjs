const fs = require('node:fs');
const {execFileSync:run} = require('node:child_process');
const {createHash} = require('node:crypto');
const {name,version} = require('./package.json');
const base = name+'-'+version;
const archive = base+'.tgz', browser = base+'-browser.zip';
for (const file of ['README.md','library.html','library.js']) {
  if (!fs.readFileSync(file,'utf8').includes(archive)) throw Error('Update the archive name in '+file);
}
fs.mkdirSync('dist',{recursive:true});
const staging = fs.mkdtempSync('dist/stage-');
try {
  run('npm',['pack','--silent','--pack-destination',staging]);
  run('zip',['-qX',staging+'/'+browser,'liquid-glass.js','liquid-glass-dom.js','liquid-glass-ui.js','liquid-glass-ui.css','starter.html']);
  const sums = [archive,browser].map(file=>{
    const bytes = fs.readFileSync(staging+'/'+file);
    fs.renameSync(staging+'/'+file,'dist/'+file);
    return createHash('sha256').update(bytes).digest('hex')+'  '+file+'\n';
  }).join('');
  fs.writeFileSync('dist/'+base+'.sha256',sums);
  console.log(sums);
} finally {
  fs.rmSync(staging,{recursive:true,force:true});
}
