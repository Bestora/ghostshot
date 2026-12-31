import {test,expect} from '@playwright/test'
import {step,start,free,moveToStreet} from '../src/sim.js'
test('weapon progression and new streets',()=>{
 const s={slots:[0,1,null,null],sensitivity:1}
 start(s)
 for(let i=0;i<6;i++){
  const [a,b]=s.players
  Object.assign(a,{x:0,z:0,pitch:0,yaw:0,immune:0,cool:0})
  Object.assign(b,{x:0,z:i===5?-2:-4,dead:0,immune:0})
  step(s,.01,p=>({fire:p===a}),()=>{})
  for(let n=0;n<12&&s.mode==='play';n++)step(s,.02,()=>({}),()=>{})
  expect(a.score).toBe(i+1)
 }
 expect(s.mode).toBe('end')
 expect(s.unlock).toBeGreaterThan(performance.now()+2900)
 let failures=0
 for(let x=-19;x<=19;x+=.5)for(let z=-19;z<=19;z+=.5){
   const t={x,z};moveToStreet(t);if(!free(t.x,t.z))failures++
 }
 expect(failures).toBe(0)
})
