// Run with Playwright and Chrome installed: node combat.test.cjs
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const mobile of [false,true]){
   const page=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:1120,height:800},hasTouch:mobile,isMobile:mobile})
   const errors=[]
   page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
   await page.goto(process.env.GAME_URL||pathToFileURL(__dirname+'/index.html').href)
   await page.waitForSelector('#start:enabled',{timeout:10000})
   const tap=k=>mobile?page.tap('[data-key="'+k+'"]'):page.keyboard.press(k==='jump'?'Space':k)
   await tap('jump')
   assert(await page.evaluate(()=>mode==='play'&&roam))
   await tap('r')
   await page.waitForTimeout(410)
   assert(await page.evaluate(()=>p.x>700&&p.fire===0&&cd.r>t))
   await page.evaluate(()=>goRoom('garden'))
   if(mobile)await tap('q')
   else await page.keyboard.down('q')
   await page.waitForTimeout(750)
   assert.equal(await page.evaluate(()=>p.chain),1)
   if(!mobile)await page.keyboard.up('q')
   await tap('q')
   assert.equal(await page.evaluate(()=>p.chain),2)
   await page.waitForTimeout(420)
   await tap('q')
   assert.equal(await page.evaluate(()=>p.chain),0)
   await page.waitForTimeout(310)
   await tap('w')
   await page.waitForTimeout(330)
   if(!mobile)await page.evaluate(()=>{
     const check=(v,name)=>{if(!v)throw Error(name+' '+JSON.stringify({t,p,b,cd}))}
     const setup=(i=1)=>{
       reset(i,60);mode='play';trial=i===3;b.next=Infinity
       p.x=380;b.x=484
     }
     const tick=n=>{for(let i=0;i<Math.round(n*100);i++)update(.01);draw()}
     const tap=k=>{press(k);keys.delete(k)}
     setup()
     for(const move of [...stages.flatMap(stage=>stage.moves),'lure']){
       b.move=move;b.begin=0;b.go=1;t=.5
       const danger=['blade','quake','cleave','rain','moon','winter'].includes(move)
       b.travel=.3
       const end=move==='lure'?1.3:move==='maiden'?1.47:1
       t=end/2
       const bar=bossWindup()
       check(move==='wall'?!bar:bar?.danger===danger&&bar.progress===.5,'cast bar '+move)
       t=end;check(!bossWindup(),'bar ends on release '+move)
     }
     b.move='maiden'
     for(const age of [1.2,2.2,3.5,4.6]){t=b.go+age;check(bossWindup()?.danger===false,'maiden follow-up')}
     b.move='';check(!bossWindup(),'interrupted cast')
     for(const [i,index,y,r,g] of [[0,1,258,64,255],[1,0,196,255,66],[2,1,191,255,66],[3,3,207,255,66]]){
       setup(i);b.index=index;b.next=.01;tick(.4)
       const d=C.canvas.width/960
       const pixel=C.getImageData((b.x-55)*d,y*d,1,1).data
       check(pixel[0]===r&&pixel[1]===g,'visible cast bar '+i)
     }
     for(const room of Object.keys(areas)){
       goRoom(room)
       keys.add('a');tap('r');tick(.05);tap('r');keys.delete('a');tick(.61)
       check(p.x===226&&p.fire===0&&cd.r===1,'exploration cooldown '+room)
       tick(.33);tap('r');check(!p.action,'before cooldown '+room)
       tick(.02)
       keys.add('d');tap('r');keys.delete('d');tick(.54)
       check(p.x===480&&p.fire===0,'free reverse flight '+room)
     }
     for(let skin=0;skin<outfits.length;skin++){
       run.skin=skin;goRoom('garden')
       const poses=[]
       const surface=document.createElement("canvas").getContext("2d",{willReadFrequently:true})
       const sampleFlight=()=>{
         const C=surface
         C.save();C.resetTransform();C.clearRect(0,0,200,160)
         C.translate(100-Math.round(p.x),80-382);drawFlight(C);C.restore()
         const pixels=(x,y,w,h)=>C.getImageData(x,y,w,h).data.join()
         const [, , ,eyeX,eyeY,,,handX,handY]=windRows[skin]
         const scale=actorSize('motion',5)/406
         const hand=pixels(100+(151+handX-eyeX)*scale+3,80+(handY-eyeY-17)*scale+2,10,4)
         poses.push({face:pixels(151,62,20,22),hand,hair:pixels(55,32,50,33)})
       }
       tap('r');tick(.03);sampleFlight();tick(.15);sampleFlight();tick(.11);tick(.1);sampleFlight()
       for(const key of ['face','hand','hair'])
         check(new Set(poses.map(v=>v[key])).size===(key==='hair'?3:1),'flight '+key+' '+skin)
       // The tip must occupy the open space above the hem on the last cel.
       const tip=surface.getImageData(31,53,10,9).data
       check(tip.filter((v,i)=>i%4===3&&v>180).length>25,'visible settling tail '+skin)
       if(skin===1||skin===4){
         surface.canvas.height=256
         const feet=()=>surface.getImageData(0,180,256,76).data
         for(let i=0;i<6;i++){
           surface.clearRect(0,0,256,256)
           surface.drawImage(actorImage('run'),i%3*256,Math.floor(i/3)*256,256,256,0,0,256,256)
           const original=feet()
           surface.clearRect(0,0,256,256)
           surface.save();surface.translate(128,256*.914);runArms(i,256,surface);surface.restore()
           const after=feet()
           const passing=skin===4&&(i===2||i===5)
           if(passing){
             const rear=surface.getImageData(48,185,42,20).data
             check(rear.every((v,j)=>j%4!==3||!v),'no extra leg '+i)
           }
           // Only the trailing sash is removed. Keep both feet and the lifted knee.
           check(original.every((v,j)=>j%4!==3||Math.abs(v-after[j])<=1||
             (passing&&(j>>2)%256<=(i===2?108:103)&&j<256*4*31)),'running feet '+skin+'/'+i)
         }
       }
       check(p.action==='r'&&p.inv>t&&p.h===0,'horizontal flight '+skin)
       tick(.06);check(p.action==='r'&&p.inv<=t&&p.x===p.to,'unprotected settle '+skin)
       tick(.09);check(!p.action,'flight end '+skin)
       const anchor=p.x
       tap('q');tick(.12);check(p.x===anchor&&!p.h,'planted first palm '+skin)
       tick(.19);tap('q');tick(.17);check(p.x===anchor&&!p.h,'planted second palm '+skin)
       tick(.2)
       tap('q');tick(.12);check(p.x===anchor&&!p.h,'no hop '+skin)
       tick(.29);tick(.23);check(p.x===anchor,'stationary Q3 '+skin)
       tap('w');tick(.13);tick(.21)
     }
     run.skin=0;goRoom('garden')
     for(const dir of [-1,1])for(const [chain,range,dmg] of [[0,144,15],[1,162,20]]){
       for(const extra of [0,1]){
         setup();p.chain=chain;p.chainEnd=1;b.x=p.x+dir*(range+extra)
         tap('q');tick(.20)
         check(stage.hp-b.hp===(extra?0:dmg),'palm boundary '+[chain,dir,extra])
       }
     }
     setup();p.chain=2;p.chainEnd=1;keys.add('a');tap('q');keys.delete('a')
     tick(.24);check(!p.released&&p.x===380&&windup(pose()).x<p.x+100&&windup(pose()).x>p.x,'reverse windup')
     tick(.11);check(!p.released,'Q3 still turning')
     tick(.03);check(p.x===380&&shots.some(s=>s.jade&&s.dir===-1&&s.x<p.x),'reverse throw')
     setup();tap('r');check(!p.action,'empty R')
     tap('q');tick(.17);tap('q');tick(.34)
     check(stage.hp-b.hp===35&&p.hitStop===.055,'two palms with heavy impact')
     check(p.impact.y===443,'downward smash')
     tick(.55);const x=p.x;tap('q');tick(.95)
     check(p.x===x&&stage.hp-b.hp===75,'delayed ordinary Q3')
     setup();tap('q');tick(.34);tap('q');tick(.4)
     b.x=p.x+276;tap('q');tick(.95)
     check(stage.hp-b.hp===110,'tip bonus')
     setup();tap('q');tick(1.3);tap('q');check(p.chain===1,'combo expiration')
     setup();tap('q');tick(.32);tap('q');tick(.2);tap('w');tick(.09);harm(18)
     check(p.fire===1&&p.hp===60&&nextPalm()===3,'palm cancel + parry')
     tap('r');tick(.33);check(p.fire===0&&p.x>b.x&&nextPalm()===3&&stage.hp-b.hp===125,'dash preserve')
     tap('q');tick(.10);check(p.action==='q'&&p.x===p.to,'queued third palm after flight')
     setup();p.fire=1;tap('r');tick(.44);tap('w');tick(.05);harm(20)
     check(p.hp===60&&p.fire===1,'guard during settle')
     setup();tap('w');tick(.24);harm(20);check(p.hp===60&&p.fire===1,'240ms parry')
     setup();tap('q');tick(.08);tap('w');tick(.06);harm(20)
     check(p.fire===1&&stage.hp-b.hp===15,'guard buffered into palm recovery')
     setup();tap('w');tick(.25);harm(20);check(p.hp===55&&!p.fire,'chip')
     setup();tap('w');tick(.48);harm(20);check(p.hp===40&&!p.fire,'late')
     setup();for(let i=0;i<4;i++){tap('w');tick(.04);contact(20,i);contact(20,i)}
     tick(.18);check(p.mists?.length===1&&p.hp===65,'mist does not delay healing')
     tick(.22);check(p.hp===65&&p.fire===3&&stage.hp-b.hp===18,'overflow')
     tap('r');tick(.5);tap('r');check(p.fire===2,'R cooldown')
     tick(.52);tap('r');tick(1.02);tap('r');tick(.35);check(p.fire===0,'three dashes')
     setup();p.x=50;b.x=135;tap('q');tick(.3);tap('q');tick(.38);tap('q');tick(.9)
     check(p.x===50&&stage.hp-b.hp===75,'corner stationary throw')
     setup();tap('q');tick(.3);tap('q');tick(.4);b.x=850;tap('q');tick(.9)
     check(stage.hp-b.hp===35,'orb has finite reach')
     setup();b.x=860;tap('q');tick(.31);tap('q');tick(.39)
     check(!p.impact&&!p.hitStop,'miss has no hit stop')
     setup();p.chain=2;p.chainEnd=1;b.x=p.x-276
     tap('q');tick(.94);check(p.x===380&&stage.hp-b.hp===75,'stationary left tip')
     setup();tap('w');tick(.04);harm(16,false);check(p.hp===44&&!p.fire,'unblockable')
     setup();tap('w');tick(.04);contact(16);tick(.01);contact(16)
     check(p.fire===1&&p.hp===60,'single parry per contact')
     setup();tap('w');tick(.04)
     shots.push({k:'bad',kiss:true,age:0,delay:0,dir:-1,x:p.x+6,y:380})
     tick(.02);check(p.fire===1&&!p.charm,'blocked kiss')
     setup();b.move='quake';b.begin=0;b.go=.85;tap('e');tick(.5)
     check(b.lured&&b.move==='quake','wait for active attack')
     tick(.9);check(b.move==='lure','charge after attack')
     for(const i of [2,3]){
       setup(i);b.move=i===2?'moon':'winter';b.begin=0;b.go=2;b.from=b.x;b.aim=b.x
       tap('e');tick(.5);check(b.move==='lure','interrupt charge '+i)
     }
     for(let i=0;i<4;i++){
       setup(i);p.x=160;b.x=755;tap('e');tick(1.16)
       check(b.move==='lure','charm '+i)
       tick(b.go+b.travel-t-.30);tap('w');tick(.36)
       check(p.fire===1&&p.hp===60&&abs(p.x-b.x)<100,'lure parry '+i)
       tick(.65);check(!b.move,'lure recovery')
     }
     for(let i=0;i<4;i++){
       setup(i);b.next=.01
       for(let j=0;j<340;j++){
         if(j%9===0)tap('w')
         tick(.1);p.hp=100
       }
     }
     for(let i=0;i<4;i++){
       setup(i);const origin=p.x
       hit(stage.hp-1,colors.q);check(b.phase===2,'rage before defeat')
       p.hp=0;tick(.01);animateLoss(2);check(mode==='end','revive menu')
       start();tick(.02)
       check(p.x===origin&&p.hp===60&&mode==='play','revive in place')
       check(b.hp===stage.hp&&b.phase===1,'full boss recovery '+i)
     }
     setup();run.won=[0,1,2];run.hero='crane';tap('q');tick(.6)
     check(isSoul()&&cd.q>t&&p.chain===0,'soul controls')
   })
   assert.deepEqual(errors,[])
   console.log(mobile?'Touch OK':'Keyboard + combat OK')
   await page.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
