import {selected,wishes,openGift} from './selection.js';
import * as T from './three.module.min.js';
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js';
import {finish} from './materials.js';
import {GLTFLoader} from './GLTFLoader.js';

const canvas = document.querySelector('canvas');
const renderer = new T.WebGLRenderer({canvas, antialias:true, powerPreference:'low-power'});
const scene = new T.Scene();
const camera = new T.PerspectiveCamera(38,1,.1,60);
scene.background = new T.Color(0x416bb0);
scene.fog = new T.FogExp2(0x354784,.038);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const colors = new Map();
const sphere = new T.SphereGeometry(.5,24,16);
const cube = new T.BoxGeometry();
function group(parent){
  const g=new T.Group();
  parent.add(g);
  return g;
}
function mesh(parent,geometry,color,x,y,z,w,h,d){
  if(!colors.has(color)) colors.set(color,new T.MeshStandardMaterial({color,roughness:.65}));
  const m=new T.Mesh(geometry,colors.get(color));
  m.position.set(x,y,z);
  m.scale.set(w,h,d);
  parent.add(m);
  return m;
}
function block(parent,color,x,y,z,w,h,d){
  return mesh(parent,cube,color,x,y,z,w,h,d);
}
function ball(parent,color,x,y,z,w,h=w,d=w){
  return mesh(parent,sphere,color,x,y,z,w,h,d);
}
const loader = new GLTFLoader();
async function model(name,parent){
  const response=await fetch(new URL('assets/'+name+'.glb.gz',import.meta.url));
  if(!response.ok)throw new Error('Could not load '+name);
  const bytes=await response.arrayBuffer();
  const compressed=new Uint8Array(bytes)[0]===31;
  const data=compressed
    ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
    : bytes;
  const {scene:object}=await loader.parseAsync(data,'');
  finish(object,name);
  parent.add(object);
  return object;
}
scene.add(new T.HemisphereLight(0xfff0de,0xd2a6b9,1.72));
const sunlight=new T.DirectionalLight(0xffe4c5,2.42);
sunlight.position.set(-4,7,5);
scene.add(sunlight);
const rim=new T.DirectionalLight(0xa8ddff,4.8);
rim.position.set(4,3,-4);
scene.add(rim);
const fill=new T.DirectionalLight(0xffd79e,.95);
fill.position.set(3,1,4);
scene.add(fill);
const street=group(scene);
const softbox=new T.DirectionalLight(0xfff0df,1.05);
softbox.position.set(-2,4,3);
scene.add(softbox);
const glowTex=document.createElement('canvas');
glowTex.width=glowTex.height=128;
const lightPaint=glowTex.getContext('2d');
const sky=lightPaint.createLinearGradient(0,0,0,128);
sky.addColorStop(0,'#203d91');
sky.addColorStop(.75,'#617ccb');
sky.addColorStop(1,'#d198cd');
lightPaint.fillStyle=sky;
lightPaint.fillRect(0,0,128,128);
const skyMap=new T.CanvasTexture(glowTex);
skyMap.colorSpace=T.SRGBColorSpace;
scene.background=skyMap;

const wood=document.createElement('canvas');
wood.width=512;
wood.height=128;
const grain=wood.getContext('2d');
grain.fillStyle='#b7703d';
grain.fillRect(0,0,512,128);
for(let n=0;n<240;n++){
  const x=Math.random()*512,y=Math.random()*128;
  grain.strokeStyle=n%3?'#61311c40':'#ffd69150';
  grain.lineWidth=1+Math.random()*2;
  grain.beginPath();
  grain.moveTo(x,y);
  grain.bezierCurveTo(x+25,y-6,x+56,y+5,x+Math.random()*150,y);
  grain.stroke();
}
for(const x of [84,330]){
  grain.strokeStyle='#67371f82';
  for(let i=1;i<5;i++){
    grain.beginPath();
    grain.ellipse(x,54,6*i,2*i,.14,0,Math.PI*2);
    grain.stroke();
  }
}
const woodTexture=new T.CanvasTexture(wood);
woodTexture.colorSpace=T.SRGBColorSpace;
const plankMaterial=new T.MeshStandardMaterial({map:woodTexture,bumpMap:woodTexture,bumpScale:.035,roughness:.85});
const plank=new RoundedBoxGeometry(3.1,.22,2.75,2,.035);

