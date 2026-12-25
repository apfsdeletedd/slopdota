import * as THREE from 'three'
import type { Spell } from '@/components/spell-lab/spells'
import fragmentShader from '../shaders/darkPact.frag?raw'
import vertexShader from '../shaders/energy.vert?raw'

const { smoothstep } = THREE.MathUtils
type DarkPact = Extract<Spell, { clip: 'dark_pact' }>

export function createDarkPact(noise: THREE.Texture) {
    const root = new THREE.Group()
    const uniforms = {
        noiseMap: { value: noise }, time: { value: 0 }, charge: { value: 0 },
        age: { value: 0 }, mist: { value: 0 }, blast: { value: 0 },
    }

    function layer(pass: 'POOL' | 'SPRAY' | 'FLASH', geometry: THREE.BufferGeometry, order: number) {
        const material = new THREE.ShaderMaterial({
            vertexShader, fragmentShader, uniforms, defines: { [pass]: 1 },
            transparent: true, depthWrite: false, side: THREE.DoubleSide,
            blending: pass === 'FLASH' ? THREE.AdditiveBlending : THREE.NormalBlending,
        })
        material.forceSinglePass = true
        const mesh = new THREE.Mesh(geometry, material)
        mesh.renderOrder = order
        root.add(mesh)
        return mesh
    }

    const pool = layer('POOL', new THREE.PlaneGeometry(8.8, 8.8), -4)
    pool.rotation.x = -Math.PI / 2
    pool.position.y = .035
    // An open, flared surface puts the smoky edge both behind and in front of the legs.
    const spray = layer('SPRAY', new THREE.CylinderGeometry(1.54, .58, 1, 80, 1, true), -3)
    const flash = layer('FLASH', new THREE.PlaneGeometry(4.6, 4.6), 1)

    function update(spell: DarkPact, t: number, chest: THREE.Vector3) {
        const age = t - spell.delay
        const last = (spell.pulses - 1) * spell.interval
        const charge = smoothstep(t, 0, .13) * (1 - smoothstep(age, -.19, -.02))
        const blast = smoothstep(age, -.018, .046) * (1 - smoothstep(age, .05, .32))
        const mist = smoothstep(age, 0, .19) * (1 - smoothstep(age, last - .09, spell.duration - spell.delay))
        uniforms.time.value = t
        uniforms.age.value = Math.max(0, age)
        uniforms.charge.value = charge
        uniforms.blast.value = blast
        uniforms.mist.value = mist

        const radius = 1.15 + 1.52 * smoothstep(age, 0, .3)
        const height = .68 + .48 * mist + 1.27 * (1 - smoothstep(age, .21, .74)) + .61 * blast
        spray.position.y = height / 2
        spray.scale.set(radius, height, radius)
        flash.position.set(chest.x, chest.y * .75, chest.z + 1.1)
        flash.visible = blast > 0
        spray.visible = mist + blast > 0

        // Damage pulses produce travelling crests, not full-screen flashes.
        return { power: .18 * charge + 1.14 * blast + .14 * mist, veil: .12 * mist }
    }

    return { root, update }
}
