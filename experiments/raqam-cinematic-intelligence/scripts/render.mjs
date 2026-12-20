import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT=path.resolve('.');
const FRAMES=path.join(ROOT,'frames');
const OUTPUT=path.join(ROOT,'MATBAAT_RAQAM_CINEMATIC.mp4');
const PORT=4173;
const TOTAL=450;

fs.mkdirSync(FRAMES,{recursive:true});

const server=spawn(
  'npx',
  ['vite','--host','127.0.0.1','--port',String(PORT),'--strictPort'],
  {stdio:'inherit'}
);

let browser;

const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));

async function startServer(){
  for(let i=0;i<60;i++){
    try{
      const response=await fetch(`http://127.0.0.1:${PORT}`);
      if(response.ok) return;
    }catch{}
    await sleep(1000);
  }
  throw new Error('Vite server failed to start');
}

async function render(){
  await startServer();

  browser=await chromium.launch({
    headless:true,
    args:[
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--disable-gpu-sandbox'
    ]
  });

  const page=await browser.newPage({
    viewport:{width:1080,height:1920},
    deviceScaleFactor:1
  });

  page.on('pageerror',error=>{
    console.error('Browser error:',error);
  });

  await page.goto(`http://127.0.0.1:${PORT}`,{
    waitUntil:'networkidle'
  });

  await page.waitForFunction(
    'window.ready === true',
    null,
    {timeout:60000}
  );

  for(let i=0;i<TOTAL;i++){
    await page.evaluate(
      frame=>window.renderFrame(frame),
      i
    );

    await page.locator('#stage').screenshot({
      path:path.join(
        FRAMES,
        `${String(i).padStart(4,'0')}.png`
      ),
      animations:'disabled'
    });

    if(i%30===0){
      console.log(`RENDER: ${i}/${TOTAL} frames`);
    }
  }

  console.log('All frames rendered.');
  console.log('Encoding MP4...');

  const ffmpeg=spawn('ffmpeg',[
    '-y',
    '-framerate','30',
    '-start_number','0',
    '-i',path.join(FRAMES,'%04d.png'),
    '-i',path.join(ROOT,'music.wav'),
    '-map','0:v:0',
    '-map','1:a:0',
    '-vf','format=yuv420p',
    '-c:v','libx264',
    '-preset','medium',
    '-crf','17',
    '-profile:v','high',
    '-level','4.2',
    '-r','30',
    '-c:a','aac',
    '-b:a','256k',
    '-af','loudnorm=I=-16:TP=-1.5:LRA=11',
    '-t','15',
    '-movflags','+faststart',
    OUTPUT
  ],{stdio:'inherit'});

  await new Promise((resolve,reject)=>{
    ffmpeg.on('close',code=>{
      if(code===0) resolve();
      else reject(new Error(`FFmpeg exited with ${code}`));
    });
  });

  const stat=fs.statSync(OUTPUT);
  if(stat.size<100000){
    throw new Error('Output MP4 is unexpectedly small');
  }

  console.log('SUCCESS:',OUTPUT);
  console.log('SIZE:',stat.size);
}

try{
  await render();
}finally{
  if(browser) await browser.close();
  server.kill();
}
