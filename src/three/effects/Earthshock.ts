import * as THREE from 'three'
import groundDiff from '@/assets/textures/ground/ground_diff.jpg'
import groundNormal from '@/assets/textures/ground/ground_normal.jpg'
import groundRoughness from '@/assets/textures/ground/ground_roughness.jpg'
import groundDisplacement from '@/assets/textures/ground/ground_displacement.jpg'
import groundAO from '@/assets/textures/ground/ground_ao.jpg'

interface Slab {
    mesh: THREE.Mesh
    position: THREE.Vector3
    distance: number
    direction: THREE.Vector2
}

interface Debris {
    mesh: THREE.Mesh
    origin: THREE.Vector3
    velocity: THREE.Vector3
    spin: THREE.Vector3
    delay: number
}

interface Particle {
    x: number
    z: number
    vx: number
    vy: number
    vz: number
    delay: number
    lifetime: number
    size: number
    heat: number
}

export class Earthshock {
    private scene: THREE.Scene
    private group = new THREE.Group()
    private groundTextures!: {
        color: THREE.Texture
        normal: THREE.Texture
        roughness: THREE.Texture
        displacement: THREE.Texture
        ao: THREE.Texture
    }

    private slabs: Slab[] = []
    private debris: Debris[] = []
    private particles: Particle[] = []

    private impactTime = -1

    private impactLight = new THREE.PointLight(
        '#ff6020', 0, 10
    )

    private particleGeometry = new THREE.BufferGeometry()
    private particlePositions = new Float32Array(500 * 3)
    private particleAlpha = new Float32Array(500)
    private particleSize = new Float32Array(500)
    private particleHeat = new Float32Array(500)
    
    constructor(scene: THREE.Scene) {
        this.scene = scene

        // Сначала загружаем текстуры
        this.groundTextures = this.loadGroundTextures()

        // Затем создаём окружение
        this.createFloor()
        this.createSlabs()
        this.createDebris()
        this.createParticles()

        this.impactLight.position.set(0, 0.8, 0)
        this.group.add(this.impactLight)

        this.scene.add(this.group)
    }

    private random(min: number, max: number) {
        return min + Math.random() * (max - min)
    }

    private loadGroundTextures() {
        const loader = new THREE.TextureLoader()

        const load = (url: string, isColor = false) => {
            const texture = loader.load(url)

            texture.wrapS = THREE.RepeatWrapping
            texture.wrapT = THREE.RepeatWrapping

            texture.repeat.set(5, 5)
            texture.anisotropy = 8

            if (isColor) {
                texture.colorSpace = THREE.SRGBColorSpace
            }

            return texture
        }

        return {
            color: load(groundDiff, true),
            normal: load(groundNormal),
            roughness: load(groundRoughness),
            displacement: load(groundDisplacement),
            ao: load(groundAO),
        }
    }

    // Поверхность под каменными плитами
    private createFloor() {
        const geometry = new THREE.PlaneGeometry(
            16,
            16,
            160,
            160,
        )

        geometry.setAttribute(
            'uv2',
            geometry.attributes.uv.clone(),
        )

        const material = new THREE.MeshStandardMaterial({
            map: this.groundTextures.color,
            normalMap: this.groundTextures.normal,
            roughnessMap: this.groundTextures.roughness,
            aoMap: this.groundTextures.ao,

            displacementMap: this.groundTextures.displacement,
            displacementScale: 0.12,
            displacementBias: -0.04,

            aoMapIntensity: 1.2,
            roughness: 1,
            metalness: 0,
        })

        const floor = new THREE.Mesh(
            geometry,
            material,
        )

        floor.rotation.x = -Math.PI / 2
        floor.position.y = -0.28

        floor.receiveShadow = true

        this.group.add(floor)
    }

