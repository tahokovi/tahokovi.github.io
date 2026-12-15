import {print} from './collection.js'
self.onmessage=({data})=>{
  const {w,h,dpr,trim,key}=data
  const sheet=new OffscreenCanvas(w,h)
  sheet.getContext('2d',{willReadFrequently:true})
  print(sheet,key,trim,dpr)
  const painted=sheet.transferToImageBitmap()
  self.postMessage(painted,[painted])
}
