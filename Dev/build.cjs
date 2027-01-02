const fs=require('fs'),es=require('esbuild')
process.chdir(__dirname)
const read=f=>fs.readFileSync(f,'utf8')
const b64=f=>fs.readFileSync(f).toString('base64')
const opening=k=>'data:image/webp;base64,'+b64('Artwork/Opening/'+k+'.webp')
const mode=process.argv[2]||'main'
const code=es.buildSync({absWorkingDir:__dirname,entryPoints:[mode+'.js'],minify:true,bundle:true,write:false,target:'es2022',legalComments:'inline'}).outputFiles[0].text
let src=mode==='main'?read('index.html'):'<!doctype html><style>body{margin:0;background:#cbd0fb}canvas{width:100vw;height:100vh;display:block}</style><canvas></canvas>'
let dest=mode==='main'?(process.argv.includes('--candidate')?'QA/Walk/candidate.html':'../Lumi Closet.html'):'test.html'
if(mode==='main'){
 let css=(read('style.css')+read('maison.css')+read('journey.css')+read('seoul.css')+read('result.css')+read('story.css')+read('date.css')+read('touch.css')+read('side.css')+read('opening.css')).replace('KFONT',b64('node_modules/pretendard/dist/web/variable/woff2/PretendardVariable.woff2')).replace('LFONT',b64('node_modules/@fontsource/fredoka/files/fredoka-latin-700-normal.woff2'))
 src=src.replace('LUMI_ICON',()=>'data:image/png;base64,'+b64('Artwork/lumi-64.png')).replace('LUMI_TOUCH',()=>'data:image/png;base64,'+b64('Artwork/lumi-180.png'))
 src=src.replace('/*STYLE*/',()=>css).replaceAll('COVER_LOGO',()=> 'data:image/webp;base64,'+b64('Artwork/seoul-logo.webp')).replace('OPEN_PLACE',()=>opening('place0')).replace('OPEN_PAIR',()=>opening('pair0'))
 src+='<script id="openingArt" type="application/json">'+JSON.stringify([1,2,3].map(k=>[opening('place'+k),opening('pair'+k)]))+'</script>'
 src+='<script id="artwork" type="application/json">'+JSON.stringify(['seongsu','Seoul/terrace','Seoul/orangery','Seoul/park','Seoul/rink','Seoul/courtyard','Seoul/catwalk','Seoul/winter'].map(k=>'data:image/webp;base64,'+b64('Artwork/'+k+'.webp')))+'</script>'
 src+='<script id="stickers" type="application/json">'+read('fashionStickers.json')+'</script>'
 src+='<script id="previews" type="application/json">'+read('styleThumbs.json')+'</script>'
 src+='<script id="partner" type="application/json">'+JSON.stringify([0,1,2,3,4,5].map(k=>'data:image/webp;base64,'+b64('Artwork/Story/doyun'+k+'.webp')))+'</script>'
 src+='<script id="reactions" type="application/json">'+JSON.stringify([0,1,2,3,4,5].map(k=>Object.fromEntries(['calm','wow','joy','warm','puzzled','flustered'].map(m=>[m,'data:image/webp;base64,'+b64('Artwork/Story/face'+k+'-'+m+'.webp')]))))+'</script>'
 src+='<script id="music" type="text/plain">'+b64('soda.mp3')+'</script>'
 src+='<script id="licenses" type="text/plain">'+['node_modules/@fontsource/fredoka/LICENSE','Pretendard-LICENSE'].map(read).join('\n\n')+'</script>'
}
const modeImages=Object.fromEntries(['look0','look1','look2','look3','look4','look5','look6','look7','look8','look9','look10','look11','look12','look13','look14','lower3','lower4','feet2','feet3','mess','tails','lower','lower2','objects','walk','grip','worn','strands','moods','feelings'].map(k=>[k,'data:image/webp;base64,'+b64(['moods','feelings'].includes(k)?'Artwork/muse-'+k+'.webp':'Artwork/Editorial/'+k+'.webp')]))
if(mode!=='press'||process.env.HEADS)for(const f of fs.readdirSync('Artwork/Editorial/Heads'))modeImages['head'+f.slice(0,-5)]='data:image/webp;base64,'+b64('Artwork/Editorial/Heads/'+f)
if(mode==='press')modeImages.feet='data:image/webp;base64,'+b64('Artwork/Editorial/feet.webp')
if(mode==='press')modeImages.products='data:image/webp;base64,'+b64('Artwork/Editorial/products.webp')
src+='<script id="editorial" type="application/json">'+JSON.stringify(modeImages)+'</script>'
fs.writeFileSync(dest,src+'<script>'+code.replace(/<\/script/gi,'<\\/script')+'</script></body></html>')