block(street,0xa9c6f4,0,-2.3,0,50,.25,50);
for(let i=-4;i<=4;i++){
  const height=6+Math.abs(i%3)*1.6;
  block(street,i%2?0x242048:0x18294a,i*3,height/2-2,-10,2.9,height,3);
  for(let j=0;j<4;j++){
    for(const side of [-1,1]){
      const windowLight=block(street,0xffb85c,i*3+side*.63,j*1.35-1,-8.48,.68,.83,.05);
      windowLight.material=new T.MeshBasicMaterial({color:(i+j+side)%3?0xffa653:0x364e7a});
    }
  }
}
// Soft halos are shared by the street lights and the van.
const halo=document.createElement('canvas');
halo.width=halo.height=64;
const brush=halo.getContext('2d');
const gradient=brush.createRadialGradient(32,32,0,32,32,32);
gradient.addColorStop(0,'#ffae4588');
gradient.addColorStop(.35,'#ff913b33');
gradient.addColorStop(1,'#ff9c3200');
brush.fillStyle=gradient;
brush.fillRect(0,0,64,64);
const glowMap=new T.CanvasTexture(halo);
const glowMaterial=new T.SpriteMaterial({map:glowMap,blending:T.AdditiveBlending,depthWrite:false});
function haloAt(parent,x,y,z,size){
  const light=new T.Sprite(glowMaterial);
  light.position.set(x,y,z);
  light.scale.setScalar(size);
  parent.add(light);
}
for(let i=-3;i<=3;i++){
  for(const side of [-1,1]){
    const x=i*3+side*.63;
    block(street,0x283557,x,3.05,-8.4,.09,.83,.06);
    block(street,0x283557,x,3.05,-8.4,.68,.08,.06);
    if((i+side)%3)haloAt(street,x,3.05,-8.36,2.6);
  }
}
for(let i=-3;i<=3;i++){
  const x=i*3;
  block(street,0x182a51,x,1.1,-8.39,.15,6,.16);
  for(let j=0;j<4;j++){
    const y=j*1.35-1;
    for(const side of [-1,1]){
      block(street,0x192749,x+side*.63,y-.45,-8.37,.84,.08,.23);
      block(street,0xc6d3ef,x+side*.63,y-.39,-8.34,.81,.06,.22);
      if(j!==3)block(street,0x243557,x+side*.63,y,-8.39,.06,.83,.08);
    }
  }
}
for(let i=-3;i<=3;i++){
  const x=i*3;
  const height=6+Math.abs(i%3)*1.6;
  block(street,0x182849,x,height-2,-8.46,3,.18,.35);
  for(let k=0;k<6;k++)ball(street,0xb7caf3,x-1.25+k*.5,height-1.9,-8.44,.85,.29+.08*Math.sin(k),.46);
}
const lamp=group(street);
lamp.position.set(-2.45,0,-3.8);
block(lamp,0x202946,0,1.15,0,.14,6.7,.14);
block(lamp,0x202946,.4,4.4,0,.95,.13,.17);
ball(lamp,0x1d2540,.83,4.32,0,.78,.4,.78);
const lampBulb=ball(lamp,0xffd872,.83,4.13,0,.57,.42,.57);
lampBulb.material=new T.MeshBasicMaterial({color:0xffd872});
haloAt(lamp,.83,4.13,.31,2.3);
for(let i=0;i<12;i++){
  const x=-3.65+i*.67;
  const y=3.77-.47*Math.sin(i*Math.PI/11);
  const bulb=ball(street,0xffbf63,x,y,-5.4,.095);
  bulb.material=new T.MeshBasicMaterial({color:0xffcf78});
  haloAt(street,x,y,-5.3,.54);
}
const van=group(street);
van.position.set(1.55,-.45,-4.7);
van.rotation.y=-.35;
mesh(van,new RoundedBoxGeometry(6,2.7,2,3,.37),0x0d756f,0,0,0,1,1,1);
block(van,0x244461,-2.03,.47,1.02,1.15,1.02,.06);
block(van,0xf7d89a,0,-.36,1.02,5.7,.1,.04);
for(const x of [-2,2]){
  ball(van,0x202238,x,-1.04,.94,1.2,1.2,.5);
  ball(van,0xb6d2d9,x,-1.04,1.16,.62,.62,.14);
}
for(let i=0;i<10;i++){
  ball(van,0xfff6e5,-2.7+i*.6,1.3,.26,1.3,.32,1.8);
  const bulb=ball(van,0xffbd50,-2.7+i*.6,1.02-.23*Math.sin(i*.7),1,.17);
  bulb.material=new T.MeshBasicMaterial({color:0xffbd50});
  haloAt(van,bulb.position.x,bulb.position.y,1.15,.54);
}
for(const x of [-.55,.8,2]){
  for(let i=0;i<3;i++)block(van,0xe6ffff,x,.32,1.03,.08,.86,.04).rotation.z=i*Math.PI/3;
}
for(let i=0;i<5;i++){
  const board=mesh(street,plank,0x885037,0,-2.1+i*.23,0,1,1,1);
  board.material=plankMaterial;
  block(street,0x502c24,0,-2.21+i*.23,0,3.06,.035,2.7);
}
block(street,0xb77648,0,-1.01,0,3.3,.19,2.91);
for(let i=0;i<13;i++){
  const x=-1.53+i*.255;
  ball(street,0xdce7ff,x,-.93,1.22,.64,.25+.075*Math.sin(i*2),.62);
}
for(let i=0;i<18;i++){
  const x=-5.4+i*.6;
  ball(street,0xb3cdfb,x,-2.11,-2.6,1.6,.62+.36*Math.sin(i*1.45),1.5);
}
for(const x of [-1.38,1.38]){
  block(street,0xb07346,x,-1.62,1.42,.24,1.1,.14);
  for(const y of [-1.25,-1.97])ball(street,0xecb357,x,y,1.5,.1,.1,.05);
}
block(street,0xc58b5b,0,-1.98,1.42,2.55,.16,.12);
for(const x of [-1.42,1.42]){
  for(let i=0;i<6;i++){
    const clump=ball(street,0xf0f6ff,x+(Math.random()-.5)*.34,-2.17,1.6+i*.15,.8,.21+Math.random()*.25,.78);
    clump.rotation.z=.2*Math.sin(i);
  }
}
const present=group(scene);
const shadeCanvas=document.createElement('canvas');
shadeCanvas.width=shadeCanvas.height=128;
const shade=shadeCanvas.getContext('2d');
const fade=shade.createRadialGradient(64,64,18,64,64,64);
fade.addColorStop(0,'#331124b5');
fade.addColorStop(.62,'#33112480');
fade.addColorStop(1,'#33112400');
shade.fillStyle=fade;
shade.fillRect(0,0,128,128);
const shadow = new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadeCanvas),transparent:true,depthWrite:false}));
shadow.rotation.x=-Math.PI/2;
shadow.position.y=-.904;
shadow.scale.set(1.91,1.72,1);
scene.add(shadow);
const floorShadow=shadow.clone();
floorShadow.position.set(0,-2.17,.4);
floorShadow.scale.set(2.55,2.2,1);
scene.add(floorShadow);
const lanternLight=new T.PointLight(0xffa438,8,5);
lanternLight.position.set(-1.5,3.45,-2.9);
scene.add(lanternLight);
const softShade=shadow.clone();
softShade.position.set(0,.202,.04);
softShade.scale.set(1.24,.86,1);
softShade.material=shadow.material.clone();
softShade.material.opacity=.64;
const [box,lid]=await Promise.all([model('box',present),model('lid',present)]);
lid.position.y=.98;
lid.add(softShade);
const tag=group(lid);
tag.position.set(.58,-.56,1.4);
tag.rotation.z=.14;
function printCard(text,small){
  const surface=document.createElement('canvas');
  surface.width=small?384:1024;
  surface.height=small?410:600;
  const c=surface.getContext('2d');
  const w=surface.width,h=surface.height;
  c.fillStyle=small?'#c4f4c7':'#fff6d9';
  c.fillRect(0,0,w,h);
  for(let i=0;i<w*h/5;i++){
    c.fillStyle=i%2?'#73493212':'#ffffff35';
    c.fillRect(Math.random()*w,Math.random()*h,2,1);
  }
  c.strokeStyle=small?'#2f755d':'#cc3441';
  c.lineWidth=5;
  c.strokeRect(18,18,w-36,h-36);
  c.fillStyle='#172b48';
  c.textAlign='center';
  c.textBaseline='middle';
  c.font=small?'bold 86px sans-serif':'bold 55px sans-serif';
  const lines=[];
  let line='';
  for(const word of text.split(' ')){
    if(c.measureText(line+' '+word).width>w-105 && line){lines.push(line);line='';}
    line+=(line?' ':'')+word;
  }
  lines.push(line);
  lines.forEach((row,i)=>c.fillText(row,w/2,(small?200:244)+(i-(lines.length-1)/2)*73));
  if(!small){
    for(const side of [1,-1]){
      c.save();
      c.translate(side===1?62:w-62,side===1?62:h-62);
      c.rotate(side===1?0:Math.PI);
      c.fillStyle='#16815a';
      for(const angle of [-.4,.8]){
        c.beginPath();
        c.ellipse(16,10,30,12,angle,0,Math.PI*2);
        c.fill();
      }
      c.fillStyle='#db2836';
      for(const x of [-10,10]){
        c.beginPath();c.arc(x,-5,11,0,Math.PI*2);c.fill();
      }
      c.restore();
    }
    c.font='bold italic 78px Georgia, serif';
    c.fillStyle='#ce2939';
    c.fillText('Merry Christmas!',w/2,490);
  }
  const texture=new T.CanvasTexture(surface);
  texture.colorSpace=T.SRGBColorSpace;
  const face=new T.Mesh(new T.PlaneGeometry(small?.86:2.66,small?.92:1.56),
    new T.MeshBasicMaterial({map:texture,side:T.DoubleSide}));
  return face;
}
tag.add(printCard('Tap the gift',true));
const gift=await model(selected,scene);
const bubbles=group(gift);
const sparks=group(gift);
const sparkColors={Rocket:0xffd475,Star:0xfff494,Cactus:0xff98ad,Lollipop:0x68faf1};
if(selected in sparkColors){
  const material=new T.MeshBasicMaterial({color:sparkColors[selected]});
  for(let i=0;i<7;i++){
    const spark=new T.Mesh(new T.OctahedronGeometry(.075),material);
    spark.position.set(Math.cos(i*2.4)*1.08,Math.sin(i*2.4)*.85,.3);
    spark.scale.y=1.85;
    sparks.add(spark);
  }
}
if(selected==='Duck'){
  for(let i=0;i<5;i++){
    const bubble=ball(bubbles,0x92eeff,(i%2?1:-1)*(.8+Math.random()*.32),.2+i*.24,.2,.15+i*.025);
    bubble.material=new T.MeshPhongMaterial({color:0x8cdfff,transparent:true,opacity:.52,shininess:95,specular:0xffffff});
  }
}
gift.visible=false;
const card=printCard(wishes[selected],false);
scene.add(card);
card.visible=false;
const contactShadow=shadow.clone();
contactShadow.position.set(0,.805,0);
contactShadow.scale.set(1.14,1,1);
contactShadow.material=shadow.material.clone();
contactShadow.material.opacity=.65;
present.add(contactShadow);
contactShadow.visible=false;
const glow=new T.PointLight(0xffcf5c,0,5);
glow.position.set(0,.65,.2);
scene.add(glow);
const snow=new T.BufferGeometry();
const flakes=new Float32Array(330*3);
for(let i=0;i<flakes.length;i+=3){
  flakes[i]=Math.random()*17-8.5;
  flakes[i+1]=Math.random()*12-2;
  flakes[i+2]=Math.random()*12-9;
}
snow.setAttribute('position',new T.BufferAttribute(flakes,3));
const flakeCanvas=document.createElement('canvas');
flakeCanvas.width=flakeCanvas.height=32;
const flakeBrush=flakeCanvas.getContext('2d');
const flakeFade=flakeBrush.createRadialGradient(16,16,2,16,16,16);
flakeFade.addColorStop(0,'#fff');
flakeFade.addColorStop(1,'#ffffff00');
flakeBrush.fillStyle=flakeFade;
flakeBrush.fillRect(0,0,32,32);
const snowfall=new T.Points(snow,new T.PointsMaterial({map:new T.CanvasTexture(flakeCanvas),color:0xffffff,size:.105,opacity:.92,transparent:true,depthWrite:false}));
scene.add(snowfall);
const confetti=group(scene);
const particles=[];
for(let i=0;i<52;i++){
  const piece=block(confetti,[0xffcd23,0x50dfc6,0xff5986,0xaade48][i%4],0,0,0,.09,.16,.025);
  particles.push([piece,(Math.random()-.5)*6,Math.random()*4+3,Math.random()*2]);
}
confetti.visible=false;
const clamp=t=>Math.min(1,Math.max(0,t));
const ease=t=>1-Math.pow(1-clamp(t),3);
let opened=false,start=0,drag=0,spin=0,react=0;
function resize(){
  const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65,Math.sqrt(1500000/(w*h))));
  renderer.setSize(w,h,false);
  camera.aspect=w/h;
  camera.updateProjectionMatrix();
  const distance=Math.max(8.85,5.02/camera.aspect);
  camera.position.set(0,1.75+distance*.15,distance);
  camera.lookAt(0,camera.aspect>1?.46:.73,0);
}
resize();
addEventListener('resize',resize);
function open(){
  if(opened)return;
  opened=true;
  openGift(canvas);
  start=performance.now();
}
canvas.addEventListener('pointerdown',event=>{
  canvas.setPointerCapture?.(event.pointerId);
  drag=event.clientX;
  if(opened)react=performance.now();
});
function tryOpen(event){
  if(!opened && event.isPrimary && event.button===0){
    const pointer=new T.Vector2(event.clientX/innerWidth*2-1,1-event.clientY/innerHeight*2);
    const ray=new T.Raycaster();
    ray.setFromCamera(pointer,camera);
    if(ray.intersectObject(present,true).length)open();
  }
}
canvas.addEventListener('pointerdown',event=>{if(event.pointerType==='mouse')tryOpen(event);});
canvas.addEventListener('pointerup',event=>{if(event.pointerType!=='mouse')tryOpen(event);});
canvas.addEventListener('pointermove',event=>{
  if(!opened || !event.buttons || (canvas.hasPointerCapture && !canvas.hasPointerCapture(event.pointerId)))return;
  spin+=(event.clientX-drag)*.012;
  drag=event.clientX;
});
canvas.addEventListener('keydown',event=>{
  if(event.key==='Enter'||event.key===' '){event.preventDefault();open();}
  if(event.key==='ArrowLeft'||event.key==='ArrowRight')spin+=event.key==='ArrowLeft'?-0.3:0.3;
});
function animate(now){
  const time=now/1000;
  if(!reduced){
    snowfall.position.y=-(time*.42)%3;
    snowfall.position.x=Math.sin(time*.44)*.16;
  }
  if(!opened){
    present.rotation.y=-.18+(reduced?0:.05*Math.sin(time*2));
    present.position.y=reduced?0:.045*Math.sin(time*3);
    tag.rotation.z=.13+(reduced?0:.09*Math.sin(time*2.5));
  }else{
    const t=reduced?4:(now-start)/1000;
    const jump=clamp((t-.25)/1.15);
    const rise=ease((t-.32)/1.1);
    const reveal=ease((t-1.15)/.86);
    present.rotation.y=-.18*(1-ease(t));
    present.position.y=0;
    present.scale.y=1-.14*Math.sin(Math.PI*clamp(t/.32));
    lid.position.set(-3.5*jump,.98+3.1*Math.sin(Math.PI*jump),-1.7*jump);
    lid.rotation.z=.92*jump;
    lid.visible=t<1.5;
    tag.visible=t<.3;
    glow.intensity=9*Math.sin(Math.PI*clamp(t/1.65));
    gift.visible=t>.32;
    contactShadow.visible=t>.6;

    bubbles.position.y=reduced?0:.1*Math.sin(time*2);
    gift.position.y=-.15+1.88*rise+.56*Math.sin(Math.PI*clamp((t-.32)/1.1));
    gift.rotation.y=spin+(1-rise)*Math.PI*1.4+(selected==="Duck"?.09:0);
    const bounce=react?clamp((now-react)/570):1;
    gift.rotation.z=reduced?0:.055*Math.sin(time*2.5)+.34*Math.sin(bounce*Math.PI*2)*(1-bounce);
    gift.position.y+=reduced?0:.06*Math.sin(time*3)+.32*Math.sin(bounce*Math.PI);
    if(!reduced){
      const entrance=clamp((t-.35)/1.5);
      const motion=Math.sin(entrance*Math.PI)+Math.sin(bounce*Math.PI);
      const beat=Math.sin(time*7);
      sparks.rotation.z=time*.75;
      sparks.children.forEach((spark,index)=>spark.scale.setScalar(.6+.42*Math.sin(time*4+index)));
      switch(selected){
        case 'Penguin':
          gift.position.x=.52*motion*Math.sin(entrance*6);
          gift.rotation.z+=.42*motion*beat;
          break;
        case 'Bear':
          gift.scale.set(1+.1*motion,1-.08*motion,1+.1*motion);
          gift.rotation.x=-.18*motion;
          break;
        case 'Lollipop':
          gift.rotation.z+=Math.PI*2*ease(entrance)+Math.PI*2*ease(bounce);
          break;
        case 'Rocket':
          gift.position.x=.64*motion*Math.sin(entrance*5);
          gift.rotation.z+=.5*motion*Math.cos(entrance*6);
          gift.position.y+=.08*beat;
          break;
        case 'Gingerbread':
          gift.rotation.z+=.31*motion*beat;
          gift.position.x=.28*motion*Math.cos(time*7);
          break;
        case 'Cactus':
          gift.scale.set(1-.08*motion,1+.15*motion,1-.08*motion);
          gift.rotation.z+=.16*motion*beat;
          break;
        case 'Star':
          gift.rotation.y+=Math.PI*2*ease(entrance)+Math.PI*2*ease(bounce);
          gift.position.y+=.13*motion;
          break;
      }
    }
    card.visible=reveal>.25;
    card.position.set(0,-1.56+reveal*1.38,1.89);
    card.rotation.x=-.21;
    card.rotation.z=.06;
    card.scale.setScalar(Math.max(.01,reveal));
    confetti.visible=t>.25&&t<2.2;
    if(confetti.visible){
      const dt=t-.25;
      for(const [object,vx,vy,vz] of particles){
        object.position.set(vx*dt,.83+vy*dt-4.8*dt*dt,vz*dt);
        object.rotation.set(dt*5,vx*dt,vy*dt);
      }
    }
  }
  renderer.render(scene,camera);
  if(canvas.hidden){
    canvas.hidden=false;
    document.getElementById('card').hidden=true;
  }
  requestAnimationFrame(animate);
}
requestAnimationFrame(animate);
