// Record only the game's Web Audio bus, never microphone or device output.
import {chromium} from 'playwright-core'
import {createServer} from 'vite'
import {mkdirSync,writeFileSync} from 'node:fs'
const root='build/stage7/audio'
mkdirSync(root,{recursive:true})
const server=await(await createServer()).listen()
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'})
try{
 const p=await browser.newPage()
 await p.goto(server.resolvedUrls.local[0])
 await p.click('.setup')
 await p.check('[name=tuning]')
 await p.click('.mix button')
 await p.click('.free-lab')
 await p.evaluate(async()=>{
 const {sound}=await import('/src/audio/sound.ts')
 const c=sound.ctx
 const tap=c.createMediaStreamDestination()
 sound.buses.master.connect(tap)
 const recorder=new MediaRecorder(tap.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:80000})
 const chunks=[]
 recorder.ondataavailable=e=>chunks.push(e.data)
 window.finish=()=>new Promise(resolve=>{
 recorder.onstop=async()=>{
 const b=new Uint8Array(await new Blob(chunks).arrayBuffer())
 let str=''
 for(let i=0;i<b.length;i+=8192)str+=String.fromCharCode(...b.subarray(i,i+8192))
 resolve(btoa(str))
 }
 recorder.stop()
 })
 recorder.start()
 })
 await p.waitForTimeout(600)
 await p.click('[data-id="RF-04"]')
 await p.waitForTimeout(1300)
 for(const hz of [43,46,48,49,50,50.33]){
 await p.fill('[name=hz]',String(hz))
 await p.waitForTimeout(850)
 }
 await p.click('.run')
 await p.waitForTimeout(1400)
 await p.keyboard.press('Escape')
 await p.click('[data-id="OS-05"]')
 await p.waitForTimeout(1250)
 await p.click('[data-mode="Three"]')
 await p.waitForTimeout(850)
 await p.click('.run')
 await p.waitForTimeout(1800)
 await p.keyboard.press('Escape')
 await p.keyboard.press('Escape')
 await p.click('.title button:first-of-type')
 await p.click('.letter button:first-of-type')
 await p.waitForSelector('.film')
 await p.waitForTimeout(6500)
 const encoded=await p.evaluate(()=>window.finish())
 writeFileSync(root+'/Field-demo.webm',Buffer.from(encoded,'base64'))
 console.log('Field demo',Buffer.from(encoded,'base64').length)
}finally{await browser.close();await server.close()}
