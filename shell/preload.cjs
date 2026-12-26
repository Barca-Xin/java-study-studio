const {contextBridge,ipcRenderer}=require('electron')
const api={}
for(const key of ['refreshCourse','swingExample','mentor','materials','project','init','versions','pick','run','stop','save','open','folder','javac']) api[key]=(...args)=>ipcRenderer.invoke('lab:'+key,...args)
api.onMentorText=listener=>{
  const cb=(_,obj)=>listener(obj)
  ipcRenderer.on('lab:mentorText',cb)
  return ()=>ipcRenderer.removeListener('lab:mentorText',cb)
}
contextBridge.exposeInMainWorld('studio',api)
