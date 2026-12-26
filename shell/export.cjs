'use strict'
const fs=require('node:fs'),path=require('node:path')
function split(source){
 if(typeof source!=='string'||source.length>64000)throw new Error('源码总长度请控制在 64000 个字符以内。')
 const chunks=source.replace(/\r\n/g,'\n').split(/^\/\/ file: ([A-Za-z][A-Za-z0-9_]{0,49}\.java)[ \t]*(?:\n|$)/gm)
 const names=new Set(),files=[]
 const add=(name,body)=>{
   const key=name.toLowerCase()
   if(names.has(key)||/^(?:con|prn|aux|nul|com[0-9]|lpt[0-9]|verifyexamples)\.java$/i.test(name)||files.length>=16)throw new Error('请检查重复或保留的文件名，最多 16 个源文件。')
   names.add(key);files.push([name,body.trimEnd()+'\n'])
 }
 add('Main.java',chunks[0])
 for(let k=1;k<chunks.length;k+=2)add(chunks[k],chunks[k+1])
 return files
}
function material({source,id,title,brief,cases,disk}){
 const files=split(source)
 if(!Array.isArray(cases)||cases.length>8||!cases.length||typeof title!=='string'||title.length>120||typeof brief!=='string'||brief.length>3500)throw new Error('无法识别项目资料。')
 const addons=[]
 if(/java\.sql\.|jdbc:hsqldb:|org\.hsqldb\./.test(source)||/^15\./.test(id))addons.push(['hsqldb-2.7.4-jdk8.jar','HSQLDB-LICENSE.txt'])
 if(source.includes('com.google.gson')||/^16\.[3-6]$/.test(id))addons.push(['gson-2.13.2.jar','GSON-LICENSE.txt'])
 const lib=process.versions.electron?path.resolve(process.resourcesPath,'../../engine/lib'):path.resolve(__dirname,'../assets/lib')
 const arranged=files.map(([name,body])=>{
   const pkg=body.match(/^\s*package\s+([A-Za-z_]\w*(?:\.[A-Za-z_]\w*)*)\s*;/m)?.[1]
   const safe=pkg&&name!=='Main.java'&&pkg.length<=100&&!pkg.split('.').some(s=>/^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])$/i.test(s))
   return [safe?pkg.replaceAll('.','/')+'/'+name:name,body]
 })
 const src=arranged.map(p=>p[0]).join(' ')
 const names=arranged.map(([n])=>'- '+n).join('\n')
 const parts=arranged.map(([name,body])=>['src/'+name,body])
 const textFile=cases.some(t=>t.textFile),binary=cases.some(t=>t.binaryFile),png=cases.some(t=>t.previewFile),rect=cases.some(t=>t.rectangle)
 let verify=fs.readFileSync(path.join(__dirname,'VerifyExamples.java'),'utf8')
 if(textFile)verify=verify.replaceAll('inventory.txt','mydata.txt')
 if(binary)verify=verify.replace('CHECK_BINARY = false','CHECK_BINARY = true')
 if(png)verify=verify.replace('CHECK_PICTURE = false','CHECK_PICTURE = true')
 if(rect)verify=verify.replace('CHECK_RECTANGLE = false','CHECK_RECTANGLE = true')
 const note=/mydata\.(?:txt|bin)|preview\.png/.test(source)?'普通运行会在当前练习目录写出程序中指定的文件，请使用独立目录并避免覆盖同名资料。检查各用例时会改用单独的临时目录。'+(textFile?'这里的 .saved 对应 mydata.txt。':'')+(png?'这里还核对 preview.png。':'')+(binary?'这里还检查 mydata.bin 是否写出。':''):''
 for(const pair of addons)for(const name of pair)parts.push(['lib/'+name,fs.readFileSync(path.join(lib,name))])
 const include=addons.length?' -cp "lib/*"':''
 const runpath=addons.length?'"out;lib/*"':'out'
 const buildjar=addons.length?'jar cfm App.jar run.mf -C out .':'jar cfe App.jar Main -C out .'
 if(addons.length)parts.push(['run.mf','Manifest-Version: 1.0\r\nMain-Class: Main\r\nClass-Path: '+addons.map(([name])=>'lib/'+name).join(' ')+'\r\n\r\n'])
 const sample=cases.map((c,i)=>{
   const num=String(i+1).padStart(2,'0')
   for(const [ext,text] of [['in',c.input],['out',c.out],['saved',c.file]]){
     if(text==null)continue
     if(typeof text!=='string'||text.length>24000)throw new Error('用例内容过长。')
     parts.push(['cases/'+num+'.'+ext,text+(text&&!text.endsWith('\n')?'\n':'')])
   }
   return '| '+num+' | '+String(c.what||'演示输入').slice(0,90).replaceAll('|','/')+' |'
 }).join('\n')
 const paths=src.split(' ').map(f=>'src/'+f).join(' ')
 const isHTTP=id==='16.6'&&['SlotApi.java','SlotStore.java','Reply.java'].every(n=>files.some(([f])=>f===n))
 const description=`# ${title}

${brief}

## 程序结构

${names}

入口是未命名包中的 Main。源码和用例采用 UTF-8。请先检查代码，在项目根目录打开终端并使用 JDK 8 或更高版本。运行前确保 javac、java 和 jar 来自同一套 JDK。

${addons.length?'## 随附依赖\n\n请保留 lib 文件夹和其中的许可文件。run.mf 已记录相对路径，打包后请将 App.jar 和 lib 一起交付。本练习附带 '+addons.map(([name])=>name).join('、')+'。使用 jdbc:hsqldb:mem: 时，各次启动的数据彼此独立。\n\n':''}## 手动构建与运行

~~~text
mkdir out
javac -encoding UTF-8${include} -d out ${paths}
java -ea -Dfile.encoding=UTF-8 -cp ${runpath} Main
~~~

程序通过标准输入读取数据，输入格式见上面的题意及 cases/01.in。Windows 可以直接在命令提示符中执行 run.cmd，也可以输入 run.cmd < cases\\01.in 读取样例。第一次构建会创建 out 目录，若目录已经存在，可略过 mkdir。

${disk?'inventory.txt 是运行时数据。默认读写启动目录下的同名文件。请使用独立的工作目录，不要与其他项目共用同名文件。测试程序为每个用例准备单独的临时数据目录，不覆盖日常运行时的库存。':'用例分别启动新的进程。若命令行中中文显示不正确，请将终端切换为 UTF-8 后再试。'}

${note}

## 验证

Windows 可以使用 check.cmd。也可先运行上述 javac 命令，再执行下列命令。验证程序会从 cases 中读取输入和期望输出，将输出逐行比对。每次测试最多等待 8 秒。适用对象是自己编写或核对过的控制台程序。

~~~text
javac -encoding UTF-8 -d out tests/VerifyExamples.java
java -Dfile.encoding=UTF-8 -cp out VerifyExamples
~~~

| 用例 | 主要检查 |
| --- | --- |
${sample}

每组用例有 .in 和 .out 两份文本。存在 .saved 文件时，还会核对存档正文。新增用例时按现有数字顺序继续编号。仅通过已有样例无法证明所有情况都正确。

## 制作 JAR

~~~text
${buildjar}
java -ea -Dfile.encoding=UTF-8 -jar App.jar
~~~

${isHTTP?'## 对照本机 HTTP 传输\n\n请先在本目录运行 check.cmd 通过控制台检查，接着运行 check-http.cmd 进行真实本机 HTTP 验收。需要交互时运行 serve.cmd，在浏览器里按步骤试用。详细说明见 本机接口实验.md。\n\n':''}若要只打包业务代码，先将上面第一条 javac 的输出改到一个新的目录，再对那个目录使用 jar 命令。build.cmd 会编译 src 并生成 App.jar。将 App.jar 交给其他使用者时，请一起说明所需 Java 版本、输入格式和存档位置。
`
 const crlf=txt=>txt.replace(/\r?\n/g,'\r\n')
 const pre='@echo off\nsetlocal\ncd /d "%~dp0"\n"%SystemRoot%\\System32\\chcp.com" 65001 >nul\n'
 const build=pre+'if not exist out mkdir out\njavac -encoding UTF-8'+include+' -d out '+paths+'\nif errorlevel 1 exit /b 1\n'+buildjar+'\nif errorlevel 1 exit /b 1\n'
 parts.push(['README.md',description],['build.cmd',crlf(build)],['run.cmd',crlf(pre+'call build.cmd\nif errorlevel 1 exit /b 1\njava -ea -Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 -Dstderr.encoding=UTF-8 -jar App.jar\n')],
   ['check.cmd',crlf(pre+'call build.cmd\nif errorlevel 1 exit /b 1\nif not exist checks mkdir checks\njavac -encoding UTF-8 -d checks tests/VerifyExamples.java\nif errorlevel 1 exit /b 1\njava -Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 -cp checks VerifyExamples\n')],
   ['tests/VerifyExamples.java',verify])
 if(isHTTP){
   const dir=path.join(__dirname,'http-kit')
   for(const f of ['CheckHttp.java','LocalServer.java','index.html','lab.css','lab.js']){
     parts.push(['http/'+f,fs.readFileSync(path.join(dir,f))])
   }
   parts.push(['本机接口实验.md',fs.readFileSync(path.join(dir,'README.md'),'utf8')])
   const initial=pre+'call build.cmd\nif errorlevel 1 exit /b 1\nif not exist http-out mkdir http-out\n'+
      'javac -encoding UTF-8 -cp "out;lib/*" -d http-out http\\LocalServer.java http\\CheckHttp.java\nif errorlevel 1 exit /b 1\n'+
      'java -ea -Dfile.encoding=UTF-8 -Dstdout.encoding=UTF-8 -Dstderr.encoding=UTF-8 -cp "out;lib/*;http-out" '
   parts.push(['serve.cmd',crlf(initial+'LocalServer --open\n')],['check-http.cmd',crlf(initial+'CheckHttp\n')])
 }
 return parts
}
function saveNew(folder,data){
 const parts=material(data)
 const dir=fs.mkdtempSync(path.join(folder,'Java-'+String(data.id||'lesson').replace(/[^a-zA-Z0-9.]/g,'').slice(0,10)+'-'))
 for(const [f,text] of parts){
   const target=path.join(dir,f)
   fs.mkdirSync(path.dirname(target),{recursive:true})
   fs.writeFileSync(target,text,{encoding:'utf8',flag:'wx'})
 }
 return dir
}
module.exports={saveNew,split,material}
