varying vec2 vUv;
uniform float time;
uniform float aspect;
uniform float center;
uniform float level;
uniform vec3 tint;
uniform float power;
uniform vec3 feet[2];
uniform sampler2D noiseMap;

float noise(vec2 p) { return texture2D(noiseMap, p / 256.).r; }

float swell(vec2 p) {
    return noise(p) * .55 + noise(2.1*p + 34.) * .27 + noise(p*4.3) * .13 + noise(p*8.6) * .05;
}

void main() {
    vec2 uv = vUv;
    vec2 p = vec2((uv.x-center)*aspect, uv.y);
    float t = time * .16;
    float h = max(.001, 1.24 - p.y);
    float a = (p.x - .14) / h;
    float cone = exp(-1.9*a*a);
    float rays = .14 + .42*noise(vec2(a*7.+t*.55,t)) + .33*noise(vec2(a*27.-t,t*.5)) + .11*noise(vec2(a*75.,t));
    float haze = swell(p*vec2(4.,6.) + vec2(t,.1*t));
    float spot = exp(-length((p-vec2(.01,.65))*vec2(2.55,2.7)));
    vec3 col = vec3(.009,.034,.064);
    col += vec3(.001,.26,.32)*spot*(.65+haze);
    col += vec3(.012,.22,.26)*cone*rays*pow(p.y,1.4)*2.5;
    col += vec3(.02,.13,.16)*exp(-2.2*abs(p.x))*haze;
    vec2 surface = vec2(a*9.,3.5/h)+t*.34;
    float refraction = swell(surface + 1.7*swell(surface*1.6-t));
    col += vec3(.08,.49,.5)*pow(refraction,2.)*smoothstep(.75,1.,p.y)*cone;
    // Successive ridges of the trench fade into the water.
    for(int i=0;i<3;i++){
        float k=float(i);
        float x=p.x*5.+k*8.;
        float ridge=.04+.48*smoothstep(.25,.95,abs(p.x))-.10*k;
        ridge+=.41*swell(vec2(x,7.3*k))+.06*noise(vec2(x*19.,k))+.06*noise(vec2(x*43.,k));
        col*=1.-(.24+.15*k)*(1.-smoothstep(ridge-.12,ridge+.03,p.y));
    }
    float d = length(vec2(p.x,(p.y-level)*5.8));
    float water = 1.-smoothstep(level-.02,level+.2,p.y);
    vec2 q=vec2(p.x,(p.y-level)*6.)/(1.+max(0.,level-p.y)*6.);
    float n=swell(q*vec2(22.,31.)+t);
    float caustic=noise(65.*q+3.*n+vec2(t,-t));
    float crest=pow(1.-abs(caustic-.52),12.);
    float r=d+n*.041+.008*caustic;
    float ripples=pow(.5+.5*cos(r*87.-time*2.7),7.) * exp(-4.*d);
    float reflection=exp(-abs(p.x)*6.)*smoothstep(.04,level+.06,p.y);
    col=mix(col,vec3(.006,.036,.059)+vec3(.03,.34,.38)*(n+crest*.48)*reflection,water*.88);
    col+=vec3(.09,.55,.61)*(ripples+exp(-abs(r-.33)*135.)*.42+exp(-abs(r-.39)*170.)*.28)*(.29+n);
    col*=.36+.64*smoothstep(.06,.27,d);
    col+=tint*power*(spot*.55+exp(-abs(r-.32)*12.)*.38);
    for(int i=0;i<2;i++) {
        vec2 contact=(uv-feet[i].xy)*vec2(aspect,4.);
        float shade=exp(-dot(contact,contact)*105.);
        col*=1.-.86*feet[i].z*shade;
    }
    col*=1.-.45*smoothstep(.86,1.,uv.y);
    col*=.48+.52*smoothstep(.0,.13,p.y);
    col*=1.-.84*smoothstep(.37,1.3,abs(p.x));
    col+=.014*(texture2D(noiseMap,gl_FragCoord.xy/256.).r-.5);
    gl_FragColor=vec4(col,1.);
}
