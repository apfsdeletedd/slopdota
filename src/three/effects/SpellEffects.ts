import * as THREE from 'three'
import type { Spell } from '@/components/spell-lab/spells'
import { createDarkPact } from './DarkPact'
import vertexShader from '../shaders/energy.vert?raw'
import fragmentShader from '../shaders/energy.frag?raw'

const tau = Math.PI * 2
const { smoothstep, clamp } = THREE.MathUtils
const count = 920
export const segments = 112

function createLeash() {
    const material = new THREE.MeshStandardMaterial({
        color: 0x4a92ab, emissive: 0x0b5669, metalness: .5, roughness: .32,
        transparent: true, depthWrite: false,
    })
    const chain = new THREE.InstancedMesh(new THREE.TorusGeometry(.065, .018, 6, 14), material, 54)
    chain.frustumCulled = false
    const link = new THREE.Object3D()
    link.scale.set(1.72, 1, 1)

    function tighten(t: number, fade: number) {
        chain.visible = t > .79 && fade > 0
        if (!chain.visible) return
        const tension = smoothstep(t, .79, 1.22)
        const reach = 2.2 * tension
        material.opacity = tension * fade
        for (let i = 0; i < chain.count; i++) {
            const u = (i % 18) / 17
            const angle = Math.floor(i / 18) * tau / 3 + .32
            const radius = .22 + u * reach
            const swing = (1 - tension) * Math.sin(Math.PI * u)
            const ripple = .09 * Math.sin(t * 9 - u * 9) * Math.sin(Math.PI * u)
            link.position.set(radius * Math.cos(angle), .1 + .88 * (1 - u) + swing + ripple, radius * Math.sin(angle))
            link.rotation.set(i % 2 * Math.PI / 2 + t * .45, -angle, -.39, 'YZX')
            link.updateMatrix()
            chain.setMatrixAt(i, link.matrix)
        }
        chain.instanceMatrix.needsUpdate = true
    }

    return { chain, tighten }
}

export function ribbon(index: number, noise: THREE.Texture) {
    const strip = new THREE.PlaneGeometry(1, 1, segments, 1)
    const position = strip.attributes.position as THREE.BufferAttribute
    position.setUsage(THREE.DynamicDrawUsage)
    const uniforms = {
        seed: { value: index }, noiseMap: { value: noise }, time: { value: 0 },
        tint: { value: new THREE.Color() }, fade: { value: 0 },
    }
    const mesh = new THREE.Mesh(strip, new THREE.ShaderMaterial({
        uniforms, vertexShader, fragmentShader, transparent: true,
        side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false,
    }))
    mesh.material.forceSinglePass = true
    mesh.frustumCulled = false
    return { mesh, uniforms, vertices: strip.attributes.position }
}

export function dust() {
    const geometry = new THREE.BufferGeometry()
    const position = new THREE.BufferAttribute(new Float32Array(count * 3), 3)
    const life = new THREE.BufferAttribute(new Float32Array(count), 1)
    geometry.setAttribute('position', position.setUsage(THREE.DynamicDrawUsage))
    geometry.setAttribute('life', life.setUsage(THREE.DynamicDrawUsage))
    const uniforms = { tint: { value: new THREE.Color() }, size: { value: 1 }, smoke: { value: 0 } }
    const points = new THREE.Points(geometry, new THREE.ShaderMaterial({
        uniforms, transparent: true, depthWrite: false,
        vertexShader: `
            attribute float life;
            uniform float size;
            uniform float smoke;
            varying float opacity;
            void main(){
                vec4 pos=modelViewMatrix*vec4(position,1.);
                gl_Position=projectionMatrix*pos;
                opacity=life;
                gl_PointSize=clamp(size*(.6+life)*(1.+smoke*8.)/max(-pos.z,1.),1.,200.);
            }`,
        fragmentShader: `
            uniform vec3 tint;
            uniform float smoke;
            varying float opacity;
            void main(){
                float d=length(gl_PointCoord-.5)*2.;
                float energy=pow(max(0.,1.-d),2.);
                vec3 rgb=mix(tint+energy*.55,vec3(.003,.012,.038)+tint*.08,smoke);
                gl_FragColor=vec4(rgb,energy*opacity*mix(1.7,.45,smoke));
            }`,
    }))
    points.frustumCulled = false
    points.renderOrder = 2
    return { points, position, life, uniforms }
}

