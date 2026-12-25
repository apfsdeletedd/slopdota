<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { gsap } from 'gsap'

import ursaArt from '@/assets/images/ursa.png'
import slarkArt from '@/assets/images/slark.png'

const hero = ref<HTMLElement | null>(null)

let animationContext: gsap.Context | undefined

onMounted(() => {
    if (!hero.value) return

    animationContext = gsap.context(() => {
        const timeline = gsap.timeline({
            defaults: {
                ease: 'power3.out',
            },
        })

        // Появление текстовой части
        timeline
            .from('.hero-eyebrow', {
                opacity: 0,
                y: 20,
                duration: 0.7,
            })
            .from('.hero-title', {
                opacity: 0,
                y: 45,
                duration: 1,
            }, '-=0.35')
            .from('.hero-copy', {
                opacity: 0,
                y: 25,
                duration: 0.7,
            }, '-=0.5')
            .from('.hero-actions', {
                opacity: 0,
                y: 20,
                duration: 0.6,
            }, '-=0.4')
            .from('.hero-stats', {
                opacity: 0,
                y: 20,
                duration: 0.6,
            }, '-=0.3')

        // Появление персонажей
        timeline
            .from('.hero-card-ursa', {
                opacity: 0,
                x: 90,
                y: 50,
                rotate: -8,
                scale: 0.9,
                duration: 1.2,
            }, '-=0.8')
            .from('.hero-card-slark', {
                opacity: 0,
                x: 100,
                y: 60,
                rotate: 8,
                scale: 0.9,
                duration: 1.1,
            }, '-=0.7')

        // Плавное движение карточек после появления
        timeline.call(() => {
            gsap.to('.ursa-float', {
                y: -12,
                duration: 3.5,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
            })

            gsap.to('.slark-float', {
                y: 12,
                duration: 4,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
                delay: 0.5,
            })
        })
    }, hero.value)
})

onBeforeUnmount(() => {
    animationContext?.revert()
})
</script>

<template>
    <section ref="hero"
        class="relative flex min-h-screen items-center overflow-hidden bg-[#080b11] px-6 pt-28 lg:px-12">

        <!-- Background effects -->
        <div
            class="pointer-events-none absolute -left-40 top-20 h-[500px] w-[500px] rounded-full bg-orange-600/[0.08] blur-[140px]">
        </div>

        <div
            class="pointer-events-none absolute -right-40 bottom-0 h-[500px] w-[500px] rounded-full bg-cyan-500/[0.08] blur-[140px]">
        </div>

        <!-- Main content -->
        <div class="relative mx-auto grid w-full max-w-[1440px] items-center gap-16 py-20 lg:grid-cols-[1fr_1.1fr]">

            <!-- Text content -->
            <div class="relative z-10">

                <!-- Eyebrow -->
                <div class="hero-eyebrow mb-8 flex items-center gap-3">
                    <span class="h-px w-10 bg-orange-400"></span>

                    <span class="text-xs font-semibold tracking-[0.3em] text-orange-300">
                        DOTA 2 / HERO UNIVERSE
                    </span>
                </div>

                <!-- Heading -->
                <h1
                    class="hero-title max-w-3xl text-6xl font-black leading-[0.95] tracking-[-0.06em] sm:text-7xl lg:text-[92px]">
                    THE HUNT

                    <span class="mt-2 block text-white/35">
                        NEVER
                    </span>

                    <span class="block text-orange-400">
                        ENDS.
                    </span>
                </h1>

                <!-- Description -->
                <p class="hero-copy mt-8 max-w-lg text-base leading-8 text-slate-400 sm:text-lg">
                    Два хищника. Две совершенно разные природы.
                    Один мир, в котором выживает сильнейший.
                </p>

                <!-- Buttons -->
                <div class="hero-actions mt-10 flex flex-wrap items-center gap-4">
                    <a href="#heroes"
                        class="rounded-full bg-orange-500 px-8 py-4 text-sm font-bold text-black transition duration-300 hover:bg-orange-400 hover:shadow-[0_0_35px_rgba(249,115,22,0.25)]">
                        Исследовать героев
                    </a>

                    <a href="#about"
                        class="rounded-full border border-white/15 px-8 py-4 text-sm font-semibold text-white transition duration-300 hover:border-white/40 hover:bg-white/5">
                        О проекте
                    </a>
                </div>

                <!-- Statistics -->
                <div class="hero-stats mt-20 flex flex-wrap gap-12 border-t border-white/10 pt-7">
                    <div>
                        <div class="text-2xl font-bold">02</div>
                        <div class="mt-1 text-xs tracking-widest text-slate-500">
                            ХИЩНИКА
                        </div>
                    </div>

                    <div>
                        <div class="text-2xl font-bold">01</div>
                        <div class="mt-1 text-xs tracking-widest text-slate-500">
                            ПОЛЕ БИТВЫ
                        </div>
                    </div>

                    <div>
                        <div class="text-2xl font-bold">∞</div>
                        <div class="mt-1 text-xs tracking-widest text-slate-500">
                            ВОЗМОЖНОСТЕЙ
                        </div>
                    </div>
                </div>

            </div>

            <!-- Character artwork -->
            <div class="relative mx-auto w-full max-w-[650px]">

                <!-- Orange glow -->
                <div class="pointer-events-none absolute -inset-10 rounded-full bg-orange-500/[0.07] blur-[100px]">
                </div>

                <!-- Ursa -->
                <div class="hero-card-ursa relative z-10">

                    <div
                        class="ursa-float rotate-[-3deg] overflow-hidden rounded-3xl border border-white/15 shadow-2xl shadow-orange-950/30 transition-transform duration-700 hover:rotate-0">
                        <div class="relative">
                            <img :src="ursaArt" alt="Ursa — Dota 2" class="aspect-[16/9] w-full object-cover" />

                            <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent">
                            </div>

                            <div class="absolute bottom-6 left-7">
                                <div class="text-xs font-bold tracking-[0.3em] text-orange-400">
                                    THE WARRIOR
                                </div>

                                <div class="mt-1 text-4xl font-black tracking-tight">
                                    URSA
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                <!-- Slark -->
                <div class="hero-card-slark relative z-20 -mt-12 ml-auto w-[78%]">

                    <div
                        class="slark-float rotate-[3deg] overflow-hidden rounded-3xl border border-cyan-300/20 shadow-2xl shadow-cyan-950/30 transition-transform duration-700 hover:rotate-0">
                        <div class="relative">
                            <img :src="slarkArt" alt="Slark — Dota 2" class="aspect-[16/9] w-full object-cover" />

                            <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent">
                            </div>

                            <div class="absolute bottom-5 left-6">
                                <div class="text-xs font-bold tracking-[0.3em] text-cyan-300">
                                    THE DEEP ONE
                                </div>

                                <div class="mt-1 text-3xl font-black tracking-tight">
                                    SLARK
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                <!-- Floating label -->
                <div
                    class="absolute -bottom-12 -left-5 z-30 hidden rounded-full border border-white/10 bg-[#111722]/90 px-5 py-3 text-xs tracking-widest text-slate-400 backdrop-blur-xl sm:block">
                    TWO DIFFERENT WORLDS
                </div>

            </div>
        </div>

        <!-- Scroll indicator -->
        <div
            class="absolute bottom-7 left-1/2 hidden -translate-x-1/2 text-[10px] tracking-[0.4em] text-white/30 md:block">
            SCROLL TO EXPLORE
        </div>

    </section>
</template>
