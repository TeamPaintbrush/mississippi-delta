"""Capture the studio encounter as a reference MP3. Requires Chromium and ffmpeg."""
import base64
import subprocess
from pathlib import Path
from shutil import which
from zipfile import ZipFile
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[2]
with ZipFile(root/'viewer/developer/Developer-Cast.zip') as bundle:
    html=bundle.read('music.html')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=which('chromium'))
    page=browser.new_page(offline=True)
    page.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html'))
    page.add_init_script("""{
      const connect=AudioNode.prototype.connect
      AudioNode.prototype.connect=function(target,...rest){
        if(target===this.context.destination&&!window.recording){
          const stream=this.context.createMediaStreamDestination()
          connect.call(this,stream)
          window.recording=new MediaRecorder(stream.stream,{mimeType:'audio/webm;codecs=opus'})
          recording.start()
        }
        return connect.call(this,target,...rest)
      }
    }""")
    page.goto('http://localhost:3456/music.html')
    page.click('#demo')
    page.wait_for_function("document.querySelector('#section').textContent.includes('Resolution')",timeout=60000)
    page.wait_for_timeout(5300)
    page.click('#play')
    raw=page.evaluate("""async()=>{
      const clip=await new Promise(resolve=>{
        recording.ondataavailable=e=>resolve(e.data)
        recording.stop()
      })
      const reader=new FileReader()
      return new Promise(resolve=>{
        reader.onload=()=>resolve(reader.result.split(',')[1])
        reader.readAsDataURL(clip)
      })
    }""")
    browser.close()
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','pipe:0','-af',
                'loudnorm=I=-17:TP=-2:LRA=11,areverse,afade=t=in:st=0:d=1.3,areverse',
                '-ar','44100','-b:a','160k',str(root/'art/adaptive-score.mp3')],
               input=base64.b64decode(raw),check=True)