export function createEffects(scene: THREE.Scene, noise: THREE.Texture) {
    const root = new THREE.Group()
    const leash = createLeash()
    const pact = createDarkPact(noise)
    const stream = dust()
    const bands = Array.from({ length: 10 }, (_, i) => ribbon(i, noise))
    const seeds = Array.from({ length: count }, () => ({
        phase: Math.random(), angle: Math.random() * tau, speed: Math.random(), y: Math.random(),
    }))
    root.add(...bands.map(b => b.mesh), stream.points, leash.chain, pact.root)
    root.visible = false
    scene.add(root)

    function update(spell: Spell, t: number, size: number, chest: THREE.Vector3) {
        const key = spell.key
        const smoke = key === 'D' || key === 'R'
        root.visible = true
        const reveal = smoothstep(t, 0, .23) * (1 - smoothstep(t, spell.duration - .8, spell.duration))
        leash.tighten(key === 'W' ? t : 0, reveal)
        const dark = spell.clip === 'dark_pact' ? spell : null
        const hit = dark ? dark.delay : key === 'W' ? .88 : key === 'F' ? .38 : .63
        pact.root.visible = !!dark
        const age = Math.max(0, t - hit)
        const spark = Math.exp(-age * 3) * smoothstep(t, hit - .09, hit)
        const tint = stream.uniforms.tint.value.set(spell.color).convertLinearToSRGB()
        stream.uniforms.smoke.value = Number(smoke)
        stream.uniforms.size.value = size * (dark ? .082 : .118)
        stream.points.material.blending = smoke ? THREE.NormalBlending : THREE.AdditiveBlending

        bands.forEach(({ mesh, uniforms, vertices }, i) => {
            const step = i / bands.length
            const s = i % 2 ? 1 : -1
            let opacity = reveal
            uniforms.tint.value.copy(tint)
            uniforms.time.value = t
            let start = t * (1.7 + step) + i * 2.4
            let radius = 1.45 + .22 * Math.sin(i + t * 5)
            let height = 1.3, pitch = 0, tilt = .32, arc = 4.2, width = .28
            if (dark) {
                const wave = clamp((t - hit - i * dark.interval) / .34, 0, 1)
                radius = .32 + 3.06 * (1 - (1 - wave) ** 2)
                height = .105 + Math.sin(wave * Math.PI) * (i === 0 ? .42 : .16)
                width = i === 0 ? .58 : .36
                arc = tau
                tilt = .04
                opacity = i < dark.pulses && wave < 1 ? Math.sin(wave * Math.PI) * (i === 0 ? 1.18 : .58) : 0
            } else if (key === 'W') {
                if (i < 5) {
                    opacity *= 1 - smoothstep(age, 0, .6)
                    width = .24
                } else {
                    radius = 1.65 + step * .7 + .05 * Math.sin(t * 15 + i)
                    height = .12 + .04 * i
                    tilt = .1
                    opacity *= smoothstep(t, .78, 1.)
                    arc = 5.2
                }
            } else if (key === 'E') {
                const slice = clamp((t - .32 - .032 * i) / .77, 0, 1)
                start = -2.35 + slice * 4.1
                arc = Math.PI * .83
                width = i % 3 ? .2 : .64
                height = 1.55 + step - .5
                tilt = .93
                radius = 1.8 + .6 * step
                opacity *= Math.sin(slice * Math.PI)
            } else if (key === 'F') {
                height = 1.3
                opacity *= smoothstep(t, .28, .5)
                width = .17
            } else {
                const dome = key === 'D'
                radius = dome ? 2.65 : 1.76
                height = .18 + step * (dome ? 2.9 : 2.25)
                radius *= Math.sqrt(1 - step * step * .88)
                pitch = dome ? -.3 : .86
                width = .45
                opacity *= dome ? .65 : .48
            }

            mesh.visible = opacity > 0
            if (!mesh.visible) return
            uniforms.fade.value = opacity
            for (let j = 0; j <= segments; j++) {
                const u = j / segments
                const a = start + u * arc
                let x = Math.sin(a) * radius
                let z = Math.cos(a) * radius
                let y = height + tilt * Math.sin(a + (key === 'E' ? 0 : i)) + pitch * (u - .5)
                if (key === 'W' && i < 5) {
                    x = (step - .2) * 4 + .25 * Math.sin(a)
                    z = -4.7 + 5.7 * u
                    y = .2 + Math.sin(u * Math.PI) * (2.65 + step) + step
                } else if (key === 'F') {
                    const spiral = Math.sin(u * Math.PI)
                    x = -2.3 * (1 - u) + Math.cos(a) * .47 * spiral
                    y = 1.25 + (.8 + .4 * Math.sin(a)) * spiral
                    z = 2.1 - u * 2.1 + .4 * Math.cos(a) * spiral
                }
                const bend = .035 * Math.sin(9 * a + t * 4) + .015 * Math.sin(19 * a - t * 5)
                if (dark) {
                    // Fan the crests out along the water with breaks in the trailing foam.
                    const r = radius + 1.7 * bend
                    const w = width * (.55 + .31 * Math.sin(14 * a + i) + .14 * Math.sin(33 * a))
                    vertices.setXYZ(j, Math.sin(a) * (r + w), y + bend, Math.cos(a) * (r + w))
                    vertices.setXYZ(j + segments + 1, Math.sin(a) * (r - w), y - bend, Math.cos(a) * (r - w))
                    continue
                }
                const w = width * Math.sin(Math.PI * u) * .5
                vertices.setXYZ(j, x - w * .52 * s, y + w + bend, z + w)
                vertices.setXYZ(j + segments + 1, x + w * .52 * s, y - w + bend, z - w)
            }
            vertices.needsUpdate = true
        })

        seeds.forEach((seed, i) => {
            const p = (seed.phase + t * (.45 + seed.speed * .34)) % 1
            let a = seed.angle + t * 2.8
            let r = 1.2 + seed.speed * .84
            let y = p * 3.1
            let alpha = Math.sin(p * Math.PI) * reveal
            if (dark && t < hit) {
                r = 1.21 + (seed.speed - .5) * .23
                y = .085 + p * (.28 + seed.y * .57)
                alpha *= seed.speed > .79 ? .86 * (1 - smoothstep(t, hit - .2, hit)) : 0
            } else if (dark) {
                const dt = age - (i % dark.pulses) * dark.interval - .045 * seed.phase
                a = seed.angle
                r = .55 + dt * (2.3 + seed.speed * 4.1)
                y = .08 + dt * (2.2 + seed.y * 5.2 - dt * 12.)
                alpha = dt > 0 && y > 0 ? (1 - smoothstep(dt, .13, .52)) * .96 : 0
            } else if (key === 'W' || key === 'E') {
                const dt = t - hit + .08 - seed.phase * .44
                a = seed.angle
                r = .3 + Math.max(0, dt) * (1.4 + seed.speed * 2.4)
                y = (key === 'E' ? 1.1 : .12) + seed.y * 5 * dt - 3.2 * dt * dt
                alpha *= dt > 0 && y > 0 ? 1 - smoothstep(dt, .38, 1.1) : 0
            } else if (key === 'F') {
                r = .64 * (1 - p)
                y = 1.14 + Math.sin(p * Math.PI) * seed.y * 1.55
                alpha *= smoothstep(t, .28, .55)
            } else {
                r *= (key === 'D' ? 1.37 : .96) * (1 - .38 * p)
                y *= .89
            }
            let x = Math.cos(a) * r
            let z = Math.sin(a) * r
            if (key === 'F') { x -= (1 - p) * 2.35; z += (1 - p) * 2.1 }
            stream.position.setXYZ(i, x, y, z)
            stream.life.setX(i, alpha * (.5 + .5 * seed.speed))
        })
        stream.position.needsUpdate = stream.life.needsUpdate = true
        if (dark) return pact.update(dark, t, chest)
        return { power: reveal * (smoke ? .34 : .48) + spark, veil: smoke ? reveal : 0 }
    }

    return { root, update }
}