    // Разрезание полигона плоскостью
    private clipPolygon(
        polygon: THREE.Vector2[],
        normal: THREE.Vector2,
        limit: number,
    ) {
        const result: THREE.Vector2[] = []

        for (let i = 0; i < polygon.length; i++) {
            const current = polygon[i]!
            const next = polygon[(i + 1) % polygon.length]!

            const a = current.dot(normal) - limit
            const b = next.dot(normal) - limit

            const insideA = a <= 0
            const insideB = b <= 0

            if (insideA) {
                result.push(current.clone())
            }

            if (insideA !== insideB) {
                const t = a / (a - b)

                result.push(
                    current.clone().lerp(next, t),
                )
            }
        }

        return result
    }

    // Каменная поверхность на основе ячеек Вороного
    private createSlabs() {
        const seeds: THREE.Vector2[] = []

        for (let x = -7; x <= 7; x += 1.15) {
            for (let z = -7; z <= 7; z += 1.15) {
                seeds.push(
                    new THREE.Vector2(
                        x + this.random(-0.45, 0.45),
                        z + this.random(-0.45, 0.45),
                    ),
                )
            }
        }

        const materials = [
            '#34363a',
            '#2b2d31',
            '#3a3937',
            '#292b30',
            '#303237',
        ].map(color => new THREE.MeshStandardMaterial({
            color,
            map: this.groundTextures.color,
            normalMap: this.groundTextures.normal,
            roughnessMap: this.groundTextures.roughness,
            roughness: 1,
            metalness: 0,
        }))

        const sideMaterial = new THREE.MeshStandardMaterial({
            color: '#17181b',
            roughness: 1,
        })

        for (const seed of seeds) {
            let polygon = [
                new THREE.Vector2(-7.5, -7.5),
                new THREE.Vector2(7.5, -7.5),
                new THREE.Vector2(7.5, 7.5),
                new THREE.Vector2(-7.5, 7.5),
            ]

            // Формируем отдельную каменную ячейку
            for (const other of seeds) {
                if (other === seed) continue

                const normal = other.clone().sub(seed)

                const limit =
                    (other.lengthSq() - seed.lengthSq()) / 2

                polygon = this.clipPolygon(
                    polygon,
                    normal,
                    limit,
                )

                if (polygon.length < 3) break
            }

            if (polygon.length < 3) continue

            const center = new THREE.Vector2()

            polygon.forEach(point => center.add(point))
            center.divideScalar(polygon.length)

            const shape = new THREE.Shape()

            polygon.forEach((point, index) => {
                // Уменьшаем плиту, оставляя настоящий разлом
                const local = point.clone()
                    .sub(center)
                    .multiplyScalar(0.90)

                if (index === 0) {
                    shape.moveTo(local.x, -local.y)
                } else {
                    shape.lineTo(local.x, -local.y)
                }
            })

            shape.closePath()

            const depth = this.random(0.14, 0.23)

            const geometry = new THREE.ExtrudeGeometry(
                shape,
                {
                    depth,
                    bevelEnabled: true,
                    bevelThickness: 0.018,
                    bevelSize: 0.018,
                    bevelSegments: 1,
                    steps: 1,
                    curveSegments: 1,
                },
            )

            geometry.setAttribute(
                'uv2',
                geometry.attributes.uv.clone(),
            )

            geometry.rotateX(-Math.PI / 2)
            geometry.translate(0, -depth, 0)

            const material = materials[
                Math.floor(Math.random() * materials.length)
            ]!

            const mesh = new THREE.Mesh(
                geometry,
                [material, sideMaterial],
            )

            mesh.position.set(
                center.x,
                this.random(-0.055, 0.055),
                center.y,
            )

            mesh.rotation.set(
                this.random(-0.035, 0.035),
                0,
                this.random(-0.035, 0.035),
            )

            this.group.add(mesh)

            this.slabs.push({
                mesh,
                position: mesh.position.clone(),
                distance: center.length(),
                direction: center.clone().normalize(),
            })
        }
    }

