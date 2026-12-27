// Static project checks. These do not substitute for an Android build, an Xcode archive or device tests.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const assert=require('node:assert/strict'),plist=require('plist'),{DOMParser}=require('@xmldom/xmldom')
process.chdir(__dirname)
const from=file=>fs.readFileSync(file,'utf8').replace(/^\ufeff/,'')
const json=file=>JSON.parse(from(file))
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const xml=file=>new DOMParser().parseFromString(from(file),'application/xml')
const conf=json('capacitor.config.json'),appId=conf.appId
const a='android/app/src/main/',i='ios/App/App/',spm='ios/App/CapApp-SPM/'
const digest=hash('www/index.html')
assert.equal(hash(a+'assets/public/index.html'),digest)
assert.equal(hash(i+'public/index.html'),digest)
const manifest=xml(a+'AndroidManifest.xml')
assert.equal(manifest.getElementsByTagName('application')[0].getAttribute('android:appCategory'),'game')
assert.equal(manifest.getElementsByTagName('application')[0].getAttribute('android:usesCleartextTraffic'),'false')
assert.equal(xml(a+'res/xml/file_paths.xml').getElementsByTagName('cache-path')[0].getAttribute('path'),'Lumi/')
assert.equal(xml(a+'res/xml/file_paths.xml').getElementsByTagName('external-path').length,0)
assert(from(a+'res/values/strings.xml').includes(conf.appName))
assert(from('android/app/build.gradle').includes('applicationId "'+appId+'"'))
assert(from(a+'java/'+appId.replaceAll('.','/')+'/MainActivity.java').includes('package '+appId+';'))
assert(fs.existsSync('android/gradle/wrapper/gradle-wrapper.jar'))
for(const platform of [a+'assets/',i]){
 const settings=json(platform+'capacitor.config.json')
 assert.equal(settings.appId,appId);assert.equal(settings.appName,conf.appName)
 assert(!settings.server?.url)
}
const plugins=['app','filesystem','share']
const androidPlugins=json(a+'assets/capacitor.plugins.json').map(x=>x.pkg)
const iosPlugins=json(i+'capacitor.config.json').packageClassList
const swift=from(spm+'Package.swift')
for(const plug of ['ios',...plugins]){
 const base=spm+'Packages/capacitor-'+plug+'/'
 assert(swift.includes('path: "Packages/capacitor-'+plug+'"'))
 const meta=from(base+'Package.swift')
 assert(fs.existsSync(base+'LICENSE'))
 for(const [,folder] of meta.matchAll(/path:\s*"([^"]+)"/g))assert(fs.existsSync(path.resolve(base,folder)),folder)
 if(plug==='ios')continue
 const capName=plug[0].toUpperCase()+plug.slice(1)
 assert(iosPlugins.includes(capName+'Plugin'))
 assert(androidPlugins.includes('@capacitor/'+plug))
 assert(meta.includes('name: "Capacitor'+capName+'"'))
 assert(meta.includes('.package(path: "../capacitor-ios")'))
 assert(from('android/app/capacitor.build.gradle').includes("project(':capacitor-"+plug+"')"))
}
const info=plist.parse(from(i+'Info.plist'))
assert.equal(info.CFBundleDisplayName,conf.appName)
const privacy=plist.parse(from(i+'PrivacyInfo.xcprivacy'))
assert(privacy.NSPrivacyAccessedAPITypes[0].NSPrivacyAccessedAPITypeReasons.includes('C617.1'))
assert.equal(privacy.NSPrivacyTracking,false)
const pbx=from('ios/App/App.xcodeproj/project.pbxproj')
assert(pbx.includes('PRODUCT_BUNDLE_IDENTIFIER = '+appId+';'))
assert.equal((pbx.match(/PrivacyInfo.xcprivacy in Resources/g)||[]).length,2)
xml(i+'Base.lproj/LaunchScreen.storyboard')
const images=[]
function image(file,w,h){
 const data=fs.readFileSync(file)
 assert.equal(data.readUInt32BE(16),w,file);assert.equal(data.readUInt32BE(20),h,file)
 images.push(file)
}
for(const [dpi,scale] of Object.entries({mdpi:1,hdpi:1.5,xhdpi:2,xxhdpi:3,xxxhdpi:4})){
 const d=a+'res/mipmap-'+dpi+'/'
 for(const type of ['ic_launcher','ic_launcher_round'])image(d+type+'.png',48*scale,48*scale)
 image(d+'ic_launcher_foreground.png',108*scale,108*scale)
 for(const axis of ['land','port'])image(a+'res/drawable-'+axis+'-'+dpi+'/splash.png',180*scale,80*scale)
}
for(const kind of ['AppIcon.appiconset','Splash.imageset']){
 const base=i+'Assets.xcassets/'+kind+'/'
 for(const asset of json(base+'Contents.json').images){
  const scale=parseInt(asset.scale)
  if(asset.idiom==='universal'&&asset.size)image(base+asset.filename,1024,1024)
  else image(base+asset.filename,216*scale,96*scale)
 }
}
const out={scope:'project structure only',appId,bundleHash:digest,identicalWebAssets:true,androidPlugins,iosPlugins,iconsAndLaunchImages:images.length,signed:false,nativeBuildTested:false}
fs.writeFileSync('../QA/mobile-projects.json',JSON.stringify(out,null,2))
console.log('PASS mobile sources',appId,'and',images.length,'launch assets')

