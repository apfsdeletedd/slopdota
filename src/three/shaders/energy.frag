varying vec2 vUv;
uniform float time;
uniform float fade;
uniform float seed;
uniform vec3 tint;
uniform sampler2D noiseMap;
float noise(vec2 p){return texture2D(noiseMap,p/256.).r;}
void main(){
    vec2 p=vec2(vUv.x*31.-time*6.,vUv.y*5.+seed*13.);
    float n=noise(p*.48)+.45*noise(p*1.7-time)+.18*noise(p*4.2);
    float v=abs(vUv.y-.5+(n-.8)*.21);
    float edge=pow(max(0.,1.-2.*v),2.);
    float core=exp(-v*60.);
    float light=(.48*edge*n+core)*fade;
    float tail=smoothstep(.0,.13,vUv.x)*(1.-smoothstep(.88,1.,vUv.x));
    gl_FragColor=vec4(tint+core*vec3(.5),light*tail);
}
