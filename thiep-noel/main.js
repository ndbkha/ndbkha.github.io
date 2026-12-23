import {globe} from './globe.js'
const $=id=>document.getElementById(id)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const letter=document.querySelector('dialog')
$('open').onclick=()=>letter.showModal()
$('close').onclick=()=>letter.close()
letter.onclick=e=>{if(e.target===letter)letter.close()}

const sky=$('sky'), ctx=sky.getContext('2d')
function background(){
  const w=sky.clientWidth,h=sky.clientHeight
  sky.width=w*2
  sky.height=h*2
  ctx.scale(2,2)
  const gold='#ffda90'
  function star(x,y,r){
    ctx.beginPath()
    ctx.moveTo(x,y-r)
    ctx.quadraticCurveTo(x,y,x+r*.72,y)
    ctx.quadraticCurveTo(x,y,x,y+r)
    ctx.quadraticCurveTo(x,y,x-r*.72,y)
    ctx.quadraticCurveTo(x,y,x,y-r)
    ctx.fill()
  }
  const title=document.querySelector("header").getBoundingClientRect()
  for(let i=0;i<w*h/2850;i++){
    const x=Math.random()*w,y=Math.random()*h
    if(y>title.top-6 && y<title.bottom+5 && x>title.left-10 && x<title.right+10)continue
    ctx.globalAlpha=.23+.65*Math.random()
    ctx.fillStyle=gold
    if(i%12===0)star(x,y,Math.random()*7+4)
    else{
      ctx.beginPath()
      ctx.arc(x,y,Math.random()*1.7+.3,0,7)
      ctx.fill()
    }
  }
  ctx.globalAlpha=.89
  ctx.strokeStyle=gold
  ctx.lineWidth=.9
  for(const s of [-1,1]){
    for(const [i,offset] of [ .082,.163,.236 ].entries()){
      if((w<1.48*h && i>0) || w<620)continue
      const x=s>0?w-Math.max(84,w*offset):Math.max(84,w*offset)
      const y=h*([.34,.21,.11][i]+s*.026)
      const r=Math.min(w*.032,h*.054)
      ctx.beginPath()
      ctx.moveTo(x,0)
      ctx.lineTo(x,y)
      ctx.stroke()
      star(x,y*.64,7)
      if(i!==0){star(x,y,r*.64);continue}
      ctx.save()
      ctx.translate(x,y+r)
      ctx.strokeRect(-r*.14,-r*1.14,r*.28,r*.14)
      for(const ratio of [1,.64,.23]){
        ctx.beginPath()
        ctx.ellipse(0,0,r*ratio,r,0,0,7)
        ctx.stroke()
      }
      ctx.restore()
    }
  }
}
background()
window.addEventListener('resize',background)

// A music box arrangement of Jingle Bells, started only by the listener.
let audio,loop
const melody=[4,4,4,null,4,4,4,null,4,7,0,2,4,null,null,null,5,5,5,5,5,4,4,4,4,2,2,4,2,null,7,null,
 4,4,4,null,4,4,4,null,4,7,0,2,4,null,null,null,5,5,5,5,5,4,4,4,7,7,5,2,0,null,null,null]
function play(){
  const start=audio.currentTime
  melody.forEach((note,i)=>{
    if(note===null)return
    const t=start+i*.32
    const osc=audio.createOscillator(),gain=audio.createGain()
    osc.frequency.value=523.25*2**(note/12)
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(.075,t+.014)
    gain.gain.exponentialRampToValueAtTime(.0001,t+1.6)
    osc.connect(gain).connect(audio.destination)
    osc.start(t)
    osc.stop(t+1.61)
  })
}
$('sound').onclick=()=>{
  if(audio){
    clearInterval(loop)
    audio.close()
    audio=null
  }else{
    audio=new AudioContext()
    play()
    loop=setInterval(play,melody.length*320)
  }
  $('sound').setAttribute('aria-pressed',String(!!audio))
}
try{globe($('globe'),reduced)}
catch(error){
  console.warn(error)
  $('globe').innerHTML='<div style="font-size:min(30vw,30svh);display:grid;place-items:center;height:100%">🐧🎄</div>'
}
