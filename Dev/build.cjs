const fs=require('fs'),es=require('esbuild')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8')
const b64=f=>fs.readFileSync(f).toString('base64')
const mode=process.argv[2]||'main'
const code=es.buildSync({absWorkingDir:__dirname,entryPoints:[mode+'.js'],minify:true,bundle:true,write:false,target:'es2022',define:{__LUMI_ART__:mode==='test'?'true':'false'},legalComments:'inline'}).outputFiles[0].text
let src=mode==='main'?read('index.html'):'<!doctype html><style>body{margin:0;background:#cbd0fb}canvas{width:100vw;height:100vh;display:block}</style><canvas></canvas>'
let dest=mode==='main'?(process.argv.includes('--candidate')?'QA/Walk/candidate.html':'../Lumi Closet.html'):'test.html'
if(mode==='main'){
 let css=(read('style.css')+read('maison.css')+read('journey.css')+read('seoul.css')+read('result.css')).replace('KFONT',b64('node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2')).replace('LFONT',b64('node_modules/@fontsource/fredoka/files/fredoka-latin-700-normal.woff2'))
 src=src.replace('LUMI_ICON',()=>'data:image/png;base64,'+b64('Artwork/lumi-64.png')).replace('LUMI_TOUCH',()=>'data:image/png;base64,'+b64('Artwork/lumi-180.png'))
 src=src.replace('/*STYLE*/',()=>css).replace('COVER_LOGO',()=> 'data:image/webp;base64,'+b64('Artwork/seoul-logo.webp'))
 src+='<script id="artwork" type="application/json">'+JSON.stringify(['seongsu','Seoul/terrace','Seoul/orangery','Seoul/park','Seoul/rink','Seoul/courtyard','Seoul/catwalk','Seoul/winter'].map(k=>'data:image/webp;base64,'+b64('Artwork/'+k+'.webp')))+'</script>'
 src+='<script id="stickers" type="application/json">'+JSON.stringify([...JSON.parse(read('stickers.json')),JSON.parse(read('fashionStickers.json'))])+'</script>'
 src+='<script id="previews" type="application/json">'+read('styleThumbs.json')+'</script>'
 src+='<script id="music" type="text/plain">'+b64('soda.mp3')+'</script>'
 src+='<script id="licenses" type="text/plain">'+['node_modules/three/LICENSE','node_modules/@fontsource/fredoka/LICENSE','Pretendard-LICENSE'].map(read).concat('fflate 0.8.2\n'+read('node_modules/three/LICENSE').replace(/Copyright [^\r\n]+/,'Copyright (c) 2023 Arjun Barrett')).join('\n\n')+'</script>'
}
const modeImages=Object.fromEntries(['look0','look1','look2','look3','look4','look5','look6','look7','look8','tails','lower','lower2','fabric','objects','walk','grip','worn','strands','moods','figure'].map(k=>[k,'data:image/webp;base64,'+b64(k==='moods'?'Artwork/muse-moods.webp':'Artwork/Editorial/'+k+'.webp')]))
if(mode==='press')modeImages.feet='data:image/webp;base64,'+b64('Artwork/Editorial/feet.webp')
if(mode==='press')modeImages.products='data:image/webp;base64,'+b64('Artwork/Editorial/products.webp')
src+='<script id="editorial" type="application/json">'+JSON.stringify(modeImages)+'</script>'
src+='<script id="figure" type="text/plain">'+b64('figure.bin')+'</script>'
src+='<script id="modelPortrait" type="text/plain">'+b64('Artwork/muse.webp')+'</script>'
src+='<script id="expressions" type="text/plain">'+b64('Artwork/muse-moods.webp')+'</script>'
fs.writeFileSync(dest,src+'<script id="meshes" type="text/plain">'+b64('lumi.bin')+'</script><script>'+code.replace(/<\/script/gi,'<\\/script')+'</script></body></html>')


