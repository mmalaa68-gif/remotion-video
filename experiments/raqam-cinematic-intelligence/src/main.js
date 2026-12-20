import * as THREE from 'three';
import { gsap } from 'gsap';

const W=1080;
const H=1920;
const FPS=30;
const DURATION=15;

const scene=new THREE.Scene();
scene.background=new THREE.Color('#08090c');
scene.fog=new THREE.FogExp2('#08090c',0.022);

const camera=new THREE.PerspectiveCamera(38,W/H,0.1,100);
camera.position.set(0,0,17);

const renderer=new THREE.WebGLRenderer({
  antialias:true,
  alpha:false,
  powerPreference:'high-performance'
});

renderer.setSize(W,H);
renderer.setPixelRatio(1);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.25;
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;

document.getElementById('stage').prepend(renderer.domElement);

// Lighting
scene.add(new THREE.AmbientLight('#b3b5c0',0.65));

const keyLight=new THREE.SpotLight('#f5d8a1',2400,40,Math.PI/5,0.5,1);
keyLight.position.set(5,8,10);
keyLight.castShadow=true;
scene.add(keyLight);

const fillLight=new THREE.PointLight('#d6e3ff',1100,35);
fillLight.position.set(-7,1,7);
scene.add(fillLight);

const rimLight=new THREE.PointLight('#e03e2d',1400,30);
rimLight.position.set(0,-7,-1);
scene.add(rimLight);

// Materials
const metal=new THREE.MeshStandardMaterial({
  color:'#24272b',
  metalness:0.94,
  roughness:0.2
});

const brass=new THREE.MeshStandardMaterial({
  color:'#c99a52',
  metalness:0.92,
  roughness:0.22
});

const paper=new THREE.MeshStandardMaterial({
  color:'#ede7dc',
  roughness:0.7,
  metalness:0.02
});

const ink=new THREE.MeshStandardMaterial({
  color:'#e03e2d',
  metalness:0.4,
  roughness:0.3
});

// Printing machine
const machine=new THREE.Group();
scene.add(machine);

function roller(y,z,radius,length,material){
  const mesh=new THREE.Mesh(
    new THREE.CylinderGeometry(radius,radius,length,96),
    material
  );

  mesh.rotation.z=Math.PI/2;
  mesh.position.set(0,y,z);
  mesh.castShadow=true;
  mesh.receiveShadow=true;
  machine.add(mesh);

  for(const x of [-length/2,length/2]){
    const ring=new THREE.Mesh(
      new THREE.TorusGeometry(radius*0.96,0.055,12,80),
      brass
    );
    ring.rotation.y=Math.PI/2;
    ring.position.set(x,y,z);
    machine.add(ring);
  }

  return mesh;
}

const cylinders=[
  roller(2.1,0,1.1,6.2,metal),
  roller(-0.2,0.1,0.86,6.2,brass),
  roller(-2.4,0,0.58,6.2,metal)
];

// Mechanical frame
for(const x of [-3.35,3.35]){
  const frame=new THREE.Mesh(
    new THREE.BoxGeometry(0.38,7.4,1.1),
    brass
  );
  frame.position.set(x,-0.1,0);
  frame.castShadow=true;
  machine.add(frame);
}

// Central paper sheet
const sheet=new THREE.Mesh(
  new THREE.BoxGeometry(5.2,7.4,0.065),
  paper
);
sheet.position.set(0,-0.1,1.5);
sheet.castShadow=true;
machine.add(sheet);

// Red printing stripe
const stripe=new THREE.Mesh(
  new THREE.BoxGeometry(5.1,0.18,0.05),
  ink
);
stripe.position.set(0,1.65,1.55);
machine.add(stripe);

// Secondary paper sheets
const sheets=[];
for(let i=0;i<4;i++){
  const s=new THREE.Mesh(
    new THREE.BoxGeometry(4.7,6.4,0.035),
    paper
  );
  s.position.set((i-1.5)*0.09,-0.15,0.4-i*0.12);
  s.rotation.z=(i-1.5)*0.025;
  machine.add(s);
  sheets.push(s);
}

