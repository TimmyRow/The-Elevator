import * as T from 'three';

// Bake colored primitives into a single flat-shaded mesh per moving part.
const cube=new T.BoxGeometry();
const cache=new Map();
function shape(key,create){
  if(!cache.has(key))cache.set(key,create());
  return cache.get(key);
}
const m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),t=new T.Vector3(),s=new T.Vector3(),rot=new T.Euler(),col=new T.Color();
export class Art {
  pos=[]; colors=[];
  add(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    m.compose(t.set(x,y,z),q.setFromEuler(rot.set(rx,ry,rz,'YXZ')),s.set(w,h,d));
    col.set(c);
    const a=g.attributes.position;
    for(let i=0;i<(g.index?.count??a.count);i++){
      v.fromBufferAttribute(a,g.index?g.index.getX(i):i).applyMatrix4(m);
      this.pos.push(v.x,v.y,v.z);this.colors.push(col.r,col.g,col.b);
    }
    return this;
  }
  box(c,...args){return this.add(cube,c,...args)}
  cyl(c,x,y,z,rt,rb,h,n=10,rx=0,ry=0,rz=0){
    const r=rt/rb;
    return this.add(shape('c'+r+':'+n,()=>new T.CylinderGeometry(r,1,1,n)),c,x,y,z,rb,h,rb,rx,ry,rz);
  }
  rock(c,x,y,z,w,h,d,r=0,n=0){
    return this.add(shape('r'+n,()=>new T.DodecahedronGeometry(1,n)),c,x,y,z,w,h,d,.15,r,.19);
  }
  tri(c,a,b,d){
    col.set(c);this.pos.push(...a,...b,...d);
    for(let i=0;i<3;i++)this.colors.push(col.r,col.g,col.b);
    return this;
  }
  mesh(parent,flat=false){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(this.pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(this.colors,3));
    geo.computeVertexNormals();
    const mat=new (flat?T.MeshBasicMaterial:T.MeshLambertMaterial)({vertexColors:true,side:T.DoubleSide});
    const obj=new T.Mesh(geo,mat);
    obj.castShadow=obj.receiveShadow=!flat;
    parent.add(obj);
    this.pos=[];this.colors=[];
    return obj;
  }
}
export function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
export function rng(seed){
  return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
export function shadow(parent,x,z,w,d,opacity=.18){
  const obj=new T.Mesh(new T.CircleGeometry(1,12),new T.MeshBasicMaterial({color:0x222037,transparent:true,opacity,depthWrite:false}));
  obj.rotation.x=-Math.PI/2;obj.position.set(x,.056,z);obj.scale.set(w,d,1);parent.add(obj);
  return obj;
}
export function dispose(root){
  root.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose()});
  root.removeFromParent();
}
