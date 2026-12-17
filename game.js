(() => {
const state={speed:0,distance:0,steer:0,gas:false,brake:false,rearBrake:false,left:false,right:false,throttle:0};
let coins=Number(localStorage.getItem('mrwCoins')||0);if(!Number.isFinite(coins)||coins<0)coins=0;
const coinText=document.querySelector("#coins");
const vrMoneyTexts=[document.querySelector("#vr-money-first"),document.querySelector("#vr-money-third")];
function saveShop(){localStorage.setItem("mrwCoins",String(coins));const amount=Math.floor(coins).toLocaleString();coinText.textContent=amount;vrMoneyTexts.forEach(el=>{if(el)el.setAttribute("value","CASH  $"+amount);});}
saveShop();
const bike=document.querySelector('#bike'),rig=document.querySelector('#camera-rig'),traffic=document.querySelector('#traffic'),lines=document.querySelector('#road-lines'),scenery=document.querySelector('#scenery');
const speedText=document.querySelector('#speed'),distanceText=document.querySelector('#distance');
const scene=document.querySelector('a-scene');
const firstCamera=document.querySelector('#first-camera'),thirdCamera=document.querySelector('#third-camera'),cockpit=document.querySelector('#cockpit');
const cameraToggle=document.querySelector('#camera-toggle');
let thirdPerson=true;
let paidMiles=0;
firstCamera.setAttribute('camera','active',false);
thirdCamera.setAttribute('camera','active',true);
cockpit.setAttribute('visible',false);
cameraToggle.textContent='FIRST PERSON';
cameraToggle.addEventListener('click',()=>{thirdPerson=!thirdPerson;firstCamera.setAttribute('camera','active',!thirdPerson);thirdCamera.setAttribute('camera','active',thirdPerson);cockpit.setAttribute('visible',!thirdPerson);cameraToggle.textContent=thirdPerson?'FIRST PERSON':'THIRD PERSON'});
;


const tutorialButton=document.querySelector("#tutorial-button");
const tutorialPanels=[document.querySelector("#tutorial-panel-first"),document.querySelector("#tutorial-panel-third")];
const tutorialMessages=[document.querySelector("#tutorial-message"),document.querySelector("#tutorial-message-third")];
const tutorialSteps=[
 {text:"TWIST RIGHT GRIP: THROTTLE",speech:"Welcome to Motorcycle Run World. Hold the right controller like a motorcycle handlebar and twist your wrist to roll on the throttle. Twist it back to slow down."},
 {text:"LEFT TRIGGER: BRAKE",speech:"Squeeze the trigger on your left controller to brake and slow down."},
 {text:"LEFT THUMBSTICK: STEER",speech:"Tilt the left thumbstick left or right to steer your motorcycle."},
 {text:"YOU'RE READY. ENJOY THE RIDE!",speech:"That's all you need to get started. Ride carefully and enjoy the city!"}
];
let tutorialIndex=0;
function showTutorialStep(){
 const step=tutorialSteps[tutorialIndex];
 tutorialPanels.forEach(panel=>{if(panel)panel.setAttribute("visible",true);});
 tutorialMessages.forEach(el=>{if(el)el.setAttribute("value",step.text);});
 if("speechSynthesis" in window){window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(step.speech);utterance.rate=0.94;window.speechSynthesis.speak(utterance);}
}
function advanceTutorial(){
 tutorialIndex++;
 if(tutorialIndex>=tutorialSteps.length){tutorialPanels.forEach(panel=>{if(panel)panel.setAttribute("visible",false);});if("speechSynthesis" in window)window.speechSynthesis.cancel();tutorialIndex=0;return;}
 showTutorialStep();
}
if(tutorialButton)tutorialButton.addEventListener("click",()=>{tutorialIndex=0;showTutorialStep();});
window.addEventListener("keydown",e=>{if(e.code==="Enter"&&tutorialPanels.some(p=>p&&p.getAttribute("visible")))advanceTutorial();});

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function box(parent,pos,size,color){const e=document.createElement('a-box');e.setAttribute('position',pos);e.setAttribute('width',size[0]);e.setAttribute('height',size[1]);e.setAttribute('depth',size[2]);e.setAttribute('color',color);parent.appendChild(e);return e}
// Multi-route road system: sweeping bends, junctions and side streets.
const roadSegments=[];
const roadCenter=z=>8.5*Math.sin(z/72)+3.2*Math.sin(z/31);
const roadHeading=z=>-Math.atan((roadCenter(z+1)-roadCenter(z-1))/2)*180/Math.PI;
function makeRoadSegment(z){
 const group=document.createElement('a-entity');
 group.setAttribute('position',roadCenter(z)+' 0 '+z);
 group.setAttribute('rotation','0 '+roadHeading(z)+' 0');
 box(group,'0 -0.015 0',[12,0.16,10],'#252a33');
 box(group,'-5.85 0.075 0',[0.18,0.035,10],'#e9e5d8');
 box(group,'5.85 0.075 0',[0.18,0.035,10],'#e9e5d8');
 box(group,'0 0.085 0',[0.14,0.035,4.2],'#f5edc7');
 lines.appendChild(group);roadSegments.push(group);return group;
}
for(let z=-5;z>=-500;z-=10)makeRoadSegment(z);
// Four side-road junctions make the route feel like a connected city map.
const junctions=[];
for(let i=0;i<4;i++){
 const z=-95-i*105,side=i%2===0?1:-1;
 const j=document.createElement('a-entity');
 j.setAttribute('position',(roadCenter(z)+side*13)+' 0 '+z);
 j.setAttribute('rotation','0 0 0');
 box(j,(side*-7)+' -0.01 0',[14,0.13,8],'#292e37');
 for(let k=0;k<5;k++)box(j,(side*-13)+' 0.08 '+(-3.2+k*1.5),[0.65,0.035,0.32],'#f0f0ed');
 lines.appendChild(j);junctions.push(j);
}
const treeColors=['#246b35','#2e7d32','#356f3b'];
for(let z=-15;z>-480;z-=18){for(const side of [-1,1]){const t=document.createElement('a-cone');t.setAttribute('position',(side*(9+Math.random()*7))+' 1.8 '+(z-Math.random()*8));t.setAttribute('radius-bottom','1.1');t.setAttribute('radius-top','0.05');t.setAttribute('height','3.6');t.setAttribute('color',treeColors[Math.floor(Math.random()*treeColors.length)]);scenery.appendChild(t)}}
// Small roadside towns alternate with open countryside.
const buildingColors=['#b9a58a','#d2c4a8','#8d9ba6','#c47b55','#a9b4a0','#d8d0c0'];
for(let town=0;town<4;town++){
 const center=-85-town*112;
 for(const side of [-1,1]){
  for(let j=0;j<5;j++){
   const x=side*(13+j*4.2),z=center-j*5-(Math.random()*5);
   const w=3.2+Math.random()*2.2,h=4+Math.random()*10,d=4+Math.random()*3;
   const b=document.createElement('a-entity');b.setAttribute('position',x+' '+(h/2)+' '+z);
   box(b,'0 0 0',[w,h,d],buildingColors[Math.floor(Math.random()*buildingColors.length)]);
   // Simple bright windows on the road-facing wall.
   const face=side<0? w/2+0.015 : -w/2-0.015;
   for(let floor=0;floor<Math.floor(h/2.3);floor++)for(let win=0;win<2;win++){
    const wx=face,wy=-h/2+1.1+floor*2.1,wz=(win-.5)*1.35;
    const windowBox=box(b,wx+' '+wy+' '+wz,[0.06,0.8,0.72],'#8bc8df');
   }
   scenery.appendChild(b);
  }
 }
 // A small fuel stop at each town entrance.
 const station=document.createElement('a-entity');station.setAttribute('position',(town%2? -1:1)*15+' 0 '+(center+15));
 box(station,'0 2.1 0',[8,4.2,6],'#e5dfd1');box(station,'0 4.35 0',[8.4,.35,6.4],'#c62828');
 box(station,'0 1.4 3.08',[2.4,1.1,.08],'#315d83');scenery.appendChild(station);
}
// Suburban outskirts: dry hills, low homes, palms, streetlights and roadside fences.
const hillColors=['#71834b','#87935a','#667b4a'];
for(let i=0;i<18;i++){
 const hill=document.createElement('a-sphere');
 hill.setAttribute('position',(i%2?-1:1)*(38+Math.random()*34)+' '+(2+Math.random()*5)+' '+(-i*31-25));
 hill.setAttribute('scale',(18+Math.random()*16)+' '+(8+Math.random()*8)+' '+(22+Math.random()*18));
 hill.setAttribute('color',hillColors[i%hillColors.length]);scenery.appendChild(hill);
}
const houseWalls=['#d9c7a7','#c9b99e','#e2d9c8','#b9b5a6'];
for(let i=0;i<20;i++){
 const side=i%2?-1:1,z=-28-i*23,x=side*(19+Math.random()*9);
 const home=document.createElement('a-entity');home.setAttribute('position',x+' 0 '+z);
 const w=6+Math.random()*3,h=3.2+Math.random()*1.3,d=6+Math.random()*3;
 box(home,'0 '+(h/2)+' 0',[w,h,d],houseWalls[i%houseWalls.length]);
 const roof=box(home,'0 '+(h+0.45)+' 0',[w+0.7,0.8,d+0.7],i%3===0?'#8d5140':'#6d6258');roof.setAttribute('rotation','0 0 0');
 box(home,(side<0?w/2+0.04:-w/2-0.04)+' '+(h*0.58)+' 0',[0.08,1.05,1.1],'#8bc8df');
 box(home,(side<0?w/2+0.05:-w/2-0.05)+' '+(h*0.5)+' '+(d*0.27),[0.1,1.5,1.05],'#5d493b');
 scenery.appendChild(home);
 // Short front-yard fence sections.
 for(let f=0;f<4;f++)box(home,(side<0?1:-1)*(w/2+1.3)+' 0.55 '+(-d/2+f*1.2),[0.12,1.1,0.12],'#e7e0cf');
}
for(let i=0;i<13;i++){
 const side=i%2?-1:1,z=-18-i*36,x=side*8.2;
 const pole=document.createElement('a-entity');pole.setAttribute('position',x+' 0 '+z);
 box(pole,'0 3.4 0',[0.12,6.8,0.12],'#555b60');
 box(pole,(side<0?0.75:-0.75)+' 6.55 0',[1.5,0.12,0.12],'#555b60');
 box(pole,(side<0?1.35:-1.35)+' 6.4 0',[0.18,0.18,0.18],'#e9d7a1');
 scenery.appendChild(pole);
}
// Modern downtown district inspired by the reference images.
const towerColors=['#172638','#24364a','#303b4d','#3b3548','#1b3040'];
const neonColors=['#ff3f9b','#35d9ff','#a78bfa','#ffb84d'];
for(let block=0;block<18;block++){
 const z=-22-block*27;
 for(const side of [-1,1]){
  const width=8+Math.random()*5,height=13+Math.random()*29,depth=13+Math.random()*7;
  const x=side*(12+width/2+Math.random()*2);
  const building=document.createElement('a-entity');
  building.setAttribute('position',x+' '+(height/2)+' '+z);
  box(building,'0 0 0',[width,height,depth],towerColors[block%towerColors.length]);
  // Repeating lit windows create a contemporary downtown skyline.
  const rows=Math.floor(height/2.4),cols=3;
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
   const wx=(col-(cols-1)/2)*(width/(cols+0.4));
   const wy=-height/2+1.5+row*2.35;
   const win=box(building,wx+' '+wy+' '+(depth/2+0.025),[1.05,1.15,0.06],(row+col+block)%4===0?'#ffcf82':'#62bde0');
   win.setAttribute('material','emissive: #315b78; emissiveIntensity: 0.45; roughness: 0.35');
  }
  // Glowing storefront/sign band near street level.
  const sign=box(building,'0 '+(-height/2+2.1)+' '+(depth/2+0.09),[width*0.78,0.65,0.12],neonColors[block%neonColors.length]);
  sign.setAttribute('material','emissive: '+neonColors[block%neonColors.length]+'; emissiveIntensity: 0.8');
  scenery.appendChild(building);
  // Sidewalk edge, street trees and contemporary lamp posts.
  const sidewalk=box(building,(side<0?-1:1)*(width/2+1.1)+' '+(-height/2-6.9)+' 0',[2.2,0.25,depth+1],'#858b91');
  const pole=document.createElement('a-entity');pole.setAttribute('position',(side<0?-1:1)*(width/2+2.2)+' '+(-height/2-3.5)+' '+(depth/2-1));
  box(pole,'0 3.5 0',[0.13,7,0.13],'#252c35');
  box(pole,(side<0?0.65:-0.65)+' 6.8 0',[1.3,0.12,0.12],'#252c35');
  const lamp=box(pole,(side<0?1.2:-1.2)+' 6.65 0',[0.32,0.16,0.32],'#fff0c2');
  lamp.setAttribute('material','emissive: #ffe2a1; emissiveIntensity: 0.9');
  scenery.appendChild(pole);
 }
}
// A few cross-street zebra crossings add recognizable city intersections.
for(let crossing=0;crossing<5;crossing++){
 const z=-115-crossing*95;
 for(let stripe=0;stripe<8;stripe++){
  const mark=box(lines,(-4.7+stripe*1.35)+' 0.105 '+z,[0.72,0.035,4.2],'#e8edf2');
 }
}
const colors=['#e53935','#1976d2','#f5f5f5','#f9a825','#424242'],cars=[];
for(let i=0;i<9;i++){const c=document.createElement('a-box');c.setAttribute('width','1.65');c.setAttribute('height','1.1');c.setAttribute('depth','3');c.setAttribute('color',colors[i%colors.length]);c.setAttribute('position',[-3.8,0,3.8][i%3]+' 0.62 '+(-35-i*42));traffic.appendChild(c);cars.push(c)}
function bind(id,key){const e=document.getElementById(id);e.addEventListener('pointerdown',ev=>{ev.preventDefault();state[key]=true});['pointerup','pointercancel','pointerleave'].forEach(n=>e.addEventListener(n,ev=>{ev.preventDefault();state[key]=false}))}
bind('gas','gas');bind('brake','brake');bind('left','left');bind('right','right');
const keys={ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
window.addEventListener('keydown',e=>{if(keys[e.code]){state[keys[e.code]]=true;e.preventDefault()}});
window.addEventListener('keyup',e=>{if(keys[e.code]){state[keys[e.code]]=false;e.preventDefault()}});
window.addEventListener('blur',()=>{Object.keys(state).forEach(k=>{if(typeof state[k]==='boolean')state[k]=false})});
let previous=performance.now();
let xrSessionSeen=null;let rightGripNeutral=null;
function tick(now){
 const dt=Math.min((now-previous)/1000,0.05);previous=now;
 // Quest Touch left trigger acts as the motorcycle's rear brake.
 const xr=scene.renderer&&scene.renderer.xr;
 const xrSession=xr?xr.getSession():null;
 state.rearBrake=false;state.left=false;state.right=false;state.throttle=0;
 if(xrSession!==xrSessionSeen){xrSessionSeen=xrSession;rightGripNeutral=null;}
 if(xrSession){
  const frame=xr.getFrame&&xr.getFrame();
  const refSpace=xr.getReferenceSpace&&xr.getReferenceSpace();
  for(const source of xrSession.inputSources){
   if(!source.gamepad)continue;
   const buttons=source.gamepad.buttons||[];
   if(source.handedness==='left'){
    state.rearBrake=!!(buttons[0]&&(buttons[0].pressed||buttons[0].value>0.15));
    const axes=source.gamepad.axes||[];
    if(axes.length>=2){state.left=axes[0]<-0.22;state.right=axes[0]>0.22;}
   }
   if(source.handedness==='right'){
    // Keep the trigger as a fallback; wrist twist adds the motorcycle-style throttle.
    const trigger=buttons[0]?buttons[0].value:0;
    if(frame&&refSpace&&source.gripSpace){
     const pose=frame.getPose(source.gripSpace,refSpace);
     if(pose&&pose.transform&&pose.transform.orientation){
      const q=pose.transform.orientation;
      if(!rightGripNeutral)rightGripNeutral={x:q.x,y:q.y,z:q.z,w:q.w};
      const b=rightGripNeutral;
      // Relative quaternion: inverse neutral grip multiplied by current grip.
      const ix=-b.x,iy=-b.y,iz=-b.z,iw=b.w;
      const dx=iw*q.x+ix*q.w+iy*q.z-iz*q.y;
      const dy=iw*q.y-ix*q.z+iy*q.w+iz*q.x;
      const dz=iw*q.z+ix*q.y-iy*q.x+iz*q.w;
      const dw=iw*q.w-ix*q.x-iy*q.y-iz*q.z;
      let angle=2*Math.atan2(dz,dw);
      if(angle>Math.PI)angle-=Math.PI*2;
      if(angle<-Math.PI)angle+=Math.PI*2;
      state.throttle=clamp(angle*1.8,0,1);
     }
    }
    state.gas=trigger>0.15||state.throttle>0.12;
   }
  }
 }
 state.speed+=(state.gas?95:0)*dt;
 const brakingForce=(state.brake?85:0)+(state.rearBrake?38:0);
 state.speed-=(brakingForce||3)*dt;state.speed=clamp(state.speed,0,150);
 const input=(state.right?1:0)-(state.left?1:0);state.steer+=(input-state.steer)*Math.min(1,dt*5);
 const p=bike.object3D.position;p.x=clamp(p.x+state.steer*(state.speed/150)*8*dt,-4.6,4.6);bike.object3D.rotation.z=-state.steer*0.18;rig.object3D.position.x=p.x*0.55;
 const travel=state.speed*0.9*dt;state.distance+=travel/1609;
 const earnedMiles=Math.floor(state.distance)-paidMiles;
 if(earnedMiles>0){paidMiles+=earnedMiles;coins+=earnedMiles*10;saveShop();}
 cars.forEach(c=>{const q=c.object3D.position;q.z+=travel;if(q.z>7){q.z=-330-Math.random()*120;q.x=[-3.8,0,3.8][Math.floor(Math.random()*3)]}});
 // Scroll road markings and scenery toward the rider, then recycle them ahead.
 roadSegments.forEach(segment=>{
 const p=segment.object3D.position;p.z+=travel;
 if(p.z>5)p.z-=500;
 p.x=roadCenter(p.z);segment.object3D.rotation.y=roadHeading(p.z)*Math.PI/180;
});
junctions.forEach(j=>{j.object3D.position.z+=travel;if(j.object3D.position.z>12)j.object3D.position.z-=420;j.object3D.position.x=roadCenter(j.object3D.position.z)+(junctions.indexOf(j)%2===0?13:-13)});
Array.from(scenery.children).forEach(obj=>{obj.object3D.position.z+=travel;if(obj.object3D.position.z>18)obj.object3D.position.z-=500});
 speedText.textContent=Math.round(state.speed);distanceText.textContent=state.distance.toFixed(1)+' mi';
 requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
})();