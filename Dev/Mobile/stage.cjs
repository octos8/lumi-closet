// Build an offline Capacitor entry point from the same self-contained game.
const fs=require('fs'),path=require('path'),es=require('esbuild'),assert=require('node:assert/strict')
process.chdir(__dirname)
const html=fs.readFileSync('../../Lumi Closet.html','utf8')
assert.ok(html.includes('lumi:nativeback')&&html.includes('LumiNative'),'Rebuild the game from Dev/build.cjs first.')
const adapter=es.buildSync({absWorkingDir:__dirname,entryPoints:['bridge.js'],format:'iife',platform:'browser',target:['es2022','safari16.4'],minify:true,bundle:true,legalComments:'inline',write:false}).outputFiles[0].text
const safe=fs.readFileSync('safe.css','utf8')
const native='<style>'+safe+'</style><script>'+adapter.replace(/<\/script/gi,'<\\/script')+'</script>'
const notices=['core','ios','android','app','share','filesystem'].map(id=>'@capacitor/'+id+'\n'+fs.readFileSync('node_modules/@capacitor/'+id+'/LICENSE','utf8')).join('\n')
const page=html.replace('</head>',()=>native+'</head>').replace('<script id="licenses" type="text/plain">',m=>m+notices+'\n')
fs.mkdirSync('www',{recursive:true})
fs.writeFileSync('www/index.html',page)
console.log('Mobile HTML',Buffer.byteLength(page),'bytes')

