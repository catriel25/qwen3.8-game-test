'use strict';
// Render-path check: exercise every screen's drawing code (title/play/paused/over/victory + HUD elements).
const fs = require('fs'); const path = require('path'); const vm = require('vm');
function makeGradient(){return {addColorStop(){}};}
function makeCtx2d(){const c={};return new Proxy({},{get(t,p){if(p==='measureText')return()=>({width:50});if(p==='createLinearGradient'||p==='createRadialGradient'||p==='createPattern')return makeGradient;if(p in t)return t[p];if(!c[p])c[p]=()=>{};return c[p];},set(t,p,v){t[p]=v;return true;}});}
function makeCanvasEl(){return {width:0,height:0,style:{},getContext:()=>makeCtx2d(),addEventListener(){}};}
const gameCanvas=makeCanvasEl();
const documentStub={hidden:false,getElementById:(id)=>id==='game'?gameCanvas:null,createElement:(t)=>t==='canvas'?makeCanvasEl():{},addEventListener(){}};
const windowStub={innerWidth:1280,innerHeight:720,devicePixelRatio:1,addEventListener(){},requestAnimationFrame:()=>1};
const sandbox={window:windowStub,document:documentStub,requestAnimationFrame:()=>1,performance:{now:()=>Date.now()},
  localStorage:{getItem:()=>null,setItem(){}},console,Math,JSON,Date,Object,Array,Number,String,Boolean,Promise,setTimeout,clearTimeout,isNaN,parseFloat,parseInt};
sandbox.globalThis=sandbox;
const ctx=vm.createContext(sandbox);
const dir=path.join(__dirname,'..','js');
for(const f of['utils.js','audio.js','background.js','fx.js','entities.js','waves.js','game.js'])vm.runInContext(fs.readFileSync(path.join(dir,f),'utf8'),ctx,{filename:f});
const api=sandbox.window.__api;
const DT=1/60;
const ticks=(n)=>{for(let i=0;i<n;i++)api.tick(DT);};
let fail=0;
const check=(ok,msg)=>{console.log((ok?'  ok  ':'  FAIL ')+msg); if(!ok)fail++;};

check(api.Game.state==='title','title renders');
ticks(60);
api.start();
ticks(30);
// pause → render-only path
api.toTitle(); // reset
api.start();
ticks(10);
// simulate pause via state
api.Game.state='paused';
ticks(5); // tick() early-returns with render(0)
check(api.Game.state==='paused','paused renders without update');
api.Game.state='play';
ticks(10);
// over screen
api.Player.lives=1; api.Player.inv=0; api.Player.shield=0; api.killPlayer();
ticks(60*5);
check(api.Game.state==='over','game over screen renders');
ticks(30);
// victory screen
api.start();
api.Waves.sector=3; api.Waves.wave=5; api.Player.inv=999;
api.spawnBoss('aegis');
ticks(60*3);
api.damageBoss(100000);
ticks(60*8);
check(api.Game.state==='victory','victory screen renders');
ticks(30);
// HUD extras: combo + shield + boss bar already exercised; mute toggle path
api.Audio.toggleMute();
ticks(5);
api.Audio.toggleMute();
check(true,'audio mute toggle safe');
console.log(fail===0?'RENDER PATH OK':fail+' FAILURES');
process.exit(fail===0?0:1);
