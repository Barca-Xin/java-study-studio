// Verify the submitted picture separately from anything the student's program prints.
export function verifyRectangle(image,input){
 const [x,y]=input.trim().split(/\s+/).map(Number)
 const {width,height,data}=image
 if(width!==240||height!==150)return '保留 240 × 150 的预览画布，实际为 '+width+' × '+height+'。'
 for(let row=0;row<height;row++)for(let col=0;col<width;col++){
    const i=4*(row*width+col)
    const inside=col>=x&&col<x+80&&row>=y&&row<y+45
    const green=inside?200:255,blue=inside?0:255
    if(data[i]!==255||data[i+1]!==green||data[i+2]!==blue||data[i+3]!==255){
      const actual='RGB('+data[i]+', '+data[i+1]+', '+data[i+2]+')'
      return '第一个不同的像素在 ('+col+', '+row+')，这里应是'+(inside?'橙色填充':'白色背景')+'，读到 '+actual+'。检查起点、宽高、填充方法和背景绘制。'
    }
 }
 return ''
}
export async function gradePicture(result,spec){
 if(!spec?.rectangle||!result?.preview)return
 try{
    const bytes=Uint8Array.from(atob(result.preview),ch=>ch.charCodeAt(0))
    const image=await createImageBitmap(new Blob([bytes],{type:'image/png'}))
    try{
      const ctx=new OffscreenCanvas(image.width,image.height).getContext('2d',{willReadFrequently:true})
      ctx.drawImage(image,0,0)
      result.pictureIssue=verifyRectangle(ctx.getImageData(0,0,image.width,image.height),spec.input)
    }finally{image.close()}
 }catch(e){
    result.pictureIssue='预览图不能完整读取。保留课堂提供的 preview 方法，再运行一次。'
 }
}
