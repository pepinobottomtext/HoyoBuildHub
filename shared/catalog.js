/**
 * Curated Multi-Game Build & Team Catalog (English)
 * Honkai: Star Rail (HSR), Zenless Zone Zero (ZZZ), Genshin Impact (GI)
 * Compatible with Enka.Network IDs and expandable via Open-Source Sync & Local Editor.
 */

export const INITIAL_CATALOG = [
  // =========================================================================
  // HONKAI: STAR RAIL (12 characters)
  // =========================================================================
  {
    id: 'hsr-acheron',
    enkaId: '1308',
    game: 'hsr',
    name: 'Acheron',
    rarity: 5,
    element: 'Lightning',
    role: 'Nihility · Main DPS',
    metaTier: 'T0.5',
    prydwenSlug: 'acheron',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Along the Passing Shore', tier: 'BiS', note: 'Signature 5★ — CRIT DMG + Mirage Fizzle debuff' },
        { name: 'Boundless Choreo', tier: 'Great', note: '4★ CRIT Rate + CRIT DMG against debuffed enemies' },
        { name: 'Good Night and Sleep Well', tier: 'F2P', note: '4★ S5 shines in teams with 3+ debuffs' },
        { name: 'Incessant Rain', tier: 'Good', note: '5★ alternative with CRIT Rate + debuff' }
      ],
      sets: [
        { name: 'Pioneer Diver of Dead Waters (4pc)', tier: 'BiS', note: '+CRIT Rate/DMG against debuffed enemies' },
        { name: 'Band of Sizzling Thunder (4pc)', tier: 'Good', note: 'Transitional alternative' }
      ],
      secondarySets: [
        { name: 'Izumo Gensei and Takama Divine Realm (2pc)', tier: 'BiS', note: '+12% ATK and +12% CRIT Rate with another Nihility ally' },
        { name: 'Inert Salsotto (2pc)', tier: 'Great', note: '+8% CRIT Rate and +15% Ultimate DMG' }
      ],
      mainStats: {
        body: ['CRIT Rate', 'CRIT DMG'],
        feet: ['ATK%', 'SPD'],
        sphere: ['Lightning DMG%', 'ATK%'],
        rope: ['ATK%']
      },
      substats: ['CRIT Rate', 'CRIT DMG', 'ATK%', 'SPD'],
      skillPriority: ['Ultimate', 'Skill', 'Talent', 'Basic ATK'],
      statTargets: [
        { key: 'atk', label: 'ATK', unit: '', min: 3400, ideal: 4000, weight: 1.2 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 65, ideal: 80, overcapAt: 88, weight: 1.5, note: 'Izumo (+12%) and Pioneer (+4%/8%) add extra in-combat CRIT Rate' },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 160, ideal: 210, weight: 1.5 },
        { key: 'spd', label: 'SPD', unit: '', min: 101, ideal: 134, weight: 0.6 }
      ]
    },
    teams: [
      {
        name: 'Acheron Premium Nihility',
        type: 'Meta',
        members: ['Acheron', 'Jiaoqiu', 'Pela', 'Aventurine'],
        note: 'Jiaoqiu maximizes off-turn Slashed Dream stacks; Aventurine with S1/Trend adds extra debuffs.'
      },
      {
        name: 'Acheron F2P Debuff',
        type: 'F2P',
        members: ['Acheron', 'Pela', 'Guinaifen', 'Gallagher'],
        note: 'Accessible and reliable: Gallagher applies debuffs via Ultimate + Enhanced Basic.'
      }
    ]
  },
  {
    id: 'hsr-firefly',
    enkaId: '1310',
    game: 'hsr',
    name: 'Firefly',
    rarity: 5,
    element: 'Fire',
    role: 'Destruction · Super Break DPS',
    metaTier: 'T0.5',
    prydwenSlug: 'firefly',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Whereabouts Should Dreams Rest', tier: 'BiS', note: 'Signature 5★ — +60% Break Effect + debuff' },
        { name: 'On the Fall of an Aeon', tier: 'F2P', note: '5★ Herta Shop S5 — high ATK converts into Break Effect' },
        { name: 'Indelible Promise', tier: 'Good', note: '4★ direct Break Effect' }
      ],
      sets: [
        { name: 'Iron Cavalry Against the Scourge (4pc)', tier: 'BiS', note: 'DEF Ignore on Break and Super Break DMG' },
        { name: 'Thief of Shooting Meteor (4pc)', tier: 'Good', note: 'Starter alternative' }
      ],
      secondarySets: [
        { name: 'Forge of the Kalpagni Lantern (2pc)', tier: 'BiS', note: '+6% SPD and +40% Break Effect vs Fire Weakness' },
        { name: 'Talia: Kingdom of Banditry (2pc)', tier: 'Great', note: '+36% Break Effect at >= 145 SPD' }
      ],
      mainStats: {
        body: ['ATK%'],
        feet: ['SPD'],
        sphere: ['ATK%'],
        rope: ['Break Effect%']
      },
      substats: ['Break Effect', 'SPD', 'ATK%'],
      skillPriority: ['Ultimate', 'Skill', 'Talent', 'Basic ATK'],
      statTargets: [
        { key: 'atk', label: 'ATK', unit: '', min: 2300, ideal: 2600, weight: 1.0, note: 'ATK above 1800 converts into Break Effect via passive' },
        { key: 'spd', label: 'SPD', unit: '', min: 140, ideal: 154, weight: 1.4 },
        { key: 'breakEffect', label: 'Break Effect', unit: '%', min: 180, ideal: 250, weight: 1.8 }
      ]
    },
    teams: [
      {
        name: 'Super Break Premium',
        type: 'Meta',
        members: ['Firefly', 'Fugue', 'Ruan Mei', 'Lingsha'],
        note: 'Maximum toughness shredding efficiency and AoE Super Break triggers.'
      },
      {
        name: 'Super Break F2P',
        type: 'F2P',
        members: ['Firefly', 'Harmony Trailblazer', 'Ruan Mei', 'Gallagher'],
        note: 'Iconic, high-floor core that is very easy to assemble.'
      }
    ]
  },
  {
    id: 'hsr-feixiao',
    enkaId: '1220',
    game: 'hsr',
    name: 'Feixiao',
    rarity: 5,
    element: 'Wind',
    role: 'The Hunt · Follow-Up DPS',
    metaTier: 'T0',
    prydwenSlug: 'feixiao',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'I Venture Forth to Hunt', tier: 'BiS', note: 'Signature 5★ — CRIT Rate + huge Ultimate DEF Ignore' },
        { name: 'Cruising in the Stellar Sea', tier: 'F2P', note: '5★ Herta Shop S5 — strong CRIT Rate baseline' },
        { name: 'Baptism of Pure Thought', tier: 'Great', note: '5★ CRIT DMG + DMG bonus' },
        { name: 'Swordplay', tier: 'Good', note: '4★ S5 strong for single-target' }
      ],
      sets: [
        { name: 'The Wind-Soaring Valorous (4pc)', tier: 'BiS', note: '+ATK, +CRIT Rate, and +36% Ultimate DMG' },
        { name: 'The Ashblazing Grand Duke (2pc) + Valorous (2pc)', tier: 'Good', note: 'Temporary 2+2 option' }
      ],
      secondarySets: [
        { name: 'Duran, Dynasty of Running Wolves (2pc)', tier: 'BiS', note: '+25% FUA DMG and +25% CRIT DMG' },
        { name: 'Inert Salsotto (2pc)', tier: 'Great', note: '+8% CRIT Rate + Ultimate/FUA DMG' }
      ],
      mainStats: {
        body: ['CRIT Rate', 'CRIT DMG'],
        feet: ['SPD', 'ATK%'],
        sphere: ['Wind DMG%', 'ATK%'],
        rope: ['ATK%']
      },
      substats: ['CRIT Rate', 'CRIT DMG', 'SPD', 'ATK%'],
      skillPriority: ['Ultimate', 'Talent', 'Skill', 'Basic ATK'],
      statTargets: [
        { key: 'atk', label: 'ATK', unit: '', min: 2700, ideal: 3100, weight: 1.1 },
        { key: 'spd', label: 'SPD', unit: '', min: 134, ideal: 143, weight: 1.1 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 80, ideal: 95, weight: 1.6 },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 130, ideal: 165, weight: 1.3 }
      ]
    },
    teams: [
      {
        name: 'FART Follow-Up Premium',
        type: 'Meta',
        members: ['Feixiao', 'Robin', 'Topaz & Numby', 'Aventurine'],
        note: 'High follow-up attack frequency charges Feixiao Ultimate nearly every turn.'
      },
      {
        name: 'Feixiao F2P Hunt',
        type: 'F2P',
        members: ['Feixiao', 'March 7th (Hunt)', 'Robin', 'Gallagher'],
        note: 'March 7th Hunt or Moze generate Flying Aureus stacks rapidly at zero cost.'
      }
    ]
  },
  {
    id: 'hsr-castorice',
    enkaId: '1407',
    game: 'hsr',
    name: 'Castorice',
    rarity: 5,
    element: 'Quantum',
    role: 'Remembrance · HP-Scaling DPS',
    metaTier: 'T0',
    prydwenSlug: 'castorice',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Make Farewells More Beautiful', tier: 'BiS', note: 'Signature 5★ — Max HP%, DEF Ignore, and Action Advance' },
        { name: 'Sweat Now, Cry Less', tier: 'Great', note: '4★ Battle Pass CRIT Rate + DMG%' },
        { name: 'Victory In a Blink', tier: 'F2P', note: '4★ Forgotten Hall — CRIT DMG and team DMG' }
      ],
      sets: [
        { name: 'Poet of Mourning Collapse (4pc)', tier: 'BiS', note: '+Quantum DMG and +32% CRIT Rate below 95 SPD' },
        { name: 'Longevous Disciple (4pc)', tier: 'Good', note: 'HP% + CRIT Rate alternative' }
      ],
      secondarySets: [
        { name: 'Bone Collection\'s Serene Demesne (2pc)', tier: 'BiS', note: '+12% Max HP and +28% CRIT DMG' },
        { name: 'Rutilant Arena (2pc)', tier: 'Good', note: 'Transitional only' }
      ],
      mainStats: {
        body: ['CRIT DMG', 'CRIT Rate', 'HP%'],
        feet: ['HP%'],
        sphere: ['HP%', 'Quantum DMG%'],
        rope: ['HP%']
      },
      substats: ['CRIT DMG', 'CRIT Rate', 'HP%', 'Flat HP'],
      skillPriority: ['Memosprite Skill', 'Ultimate', 'Talent', 'Skill'],
      statTargets: [
        { key: 'hp', label: 'HP', unit: '', min: 7500, ideal: 9000, weight: 1.5 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 52, ideal: 68, overcapAt: 72, overcapNote: '4pc Poet grants +32% CRIT Rate (keep SPD < 95): exceeding 68% out-of-combat overcaps!', weight: 1.4, note: '4pc Poet gives +32% in-combat CRIT Rate (keep SPD < 95)' },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 180, ideal: 225, weight: 1.5 }
      ]
    },
    teams: [
      {
        name: 'Castorice Hypercarry HP',
        type: 'Meta',
        members: ['Castorice', 'Tribbie', 'Remembrance Trailblazer', 'Hyacine'],
        note: 'High-volume HP drain and healing continuously recharge Netherwing.'
      },
      {
        name: 'Castorice Accessible',
        type: 'F2P',
        members: ['Castorice', 'Remembrance Trailblazer', 'Ruan Mei', 'Gallagher'],
        note: 'Gallagher on-hit heals sustain Castorice HP drain smoothly.'
      }
    ]
  },
  {
    id: 'hsr-the-herta',
    enkaId: '1401',
    game: 'hsr',
    name: 'The Herta',
    rarity: 5,
    element: 'Ice',
    role: 'Erudition · AoE & Blast DPS',
    metaTier: 'T0',
    prydwenSlug: 'the-herta',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Into the Unreachable Veil', tier: 'BiS', note: 'Signature 5★ — CRIT Rate, Skill/Ult DMG, and SP recovery' },
        { name: 'Today Is Another Peaceful Day', tier: 'Great', note: '4★ BP S5 — scales massively with Max Energy' },
        { name: 'Eternal Calculus', tier: 'F2P', note: '5★ Herta Shop S5 — great in multi-target content' }
      ],
      sets: [
        { name: 'Scholar Lost in Erudition (4pc)', tier: 'BiS', note: '+8% CRIT Rate and huge Skill + Ultimate boost' },
        { name: 'Hunter of Glacial Forest (4pc)', tier: 'Good', note: 'Classic Ice alternative' }
      ],
      secondarySets: [
        { name: 'Izumo Gensei and Takama Divine Realm (2pc)', tier: 'BiS', note: '+12% ATK and +12% CRIT Rate (requires 2nd Erudition)' },
        { name: 'Rutilant Arena (2pc)', tier: 'Great', note: '+8% CRIT Rate and +20% Skill DMG' }
      ],
      mainStats: {
        body: ['CRIT Rate', 'CRIT DMG'],
        feet: ['ATK%', 'SPD'],
        sphere: ['Ice DMG%', 'ATK%'],
        rope: ['ATK%']
      },
      substats: ['CRIT Rate', 'CRIT DMG', 'ATK%', 'SPD'],
      skillPriority: ['Skill', 'Talent', 'Ultimate', 'Basic ATK'],
      statTargets: [
        { key: 'atk', label: 'ATK', unit: '', min: 3000, ideal: 3500, weight: 1.1 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 75, ideal: 90, weight: 1.6 },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 130, ideal: 165, weight: 1.4 },
        { key: 'spd', label: 'SPD', unit: '', min: 100, ideal: 134, weight: 0.6 }
      ]
    },
    teams: [
      {
        name: 'Dual Erudition Endgame',
        type: 'Meta',
        members: ['The Herta', 'Jade', 'Tribbie', 'Lingsha'],
        note: 'Rapid Interpretation stack generation and devastating AoE in MoC & Pure Fiction.'
      },
      {
        name: 'The Herta F2P',
        type: 'F2P',
        members: ['The Herta', 'Serval', 'Remembrance Trailblazer', 'Gallagher'],
        note: 'Passkey Serval acts as an ultra-fast Ultimate battery for The Herta.'
      }
    ]
  },
  {
    id: 'hsr-sunday',
    enkaId: '1313',
    game: 'hsr',
    name: 'Sunday',
    rarity: 5,
    element: 'Imaginary',
    role: 'Harmony · Action Advance Support',
    metaTier: 'T0',
    prydwenSlug: 'sunday',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'A Grounded Ascent', tier: 'BiS', note: 'Signature 5★ — SP-positive, Energy, and +45% DMG' },
        { name: 'But the Battle Isn\'t Over', tier: 'Great', note: 'Standard 5★ — ERR + SP + DMG bonus' },
        { name: 'Past and Future', tier: 'F2P', note: '4★ Forgotten Hall S5 — +32% DMG to advanced ally' }
      ],
      sets: [
        { name: 'Sacerdos\' Relived Ordeal (4pc)', tier: 'BiS', note: '+6% SPD and up to +36% CRIT DMG on target' },
        { name: 'Messenger Traversing Hackerspace (4pc)', tier: 'Good', note: 'SPD alternative' }
      ],
      secondarySets: [
        { name: 'Lushaka, the Sunken Seas (2pc)', tier: 'BiS', note: '+5% ERR and +12% ATK to Slot 1 ally' },
        { name: 'Broken Keel (2pc)', tier: 'Great', note: '+10% team CRIT DMG (requires 30% Eff RES)' }
      ],
      mainStats: {
        body: ['CRIT DMG'],
        feet: ['SPD'],
        sphere: ['HP%', 'DEF%'],
        rope: ['Energy Regen Rate%']
      },
      substats: ['SPD (-1 DPS tuning or 160+)', 'CRIT DMG', 'Effect RES', 'HP%/DEF%'],
      skillPriority: ['Ultimate', 'Skill', 'Talent', 'Basic ATK'],
      statTargets: [
        { key: 'spd', label: 'SPD', unit: '', min: 133.4, ideal: 135, weight: 1.6 },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 180, ideal: 220, weight: 1.5 },
        { key: 'energyRegen', label: 'Energy Regen Rate', unit: '%', min: 119.4, ideal: 124.4, weight: 1.3 },
        { key: 'hp', label: 'HP', unit: '', min: 3500, ideal: 4200, weight: 0.7 }
      ]
    },
    teams: [
      {
        name: 'Summon / Hypercarry Core',
        type: 'Meta',
        members: ['Aglaea', 'Sunday', 'Robin', 'Huohuo'],
        note: 'Advances both the DPS and their Memosprite/Summon with massive CRIT and Energy buffs.'
      }
    ]
  },
  {
    id: 'hsr-robin',
    enkaId: '1309',
    game: 'hsr',
    name: 'Robin',
    rarity: 5,
    element: 'Physical',
    role: 'Harmony · Team-Wide Buffer',
    metaTier: 'T0',
    prydwenSlug: 'robin',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Flowing Nightglow', tier: 'BiS', note: 'Signature 5★ — Energy Regen, ATK%, and team DMG' },
        { name: 'For Tomorrow\'s Journey', tier: 'F2P', note: 'Event 4★ S5 — huge ATK% and DMG' },
        { name: 'Poised to Bloom', tier: 'Great', note: '4★ ATK% and CRIT DMG in same-Path teams' }
      ],
      sets: [
        { name: 'Musketeer (2pc) + Prisoner (2pc)', tier: 'BiS', note: '+24% raw ATK to maximize Ultimate buff' },
        { name: 'Messenger (2pc) + Musketeer (2pc)', tier: 'Great', note: 'Helps reach 120+ SPD' }
      ],
      secondarySets: [
        { name: 'Sprightly Vonwacq (2pc)', tier: 'BiS', note: '+5% ERR + 40% Turn 1 Action Advance' },
        { name: 'Lushaka, the Sunken Seas (2pc)', tier: 'Great', note: '+5% ERR + 12% ATK to Carry' }
      ],
      mainStats: {
        body: ['ATK%'],
        feet: ['ATK%'],
        sphere: ['ATK%', 'Physical DMG%'],
        rope: ['Energy Regen Rate%']
      },
      substats: ['ATK%', 'SPD (up to 120+)', 'HP%/DEF%', 'Flat ATK'],
      skillPriority: ['Ultimate', 'Skill', 'Talent', 'Basic ATK'],
      statTargets: [
        { key: 'atk', label: 'ATK', unit: '', min: 3800, ideal: 4400, weight: 1.8 },
        { key: 'spd', label: 'SPD', unit: '', min: 120, ideal: 124, weight: 1.1 },
        { key: 'energyRegen', label: 'Energy Regen Rate', unit: '%', min: 119.4, ideal: 124.4, weight: 1.5 }
      ]
    },
    teams: [
      {
        name: 'Follow-Up / Dual DPS Core',
        type: 'Meta',
        members: ['Feixiao', 'Robin', 'Topaz & Numby', 'Aventurine'],
        note: 'High team attack frequency rapidly regenerates Energy and procs Concerto damage.'
      }
    ]
  },
  {
    id: 'hsr-aventurine',
    enkaId: '1304',
    game: 'hsr',
    name: 'Aventurine',
    rarity: 5,
    element: 'Imaginary',
    role: 'Preservation · Shielder & Sub-DPS',
    metaTier: 'T0',
    prydwenSlug: 'aventurine',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Inherently Unjust Destiny', tier: 'BiS', note: 'Signature 5★ — DEF%, CRIT DMG + vulnerability debuff' },
        { name: 'Moment of Victory', tier: 'Great', note: 'Standard 5★ — massive base DEF and aggro' },
        { name: 'Concert for Two', tier: 'F2P', note: '4★ DEF% and DMG bonus' },
        { name: 'Trend of the Universal Market', tier: 'Good', note: '4★ great in Acheron teams for Burn debuffs' }
      ],
      sets: [
        { name: 'Knight of Purity Palace (4pc)', tier: 'BiS', note: '+15% DEF and +20% Shield absorption' },
        { name: 'Pioneer Diver of Dead Waters (4pc)', tier: 'Great', note: 'Sub-DPS option if you still hit 4000 DEF' }
      ],
      secondarySets: [
        { name: 'Broken Keel (2pc)', tier: 'BiS', note: '+10% Effect RES and +10% team CRIT DMG' },
        { name: 'Duran, Dynasty of Running Wolves (2pc)', tier: 'Great', note: 'Sub-DPS option in Follow-Up teams' }
      ],
      mainStats: {
        body: ['DEF%', 'CRIT DMG'],
        feet: ['SPD', 'DEF%'],
        sphere: ['DEF%', 'Imaginary DMG%'],
        rope: ['DEF%']
      },
      substats: ['DEF% (up to 4000 cap)', 'SPD', 'CRIT DMG', 'CRIT Rate', 'Effect RES'],
      skillPriority: ['Skill', 'Talent', 'Ultimate', 'Basic ATK'],
      statTargets: [
        { key: 'def', label: 'DEF', unit: '', min: 4000, ideal: 4400, weight: 1.8, note: '4000 DEF unlocks the full +48% CRIT Rate passive' },
        { key: 'spd', label: 'SPD', unit: '', min: 134, ideal: 143, weight: 1.1 },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 90, ideal: 135, weight: 0.7 }
      ]
    },
    teams: [
      {
        name: 'Universal Sustain',
        type: 'Meta',
        members: ['Feixiao', 'Robin', 'Topaz & Numby', 'Aventurine'],
        note: 'Nearly unbreakable refreshable shields while remaining fully SP-positive.'
      }
    ]
  },
  {
    id: 'hsr-ruan-mei',
    enkaId: '1303',
    game: 'hsr',
    name: 'Ruan Mei',
    rarity: 5,
    element: 'Ice',
    role: 'Harmony · Break & Universal Support',
    metaTier: 'T0.5',
    prydwenSlug: 'ruan-mei',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Past Self in Mirror', tier: 'BiS', note: 'Signature 5★ — +60% Break Effect, SP, and Energy' },
        { name: 'Memories of the Past', tier: 'Great', note: '4★ S5 — Break Effect + Energy for 3-turn Ult' },
        { name: 'Meshing Cogs', tier: 'F2P', note: '3★ S5 — guarantees consistent 3-turn Ultimate' }
      ],
      sets: [
        { name: 'Watchmaker, Master of Dream Machinations (4pc)', tier: 'BiS', note: '+30% team Break Effect on Ultimate' },
        { name: 'Messenger Traversing Hackerspace (4pc)', tier: 'Great', note: 'Great in non-Break teams' }
      ],
      secondarySets: [
        { name: 'Sprightly Vonwacq (2pc)', tier: 'BiS', note: '+5% ERR and instant Turn 1 action' },
        { name: 'Talia: Kingdom of Banditry (2pc)', tier: 'Great', note: 'Helps reach 160% Break Effect' }
      ],
      mainStats: {
        body: ['HP%', 'DEF%'],
        feet: ['SPD'],
        sphere: ['HP%', 'DEF%'],
        rope: ['Energy Regen Rate%']
      },
      substats: ['Break Effect (160% out-of-combat)', 'SPD', 'HP%/DEF%', 'Effect RES'],
      skillPriority: ['Ultimate', 'Skill', 'Talent', 'Basic ATK'],
      statTargets: [
        { key: 'breakEffect', label: 'Break Effect', unit: '%', min: 160, ideal: 180, weight: 1.8, note: '160% out-of-combat hits the 180% combat cap with her trace' },
        { key: 'spd', label: 'SPD', unit: '', min: 134, ideal: 160, weight: 1.3 },
        { key: 'energyRegen', label: 'Energy Regen Rate', unit: '%', min: 119.4, ideal: 124.4, weight: 1.4 }
      ]
    },
    teams: [
      {
        name: 'Break / Dual-DPS Core',
        type: 'Meta',
        members: ['Firefly', 'Harmony Trailblazer', 'Ruan Mei', 'Gallagher'],
        note: '+50% Weakness Break Efficiency and +25% All-Type RES PEN make her a staple.'
      }
    ]
  },
  {
    id: 'hsr-tribbie',
    enkaId: '1403',
    game: 'hsr',
    name: 'Tribbie',
    rarity: 5,
    element: 'Quantum',
    role: 'Harmony · RES PEN Buffer & Sub-DPS',
    metaTier: 'T0',
    prydwenSlug: 'tribbie',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'If Time Were a Flower', tier: 'BiS', note: 'Signature 5★ — CRIT DMG, Energy, and team buffs' },
        { name: 'Dance! Dance! Dance!', tier: 'Great', note: '4★ S5 — team Action Advance via Ult spam' },
        { name: 'Meshing Cogs', tier: 'F2P', note: '3★ S5 for fast rotations' }
      ],
      sets: [
        { name: 'Poet of Mourning Collapse (4pc)', tier: 'BiS', note: '+32% free CRIT Rate below 95 SPD' },
        { name: 'Eagle of Twilight Line (4pc)', tier: 'Great', note: 'Fast DDD build' }
      ],
      secondarySets: [
        { name: 'Bone Collection\'s Serene Demesne (2pc)', tier: 'BiS', note: '+12% HP and +28% CRIT DMG' },
        { name: 'Lushaka, the Sunken Seas (2pc)', tier: 'Great', note: '+5% ERR for fast support builds' }
      ],
      mainStats: {
        body: ['CRIT DMG', 'CRIT Rate'],
        feet: ['HP%', 'SPD'],
        sphere: ['HP%', 'Quantum DMG%'],
        rope: ['Energy Regen Rate%', 'HP%']
      },
      substats: ['CRIT Rate', 'CRIT DMG', 'HP%'],
      skillPriority: ['Skill', 'Ultimate', 'Talent', 'Basic ATK'],
      statTargets: [
        { key: 'hp', label: 'HP', unit: '', min: 5200, ideal: 6500, weight: 1.4 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 55, ideal: 68, overcapAt: 72, overcapNote: '4pc Poet adds +32% CRIT Rate (keep SPD < 95): exceeding 68% overcaps!', weight: 1.3, note: '4pc Poet grants +32% CRIT Rate (keep SPD < 95)' },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 140, ideal: 185, weight: 1.3 },
        { key: 'energyRegen', label: 'Energy Regen Rate', unit: '%', min: 119.4, ideal: 119.4, weight: 1.0 }
      ]
    },
    teams: [
      {
        name: 'AoE / HP Carry Support',
        type: 'Meta',
        members: ['The Herta', 'Jade', 'Tribbie', 'Lingsha'],
        note: 'All-Type RES PEN + Vulnerability + continuous follow-ups on every ally Ultimate.'
      }
    ]
  },
  {
    id: 'hsr-gallagher',
    enkaId: '1301',
    game: 'hsr',
    name: 'Gallagher',
    rarity: 4,
    element: 'Fire',
    role: 'Abundance · Break Healer & SP Printer',
    metaTier: 'T0.5',
    prydwenSlug: 'gallagher',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Quid Pro Quo', tier: 'BiS', note: '4★ Forgotten Hall S5 — incredible team Energy battery' },
        { name: 'What Is Real?', tier: 'F2P', note: '4★ Forgotten Hall S5 — Break Effect + self-heal' },
        { name: 'Multiplication', tier: 'Great', note: '3★ S5 — turns Gallagher into an SP-printing machine' }
      ],
      sets: [
        { name: 'Messenger (2pc) + Sacerdos (2pc)', tier: 'BiS', note: '+12% SPD to print SP and turns' },
        { name: 'Thief of Shooting Meteor (4pc)', tier: 'Great', note: 'Maximizes Break Effect and Energy regen' }
      ],
      secondarySets: [
        { name: 'Forge of the Kalpagni Lantern (2pc)', tier: 'BiS', note: '+6% SPD and +40% Break Effect' },
        { name: 'Broken Keel (2pc)', tier: 'Great', note: 'Team CRIT DMG utility for CRIT carries' }
      ],
      mainStats: {
        body: ['Outgoing Healing%'],
        feet: ['SPD'],
        sphere: ['HP%', 'DEF%'],
        rope: ['Energy Regen Rate%', 'Break Effect%']
      },
      substats: ['SPD (160+ ideal)', 'Break Effect (up to 150%)', 'Effect RES', 'HP%'],
      skillPriority: ['Talent', 'Skill', 'Ultimate', 'Basic ATK'],
      statTargets: [
        { key: 'spd', label: 'SPD', unit: '', min: 145, ideal: 160, weight: 1.7 },
        { key: 'breakEffect', label: 'Break Effect', unit: '%', min: 100, ideal: 150, weight: 1.4 },
        { key: 'energyRegen', label: 'Energy Regen Rate', unit: '%', min: 119.4, ideal: 119.4, weight: 1.1 }
      ]
    },
    teams: [
      {
        name: 'Universal F2P Sustain',
        type: 'F2P',
        members: ['Firefly', 'Harmony Trailblazer', 'Ruan Mei', 'Gallagher'],
        note: 'Best 4★ sustain in the game: prints SP, heals heavily, and contributes huge Break.'
      }
    ]
  },
  {
    id: 'hsr-kafka',
    enkaId: '1005',
    game: 'hsr',
    name: 'Kafka',
    rarity: 5,
    element: 'Lightning',
    role: 'Nihility · DoT Enabler & DPS',
    metaTier: 'T1',
    prydwenSlug: 'kafka',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Patience Is All You Need', tier: 'BiS', note: 'Signature 5★ — +SPD, DMG%, and extra Erode DoT' },
        { name: 'Good Night and Sleep Well', tier: 'Great', note: '4★ S5 strong in DoT teams' },
        { name: 'Fermata', tier: 'F2P', note: '4★ Forgotten Hall S5' }
      ],
      sets: [
        { name: 'Prisoner in Deep Confinement (4pc)', tier: 'BiS', note: '+12% ATK and up to 18% DEF Ignore with 3 DoTs' }
      ],
      secondarySets: [
        { name: 'Firmament Frontline: Glamoth (2pc)', tier: 'BiS', note: '+12% ATK and +18% DMG at 160 SPD' },
        { name: 'Space Sealing Station (2pc)', tier: 'Great', note: 'Simple +24% ATK' }
      ],
      mainStats: {
        body: ['ATK%'],
        feet: ['SPD'],
        sphere: ['Lightning DMG%', 'ATK%'],
        rope: ['ATK%']
      },
      substats: ['SPD', 'ATK%', 'Effect Hit Rate (29%)', 'Break Effect'],
      skillPriority: ['Ultimate', 'Skill', 'Talent', 'Basic ATK'],
      statTargets: [
        { key: 'atk', label: 'ATK', unit: '', min: 3600, ideal: 4200, weight: 1.7 },
        { key: 'spd', label: 'SPD', unit: '', min: 136, ideal: 160, weight: 1.5 },
        { key: 'effectHitRate', label: 'Effect Hit Rate', unit: '%', min: 28, ideal: 30, weight: 1.0 }
      ]
    },
    teams: [
      {
        name: 'DoT Premium',
        type: 'Meta',
        members: ['Kafka', 'Black Swan', 'Robin', 'Huohuo'],
        note: 'Continuously detonates Arcana and Shock at high speed.'
      }
    ]
  },

  // =========================================================================
  // ZENLESS ZONE ZERO (23 curated agents)
  // =========================================================================
  {
    id: 'zzz-miyabi',
    enkaId: '1091',
    game: 'zzz',
    name: 'Hoshimi Miyabi',
    rarity: 5,
    element: 'Frost',
    role: 'Anomaly · Crit-Anomaly Hypercarry',
    metaTier: 'T0',
    prydwenSlug: 'miyabi',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Hailstorm Shrine', tier: 'BiS', note: 'Signature S-Rank — CRIT Rate, +50% CRIT DMG, and Ice DMG' },
        { name: 'Fusion Compiler', tier: 'Great', note: 'Standard S-Rank — PEN Ratio + ATK/AP' },
        { name: 'Electro-Lip Gloss', tier: 'Great', note: 'A-Rank BP — ATK% and DMG vs Anomaly enemies' },
        { name: 'Weeping Gemini', tier: 'F2P', note: 'Craftable A-Rank S5 — stacking Anomaly Proficiency' }
      ],
      sets: [
        { name: 'Branch & Blade Song (4pc)', tier: 'BiS', note: '+CRIT DMG, +12% CRIT Rate, and +30% CRIT DMG on Freeze/Shatter' }
      ],
      secondarySets: [
        { name: 'Woodpecker Electro (2pc)', tier: 'BiS', note: '+8% CRIT Rate to hit her 80% passive cap' },
        { name: 'Polar Metal (2pc)', tier: 'Great', note: '+10% Ice DMG once you already reach 80% CRIT Rate' }
      ],
      mainStats: {
        disc4: ['CRIT Rate%', 'CRIT DMG%'],
        disc5: ['Ice DMG%', 'ATK%', 'PEN Ratio%'],
        disc6: ['ATK%', 'Anomaly Mastery%']
      },
      substats: ['CRIT Rate (up to 80%)', 'CRIT DMG', 'ATK%', 'Anomaly Proficiency'],
      skillPriority: ['Core Skill', 'Basic Attack', 'Ultimate', 'Special Attack'],
      statTargets: [
        { key: 'atk', label: 'ATK', unit: '', min: 2700, ideal: 3200, weight: 1.3 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 72, ideal: 80, overcapAt: 88, overcapNote: 'Miyabi passive caps at 80% CRIT Rate and 4pc Branch & Blade adds +12% in combat!', weight: 1.8, note: '80% CRIT Rate passive cap (+12% extra from 4pc Branch & Blade)' },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 120, ideal: 165, weight: 1.5 },
        { key: 'anomalyProficiency', label: 'Anomaly Proficiency', unit: '', min: 230, ideal: 280, weight: 0.9 }
      ]
    },
    teams: [
      {
        name: 'Miyabi Disorder Premium',
        type: 'Meta',
        members: ['Hoshimi Miyabi', 'Tsukishiro Yanagi', 'Astra Yao'],
        note: 'Bangboo: Agent Gulliver / Sharkboo. Yanagi triggers instant Disorders to recharge Fallen Frost.'
      },
      {
        name: 'Miyabi Mono-Ice F2P',
        type: 'F2P',
        members: ['Hoshimi Miyabi', 'Von Lycaon', 'Soukaku'],
        note: 'Bangboo: Sharkboo. Strong Ice RES shred and Soukaku ATK buff.'
      }
    ]
  },
  {
    id: 'zzz-astra-yao',
    enkaId: '1311',
    game: 'zzz',
    name: 'Astra Yao',
    rarity: 5,
    element: 'Ether',
    role: 'Support · Quick Assist & ATK Buffer',
    metaTier: 'T0',
    prydwenSlug: 'astra-yao',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Elegant Vanity', tier: 'BiS', note: 'Signature S-Rank — ATK%, Energy on Quick Assist, and team DMG' },
        { name: 'Kaboom the Cannon', tier: 'Great', note: 'A-Rank — Energy Regen + team ATK buff' },
        { name: 'Bashful Demon', tier: 'F2P', note: 'A-Rank — helps hit her 3429 ATK cap' }
      ],
      sets: [
        { name: 'Astral Voice (4pc)', tier: 'BiS', note: '+10% ATK and up to +24% DMG on Quick Assist entry' }
      ],
      secondarySets: [
        { name: 'Swing Jazz (2pc)', tier: 'BiS', note: '+20% Energy Regen to sustain Idyllic Cadenza' },
        { name: 'Hormone Punk (2pc)', tier: 'Great', note: '+10% ATK if struggling to reach 3429 ATK' }
      ],
      mainStats: {
        disc4: ['ATK%'],
        disc5: ['ATK%'],
        disc6: ['Energy Regen%', 'ATK%']
      },
      substats: ['ATK% (up to 3429 ATK cap)', 'Flat ATK', 'CRIT Rate/DMG'],
      skillPriority: ['Core Skill', 'Special Attack', 'Ultimate', 'Assist'],
      statTargets: [
        { key: 'atk', label: 'ATK', unit: '', min: 3100, ideal: 3429, weight: 2.0, note: '3429 ATK maxes out her Core ATK buff' },
        { key: 'energyRegen', label: 'Energy Regen', unit: '', min: 2.4, ideal: 3.1, weight: 1.4 }
      ]
    },
    teams: [
      {
        name: 'Universal Hypercarry Support',
        type: 'Meta',
        members: ['Evelyn', 'Lighter', 'Astra Yao'],
        note: 'Bangboo: Snap / Knightboo. Premier universal support for nearly any Attack or Disorder team.'
      }
    ]
  },
  {
    id: 'zzz-evelyn',
    enkaId: '1321',
    game: 'zzz',
    name: 'Evelyn',
    rarity: 5,
    element: 'Fire',
    role: 'Attack · Chain Attack DPS',
    metaTier: 'T0.5',
    prydwenSlug: 'evelyn',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Heartstring Nocturne', tier: 'BiS', note: 'Signature S-Rank — CRIT Rate, +50% CRIT DMG, and Fire RES Ignore' },
        { name: 'The Brimstone', tier: 'Great', note: 'Standard S-Rank — massive ATK%' },
        { name: 'Marcato Desire', tier: 'F2P', note: 'Event A-Rank — CRIT Rate + ATK%' },
        { name: 'Starlight Engine', tier: 'F2P', note: 'Craftable A-Rank S5 — great with Quick Assists' }
      ],
      sets: [
        { name: 'Hormone Punk (4pc)', tier: 'BiS', note: '+25% ATK during Burst/Stun windows' },
        { name: 'Woodpecker Electro (4pc)', tier: 'Great', note: 'More consistent for extended on-field play' }
      ],
      secondarySets: [
        { name: 'Branch & Blade Song (2pc)', tier: 'BiS', note: '+16% CRIT DMG' },
        { name: 'Inferno Metal (2pc)', tier: 'Great', note: '+10% Fire DMG' }
      ],
      mainStats: {
        disc4: ['CRIT DMG%', 'CRIT Rate%'],
        disc5: ['Fire DMG%', 'PEN Ratio%', 'ATK%'],
        disc6: ['ATK%']
      },
      substats: ['CRIT Rate (cap 75% out-of-combat)', 'CRIT DMG', 'ATK%', 'PEN'],
      skillPriority: ['Core Skill', 'Chain Attack', 'Basic Attack', 'Special Attack'],
      statTargets: [
        { key: 'atk', label: 'ATK', unit: '', min: 2700, ideal: 3100, weight: 1.2 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 65, ideal: 75, overcapAt: 78, overcapNote: 'Evelyn Core Passive grants +25% CRIT Rate in combat: exceeding 75% out-of-combat overcaps!', weight: 1.7, note: 'Core Passive grants +25% in-combat CRIT Rate (75% stat-sheet cap)' },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 145, ideal: 185, weight: 1.6 }
      ]
    },
    teams: [
      {
        name: 'Evelyn Premium Chain',
        type: 'Meta',
        members: ['Evelyn', 'Lighter', 'Astra Yao'],
        note: 'Bangboo: Snap / Rocketboo. Multiple Chain Attacks inside Lighter extended Stun windows.'
      },
      {
        name: 'Evelyn F2P Fire',
        type: 'F2P',
        members: ['Evelyn', 'Koleda', 'Lucy'],
        note: 'Bangboo: Rocketboo. Koleda directly buffs Chain Attack DMG.'
      }
    ]
  },
  {
    id: 'zzz-yanagi',
    enkaId: '1221',
    game: 'zzz',
    name: 'Tsukishiro Yanagi',
    rarity: 5,
    element: 'Electric',
    role: 'Anomaly · Polarity Disorder DPS',
    metaTier: 'T0.5',
    prydwenSlug: 'yanagi',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Timeweaver', tier: 'BiS', note: 'Signature S-Rank — AP, Electric buildup, and +25% Disorder DMG' },
        { name: 'Fusion Compiler', tier: 'Great', note: 'Standard S-Rank — PEN Ratio and AP' },
        { name: 'Electro-Lip Gloss', tier: 'Great', note: 'A-Rank BP' },
        { name: 'Weeping Gemini', tier: 'F2P', note: 'Craftable A-Rank S5' }
      ],
      sets: [
        { name: 'Chaos Jazz (4pc)', tier: 'BiS', note: '+30 AP, +15% Electric DMG, and EX Special boost' },
        { name: 'Thunder Metal (4pc)', tier: 'Great', note: 'Very strong in Mono-Electric teams' }
      ],
      secondarySets: [
        { name: 'Freedom Blues (2pc)', tier: 'BiS', note: '+30 Anomaly Proficiency' },
        { name: 'Puffer Electro (2pc)', tier: 'Great', note: '+8% PEN Ratio' }
      ],
      mainStats: {
        disc4: ['Anomaly Proficiency'],
        disc5: ['Electric DMG%', 'PEN Ratio%', 'ATK%'],
        disc6: ['Anomaly Mastery%', 'ATK%']
      },
      substats: ['Anomaly Proficiency', 'ATK%', 'PEN'],
      skillPriority: ['Core Skill', 'Special Attack', 'Ultimate', 'Basic Attack'],
      statTargets: [
        { key: 'atk', label: 'ATK', unit: '', min: 2600, ideal: 3100, weight: 1.3 },
        { key: 'anomalyProficiency', label: 'Anomaly Proficiency', unit: '', min: 350, ideal: 420, weight: 1.9 },
        { key: 'anomalyMastery', label: 'Anomaly Mastery', unit: '', min: 148, ideal: 192, weight: 1.1 }
      ]
    },
    teams: [
      {
        name: 'Yanagi Burnice Disorder',
        type: 'Meta',
        members: ['Tsukishiro Yanagi', 'Burnice', 'Caesar King'],
        note: 'Bangboo: Plugboo / Red Moccus. Non-stop Polarity Disorder explosions.'
      }
    ]
  },
  {
    id: 'zzz-burnice',
    enkaId: '1171',
    game: 'zzz',
    name: 'Burnice',
    rarity: 5,
    element: 'Fire',
    role: 'Anomaly · Off-Field Fire Sub-DPS',
    metaTier: 'T0.5',
    prydwenSlug: 'burnice',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Flamemaker Shaker', tier: 'BiS', note: 'Signature S-Rank — off-field Energy + DMG stacks and AP' },
        { name: 'Electro-Lip Gloss', tier: 'Great', note: 'A-Rank BP — AP and ATK%' },
        { name: 'Weeping Gemini', tier: 'F2P', note: 'Craftable A-Rank S5' }
      ],
      sets: [
        { name: 'Chaos Jazz (4pc)', tier: 'BiS', note: '+30 AP, +15% Fire DMG, and off-field EX/Assist boost' }
      ],
      secondarySets: [
        { name: 'Freedom Blues (2pc)', tier: 'BiS', note: '+30 Anomaly Proficiency' },
        { name: 'Swing Jazz (2pc)', tier: 'Great', note: '+20% Energy Regen if using non-Energy W-Engine' }
      ],
      mainStats: {
        disc4: ['Anomaly Proficiency'],
        disc5: ['Fire DMG%', 'ATK%'],
        disc6: ['Anomaly Mastery%', 'Energy Regen%']
      },
      substats: ['Anomaly Proficiency (300+ min)', 'ATK%', 'PEN'],
      skillPriority: ['Core Skill', 'Special Attack', 'Ultimate', 'Basic Attack'],
      statTargets: [
        { key: 'atk', label: 'ATK', unit: '', min: 2500, ideal: 2950, weight: 1.2 },
        { key: 'anomalyProficiency', label: 'Anomaly Proficiency', unit: '', min: 320, ideal: 400, weight: 1.9 },
        { key: 'anomalyMastery', label: 'Anomaly Mastery', unit: '', min: 140, ideal: 185, weight: 1.0 }
      ]
    },
    teams: [
      {
        name: 'Jane + Burnice Disorder',
        type: 'Meta',
        members: ['Jane Doe', 'Burnice', 'Caesar King'],
        note: 'Bangboo: Red Moccus / Officer Cui. Constant off-field Burn fuels Assault + Disorder.'
      }
    ]
  },
  {
    id: 'zzz-jane-doe',
    enkaId: '1261',
    game: 'zzz',
    name: 'Jane Doe',
    rarity: 5,
    element: 'Physical',
    role: 'Anomaly · Assault Hypercarry',
    metaTier: 'T0.5',
    prydwenSlug: 'jane-doe',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Sharpened Stinger', tier: 'BiS', note: 'Signature S-Rank — +90 AP, Physical DMG, and Anomaly Buildup' },
        { name: 'Electro-Lip Gloss', tier: 'Great', note: 'A-Rank BP S5' },
        { name: 'Weeping Gemini', tier: 'F2P', note: 'Craftable A-Rank S5' }
      ],
      sets: [
        { name: 'Fanged Metal (4pc)', tier: 'BiS', note: '+10% Physical DMG and +35% DMG after Assault' }
      ],
      secondarySets: [
        { name: 'Freedom Blues (2pc)', tier: 'BiS', note: '+30 AP to reach her 420 AP Core Skill cap' },
        { name: 'Chaos Jazz (2pc)', tier: 'BiS', note: '+30 AP (identical to Freedom Blues)' }
      ],
      mainStats: {
        disc4: ['Anomaly Proficiency'],
        disc5: ['Physical DMG%', 'ATK%'],
        disc6: ['Anomaly Mastery%']
      },
      substats: ['Anomaly Proficiency (420 cap)', 'ATK%', 'PEN'],
      skillPriority: ['Core Skill', 'Basic Attack', 'Dodge', 'Ultimate'],
      statTargets: [
        { key: 'atk', label: 'ATK', unit: '', min: 2400, ideal: 2800, weight: 1.2 },
        { key: 'anomalyProficiency', label: 'Anomaly Proficiency', unit: '', min: 375, ideal: 420, weight: 2.0, note: '420 AP guarantees 100% CRIT rate on Assault procs' },
        { key: 'anomalyMastery', label: 'Anomaly Mastery', unit: '', min: 170, ideal: 192, weight: 1.2 }
      ]
    },
    teams: [
      {
        name: 'Jane + Vivian Ether Disorder',
        type: 'Meta',
        members: ['Jane Doe', 'Vivian', 'Astra Yao'],
        note: 'Bangboo: Robin / Officer Cui. Vivian supercharges Jane Assault procs with off-field Abloom.'
      },
      {
        name: 'Jane + Burnice Disorder',
        type: 'Meta',
        members: ['Jane Doe', 'Burnice', 'Caesar King'],
        note: 'Bangboo: Red Moccus / Officer Cui. Constant off-field Burn + anti-interrupt shield and +1000 ATK.'
      },
      {
        name: 'Jane Hypercarry F2P',
        type: 'F2P',
        members: ['Jane Doe', 'Seth', 'Lucy'],
        note: 'Bangboo: Officer Cui. Seth gives +100 AP and a shield; Lucy supplies quick +600 ATK.'
      }
    ]
  },
  {
    id: 'zzz-caesar',
    enkaId: '1071',
    game: 'zzz',
    name: 'Caesar King',
    rarity: 5,
    element: 'Physical',
    role: 'Defense · Shield, +1000 ATK Buffer & Stunner',
    metaTier: 'T0',
    prydwenSlug: 'caesar',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Tusks of Fury', tier: 'BiS', note: 'Signature S-Rank — Impact, +30% Shield, and team DMG/Daze' },
        { name: 'Original Transmorpher', tier: 'F2P', note: 'Craftable A-Rank (or any Stun W-Engine with Impact%)' },
        { name: 'Peacekeeper - Specialized', tier: 'Good', note: 'A-Rank Defense Energy Regen' }
      ],
      sets: [
        { name: 'Proto Punk (4pc)', tier: 'BiS', note: '+15% Shield and +15% Team DMG on Defensive Assist' }
      ],
      secondarySets: [
        { name: 'Shockstar Disco (2pc)', tier: 'BiS', note: '+6% Impact (directly scales Caesar shield)' },
        { name: 'Swing Jazz (2pc)', tier: 'Great', note: '+20% Energy Regen' }
      ],
      mainStats: {
        disc4: ['ATK%', 'CRIT Rate%', 'Anomaly Proficiency'],
        disc5: ['Physical DMG%', 'ATK%'],
        disc6: ['Impact%']
      },
      substats: ['ATK%', 'CRIT Rate', 'CRIT DMG', 'Anomaly Proficiency'],
      skillPriority: ['Core Skill', 'Special Attack', 'Assist', 'Ultimate'],
      statTargets: [
        { key: 'impact', label: 'Impact', unit: '', min: 155, ideal: 185, weight: 2.0, note: 'Caesar shield scales directly off Base Impact' },
        { key: 'atk', label: 'ATK', unit: '', min: 2000, ideal: 2400, weight: 0.9 }
      ]
    },
    teams: [
      {
        name: 'Flex Shield & Buffer',
        type: 'Meta',
        members: ['Jane Doe', 'Burnice', 'Caesar King'],
        note: 'Bangboo: Red Moccus. Anti-interrupt shield + 1000 ATK + 25% enemy vulnerability.'
      }
    ]
  },
  {
    id: 'zzz-lighter',
    enkaId: '1161',
    game: 'zzz',
    name: 'Lighter',
    rarity: 5,
    element: 'Fire',
    role: 'Stun · Ice & Fire Buffer',
    metaTier: 'T0',
    prydwenSlug: 'lighter',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Blazing Laurel', tier: 'BiS', note: 'Signature S-Rank — Impact + +30% Fire/Ice CRIT DMG' },
        { name: 'Hellfire Gears', tier: 'Great', note: 'Standard S-Rank — Impact and off-field Energy' },
        { name: 'Steam Oven', tier: 'F2P', note: 'Craftable A-Rank S5 — Energy + Impact bonus' }
      ],
      sets: [
        { name: 'Shockstar Disco (4pc)', tier: 'BiS', note: '+6% Impact and +20% Basic Attack Daze' },
        { name: 'Proto Punk (4pc)', tier: 'Great', note: 'Great if no other teammate runs Proto Punk' }
      ],
      secondarySets: [
        { name: 'Swing Jazz (2pc)', tier: 'BiS', note: '+20% Energy Regen' },
        { name: 'Inferno Metal (2pc)', tier: 'Great', note: '+10% Fire DMG' }
      ],
      mainStats: {
        disc4: ['CRIT Rate%', 'ATK%'],
        disc5: ['Fire DMG%', 'ATK%'],
        disc6: ['Impact%']
      },
      substats: ['CRIT Rate', 'CRIT DMG', 'ATK%'],
      skillPriority: ['Core Skill', 'Basic Attack', 'Special Attack', 'Ultimate'],
      statTargets: [
        { key: 'impact', label: 'Impact', unit: '', min: 170, ideal: 194, weight: 2.0 },
        { key: 'atk', label: 'ATK', unit: '', min: 2100, ideal: 2500, weight: 0.9 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 45, ideal: 65, weight: 0.8 }
      ]
    },
    teams: [
      {
        name: 'Fire / Ice Stun Core',
        type: 'Meta',
        members: ['Evelyn', 'Lighter', 'Astra Yao'],
        note: 'Up to +75% Fire/Ice DMG Bonus and +3s extended Stun duration.'
      }
    ]
  },
  {
    id: 'zzz-zhu-yuan',
    enkaId: '1241',
    game: 'zzz',
    name: 'Zhu Yuan',
    rarity: 5,
    element: 'Ether',
    role: 'Attack · Burst Window DPS',
    metaTier: 'T1',
    prydwenSlug: 'zhu-yuan',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Riot Suppressor Mark VI', tier: 'BiS', note: 'Signature S-Rank — CRIT DMG, CRIT Rate, and Ether Basic DMG' },
        { name: 'The Brimstone', tier: 'Great', note: 'Standard S-Rank — massive ATK%' },
        { name: 'Starlight Engine', tier: 'F2P', note: 'Craftable A-Rank S5 — very close to standard S-Rank' }
      ],
      sets: [
        { name: 'Chaotic Metal (4pc)', tier: 'BiS', note: '+10% Ether DMG and up to +53% CRIT DMG on Corruption' }
      ],
      secondarySets: [
        { name: 'Woodpecker Electro (2pc)', tier: 'BiS', note: '+8% CRIT Rate' },
        { name: 'Branch & Blade Song (2pc)', tier: 'Great', note: '+16% CRIT DMG' }
      ],
      mainStats: {
        disc4: ['CRIT DMG%', 'ATK%'],
        disc5: ['Ether DMG%', 'ATK%'],
        disc6: ['ATK%']
      },
      substats: ['CRIT DMG', 'CRIT Rate (~40–55% with passive)', 'ATK%'],
      skillPriority: ['Core Skill', 'Basic Attack', 'Ultimate', 'Special Attack'],
      statTargets: [
        { key: 'atk', label: 'ATK', unit: '', min: 2800, ideal: 3300, weight: 1.3 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 40, ideal: 55, overcapAt: 70, overcapNote: 'Core Passive (+30%) + M6 Nicole (+15%) push Zhu Yuan to 100% CRIT Rate easily!', weight: 1.4, note: '+30% CRIT Rate from Core (+15% with M6 Nicole)' },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 170, ideal: 215, weight: 1.7 }
      ]
    },
    teams: [
      {
        name: 'PubSec Ether Burst',
        type: 'Meta',
        members: ['Zhu Yuan', 'Qingyi', 'Nicole'],
        note: 'Bangboo: Resonaboo. Nicole provides DEF shred + M6 CRIT Rate during Qingyi Stun windows.'
      }
    ]
  },
  {
    id: 'zzz-ellen',
    enkaId: '1191',
    game: 'zzz',
    name: 'Ellen Joe',
    rarity: 5,
    element: 'Ice',
    role: 'Attack · On-Field Ice DPS',
    metaTier: 'T1',
    prydwenSlug: 'ellen',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Deep Sea Visitor', tier: 'BiS', note: 'Signature S-Rank — +44% total CRIT Rate + Ice DMG' },
        { name: 'The Brimstone', tier: 'Great', note: 'Standard S-Rank' },
        { name: 'Starlight Engine', tier: 'F2P', note: 'Craftable A-Rank S5' }
      ],
      sets: [
        { name: 'Polar Metal (4pc)', tier: 'BiS', note: '+10% Ice DMG and up to +40% Basic/Dash DMG on Freeze' },
        { name: 'Woodpecker Electro (4pc)', tier: 'Great', note: 'Strong and consistent without relying on Freeze' }
      ],
      secondarySets: [
        { name: 'Woodpecker Electro (2pc)', tier: 'BiS', note: '+8% CRIT Rate' },
        { name: 'Branch & Blade Song (2pc)', tier: 'Great', note: '+16% CRIT DMG' }
      ],
      mainStats: {
        disc4: ['CRIT Rate%', 'CRIT DMG%'],
        disc5: ['Ice DMG%', 'PEN Ratio%', 'ATK%'],
        disc6: ['ATK%']
      },
      substats: ['CRIT Rate', 'CRIT DMG', 'ATK%', 'PEN'],
      skillPriority: ['Core Skill', 'Basic Attack', 'Ultimate', 'Special Attack'],
      statTargets: [
        { key: 'atk', label: 'ATK', unit: '', min: 2700, ideal: 3150, weight: 1.2 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 70, ideal: 82, weight: 1.6 },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 135, ideal: 170, weight: 1.5 }
      ]
    },
    teams: [
      {
        name: 'Victoria Ice',
        type: 'Meta',
        members: ['Ellen Joe', 'Lighter', 'Astra Yao'],
        note: 'Bangboo: Sharkboo. Or pair with Lycaon + Soukaku for a classic F2P Ice team.'
      }
    ]
  },
  {
    id: 'zzz-nicole',
    enkaId: '1031',
    game: 'zzz',
    name: 'Nicole Demara',
    rarity: 4,
    element: 'Ether',
    role: 'Support · DEF Shred & Grouping',
    metaTier: 'T0.5',
    prydwenSlug: 'nicole',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'The Vault', tier: 'BiS', note: 'Signature A-Rank — Energy Regen + +24% team DMG' },
        { name: 'Kaboom the Cannon', tier: 'Great', note: 'A-Rank — Energy Regen + team ATK' },
        { name: 'Slice of Time', tier: 'F2P', note: 'Craftable A-Rank' }
      ],
      sets: [
        { name: 'Swing Jazz (4pc)', tier: 'BiS', note: '+20% Energy Regen and +15% team DMG on Chain/Ult' },
        { name: 'Astral Voice (4pc)', tier: 'Great', note: 'Excellent with frequent Quick Assists' }
      ],
      secondarySets: [
        { name: 'Freedom Blues (2pc)', tier: 'BiS', note: 'Speeds up Corruption for Chaotic Metal uptime' },
        { name: 'Chaotic Metal (2pc)', tier: 'Great', note: '+10% Ether DMG' }
      ],
      mainStats: {
        disc4: ['Anomaly Proficiency', 'CRIT Rate%'],
        disc5: ['Ether DMG%', 'ATK%'],
        disc6: ['Energy Regen%']
      },
      substats: ['Anomaly Proficiency', 'ATK%', 'CRIT Rate/DMG'],
      skillPriority: ['Core Skill', 'Special Attack', 'Ultimate', 'Assist'],
      statTargets: [
        { key: 'energyRegen', label: 'Energy Regen', unit: '', min: 2.5, ideal: 3.1, weight: 1.9 },
        { key: 'anomalyProficiency', label: 'Anomaly Proficiency', unit: '', min: 220, ideal: 290, weight: 1.1 }
      ]
    },
    teams: [
      {
        name: 'Quick-Swap DEF Shred',
        type: 'F2P',
        members: ['Zhu Yuan', 'Qingyi', 'Nicole'],
        note: '40% DEF Shred + 15% CRIT Rate (M6) make Nicole one of the best A-Rank supports.'
      }
    ]
  },
  {
    id: 'zzz-lucy',
    enkaId: '1151',
    game: 'zzz',
    name: 'Lucy',
    rarity: 4,
    element: 'Fire',
    role: 'Support · +600 ATK Buffer',
    metaTier: 'T0.5',
    prydwenSlug: 'lucy',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Kaboom the Cannon', tier: 'BiS', note: 'Signature A-Rank — Energy Regen + stacking team ATK%' },
        { name: 'Weeping Cradle', tier: 'Great', note: 'Standard S-Rank — off-field Energy + team DMG' },
        { name: 'Slice of Time', tier: 'F2P', note: 'Craftable A-Rank' }
      ],
      sets: [
        { name: 'Swing Jazz (4pc)', tier: 'BiS', note: '+20% Energy Regen and +15% team DMG' },
        { name: 'Astral Voice (4pc)', tier: 'Great', note: 'Great in Quick Assist rotations' }
      ],
      secondarySets: [
        { name: 'Hormone Punk (2pc)', tier: 'BiS', note: '+10% ATK to cap her ATK buff easily' },
        { name: 'Inferno Metal (2pc)', tier: 'Good', note: '+10% Fire DMG for Guard Boars' }
      ],
      mainStats: {
        disc4: ['ATK%', 'CRIT Rate%'],
        disc5: ['ATK%', 'Fire DMG%'],
        disc6: ['Energy Regen%', 'ATK%']
      },
      substats: ['ATK% (up to ~2150–2400 cap)', 'CRIT Rate', 'CRIT DMG'],
      skillPriority: ['Special Attack', 'Core Skill', 'Ultimate', 'Basic Attack'],
      statTargets: [
        { key: 'atk', label: 'ATK', unit: '', min: 2150, ideal: 2500, weight: 1.7 },
        { key: 'energyRegen', label: 'Energy Regen', unit: '', min: 2.3, ideal: 3.0, weight: 1.6 }
      ]
    },
    teams: [
      {
        name: 'Sons of Calydon Fire/Disorder',
        type: 'F2P',
        members: ['Burnice', 'Piper', 'Lucy'],
        note: 'Bangboo: Red Moccus. Fast +600 ATK buff with almost zero field time.'
      },
      {
        name: 'Evelyn F2P Fire',
        type: 'F2P',
        members: ['Evelyn', 'Koleda', 'Lucy'],
        note: 'Bangboo: Rocketboo. Quick ATK + Energy support for Fire carries.'
      }
    ]
  },
  {
    id: 'zzz-sunbringer',
    enkaId: '1601',
    game: 'zzz',
    name: 'Sunbringer',
    rarity: 5,
    element: 'Genesis Flare',
    role: 'Armorer · DEF-Scaling Main DPS',
    metaTier: 'T0',
    prydwenSlug: 'sunbringer',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Dragonfire Mirage', tier: 'BiS', note: 'Signature S-Rank — DEF% main stat, high CRIT Rate, and stacking Fire/Sharp DMG on EX Special' },
        { name: 'Crimson Thirst', tier: 'Great', note: 'S-Rank (Claret Signature) — DEF% + massive unconditional CRIT Rate' },
        { name: 'Bloodmarrow Coffer', tier: 'Great', note: 'A-Rank Battle Pass — CRIT Rate + DMG Bonus' },
        { name: 'Catty Luck', tier: 'F2P', note: 'Craftable A-Rank P5 — best F2P option with DEF% main stat and EX Special DEF scaling' }
      ],
      sets: [
        { name: 'Monument of the Star (4pc)', tier: 'BiS', note: 'Signature DEF-scaling Armorer set: maximizes DEF and Laceration/Emberburst DMG' },
        { name: 'Thorned Rose (4pc)', tier: 'Great', note: 'Strong Sharp DMG and DEF-scaling alternative' }
      ],
      secondarySets: [
        { name: 'Woodpecker Electro (2pc)', tier: 'BiS', note: '+8% CRIT Rate to push over-100% Laceration checks' },
        { name: 'Inferno Metal (2pc)', tier: 'Great', note: '+10% Fire DMG if CRIT Rate is already high' }
      ],
      mainStats: {
        disc4: ['CRIT Rate%'],
        disc5: ['Fire DMG%', 'DEF%', 'PEN Ratio%'],
        disc6: ['DEF%']
      },
      substats: ['CRIT Rate (105–130%+ for Multi-CRIT Laceration)', 'DEF% (2600+ ideal)', 'CRIT DMG (0.35x converted to CRIT Rate)', 'PEN / Flat DEF (ignore ATK)'],
      skillPriority: ['Core Skill', 'Chain Attack', 'Special Attack', 'Basic Attack'],
      statTargets: [
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 105, ideal: 128, overcapAt: 200, weight: 2.0, note: 'Over-100% CRIT Rate is NOT wasted: triggers extra Laceration checks (Multi-CRIT)' },
        { key: 'def', label: 'DEF', unit: '', min: 2200, ideal: 2650, weight: 1.8, note: 'Sharp DMG scales purely off DEF (ATK is dead stat)' },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 80, ideal: 115, weight: 0.5, note: 'Does not multiply Sharp DMG: Core Passive converts 1% CRIT DMG → 0.35% CRIT Rate' }
      ]
    },
    teams: [
      {
        name: 'Sunbringer Armorer Meta',
        type: 'Meta',
        members: ['Sunbringer', 'Roxy', 'Robin'],
        note: 'Robin grants HP-scaling shields and DEF/DMG buffs; Roxy directly amplifies Laceration DMG and controls Stun windows.'
      },
      {
        name: 'Sunbringer Trigger Burst',
        type: 'Meta',
        members: ['Sunbringer', 'Trigger', 'Robin'],
        note: 'Trigger provides constant off-field Stun multipliers while giving Sunbringer maximum field time.'
      },
      {
        name: 'Sunbringer Budget / F2P',
        type: 'F2P',
        members: ['Sunbringer', 'Koleda', 'Rina'],
        note: 'Koleda boosts Chain Attack DMG and Rina supplies PEN Ratio without wasting ATK buffs.'
      }
    ]
  },
  {
    id: 'zzz-claret',
    enkaId: '1611',
    game: 'zzz',
    name: 'Claret',
    rarity: 5,
    element: 'Electric',
    role: 'Armorer · DEF-Scaling Sharp DPS',
    metaTier: 'T0.5',
    prydwenSlug: 'claret',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Crimson Thirst', tier: 'BiS', note: 'Signature S-Rank — DEF% and massive CRIT Rate for Laceration checks' },
        { name: 'Dragonfire Mirage', tier: 'Great', note: 'S-Rank DEF% + CRIT Rate alternative' },
        { name: 'Bloodmarrow Coffer', tier: 'Great', note: 'A-Rank BP — CRIT Rate' },
        { name: 'Catty Luck', tier: 'F2P', note: 'Craftable A-Rank P5 — DEF% scaling' }
      ],
      sets: [
        { name: 'Thorned Rose (4pc)', tier: 'BiS', note: 'BiS set for Sharp DMG and DEF scaling' },
        { name: 'Monument of the Star (4pc)', tier: 'Great', note: 'Strong DEF-scaling alternative' }
      ],
      secondarySets: [
        { name: 'Woodpecker Electro (2pc)', tier: 'BiS', note: '+8% CRIT Rate for over-100% CRIT overflow checks' },
        { name: 'Branch & Blade Song (2pc)', tier: 'Great', note: '+16% convertible CRIT DMG' }
      ],
      mainStats: {
        disc4: ['CRIT Rate%'],
        disc5: ['PEN Ratio%', 'Electric DMG%', 'DEF%'],
        disc6: ['DEF%']
      },
      substats: ['CRIT Rate (100–130%+ for Multi-CRIT Laceration)', 'DEF% (2000+ ideal)', 'CRIT DMG (converts to CRIT Rate)', 'PEN (ignore ATK)'],
      skillPriority: ['Core Skill', 'Special Attack', 'Basic Attack', 'Ultimate'],
      statTargets: [
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 100, ideal: 125, overcapAt: 200, weight: 2.0, note: 'Over-100% CRIT Rate triggers extra Laceration checks (Multi-CRIT)' },
        { key: 'def', label: 'DEF', unit: '', min: 1900, ideal: 2400, weight: 1.8, note: 'Sharp DMG scales purely off DEF (ATK is dead stat)' },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 80, ideal: 115, weight: 0.5, note: 'Converted into CRIT Rate via Core Passive' }
      ]
    },
    teams: [
      {
        name: 'Claret Armorer Meta',
        type: 'Meta',
        members: ['Claret', 'Roxy', 'Robin'],
        note: 'Roxy amplifies Laceration/Sharp DMG while Robin shields and buffs team DEF and DMG.'
      },
      {
        name: 'Claret Electric PEN',
        type: 'F2P',
        members: ['Claret', 'Trigger', 'Rina'],
        note: 'Rina supplies valuable PEN Ratio for Claret Electric/Sharp output.'
      }
    ]
  },
  {
    id: 'zzz-robin',
    enkaId: '1661',
    game: 'zzz',
    name: 'Robin',
    rarity: 5,
    element: 'Ether',
    role: 'Defense · HP-Scaling Shielder & Armorer Buffer',
    metaTier: 'T0',
    prydwenSlug: 'robin',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Iridescent Starsong', tier: 'BiS', note: 'Signature S-Rank — massive HP%, stronger shields, and team DMG buffs' },
        { name: 'Tusks of Fury', tier: 'Great', note: 'S-Rank alternative for shields and team DMG' },
        { name: 'Original Transmorpher', tier: 'F2P', note: 'Craftable A-Rank — raw HP% toward her 26,000 HP cap' }
      ],
      sets: [
        { name: 'Bunny in Wonderland (4pc)', tier: 'BiS', note: 'Dedicated HP-scaling Defense + team buff set' },
        { name: 'Proto Punk (4pc)', tier: 'Great', note: '+15% Shield and +15% Team DMG on Defensive Assist' }
      ],
      secondarySets: [
        { name: 'Yunkui Tales (2pc)', tier: 'BiS', note: '+10% Max HP to hit her 26,000 HP cap' },
        { name: 'Swing Jazz (2pc)', tier: 'Great', note: '+20% Energy Regen once 26k HP is met' }
      ],
      mainStats: {
        disc4: ['HP%'],
        disc5: ['HP%'],
        disc6: ['HP%', 'Energy Regen%']
      },
      substats: ['HP% (26,000 HP cap)', 'Flat HP', 'CRIT Rate / CRIT DMG'],
      skillPriority: ['Core Skill', 'Special Attack', 'Assist', 'Ultimate'],
      statTargets: [
        { key: 'hp', label: 'HP', unit: '', min: 22000, ideal: 26000, weight: 2.0, note: 'Shields and DEF buffs scale up to 26,000 initial HP' },
        { key: 'energyRegen', label: 'Energy Regen', unit: '', min: 1.8, ideal: 2.4, weight: 0.9 }
      ]
    },
    teams: [
      {
        name: 'Armorer Core Support',
        type: 'Meta',
        members: ['Sunbringer', 'Roxy', 'Robin'],
        note: 'Core defensive & offensive pillar for Sunbringer and Claret: huge shields, DEF buffs, and off-field attacks.'
      },
      {
        name: 'Claret Armorer Meta',
        type: 'Meta',
        members: ['Claret', 'Roxy', 'Robin'],
        note: 'BiS synergy with any DEF-scaling Armorer DPS.'
      }
    ]
  },
  {
    id: 'zzz-roxy',
    enkaId: '1621',
    game: 'zzz',
    name: 'Roxy',
    rarity: 5,
    element: 'Wind',
    role: 'Stun · Laceration & CRIT Buffer',
    metaTier: 'T0',
    prydwenSlug: 'roxy',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Signature S-Rank Stun W-Engine', tier: 'BiS', note: 'Impact + Daze and Laceration DMG buffs' },
        { name: 'Hellfire Gears', tier: 'Great', note: 'Standard S-Rank — Impact and off-field Energy Regen' },
        { name: 'Steam Oven', tier: 'F2P', note: 'Craftable A-Rank S5 — strong Energy + Impact battery' }
      ],
      sets: [
        { name: 'King of the Summit (4pc)', tier: 'BiS', note: 'Boosts Daze and grants +30% team CRIT DMG' },
        { name: 'Shockstar Disco (4pc)', tier: 'Great', note: '+6% Impact and +20% Basic Attack Daze' }
      ],
      secondarySets: [
        { name: 'Shockstar Disco (2pc)', tier: 'BiS', note: '+6% Impact' },
        { name: 'Swing Jazz (2pc)', tier: 'Great', note: '+20% Energy Regen' }
      ],
      mainStats: {
        disc4: ['CRIT Rate%', 'CRIT DMG%'],
        disc5: ['Wind DMG%', 'ATK%'],
        disc6: ['Impact%']
      },
      substats: ['CRIT Rate', 'CRIT DMG', 'ATK%', 'PEN'],
      skillPriority: ['Core Skill', 'Special Attack', 'Basic Attack', 'Ultimate'],
      statTargets: [
        { key: 'impact', label: 'Impact', unit: '', min: 168, ideal: 194, weight: 2.0 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 50, ideal: 70, weight: 1.1 },
        { key: 'atk', label: 'ATK', unit: '', min: 2100, ideal: 2550, weight: 0.9 }
      ]
    },
    teams: [
      {
        name: 'Sunbringer Armorer Meta',
        type: 'Meta',
        members: ['Sunbringer', 'Roxy', 'Robin'],
        note: 'BiS Stunner for Armorer teams thanks to direct Laceration and CRIT buffs.'
      },
      {
        name: 'Claret Armorer Meta',
        type: 'Meta',
        members: ['Claret', 'Roxy', 'Robin'],
        note: 'Rapid Stun cadence to unlock Claret burst windows.'
      }
    ]
  },
  {
    id: 'zzz-yixuan',
    enkaId: '1371',
    game: 'zzz',
    name: 'Yixuan',
    rarity: 5,
    element: 'Auric Ink',
    role: 'Rupture · HP-Scaling Sheer Force Hypercarry',
    metaTier: 'T0',
    prydwenSlug: 'yixuan',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Qingming Birdcage', tier: 'BiS', note: 'Signature S-Rank — HP%, CRIT Rate, and massive Ether Sheer DMG' },
        { name: 'Cauldron of Clarity', tier: 'F2P', note: 'A-Rank — HP% main stat + CRIT Rate on EX Special (best budget)' },
        { name: 'Radiowave Journey', tier: 'Great', note: 'A-Rank Battle Pass — stacking Sheer Force buffs' }
      ],
      sets: [
        { name: 'Yunkui Tales (4pc)', tier: 'BiS', note: '+10% HP, +12% CRIT Rate, and +10% Sheer DMG (mandatory on Rupture)' }
      ],
      secondarySets: [
        { name: 'Woodpecker Electro (2pc)', tier: 'BiS', note: '+8% CRIT Rate' },
        { name: 'Branch & Blade Song (2pc)', tier: 'Great', note: '+16% CRIT DMG' }
      ],
      mainStats: {
        disc4: ['CRIT Rate%', 'CRIT DMG%'],
        disc5: ['Ether DMG%', 'HP%'],
        disc6: ['HP%']
      },
      substats: ['CRIT Rate', 'CRIT DMG', 'HP%', 'Flat HP (avoid PEN: Sheer ignores DEF)'],
      skillPriority: ['Core Skill', 'Special Attack', 'Ultimate', 'Basic Attack'],
      statTargets: [
        { key: 'hp', label: 'HP', unit: '', min: 18000, ideal: 22000, weight: 1.7, note: 'Max HP converts into DEF-ignoring Sheer Force (avoid PEN)' },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 65, ideal: 78, weight: 1.6 },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 145, ideal: 185, weight: 1.5 }
      ]
    },
    teams: [
      {
        name: 'Yixuan Rupture Premium',
        type: 'Meta',
        members: ['Yixuan', 'Dialyn', 'Lucia'],
        note: 'Lucia amplifies Max HP and Sheer DMG; Dialyn extends Stun windows and buffs team CRIT.'
      },
      {
        name: 'Yixuan Ju Fufu Burst',
        type: 'Meta',
        members: ['Yixuan', 'Ju Fufu', 'Lucia'],
        note: 'Smooth Adrenaline rotations with huge Sheer burst windows.'
      },
      {
        name: 'Yixuan F2P Rupture',
        type: 'F2P',
        members: ['Yixuan', 'Pulchra', 'Pan Yinhu'],
        note: 'Pan Yinhu grants free Sheer Force buffs tailored for Rupture carries.'
      }
    ]
  },
  {
    id: 'zzz-yidhari',
    enkaId: '1051',
    game: 'zzz',
    name: 'Yidhari',
    rarity: 5,
    element: 'Ice',
    role: 'Rupture · HP-Drain Sheer Force DPS',
    metaTier: 'T0.5',
    prydwenSlug: 'yidhari',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Kraken\'s Cradle', tier: 'BiS', note: 'Signature S-Rank — CRIT Rate, HP%, and Ice Sheer DMG below 50% HP' },
        { name: 'Qingming Birdcage', tier: 'Great', note: 'S-Rank HP% + CRIT Rate alternative' },
        { name: 'Cauldron of Clarity', tier: 'F2P', note: 'A-Rank HP% + CRIT Rate' }
      ],
      sets: [
        { name: 'Yunkui Tales (4pc)', tier: 'BiS', note: '+10% HP, +12% CRIT Rate, and +10% Sheer DMG' }
      ],
      secondarySets: [
        { name: 'Woodpecker Electro (2pc)', tier: 'BiS', note: '+8% CRIT Rate' },
        { name: 'Polar Metal (2pc)', tier: 'Great', note: '+10% Ice DMG' }
      ],
      mainStats: {
        disc4: ['CRIT Rate%', 'CRIT DMG%'],
        disc5: ['Ice DMG%', 'HP%'],
        disc6: ['HP%']
      },
      substats: ['CRIT Rate', 'CRIT DMG', 'HP%', 'Flat HP'],
      skillPriority: ['Core Skill', 'Basic Attack', 'Special Attack', 'Ultimate'],
      statTargets: [
        { key: 'hp', label: 'HP', unit: '', min: 18500, ideal: 22500, weight: 1.7, note: 'HP-drain Sheer Force scaling (avoid PEN)' },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 62, ideal: 76, weight: 1.6 },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 140, ideal: 180, weight: 1.5 }
      ]
    },
    teams: [
      {
        name: 'Yidhari Ice Rupture Meta',
        type: 'Meta',
        members: ['Yidhari', 'Dialyn', 'Lucia'],
        note: 'Lucia amplifies Max HP and Sheer Force while supporting Yidhari HP-drain playstyle.'
      },
      {
        name: 'Yidhari F2P Ice Rupture',
        type: 'F2P',
        members: ['Yidhari', 'Von Lycaon', 'Pan Yinhu'],
        note: 'Lycaon shreds Ice RES while Pan Yinhu boosts Sheer Force.'
      }
    ]
  },
  {
    id: 'zzz-banyue',
    enkaId: '1471',
    game: 'zzz',
    name: 'Banyue',
    rarity: 5,
    element: 'Fire',
    role: 'Rupture · Wrath State Sheer DPS',
    metaTier: 'T0.5',
    prydwenSlug: 'banyue',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Wrathful Vajra', tier: 'BiS', note: 'Signature S-Rank — Max HP%, Fire Sheer DMG, and Wrath State synergy' },
        { name: 'Qingming Birdcage', tier: 'Great', note: 'S-Rank HP% + CRIT alternative' },
        { name: 'Cauldron of Clarity', tier: 'F2P', note: 'A-Rank HP% + CRIT Rate' }
      ],
      sets: [
        { name: 'Yunkui Tales (4pc)', tier: 'BiS', note: '+10% HP, +12% CRIT Rate, and +10% Sheer DMG' }
      ],
      secondarySets: [
        { name: 'Woodpecker Electro (2pc)', tier: 'BiS', note: '+8% CRIT Rate' },
        { name: 'Inferno Metal (2pc)', tier: 'Great', note: '+10% Fire DMG' }
      ],
      mainStats: {
        disc4: ['CRIT Rate%', 'CRIT DMG%'],
        disc5: ['Fire DMG%', 'HP%'],
        disc6: ['HP%']
      },
      substats: ['CRIT Rate', 'CRIT DMG', 'HP%', 'Flat HP'],
      skillPriority: ['Core Skill', 'Basic Attack', 'Special Attack', 'Ultimate'],
      statTargets: [
        { key: 'hp', label: 'HP', unit: '', min: 18000, ideal: 22000, weight: 1.7, note: 'HP-to-Sheer Force scaling (avoid PEN)' },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 65, ideal: 78, weight: 1.6 },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 140, ideal: 180, weight: 1.5 }
      ]
    },
    teams: [
      {
        name: 'Banyue Fire Rupture Meta',
        type: 'Meta',
        members: ['Banyue', 'Dialyn', 'Lucia'],
        note: 'Maximizes Fire Sheer DMG spikes during Wrath State.'
      },
      {
        name: 'Banyue F2P Fire',
        type: 'F2P',
        members: ['Banyue', 'Koleda', 'Pan Yinhu'],
        note: 'Accessible team with fast Stun and Sheer Force buffs.'
      }
    ]
  },
  {
    id: 'zzz-dialyn',
    enkaId: '1481',
    game: 'zzz',
    name: 'Dialyn',
    rarity: 5,
    element: 'Physical',
    role: 'Stun · CRIT-to-Impact & Stun Extender',
    metaTier: 'T0',
    prydwenSlug: 'dialyn',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Yesterday Calls', tier: 'BiS', note: 'Signature S-Rank — high CRIT Rate, off-field Energy, and team CRIT DMG buff' },
        { name: 'Hellfire Gears', tier: 'Great', note: 'Standard S-Rank — Energy + Impact' },
        { name: 'Steam Oven', tier: 'F2P', note: 'Craftable A-Rank S5 — Energy Regen and Impact' }
      ],
      sets: [
        { name: 'King of the Summit (4pc)', tier: 'BiS', note: 'BiS Daze set + +30% team CRIT DMG' },
        { name: 'Shockstar Disco (4pc)', tier: 'Great', note: 'Impact-focused alternative' }
      ],
      secondarySets: [
        { name: 'Woodpecker Electro (2pc)', tier: 'BiS', note: '+8% CRIT Rate to maximize CRIT → Impact conversion' },
        { name: 'Swing Jazz (2pc)', tier: 'Great', note: '+20% Energy Regen' }
      ],
      mainStats: {
        disc4: ['CRIT Rate%'],
        disc5: ['Physical DMG%', 'PEN Ratio%', 'ATK%'],
        disc6: ['Energy Regen%', 'Impact%']
      },
      substats: ['CRIT Rate (top priority)', 'CRIT DMG', 'ATK%', 'PEN'],
      skillPriority: ['Core Skill', 'Special Attack', 'Basic Attack', 'Ultimate'],
      statTargets: [
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 75, ideal: 100, overcapAt: 102, weight: 1.9, note: 'Passive converts CRIT Rate up to 100% into bonus Impact' },
        { key: 'impact', label: 'Impact', unit: '', min: 155, ideal: 185, weight: 1.5 },
        { key: 'energyRegen', label: 'Energy Regen', unit: '', min: 2.2, ideal: 2.9, weight: 1.2 }
      ]
    },
    teams: [
      {
        name: 'Rupture Premium Core',
        type: 'Meta',
        members: ['Yixuan', 'Dialyn', 'Lucia'],
        note: 'Dialyn extends Stun windows and converts CRIT Rate into massive Impact.'
      },
      {
        name: 'Universal Hypercarry Stunner',
        type: 'Meta',
        members: ['Evelyn', 'Dialyn', 'Astra Yao'],
        note: 'Fits virtually any high-burst Attack or Rupture team.'
      }
    ]
  },
  {
    id: 'zzz-lucia',
    enkaId: '1451',
    game: 'zzz',
    name: 'Lucia',
    rarity: 5,
    element: 'Ether',
    role: 'Support · HP-Scaling Rupture Buffer',
    metaTier: 'T0',
    prydwenSlug: 'lucia',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Dreamlit Hearth', tier: 'BiS', note: 'Signature S-Rank — HP% + Energy Regen + team Max HP/DMG buffs' },
        { name: 'Kaboom the Cannon', tier: 'Great', note: 'A-Rank — strong team Energy Regen' },
        { name: 'Slice of Time', tier: 'F2P', note: 'Craftable A-Rank' }
      ],
      sets: [
        { name: 'Moonlight Lullaby (4pc)', tier: 'BiS', note: 'Dedicated HP/Veil support set with team DMG buffs' },
        { name: 'Astral Voice (4pc)', tier: 'Great', note: 'Great in frequent Quick Assist rotations' }
      ],
      secondarySets: [
        { name: 'Yunkui Tales (2pc)', tier: 'BiS', note: '+10% Max HP to scale Lucia buffs' },
        { name: 'Swing Jazz (2pc)', tier: 'Great', note: '+20% Energy Regen' }
      ],
      mainStats: {
        disc4: ['HP%'],
        disc5: ['HP%'],
        disc6: ['Energy Regen%', 'HP%']
      },
      substats: ['HP% (top priority)', 'Flat HP', 'Energy Regen'],
      skillPriority: ['Core Skill', 'Special Attack', 'Ultimate', 'Assist'],
      statTargets: [
        { key: 'hp', label: 'HP', unit: '', min: 20000, ideal: 24000, weight: 2.0, note: 'Team HP & Sheer buffs scale directly off Lucia Max HP' },
        { key: 'energyRegen', label: 'Energy Regen', unit: '', min: 2.4, ideal: 3.1, weight: 1.5 }
      ]
    },
    teams: [
      {
        name: 'Yixuan Rupture Premium',
        type: 'Meta',
        members: ['Yixuan', 'Dialyn', 'Lucia'],
        note: 'Premier support for all HP/Rupture carries (Yixuan, Yidhari, Banyue).'
      },
      {
        name: 'Yidhari Ice Rupture Meta',
        type: 'Meta',
        members: ['Yidhari', 'Dialyn', 'Lucia'],
        note: 'Expands team Max HP pool to multiply Sheer Force.'
      }
    ]
  },
  {
    id: 'zzz-vivian',
    enkaId: '1331',
    game: 'zzz',
    name: 'Vivian',
    rarity: 5,
    element: 'Ether',
    role: 'Anomaly · Off-Field Abloom Sub-DPS',
    metaTier: 'T0',
    prydwenSlug: 'vivian',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Flight of Fancy', tier: 'BiS', note: 'Signature S-Rank — massive Anomaly Proficiency + Anomaly Buildup' },
        { name: 'Electro-Lip Gloss', tier: 'Great', note: 'A-Rank BP S5 — AP and DMG vs Anomaly enemies' },
        { name: 'Weeping Gemini', tier: 'F2P', note: 'Craftable A-Rank S5 — high stacking AP' }
      ],
      sets: [
        { name: 'Phaethon\'s Melody (4pc)', tier: 'BiS', note: '+8% Anomaly Mastery, +45 AP, and +25% off-field Ether DMG' }
      ],
      secondarySets: [
        { name: 'Chaos Jazz (2pc)', tier: 'BiS', note: '+30 Anomaly Proficiency' },
        { name: 'Freedom Blues (2pc)', tier: 'BiS', note: '+30 Anomaly Proficiency' }
      ],
      mainStats: {
        disc4: ['Anomaly Proficiency'],
        disc5: ['Ether DMG%', 'PEN Ratio%', 'ATK%'],
        disc6: ['Anomaly Mastery%']
      },
      substats: ['Anomaly Proficiency (400+ ideal)', 'ATK%', 'PEN'],
      skillPriority: ['Core Skill', 'Special Attack', 'Ultimate', 'Basic Attack'],
      statTargets: [
        { key: 'anomalyProficiency', label: 'Anomaly Proficiency', unit: '', min: 360, ideal: 440, weight: 2.0 },
        { key: 'anomalyMastery', label: 'Anomaly Mastery', unit: '', min: 170, ideal: 195, weight: 1.3 },
        { key: 'atk', label: 'ATK', unit: '', min: 2300, ideal: 2750, weight: 1.0 }
      ]
    },
    teams: [
      {
        name: 'Jane + Vivian Ether Disorder',
        type: 'Meta',
        members: ['Jane Doe', 'Vivian', 'Astra Yao'],
        note: 'Every EX Special triggers Abloom, multiplying Assault and Disorder damage.'
      },
      {
        name: 'Miyabi + Vivian Disorder',
        type: 'Meta',
        members: ['Hoshimi Miyabi', 'Vivian', 'Astra Yao'],
        note: 'Continuous off-field Ether application triggers Disorder and recharges Fallen Frost.'
      },
      {
        name: 'Vivian F2P Disorder',
        type: 'F2P',
        members: ['Piper', 'Vivian', 'Nicole'],
        note: 'Accessible team with Nicole DEF shred and rapid Disorders.'
      }
    ]
  },
  {
    id: 'zzz-trigger',
    enkaId: '1361',
    game: 'zzz',
    name: 'Trigger',
    rarity: 5,
    element: 'Electric',
    role: 'Stun · Off-Field Aftershock Stunner',
    metaTier: 'T0',
    prydwenSlug: 'trigger',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Spectral Gaze', tier: 'BiS', note: 'Signature S-Rank — CRIT Rate, Impact, and -25% enemy DEF shred' },
        { name: 'The Restrained', tier: 'Great', note: 'Standard S-Rank — Impact and Daze' },
        { name: 'Steam Oven', tier: 'F2P', note: 'Craftable A-Rank S5 — Energy and Impact' }
      ],
      sets: [
        { name: 'King of the Summit (4pc)', tier: 'BiS', note: 'Boosted Daze and +30% team CRIT DMG' },
        { name: 'Shadow Harmony (4pc)', tier: 'Great', note: 'Buffs CRIT Rate and off-field Aftershock DMG' }
      ],
      secondarySets: [
        { name: 'Shockstar Disco (2pc)', tier: 'BiS', note: '+6% Impact' },
        { name: 'Woodpecker Electro (2pc)', tier: 'Great', note: '+8% CRIT Rate for Daze conversion passive' }
      ],
      mainStats: {
        disc4: ['CRIT Rate%'],
        disc5: ['Electric DMG%', 'ATK%'],
        disc6: ['Impact%']
      },
      substats: ['CRIT Rate (up to 90% passive cap)', 'CRIT DMG', 'ATK%'],
      skillPriority: ['Core Skill', 'Basic Attack', 'Special Attack', 'Ultimate'],
      statTargets: [
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 75, ideal: 90, overcapAt: 95, weight: 1.8, note: 'Converts CRIT Rate above 40% into Daze up to the 90% cap' },
        { key: 'impact', label: 'Impact', unit: '', min: 155, ideal: 185, weight: 1.6 },
        { key: 'atk', label: 'ATK', unit: '', min: 2100, ideal: 2500, weight: 0.9 }
      ]
    },
    teams: [
      {
        name: 'Aftershock Electric Meta',
        type: 'Meta',
        members: ['Soldier 0 - Anby', 'Trigger', 'Astra Yao'],
        note: 'Pure off-field Stun + Stun DMG multiplier active even outside Stun.'
      },
      {
        name: 'Sunbringer Trigger Burst',
        type: 'Meta',
        members: ['Sunbringer', 'Trigger', 'Robin'],
        note: 'Strong alternative to Roxy for Armorer or on-field Hypercarry comps.'
      }
    ]
  },

  // =========================================================================
  // GENSHIN IMPACT (12 characters)
  // =========================================================================
  {
    id: 'gi-neuvillette',
    enkaId: '10000087',
    game: 'genshin',
    name: 'Neuvillette',
    rarity: 5,
    element: 'Hydro',
    role: 'Catalyst · Charged Attack Hypercarry',
    metaTier: 'T0',
    prydwenSlug: 'neuvillette',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Tome of the Eternal Flow', tier: 'BiS', note: 'Signature 5★ — 88.2% CRIT DMG, HP%, CA DMG, and Energy' },
        { name: 'Sacrificial Jade', tier: 'Great', note: '4★ Battle Pass — CRIT Rate + huge HP% (R5 rivals BiS)' },
        { name: 'Prototype Amber', tier: 'F2P', note: '4★ Craftable — HP%, Energy, and team healing for Furina Fanfare' },
        { name: 'Surf\'s Up', tier: 'Great', note: '5★ CRIT DMG + HP% stat stick' }
      ],
      sets: [
        { name: 'Marechaussee Hunter (4pc)', tier: 'BiS', note: '+15% CA DMG and +36% free CRIT Rate' },
        { name: 'Heart of Depth (4pc)', tier: 'Good', note: 'Transitional alternative' }
      ],
      mainStats: {
        sands: ['HP%'],
        goblet: ['Hydro DMG%', 'HP%'],
        circlet: ['CRIT DMG', 'CRIT Rate', 'HP%']
      },
      substats: ['CRIT DMG', 'CRIT Rate (max 64% with 4pc MH)', 'HP%', 'Energy Recharge'],
      skillPriority: ['Normal Attack', 'Burst', 'Skill'],
      statTargets: [
        { key: 'hp', label: 'HP', unit: '', min: 35000, ideal: 41000, weight: 1.5 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 52, ideal: 64, overcapAt: 68, overcapNote: '4pc Marechaussee Hunter adds +36% CRIT Rate: exceeding 64% on sheet overcaps!', weight: 1.6, note: '4pc Marechaussee Hunter gives +36% CRIT Rate (64% sheet cap)' },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 210, ideal: 270, weight: 1.6 },
        { key: 'er', label: 'Energy Recharge', unit: '%', min: 110, ideal: 125, weight: 0.9 }
      ]
    },
    teams: [
      {
        name: 'Neuvillette Hypercarry Premium',
        type: 'Meta',
        members: ['Neuvillette', 'Furina', 'Kazuha', 'Xilonen'],
        note: 'Double RES shred (VV + Xilonen) + huge Furina and Cinder City DMG% buffs.'
      },
      {
        name: 'Neuvillette F2P Electro-Charged',
        type: 'F2P',
        members: ['Neuvillette', 'Fischl', 'Sucrose', 'Layla'],
        note: 'Easily triggers 3 Draconic Glories stacks at C0 with a protective shield.'
      }
    ]
  },
  {
    id: 'gi-furina',
    enkaId: '10000089',
    game: 'genshin',
    name: 'Furina',
    rarity: 5,
    element: 'Hydro',
    role: 'Sword · Off-Field Sub-DPS & Buffer',
    metaTier: 'T0',
    prydwenSlug: 'furina',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Splendor of Tranquil Waters', tier: 'BiS', note: 'Signature 5★ — 88.2% CRIT DMG, Skill DMG, and HP%' },
        { name: 'Festering Desire', tier: 'Great', note: 'Event 4★ — ER, Skill CRIT Rate, and Skill DMG' },
        { name: 'Fleuve Cendre Ferryman', tier: 'F2P', note: 'Fontaine Fishing 4★ R5 — ER + Skill CRIT Rate' },
        { name: 'Favonius Sword', tier: 'Great', note: '4★ — solves Furina and team ER requirements' }
      ],
      sets: [
        { name: 'Golden Troupe (4pc)', tier: 'BiS', note: '+70% off-field Elemental Skill DMG' },
        { name: 'Tenacity of the Millelith (4pc)', tier: 'Good', note: 'Pure buffer option in ATK-scaling teams' }
      ],
      mainStats: {
        sands: ['HP%', 'Energy Recharge%'],
        goblet: ['HP%', 'Hydro DMG%'],
        circlet: ['CRIT Rate', 'CRIT DMG']
      },
      substats: ['Energy Recharge (meet threshold first)', 'CRIT Rate', 'CRIT DMG', 'HP%'],
      skillPriority: ['Burst', 'Skill', 'Normal Attack'],
      statTargets: [
        { key: 'hp', label: 'HP', unit: '', min: 34000, ideal: 40000, weight: 1.4 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 65, ideal: 80, weight: 1.4 },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 140, ideal: 185, weight: 1.4 },
        { key: 'er', label: 'Energy Recharge', unit: '%', min: 155, ideal: 185, weight: 1.6 }
      ]
    },
    teams: [
      {
        name: 'Double Hydro Core',
        type: 'Meta',
        members: ['Neuvillette', 'Furina', 'Kazuha', 'Xilonen'],
        note: 'Up to +75% team-wide DMG Bonus (C0) plus top-tier off-field Hydro damage.'
      }
    ]
  },
  {
    id: 'gi-mavuika',
    enkaId: '10000106',
    game: 'genshin',
    name: 'Mavuika',
    rarity: 5,
    element: 'Pyro',
    role: 'Claymore · Melt/Vape Nuke Hypercarry & Sub-DPS',
    metaTier: 'T0',
    prydwenSlug: 'mavuika',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'A Thousand Blazing Suns', tier: 'BiS', note: 'Signature 5★ — massive Base ATK, CRIT Rate, CRIT DMG, and ATK%' },
        { name: 'Serpent Spine', tier: 'Great', note: '4★ Battle Pass R5 — incredible with a shielder' },
        { name: 'Wolf\'s Gravestone', tier: 'Great', note: 'Standard 5★ — huge ATK%' },
        { name: 'Mailed Flower', tier: 'F2P', note: 'Event 4★ — EM + ATK% top for Melt/Vape' },
        { name: 'Tidal Shadow', tier: 'F2P', note: 'Fontaine Craftable 4★' }
      ],
      sets: [
        { name: 'Obsidian Codex (4pc)', tier: 'BiS', note: '+15% DMG and +40% CRIT Rate for Main DPS' },
        { name: 'Scroll of the Hero of Cinder City (4pc)', tier: 'Great', note: 'BiS for Off-Field Sub-DPS/Buffer role' }
      ],
      mainStats: {
        sands: ['Elemental Mastery', 'ATK%'],
        goblet: ['Pyro DMG%'],
        circlet: ['CRIT DMG', 'CRIT Rate']
      },
      substats: ['CRIT DMG', 'CRIT Rate (max 60% with Obsidian)', 'ATK%', 'Elemental Mastery'],
      skillPriority: ['Burst', 'Skill', 'Normal Attack'],
      statTargets: [
        { key: 'atk', label: 'ATK', unit: '', min: 2000, ideal: 2400, weight: 1.3 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 48, ideal: 60, overcapAt: 64, overcapNote: '4pc Obsidian Codex adds +40% CRIT Rate: exceeding 60% on sheet overcaps!', weight: 1.6, note: '4pc Obsidian Codex gives +40% CRIT Rate (60% sheet cap)' },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 190, ideal: 240, weight: 1.6 },
        { key: 'em', label: 'Elemental Mastery', unit: '', min: 150, ideal: 250, weight: 1.1 }
      ]
    },
    teams: [
      {
        name: 'Mavuika Melt Premium',
        type: 'Meta',
        members: ['Mavuika', 'Citlali', 'Xilonen', 'Bennett'],
        note: 'Citlali and Xilonen rapidly fill Fighting Spirit and enable 1M+ Melt bursts.'
      },
      {
        name: 'Mavuika F2P Overload/Melt',
        type: 'F2P',
        members: ['Mavuika', 'Kachina', 'Rosaria', 'Bennett'],
        note: 'Kachina on Cinder City provides free Nightsoul points and +40% DMG.'
      }
    ]
  },
  {
    id: 'gi-arlecchino',
    enkaId: '10000096',
    game: 'genshin',
    name: 'Arlecchino',
    rarity: 5,
    element: 'Pyro',
    role: 'Polearm · Bond of Life Main DPS',
    metaTier: 'T0',
    prydwenSlug: 'arlecchino',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Crimson Moon\'s Semblance', tier: 'BiS', note: 'Signature 5★ — CRIT Rate, Bond of Life, and DMG%' },
        { name: 'Primordial Jade Winged-Spear', tier: 'Great', note: 'Standard 5★ — CRIT Rate and ATK%' },
        { name: 'Deathmatch', tier: 'Great', note: '4★ Battle Pass — CRIT Rate + ATK%' },
        { name: 'White Tassel', tier: 'F2P', note: '3★ R5 — surprisingly strong via +48% Normal Attack DMG' }
      ],
      sets: [
        { name: 'Fragment of Harmonic Whimsy (4pc)', tier: 'BiS', note: '+18% ATK and +54% DMG bonus with Bond of Life' },
        { name: 'Gladiator\'s Finale (4pc)', tier: 'Great', note: '+18% ATK and +35% Normal Attack DMG (very close to BiS)' }
      ],
      mainStats: {
        sands: ['ATK%', 'Elemental Mastery'],
        goblet: ['Pyro DMG%', 'ATK%'],
        circlet: ['CRIT Rate', 'CRIT DMG']
      },
      substats: ['CRIT Rate', 'CRIT DMG', 'ATK%', 'Elemental Mastery'],
      skillPriority: ['Normal Attack', 'Skill', 'Burst'],
      statTargets: [
        { key: 'atk', label: 'ATK', unit: '', min: 2100, ideal: 2500, weight: 1.3 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 75, ideal: 88, weight: 1.6 },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 170, ideal: 215, weight: 1.6 },
        { key: 'em', label: 'Elemental Mastery', unit: '', min: 80, ideal: 160, weight: 0.7 }
      ]
    },
    teams: [
      {
        name: 'Arlecchino Melt / Vape',
        type: 'Meta',
        members: ['Arlecchino', 'Citlali', 'Xilonen', 'Bennett'],
        note: 'Citlali shield protects Arlecchino (who cannot receive outside healing) and enables huge Melts.'
      },
      {
        name: 'Arlecchino Chevreuse Overload',
        type: 'F2P',
        members: ['Arlecchino', 'Fischl', 'Chevreuse', 'Bennett'],
        note: 'Easy-to-play team with high sustained Pyro/Electro DPS.'
      }
    ]
  },
  {
    id: 'gi-xilonen',
    enkaId: '10000103',
    game: 'genshin',
    name: 'Xilonen',
    rarity: 5,
    element: 'Geo',
    role: 'Sword · Universal RES Shredder & Healer',
    metaTier: 'T0',
    prydwenSlug: 'xilonen',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Peak Patrol Song', tier: 'BiS', note: 'Signature 5★ — DEF% and up to +25.6% team Elemental DMG' },
        { name: 'Favonius Sword', tier: 'Great', note: '4★ — universal Energy battery for the team' },
        { name: 'Flute of Ezpitzal', tier: 'F2P', note: 'Natlan Craftable 4★ — huge DEF% for healing & scaling' }
      ],
      sets: [
        { name: 'Scroll of the Hero of Cinder City (4pc)', tier: 'BiS', note: '+40% team Elemental DMG Bonus + Energy' },
        { name: 'Archaic Petra (4pc)', tier: 'Good', note: 'Only if another teammate already holds Cinder City' }
      ],
      mainStats: {
        sands: ['DEF%', 'Energy Recharge%'],
        goblet: ['DEF%'],
        circlet: ['Healing Bonus%', 'DEF%', 'CRIT Rate']
      },
      substats: ['Energy Recharge', 'DEF%', 'CRIT Rate (if Favonius)'],
      skillPriority: ['Skill', 'Burst', 'Normal Attack'],
      statTargets: [
        { key: 'def', label: 'DEF', unit: '', min: 2600, ideal: 3200, weight: 1.6 },
        { key: 'er', label: 'Energy Recharge', unit: '%', min: 155, ideal: 185, weight: 1.5 }
      ]
    },
    teams: [
      {
        name: 'Universal PECH Buffer',
        type: 'Meta',
        members: ['Neuvillette', 'Furina', 'Kazuha', 'Xilonen'],
        note: '36% multi-target RES Shred (15s) + Burst healing + 40% Cinder City DMG%.'
      }
    ]
  },
  {
    id: 'gi-kazuha',
    enkaId: '10000047',
    game: 'genshin',
    name: 'Kaedehara Kazuha',
    rarity: 5,
    element: 'Anemo',
    role: 'Sword · Swirl Buffer & Crowd Control',
    metaTier: 'T0.5',
    prydwenSlug: 'kaedehara-kazuha',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Freedom-Sworn', tier: 'BiS', note: 'Signature 5★ — EM + team ATK% and Normal/CA DMG buff' },
        { name: 'Xiphos\' Moonlight', tier: 'Great', note: '4★ — converts EM into team-wide Energy Recharge' },
        { name: 'Favonius Sword', tier: 'Great', note: '4★ — solves team ER needs' },
        { name: 'Iron Sting', tier: 'F2P', note: '4★ Craftable — 165 raw Elemental Mastery' }
      ],
      sets: [
        { name: 'Viridescent Venerer (4pc)', tier: 'BiS', note: '-40% Elemental RES on Swirl (irreplaceable)' }
      ],
      mainStats: {
        sands: ['Elemental Mastery', 'Energy Recharge%'],
        goblet: ['Elemental Mastery'],
        circlet: ['Elemental Mastery']
      },
      substats: ['Energy Recharge', 'Elemental Mastery', 'CRIT Rate (if Favonius)'],
      skillPriority: ['Burst', 'Skill', 'Normal Attack'],
      statTargets: [
        { key: 'em', label: 'Elemental Mastery', unit: '', min: 800, ideal: 980, weight: 1.8 },
        { key: 'er', label: 'Energy Recharge', unit: '%', min: 155, ideal: 180, weight: 1.5 }
      ]
    },
    teams: [
      {
        name: 'Universal Elemental Buffer',
        type: 'Meta',
        members: ['Neuvillette', 'Furina', 'Kazuha', 'Xilonen'],
        note: 'Every 1000 EM grants +40% Elemental DMG Bonus plus -40% VV RES shred.'
      }
    ]
  },
  {
    id: 'gi-nahida',
    enkaId: '10000073',
    game: 'genshin',
    name: 'Nahida',
    rarity: 5,
    element: 'Dendro',
    role: 'Catalyst · Dendro Enabler & Sub-DPS',
    metaTier: 'T0.5',
    prydwenSlug: 'nahida',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'A Thousand Floating Dreams', tier: 'BiS', note: 'Signature 5★ — 265 EM + EM/DMG buffs' },
        { name: 'Sacrificial Fragments', tier: 'Great', note: '4★ — 221 EM stat stick' },
        { name: 'Magic Guide', tier: 'F2P', note: '3★ R5 — strong in Hyperbloom/Quicken' },
        { name: 'The Widsith', tier: 'Good', note: '4★ for on-field Spread Nahida' }
      ],
      sets: [
        { name: 'Deepwood Memories (4pc)', tier: 'BiS', note: '-30% Dendro RES (mandatory on at least one team member)' },
        { name: 'Gilded Dreams (4pc)', tier: 'Great', note: 'Only if another ally already holds Deepwood' }
      ],
      mainStats: {
        sands: ['Elemental Mastery'],
        goblet: ['Elemental Mastery', 'Dendro DMG%'],
        circlet: ['Elemental Mastery', 'CRIT Rate', 'CRIT DMG']
      },
      substats: ['Elemental Mastery (800–1000)', 'CRIT Rate', 'CRIT DMG', 'Energy Recharge'],
      skillPriority: ['Skill', 'Burst', 'Normal Attack'],
      statTargets: [
        { key: 'em', label: 'Elemental Mastery', unit: '', min: 750, ideal: 950, weight: 1.8 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 45, ideal: 60, weight: 1.1 },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 100, ideal: 135, weight: 1.0 },
        { key: 'er', label: 'Energy Recharge', unit: '%', min: 120, ideal: 140, weight: 0.9 }
      ]
    },
    teams: [
      {
        name: 'Alhaitham Quickbloom',
        type: 'Meta',
        members: ['Alhaitham', 'Nahida', 'Yelan', 'Kuki Shinobu'],
        note: '100% uptime Dendro application and +250 EM buff to the active Carry.'
      },
      {
        name: 'Hyperbloom F2P',
        type: 'F2P',
        members: ['Nahida', 'Xingqiu', 'Kuki Shinobu', 'Fischl'],
        note: 'One of the highest damage-per-investment teams in Genshin Impact.'
      }
    ]
  },
  {
    id: 'gi-citlali',
    enkaId: '10000107',
    game: 'genshin',
    name: 'Citlali',
    rarity: 5,
    element: 'Cryo',
    role: 'Catalyst · Melt/Hydro Shredder & Shielder',
    metaTier: 'T0',
    prydwenSlug: 'citlali',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Starcaller\'s Watch', tier: 'BiS', note: 'Signature 5★ — 265 EM + +28% active character DMG' },
        { name: 'Thrilling Tales of Dragon Slayers', tier: 'F2P', note: '3★ R5 — +48% ATK to Pyro Carry (amazing F2P choice!)' },
        { name: 'Sacrificial Fragments', tier: 'Great', note: '4★ — stronger shield and extra Energy' }
      ],
      sets: [
        { name: 'Scroll of the Hero of Cinder City (4pc)', tier: 'BiS', note: '+40% Pyro/Hydro/Cryo DMG Bonus for the team' },
        { name: 'Tenacity of the Millelith (4pc)', tier: 'Great', note: 'Great if Xilonen already carries Cinder City' }
      ],
      mainStats: {
        sands: ['Energy Recharge%', 'Elemental Mastery'],
        goblet: ['Elemental Mastery'],
        circlet: ['Elemental Mastery']
      },
      substats: ['Energy Recharge (170–195%)', 'Elemental Mastery'],
      skillPriority: ['Skill', 'Burst', 'Normal Attack'],
      statTargets: [
        { key: 'em', label: 'Elemental Mastery', unit: '', min: 700, ideal: 950, weight: 1.7 },
        { key: 'er', label: 'Energy Recharge', unit: '%', min: 165, ideal: 190, weight: 1.7 }
      ]
    },
    teams: [
      {
        name: 'Pyro Melt Core',
        type: 'Meta',
        members: ['Mavuika', 'Citlali', 'Xilonen', 'Bennett'],
        note: 'Off-field Cryo application, -20% Pyro/Hydro RES shred, and EM-scaling shield.'
      }
    ]
  },
  {
    id: 'gi-yelan',
    enkaId: '10000060',
    game: 'genshin',
    name: 'Yelan',
    rarity: 5,
    element: 'Hydro',
    role: 'Bow · Off-Field Hydro Sub-DPS',
    metaTier: 'T0.5',
    prydwenSlug: 'yelan',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Aqua Simulacra', tier: 'BiS', note: 'Signature 5★ — 88.2% CRIT DMG, HP%, and +20% DMG' },
        { name: 'Favonius Warbow', tier: 'F2P', note: '4★ — most practical C0 weapon for smooth ER' },
        { name: 'Elegy for the End', tier: 'Great', note: '5★ EM/ATK% team buff in Vape comps' }
      ],
      sets: [
        { name: 'Emblem of Severed Fate (4pc)', tier: 'BiS', note: 'Converts Energy Recharge into huge Burst DMG' }
      ],
      mainStats: {
        sands: ['HP%', 'Energy Recharge%'],
        goblet: ['Hydro DMG%'],
        circlet: ['CRIT Rate', 'CRIT DMG']
      },
      substats: ['Energy Recharge (meet threshold first)', 'CRIT Rate', 'CRIT DMG', 'HP%'],
      skillPriority: ['Burst', 'Skill', 'Normal Attack'],
      statTargets: [
        { key: 'hp', label: 'HP', unit: '', min: 30000, ideal: 35000, weight: 1.3 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 65, ideal: 80, weight: 1.5 },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 140, ideal: 195, weight: 1.4 },
        { key: 'er', label: 'Energy Recharge', unit: '%', min: 170, ideal: 200, weight: 1.6 }
      ]
    },
    teams: [
      {
        name: 'Double Hydro Vaporize',
        type: 'Meta',
        members: ['Hu Tao', 'Yelan', 'Furina', 'Xilonen'],
        note: 'Fast Hydro application plus up to +50% ramping active DMG Bonus.'
      }
    ]
  },
  {
    id: 'gi-bennett',
    enkaId: '10000032',
    game: 'genshin',
    name: 'Bennett',
    rarity: 4,
    element: 'Pyro',
    role: 'Sword · Flat ATK Buffer & Healer',
    metaTier: 'T0',
    prydwenSlug: 'bennett',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Mistsplitter Reforged', tier: 'BiS', note: '5★ 674 Base ATK (highest ATK buff)' },
        { name: 'Aquila Favonia', tier: 'BiS', note: 'Standard 5★ — 674 Base ATK' },
        { name: 'Skyward Blade', tier: 'Great', note: 'Standard 5★ — 608 Base ATK + 55% ER' },
        { name: 'Sapwood Blade', tier: 'F2P', note: 'Sumeru Craftable 4★ — 565 Base ATK + ER' }
      ],
      sets: [
        { name: 'Noblesse Oblige (4pc)', tier: 'BiS', note: '+20% team ATK for 12s on Burst' },
        { name: 'Instructor (4pc)', tier: 'Great', note: '+120 EM in Melt/Vape comps' }
      ],
      mainStats: {
        sands: ['Energy Recharge%'],
        goblet: ['HP%'],
        circlet: ['Healing Bonus%', 'HP%']
      },
      substats: ['Energy Recharge (220–260%)', 'HP%', 'Flat HP'],
      skillPriority: ['Burst', 'Skill', 'Normal Attack'],
      statTargets: [
        { key: 'er', label: 'Energy Recharge', unit: '%', min: 215, ideal: 250, weight: 2.0 },
        { key: 'hp', label: 'HP', unit: '', min: 25000, ideal: 31000, weight: 1.2 }
      ]
    },
    teams: [
      {
        name: 'National / Melt / Hypercarry',
        type: 'F2P',
        members: ['Mavuika', 'Citlali', 'Xilonen', 'Bennett'],
        note: '1000+ Flat ATK buff and rapid healing: cornerstone of half the teams in Genshin.'
      }
    ]
  },
  {
    id: 'gi-raiden',
    enkaId: '10000052',
    game: 'genshin',
    name: 'Raiden Shogun',
    rarity: 5,
    element: 'Electro',
    role: 'Polearm · Burst DPS & Team Battery',
    metaTier: 'T1',
    prydwenSlug: 'raiden-shogun',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Engulfing Lightning', tier: 'BiS', note: 'Signature 5★ — converts ER into massive ATK%' },
        { name: 'The Catch', tier: 'F2P', note: 'Inazuma Fishing 4★ R5 — ER, Burst CRIT Rate, and +32% Burst DMG' },
        { name: 'Staff of Homa', tier: 'Great', note: '5★ CRIT DMG + ATK stat stick' }
      ],
      sets: [
        { name: 'Emblem of Severed Fate (4pc)', tier: 'BiS', note: 'Up to +75% Burst DMG scaling off Energy Recharge' }
      ],
      mainStats: {
        sands: ['Energy Recharge%', 'ATK%'],
        goblet: ['Electro DMG%', 'ATK%'],
        circlet: ['CRIT Rate', 'CRIT DMG']
      },
      substats: ['CRIT Rate', 'CRIT DMG', 'Energy Recharge (220–270%)', 'ATK%'],
      skillPriority: ['Burst', 'Skill', 'Normal Attack'],
      statTargets: [
        { key: 'atk', label: 'ATK', unit: '', min: 1700, ideal: 2100, weight: 1.1 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 62, ideal: 75, weight: 1.6 },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 130, ideal: 165, weight: 1.5 },
        { key: 'er', label: 'Energy Recharge', unit: '%', min: 220, ideal: 265, weight: 1.6 }
      ]
    },
    teams: [
      {
        name: 'Raiden Chevreuse Overload',
        type: 'Meta',
        members: ['Raiden Shogun', 'Xiangling', 'Chevreuse', 'Bennett'],
        note: 'Smooth rotation with endless Energy and -40% Electro/Pyro RES.'
      },
      {
        name: 'Raiden National',
        type: 'F2P',
        members: ['Raiden Shogun', 'Xiangling', 'Xingqiu', 'Bennett'],
        note: 'Timeless classic that is effortless to pilot.'
      }
    ]
  },
  {
    id: 'gi-xiangling',
    enkaId: '10000023',
    game: 'genshin',
    name: 'Xiangling',
    rarity: 4,
    element: 'Pyro',
    role: 'Polearm · Off-Field Pyro DPS',
    metaTier: 'T1',
    prydwenSlug: 'xiangling',
    source: 'Curated / Community Meta',
    build: {
      weapons: [
        { name: 'Staff of the Scarlet Sands', tier: 'BiS', note: '5★ — CRIT Rate + converts EM into ATK' },
        { name: 'The Catch', tier: 'F2P', note: 'Fishing 4★ R5 — best F2P polearm for Xiangling' },
        { name: 'Engulfing Lightning', tier: 'Great', note: '5★ — solves ER and grants ATK%' },
        { name: 'Dragon\'s Bane', tier: 'Great', note: '4★ R5 in Vaporize teams' }
      ],
      sets: [
        { name: 'Emblem of Severed Fate (4pc)', tier: 'BiS', note: '+20% ER and huge Pyronado Burst DMG' }
      ],
      mainStats: {
        sands: ['Energy Recharge%', 'Elemental Mastery', 'ATK%'],
        goblet: ['Pyro DMG%'],
        circlet: ['CRIT Rate', 'CRIT DMG']
      },
      substats: ['Energy Recharge (180–220%)', 'CRIT Rate', 'CRIT DMG', 'EM', 'ATK%'],
      skillPriority: ['Burst', 'Skill', 'Normal Attack'],
      statTargets: [
        { key: 'er', label: 'Energy Recharge', unit: '%', min: 185, ideal: 220, weight: 1.7 },
        { key: 'critRate', label: 'CRIT Rate', unit: '%', min: 60, ideal: 75, weight: 1.5 },
        { key: 'critDmg', label: 'CRIT DMG', unit: '%', min: 120, ideal: 155, weight: 1.4 },
        { key: 'em', label: 'Elemental Mastery', unit: '', min: 180, ideal: 280, weight: 1.1 }
      ]
    },
    teams: [
      {
        name: 'Childe International / National',
        type: 'F2P',
        members: ['Raiden Shogun', 'Xiangling', 'Xingqiu', 'Bennett'],
        note: 'Snapshots Bennett ATK buff onto Pyronado for continuous AoE Pyro DPS.'
      }
    ]
  }
];
