import * as T from 'three';
import {PI,TAU,sin,cos,min,max,sqrt,abs,round,atan2,hypot,clamp,smooth,mix,damp,vec,scene,camera,state,random,axes,run,held,tap,stats,$,setText,sound,ambience,impact,moment,finish,flash,view,net,project} from './engine.js';
import {group,mesh,mat,unlit,box,rod,disc,torus,orb,loft,bake,grid,shade,paint,glow,motes,world,sprite,noiseMap} from './art.js';

const rng=random(12),nominal=116,radius=258;
const up=vec(0,1,0),front=(angle,pitch=0)=>vec(sin(angle)*cos(pitch),sin(pitch),-cos(angle)*cos(pitch)),right=a=>vec(cos(a),0,sin(a));
const angleDiff=x=>atan2(sin(x),cos(x));
const iron=mat(0x282b42,{metalness:.43,roughness:.36}),titan=mat(0x9898aa,{metalness:.52,roughness:.31}),gold=mat(0xe5952f),red=mat(0xa32a21);
const blaze=unlit(0xff9134,{toneMapped:false}),hot=unlit(0xfff0ac,{toneMapped:false});
let light,ship,sea,smoke,fireSky,silhouette,blur,enemy,pilots,timer,stage,kills,foeHP,down,shotAt,approach,waveTime,turn,anchor;
const banks=[],shots=[];
function wing(parent,points,height,m){
  const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,z)));
  const geo=new T.ExtrudeGeometry(shape,{depth:height,bevelSegments:2,bevelSize:.038,bevelThickness:.042});
  geo.rotateX(PI/2);return mesh(parent,geo,m);
}
function aircraft(color,other=false){
  const root=group(),rig=group(root),hull=mat(color,{roughness:.44,metalness:.23}),tip=other?red:gold;
  const skin=loft(rig,hull,[[-9.2,0],[-8.75,.136,.156],[-7.46,.41,.35],[-5.92,.645,.53],[-4,.81,.81],[-3,1.9,.85],[-1.42,2.38,.861],[2.5,2.12,.738],[4.4,1.91,.56],[6.82,1.61,.39],[7.28,1.58,.26]],26);
  skin.rotation.x=PI/2;
  const glass=mat(0x31537a,{metalness:.56,roughness:.18,emissive:0x101338});
  for(const [z,y,w,l,m] of [[-4,.59,.63,2.34,iron],[-4.08,.72,.56,2.08,glass]])
    orb(rig,m,w,.65,l,0,y,z,22);
  for(const z of [-4.94,-3.15]){
    const hoop=torus(rig,iron,.52,.039,0,.7,z);hoop.scale.y=1.19;
  }
  rod(rig,iron,vec(0,-.04,-9.41),vec(0,.01,-8.51),.031);
  const ailerons=[],burners=[];
  for(const s of [-1,1]){
    const flip=points=>points.map(([x,z])=>[s*x,z]);
    wing(rig,flip([[.65,-4.78],[2.1,-2.14],[6.824,2.13],[6.69,3.98],[2.01,3.55],[1.08,2.31]]),.194,hull);
    wing(rig,flip([[2.29,-1.882],[6.824,2.13],[6.815,2.36],[2.3,-1.56]]),.058,titan).position.y=.019;
    wing(rig,flip([[6.29,1.68],[6.81,2.15],[6.72,3.96],[6.13,3.86]]),.139,tip).position.y=.061;
    const flap=group(root,2*s,-.053,3.68);
    wing(flap,flip([[.13,0],[4.47,.37],[4,.741],[.12,.55]]),.124,iron);ailerons.push(flap);
    const tail=group(rig,s*1.41,.2,4.27);tail.rotation.z=s*1.222;
    wing(tail,flip([[-.23,-3],[3.25,.25],[3.06,2.38],[-.28,2.57]]),.174,hull);
    wing(tail,flip([[2.77,-.106],[3.24,.29],[3.06,2.381],[2.6,2.38]]),.211,tip).position.y=.036;
    wing(tail,flip([[1.567,.86],[2.43,1.44],[1.55,1.61],[1.23,1.94]]),.218,titan).position.y=.041;
    const rear=wing(rig,flip([[1.28,4.05],[4.55,6.14],[4.38,7.66],[1.52,7.11]]),.153,hull);
    rear.position.y=-.078;
    const x=s*1.143;
    loft(rig,iron,[[-3.51,.413,.48],[-2.8,.87,.68],[1.5,.96,.78],[5.3,.844,.88],[6.57,.82,.83],[7.39,.674,.674]],18,x,-.095,0).rotation.x=PI/2;
    for(let i=0;i<5;i++)torus(rig,i%2?titan:iron,.748-i*.02,.062,x,-.092,6.84+i*.129,24);
    for(let i=0;i<16;i++){
      const a=i/16*TAU;
      rod(rig,titan,vec(x+.77*sin(a),-.09+.75*cos(a),6.69),vec(x+.67*sin(a),-.09+.66*cos(a),7.43),.041,5);
    }
    const exhaust=group(root,x,-.094,7.42);
    disc(exhaust,hot,.59,.076,0,0,.074,24).rotation.x=PI/2;
    const cone=loft(exhaust,unlit(0xff6122,{transparent:true,opacity:.36,depthWrite:false,side:T.DoubleSide,toneMapped:false}),[[0,.61],[.64,.47],[1.22,.541],[2.17,.23],[2.87,.14],[3.22,0]],14);
    cone.rotation.x=PI/2;
    const core=loft(exhaust,hot,[[0,.494],[.45,.31],[.82,.33],[1.48,.152],[1.66,0]],16);core.rotation.x=PI/2;
    const aura=glow(exhaust,0xff6a20,6.03,5.95,0,0,1.28,.96);
    burners.push({exhaust,aura});
    orb(rig,unlit(s>0?0x29ffe5:0xff2e11,{toneMapped:false}),.118,.095,.189,s*6.79,.018,2.844);
    for(let i=0;i<5;i++)box(rig,iron,.46,.085,.081,s*1.19,.751,-1.4+i*.226);
  }
  const gear=group(root);
  for(const [x,z] of [[-1.6,2.38],[1.6,2.38],[0,-4.78]]){
    rod(gear,titan,vec(x,-.25,z-.47),vec(x,-1.23,z),.086);
    rod(gear,iron,vec(x,-.31,z+.64),vec(x,-1.23,z),.063);
    disc(gear,iron,.389,.326,x,-1.232,z,16).rotation.z=PI/2;
    disc(gear,titan,.23,.341,x,-1.232,z,13).rotation.z=PI/2;
  }
  bake(gear);bake(rig);
  return {root,gear,ailerons,burners};
}
function wake(color,limit=260){
  const positions=[],g=new T.BufferGeometry();
  const data=new T.BufferAttribute(new Float32Array(limit*6),3);
  data.setUsage(T.DynamicDrawUsage);g.setAttribute('position',data);
  const idx=[],tint=[];
  for(let i=0;i<limit;i++){
    const k=2*i;
    if(i>0)idx.push(k-2,k-1,k,k,k-1,k+1);
    for(let j=0;j<2;j++)tint.push(1,1,1,(1-i/limit)**.49);
  }
  g.setIndex(idx);g.setAttribute('color',new T.Float32BufferAttribute(tint,4));
  const o=mesh(scene,g,unlit(color,{side:T.DoubleSide,transparent:true,opacity:.88,depthWrite:false,vertexColors:true}),0,0,0,false);
  o.frustumCulled=false;g.setDrawRange(0,0);
  return {positions,clear(){positions.length=0;g.setDrawRange(0,0)},push(pos,drift=vec()){
    if(positions.length&&positions[0].distanceToSquared(pos)<49)return;
    pos.drift=drift;positions.unshift(pos);if(positions.length>limit)positions.pop();
  },draw(){
    const a=vec(),tangent=vec(),tints=g.getAttribute('color');
    for(let i=0;i<positions.length;i++){
      const q=positions[i],p=q.clone().addScaledVector(q.drift,smooth(0,35,i));
      tangent.subVectors(positions[max(0,i-1)],positions[min(positions.length-1,i+1)]);
      a.subVectors(camera.position,p);
      const d=a.length(),alpha=(1-i/limit)**.46*smooth(22,79,d);
      tints.setW(i*2,alpha);tints.setW(i*2+1,alpha);
      a.cross(tangent).normalize().multiplyScalar(min(.33+sqrt(i)*.142,d*.006));
      data.setXYZ(i*2,p.x+a.x,p.y+a.y,p.z+a.z);
      data.setXYZ(i*2+1,p.x-a.x,p.y-a.y,p.z-a.z);
    }
    tints.needsUpdate=true;data.needsUpdate=true;g.setDrawRange(0,max(0,positions.length-1)*6);
  }};
}