    // Объёмные каменные обломки
    private createDebris() {
        const geometry = new THREE.IcosahedronGeometry(
            0.18,
            0,
        )

        const material = new THREE.MeshStandardMaterial({
            color: '#48433e',
            roughness: 0.95,
            flatShading: true,
        })

        for (let i = 0; i < 42; i++) {
            const angle = Math.random() * Math.PI * 2
            const radius = this.random(0.4, 4)

            const origin = new THREE.Vector3(
                Math.cos(angle) * radius,
                0.1,
                Math.sin(angle) * radius,
            )

            const mesh = new THREE.Mesh(
                geometry,
                material,
            )

            mesh.scale.set(
                this.random(0.4, 1.5),
                this.random(0.4, 1.5),
                this.random(0.4, 1.5),
            )

            const speed = this.random(1.5, 4.5)

            mesh.visible = false
            this.group.add(mesh)

            this.debris.push({
                mesh,
                origin,
                velocity: new THREE.Vector3(
                    Math.cos(angle) * speed,
                    this.random(2, 5),
                    Math.sin(angle) * speed,
                ),
                spin: new THREE.Vector3(
                    this.random(-8, 8),
                    this.random(-8, 8),
                    this.random(-8, 8),
                ),
                delay: radius / 8,
            })
        }
    }

