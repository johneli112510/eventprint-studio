const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),dir=__dirname+'/../public/'
const handlers={},scope='https://test.invalid/',stored=new Map(),deleted=[]
const cache={
 async addAll(names){for(const n of names)stored.set(n,fs.readFileSync(dir+(n==='./'?'index.html':n)))},
 async match(k){return stored.get(k)}
}
const caches={open:async()=>cache,keys:async()=>['eventprint-studio-old','other-app'],delete:async k=>deleted.push(k)}
let claimed=false
const self={location:new URL(scope),registration:{scope},addEventListener:(name,f)=>handlers[name]=f,clients:{claim(){claimed=true}}}
vm.runInNewContext(fs.readFileSync(dir+'sw.js','utf8'),{self,URL,caches,fetch(){throw Error('offline')}})
async function start(){
 for(const name of ['install','activate']){let p;handlers[name]({waitUntil(task){p=task}});await p}
 assert(claimed);assert.deepEqual(deleted,['eventprint-studio-old'])
 function read(url,method='GET'){let result;handlers.fetch({request:{url:new URL(url,scope).href,method},respondWith(p){result=p}});return result}
 for(const path of ['./','./?pwa=1','index.html','install.js','studio.css','manifest.webmanifest'])assert((await read(path)).length>0)
 const manifest=JSON.parse(await read('manifest.webmanifest'))
 assert.equal(manifest.display,'standalone')
 for(const icon of manifest.icons){
  const buf=await read(icon.src);assert.equal(buf.readUInt32BE(16)+'x'+buf.readUInt32BE(20),icon.sizes)
 }
 for(const path of ['https://external.invalid/','/photos/1','/private','/api'])assert.equal(read(path),undefined)
 assert.equal(read('./','POST'),undefined)
 console.log('PASS simulated offline shell, manifest, icons, old cache cleanup and request scope')
}
start().catch(e=>{console.error(e);process.exitCode=1})
