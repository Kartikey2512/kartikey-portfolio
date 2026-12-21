import { PerspectiveCamera, Scene, Vector3, Group, MathUtils, Matrix4, Euler, Quaternion, BufferGeometry, Float32BufferAttribute, MeshBasicMaterial, DoubleSide, WebGLRenderer, AmbientLight, DirectionalLight, MeshPhongMaterial, InstancedMesh } from 'three';
import { CSS3DRenderer, CSS3DObject } from 'three/addons/renderers/CSS3DRenderer.js';

const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const sections = [...document.querySelectorAll('section')];
const nav = [...document.querySelectorAll('nav a')];
const indexOf = value => (value % 5 + 5) % 5;
const projects = [
  {
    title:'Financial Services Cloud migration', art:'pagoda',
    story:'I led the move to Salesforce Financial Services Cloud at Bajaj Finserv Health. The new Vlocity architecture cut technical debt by 35%.',
    tech:'Financial Services Cloud · Vlocity'
  },{
    title:'Claim eligibility', art:'gate',
    story:'I built an OmniStudio framework to check whether a claim qualifies for coverage. It cut processing time by 30%.',
    tech:'Salesforce · OmniStudio'
  },{
    title:'Real-time claim adjudication', art:'koi',
    story:'I connected Salesforce to external systems through REST APIs so claims could be assessed in real time. The integrations handle over 5,000 transactions a day.',
    tech:'Salesforce · REST APIs'
  },{
    title:'External file storage', art:'armor',
    story:'I built an integration that moves files from Salesforce to external storage. It reduced storage consumption in Salesforce by 60%.',
    tech:'Salesforce · External storage'
  },{
    title:'Medical assessment portal', art:'bridge',
    story:'I built an Experience Cloud portal for real-time medical assessments, with access controls to protect records and APIs to connect external systems.',
    tech:'Experience Cloud · API integration'
  }
];
let activeSection = 0, scrollYRatio = 0;
const mouse = {x:0,y:0}, pointer = {x:0,y:0};
function updateScroll(){
  const middle = innerHeight*.5;
  const next = sections.findLastIndex(section => section.getBoundingClientRect().top <= middle);
  if(next >= 0 && next !== activeSection){
    activeSection=next;
    nav.forEach((a,i)=>i===next?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  }
  scrollYRatio = Math.min(1,Math.max(0,scrollY / innerHeight));
}
addEventListener('scroll',updateScroll,{passive:true});
addEventListener('resize',updateScroll);
addEventListener('pageshow',updateScroll);
addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  pointer.x = e.clientX/innerWidth-.5;
  pointer.y = e.clientY/innerHeight-.5;
});
document.documentElement.addEventListener('pointerleave',()=>{pointer.x=pointer.y=0});
const clock = new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:true});
function tick(){ $('time').textContent=clock.format(new Date())+' IST' }
tick(); setInterval(tick,15000);
let copyTimer;
$('#copy').onclick=async()=>{
  const label=$('#copy span');
  try{await navigator.clipboard.writeText($('.email a').textContent);label.textContent='Copied'}
  catch{
    const range=document.createRange();
    range.selectNodeContents($('.email a'));
    getSelection().removeAllRanges();getSelection().addRange(range);
    label.textContent='Email selected';
  }
  clearTimeout(copyTimer);copyTimer=setTimeout(()=>label.textContent='',2000);
};

// The soundscape is synthesized locally after an explicit click.
let audio, volume, playing=false, suspension;
const toggle=$('#sound');
toggle.onclick=async()=>{
  if(!audio){
    audio=new AudioContext();
    volume=audio.createGain();
    volume.gain.value=0;
    volume.connect(audio.destination);
    [73.416,110,146.832,147.11,220,293.665,329.63].forEach((hz,i)=>{
      const tone=audio.createOscillator(),amp=audio.createGain();
      const lfo=audio.createOscillator(),depth=audio.createGain();
      tone.frequency.value=hz; amp.gain.value=.092/(1+i*.6);
      depth.gain.value=amp.gain.value*.86;lfo.frequency.value=.033+i*.014;
      lfo.connect(depth).connect(amp.gain);tone.connect(amp).connect(volume);
      tone.start();lfo.start();
    });
    const noise=audio.createBuffer(1,audio.sampleRate*6,audio.sampleRate);
    const data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=.19*(Math.random()-.5);
    const wind=audio.createBufferSource(),filter=audio.createBiquadFilter();
    filter.frequency.value=590;wind.buffer=noise;wind.loop=true;
    wind.connect(filter).connect(volume);wind.start();
  }
  playing=!playing;
  clearTimeout(suspension);
  if(playing)await audio.resume();
  volume.gain.setTargetAtTime(playing ? .45 : 0,audio.currentTime,playing ? .55 : .09);
  if(!playing)suspension=setTimeout(()=>audio.suspend(),650);
  toggle.setAttribute('aria-pressed',String(playing));
  $('#sound b').textContent=playing?'on':'off';
};
document.addEventListener('visibilitychange',()=>{
  if(audio && playing)document.hidden?audio.suspend():audio.resume();
});

