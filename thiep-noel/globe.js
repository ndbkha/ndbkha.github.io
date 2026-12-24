import * as T from 'three'

export function globe(host, reduced) {
  const renderer = new T.WebGLRenderer({alpha:true,antialias:true})
  host.append(renderer.domElement)
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-2.57,2.57,2.57,-2.57,.1,40)
  camera.position.set(0,1.55,12)
  camera.lookAt(0,0,0)
  function resize(){
    renderer.setPixelRatio(Math.min(devicePixelRatio,2))
    renderer.setSize(host.clientWidth,host.clientWidth)
  }
  resize()
  new ResizeObserver(resize).observe(host)
  const world=new T.Group()
  scene.add(world,new T.HemisphereLight(0xfff5ec,0xe7b4cf,1.75))
  for(const [x,y,z,color,power] of [[-4,6,5,0xffefda,2.1],[3,3,-4,0xffdb9e,3],[4,1,3,0xc2daff,.75]]){
    const light=new T.DirectionalLight(color,power)
    light.position.set(x,y,z)
    scene.add(light)
  }
  const sphere=new T.SphereGeometry(1,40,28)
  const gold=0xffb239, red=0xd4082c, white=0xfff9ed, ink=0x172036
  function mesh(parent,geo,color,x,y,z){
    const m=new T.Mesh(geo,color.isMaterial?color:new T.MeshPhongMaterial({color,shininess:25,specular:0x242020}))
    parent.add(m)
    m.position.set(x,y,z)
    return m
  }
  function ball(parent,color,x,y,z,w,h=w,d=w){
    const m=mesh(parent,sphere,color,x,y,z)
    m.scale.set(w,h,d)
    return m
  }
  function disk(r,y,h,color){
    mesh(world,new T.CylinderGeometry(r,r,h,100),color,0,y,0)
  }
  function ring(parent,r,t,y,color){
    const m=mesh(parent,new T.TorusGeometry(r,t,16,96),color,0,y,0)
    m.rotation.x=Math.PI/2
    return m
  }
  const brass=new T.MeshPhongMaterial({color:gold,shininess:40,specular:0xffe199})
  disk(1.61,-1.8,.44,0x970d23)
  disk(1.74,-2.06,.12,0x650820)
  disk(1.71,-1.56,.12,red)
  for(const [r,y,t] of [[1.68,-1.5,.058],[1.62,-1.66,.025],[1.62,-1.95,.025],[1.71,-2.08,.058]])ring(world,r,t,y,brass)
  ball(world,white,0,-1.49,0,1.67,.27,1.67)
  function heart(x,y,z,size,color){
    const path=new T.Shape()
    path.moveTo(0,-1)
    path.bezierCurveTo(-2, .45,-.65,1.55,0,.63)
    path.bezierCurveTo(.65,1.55,2,.45,0,-1)
    const m=mesh(world,new T.ExtrudeGeometry(path,{depth:.24,bevelThickness:.13,bevelSize:.1,bevelSegments:5}),color,x,y,z)
    m.scale.setScalar(size)
    return m
  }
  heart(0,-1.79,1.63,.115,brass)
  for(let i=1;i<24;i++){
    const a=i*Math.PI/12
    ball(world,brass,1.61*Math.sin(a),-1.8,1.61*Math.cos(a),.036,i%2?.04:.076,.036)
  }
  const love=heart(0,1.53,.26,.236,red)
  // Paint one continuous face on the head, in longitude/latitude radians.
  function plumage(lashes){
    const face=document.createElement('canvas')
    face.width=2048
    face.height=1024
    const ctx=face.getContext('2d')
    ctx.fillStyle='#172036'
    ctx.fillRect(0,0,face.width,face.height)
    ctx.translate(face.width/4,face.height/2)
    ctx.scale(face.height/Math.PI,face.height/Math.PI)
    ctx.fillStyle='#fff9ed'
    ctx.beginPath()
    ctx.moveTo(0,-.31)
    ctx.bezierCurveTo(.2,-.31,.21,-.54,.55,-.54)
    ctx.bezierCurveTo(1.04,-.54,1.22,.64,.77,.98)
    ctx.bezierCurveTo(.44,1.2,-.44,1.2,-.77,.98)
    ctx.bezierCurveTo(-1.22,.64,-1.04,-.54,-.55,-.54)
    ctx.bezierCurveTo(-.21,-.54,-.2,-.31,0,-.31)
    ctx.fill()
    for(const side of [-1,1]){
      ctx.save()
      ctx.scale(side,1)
      ctx.strokeStyle='#17152a'
      ctx.fillStyle='#17152a'
      ctx.lineCap='round'
      ctx.lineJoin='round'
      ctx.lineWidth=.065
      ctx.beginPath()
      ctx.moveTo(.24,.055)
      ctx.bezierCurveTo(.29,-.075,.45,-.08,.52,.038)
      ctx.stroke()
      if(lashes){
        ctx.lineWidth=.01
        for(const [x0,y0,cx,cy,x1,y1,nx,ny] of [
          [.472,-.014,.575,-.038,.685,-.102,.015,.018],
          [.503,.015,.625,.012,.748,-.032,.009,.021],
          [.516,.04,.608,.058,.696,.038,.004,.019],
        ]){
          ctx.beginPath()
          ctx.moveTo(x0-nx,y0-ny)
          ctx.quadraticCurveTo(cx-nx*.32,cy-ny*.32,x1,y1)
          ctx.quadraticCurveTo(cx+nx*.32,cy+ny*.32,x0+nx,y0+ny)
          ctx.closePath()
          ctx.fill()
          ctx.stroke()
        }
      }
      ctx.translate(.65,.22)
      ctx.scale(1,.53)
      const blush=ctx.createRadialGradient(0,0,0,0,0,.25)
      blush.addColorStop(0,'#ff7d80')
      blush.addColorStop(.52,'#ff9597')
      blush.addColorStop(1,'rgba(255,145,145,0)')
      ctx.fillStyle=blush
      ctx.fillRect(-.26,-.26,.52,.52)
      ctx.restore()
    }
    const map=new T.CanvasTexture(face)
    map.colorSpace=T.SRGBColorSpace
    map.anisotropy=renderer.capabilities.getMaxAnisotropy()
    return new T.MeshPhongMaterial({map,specular:0x101018})
  }
  function penguin(side){
    ball(world,new T.MeshBasicMaterial({color:0x896988,transparent:true,opacity:.21}),
      side*.55,-1.25,.53,.49,.038,.39)
    const p=new T.Group()
    world.add(p)
    p.position.set(side*.61,-.52,.48)
    p.rotation.z=side*.085
    p.rotation.y=-side*.16
    ball(p,ink,0,0,0,.57,.74,.5)
    ball(p,white,0,-.12,.19,.48,.58,.38)
    for(const s of [-1,1]){
      ball(p,0xff9020,s*.23,-.661,.18,.216,.106,.29)
      ball(p,ink,.51*s,-.025,.1,.168,.414,.16).rotation.z=s*.42
    }
    ball(p,plumage(side>0),0,.58,0,.613,.596,.55)
    ball(p,0xff9115,0,.47,.54,.111,.062,.092)
    const scarf=side<0?red:0xe32647
    ball(p,scarf,0,.18,.05,.624,.138,.565)
    ball(p,scarf,side*.3,-.035,.54,.112,.284,.066).rotation.z=side*.24
    if(side<0){
      ball(p,red,0,1,0,.56,.423,.52)
      ball(p,white,-.16,1.43,0,.158)
      for(let i=0;i<32;i++){
        const a=i*Math.PI/16
        ball(p,white,.53*Math.sin(a),.935,.481*Math.cos(a),.107,.122,.108)
      }
    }else{
      mesh(p,new T.TorusGeometry(.598,.055,12,48,Math.PI),red,0,.58,0)
      for(const s of [-1,1]) ball(p,0xffb2ac,s*.594,.584,.015,.137,.234,.232)
    }
  }
  penguin(-1)
  penguin(1)
  const bulb=new T.MeshBasicMaterial({color:0xffec90})
  function tree(x,z,h){
    const y=-1.21
    for(let i=0;i<3;i++){
      const r=h*(.215-.043*i), base=y+i*h*.235
      mesh(world,new T.ConeGeometry(r,h*.53,32),0x095443,x,base+h*.265,z)
      mesh(world,new T.ConeGeometry(r*.86,h*.46,32),0xe5f6ff,x,base+h*.325,z)
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4+i*.34
        ball(world,j%2?bulb:red,x+r*.94*Math.sin(a),base+.061,z+r*.94*Math.cos(a),.048)
      }
    }
    ball(world,brass,x,y+h+.025,z,.09)
  }
  tree(-1.09,-.41,2.02)
  tree(1.04,-.49,2.44)
  tree(.47,-1.12,1.88)
  // Translucent blue interior and curved reflections on the glass.
  ball(scene,new T.MeshBasicMaterial({color:0x296082,side:T.BackSide,transparent:true,opacity:.83,depthWrite:false}),0,.22,0,2.21).renderOrder=-1
  const glass=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec3 n;
      void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 n;
      void main(){
        vec3 v=normalize(n);
        float rim=pow(1.-max(v.z,0.),2.);
        float light=pow(max(0.,dot(v,normalize(vec3(-.66,.58,.49)))),15.);
        float stripe=exp(-120.*pow(abs(v.z-.48),2.));
        float shine=light*(.25+.66*stripe)+.35*stripe*pow(max(0.,v.x),6.);
        gl_FragColor=vec4(.94,.98,1.,.035+rim*.89+shine);
      }`
  })
  ball(scene,glass,0,.22,0,2.21).renderOrder=2
  const flakes=[]
  const snow=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial(),155)
  snow.frustumCulled=false
  world.add(snow)
  for(let i=0;i<snow.count;i++){
    const a=Math.random()*6.28, r=Math.sqrt(Math.random())*2.09
    const top=Math.sqrt(4.5-r*r)+.22
    const size=.009+Math.random()*.021
    const matrix=new T.Matrix4().makeScale(size,size,size)
    matrix.setPosition(r*Math.cos(a),0,r*Math.sin(a))
    snow.setColorAt(i,new T.Color(i%4?0xffffff:0xffec90))
    flakes.push({matrix,top,span:top-Math.max(-1.31,.44-top),offset:Math.random()})
  }
  let angle=0,target=0,last=null
  host.onpointerdown=e=>{last=e.clientX;host.setPointerCapture(e.pointerId)}
  host.onpointermove=e=>{
    if(last===null)return
    target+=(e.clientX-last)*.012
    last=e.clientX
  }
  host.onlostpointercapture=()=>{last=null;target=Math.round(target/(2*Math.PI))*2*Math.PI}
  renderer.setAnimationLoop(ms=>{
    const t=reduced?0:ms/1000
    angle+=(target-angle)*(reduced?1:.12)
    world.rotation.y=angle+.11*Math.sin(t*.86)
    love.position.y=1.54+.052*Math.sin(t*2)
    flakes.forEach(({matrix,top,span,offset},i)=>{
      matrix.elements[13]=top-span*((offset+t*.089)%1)
      snow.setMatrixAt(i,matrix)
    })
    snow.instanceMatrix.needsUpdate=true
    renderer.render(scene,camera)
  })
}
