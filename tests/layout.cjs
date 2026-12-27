const fs=require('fs'),assert=require('assert/strict')
let el={},data,draws=[]
function elem(){return {value:'',children:[],classList:{toggle(){}},append(...v){this.children.push(...v)},replaceChildren(){this.children=[]},insertAdjacentHTML(){},style:{},clientWidth:600,clientHeight:600,selectedIndex:0,getContext(){return new Proxy({getImageData:()=>({data})},{get:(obj,key)=>obj[key]||((...args)=>draws.push(key))})},toDataURL(){return draws.splice(0)},close(){}}}
global.document={getElementById:id=>el[id]??=elem(),createElement:elem,createTextNode:String}
global.window=global;global.Image=class {};global.ResizeObserver=class{observe(){}}
eval(fs.readFileSync(__dirname+'/../public/index.html','utf8').split('<script>')[1].split('</script>')[0]+`
photos=Array.from({length:4},(_,id)=>({id,name:'test',im:{width:900,height:1200},state:'New'}))
for(let stock of [0,1])for(let i=0;i<8;i++){
 photos.forEach(p=>p.state='New')
 $('stock').selectedIndex=stock;$('layouts').children[i].onclick();layout();fill()
 assert.equal(slots.length,[1,1,2,2,2,2,4,4][i])
 let [w,h]=shape();assert.equal(w>h,!!(i%2))
 assert.deepEqual([c.width,c.height].sort((a,b)=>a-b),stock?[1200,1800]:[1181,1748])
 assert.equal(snap(true),undefined);$('approve').onclick();draws=[]
 let j=snap(true);assert(!j.url.includes('strokeRect'));assert.equal(j.url.filter(k=>k==='drawImage').length,slots.length)
 $('hold').onclick();assert.equal(snap(true),undefined);$('ok').onclick()
 $('repeat').onclick();assert(slots.every(s=>s.id===slots[0].id))
 slots[0]=null;assert.equal(snap(true),undefined)
}
data=new Uint8ClampedArray(240*240*4).fill(255)
for(let y=10;y<220;y++)for(let x=10;x<230;x++)if(y%70>10)data[4*(y*240+x)+3]=0
assert.equal(detect({}).length,3)
console.log('PASS 16 layout/paper combinations, approval, hold, repeat, empty slots, clean render calls, 3 windows')
clearTimeout(timer)
`)