// Five images arranged on a tilted hemisphere. CSS3D keeps the project
// selectors native, focusable buttons even on devices without WebGL.
const dome=$('#dome'), grid=$('#grid'), ctx=grid.getContext('2d');
const renderer=new CSS3DRenderer({element:$('#gallery')});
const camera=new PerspectiveCamera(), world=new Scene(), hemisphere=new Group();
world.add(hemisphere);
let w,h,radius,step,position=0,target=0,grab=null,changed=true,show=true;
const panels=projects.map((project,i)=>{
  const button=document.createElement('button');
  button.className='panel';button.setAttribute('aria-label',project.title);
  button.innerHTML='<img src="./assets/'+project.art+'.webp" alt="" draggable="false">';
  const panel=new CSS3DObject(button);hemisphere.add(panel);
  button.onclick=event=>{
    if(event.detail && didDrag)return;
    choose(target+indexOf(i-target+2)-2);
  };
  return panel;
});
function choose(value){
  target=value;
  const active=indexOf(value), project=projects[active];
  $('.counter strong').textContent='0'+(active+1);
  $('#project-text h3').textContent=project.title;
  $('#project-text p').textContent=project.story;
  $('.tech').textContent=project.tech;
  panels.forEach((card,i)=>{
    if(i===active)card.element.setAttribute('aria-current','true');
    else card.element.removeAttribute('aria-current');
  });
  if(!reduced.matches)$('#project-text').animate([{opacity:.22,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'});
  changed=true;
}
choose(0);
$('#prev').onclick=()=>choose(target-1);
$('#next').onclick=()=>choose(target+1);
addEventListener('keydown',e=>{
  if(activeSection!==1 || e.altKey || e.metaKey || e.ctrlKey)return;
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();choose(target+(e.key==='ArrowRight'?1:-1));
  }
});
let didDrag=false;
dome.addEventListener('pointerdown',event=>{
  if(!event.isPrimary || event.button!==0)return;
  didDrag=false;
  grab={x:event.clientX,start:position,id:event.pointerId};
});
dome.addEventListener('pointermove',event=>{
  if(!grab || event.pointerId!==grab.id)return;
  const delta=grab.x-event.clientX;
  if(Math.abs(delta)>5 && !didDrag){
    dome.setPointerCapture(grab.id);
    didDrag=true;dome.classList.add('dragging');
  }
  if(didDrag){position=grab.start+delta/step;changed=true}
});
function release(e){
  if(grab && e.pointerId===grab.id){
    if(didDrag){
      let nearest=Math.round(position);
      if(nearest===Math.round(grab.start)&&Math.abs(position-grab.start)>.14)
        nearest+=Math.sign(position-grab.start);
      choose(nearest);
    }
    grab=null;dome.classList.remove('dragging');
  }
}
addEventListener('pointerup',release);addEventListener('pointercancel',release);
let wheelDelta=0,lastWheel=0;
dome.addEventListener('wheel',e=>{
  if(Math.abs(e.deltaX)<=Math.abs(e.deltaY))return;
  e.preventDefault();
  if(performance.now()-lastWheel<390)return;
  wheelDelta+=e.deltaX;
  if(Math.abs(wheelDelta)>32){choose(target+Math.sign(wheelDelta));wheelDelta=0;lastWheel=performance.now()}
},{passive:false});
new IntersectionObserver(entries=>{show=entries[0].isIntersecting;changed=true}).observe(dome);

const v=new Vector3(), axis=new Vector3(1,0,0);
function layout(){
  w=dome.clientWidth;h=dome.clientHeight;
  const ratio=Math.min(2,devicePixelRatio);
  grid.width=w*ratio;grid.height=h*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  renderer.setSize(w,h);
  radius=Math.min(w<760?w*1.15:w*.594,h*1.53);
  step=radius*.45;
  const distance=radius*3.4;
  camera.position.set(0,0,radius+distance);
  camera.fov=MathUtils.radToDeg(2*Math.atan(h/(2*distance)));
  camera.aspect=w/h;camera.near=1;camera.far=radius*10;
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  panels.forEach(panel=>{
    panel.element.style.width=radius*.46+'px';
    panel.element.style.height=radius*.452+'px';
  });
  changed=true;
}
new ResizeObserver(layout).observe(dome);
layout();
function point(longitude,latitude){
  v.setFromSphericalCoords(radius,Math.PI/2-latitude,longitude)
    .applyMatrix4(hemisphere.matrixWorld).project(camera);
  ctx.lineTo((1+v.x)*w*.5,(1-v.y)*h*.5);
}
function drawGrid(){
  ctx.clearRect(0,0,w,h);
  ctx.lineWidth=.8;
  for(let row=-4;row<=4;row++){
    ctx.beginPath();
    for(let i=-70;i<=70;i++)point(i*Math.PI/140,row*.139);
    ctx.strokeStyle=row===0?'#fc413da8':'#c52e2e57';ctx.stroke();
  }
  ctx.beginPath();
  const phase=position%(.25);
  for(let j=-12;j<=12;j++){
    const lon=(j*.25-phase)*.53;
    if(Math.abs(lon)>Math.PI/2)continue;
    for(let i=-16;i<=16;i++){
      if(i===-16){ctx.beginPath()}
      point(lon,i*.035);
    }
    ctx.strokeStyle='#e33e3e46';ctx.stroke();
  }
  ctx.globalCompositeOperation='destination-in';
  const fade=ctx.createLinearGradient(0,0,0,h);
  fade.addColorStop(0,'transparent');fade.addColorStop(.28,'black');
  fade.addColorStop(.74,'black');fade.addColorStop(1,'transparent');
  ctx.fillStyle=fade;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over';
}
function rotate(dt){
  if(!show)return;
  if(!grab && position!==target){
    position=MathUtils.damp(position,target,9,dt);
    if(Math.abs(position-target)<.0006 || reduced.matches)position=target;
    changed=true;
  }
  if(!changed)return;
  changed=false;
  const tilt=.235;
  hemisphere.rotation.x=tilt;
  hemisphere.position.y=radius*(Math.sin(tilt)-.056);
  panels.forEach((panel,index)=>{
    const offset=indexOf(index-position+2.5)-2.5;
    const gap=Math.abs(offset), theta=offset*(.505+.025*gap*gap);
    panel.position.setFromSphericalCoords(radius,Math.PI/2,theta);
    panel.quaternion.setFromAxisAngle(axis,-tilt);
    panel.rotateY(theta*.75);
    panel.scale.setScalar(1-.093*gap);
    panel.element.style.opacity=Math.max(0,(1-.20*gap)*Math.min(1,(2.5-gap)*2));
  });
  renderer.render(world,camera);drawGrid();
}

// Folded petals modeled as a tapered mesh, suspended at different depths.
const canvas=$('#atmosphere'), air=new Scene(), eye=new PerspectiveCamera(44,1,1,2500);
eye.position.z=1000;
const petal=new BufferGeometry(), vertices=[], triangles=[];
for(let i=0;i<=8;i++){
  const t=i/8, width=Math.sin(Math.PI*t)**.72*.28;
  for(let j=-1;j<=1;j++){
    vertices.push(width*j+t*t*.2,t-.5, .24*t*t + Math.abs(j)*width*.55);
    if(i && j!==1){
      const p=i*3+j+1;triangles.push(p-3,p,p+1,p-3,p+1,p-2);
    }
  }
}
petal.setAttribute('position',new Float32BufferAttribute(vertices,3));
petal.setIndex(triangles);petal.computeVertexNormals();
const leaves=new InstancedMesh(petal,new MeshPhongMaterial({color:0xd91c16,side:DoubleSide,shininess:22,specular:0xff4831}),25);
leaves.frustumCulled=false;
const light=new DirectionalLight(0xffdbca,2.3);light.position.set(3,4,4);
air.add(leaves,light,new AmbientLight(0xffaaaa,.54));
const motes=new InstancedMesh(petal,new MeshBasicMaterial({color:0xff3924,transparent:true,opacity:.75,side:DoubleSide}),155);
motes.frustumCulled=false;air.add(motes);
const particles=Array.from({length:leaves.count+motes.count},(_,i)=>({
  x:Math.random(),y:Math.random(),z:Math.random()*700-270,
  scale:i<leaves.count?Math.random()*10+6:Math.random()*3.9+1,
  speed:.009+.023*Math.random(),phase:Math.random()*Math.PI*2
}));
const matrix=new Matrix4(),quaternion=new Quaternion(),angles=new Euler(),size=new Vector3();
let gl, backup;
try{
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true});
  if(context)gl=new WebGLRenderer({canvas,context,alpha:true,antialias:true});
}catch{}
if(!gl)backup=canvas.getContext('2d');
function resize(){
  const ratio=Math.min(devicePixelRatio,1.5);
  eye.aspect=innerWidth/innerHeight;eye.updateProjectionMatrix();eye.updateMatrixWorld();
  if(gl){gl.setPixelRatio(ratio);gl.setSize(innerWidth,innerHeight,false)}
  if(backup){
    canvas.width=innerWidth*ratio;canvas.height=innerHeight*ratio;
    backup.setTransform(ratio,0,0,ratio,0,0);
  }
}
addEventListener('resize',resize);resize();
function drift(time){
  backup?.clearRect(0,0,innerWidth,innerHeight);
  particles.forEach(({x,y,z,scale,speed,phase},i)=>{
    const leaf=i<leaves.count;
    const depth=(1000-z)*.808, t=time*speed;
    const u=(x+t*.38+Math.sin(time*.42+phase)*.023+1)%1;
    const height=(y+(leaf?t:-t)+100)%1;
    v.set((.56-u*1.12)*depth*eye.aspect+mouse.x*z*.094,(.56-height*1.12)*depth+mouse.y*z*.08,z);
    angles.set(phase+time*.78,phase*3+time*.53,Math.sin(phase+time*.65)+.7);
    quaternion.setFromEuler(angles);
    size.setScalar(scale*(leaf ? .86 : .68+Math.sin(time*1.6+phase)*.35));
    if(innerWidth<720)size.multiplyScalar(.65);
    matrix.compose(v,quaternion,size);
    if(gl)(leaf?leaves:motes).setMatrixAt(leaf?i:i-leaves.count,matrix);
    else if(backup){
      backup.fillStyle=leaf?'#c5251cc4':'#ff432df0';backup.beginPath();
      for(let k=0;k<=17;k++){
        const n=(k<=8?k*3:3*(17-k)+2);
        v.fromBufferAttribute(petal.attributes.position,n).applyMatrix4(matrix).project(eye);
        backup.lineTo((1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2);
      }
      backup.fill();
    }
  });
  if(gl){
    leaves.instanceMatrix.needsUpdate=motes.instanceMatrix.needsUpdate=true;
    gl.render(air,eye);
  }
}
let prev=0,lastFrame=0,time=0;
const backdrop=$('.scene img');
function frame(now){
  const dt=Math.min(.1,(now-prev)*.001);prev=now;
  rotate(dt);
  if(!reduced.matches && now-lastFrame>1000/50){
    time+=Math.min(.1,(now-lastFrame)*.001);lastFrame=now;
    mouse.x=MathUtils.damp(mouse.x,pointer.x,3,dt*2);
    mouse.y=MathUtils.damp(mouse.y,pointer.y,3,dt*2);
    if(scrollYRatio<1)backdrop.style.transform='translate(-71.4%,-50%) translate3d('+(-mouse.x*18)+'px,'+(scrollYRatio*85-mouse.y*13)+'px,0) scale('+(1+scrollYRatio*.07)+')';
    drift(time);
  }
  requestAnimationFrame(frame);
}
reduced.addEventListener('change',()=>{
  canvas.hidden=reduced.matches;
  if(reduced.matches)backdrop.style.transform='';
});
canvas.hidden=reduced.matches;
updateScroll();requestAnimationFrame(frame);
