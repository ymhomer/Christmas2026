import * as T from './three.module.min.js';

// Tileable height and colour relief, shared by every part of a material.
const textures=new Map();
function surface(kind){
  if(textures.has(kind))return textures.get(kind);
  const size=256;
  const data=new Uint8Array(size*size*4);
  let seed=12;
  const noise=()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
  for(let y=0;y<size;y++){
    for(let x=0;x<size;x++){
      const i=(x+y*size)*4;
      const n=noise()-.5;
      const weave=Math.sin(x*Math.PI/2)*Math.cos(y*Math.PI/2);
      const grain=kind==='satin'?weave*.4+n*.3:kind==='fleece'?n+Math.sin(x*.8+y*.4)*.3:n;
      const strength=kind==='rubber'?10:kind==='paper'?48:kind==='fleece'?80:35;
      const value=230+grain*strength;
      data[i]=data[i+1]=data[i+2]=Math.min(255,Math.max(0,value));
      data[i+3]=255;
    }
  }
  const texture=new T.DataTexture(data,size,size);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.magFilter=T.LinearFilter;
  texture.minFilter=T.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;
  texture.repeat.setScalar(kind==='fleece'?1:kind==='satin'?2.5:1.5);
  texture.needsUpdate=true;
  textures.set(kind,texture);
  return texture;
}

export function finish(object,name){
  object.traverse(part=>{
    if(!part.isMesh)return;

    const m=part.material;
    const color=m.color.getHexString();
    const satin=['ffbf27','ffe68c'].includes(color);
    const fleece=part.name.includes('fur')||part.name.includes('pom')||
      (name==='Duck'&&color==='ec3042');
    const rubber=name==='Duck'&&['ffdb29','ffd123','ffdc30','ff7217','ff8819'].includes(color);
    const paper=(name==='box'||name==='lid')&&!satin;
    if(!satin&&!fleece&&!rubber&&!paper)return;
    const kind=satin?'satin':fleece?'fleece':rubber?'rubber':'paper';
    if(part.geometry.attributes.uv && kind==='paper'){
      m.map=surface(kind);
      m.bumpMap=m.map;
    }
    m.bumpScale=.003;
    m.roughness=fleece?.85:paper?.54:satin?.42:.43;
    m.metalness=satin?.1:0;
    if(satin)m.color.setHex(0xffbd23);
    if(fleece)m.color.multiplyScalar(1.1);
    if(rubber)m.color.multiplyScalar(1.1);
    m.needsUpdate=true;
  });
}
