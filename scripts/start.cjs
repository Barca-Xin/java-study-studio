'use strict'
const path = require('node:path')
const fs = require('node:fs')
const {spawn} = require('node:child_process')
const {ui} = require('./bootstrap.cjs')
if (!fs.existsSync(path.join(ui,'resources','app.asar'))) {
  console.error('请先运行 npm run build。')
  process.exitCode = 1
} else {
  const env={...process.env}
  delete env.ELECTRON_RUN_AS_NODE
  const app=spawn(path.join(ui,'electron.exe'),[],{stdio:'inherit',env,cwd:ui,windowsHide:true})
  app.on('error',e=>{console.error(e.message); process.exitCode=1})
  app.on('exit',n=>{process.exitCode=n??1})
}
