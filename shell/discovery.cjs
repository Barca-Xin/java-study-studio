'use strict'
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {execFileSync}=require('node:child_process')
const {TextDecoder}=require('node:util')
const flags={windowsHide:true,timeout:2200,maxBuffer:1024*1024,stdio:['ignore','pipe','pipe']}
function norm(home){
  if(!home||typeof home!=='string')return null
  let d=home.trim().replaceAll('"','')
  if(!path.isAbsolute(d)||d.startsWith('\\\\'))return null
  if(/\\bin\\(?:java|javac)\.exe$/i.test(d))d=path.dirname(d)
  if(/\\(?:bin|jre)[\\/]?$/i.test(d))d=path.dirname(d)
  return d
}
function inspect(dir,source){
  try{
    let root=norm(dir)
    if(!root)return null
    root=fs.realpathSync.native(root)
    if(!fs.statSync(path.join(root,'bin','javac.exe')).isFile()||!fs.statSync(path.join(root,'bin','java.exe')).isFile())return null
    if(!fs.existsSync(path.join(root,'release')))return null
    const info=fs.readFileSync(path.join(root,'release'),'utf8')
    const prop=k=>info.match(new RegExp('^'+k+'="([^"]+)"','m'))?.[1]||''
    const version=prop('JAVA_VERSION')
    const major=Number(version.replace(/^1\./,'').split(/[.\-+_]/)[0])
    if(!Number.isInteger(major)||major<8)return null
    if(major===8&&!fs.existsSync(path.join(root,'lib','tools.jar')))return null
    const vendor=prop('IMPLEMENTOR')||(/corretto/i.test(root)?'Amazon Corretto':/temurin|adoptium/i.test(root)?'Eclipse Adoptium':'OpenJDK / Java SE')
    return {dir:root,version,major,vendor,source,arch:prop('OS_ARCH')||''}
  }catch{return null}
}
function scan(profile){
  const found=new Map(),seen=new Set()
  const record=(dir,source)=>{
    if(!dir)return false
    const k=dir.toLowerCase()
    if(seen.has(k))return false
    seen.add(k)
    const item=inspect(dir,source)
    if(item&&!found.has(item.dir.toLowerCase()))found.set(item.dir.toLowerCase(),item)
    return !!item
  }
  try{record(fs.readFileSync(path.join(profile,'selected-jdk.txt'),'utf8'),'上次选择')}catch{}
  record(process.env.JAVA_HOME,'JAVA_HOME')
  record(process.env.JDK_HOME,'JDK_HOME')
  const paths=(process.env.PATH||'').split(';').map(d=>d.trim().replaceAll('"','')).filter(d=>d&&path.isAbsolute(d)&&!d.startsWith('\\\\'))
  for(const dir of paths){
    try{
      const file=path.join(dir,'javac.exe')
      if(!fs.existsSync(file))continue
      const resolved=fs.realpathSync.native(file)
      const ok=record(path.dirname(path.dirname(resolved)),'PATH')
      if(!ok&&/\\Oracle\\Java\\javapath/i.test(dir)){
        const p=require('node:child_process').spawnSync(path.join(dir,'java.exe'),['-XshowSettings:properties','-version'],flags)
        for(const encoding of ['utf-8','gbk']){
          const out=new TextDecoder(encoding).decode(p.stderr||Buffer.alloc(0))
          const real=out.match(/java\.home\s*=\s*([^\r\n]+)/)?.[1]
          if(real&&record(real,'PATH'))break
        }
      }
    }catch{}
  }
  const remaining=[]
  function add(d,where){const test=inspect(d,where);if(test)remaining.push(test)}
  const reg=path.join(process.env.SystemRoot,'System32','reg.exe')
  for(const hive of ['HKLM','HKCU']){
    for(const name of ['JavaSoft','Eclipse Adoptium','AdoptOpenJDK','Amazon Corretto','Azul Systems\\Zulu','Microsoft\\JDK']){
      try{
        const data=execFileSync(reg,['query',hive+'\\SOFTWARE\\'+name,'/s'],flags)
        for(const enc of ['utf-8','gbk']){
          const output=new TextDecoder(enc).decode(data)
          for(const hit of output.matchAll(/^\s*(?:JavaHome|Path|InstallationPath|INSTALLDIR|JavaHomePath)\s+REG_(?:EXPAND_)?SZ\s+([^\r\n]+)/gmi))add(hit[1].trim(),'Windows 注册表')
        }
      }catch{}
    }
  }
  const roots=new Set()
  for(const parent of [process.env.ProgramFiles,process.env['ProgramFiles(x86)'],path.join(process.env.LOCALAPPDATA||os.homedir(),'Programs')].filter(Boolean)){
    for(const dir of ['Java','Eclipse Adoptium','Microsoft','Amazon Corretto','Zulu','BellSoft','Semeru','OpenJDK','AdoptOpenJDK','RedHat','GraalVM','JetBrains','Tencent','Alibaba','Huawei','SapMachine','VMware','IBM'])roots.add(path.join(parent,dir))
  }
  for(const dir of ['.jdks','.gradle/jdks','scoop/apps','.sdkman/candidates/java','AppData/Local/Programs/Eclipse Adoptium'])roots.add(path.join(os.homedir(),dir))
  for(const root of roots){
    try{
      for(const d of fs.readdirSync(root,{withFileTypes:true})){
        if(!d.isDirectory()&&!d.isSymbolicLink())continue
        const home=path.join(root,d.name);add(home,'常用目录')
        if(/JetBrains/i.test(root))add(path.join(home,'jbr'),'JetBrains')
        if(/scoop/i.test(root))add(path.join(home,'current'),'Scoop')
        if(/gradle/i.test(root))add(path.join(home,'jdk'),'Gradle')
      }
    }catch{}
  }
  const priority=v=>[8,11,17,21,25].includes(v)?100+v:v
  for(const item of remaining.sort((x,y)=>priority(y.major)-priority(x.major)))record(item.dir,item.source)
  return [...found.values()]
}
module.exports={scan,inspect}
