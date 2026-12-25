import * as THREE from 'three'
import abyss from '../shaders/abyss.frag?raw'
import forest from '../shaders/forest.frag?raw'

function createBackdrop(bear: boolean) {
    const data = new Uint8Array(256 * 256)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 256
    const noise = new THREE.DataTexture(data, 256, 256, THREE.RedFormat)
    noise.minFilter = noise.magFilter = THREE.LinearFilter
    noise.wrapS = noise.wrapT = THREE.RepeatWrapping
    noise.needsUpdate = true
    const uniforms = {
        noiseMap: { value: noise }, time: { value: 0 }, center: { value: 0.5 },
        aspect: { value: 1 }, level: { value: 0.16 }, power: { value: 0 },
        tint: { value: new THREE.Color() },
        feet: { value: [new THREE.Vector3(), new THREE.Vector3()] },
    }
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
        uniforms, depthWrite: false, depthTest: false,
        vertexShader: `
            varying vec2 vUv;
            void main() {
                vUv = uv;
                gl_Position = vec4(position.xy, 1., 1.);
            }`,
        fragmentShader: bear ? forest : abyss,
    }))
    mesh.frustumCulled = false
    mesh.renderOrder = -10
    return { mesh, noise, uniforms }
}

function createMotes(time: { value: number }, bear: boolean) {
    const geometry = new THREE.BufferGeometry()
    const vertices = new Float32Array(820 * 3)
    for (let i = 0; i < vertices.length; i++) vertices[i] = Math.random()
    geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3))
    const material = new THREE.ShaderMaterial({
        uniforms: { time }, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false,
        vertexShader: `
            uniform float time;
            varying float strength;
            varying float nearField;
            void main() {
                vec3 p = (position - .5) * vec3(13.,6.,10.);
                p.y = mod(p.y + time*(.04+position.x*.1),6.)-1.;
                p.x += sin(time*.33 + position.y*35.)*.14;
                vec4 world = modelViewMatrix*vec4(p,1.);
                gl_Position = projectionMatrix*world;
                nearField=smoothstep(.8,1.,position.z);
                strength=(.25+.22*sin(time*1.1 + position.x*99.))*(1.-.76*nearField);
                gl_PointSize=(12.+position.y*22.+nearField*42.)/max(2.,-world.z);
            }`,
        fragmentShader: `
            varying float strength;
            varying float nearField;
            void main(){
                float d=length(gl_PointCoord-.5)*2.;
                float light=pow(max(1.-d,0.),2.) + .3*nearField*exp(-abs(d-.65)*17.);
                gl_FragColor=vec4(${bear ? '1.,.53,.14' : '.49,.95,1.'},light*strength);
            }`,
    })
    const points = new THREE.Points(geometry, material)
    points.frustumCulled = false
    return points
}

export function createScene(bear: boolean) {
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(29, 1, .1, 45)
    const backdrop = createBackdrop(bear)
    const motes = createMotes(backdrop.uniforms.time, bear)
    const ambient = new THREE.HemisphereLight(bear ? 0xf2eeff : 0xdbf8ff, bear ? 0xa28473 : 0x6990b4, 1.65)
    const key = new THREE.DirectionalLight(0xfff0d8, bear ? 2.8 : 2.45)
    key.position.set(-4, 6, 5)
    const rim = new THREE.DirectionalLight(bear ? 0xff9b43 : 0x56e9ff, bear ? 6.4 : 5.4)
    rim.position.set(1, 3, -4)
    const bounce = new THREE.DirectionalLight(bear ? 0x91bbdf : 0x3bb8ff, 1.3)
    bounce.position.set(2, -1, 1)
    const flash = new THREE.PointLight(0xffffff, 0, 7)
    flash.position.set(-.6, 1.1, 2)
    scene.add(ambient, key, rim, bounce, flash, backdrop.mesh, motes)
    return { scene, camera, backdrop, flash }
}
