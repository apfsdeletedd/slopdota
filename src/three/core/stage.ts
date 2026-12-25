import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { createRenderer } from './createRenderer'
import { createScene } from './createScene'
import { createHero } from './createHero'
import { createUrsaEffects } from '../effects/UrsaEffects'
import { createEffects } from '../effects/SpellEffects'
import type { Performance } from '@/components/spell-lab/spells'
import type { HeroId } from '@/components/spell-lab/heroes'

function release(root: THREE.Object3D) {
    const textures = new Set<THREE.Texture>()
    root.traverse(node => {
        if (node instanceof THREE.SkinnedMesh) node.skeleton.dispose()
        if (node instanceof THREE.InstancedMesh) node.dispose()
        if (!(node instanceof THREE.Mesh || node instanceof THREE.Points)) return
        node.geometry.dispose()
        for (const texture of Object.values(node.material)) {
            if (texture instanceof THREE.Texture) textures.add(texture)
        }
        node.material.dispose()
    })
    for (const texture of textures) {
        texture.dispose()
        if (texture.image instanceof ImageBitmap) texture.image.close()
    }
}

export function createStage(container: HTMLElement, id: HeroId, finish: () => void, fail: (error: unknown) => void) {
    const renderer = createRenderer()
    const bear = id === 'ursa'
    const { camera, scene, backdrop, flash } = createScene(bear)
    const effects = (bear ? createUrsaEffects : createEffects)(scene, backdrop.noise)
    const uniforms = backdrop.uniforms
    const pointer = new THREE.Vector2()
    const floor = new THREE.Vector3()
    const effectOrigin = new THREE.Vector3()
    const home = bear ? -.48 : -.26
    let yaw = home, rotation = home, zoom = 0, targetZoom = 0
    let reduced = false, disposed = false
    let hero: ReturnType<typeof createHero> | undefined
    let current: Performance | null = null
    let time = 0, age = 0, previous = 0, frame = 0
    let width = 0, height = 0, center = .68
    let distance = 8.7
    let drag: { id: number, x: number, origin: number } | null = null

    function resize() {
        width = container.clientWidth || 1
        height = container.clientHeight || 1
        const panel = container.closest('.lab')?.querySelector('.abilities')?.getBoundingClientRect()
        const mobile = window.matchMedia('(max-width: 900px)').matches
        const left = mobile || !panel ? 0 : panel.right
        center = .5 + (left / width) * .485
        distance = Math.max(8.7, (mobile ? 8.3 : 8.95) * height / (width - left))
        camera.setViewOffset(width, height, (.5 - center) * width, 0, width, height)
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65, Math.sqrt(2380000 / (width * height))))
        renderer.setSize(width, height, false)
        uniforms.center.value = center
        uniforms.aspect.value = width / height
        requestFrame()
    }

    function requestFrame() {
        if (!frame && !disposed && hero && !document.hidden) frame = requestAnimationFrame(render)
    }

    function render(now: number) {
        frame = 0
        if (!hero || disposed) return
        const dt = previous ? Math.min((now - previous) / 1000, .08) : .016
        previous = now
        if (!reduced) time += dt
        if (current) {
            age += dt
            if (age >= current.duration) {
                current = null
                finish()
            }
        }
        uniforms.time.value = time
        rotation = reduced ? yaw : THREE.MathUtils.damp(rotation, yaw, drag ? 24 : 9, dt)
        const closeUp = current ? 0 : targetZoom
        zoom = reduced ? closeUp : THREE.MathUtils.damp(zoom, closeUp, 9, dt)
        const pose = hero.pose(time, dt, rotation, pointer, current, age)
        let power = 0, veil = 0
        if (current && current.key !== 'T') {
            if (current.key === 'Q') hero.effectOrigin(effectOrigin)
            const effect = effects.update(current, age, Math.min(height, width) * renderer.getPixelRatio(), effectOrigin)
            power = effect.power
            veil = effect.veil
            flash.color.set(current.color)
            uniforms.tint.value.copy(flash.color)
        } else effects.root.visible = false
        uniforms.power.value = power
        flash.intensity = power * 14
        for (const material of hero.materials) {
            material.color.setScalar(1 - veil * .95)
            material.emissive.copy(flash.color)
            material.emissiveIntensity = power * .046
        }
        const aim = (bear ? 1.52 : 1.47) + pose.lift + zoom * (bear ? .22 : .38)
        const elevation = bear ? 1.9 - zoom * .6 : 1.04 - zoom * .78
        const dolly = distance * (1 - zoom * (bear ? .265 : .365))
        camera.position.set(0, aim + elevation + pose.overhead, dolly + pose.distance)
        camera.lookAt(0, aim, 0)
        camera.updateMatrixWorld()
        uniforms.level.value = (floor.set(0, 0, 0).project(camera).y + 1) / 2
        for (const [index, bone] of hero.feet.entries()) {
            bone.getWorldPosition(floor)
            const strength = 1 - THREE.MathUtils.smoothstep(floor.y, .15, .58)
            floor.y = 0
            floor.project(camera)
            uniforms.feet.value[index]!.set(floor.x * .5 + .5, floor.y * .5 + .5, strength)
        }
        renderer.render(scene, camera)
        if (!reduced || current) requestFrame()
    }

    function move(event: PointerEvent) {
        if (drag && drag.id === event.pointerId) {
            yaw = drag.origin + (event.clientX - drag.x) * .012
            pointer.set(0, 0)
            requestFrame()
        } else if (!reduced && event.pointerType !== 'touch') {
            const bounds = container.getBoundingClientRect()
            pointer.set(
                Math.tanh((event.clientX - bounds.left - width * center) / (height * .32)),
                Math.tanh((event.clientY - bounds.top - height * .33) / (height * .37)),
            )
        }
    }

    function start(event: PointerEvent) {
        if (!event.isPrimary || event.button !== 0) return
        container.setPointerCapture(event.pointerId)
        drag = { id: event.pointerId, x: event.clientX, origin: yaw }
    }

    function end() {
        drag = null
        yaw %= Math.PI * 2
        rotation = yaw + THREE.MathUtils.euclideanModulo(rotation - yaw + Math.PI, Math.PI * 2) - Math.PI
    }

    function reset() {
        yaw = home + Math.round((rotation - home) / (Math.PI * 2)) * Math.PI * 2
        targetZoom = 0
        pointer.set(0, 0)
        requestFrame()
    }

    function visibility() {
        previous = 0
        requestFrame()
    }

    function contextLost(event: Event) {
        event.preventDefault()
        fail(new Error('WebGL context lost'))
    }

    let resizeFrame = 0
    const observer = new ResizeObserver(() => {
        if (resizeFrame) return
        resizeFrame = requestAnimationFrame(() => {
            resizeFrame = 0
            resize()
        })
    })
    observer.observe(container)
    container.appendChild(renderer.domElement)
    renderer.domElement.addEventListener('webglcontextlost', contextLost)
    container.addEventListener('pointerdown', start)
    container.addEventListener('lostpointercapture', end)
    window.addEventListener('pointermove', move)
    document.addEventListener('visibilitychange', visibility)
    resize()

    return {
        async load() {
            const gltf = await new GLTFLoader().loadAsync('/' + id + '.glb')
            if (disposed) {
                release(gltf.scene)
                return
            }
            hero = createHero(gltf, id)
            scene.add(hero.model)
            render(performance.now())
        },
        play(spell: Performance | null) {
            current = spell
            age = 0
            requestFrame()
        },
        reduced(value: boolean) {
            reduced = value
            if (value) pointer.set(0, 0)
            requestFrame()
        },
        zoom(value: boolean) {
            targetZoom = Number(value)
            requestFrame()
        },
        reset,
        dispose() {
            disposed = true
            cancelAnimationFrame(frame)
            cancelAnimationFrame(resizeFrame)
            observer.disconnect()
            document.removeEventListener('visibilitychange', visibility)
            window.removeEventListener('pointermove', move)
            container.removeEventListener('pointerdown', start)
            container.removeEventListener('lostpointercapture', end)
            renderer.domElement.removeEventListener('webglcontextlost', contextLost)
            hero?.dispose()
            backdrop.noise.dispose()
            release(scene)
            renderer.dispose()
            renderer.forceContextLoss()
            renderer.domElement.remove()
        },
    }
}
