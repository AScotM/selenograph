'use strict';
const byId = id => document.getElementById(id);
const canvas = byId('sky');
const ctx = canvas.getContext('2d', {alpha:false});
const settings = {particles:1400, gravity:0.85, softening:0.045, timeScale:1, persistence:0.94, brightness:0.65, turbulence:0.025};
const initial = {...settings};
const specifications = [
    ['particles','Particle population',200,4000,100],
    ['gravity','Gravitational intensity',0.1,2.5,0.05],
    ['softening','Core softening',0.015,0.15,0.005],
    ['timeScale','Temporal scale',0.1,2,0.1],
    ['persistence','Orbital memory',0.65,0.99,0.01],
    ['brightness','Luminosity',0.1,1,0.05],
    ['turbulence','Field perturbation',0,0.2,0.005]
];
const palettes = {moon:['#dceaff','#8eb7f5','#777fca','#c4b8ee'],violet:['#f3d9ff','#a78bfa','#7863db','#d6a5ff'],ice:['#e4ffff','#7ce0ed','#529dbf','#a6cfff'],gold:['#fff0c8','#f4bd78','#c87968','#e8d2a4']};
const scenes = {lunar:{name:'Lunar resonance',gravity:0.85},binary:{name:'Binary eclipse',gravity:1.15},nebula:{name:'Silver nebula',gravity:0.45},rings:{name:'Saturnian rings',gravity:1.25},chaos:{name:'Gravitational drift',gravity:0.75}};
let particles = [], attractors = [], impulses = [], stars = [];
let width = 1, height = 1, scale = 1, dpr = 1, time = 0, last = 0, accumulator = 0, running = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let frameCount = 0, frameStart = 0, fps = 0, activeLimit = settings.particles, raf = 0;
const step = 1/120;
const random = (a,b) => a + Math.random()*(b-a);
function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2);
    width = Math.max(1,rect.width); height = Math.max(1,rect.height);
    scale = Math.min(width,height)*0.46;
    canvas.width = Math.round(width*dpr); canvas.height = Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    clear(); render(false);
}
function clear() { ctx.fillStyle='#050914';ctx.fillRect(0,0,width,height); }
function position(x,y) {return [width/2+x*scale,height/2+y*scale];}
function createParticle() {
    const mode = byId('preset').value;
    const angle = random(0,Math.PI*2);
    const radius = mode==='rings' ? random(0.35,0.95) : random(0.13,1.05);
    const squash = mode==='rings' ? 0.43 : 1;
    const speed = Math.sqrt(settings.gravity*0.12/Math.max(radius,0.08))*random(0.75,1.2);
    return {x:Math.cos(angle)*radius,y:Math.sin(angle)*radius*squash,vx:-Math.sin(angle)*speed,vy:Math.cos(angle)*speed*squash,color:Math.floor(random(0,4)),size:random(0.5,1.45)};
}
function syncPopulation() {
    while(particles.length<settings.particles) particles.push(createParticle());
    particles.length=settings.particles;
    activeLimit=settings.particles;
}
function reset() {
    time=0;accumulator=0;impulses=[];particles=[];
    stars=Array.from({length:110},()=>({x:Math.random(),y:Math.random(),a:random(0.08,0.45),r:random(0.3,1)}));
    syncPopulation();updateAttractors();clear();render(false);updateMetrics();
}
function updateAttractors() {
    const mode=byId('preset').value;
    const a=time*0.22;
    attractors=[{x:0,y:0,m:1,r:0.047}];
    if(mode==='binary') attractors=[{x:Math.cos(a)*0.28,y:Math.sin(a)*0.28,m:0.65,r:0.04},{x:-Math.cos(a)*0.28,y:-Math.sin(a)*0.28,m:0.65,r:0.04}];
    if(mode==='nebula'||mode==='chaos') {
        attractors.push({x:Math.cos(a*1.7)*0.55,y:Math.sin(a*1.7)*0.42,m:0.35,r:0.025});
        attractors.push({x:Math.cos(-a+2)*0.65,y:Math.sin(-a+2)*0.55,m:mode==='chaos'?0.7:0.22,r:0.025});
    }
    if(mode==='lunar') attractors.push({x:Math.cos(a*2)*0.66,y:Math.sin(a*2)*0.66,m:0.12,r:0.019});
    impulses=impulses.filter(p=>time-p.birth<8);
    for(const p of impulses) attractors.push({...p,m:0.55*Math.max(0,1-(time-p.birth)/8),r:0.02});
}
function acceleration(x,y) {
    let ax=0,ay=0;
    const epsilon=settings.softening**2;
    for(const source of attractors) {
        const dx=source.x-x,dy=source.y-y;
        const factor=settings.gravity*0.12*source.m/Math.pow(dx*dx+dy*dy+epsilon,1.5);
        ax+=dx*factor;ay+=dy*factor;
    }
    ax+=Math.sin(y*5+time*0.4)*settings.turbulence;
    ay+=Math.cos(x*5-time*0.4)*settings.turbulence;
    return [ax,ay];
}
function integrate(dt) {
    time+=dt;updateAttractors();
    for(let i=0;i<activeLimit;i++) {
        const p=particles[i];
        const [ax,ay]=acceleration(p.x,p.y);
        p.vx+=ax*dt/2;p.vy+=ay*dt/2;
        p.x+=p.vx*dt;p.y+=p.vy*dt;
        const [bx,by]=acceleration(p.x,p.y);
        p.vx+=bx*dt/2;p.vy+=by*dt/2;
        if(!Number.isFinite(p.x+p.y+p.vx+p.vy)||Math.hypot(p.x,p.y)>2.8) particles[i]=createParticle();
    }
}
function drawGuides() {
    if(!byId('guides').checked)return;
    ctx.strokeStyle='rgba(145,173,220,0.075)';ctx.lineWidth=0.7;
    for(let r=0.25;r<=1.01;r+=0.25){ctx.beginPath();ctx.arc(width/2,height/2,r*scale,0,Math.PI*2);ctx.stroke();}
    ctx.beginPath();ctx.moveTo(width/2-scale,height/2);ctx.lineTo(width/2+scale,height/2);ctx.moveTo(width/2,height/2-scale);ctx.lineTo(width/2,height/2+scale);ctx.stroke();
}
function render(trails=true) {
    ctx.fillStyle=trails?`rgba(5,9,20,${1-settings.persistence})`:'#050914';ctx.fillRect(0,0,width,height);
    for(const s of stars){ctx.fillStyle=`rgba(190,210,240,${s.a*0.15})`;ctx.fillRect(s.x*width,s.y*height,s.r,s.r);}
    drawGuides();
    const colors=palettes[byId('palette').value];
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=settings.brightness*0.65;
    for(let c=0;c<colors.length;c++) {
        ctx.fillStyle=colors[c];ctx.beginPath();
        for(let i=0;i<activeLimit;i++) {const p=particles[i];if(p.color!==c)continue;const [x,y]=position(p.x,p.y);ctx.rect(x,y,p.size,p.size);}
        ctx.fill();
    }
    ctx.globalAlpha=1;
    for(const a of attractors) {
        const [x,y]=position(a.x,a.y),r=Math.max(2,a.r*scale);
        if(byId('glow').checked){const g=ctx.createRadialGradient(x,y,0,x,y,r*4);g.addColorStop(0,'rgba(200,225,255,0.28)');g.addColorStop(1,'rgba(100,140,230,0)');ctx.fillStyle=g;ctx.fillRect(x-r*4,y-r*4,r*8,r*8);}
        ctx.fillStyle='#cbdcf5';ctx.beginPath();ctx.arc(x,y,r*0.34,0,Math.PI*2);ctx.fill();
    }
    ctx.globalCompositeOperation='source-over';
}
function updateMetrics() {
    let sum=0;for(let i=0;i<activeLimit;i++)sum+=Math.hypot(particles[i].vx,particles[i].vy);
    byId('count').textContent=activeLimit.toLocaleString();byId('fps').textContent=running?Math.round(fps):'—';byId('speed').textContent=(sum/Math.max(1,activeLimit)).toFixed(3);byId('sources').textContent=attractors.length;byId('clock').textContent=`T + ${time.toFixed(1)}`;
}
function frame(now) {
    raf=0;if(!running||document.hidden)return;
    const elapsed=last?Math.min((now-last)/1000,0.05):0;last=now;
    accumulator+=elapsed*settings.timeScale;
    let iterations=0;
    while(accumulator>=step&&iterations<12){integrate(step);accumulator-=step;iterations++;}
    if(iterations===12)accumulator=0;
    render();frameCount++;
    if(!frameStart)frameStart=now;
    if(now-frameStart>=1000){fps=frameCount*1000/(now-frameStart);frameCount=0;frameStart=now;
        if(byId('adaptive').checked){if(fps<28)activeLimit=Math.max(200,Math.floor(activeLimit*0.8));else if(fps>52)activeLimit=Math.min(settings.particles,activeLimit+100);}else activeLimit=settings.particles;
        updateMetrics();
    }
    raf=requestAnimationFrame(frame);
}
function start() {if(!raf&&running&&!document.hidden){last=0;frameStart=0;frameCount=0;raf=requestAnimationFrame(frame);}}
function stop() {if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
function updateRunning(){byId('pause').textContent=running?'Pause':'Resume';byId('status').textContent=running?'Observatory online':'Field suspended';if(running)start();else{stop();updateMetrics();}}
function buildControls(){for(const [key,label,min,max,increment] of specifications){const wrap=document.createElement('div');const title=document.createElement('label');title.className='range-label';title.htmlFor=key;title.append(document.createTextNode(label));const output=document.createElement('output');output.id=key+'Value';title.append(output);const input=document.createElement('input');Object.assign(input,{id:key,type:'range',min,max,step:increment,value:settings[key]});input.addEventListener('input',()=>{settings[key]=Number(input.value);output.value=input.value;if(key==='particles')syncPopulation();if(!running){render(false);updateMetrics();}});wrap.append(title,input);byId('sliders').append(wrap);}syncControls();}
function syncControls(){for(const [key] of specifications){byId(key).value=settings[key];byId(key+'Value').value=settings[key];}}
byId('preset').addEventListener('change',()=>{const scene=scenes[byId('preset').value];settings.gravity=scene.gravity;byId('sceneName').textContent=scene.name;syncControls();reset();});
byId('pause').addEventListener('click',()=>{running=!running;updateRunning();});
byId('reset').addEventListener('click',reset);
byId('defaults').addEventListener('click',()=>{Object.assign(settings,initial);byId('preset').value='lunar';byId('palette').value='moon';byId('sceneName').textContent=scenes.lunar.name;syncControls();reset();});
for(const id of ['palette','guides','glow','adaptive'])byId(id).addEventListener('change',()=>{if(id==='adaptive'&&!byId(id).checked)activeLimit=settings.particles;render(false);updateMetrics();});
canvas.addEventListener('pointerdown',event=>{const rect=canvas.getBoundingClientRect();impulses.push({x:(event.clientX-rect.left-width/2)/scale,y:(event.clientY-rect.top-height/2)/scale,birth:time});if(impulses.length>5)impulses.shift();updateAttractors();if(!running){render(false);updateMetrics();}});
byId('capture').addEventListener('click',()=>canvas.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='selenograph-'+Date.now()+'.png';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);},'image/png'));
byId('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await byId('stage').requestFullscreen();}catch{byId('status').textContent='Fullscreen unavailable';}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else start();});
new ResizeObserver(resize).observe(byId('stage'));
buildControls();reset();resize();updateRunning();
