// Format the high-resolution in-game renders for the launchers and launch screens.
const fs=require('fs'),{execFileSync}=require('child_process')
process.chdir(__dirname)
const a='android/app/src/main/res/',b='ios/App/App/Assets.xcassets/'
function encode(source,width,height,format='rgba'){
 return execFileSync('ffmpeg',['-v','error','-i',source,'-vf','scale='+width+':'+height+':flags=lanczos','-pix_fmt',format,'-frames:v','1','-f','image2pipe','-c:v','png','pipe:1'],{maxBuffer:4194304,windowsHide:true})
}
const icon='../Store/icon-1024.png',logo='../Artwork/seoul-logo.webp'
fs.copyFileSync(icon,b+'AppIcon.appiconset/AppIcon-512@2x.png')
const metadata=JSON.parse(fs.readFileSync(b+'Splash.imageset/Contents.json'))
for(const img of metadata.images){
 const x=parseInt(img.scale)
 fs.writeFileSync(b+'Splash.imageset/'+img.filename,encode(logo,216*x,96*x))
}
for(const [dpi,scale] of Object.entries({mdpi:1,hdpi:1.5,xhdpi:2,xxhdpi:3,xxxhdpi:4})){
 const d=a+'mipmap-'+dpi+'/'
 const image=encode(icon,48*scale,48*scale,'rgb24')
 for(const kind of ['ic_launcher','ic_launcher_round'])fs.writeFileSync(d+kind+'.png',image)
 fs.writeFileSync(d+'ic_launcher_foreground.png',encode(icon,108*scale,108*scale,'rgb24'))
 const mark=encode(logo,180*scale,80*scale)
 for(const aspect of ['port','land'])fs.writeFileSync(a+'drawable-'+aspect+'-'+dpi+'/splash.png',mark)
 if(scale===1)fs.writeFileSync(a+'drawable/splash.png',mark)
}
console.log('Lumi launcher icons and splash branding prepared.')

