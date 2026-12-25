<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import ursaMaul from '@/assets/images/abilities/ursa_maul.png'
import ursaEarthshock from '@/assets/images/abilities/ursa_earthshock.png'
import ursaOverpower from '@/assets/images/abilities/ursa_overpower.png'
import ursaFurySwipes from '@/assets/images/abilities/ursa_fury_swipes.png'
import ursaEnrage from '@/assets/images/abilities/ursa_enrage.png'

import slarkDarkPact from '@/assets/images/abilities/slark_dark_pact.png'
import slarkPounce from '@/assets/images/abilities/slark_pounce.png'
import slarkEssenceShift from '@/assets/images/abilities/slark_essence_shift.png'
import slarkSaltwaterShiv from '@/assets/images/abilities/slark_saltwater_shiv.png'
import slarkShadowDance from '@/assets/images/abilities/slark_shadow_dance.png'

gsap.registerPlugin(ScrollTrigger)

const section = ref<HTMLElement | null>(null)
const selectedAbility = ref<Ability | null>(null)

let ctx: gsap.Context | undefined

interface Ability {
    name: string
    type: string
    image: string
    description: string
    detail: string
}

interface Hero {
    name: string
    subtitle: string
    description: string
    color: 'orange' | 'cyan'
    abilities: Ability[]
}

const heroes: Hero[] = [
    {
        name: 'URSA',
        subtitle: 'THE MOUNTAIN WARRIOR',
        description: 'Первобытная ярость. Сокрушительная сила. Ни одного шанса на спасение.',
        color: 'orange',
        abilities: [
            {
                name: 'Maul',
                type: 'INNATE',
                image: ursaMaul,
                description: 'Врождённая способность Урсы.',
                detail: 'Врождённая способность, усиливающая его атаки. Урса становится опаснее по мере развития героя.',
            },
            {
                name: 'Earthshock',
                type: 'ACTIVE',
                image: ursaEarthshock,
                description: 'Сокрушительный удар по земле.',
                detail: 'Урса ударяет по земле, нанося урон и замедляя противников вокруг себя.',
            },
            {
                name: 'Overpower',
                type: 'ACTIVE',
                image: ursaOverpower,
                description: 'Серия невероятно быстрых атак.',
                detail: 'Урса получает дополнительную скорость атаки для нескольких следующих ударов.',
            },
            {
                name: 'Fury Swipes',
                type: 'PASSIVE',
                image: ursaFurySwipes,
                description: 'Каждый удар становится болезненнее.',
                detail: 'Последовательные атаки Урсы по одной цели наносят всё больше дополнительного урона.',
            },
            {
                name: 'Enrage',
                type: 'ULTIMATE',
                image: ursaEnrage,
                description: 'Ярость, способная пережить любой натиск.',
                detail: 'Урса впадает в ярость, снижая получаемый урон и снимая определённые отрицательные эффекты.',
            },
        ],
    },
    {
        name: 'SLARK',
        subtitle: 'THE NIGHTCRAWLER',
        description: 'Тьма, скорость и абсолютная непредсказуемость. Его невозможно удержать.',
        color: 'cyan',
        abilities: [
            {
                name: 'Dark Pact',
                type: 'ACTIVE',
                image: slarkDarkPact,
                description: 'Тёмная энергия поражает врагов вокруг.',
                detail: 'После небольшой задержки Сларк выпускает волну тёмной энергии, наносящую урон вокруг него и помогающую снять отрицательные эффекты.',
            },
            {
                name: 'Pounce',
                type: 'ACTIVE',
                image: slarkPounce,
                description: 'Прыжок, из которого не так просто выбраться.',
                detail: 'Сларк прыгает вперёд и привязывает первого задетого противника, не позволяя ему далеко уйти.',
            },
            {
                name: 'Essence Shift',
                type: 'PASSIVE',
                image: slarkEssenceShift,
                description: 'Кража характеристик с каждым ударом.',
                detail: 'Атакуя врагов, Сларк похищает их характеристики и временно усиливает себя.',
            },
            {
                name: 'Saltwater Shiv',
                type: 'INNATE',
                image: slarkSaltwaterShiv,
                description: 'Врождённая способность Сларка.',
                detail: 'Врождённая способность, связанная с атаками Сларка и ослаблением противников.',
            },
            {
                name: 'Shadow Dance',
                type: 'ULTIMATE',
                image: slarkShadowDance,
                description: 'Исчезновение в тенях.',
                detail: 'Сларк становится невидимым для противников и восстанавливает здоровье, когда его не видят враги.',
            },
        ],
    },
]