function wisps(seed){
  const rr=random(seed);
  return paint(512,256,(c,w,h)=>{
    const puffs=[];
    for(let i=0;i<28;i++){
      const x=rr(96,416),loft=1-abs(x-256)/178,y=132-loft*rr(-19,48)+16*sin(x/40+seed),size=rr(14,68);
      puffs.push([x,y,size]);
      for(let j=0;j<21;j++){
        const a=rr(0,TAU),r=size*rr(.55,1.1);
        puffs.push([x+cos(a)*r,y+sin(a)*r*.543,rr(.18,.526)*size]);
      }
    }
    puffs.sort((a,b)=>a[1]-b[1]);
    for(const [x,y,r] of puffs){
      const f=c.createRadialGradient(x-.1*r,y-.26*r,r*.12,x,y,r);
      f.addColorStop(0,'#ffe2c9fa');f.addColorStop(.64,'#ffd3c8d2');f.addColorStop(.85,'#d7b1d5bc');f.addColorStop(1,'#ffbedd00');
      c.fillStyle=f;c.fillRect(x-r,y-r,2*r,2*r);
    }
    c.globalCompositeOperation='source-atop';
    const f=c.createLinearGradient(0,20,0,h*.84);
    f.addColorStop(0,'#fffada22');f.addColorStop(.34,'#f5a49242');f.addColorStop(.64,'#88619cba');f.addColorStop(1,'#433c68');
    c.fillStyle=f;c.fillRect(0,0,w,h);
  },false);
}
function atmosphere(){
  light=world({top:'#311958',horizon:'#ffac88',ground:'#392769',ambient:'#c1d5ff',light:'#ffce94',
    sun:[-49,19,-139],shadow:24,map:1024,density:.000233,fog:'#ee99ac',hemi:1.69,reflect:.71,power:3.73,glow:1.25,far:22000,exposure:1.04,
    skyPaint(c,w,h){
      const f=c.createLinearGradient(0,h*.21,0,h*.54);
      for(const [k,v] of [[0,'#28184a'],[.46,'#524398'],[.68,'#b45996'],[.81,'#ff9677'],[.89,'#ffce99'],[1,'#98729e']])f.addColorStop(k,v);
      c.fillStyle=f;c.fillRect(0,0,w,h*.526);
      for(let j=0;j<300;j++){
        c.fillStyle='rgba(255,230,218,'+rng(.036,.174)+')';c.fillRect(rng(0,w),rng(.28,.49)*h,rng(13,66),rng(.25,1.11));
      }
    }});
  camera.near=.82;
  const noise=noiseMap(256,75);
  const surface=new T.ShaderMaterial({
    uniforms:{tex:{value:noise},uTime:{value:0}},
    vertexShader:`varying vec3 point;
    void main(){point=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);}`,
    fragmentShader:`uniform sampler2D tex;uniform float uTime;
    varying vec3 point;
    void main(){
      vec3 d=normalize(point-cameraPosition);
      vec2 uv=point.xz*vec2(.0013,.00565);
      float a=texture2D(tex,uv+vec2(.0,.017*uTime)).r;
      float b=texture2D(tex,uv*2.7+vec2(.014*uTime,.0)).g;
      float gleam=pow(max(0.,dot(normalize(d.xz),normalize(vec2(-.352,-1.)))),67.)*smoothstep(.76,1.68,a+b);
      vec3 col=mix(vec3(.015,.045,.112),vec3(.17,.13,.245),a*.52+b*.17);
      col+=vec3(3.1,1.04,.42)*gleam;
      gl_FragColor=vec4(mix(col,vec3(.86,.344,.427),smoothstep(1300.,6800.,length(point-cameraPosition))),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
  });
  sea=mesh(scene,new T.PlaneGeometry(32000,32000),surface,0,0,0,false);
  sea.rotation.x=-PI/2;sea.receiveShadow=false;
  const tex=Array.from({length:5},(_,i)=>wisps(101+i));
  for(let i=0;i<167;i++){
    const a=2.4*i,r=sqrt(i+.56)*315,x=r*sin(a),z=r*cos(a),y=rng(78,385);
    const w=rng(361,1377),h=w*rng(.243,.61);
    const spriteObj=sprite(scene,tex[i%5],0xffffff,w,h,x,y,z,.968);
    spriteObj.renderOrder=-5;
    banks.push({o:spriteObj,x,y,z,w,h});
  }
  const surge=sprite(scene,tex[3],0xffffff,856,375,0,254,-950,.985);
  surge.renderOrder=-5;banks.push({o:surge,x:0,y:254,z:-950,w:856,h:375});
  const coast=group();
  for(let i=0;i<62;i++){
    const a=TAU*rng(),r=rng(510,4650),w=rng(37,223);
    const x=cos(a)*r,z=sin(a)*r;
    const g=grid(18,9,(u,v)=>{
      const h=TAU*u,k=.86+.087*cos(h*3+i)+.1*sin(h*5-i*1.13);
      return [cos(h)*w*k*v,w*(.28+.07*sin(h*4)*v)*(1-v*v)-6,sin(h)*w*(.56+.22*cos(i))*k*v];
    });
    const island=mesh(coast,g,mat(0x405253,{flatShading:true,side:T.DoubleSide}),x,0,z,false);
    island.rotation.y=a;
  }
  bake(coast);
}
function deck(){
  const o=group(),painted=mat(0x46465a),hull=mat(0x313247),line=unlit(0xffdf8b);
  loft(o,hull,[[-15,33,121],[4,32,144],[17,41,151],[20,42,158]],32);
  box(o,painted,78,.75,307,0,19.65,0);
  for(const s of [-1,1]){
    box(o,gold,.46,.085,307,s*22,20.05);
    for(let i=0;i<31;i++){
      sprite(o,glowDisk,0xf8ffda,2.3,1.92,s*22,20.45,-150+i*10,.81,true);
      if(i%2)box(o,line,.34,.084,6,s*18,20.11,-150+i*10);
    }
  }
  for(let i=0;i<9;i++)box(o,unlit(0xffede6),1,.12,18,0,20.14,-116+i*30);
  for(let i=0;i<6;i++)box(o,iron,44,.147,.46,0,20.12,26+i*7);
  for(let j=0;j<4;j++)box(o,j%2?hull:painted,14+j,8,35-3*j,31-j*.41,24+j*7.7,-23);
  for(let i=0;i<9;i++){
    box(o,line,.54,1.55,2.1,19.37,47.6,-36+i*3.13);
    for(const z of [-1,1])box(o,line,1.18,1.36,.41,20.56+i*1.72,47.5,-23+z*13.21);
  }
  for(let i=0;i<3;i++){
    box(o,hull,20,.75,33-i*2,28,30+i*7.8,-23);
    for(let k=0;k<8;k++)box(o,line,.53,1.25,1.67,23-i*1.41,26+i*7.8,-35+k*3.51);
  }
  rod(o,iron,vec(27,30,-15),vec(27,73,-15),.17);
  rod(o,titan,vec(27,36,-16),vec(30,65,-22),.24);
  for(const z of [38,83,114])for(const x of [-32,32]){
    disc(o,iron,2.3,.44,x,20.28,z);
    box(o,painted,3.1,2.1,2.8,x,21.31,z);
    for(let k=-1;k<=1;k+=2)rod(o,titan,vec(x,21.94,z+k),vec(x+Math.sign(x)*5.4,23.71,z+k),.154);
  }
  disc(o,iron,1,25,30,61,-22,9,.53);disc(o,titan,4.74,2,30,73,-22,18);
  bake(o);return o;
}
const glowDisk=paint(64,64,c=>{
  const g=c.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.47,'#ffffffaa');g.addColorStop(1,'#fff0');
  c.fillStyle=g;c.fillRect(0,0,64,64);
},false);
function setup(){
  stats(['speed','km/h'],['height','Höhe'],['wave','Staffel'],['armor','Hülle']);
  atmosphere();ship=deck();
  pilots=[aircraft(0x505568),aircraft(0x466384)];
  enemy=aircraft(0xc15a4b,true);
  for(const [i,p] of [...pilots,enemy].entries()){
    p.trail=wake(i===1?0x9feaff:0xfffaff);p.pos=vec();p.id=i;
  }
  smoke=motes(scene,240,0x3d3442,16,{opacity:.78});
  fireSky=glow(scene,0xff6824,32,32,0,0,0,.92);
  for(let i=0;i<12;i++){
    const beam=disc(scene,hot,.13,31,0,0,0,7);shots.push({beam,life:0});
  }
  blur=document.createElement('div');blur.id='veil';document.querySelector('#overlay').before(blur);
  silhouette=shade(ship,15,24);silhouette.position.y=20.29;
}

let attackHeading=0,attackY=0,lastInput,otherInput,fresh,rollout,turnOrigin;
const mine=()=>pilots[net.guest?1:0];
const flight=()=>net.active?pilots:[pilots[0]];
const offset=p=>net.active?p.id?10:-10:0;
const active=p=>p.hp>0&&!p.landed;
function plane(p,x,y,z,angle){
  Object.assign(p,{angle,pitch:0,bank:0,speed:nominal,guns:0,hp:5,landed:0,damage:0});
  p.pos.set(x,y,z);p.trail.clear();
}
function reset(){
  timer=stage=kills=down=rollout=0;
  fresh=-120;lastInput='';otherInput=[0,0,0,0,0];shots.forEach(s=>s.life=0);
  for(const p of pilots)plane(p,offset(p),815,p.id*15,0);
  plane(enemy,0,815,0,0);
  ship.position.set(0,0,0);approach=0;
  anchor=vec();wave(pilots[0]);
}
function wave(lead){
  stage++;turn=stage===2?-1:1;
  foeHP=5+stage;down=waveTime=0;shotAt=6.5-stage*.37;
  turnOrigin=lead.angle;
  anchor.copy(lead.pos).addScaledVector(right(lead.angle),radius*turn).addScaledVector(front(lead.angle),nominal*.29);
  anchor.y=clamp(anchor.y,470,1400);
  enemy.trail.clear();
  for(let i=32;i>=0;i--){
    flyFoe(-.075*i);enemy.trail.push(enemy.pos);
  }
  if(stage>1)flash('Welle '+stage+'   ·   '+(turn===1?'rechts':'links')+' eindrehen',1.8);
}
function flyFoe(t){
  const a=turnOrigin+turn*(.293+nominal/radius*t);
  enemy.angle=a;enemy.pos.copy(anchor).addScaledVector(right(a),-turn*radius);
  enemy.pos.y+=12+stage*4*sin(t*.718);
  enemy.bank=turn*1.14;enemy.pitch=stage*.025*cos(t*.718);
}
function aim(p){
  const gap=enemy.pos.clone().sub(p.pos),d=gap.length();
  const dot=gap.normalize().dot(front(p.angle,p.pitch));
  return {d,lock:d<624&&dot>cos(.205)};
}
function order(){
  const {x,y}=axes();
  return [x,y,+(held('KeyJ','Space')||tap('KeyJ','Space')),+held('KeyQ'),+held('ShiftLeft','ShiftRight')];
}
function trace(from,to,hit){
  const s=shots.find(a=>!a.life);if(!s)return;
  s.life=.152;s.from=from.clone();s.to=to.clone();
  s.beam.material=hit?hot:blaze;
  s.beam.quaternion.setFromUnitVectors(up,to.clone().sub(from).normalize());
}
function burst(p){
  p.guns=.126;
  sound(1830,184,.136,.48);sound(126,46,.142,.25,'sawtooth');
  const {lock}=aim(p),nozzle=p.pos.clone().addScaledVector(front(p.angle,p.pitch),2).addScaledVector(right(p.angle),1.6);
  trace(nozzle,lock?enemy.pos:nozzle.clone().addScaledVector(front(p.angle,p.pitch),250),lock);
  if(!lock)return;
  impact(.087);sound(470,241,.19,.22,'square');
  if(--foeHP===0){
    down=.001;kills++;attackHeading=enemy.angle;attackY=enemy.pos.y;
    impact(.34);sound(2353,76,2.4,.91);sound(136,23,1.56,.54,'sine');
  }
}
function steer(p,cmd,dt){
  let [x,y,fire,help,boost]=cmd,recovery=1;
  if(help&&!down){
    const gap=enemy.pos.clone().sub(p.pos);
    const error=angleDiff(atan2(gap.x,-gap.z)-p.angle);
    // Nach einer verspäteten Eingabe würde ein gleich großer Wendekreis das Ziel dauerhaft verfehlen.
    if(!x)recovery+=.83*smooth(.205,.51,abs(error));
    x=x||clamp(error*5.7+turn*.28,-1,1);
    y=y||clamp((atan2(gap.y,hypot(gap.x,gap.z))-p.pitch)*2.1,-1,1);
  }
  p.bank=damp(p.bank,x*1.18,3.55,dt);
  p.pitch=damp(p.pitch,y*.576,3.1,dt);
  p.angle+=p.bank/1.18*nominal/radius*dt*recovery;
  p.speed=damp(p.speed,nominal+boost*61-33*sin(p.pitch),1.9,dt);
  p.pos.addScaledVector(front(p.angle,p.pitch),p.speed*dt);
  p.pos.y=min(p.pos.y,1760);
  if(p.pos.y<3){p.hp=0;impact(.9);sound(964,55,1.45,.8);return}
  p.guns=max(0,p.guns-dt);
  if(fire&&!down&&!p.guns)burst(p);
}
function approachDeck(lead){
  stage=4;approach=lead.angle;down=0;waveTime=0;
  ship.rotation.y=-approach;
  ship.position.copy(lead.pos).addScaledVector(front(approach),1840);ship.position.y=0;
  enemy.trail.clear();rollout=0;
  for(const p of flight())if(active(p))lane(p);
  flash('Deck voraus   ·   Mit Feuer bremsen und aufsetzen',2.45);
}
function lane(p){
  p.pos.copy(ship.position).addScaledVector(front(approach),-1840-p.id*110).addScaledVector(right(approach),offset(p));
  p.pos.y=511;p.angle=approach;p.pitch=-.278;p.bank=0;p.speed=119;
  p.trail.clear();
}
function relative(p){
  const point=p.pos.clone().sub(ship.position);
  return {side:point.dot(right(approach)),range:-point.dot(front(approach))};
}
function landing(p,cmd,dt){
  let [x,y,brake,help]=cmd;
  const {range,side}=relative(p);
  if(p.landed){
    p.speed=max(0,p.speed-29*dt);p.pos.addScaledVector(front(approach),p.speed*dt);return;
  }
  p.speed=damp(p.speed,brake?83:126,1.48,dt);
  const slope=clamp((p.pos.y-21.62)/max(range-54,18),-.31,.54);
  const target=help?clamp((offset(p)-side)/max(98,range*.62),-.49,.49):0;
  p.bank=damp(p.bank,.5*x+target*.55,4,dt);
  p.angle=damp(p.angle,approach+target+x*.48,3.55,dt);
  p.pitch=damp(p.pitch,-Math.atan(slope)+.4*y,4,dt);
  p.pos.addScaledVector(front(p.angle,p.pitch),p.speed*dt);
  if(range<130&&range>-24&&p.pos.y<23.2&&abs(side-offset(p))<9.5&&p.speed<95&&abs(p.bank)<.23){
    p.pos.y=21.62;p.landed=1;p.angle=approach;p.bank=p.pitch=0;
    sound(740,117,.71,.64);impact(.26);
    flash('Fangseil sitzt',1.64);
  }else if(range<-25||p.pos.y<18||range<130&&p.pos.y<23&&abs(side-offset(p))>=9.5){
    lane(p);flash('Durchstarten   ·   Mittig halten und mit Feuer bremsen',2.35);
  }
}
function tick(dt,t){
  const leader=flight().find(active)||flight().find(p=>p.hp>0);
  if(!leader){finish(false,'Staffel verloren','Zieh rechtzeitig hoch. Unter den Wolken liegt das Meer.');return}
  timer+=dt;waveTime+=dt;
  if(stage<=3){
    if(down){
      down+=dt;
      enemy.angle=attackHeading+turn*down*.071;
      enemy.pitch=-min(1.38,.68*down);enemy.bank+=dt*2.34;
      enemy.pos.addScaledVector(front(enemy.angle),dt*max(38,114-down*29));
      enemy.pos.y=attackY-37*down*down;
      if(down>.715&&down<2.83)moment('absturz',.08);
      if(down>3.32){
        if(stage===3)approachDeck(leader);
        else wave(leader);
      }
    }else{
      flyFoe(waveTime);
      if(waveTime>=shotAt){
        const victim=flight().filter(active).sort((a,b)=>a.pos.distanceToSquared(enemy.pos)-b.pos.distanceToSquared(enemy.pos))[0];
        shotAt+=5.74-stage*.52;
        if(victim){
          trace(enemy.pos,victim.pos,false);
          if(abs(victim.bank)<.67&&abs(victim.pitch)<.31&&enemy.pos.distanceTo(victim.pos)<1460){
            victim.hp--;victim.damage=.45;impact(.52);sound(1948,57,.58,.5);flash('Treffer   ·   Zum Ausweichen rollen',1.62,'#ffc397');
          }
        }
      }
    }
  }
  for(const p of flight()){
    if(!p.hp)continue;
    p.damage=max(0,p.damage-dt);
    const cmd=!p.id?order():state.frame-fresh<35?otherInput:[0,0,0,0,0];
    if(stage===4)landing(p,cmd,dt);else steer(p,cmd,dt);
  }
  if(stage===4&&flight().every(p=>!active(p))&&(rollout+=dt)>3.41){
    finish(true,'Auf dem Flugdeck','Drei Wellen abgewehrt. '+flight().filter(p=>p.landed).length+' von '+flight().length+' Maschinen gelandet.');
  }
}

const fields=['angle','bank','pitch','speed','hp','landed','guns','damage'];
function packet(){
  return [stage,kills,foeHP,down,timer,turn,approach,...ship.position.toArray(),...anchor.toArray(),
    ...[...pilots,enemy].flatMap(p=>[...p.pos.toArray(),...fields.map(k=>p[k])])].map(x=>round(x*1000)/1000);
}
function valid(a){
  return a.length===13+3*(fields.length+3)&&a.every(n=>abs(n)<1e7)
    &&[1,2,3,4].includes(a[0])&&[0,1,2,3].includes(a[1])&&a[2]>=0&&a[2]<=8&&a[3]>=0&&a[3]<4
    &&abs(a[5])===1&&[13,24,35].every(i=>a[i+6]>=0&&a[i+6]<200&&a[i+7]>=0&&a[i+7]<=5&&[0,1].includes(a[i+8]));
}
function apply(a){
  if(stage!==a[0]){
    enemy.trail.clear();if(a[0]===4)pilots.forEach(p=>p.trail.clear());
    flash(a[0]===4?'Deck voraus   ·   Mit Feuer bremsen':'Welle '+a[0],1.6);
  }
  if(!down&&a[3]){impact(.27);sound(2124,74,1.67,.66)}
  [stage,kills,foeHP,down,timer,turn,approach]=a;
  ship.rotation.y=-approach;ship.position.fromArray(a,7);anchor.fromArray(a,10);
  let i=13;
  for(const p of [...pilots,enemy]){
    const old=p.guns,hit=p.hp;
    if(p.pos.distanceToSquared(vec().fromArray(a,i))>125000)p.trail.clear();
    p.pos.fromArray(a,i);i+=3;for(const k of fields)p[k]=a[i++];
    if(p.id===1&&p.hp<hit){impact(.39);sound(1400,57,.58,.47)}
    if(p.guns>old){
      trace(p.pos,enemy.pos,aim(p).lock);sound(1617,171,.11,.44);
    }
  }
}
const duo={
  shared:true,about:'Zwei Jets gegen drei Wellen. Beide steuern und feuern selbst. Bringt alle flugfähigen Maschinen auf das Deck.',
  summary:v=>v[1]+' von 3 Wellen abgewehrt. '+(v[21]+v[32])+' von 2 Maschinen gelandet.',
  outcome:won=>won?'Auf dem Flugdeck':'Staffel verloren',
  badge:()=>{const p=pilots[net.guest?0:1];return 'Flügel · '+(p.landed?'gelandet':p.hp?p.hp+' / 5':'ausgefallen')},
  control(){
    const c=order(),s=c.join(',');
    if(s!==lastInput||state.frame%9===1){net.send(c);lastInput=s}
  },
  sync(){if(net.host&&state.frame%2===0)net.send(packet())},
  read:packet,acceptEnd:valid,final:(_,v)=>apply(v),
  accept:v=>net.guest?valid(v):v.length===5&&abs(v[0])<=1&&abs(v[1])<=1&&v.slice(2).every(x=>x===0||x===1),
  receive(v){if(net.guest)apply(v);else{otherInput=v;fresh=state.frame}}
};
function model(p,t){
  const {root,ailerons,burners,pos}=p;
  p.gear.visible=stage===4&&p.pos.y<103;
  root.position.copy(pos);root.rotation.set(p.pitch,-p.angle,-p.bank,'YXZ');
  for(const [i,a] of ailerons.entries())a.rotation.x=p.pitch*.49+p.bank*(i?.285:-.285);
  for(const [i,b] of burners.entries()){
    b.exhaust.visible=!(p===enemy&&down)&&!p.landed;
    b.exhaust.scale.z=(1+.141*sin(71*t+i)+.072*cos(37*t+i))*p.speed/nominal;
  }
  if(!p.landed&&!(p===enemy&&down))p.trail.push(pos.clone().addScaledVector(front(p.angle,p.pitch),-9),right(p.angle).multiplyScalar((p===enemy?14:-4)*p.bank));
  p.trail.draw();
}
function cameraPath(p,intro,dt){
  const narrow=camera.aspect<1,scale=max(1,.928/camera.aspect);
  const ahead=front(p.angle,p.pitch);
  let at=p.pos.clone().addScaledVector(ahead,-23.7*scale).addScaledVector(up,(narrow?4.5:5.78)*scale);
  let look=p.pos.clone().addScaledVector(ahead,54).addScaledVector(up,3.8);
  let fov=49.75+p.speed*.071,roll=-p.bank*.242;
  if(intro){
    at=p.pos.clone().addScaledVector(right(p.angle),8).addScaledVector(ahead,-16.5*scale).addScaledVector(up,6*scale);
    look=p.pos.clone().addScaledVector(up,narrow?-4.7:-.3).addScaledVector(right(p.angle),narrow?0:-7);
    roll=.045;
  }else if(down>.29){
    const shift=smooth(.29,.91,down)*(1-smooth(2.84,3.32,down));
    const orbit=p.pos.clone().sub(anchor);orbit.y=0;orbit.normalize();
    const eye=anchor.clone().addScaledVector(orbit,433*scale).addScaledVector(up,544*scale);
    at.lerp(eye,shift);
    look.lerp(anchor.clone().lerp(enemy.pos,.29),shift);roll*=1-shift;
    const pass=smooth(1.28,1.81,down)*(1-smooth(2.88,3.31,down));
    const chase=enemy.pos.clone().addScaledVector(front(enemy.angle),25*scale).addScaledVector(right(enemy.angle),-turn*25*scale).addScaledVector(up,2);
    at.lerp(chase,pass);look.lerp(enemy.pos.clone().addScaledVector(up,4.1),pass);
  }else if(p.landed){
    const f=smooth(0,2.1,rollout);
    at.addScaledVector(right(approach),-18*f*scale).addScaledVector(up,7*f);
    look.lerp(p.pos,f);roll=0;
  }
  view(at,look,fov,down>.29?0:dt,19,roll);
}
function moisture(p){
  let density=0;
  for(const b of banks){
    const gap=hypot((p.pos.x-b.x)/(b.w*.44),(p.pos.z-b.z)/(b.w*.38),(p.pos.y-b.y)/(b.h*.44));
    density=max(density,1-smooth(.28,.92,gap));
  }
  return density;
}
function draw(dt,t){
  const intro=state.phase==='intro',seat=mine(),p=seat.hp?seat:flight().find(m=>m.hp)||seat;
  ship.visible=stage===4;
  light.follow(p.pos.x,p.pos.y,p.pos.z);sea.material.uniforms.uTime.value=t;
  sea.position.set(p.pos.x,0,p.pos.z);
  cameraPath(p,intro,dt);
  for(const a of pilots){
    a.root.visible=(!a.id||net.active)&&a.hp>0;
    if(a.root.visible)model(a,t);
  }
  enemy.root.visible=stage<=3;
  if(enemy.root.visible)model(enemy,t);
  if(stage===4){
    const {side,range}=relative(p);
    silhouette.visible=range<150&&range>-142&&abs(side)<26;
    silhouette.position.set(side,20.36,range);
  }
  for(const s of shots){
    s.beam.visible=s.life>0;
    if(s.life){
      s.beam.position.lerpVectors(s.from,s.to,1-s.life/.154);
      s.life=max(0,s.life-dt);
    }
  }
  fireSky.visible=smoke.obj.visible=down>0;
  if(down){
    fireSky.position.copy(enemy.pos);
    fireSky.scale.setScalar(34+9*sin(72*t));
    smoke.update((data,i)=>{
      const f=i/240,d=f*min(down,1.53),size=3+f*10;
      data.setXYZ(i,enemy.pos.x-sin(enemy.angle)*d*82+sin(i*25)*size,
        enemy.pos.y+37*d*(2*down-d)+cos(7*i)*size,
        enemy.pos.z+cos(enemy.angle)*d*82+sin(i*3)*size);
    });
  }
  const grey=moisture(p);
  blur.style.opacity=String(grey*.92);
  blur.dataset.cloud=grey>.42?'1':'0';
  if(!intro)ambience(mix(575+p.speed*7,176,grey),(.21+p.speed*.0014)*(1-grey*.81),p.speed*.8+44,.067*(1-grey*.86));
  const button=$('[data-key="KeyJ"]');
  if(button?.lastChild){
    const label=stage===4?'Bremse':'Feuer';
    if(button.getAttribute('aria-label')!==label){button.lastChild.textContent=label;button.setAttribute('aria-label',label)}
  }
  setText('#speed',round(p.speed*3.6));setText('#height',round(p.pos.y)+' m');
  setText('#wave',stage===4?'Deck':stage+' / 3');setText('#armor',seat.hp+' / 5');
  $('#wave').dataset.target=String(foeHP);
}
function overlay(c,w,h){
  if(state.phase!=='playing'||down>.59)return;
  const seat=mine(),p=seat.hp?seat:flight().find(m=>m.hp)||seat;
  if(p.landed)return;
  const landing=stage===4;
  const target=landing?ship.position.clone().addScaledVector(right(approach),offset(p)).addScaledVector(front(approach),-55).addScaledVector(up,22):enemy.pos;
  const {d,lock}=aim(p),hit=lock&&!landing;
  const reach=landing?860:clamp(d,60,520);
  const a=project(target),f=project(p.pos.clone().addScaledVector(front(p.angle,p.pitch),reach));
  const lens=h/(2*Math.tan(camera.fov*PI/360));
  const r=landing?min(h*.15,w*.193):min(w*.39,lens*Math.tan(.205)*reach/(reach+camera.position.distanceTo(p.pos)));
  if(landing){
    const advice=abs(relative(p).side-offset(p))>8?'Zentrieren  ·  Q':p.speed<95?'BREMSEN  ·  OK':'BREMSEN  ·  J';
    c.save();c.font='bold 14px monospace';c.textAlign='center';
    c.fillStyle='#19283cce';c.fillRect(w/2-86,h*.242-18,172,26);
    c.fillStyle=p.speed>95?'#ffcd86':'#baffdc';c.fillText(advice,w/2,h*.242);c.restore();
  }
  c.save();
  c.shadowColor='#182341aa';c.shadowBlur=3;c.lineWidth=1.5;
  c.strokeStyle=c.fillStyle=hit?'#fff16a':'#d9fff2';
  c.beginPath();c.arc(f.x,f.y,r,0,TAU);c.stroke();
  for(let i=0;i<4;i++){
    const dx=sin(i*PI*.5),dy=cos(i*PI*.5);
    c.beginPath();c.moveTo(f.x+dx*(r-8),f.y+dy*(r-8));c.lineTo(f.x+dx*(r+7),f.y+dy*(r+7));c.stroke();
  }
  c.fillRect(f.x-2,f.y-2,4,4);
  const visible=a.visible&&a.x>34&&a.y>100&&a.x<w-34&&a.y<h-73;
  const angle=atan2((a.y-h/2)*(a.visible?1:-1),(a.x-w/2)*(a.visible?1:-1));
  c.strokeStyle=c.fillStyle=hit?'#fff16a':landing?'#aaffcc':'#ffdeaf';
  if(visible){
    const k=landing?19:clamp(1620/d,12,31);
    c.beginPath();c.moveTo(a.x-k,a.y);c.lineTo(a.x,a.y-k);c.lineTo(a.x+k,a.y);c.lineTo(a.x,a.y+k);c.closePath();c.stroke();
    c.textAlign='center';c.font='bold 14px monospace';
    c.fillText(landing?'DECK  '+round(p.pos.distanceTo(target))+' m':round(d)+' m',a.x,a.y-k-8);
    if(!landing)for(let i=0;i<foeHP;i++)c.fillRect(a.x-foeHP*3+i*6,a.y+k+7,4,3);
  }
  if(!visible||(!hit&&!landing)){
    c.translate(f.x+cos(angle)*(r+19),f.y+sin(angle)*(r+19));c.rotate(angle);
    c.beginPath();c.moveTo(10,0);c.lineTo(-8,-7);c.lineTo(-4,0);c.lineTo(-8,7);c.closePath();c.fill();
  }
  c.restore();
}
run({id:'wolkenstaffel',duo,title:'Wolken\nstaffel',over:'Sonnenuntergang  /  Südpazifik',start:'Abheben',
  text:'Drei Wellen. Zwei Triebwerke. Eine Landung auf dem Träger, bevor die Sonne versinkt.',
  aside:'Rechts eindrehen. Halte den roten Jet im Kreis und feuere, sobald das Visier gelb wird. Q hilft beim Anflug.',
  controls:[['Pfeile','Rollen und Höhe'],['J / Klick','Feuern, bei der Landung bremsen'],['Q halten','Zielhilfe'],['Umschalt','Schub']],
  phone:'Links steuern, rechts „Zielhilfe“ halten. Bei gelbem Visier feuern. „Feuer“ bremst beim Landen.',
  actions:[['KeyQ','Zielhilfe','Q'],['ShiftLeft','Schub','⇧'],['KeyJ','Feuer','J']],
  mouseKey:'KeyJ',mouseAxis:true,maxRatio:1.45,setup,reset,tick,draw,overlay});
