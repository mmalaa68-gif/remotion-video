import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root=path.resolve('.');
const frames=path.join(root,'frames');
const output=path.join(root,'RAQAM_CINEMATIC_01.mp4');

fs.mkdirSync(frames,{recursive:true});

const server=spawn(
  'npx',['vite','--host','127.0.0.1','--port','4173'],
  {stdio:'inherit'}
);

let browser;

const sleep=ms=>new Promise(r=>setTimeout(r,ms));

async function run(){
  await sleep(5000);

  browser=await chromium.launch({
    headless:true,
    args:[
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--use-gl=angle',
      '--use-angle=swiftshader'
    ]
  });

  const page=await browser.newPage({
    viewport:{width:1080,height:1920},
    deviceScaleFactor:1
  });

  await page.goto('http://127.0.0.1:4173',{
    waitUntil:'networkidle'
  });

  await page.waitForFunction('window.ready===true');

  for(let i=0;i<300;i++){
    await page.evaluate(frame=>window.renderFrame(frame),i);

    await page.locator('canvas').screenshot({
      path:path.join(frames,`${String(i).padStart(4,'0')}.png`)
    });

    if(i%30===0) console.log(`Rendered ${i}/300`);
  }

  const ffmpeg=spawn('ffmpeg',[
    '-y',
    '-framerate','30',
    '-i',path.join(frames,'%04d.png'),
    '-f','lavfi',
    '-i','sine=frequency=55:sample_rate=48000:duration=10',
    '-af','volume=0.12,afade=t=out:st=8:d=2,loudnorm=I=-16:TP=-1.5:LRA=11',
    '-c:v','libx264',
    '-preset','medium',
    '-crf','18',
    '-pix_fmt','yuv420p',
    '-c:a','aac',
    '-b:a','192k',
    '-shortest',
    output
  ],{stdio:'inherit'});

  await new Promise((resolve,reject)=>{
    ffmpeg.on('close',code=>{
      code===0?resolve():reject(new Error(`FFmpeg exit ${code}`));
    });
  });

  console.log('OUTPUT:',output);
}

try{
  await run();
}finally{
  if(browser) await browser.close();
  server.kill();
}
