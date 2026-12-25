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

float terrain(vec2 p) {
    return .54*noise(p) + .27*noise(p*2.15+16.1) + .13*noise(p*4.6) + .06*noise(p*9.1);
}

// Uneven fir crowns on three successively closer ridges.
float treeLine(vec2 p, float layer) {
    float x = p.x + 5.63*layer;
    float slope = .21 + .23*smoothstep(.15,.83,abs(p.x)) - layer*.115;
    slope += .17*terrain(vec2(x*6.,1.));
    float spacing = .022 + layer*.018;
    float cell = floor(x/spacing);
    float seed = noise(vec2(cell,layer*4.)+.5);
    float h = (.045+.125*seed)*(.74+layer*.68);
    float y = (p.y-slope)/h;
    float branches = fract(y*7.+seed*4.);
    float crown = (.55+.45*branches)*(1.-y)*(.5+seed*.24);
    float trunk = abs(fract(x/spacing)-.5);
    float d = max(trunk-crown, y-1.);
    return 1.-smoothstep(-.05,.05,min(d,y));
}

void main() {
    vec2 p = vec2((vUv.x-center)*aspect,vUv.y);
    float t = time*.033;
    float cloud = terrain(p*vec2(4.,8.)+vec2(t,0.));
    vec2 sun = p-vec2(.17,.7);
    float glow = exp(-3.55*length(sun*vec2(1.,.72)));
    vec3 col = mix(vec3(.12,.096,.14),vec3(.75,.35,.155),glow*(.65+cloud));
    col += vec3(.46,.29,.12)*glow*glow;
    float ridge = .28+.29*smoothstep(.16,.76,abs(p.x))+.31*terrain(vec2(p.x*7.,.3));
    col *= .58+.42*smoothstep(ridge-.009,ridge+.015,p.y);
    for(int i=0; i<3; i++){
        float k = float(i);
        vec3 shade = vec3(.115,.079,.086)+vec3(.36,.165,.058)*glow;
        col = mix(col,shade*(1.-k*.32),treeLine(p,k)*.89);
    }
    float ray = (p.x-.48)/(1.31-p.y);
    float beams = terrain(vec2(ray*20.+t,2.1));
    float haze = terrain(p*vec2(6.,21.)+vec2(-2.*t,0.));
    col += vec3(.55,.28,.105)*(beams*beams+cloud*.3)*glow;
    col += vec3(.34,.155,.066)*haze*exp(-abs(p.y-.34)*8.);
    // Foreshortened rock and shadows follow the projected floor and animated feet.
    vec2 q = vec2(p.x,(p.y-level)*5.5);
    float d = length(q);
    vec2 uv = q/(1.+max(0.,-q.y)*1.25);
    float stone = terrain(uv*vec2(25.,44.));
    float grain = noise(uv*125.+stone);
    float ash = stone*.8+.2*grain;
    vec3 ground = vec3(.033,.023,.024)+vec3(.32,.147,.059)*ash*(.28+exp(-d*1.6));
    ground += vec3(.5,.31,.16)*smoothstep(.65,.94,ash)*exp(-d*2.);
    ground *= .3+.7*smoothstep(.03,.31,d);
    col = mix(col,ground,1.-smoothstep(level-.016,level+.13,p.y));
    for(int i=0;i<2;i++){
        vec2 contact = (vUv-feet[i].xy)*vec2(aspect,3.8);
        col *= 1.-.86*feet[i].z*exp(-dot(contact,contact)*110.);
    }
    col += tint*power*(.35*glow+.23*exp(-abs(d-.38)*12.));
    col *= 1.-.66*smoothstep(.74,1.04,p.y);
    col *= 1.-.8*smoothstep(.28,.92,abs(p.x));
    col += (texture2D(noiseMap,gl_FragCoord.xy/256.).r-.5)*.021;
    gl_FragColor = vec4(col,1.);
}
