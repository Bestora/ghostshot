import {stock,collect} from './pickups.js'
import {arsenal,stages,enableGunGame} from './arsenal.js'
import {configure,free,fit,refuges,cast,parkour} from './world.js'
export {free} from './world.js'
const spawns=[[-9,9],[9,-9],[9,9],[-9,-9]]
export function moveToStreet(p){
  if(fit(p.x,p.z,p.y))return
  for(let dist=.25;dist<9;dist+=.25)for(let i=0;i<32;i++){
    const x=p.x+Math.sin(i*Math.PI/16)*dist,z=p.z+Math.cos(i*Math.PI/16)*dist
    if(free(x,z)){Object.assign(p,{x,z,y:0,immune:3});return}
  }
}
export function spawn(i){
  const [x,z]=spawns[i]
  return {x,z,y:0,vy:0,yaw:Math.atan2(-x,z),pitch:0,cool:0,immune:1,dead:0,pulse:0,grounded:true,boostX:0,boostZ:0,wall:0,usedWall:0,jumpHeld:false,roll:0,lock:0}
}
export function start(s){
  s.activeArena=s.arena||0
  configure(s.activeArena)
  s.players=s.slots.flatMap((source,id)=>source===null?[]:[{...spawn(id),source,id,score:0}])
  if(s.players.length===1){
    const id=s.players[0].id===0?1:0
    s.players.push({...spawn(id),id,source:'bot',score:0})
  }
  s.players.forEach(moveToStreet)
  s.traces=[]
  s.mode='play'
  s.time=0
  stock(s,free)
  s.blast=null
  s.gunGame=false
  s.rockets=[]
  if(s.nextMode!=='classic')enableGunGame(s)
  else {
    s.goal=s.scoreLimit||5
    for(const p of s.players)p.weapon=0
  }
}
export function respawn(p,players){
  const foes=players.filter(o=>o!==p&&o.dead<=0)
  let best=-Infinity,spot
  for(const [x,z] of refuges){
    let nearest=40,exposed=0
    for(const o of foes){
      const d=Math.hypot(o.x-x,o.z-z)
      nearest=Math.min(nearest,d)
      if(d<.1||cast({x,z},(o.x-x)/d,(o.z-z)/d,d)>=d)exposed++
    }
    const safety=Math.min(23,nearest)-exposed*11-(nearest<10?40:0)
      -(Math.hypot(p.x-x,p.z-z)<9?14:0)+Math.random()*5
    if(safety>best){best=safety;spot=[x,z]}
  }
  const [x,z]=spot
  Object.assign(p,spawn(0),{x,z,yaw:Math.atan2(-x,z),immune:3,aim:0,shield:0,turbo:0,rapid:0})
}
function bot(s,p,dt){
  const others=s.players.filter(o=>o!==p&&!o.dead)
  const dist=o=>Math.hypot(o.x-p.x,o.z-p.z)
  const o=others.sort((a,b)=>dist(a)-dist(b))[0]
  if(!o)return {}
  const d=dist(o)
  const visible=cast(p,(o.x-p.x)/d,(o.z-p.z)/d,d)>=d
  let angle=Math.atan2(o.x-p.x,p.z-o.z)-p.yaw
  angle=Math.atan2(Math.sin(angle),Math.cos(angle))
  p.yaw+=Math.sign(angle)*Math.min(Math.abs(angle),dt*2.1)
  p.aim=visible?(p.aim||0)+dt:0
  const fire=p.aim>[3.4,2.1,1.2][s.difficulty]&&Math.abs(angle)<.2
  if(fire){p.aim=0;p.yaw+=(Math.random()-.5)*[.65,.36,.19][s.difficulty]}
  return {forward:d>(arsenal[p.weapon].melee?1.3:6)?.85:-.15,side:visible?Math.sin(s.time*1.35)*.48:.58,fire}
}
export function step(s,dt,controls,sound){
  s.time+=dt
  s.traces=s.traces.filter(t=>(t.life-=dt)>0)
  for(const r of s.rockets){
    const advance=Math.min(r.remaining,dt*22)
    const shooter=s.players.find(o=>o.id===r.id)
    if(!shooter||(s.gunGame&&!arsenal[shooter.weapon].rocket)){r.remaining=0;continue}
    r.x+=advance*r.dx;r.z+=advance*r.dz;r.y+=advance*r.dy
    r.remaining-=advance
    if(r.y<=0||s.players.some(o=>o!==shooter&&!o.dead&&Math.hypot(o.x-r.x,o.z-r.z,o.y+1-r.y)<1.24))r.remaining=0
    if(!r.remaining){
      sound('hit')
      for(const o of s.players){
        const d=Math.hypot(o.x-r.x,o.z-r.z)
        if(o===shooter||o.dead||o.immune||Math.hypot(d,o.y+1-r.y)>3.4)continue
        if(d>0&&cast(r,(o.x-r.x)/d,(o.z-r.z)/d,d,(o.y+1-r.y)/d,r.y)<d-.08)continue
        score(s,shooter,o)
        if(s.mode==='end')return
        if(s.gunGame&&o.dead)break
      }
      s.blast={x:r.x,y:r.y,z:r.z,life:.28}
    }
  }
  if(s.blast)s.blast.life-=dt
  s.rockets=s.rockets.filter(r=>r.remaining>0)
  for(const p of s.players){
    if(p.dead>0){
      p.dead-=dt
      if(p.dead<=0)respawn(p,s.players)
      continue
    }
    const a=p.source==='bot'?bot(s,p,dt):controls(p)
    if(!s.gunGame&&a.switch&&!p.switching){
      p.weapon=(p.weapon+1)%arsenal.length
      p.cool=.22
    }
    p.switching=a.switch
    p.zoom=a.zoom&&arsenal[p.weapon].scope
    p.yaw+=(a.turn||0)*dt*3.1*s.sensitivity*(p.zoom?.4:1)
    p.pitch=Math.max(-.85,Math.min(.85,p.pitch+(a.look||0)*dt*2*s.sensitivity))
    const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw)
    parkour(p,a,dt,s.time,sound)
    collect(s,p,sound)
    p.cool=Math.max(0,p.cool-dt)
    p.immune=Math.max(0,p.immune-dt)
    p.pulse=Math.max(0,p.pulse-dt)
    if(a.echo&&!p.pulse){p.pulse=7;sound('echo')}
    if(!a.fire||p.cool)continue
    const gun=arsenal[p.weapon]
    p.cool=gun.delay*(p.rapid>s.time?.62:1)
    p.lastFire=s.time
    p.immune=0
    sound('shot')
    const dy=Math.tan(p.pitch)
    if(gun.melee){
      let reach=gun.range, victim
      for(const o of s.players){
        if(o===p||o.dead||o.immune)continue
        const x=o.x-p.x,z=o.z-p.z,d=Math.hypot(x,z)
        if(Math.hypot(d,o.y-p.y)>reach||x*dx+z*dz<.32*d)continue
        if(d>0&&cast(p,x/d,z/d,d,(o.y-p.y)/d)<d-.03)continue
        victim=o;reach=d
      }
      if(victim){score(s,p,victim);sound('hit')}
      if(s.mode==='end')return
      continue
    }
    if(gun.rocket){
      s.rockets.push({id:p.id,x:p.x,y:1.42+p.y,z:p.z,dx,dz,dy,remaining:Math.max(.01,cast(p,dx,dz,60,dy)-.06)})
      continue
    }
    const hit=new Set()
    for(let pellet=0;pellet<(gun.pellets||1);pellet++){
      const offset=gun.pellets?(pellet/3-1)*gun.spread:(Math.random()-.5)*gun.spread
      const ax=Math.sin(p.yaw+offset),az=-Math.cos(p.yaw+offset)
      let range=cast(p,ax,az,gun.range,dy),target=null
      for(const o of s.players){
        if(o===p||o.dead||o.immune)continue
        const x=o.x-p.x,z=o.z-p.z,t=x*ax+z*az
        if(t<0||t>range||Math.abs(x*az-z*ax)>.7+t*gun.width||Math.abs(p.y-o.y+t*dy)>1.17+t*.025)continue
        const distance=Math.hypot(x,z)
        if(distance&&cast(p,x/distance,z/distance,distance,(o.y-p.y)/distance)<distance-.02)continue
        target=o
        range=t
      }
      s.traces.push({id:p.id,x:p.x,z:p.z,y:1.26+p.y,dx:ax,dz:az,dy,range,life:.21})
      if(target)hit.add(target)
    }
    if(hit.size)sound('hit')
    for(const target of hit){
      score(s,p,target)
      if(s.mode==='end')return
      if(s.gunGame&&target.dead)break
    }
  }
}

function score(s,p,target){
  if(target.shield>s.time){
    target.shield=0
    target.immune=.45
    target.pickup='GEBLOCKT'
    target.got=s.time
    return
  }
  target.dead=1.6
  target.killer=p.id
  p.hit=s.time
  if(++p.score>=s.goal){s.winner=p.id;s.mode='end';s.unlock=performance.now()+3000;return}
  if(s.gunGame){
    p.weapon=stages[p.score]
    p.cool=.38
  }
}
