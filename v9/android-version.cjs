'use strict';

const fs=require('node:fs');
const path=require('node:path');
const gradle=path.resolve(__dirname,'../project/EbonBladeCompanionV2/android/app/build.gradle');
const {version}=require('./package.json');
const match=/^(\d+)\.(\d+)\.(\d+)(?:-(beta|rc)\.(\d+))?$/.exec(version);
if(!match)throw Error('Unsupported Android version: '+version);
const [,major,minor,patch,channel,revisionText]=match;
const revision=Number(revisionText);
if(channel&&(!Number.isInteger(revision)||revision<1||revision>49)){
  throw Error('Android prerelease revision must be in the range 1 to 49.');
}
const suffix=channel==='beta'?revision:channel==='rc'?49+revision:99;
const code=Number(major)*1_000_000+Number(minor)*10_000+Number(patch)*100+suffix;
if(code>2_100_000_000)throw Error('Android versionCode exceeds its allowed range.');
const input=fs.readFileSync(gradle,'utf8');
if(!/\bversionCode\s+\d+/.test(input)||!/\bversionName\s+"[^"]+"/.test(input)){
  throw Error('Cannot locate Android version fields.');
}
const {appId}=require('../project/EbonBladeCompanionV2/capacitor.config.json');
const applicationId=channel?appId+'.preview':appId;
if(!/\bapplicationId\s+"[^"]+"/.test(input))throw Error('Cannot locate Android applicationId.');
fs.writeFileSync(gradle,input
  .replace(/\bapplicationId\s+"[^"]+"/,'applicationId "'+applicationId+'"')
  .replace(/\bversionCode\s+\d+/,'versionCode '+code)
  .replace(/\bversionName\s+"[^"]+"/,'versionName "'+version+'"'));
