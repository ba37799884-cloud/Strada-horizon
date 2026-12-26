import * as T from 'three'
import {groundPoint,noise} from './route.js'

const V=T.Vector3
const LAYER=2

function addLayer(object){
  object.traverse(node=>node.layers.set(LAYER))
  return object
}

function terrainGrid(d0,d1,dStep,l0,l1,lStep,heightAt){
  const rows=Math.ceil((d1-d0)/dStep)+1
  const cols=Math.ceil((l1-l0)/lStep)+1
  const positions=new Float32Array(rows*cols*3)
  const colors=new Float32Array(rows*cols*3)
  const indices=[]
  const p=new V()
  const low=new T.Color(0x526b42),mid=new T.Color(0x718052),high=new T.Color(0x77766a)
  let k=0
  for(let r=0;r<rows;r++){
    const d=Math.min(d1,d0+r*dStep)
    for(let c=0;c<cols;c++){
      const l=Math.min(l1,l0+c*lStep)
      groundPoint(d,l,0,p)
      const y=heightAt?heightAt(d,l,p.y):p.y
      const i=(r*cols+c)*3
      positions[i]=p.x;positions[i+1]=y;positions[i+2]=p.z
      const elevation=T.MathUtils.clamp((y-18)/245,0,1)
      const rough=noise(d*.025,l*.023)*.075
      const color=low.clone().lerp(mid,T.MathUtils.smoothstep(elevation,0,.62)).lerp(high,T.MathUtils.smoothstep(elevation,.57,1))
      color.multiplyScalar(1+rough)
      colors[i]=color.r;colors[i+1]=color.g;colors[i+2]=color.b
      k++
    }
  }
  for(let r=0;r<rows-1;r++)for(let c=0;c<cols-1;c++){
    const a=r*cols+c,b=a+1,cc=a+cols,d=cc+1
    indices.push(a,b,cc,b,d,cc)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.BufferAttribute(positions,3))
  geometry.setAttribute('color',new T.BufferAttribute(colors,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}

function roadGeometry(){
  const positions=[],uv=[],indices=[]
  const start=-1200,end=3200,step=8
  const p=new V()
  const count=Math.ceil((end-start)/step)
  for(let i=0;i<=count;i++){
    const d=Math.min(end,start+i*step)
    for(const l of [-4.55,4.55]){
      groundPoint(d,l,.105,p)
      positions.push(p.x,p.y,p.z)
      uv.push(i/count*90,l<0?0:1)
    }
  }
  for(let i=0;i<count;i++){
    const a=i*2,b=a+1,c=a+2,d=a+3
    indices.push(a,b,c,b,d,c)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere()
  return g
}

function makeForest(scene){
  let seed=0x51a7d3
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  const count=1050,tree=new T.Object3D(),dummy=new T.Object3D()
  const trunkGeo=new T.CylinderGeometry(.22,.48,4.6,6)
  const leafGeo=new T.ConeGeometry(3.7,12.8,7,1)
  const trunkMat=new T.MeshStandardMaterial({color:0x59412d,roughness:1})
  const leafMat=new T.MeshStandardMaterial({color:0x66804a,roughness:1})
  const trunks=new T.InstancedMesh(trunkGeo,trunkMat,count)
  const crowns=new T.InstancedMesh(leafGeo,leafMat,count)
  const p=new V()
  let i=0
  while(i<count){
    const d=-1120+rand()*4240
    const l=-142+rand()*690
    if(Math.abs(l)<18)continue
    const scale=.72+rand()*.85
    groundPoint(d,l,0,p)
    tree.position.set(p.x,p.y,p.z)
    tree.rotation.y=rand()*Math.PI*2
    tree.scale.setScalar(scale)
    tree.updateMatrix()
    dummy.position.set(p.x,p.y+2.25*scale,p.z)
    dummy.rotation.y=tree.rotation.y
    dummy.scale.setScalar(scale)
    dummy.updateMatrix()
    trunks.setMatrixAt(i,dummy.matrix)
    dummy.position.set(p.x,p.y+9.2*scale,p.z)
    dummy.rotation.y=tree.rotation.y
    dummy.scale.setScalar(scale)
    dummy.updateMatrix()
    crowns.setMatrixAt(i,dummy.matrix)
    const tint=new T.Color().setHSL(.22+rand()*.055,.24+rand()*.18,.25+rand()*.13)
    crowns.setColorAt(i,tint)
    i++
  }
  trunks.instanceMatrix.needsUpdate=true
  crowns.instanceMatrix.needsUpdate=true
  trunks.computeBoundingSphere();crowns.computeBoundingSphere()
  addLayer(trunks);addLayer(crowns)
  scene.add(trunks,crowns)
}

function makeWater(scene){
  const geometry=terrainGrid(-1200,3200,32,-900,-166,32,()=>-6.55)
  const material=new T.MeshStandardMaterial({color:0x4d8490,roughness:.24,metalness:.08,transparent:true,opacity:.91})
  const water=addLayer(new T.Mesh(geometry,material))
  water.name='Open-world lake'
  scene.add(water)
}

function makeVillage(scene){
  const wall=new T.MeshStandardMaterial({color:0xc2b49a,roughness:.92})
  const roof=new T.MeshStandardMaterial({color:0x754b3a,roughness:.9})
  const bodyGeo=new T.BoxGeometry(8,4.2,7)
  const roofGeo=new T.ConeGeometry(6.2,3.6,4)
  const body=new T.InstancedMesh(bodyGeo,wall,24)
  const top=new T.InstancedMesh(roofGeo,roof,24)
  const dummy=new T.Object3D(),p=new V()
  const spots=[
    [610,-34],[690,38],[770,-49],[850,48],[930,-35],[1010,58],
    [2080,-42],[2160,52],[2240,-57],[2320,48],[2400,-38],[2480,60],
    [2740,-44],[2820,48],[2900,-58],[2980,42],[3060,-35],[3140,55],
    [120,-55],[210,55],[330,-62],[430,61],[1440,-54],[1540,58]
  ]
  for(let i=0;i<spots.length;i++){
    const [d,l]=spots[i]
    groundPoint(d,l,0,p)
    const angle=-T.MathUtils.clamp(d/3200,-1,1)*.12
    dummy.position.set(p.x,p.y+2.1,p.z);dummy.rotation.set(0,angle,0);dummy.scale.set(1,1,1);dummy.updateMatrix()
    body.setMatrixAt(i,dummy.matrix)
    dummy.position.set(p.x,p.y+5.9,p.z);dummy.rotation.set(0,Math.PI/4+angle,0);dummy.updateMatrix()
    top.setMatrixAt(i,dummy.matrix)
  }
  body.instanceMatrix.needsUpdate=true;top.instanceMatrix.needsUpdate=true
  body.computeBoundingSphere();top.computeBoundingSphere()
  addLayer(body);addLayer(top);scene.add(body,top)
}

export class OpenWorld{
  constructor(scene){
    this.scene=scene
    const ground=addLayer(new T.Mesh(
      terrainGrid(-1200,3200,24,-900,760,18),
      new T.MeshStandardMaterial({vertexColors:true,roughness:.98,metalness:0})
    ))
    ground.name='STRADA small open-world terrain'
    scene.add(ground)
    const road=addLayer(new T.Mesh(roadGeometry(),new T.MeshStandardMaterial({
      color:0x303437,roughness:.94,metalness:0
    })))
    road.name='Open-world winding road'
    scene.add(road)
    const lineMat=new T.MeshStandardMaterial({color:0xe7d7a5,roughness:.9})
    for(const side of [-1,1]){
      const points=[]
      for(let d=-1200;d<=3200;d+=8){
        const p=groundPoint(d,side*3.55,.13)
        points.push(p)
      }
      const lineGeo=new T.BufferGeometry().setFromPoints(points)
      const line=addLayer(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),Math.max(8,points.length),.045,4,false),lineMat))
      scene.add(line)
    }
    makeWater(scene)
    makeForest(scene)
    makeVillage(scene)
    const ambient=addLayer(new T.HemisphereLight(0xe4edf0,0x59634a,1.25))
    const sun=addLayer(new T.DirectionalLight(0xffe2b7,1.75))
    sun.position.set(-180,290,140)
    scene.add(ambient,sun)
    scene.background=new T.Color(0x9baeb0)
    scene.fog=new T.Fog(0x9baeb0,900,4200)
  }
  update(){}
}