// Metallic geometry around the scene
const floating=[];
for(let i=0;i<34;i++){
  const size=0.09+(i%5)*0.055;
  const geo=new THREE.BoxGeometry(size,size,size);

  const obj=new THREE.Mesh(
    geo,i%4===0?brass:metal
  );

  const a=i*2.399963;
  obj.position.set(
    Math.sin(a)*5.2,
    Math.cos(a*1.7)*8,
    -2-(i%6)
  );

  obj.rotation.set(a,a*0.7,a*0.4);
  scene.add(obj);
  floating.push(obj);
}

// Light beams represented by translucent geometry
const beams=[];
for(let i=0;i<5;i++){
  const beam=new THREE.Mesh(
    new THREE.CylinderGeometry(0.08,1.1,14,32,1,true),
    new THREE.MeshBasicMaterial({
      color:i%2?'#d99b38':'#f3e6ca',
      transparent:true,
      opacity:0.035,
      side:THREE.DoubleSide,
      depthWrite:false
    })
  );

  beam.position.set((i-2)*3.2,1,-4);
  beam.rotation.z=(i-2)*0.09;
  scene.add(beam);
  beams.push(beam);
}

// Particle field
const particleCount=650;
const positions=new Float32Array(particleCount*3);

for(let i=0;i<particleCount;i++){
  const a=i*2.399963;
  positions[i*3]=Math.sin(a)*9;
  positions[i*3+1]=Math.cos(a*1.3)*17;
  positions[i*3+2]=-2-(i%12)*0.7;
}

const particleGeo=new THREE.BufferGeometry();
particleGeo.setAttribute(
  'position',
  new THREE.BufferAttribute(positions,3)
);

const particles=new THREE.Points(
  particleGeo,
  new THREE.PointsMaterial({
    color:'#d5ad70',
    size:0.045,
    transparent:true,
    opacity:0.65,
    sizeAttenuation:true
  })
);
scene.add(particles);

// Timeline
const cards=[...document.querySelectorAll('.scene')];
const counter=document.getElementById('counter');
const progress=document.getElementById('progress');

const timeline=gsap.timeline({paused:true});

cards.forEach((card,i)=>{
  const start=i*DURATION/cards.length;
  const end=start+DURATION/cards.length;

  timeline.set(card,{
    autoAlpha:0,
    y:55,
    scale:0.97
  },start);

  timeline.to(card,{
    autoAlpha:1,
    y:0,
    scale:1,
    duration:0.65,
    ease:'power3.out'
  },start);

  timeline.to(card,{
    autoAlpha:0,
    y:-30,
    duration:0.45,
    ease:'power2.in'
  },end-0.45);
});

// Film camera and animation
window.renderFrame=(frame)=>{
  const t=frame/FPS;
  const clamped=Math.min(t,DURATION-1/FPS);

  timeline.seek(clamped,false);

  const phase=Math.floor(clamped/(DURATION/8))+1;
  counter.textContent=
    `${String(phase).padStart(2,'0')} / 08`;

  progress.style.width=`${clamped/DURATION*100}%`;

  // Cinematic camera movement
  camera.position.x=Math.sin(t*0.55)*0.8;
  camera.position.y=Math.sin(t*0.3)*0.45;
  camera.position.z=17-3.2*(t/DURATION);
  camera.lookAt(0,0,0);

  // Machine rotation
  machine.rotation.y=
    -0.2+Math.sin(t*0.38)*0.13;

  machine.rotation.x=
    0.07+Math.sin(t*0.3)*0.035;

  cylinders.forEach((c,i)=>{
    c.rotation.x=t*(0.42+i*0.12);
  });

  sheets.forEach((s,i)=>{
    s.position.y=-0.15+Math.sin(t*0.8+i)*0.025;
  });

  floating.forEach((o,i)=>{
    o.rotation.x=i*0.3+t*0.22;
    o.rotation.y=i*0.2+t*0.17;
    o.position.y+=Math.sin(t+i)*0.0005;
  });

  particles.rotation.y=t*0.012;
  particles.rotation.x=Math.sin(t*0.1)*0.025;

  beams.forEach((b,i)=>{
    b.material.opacity=0.025+
      Math.sin(t*1.2+i)*0.012;
  });

  keyLight.intensity=2200+Math.sin(t*1.3)*180;
  rimLight.intensity=1100+Math.sin(t*0.9)*260;

  renderer.render(scene,camera);
};

window.ready=true;
window.renderFrame(0);