    // Искры и мягкие облака пыли
    private createParticles() {
        for (let i = 0; i < 500; i++) {
            const angle = Math.random() * Math.PI * 2
            const radius = this.random(0.3, 5)
            const isSpark = i < 320

            const speed = isSpark
                ? this.random(2, 7)
                : this.random(0.5, 2)

            const particle: Particle = {
                x: Math.cos(angle) * radius,
                z: Math.sin(angle) * radius,

                vx: Math.cos(angle) * speed,
                vy: this.random(0.7, isSpark ? 5 : 2),
                vz: Math.sin(angle) * speed,

                delay: radius / 8 + this.random(0, 0.12),

                lifetime: this.random(
                    0.5,
                    isSpark ? 1.5 : 2.5,
                ),

                size: isSpark
                    ? this.random(0.05, 0.15)
                    : this.random(0.4, 0.9),

                heat: isSpark ? 1 : 0,
            }

            this.particles.push(particle)

            this.particleSize[i] = particle.size
            this.particleHeat[i] = particle.heat
        }

        this.particleGeometry.setAttribute(
            'position',
            new THREE.BufferAttribute(
                this.particlePositions, 3,
            ),
        )

        this.particleGeometry.setAttribute(
            'aAlpha',
            new THREE.BufferAttribute(
                this.particleAlpha, 1,
            ),
        )

        this.particleGeometry.setAttribute(
            'aSize',
            new THREE.BufferAttribute(
                this.particleSize, 1,
            ),
        )

        this.particleGeometry.setAttribute(
            'aHeat',
            new THREE.BufferAttribute(
                this.particleHeat, 1,
            ),
        )

        const material = new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,

            vertexShader: `
        attribute float aAlpha;
        attribute float aSize;
        attribute float aHeat;

        varying float vAlpha;
        varying float vHeat;

        void main() {
          vAlpha = aAlpha;
          vHeat = aHeat;

          vec4 mvPosition =
            modelViewMatrix * vec4(position, 1.0);

          gl_PointSize =
            aSize * 400.0 / max(-mvPosition.z, 1.0);

          gl_Position =
            projectionMatrix * mvPosition;
        }
      `,

            fragmentShader: `
        varying float vAlpha;
        varying float vHeat;

        void main() {
          vec2 uv = gl_PointCoord - 0.5;
          float d = length(uv);

          float radial =
            1.0 - smoothstep(0.0, 0.5, d);

          float spark = pow(radial, 3.0);

          vec3 dustColor =
            vec3(0.38, 0.29, 0.23);

          vec3 sparkColor =
            vec3(3.0, 0.85, 0.12);

          vec3 color =
            mix(dustColor, sparkColor, vHeat);

          float alpha =
            mix(radial * 0.22, spark, vHeat)
            * vAlpha;

          gl_FragColor = vec4(color, alpha);
        }
      `,
        })

        const points = new THREE.Points(
            this.particleGeometry,
            material,
        )

        points.frustumCulled = false

        this.group.add(points)
    }

    trigger() {
        this.impactTime = 0

        this.impactLight.intensity = 180

        for (const rock of this.debris) {
            rock.mesh.visible = false
        }

        this.particleAlpha.fill(0)
    }

    update(delta: number, _elapsed: number) {
        if (this.impactTime < 0) return

        this.impactTime += delta

        const time = this.impactTime

        // Короткая вспышка в момент удара
        this.impactLight.intensity =
            180 * Math.exp(-time * 7)

        // Физическая волна по каменным плитам
        for (const slab of this.slabs) {
            const t = time - slab.distance / 8

            let lift = 0

            if (t > 0) {
                lift =
                    Math.sin(t * 15) *
                    Math.exp(-t * 5.5) *
                    0.65 *
                    Math.exp(-slab.distance * 0.12)
            }

            slab.mesh.position.y =
                slab.position.y + lift

            slab.mesh.rotation.x =
                slab.direction.y * lift * 0.5

            slab.mesh.rotation.z =
                -slab.direction.x * lift * 0.5
        }

        // Полёт обломков под действием гравитации
        for (const rock of this.debris) {
            const t = time - rock.delay

            if (t <= 0) {
                rock.mesh.visible = false
                continue
            }

            const height =
                rock.origin.y +
                rock.velocity.y * t -
                4.9 * t * t

            rock.mesh.visible = height > 0

            if (!rock.mesh.visible) continue

            rock.mesh.position.set(
                rock.origin.x + rock.velocity.x * t,
                height,
                rock.origin.z + rock.velocity.z * t,
            )

            rock.mesh.rotation.set(
                rock.spin.x * t,
                rock.spin.y * t,
                rock.spin.z * t,
            )
        }

        // Разлёт искр и постепенное рассеивание пыли
        this.particles.forEach((particle, i) => {
            const t = time - particle.delay

            if (t <= 0 || t >= particle.lifetime) {
                this.particleAlpha[i] = 0
                return
            }

            const progress = t / particle.lifetime

            this.particlePositions[i * 3] =
                particle.x + particle.vx * t

            this.particlePositions[i * 3 + 1] =
                Math.max(
                    0.02,
                    particle.vy * t -
                    (particle.heat ? 3.6 : 0.1) * t * t,
                )

            this.particlePositions[i * 3 + 2] =
                particle.z + particle.vz * t

            this.particleAlpha[i] =
                Math.sin(Math.PI * progress)

            this.particleSize[i] =
                particle.size *
                (1 + progress * (particle.heat ? 0 : 1.8))
        })

        this.particleGeometry.getAttribute(
            'position'
        ).needsUpdate = true

        this.particleGeometry.getAttribute(
            'aAlpha'
        ).needsUpdate = true

        this.particleGeometry.getAttribute(
            'aSize'
        ).needsUpdate = true
    }

    dispose() {
        this.scene.remove(this.group)

        const geometries = new Set<THREE.BufferGeometry>()
        const materials = new Set<THREE.Material>()
        const textures = new Set<THREE.Texture>()

        this.group.traverse(object => {
            if (
                object instanceof THREE.Mesh ||
                object instanceof THREE.Points
            ) {
                geometries.add(object.geometry)

                const list = Array.isArray(object.material)
                    ? object.material
                    : [object.material]

                for (const material of list) {
                    materials.add(material)

                    for (const value of Object.values(material)) {
                        if (value instanceof THREE.Texture) {
                            textures.add(value)
                        }
                    }
                }
            }
        })

        geometries.forEach(item => item.dispose())
        materials.forEach(item => item.dispose())
        textures.forEach(item => item.dispose())

        this.impactLight.dispose()
    }
}
