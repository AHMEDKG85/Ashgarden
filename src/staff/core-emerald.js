import * as THREE from 'three';

// Eight pavilion mains, split lower girdles and sixteen crown windows.
// The table is tilted toward the eye to keep its cut readable in the grip.
export function brilliant(uniforms,output){
  const points=[], edges=[], sides=[];
  function ring(i,r,y){
    const a=i*Math.PI/4;
    return [Math.cos(a)*r,y,Math.sin(a)*r];
  }
  function facet(a,b,c,k,skip){
    points.push(...a,...b,...c);
    const seam=skip?1:0;
    edges.push(1,0,seam, 0,1,seam, 0,0,1);
    sides.push(k,k,k);
  }
  for(let i=0;i<8;i++){
    const a=ring(i,.54,.55),b=ring(i+1,.54,.55);
    const star=ring(i+.5,.78,.406);
    const h=ring(i,1,.093),j=ring(i+1,1,.093),mid=ring(i+.5,1,.093);
    const low=ring(i,.987,.039),lower=ring(i+1,.987,.039),base=ring(i+.5,.987,.039);
    const kite=ring(i+.5,.554,-.429);
    facet(a,b,[0,.557,0],0);
    facet(a,b,star,1);
    facet(a,h,star,2); facet(b,j,star,2);
    facet(h,star,mid,3); facet(j,star,mid,3);
    facet(low,mid,h,4,true); facet(low,mid,base,4,true);
    facet(mid,lower,j,4,true); facet(mid,lower,base,4,true);
    facet(low,base,kite,5); facet(lower,base,kite,5);
    facet(low,kite,[0,-.979,0],6); facet(lower,kite,[0,-.979,0],6);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geometry.setAttribute('bary',new THREE.Float32BufferAttribute(edges,3));
  geometry.setAttribute('cut',new THREE.Float32BufferAttribute(sides,1));
  geometry.computeVertexNormals();
  geometry.scale(.069,.069,.069);
  const mat=new THREE.ShaderMaterial({
    uniforms,side:THREE.DoubleSide,toneMapped:false,
    vertexShader: /* glsl */`
      uniform float time;
      attribute vec3 bary;
      attribute float cut;
      varying vec3 facets, face, stone;
      varying float region;
      void main() {
        float a=.58*time+.52*normalize(modelViewMatrix[0].xyz).z;
        float b=.41+.083*sin(.83*time);
        float r=-.114+.099*sin(.69*time);
        mat3 spin=mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a));
        mat3 tilt=mat3(1.,0.,0.,0.,cos(b),sin(b),0.,-sin(b),cos(b));
        mat3 roll=mat3(cos(r),sin(r),0.,-sin(r),cos(r),0.,0.,0.,1.);
        mat3 pose=roll*tilt*spin;
        face=pose*normal;
        stone=pose*position/.069;
        region=cut;
        facets=bary;
        vec4 eye=modelViewMatrix[3];
        eye.xyz+=pose*position*length(modelViewMatrix[0].xyz);
        gl_Position=projectionMatrix*eye;
      }
    `,
    fragmentShader: /* glsl */`
      uniform float time,power;
      uniform vec3 spell;
      varying vec3 facets,face,stone;
      varying float region;
      void main() {
        vec3 n=normalize(face)*sign(face.z);
        vec3 ray=reflect(vec3(0.,0.,-1.),n);
        vec3 e=facets/max(vec3(.0001),fwidth(facets));
        float d=min(e.x,min(e.y,e.z));
        float edge=1.-smoothstep(0.,.84,d);
        float bevel=exp(-.49*d);
        float shine=.5+.5*cos(ray.x*5.1+ray.y*6.2+stone.x*3.2+region*1.4);
        float halfLight=.5+.5*sin(ray.x*11.4-ray.y*7.2+stone.y*5.8);
        float sun=max(0.,dot(ray,normalize(vec3(-.73,.48,.39))));
        float window=pow(shine,10.)*.39+pow(sun,9.)*.94;
        float bounce=pow(halfLight,4.)*.16;
        float mass=clamp(.19+.51*ray.y+.33*shine+.19*stone.y-.36*stone.z,0.,1.);
        vec3 c=mix(vec3(.003,.078,.096),vec3(.025,.841,.431),mass);
        c+=vec3(.11,.78,.59)*bounce+vec3(.11,.19,.15)*bevel;
        c+=vec3(.74,1.,.66)*window+vec3(.46,.83,.65)*edge*.41;
        c+=vec3(.07,.41,.26)*pow(.5+.5*sin(stone.x*3.+stone.y*7.-time),5.);
        c+=vec3(.19,.34,.05)*smoothstep(.34,.81,-stone.y);
        c+=power*(.065+.37*spell);
        vec4 col=vec4(c,1.);
        ${output}
      }
    `
  });
  return new THREE.Mesh(geometry,mat);
}
