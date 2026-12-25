import * as THREE from 'three'
import type { Spell } from '@/components/spell-lab/spells'
import { dust, ribbon, segments } from './SpellEffects'

const { smoothstep } = THREE.MathUtils
const tau = Math.PI * 2

export function createUrsaEffects(scene: THREE.Scene, noise: THREE.Texture) {
    const root = new THREE.Group()
    const sparks = dust()
    sparks.points.material.blending = THREE.AdditiveBlending
    const bands = Array.from({ length: 9 }, (_, i) => ribbon(i, noise))
    const stones = new THREE.InstancedMesh(
        new THREE.DodecahedronGeometry(1),
        new THREE.MeshStandardMaterial({ color: 0x805038, roughness: .88 }), 52,
    )
    stones.frustumCulled = false
    const pebble = new THREE.Object3D()
    const seeds = Array.from({ length: sparks.life.count }, () => ({
        phase: Math.random(), speed: Math.random(), angle: Math.random() * tau, height: Math.random(),
    }))
    root.add(...bands.map(band => band.mesh), sparks.points, stones)
    root.visible = false
    scene.add(root)

    function debris(age: number) {
        stones.visible = age > 0 && age < 1.42
        if (!stones.visible) return
        for (let i = 0; i < stones.count; i++) {
            const { angle, speed, height, phase } = seeds[i]!
            const dt = Math.max(0, age - phase * .11)
            const radius = .64 + dt * (1.1 + speed * 2.95)
            const y = dt * (2.1 + height * 6.7 - 7.3 * dt)
            const scale = y > 0 ? .022 + phase * .093 : 0
            pebble.position.set(Math.sin(angle) * radius, y, Math.cos(angle) * radius)
            pebble.rotation.set(dt * 9, angle + dt * 13, phase * 7)
            pebble.scale.set(scale, scale * .68, scale * 1.2)
            pebble.updateMatrix()
            stones.setMatrixAt(i, pebble.matrix)
        }
        stones.instanceMatrix.needsUpdate = true
    }

    let landed = false
    function update(spell: Spell, t: number, size: number, paws: THREE.Vector3) {
        const key = spell.key
        const quake = key === 'Q'
        const fury = key === 'R'
        const rapid = key === 'W'
        const slash = !quake && !fury
        const windup = rapid && t < 1.12
        const hits = 'hits' in spell ? spell.hits : [quake ? spell.delay : .49]
        let last = hits.length - 1
        while (last >= 0 && t <= hits[last]! - .12) last--
        const age = t - (hits[Math.max(0, last)] ?? 0)
        // Sample the contact point once. The wave stays there as the hero rises.
        if (!quake || age < 0) {
            landed = false
            root.position.set(0, 0, 0)
        } else if (!landed) {
            root.position.set(paws.x, 0, paws.z)
            landed = true
        }
        const envelope = smoothstep(t, 0, .28) * (1 - smoothstep(t, spell.duration - .76, spell.duration))
        const flash = Math.exp(-Math.abs(age) * 7)
        const color = sparks.uniforms.tint.value.set(spell.color).convertLinearToSRGB()
        sparks.uniforms.size.value = size * (slash ? .075 : fury ? .087 : .1)
        root.visible = true
        debris(quake ? age : 0)

        bands.forEach(({ mesh, uniforms, vertices }, index) => {
            const group = Math.floor(index / 3)
            const line = index % 3
            const contact = last - group
            const side = contact % 2 ? -1 : 1
            const elapsed = t - (hits[contact] ?? 0)
            let fade = envelope
            if (quake) fade *= smoothstep(age, -.04, .08) * (1 - smoothstep(age, .29, 1.3))
            if (slash && !windup) {
                fade = contact < 0 ? 0 : smoothstep(elapsed, -.12, .03) * (1 - smoothstep(elapsed, .08, rapid ? .44 : .72))
            }
            mesh.visible = fade > .003
            if (!mesh.visible) return
            uniforms.time.value = t
            uniforms.tint.value.copy(color)
            uniforms.fade.value = fade * (fury || windup ? .57 : 1.32)
            for (let j = 0; j <= segments; j++) {
                const u = j / segments
                const taper = Math.sin(Math.PI * u)
                let x, y, z, width
                if (quake) {
                    const a = u * tau * .41 + group * tau / 3 + line * .73
                    const radius = .48 + age * (2.1 + line * 1.06) + .09 * Math.sin(a * 11.)
                    x = radius * Math.cos(a)
                    z = radius * Math.sin(a)
                    y = .11 + .06 * Math.sin(a * 13 + t * 9) + line * .12
                    width = .24 * taper
                } else if (fury || windup) {
                    const a = t * (windup ? 6.5 : 3.8) + index * 2.39 + u * 3.4
                    const r = 1.14 + .21 * line + .18 * Math.sin(t * 3 + index)
                    x = r * Math.cos(a)
                    z = r * Math.sin(a)
                    y = .13 + group * .5 + u * (fury ? 1.73 : 1.05) + .19 * Math.sin(a * 2.)
                    width = taper * (windup ? .14 : .34)
                } else {
                    // Three claw marks follow each swing, alternating the striking paw.
                    const progress = smoothstep(elapsed, -.14, .11)
                    const v = u * progress
                    x = side * (v * 2.65 - 1.32 + (line - 1) * .15)
                    y = 2.26 - 1.87 * v + .26 * Math.sin(v * Math.PI) + (line - 1) * .12
                    z = 1.36 + .76 * Math.sin(v * Math.PI) + .45 * elapsed
                    width = taper * (key === 'D' ? .19 : .107)
                }
                vertices.setXYZ(j, x, y + width, z + width)
                vertices.setXYZ(j + segments + 1, x, y - width, z - width)
            }
            vertices.needsUpdate = true
        })

        seeds.forEach(({ phase, angle, speed, height }, i) => {
            const swirl = fury || windup
            const dt = swirl ? (phase + t * (.37 + speed * .42)) % 1 : age - phase * .14
            const a = swirl ? angle + t * 2.8 : angle
            const r = swirl ? .94 + speed * .85 : .3 + Math.max(0, dt) * (1.3 + speed * 3.3)
            const y = swirl ? dt * 3.35 : (quake ? .18 : 1.31) + dt * (height * 6.4 - 5.2 * dt)
            const life = swirl ? Math.sin(Math.PI * dt) : dt > 0 && y > 0 ? 1 - smoothstep(dt, .17, 1.09) : 0
            sparks.position.setXYZ(i, r * Math.cos(a), y, r * Math.sin(a) + (slash && !windup ? 1.25 : 0))
            sparks.life.setX(i, life * envelope * (.3 + .7 * speed) * (slash ? .52 : 1))
        })
        sparks.position.needsUpdate = sparks.life.needsUpdate = true
        const glow = fury ? .93 + Math.sin(t * 9) * .14 : quake ? .28 * smoothstep(age, -.12, .02) : .27
        return { power: envelope * (flash + glow), veil: 0 }
    }

    return { root, update }
}
