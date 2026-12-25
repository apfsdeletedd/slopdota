varying vec2 vUv;
uniform sampler2D noiseMap;
uniform float time;
uniform float age;
uniform float charge;
uniform float mist;
uniform float blast;

float noise(vec2 p) { return texture2D(noiseMap, p / 256.).r; }

float turbulence(vec2 p) {
    return .52 * noise(p) + .27 * noise(p*2.15 + 13.7)
         + .14 * noise(p*4.64) + .07 * noise(p*9.31 + 16.);
}

void main() {
    vec3 violet = vec3(.51,.21,1.);
    vec3 pale = vec3(.81,.75,1.);
    vec3 ink = vec3(.005,.003,.014);
    vec2 p = vUv * 2. - 1.;

    #ifdef FLASH
        float d = length(p);
        float n = turbulence(p*5.7 + vec2(0.,-time*3.1));
        float hot = max(0.,1.-d+(.5-n)*.34);
        gl_FragColor = vec4(mix(violet,pale,hot), blast * hot * hot);
    #endif

    #ifdef POOL
        float r = length(p);
        if (r > 1.) discard;
        vec2 dir = p / max(.001, r);
        float grain = turbulence(p*9. + dir*(time*.9 - age*4.));
        float rim = turbulence(dir*8.6 + p*3. + vec2(time*.67,age));
        // A tight warning ring follows Slark. It collapses just before the initial burst.
        float d = r - .281 + .026*(grain-.5) + .008*sin(6.*time);
        float warning = exp(-abs(d)*26.) + .3*exp(-r*r*10.);
        vec3 chargeLight = violet * (.44 + grain*.7) + pale * exp(-abs(d)*150.);
        float front = .19 + .56*smoothstep(0.,.26,age);
        float distortion = (grain-.5)*.28 + (rim-.5)*.39;
        float foam = exp(-abs(r-front+.65*distortion)*22.);
        float fade = 1.-smoothstep(.77,1.,r);
        float pool = (1.-smoothstep(front-.34,front+.14,r+distortion))*fade;
        float surge = blast * (1.-smoothstep(front-.16,front+.21,r+distortion));
        float eddy = turbulence(p*18. - dir*age*10. + grain*3.);
        vec3 dark = ink + vec3(.12,.06,.22)*smoothstep(.42,.91,eddy)*grain;
        vec3 color = mix(dark, chargeLight, charge);
        color += (.11 + .54*blast + .3*eddy)*violet*foam*exp(-age*1.95);
        color += surge*(violet*.61 + pale*.78*eddy);
        float alpha = warning*charge + pool*mist + surge + foam*mist*.34;
        gl_FragColor = vec4(color, min(1.,alpha));
    #endif

    #ifdef SPRAY
        float angle = vUv.x * 6.2831853;
        vec2 radial = vec2(cos(angle),sin(angle));
        float h = vUv.y;
        float curl = turbulence(radial*3.1 + vec2(h*3.7, h*5.2-age*3.3));
        vec2 flow = radial * (9. + h*1.8) + vec2(time,-age*3.) + curl*vec2(2.4,-3.)*mist;
        float n = turbulence(flow + vec2(h*2.6-age*2.,0.));
        float vapor = turbulence(flow*2.4 - n*3.1 + (h-age)*4.);
        float spray = .55*n + .45*vapor - h*.49;
        float shape = smoothstep(.25,.51,spray);
        float crest = exp(-abs(spray-.35)*31.)*smoothstep(.28,.65,vapor);
        vec3 color = ink + vec3(.05,.024,.13)*vapor*vapor;
        color += (violet*.5 + pale*crest)*blast + violet*crest*.27;
        float alpha = shape*(mist + blast) + crest*(.44*mist + .9*blast);
        float edges = smoothstep(0.,.21,h) * (1.-smoothstep(.62,1.,h));
        gl_FragColor = vec4(color, min(1.,alpha)*edges);
    #endif
}
