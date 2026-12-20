import * as THREE from 'three';
import { gsap } from 'gsap';

const W=1080,H=1920;
const scene=new THREE.Scene();
scene.background=new THREE.Color('#08090c');
scene.fog=new THREE.FogExp2('#08090c',0.025);

const camera=new THREE.PerspectiveCamera(42,W/H,0.1,100);
camera.position.set(0,1,17);

const renderer=new THREE.WebGLRenderer({
  antialias:true,
  alpha:false,
  powerPreference:'high-performance'
});
renderer.setSize(W,H);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.25;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight('#a4a9b5',0.45));

const gold=new THREE.PointLight('#e4a94c',1800,35);
gold.position.set(5,7,8);
scene.add(gold);

const white=new THREE.PointLight('#d9e5ff',1100,30);
white.position.set(-6,3,5);
scene.add(white);

const red=new THREE.PointLight('#e03e2d',900,25);
red.position.set(0,-6,5);
scene.add(red);

const black=new THREE.MeshStandardMaterial({
  color:'#14171b',metalness:0.85,roughness:0.24
});
const goldMat=new THREE.MeshStandardMaterial({
  color:'#c99a52',metalness:0.9,roughness:0.2
});
const paperMat=new THREE.MeshStandardMaterial({
  color:'#ede7dc',metalness:0.05,roughness:0.72
});
const redMat=new THREE.MeshStandardMaterial({
  color:'#e03e2d',metalness:0.45,roughness:0.3
});

const group=new THREE.Group();
scene.add(group);

// Industrial printing rollers
function roller(y,z,radius,length,material){
  const mesh=new THREE.Mesh(
    new THREE.CylinderGeometry(radius,radius,length,96),
    material
  );
  mesh.rotation.z=Math.PI/2;
  mesh.position.set(0,y,z);
  mesh.castShadow=true;
  group.add(mesh);

  const ringGeo=new THREE.TorusGeometry(radius*0.92,0.045,12,96);
  for(const x of [-length/2,length/2]){
    const ring=new THREE.Mesh(ringGeo,goldMat);
    ring.rotation.y=Math.PI/2;
    ring.position.set(x,y,z);
    group.add(ring);
  }
  return mesh;
}

const rollers=[
  roller(1.5,0,1.05,5.8,black),
  roller(-1.0,0.2,0.75,5.8,goldMat),
  roller(-3.0,0,0.48,5.8,black)
];

// Mechanical side supports
for(const x of [-3.2,3.2]){
  const support=new THREE.Mesh(
    new THREE.BoxGeometry(0.35,6.5,0.8),goldMat
  );
  support.position.set(x,-0.5,-0.1);
  group.add(support);
}

// Paper sheet
const sheet=new THREE.Mesh(
  new THREE.BoxGeometry(4.9,6.2,0.06),
  paperMat
);
sheet.position.set(0,-0.3,1.1);
sheet.rotation.x=-0.12;
group.add(sheet);

// Red ink strip
const ink=new THREE.Mesh(
  new THREE.BoxGeometry(4.8,0.12,0.04),
  redMat
);
ink.position.set(0,1.6,1.17);
group.add(ink);

// 3D typography texture
function textTexture(lines){
  const canvas=document.createElement('canvas');
  canvas.width=1200;
  canvas.height=600;
  const ctx=canvas.getContext('2d');

  ctx.fillStyle='#ede7dc';
  ctx.fillRect(0,0,1200,600);

  ctx.fillStyle='#0f0f0f';
  ctx.font='bold 105px Arial';
  ctx.fillText(lines[0],75,260);

  ctx.fillStyle='#e03e2d';
  ctx.font='bold 85px Arial';
  ctx.fillText(lines[1],75,390);

  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  return texture;
}

const titleMat=new THREE.MeshBasicMaterial({
  map:textTexture(['MATBAAT RAQAM','EST. 2001'])
});

const title=new THREE.Mesh(
  new THREE.PlaneGeometry(5.2,2.6),
  titleMat
);
title.position.set(0,-0.3,1.4);
title.rotation.x=-0.12;
group.add(title);

// Floating metallic geometry
const objects=[];
for(let i=0;i<24;i++){
  const geo=new THREE.BoxGeometry(
    0.12+Math.random()*0.3,
    0.12+Math.random()*0.3,
    0.12+Math.random()*0.3
  );
  const obj=new THREE.Mesh(
    geo,i%3===0?goldMat:black
  );
  obj.position.set(
    (Math.random()-0.5)*11,
    (Math.random()-0.5)*14,
    -2-Math.random()*5
  );
  scene.add(obj);
  objects.push(obj);
}

// Ground grid
const grid=new THREE.GridHelper(30,45,'#765c37','#202329');
grid.position.y=-5;
grid.position.z=-2;
scene.add(grid);

// Timeline
const timeline=gsap.timeline({paused:true});

timeline.fromTo(camera.position,
  {z:21,y:3},
  {z:14,y:0.5,duration:4,ease:'power3.out'},0
);

timeline.fromTo(group.rotation,
  {y:-0.35,x:0.15},
  {y:0.08,x:0,duration:5,ease:'power3.out'},0
);

timeline.fromTo(title.scale,
  {x:0.55,y:0.55,z:0.55},
  {x:1,y:1,z:1,duration:3,ease:'back.out(1.5)'},3
);

timeline.fromTo(gold,
  {intensity:100},
  {intensity:1800,duration:3,ease:'power2.out'},1
);

timeline.fromTo(red,
  {intensity:0},
  {intensity:900,duration:2,ease:'power2.out'},5
);

timeline.to(group.rotation,{
  y:0.2,duration:5,ease:'sine.inOut'
},5);

timeline.to(camera.position,{
  z:12.5,duration:5,ease:'power2.inOut'
},5);

window.renderFrame=(frame)=>{
  const progress=Math.max(0,Math.min(1,frame/299));
  timeline.progress(progress);

  const t=frame/30;

  rollers.forEach((r,i)=>{
    r.rotation.x=t*(0.35+i*0.12);
  });

  objects.forEach((o,i)=>{
    o.rotation.x=t*0.2+i;
    o.rotation.y=t*0.3+i;
    o.position.y+=Math.sin(t+i)*0.0008;
  });

  renderer.render(scene,camera);
};

window.ready=true;
window.renderFrame(0);
</script>
</body>
</html>