function openAbility(ability: Ability) {
    selectedAbility.value = ability
}

function closeAbility() {
    selectedAbility.value = null
}


onMounted(() => {
    if (!section.value) return

    ctx = gsap.context(() => {
        // Заголовок раздела
        gsap.from('.abilities-heading > *', {
            scrollTrigger: {
                trigger: '.abilities-heading',
                start: 'top 85%',
                once: true,
            },
            opacity: 0,
            y: 35,
            duration: 0.8,
            stagger: 0.15,
            ease: 'power3.out',
        })

        // Каждый герой анимируется независимо
        gsap.utils.toArray<HTMLElement>('.ability-hero').forEach((hero) => {
            const cards = hero.querySelectorAll('.ability-card')

            gsap.fromTo(
                cards,
                {
                    opacity: 0,
                    y: 35,
                },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.7,
                    stagger: 0.1,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: hero,
                        start: 'top 80%',
                        once: true,
                    },
                },
            )
        })
    }, section.value)
})

onBeforeUnmount(() => {
    ctx?.revert()
})
</script>

<template>
    <section id="abilities" ref="section" class="relative overflow-hidden bg-[#0b0e15] px-6 py-32 lg:px-12">
        <!-- Background -->
        <div
            class="pointer-events-none absolute -left-60 top-40 h-[500px] w-[500px] rounded-full bg-orange-500/[0.035] blur-[140px]">
        </div>
        <div
            class="pointer-events-none absolute -right-60 bottom-20 h-[500px] w-[500px] rounded-full bg-cyan-500/[0.035] blur-[140px]">
        </div>

        <div class="relative mx-auto max-w-[1440px]">

            <!-- Heading -->
            <div class="abilities-heading mb-20">
                <div class="mb-6 flex items-center gap-3">
                    <span class="h-px w-10 bg-orange-400"></span>
                    <span class="text-xs font-semibold tracking-[0.3em] text-slate-400">
                        KNOW YOUR WEAPON
                    </span>
                </div>

                <div class="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                    <h2 class="text-5xl font-black leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                        THE ART OF
                        <span class="block text-white/25">HUNTING.</span>
                    </h2>

                    <p class="max-w-sm text-sm leading-7 text-slate-500">
                        У каждого хищника свой способ охоты.
                        Изучи способности, которые делают их опасными.
                    </p>
                </div>
            </div>

            <!-- Hero abilities -->
            <div class="abilities-grid grid gap-16 lg:grid-cols-2">

                <div v-for="hero in heroes" :key="hero.name" class="ability-hero"
                    :class="hero.color === 'orange' ? 'ability-orange' : 'ability-cyan'">
                    <!-- Hero title -->
                    <div class="mb-6 flex items-end justify-between border-b border-white/10 pb-6">
                        <div>
                            <div class="mb-2 text-[10px] font-bold tracking-[0.3em]"
                                :class="hero.color === 'orange' ? 'text-orange-400' : 'text-cyan-400'">
                                {{ hero.subtitle }}
                            </div>

                            <h3 class="text-5xl font-black tracking-[-0.05em]">
                                {{ hero.name }}
                            </h3>
                        </div>

                        <div class="h-3 w-3 rounded-full"
                            :class="hero.color === 'orange' ? 'bg-orange-400 shadow-[0_0_20px_rgba(251,146,60,0.6)]' : 'bg-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.6)]'">
                        </div>
                    </div>

                    <p class="mb-8 max-w-md text-sm leading-7 text-slate-500">
                        {{ hero.description }}
                    </p>

                    <!-- Ability cards -->
                    <div class="grid grid-cols-2 gap-4 sm:grid-cols-2">
                        <button v-for="ability in hero.abilities" :key="ability.name" type="button"
                            class="ability-card group relative min-w-0 overflow-hidden rounded-2xl border bg-[#111722] p-4 text-left transition duration-500 hover:-translate-y-1 sm:p-5"
                            :class="hero.color === 'orange' ? 'border-orange-400/10 hover:border-orange-400/40 hover:bg-[#191923]' : 'border-cyan-400/10 hover:border-cyan-400/40 hover:bg-[#101b24]'"
                            @click="openAbility(ability)">
                            <!-- Top line -->
                            <div class="flex items-center justify-between gap-2">
                                <span class="text-[9px] font-bold tracking-[0.2em]"
                                    :class="hero.color === 'orange' ? 'text-orange-400/70' : 'text-cyan-400/70'">
                                    {{ ability.type }}
                                </span>

                                <span class="text-[10px] text-white/25 transition group-hover:text-white/70">
                                    ↗
                                </span>
                            </div>

                            <!-- Ability icon -->
                            <div class="relative my-5 aspect-square w-full max-w-[110px] overflow-hidden rounded-xl border shadow-lg transition duration-500 group-hover:scale-105"
                                :class="hero.color === 'orange' ? 'border-orange-400/20 shadow-orange-950/30' : 'border-cyan-400/20 shadow-cyan-950/30'">
                                <img :src="ability.image" :alt="ability.name" class="h-full w-full object-cover"
                                    loading="lazy" />

                                <div class="absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100"
                                    :class="hero.color === 'orange' ? 'bg-orange-400/10' : 'bg-cyan-400/10'"></div>
                            </div>

                            <!-- Name -->
                            <h4 class="text-lg font-bold tracking-tight sm:text-xl">
                                {{ ability.name }}
                            </h4>

                            <p class="mt-2 text-xs leading-5 text-slate-500">
                                {{ ability.description }}
                            </p>

                            <!-- Bottom indicator -->
                            <div class="absolute bottom-0 left-0 h-[2px] w-0 transition-all duration-500 group-hover:w-full"
                                :class="hero.color === 'orange' ? 'bg-orange-400' : 'bg-cyan-400'"></div>
                        </button>
                    </div>

                    <div class="mt-6 flex items-center justify-between text-[10px] tracking-[0.2em] text-white/25">
                        <span>{{ hero.abilities.length }} ABILITIES</span>
                        <span>SELECT TO EXPLORE</span>
                    </div>
                </div>

            </div>

            <!-- Bottom line -->
            <div class="mt-24 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-7">
                <span class="text-[10px] tracking-[0.3em] text-white/30">
                    TWO PREDATORS. TWO DIFFERENT STYLES.
                </span>

                <span class="text-xs text-slate-500">
                    STRENGTH MEETS AGILITY
                </span>
            </div>

        </div>

        <!-- Ability details modal -->
        <Transition name="ability-modal">
            <div v-if="selectedAbility"
                class="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-5 backdrop-blur-md"
                @click.self="closeAbility" @keydown.esc="closeAbility">
                <div
                    class="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/10 bg-[#111722] p-7 shadow-2xl sm:p-10">

                    <div class="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-orange-500/[0.08] blur-[80px]">
                    </div>

                    <button type="button" aria-label="Close"
                        class="absolute right-6 top-6 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/60 transition hover:bg-white/10 hover:text-white"
                        @click="closeAbility">
                        ✕
                    </button>

                    <div class="relative">
                        <div class="mb-6 flex items-center gap-5">
                            <img :src="selectedAbility.image" :alt="selectedAbility.name"
                                class="h-20 w-20 rounded-2xl border border-white/10 object-cover shadow-xl" />

                            <div>
                                <div class="mb-2 text-[10px] font-bold tracking-[0.25em] text-orange-400">
                                    {{ selectedAbility.type }}
                                </div>

                                <h3 class="text-3xl font-black tracking-tight">
                                    {{ selectedAbility.name }}
                                </h3>
                            </div>
                        </div>

                        <div class="mb-3 text-xs font-bold tracking-[0.2em] text-white/40">
                            ABILITY DESCRIPTION
                        </div>

                        <p class="text-sm leading-7 text-slate-400">
                            {{ selectedAbility.detail }}
                        </p>

                        <button type="button"
                            class="mt-8 rounded-full border border-white/15 px-6 py-3 text-xs font-bold tracking-widest transition hover:border-white/40 hover:bg-white/5"
                            @click="closeAbility">
                            CLOSE
                        </button>
                    </div>
                </div>
            </div>
        </Transition>
    </section>
</template>

<style scoped>
.ability-modal-enter-active,
.ability-modal-leave-active {
    transition: opacity 0.25s ease;
}

.ability-modal-enter-active>div,
.ability-modal-leave-active>div {
    transition: transform 0.3s ease, opacity 0.3s ease;
}

.ability-modal-enter-from,
.ability-modal-leave-to {
    opacity: 0;
}

.ability-modal-enter-from>div,
.ability-modal-leave-to>div {
    opacity: 0;
    transform: translateY(20px) scale(0.97);
}
</style>
