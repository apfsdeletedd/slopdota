import * as THREE from 'three'
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js'
import { sampleSlark } from './slark'
import { prepareEarthshock, sampleUrsa, ursaClip } from './ursa'
import { createEnrage } from '../effects/Enrage'
import type { HeroId } from '@/components/spell-lab/heroes'
import type { Performance } from '@/components/spell-lab/spells'

const { smoothstep, damp } = THREE.MathUtils
const up = new THREE.Vector3(0, 1, 0)
const right = new THREE.Vector3(1, 0, 0)

export function createHero({ scene: model, animations }: GLTF, id: HeroId) {
    const bear = id === 'ursa'
    const rage = bear ? createEnrage() : null
    if (bear) model.scale.setScalar(.51)
    const props = bear ? ['tauntCycle', 'tauntCymbals'].map(name => model.getObjectByName(name)!) : []
    const mixer = new THREE.AnimationMixer(model)
    const head = model.getObjectByName(bear ? 'Head_1' : 'head')!
    const neck = model.getObjectByName(bear ? 'Head_0' : 'neck1')!
    const anchor = model.getObjectByName(bear ? 'wrist_L' : 'chest')!
    const otherPaw = bear ? model.getObjectByName('wrist_R') : null
    const pawPosition = new THREE.Vector3()
    const neckPose = neck.quaternion.clone()
    const headPose = head.quaternion.clone()
    const face = model.getObjectByName(bear ? 'UrsaBody' : 'slarkslark_base') as THREE.SkinnedMesh
    const parentRotation = new THREE.Quaternion()
    const delta = new THREE.Quaternion()
    const localAxis = new THREE.Vector3()
    const materials: THREE.MeshStandardMaterial[] = []
    const actions = new Map(animations.map(clip => {
        if (clip.name === 'earthshock_anim') prepareEarthshock(clip)
        // The run cycle translates by eight units per loop in Source 2.
        if (clip.name === 'shadow_dance') {
            const track = clip.tracks.find(track => track.name === 'root.position')!
            for (let i = 2; i < track.values.length; i += 3) track.values[i] = -.28
        }
        // Source 2 exports these upper-body gestures relative to the resting pose.
        if (bear && clip.name.endsWith('_gesture')) THREE.AnimationUtils.makeClipAdditive(clip)
        const action = mixer.clipAction(clip)
        action.paused = true
        return [clip.name, action]
    }))
    const idle = actions.get(bear ? 'ti10_idle' : 'idle')!.play()
    let action: THREE.AnimationAction | undefined
    model.traverse(node => {
        if (!(node instanceof THREE.SkinnedMesh)) return
        node.frustumCulled = false
        const material = node.material as THREE.MeshStandardMaterial
        material.roughness = .72
        material.metalness = .18
        material.normalScale.set(.7, .7)
        material.side = THREE.DoubleSide
        material.onBeforeCompile = shader => {
            if (rage) {
                shader.uniforms.enrage = rage.strength
                shader.fragmentShader = 'uniform float enrage;\n' + shader.fragmentShader
            }
            shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
                float edge = pow(1. - clamp(dot(normal,normalize(vViewPosition)),0.,1.), 3.);
                float rim = smoothstep(-.4,.85,normal.y+normal.x*.35);
                outgoingLight += ${bear ? 'vec3(.69,.29,.06)' : 'vec3(.022,.49,.58)'} * edge * rim;
                ${rage?.fragment ?? ''}
                #include <opaque_fragment>
            `)
        }
        materials.push(material)
    })

    function morph(key: string, value: number) {
        const index = face.morphTargetDictionary?.[key]
        if (index !== undefined && face.morphTargetInfluences) face.morphTargetInfluences[index] = value
    }

    // Convert view axes to parent space so head motion survives the animated spine.
    function turn(bone: THREE.Object3D, axis: THREE.Vector3, angle: number) {
        bone.parent!.getWorldQuaternion(parentRotation).invert()
        localAxis.copy(axis).applyQuaternion(parentRotation)
        bone.quaternion.premultiply(delta.setFromAxisAngle(localAxis, angle))
    }

    let x = 0, y = 0, gazeX = 0, gazeY = 0
    function pose(time: number, dt: number, rotation: number, target: THREE.Vector2, spell: Performance | null, t: number) {
        const clip = spell && bear ? ursaClip(spell, t) : spell?.clip
        const next = clip ? actions.get(clip) : undefined
        if (next !== action) {
            action?.stop()
            action = next
            if (action) {
                action.play()
                action.paused = true
            }
        }
        const jump = bear && spell && action ? sampleUrsa(spell, t, action) : null
        const motion = jump ?? (spell && action ? sampleSlark(spell, t, action) : { lift: 0, distance: 0 })
        const weight = action?.weight ?? 0
        for (const prop of props) prop.visible = spell?.key === 'T' && t < 3.36
        idle.time = (time * .72) % idle.getClip().duration
        idle.weight = action?.blendMode === THREE.AdditiveAnimationBlendMode ? 1 : 1 - weight
        // The mixer skips unchanged tracks when time is frozen for reduced motion.
        head.quaternion.copy(headPose)
        neck.quaternion.copy(neckPose)
        mixer.update(0)
        headPose.copy(head.quaternion)
        neckPose.copy(neck.quaternion)
        if (bear) {
            const heading = rotation + (jump?.orbit ?? 0)
            const forward = jump?.travel ?? 0
            model.position.set(Math.sin(heading) * forward, jump?.rise ?? 0, Math.cos(heading) * forward)
            model.rotation.y = heading
            rage?.update(spell?.key === 'R' ? t : 0, spell?.duration ?? 0)
        } else model.rotation.y = rotation
        const attention = (1 - weight) * smoothstep(Math.cos(rotation), -.1, .7)
        const look = THREE.MathUtils.clamp(target.x - Math.sin(rotation) * .55, -1, 1)
        gazeX = damp(gazeX, look * attention, 17, dt)
        gazeY = damp(gazeY, target.y * attention, 17, dt)
        x = damp(x, gazeX, 7, dt)
        y = damp(y, gazeY, 7, dt)
        turn(neck, up, x * (bear ? .13 : .2))
        turn(neck, right, y * (bear ? .07 : .11))
        turn(head, up, x * (bear ? .29 : .39))
        turn(head, right, y * (bear ? .14 : .2))
        morph('eyeRight', Math.max(0, -gazeX))
        morph('eyeLeft', Math.max(0, gazeX))
        morph('eyeUp', Math.max(0, -gazeY))
        morph('eyeDown', Math.max(0, gazeY))
        morph('eyeClosed', Math.max(0, 1 - Math.abs(time % 4.65 - 3.2) * 9))
        morph('jawOpen', .18 * weight + .075 * (1 + Math.sin(time * 2.85)))
        morph('browLowerer', .35)
        return { lift: motion.lift, distance: motion.distance, overhead: 'overhead' in motion ? motion.overhead : 0 }
    }

    return {
        model, materials, pose,
        effectOrigin(target: THREE.Vector3) {
            anchor.getWorldPosition(target)
            if (otherPaw) target.lerp(otherPaw.getWorldPosition(pawPosition), .5)
        },
        feet: (bear ? ['toeBase_R', 'toeBase_L'] : ['toeBall_R', 'toeBall_L']).map(name => model.getObjectByName(name)!),
        dispose() {
            mixer.stopAllAction()
            mixer.uncacheRoot(model)
        },
    }
}
