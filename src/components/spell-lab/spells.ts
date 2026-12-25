import pact from '@/assets/images/abilities/slark_dark_pact.png'
import pounce from '@/assets/images/abilities/slark_pounce.png'
import shiv from '@/assets/images/abilities/slark_saltwater_shiv.png'
import shroud from '@/assets/images/abilities/slark_depth_shroud.png'
import essence from '@/assets/images/abilities/slark_essence_shift.png'
import shadow from '@/assets/images/abilities/slark_shadow_dance.png'
import earthshock from '@/assets/images/abilities/ursa_earthshock_ti10.png'
import overpower from '@/assets/images/abilities/ursa_overpower.png'
import swipes from '@/assets/images/abilities/ursa_fury_swipes.png'
import maul from '@/assets/images/abilities/ursa_maul.png'
import enrage from '@/assets/images/abilities/ursa_enrage.png'

// Базовые значения из npc_dota_hero_slark.txt без талантов и предметов.
// Горячие клавиши относятся к просмотру, включая пассивную способность.
export const slarkSpells = [
    {
        key: 'Q', name: 'Dark Pact', icon: pact, type: 'Активная',
        text: 'Через 1,5 с Сларк выпускает 10 импульсов за секунду. Каждый снимает с него негативные эффекты и наносит урон врагам и самому Сларку.',
        mana: '65', cooldown: '9 / 8 / 7 / 6', stat: 'Радиус', value: '325',
        clip: 'dark_pact', duration: 3.05, color: '#864aff', pulses: 10, interval: .1,
        sound: 'dark_pact_precast', impact: 'dark_pact_cast', delay: 1.5,
    },
    {
        key: 'W', name: 'Pounce', icon: pounce, type: 'Активная',
        text: 'Сларк прыгает вперёд и привязывает первого задетого героя к месту приземления. Враг может двигаться только в пределах круга.',
        mana: '75', cooldown: '24 / 20 / 16 / 12', stat: 'Дальность', value: '700',
        clip: 'pounce', duration: 3, color: '#58eaff',
        sound: 'pounce_cast', impact: 'pounce_impact', delay: 0.88,
    },
    {
        key: 'E', name: 'Saltwater Shiv', icon: shiv, type: 'Автоприменение',
        text: 'Сларк бьёт врага клинком и на 12 секунд похищает часть его скорости передвижения и восстановления здоровья.',
        mana: '25 / 30 / 35 / 40', cooldown: '12 / 10,5 / 9 / 7,5', stat: 'Действие', value: '12 с',
        clip: 'attack_shiv', duration: 2.45, color: '#43ffcb',
        sound: 'shiv_precast', impact: 'shiv_target', delay: 0.63,
    },
    {
        key: 'D', name: 'Depth Shroud', icon: shroud, type: 'Aghanim’s Shard',
        text: 'Сларк создаёт в выбранной точке облако теней. Союзники под покровом могут атаковать и применять способности, оставаясь невидимыми.',
        mana: '75', cooldown: '75', stat: 'Радиус', value: '225',
        clip: 'cast_fish_bait', duration: 3.25, color: '#689dff',
        sound: 'shadow_dance', impact: '', delay: 0,
    },
    {
        key: 'F', name: 'Essence Shift', icon: essence, type: 'Врождённая',
        text: 'Каждый удар по герою временно отнимает у цели по единице каждой характеристики и даёт Сларку 3 единицы ловкости.',
        mana: '', cooldown: '', stat: 'Ловкость за удар', value: '+3',
        clip: 'attack', duration: 2.65, color: '#ffcb65',
        sound: 'shiv_target', impact: '', delay: 0,
    },
    {
        key: 'R', name: 'Shadow Dance', icon: shadow, type: 'Ультимейт',
        text: 'Облако теней скрывает Сларка даже во время атаки. Вне поля зрения врагов он быстрее движется и восстанавливает здоровье.',
        mana: '100', cooldown: '50 / 40 / 30', stat: 'Действие', value: '4 – 4,5 с',
        clip: 'shadow_dance', duration: 4.7, color: '#72e1fa',
        sound: 'shadow_dance', impact: '', delay: 0,
    },
] as const

export const ursaSpells = [
    {
        key: 'Q', name: 'Earthshock', icon: earthshock, type: 'Активная',
        text: 'Ульфсаар прыгает вперёд и бьёт лапами по земле. Ударная волна наносит 75 / 125 / 175 / 225 урона и замедляет врагов на 4 секунды.',
        mana: '95', cooldown: '15 / 13 / 11 / 9', stat: 'Радиус', value: '385',
        clip: 'earthshock_anim', duration: 2.95, color: '#59cfff',
        sound: 'earthshock_layer_ti10', impact: 'ursa_earthshock', delay: 1.02,
    },
    {
        key: 'W', name: 'Overpower', icon: overpower, type: 'Активная',
        text: 'Ульфсаар получает 400 скорости атаки и 25% сопротивления замедлениям. Эффект расходуется с каждым ударом.',
        mana: '45 / 50 / 55 / 60', cooldown: '12 / 11 / 10 / 9', stat: 'Атаки', value: '3 / 4 / 5 / 6',
        clip: 'ti10_overpower_gesture', duration: 3.65, color: '#ffd36e',
        sound: 'ursa_overpower', impact: 'ursa_attack_01', delay: 1.23,
        hits: [1.23, 1.57, 1.91, 2.25, 2.59, 2.93],
    },
    {
        key: 'E', name: 'Fury Swipes', icon: swipes, type: 'Пассивная',
        text: 'Каждый следующий удар по одной цели наносит больше урона. Если не атаковать её 8 / 12 / 16 / 20 секунд, накопленный бонус исчезнет.',
        mana: '', cooldown: '', stat: 'Урон за удар', value: '+12 / 20 / 28 / 36',
        clip: 'attack2', duration: 2.45, color: '#ff6542',
        sound: 'ursa_attack_02', impact: 'ursa_attack_03', delay: 1.13,
        hits: [.26, 1.13],
    },
    {
        key: 'D', name: 'Maul', icon: maul, type: 'Врождённая',
        text: 'Каждая атака наносит дополнительный урон в зависимости от текущего здоровья Ульфсаара. Чем он здоровее, тем сильнее удар.',
        mana: '', cooldown: '', stat: 'Урон от текущего здоровья', value: '1,25%',
        clip: 'attack3', duration: 2.05, color: '#ff9659',
        sound: 'ursa_attack_03', impact: '', delay: 0,
    },
    {
        key: 'R', name: 'Enrage', icon: enrage, type: 'Ультимейт',
        text: 'Ульфсаар впадает в ярость и применяет к себе сильное развеивание. Он получает на 80% меньше урона и 50% сопротивления эффектам.',
        mana: '', cooldown: '60 / 45 / 30', stat: 'Действие', value: '4 / 4,5 / 5 с',
        clip: 'enrage_gesture', duration: 4, color: '#ff1008',
        sound: 'ursa_enrage', impact: '', delay: 0,
    },
] as const

export type Spell = (typeof slarkSpells | typeof ursaSpells)[number]
export type Taunt = {
    key: 'T', name: string, icon: string, clip: string, duration: number, sound: string
}
export type Performance = Spell | Taunt

