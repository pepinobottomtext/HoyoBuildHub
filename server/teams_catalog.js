// Curated, kit-accurate recommended teams across Genshin Impact, Honkai: Star Rail, and Zenless Zone Zero.
// Every member name matches the exact character name in the catalog so bidirectional cross-linking and
// clickable teammate links work cleanly with zero false matches or placeholder archetypes.

export const TEAMS_CATALOG = {
  genshin: [
    // --- Cryo / Freeze / Melt / Superconduct / Stellar-Conduct / Stellar Glimmer ---
    {
      name: 'Ayaka Premium Freeze (Escoffier)',
      type: 'Meta',
      members: ['Kamisato Ayaka', 'Escoffier', 'Furina', 'Shenhe'],
      note: 'Escoffier shreds 55% Cryo/Hydro RES and fuels Furina Fanfare while Shenhe multiplies Ayaka Burst ticks.'
    },
    {
      name: 'Ayaka Classic Freeze',
      type: 'Meta',
      members: ['Kamisato Ayaka', 'Shenhe', 'Kaedehara Kazuha', 'Sangonomiya Kokomi'],
      note: 'Classic grouping Freeze core: Kazuha groups and VV-shreds while Kokomi provides steady AoE Hydro and TTDS.'
    },
    {
      name: 'Skirk Premium Freeze',
      type: 'Meta',
      members: ['Skirk', 'Escoffier', 'Furina', 'Shenhe'],
      note: 'All-Cryo/Hydro team maximizes Skirk A4 modifier and Escoffier 55% Cryo/Hydro RES shred.'
    },
    {
      name: 'Skirk ATK SPD Shield Freeze',
      type: 'Meta',
      members: ['Skirk', 'Escoffier', 'Furina', 'Dahlia'],
      note: 'Dahlia shields Skirk and boosts Normal Attack speed while keeping the strict Hydro/Cryo team condition.'
    },
    {
      name: 'Skirk F2P Freeze',
      type: 'F2P',
      members: ['Skirk', 'Xingqiu', 'Charlotte', 'Dahlia'],
      note: 'Accessible all-Hydro/Cryo roster providing shielding, team healing, and reliable off-field Hydro.'
    },
    {
      name: 'Lohen Premium Freeze',
      type: 'Meta',
      members: ['Lohen', 'Escoffier', 'Furina', 'Shenhe'],
      note: 'High off-field DPS from Escoffier and Furina directly amplifies Lohen NA/CA damage while shredding Cryo RES.'
    },
    {
      name: 'Lohen Stellar Glimmer Freeze',
      type: 'Meta',
      members: ['Lohen', 'Vodyanitsa', 'Odette', 'Dahlia'],
      note: 'Vodyanitsa buffs Freeze and provides healing/IR while Odette adds continuous off-field Cryo and Stellar Glimmer DMG.'
    },
    {
      name: 'Wriothesley Reverse Melt',
      type: 'Meta',
      members: ['Wriothesley', 'Bennett', 'Xiangling', 'Shenhe'],
      note: 'Xiangling and Bennett sustain rapid Pyro aura so Wriothesley melts Charge Attacks and N5 hits cleanly.'
    },
    {
      name: 'Wriothesley Burnmelt',
      type: 'Meta',
      members: ['Wriothesley', 'Emilie', 'Bennett', 'Thoma'],
      note: 'Emilie turns Burning into strong sub-DPS while Thoma shields and maintains Pyro aura for safe Reverse Melt.'
    },
    {
      name: 'Wriothesley Escoffier Freeze',
      type: 'Meta',
      members: ['Wriothesley', 'Escoffier', 'Furina', 'Yelan'],
      note: 'Smooth single-target Freeze core leveraging Escoffier RES shred and dual off-field Hydro DMG.'
    },
    {
      name: 'Ganyu Burnmelt',
      type: 'Meta',
      members: ['Ganyu', 'Emilie', 'Bennett', 'Dehya'],
      note: 'Dehya gives interruption resistance and off-field Pyro to keep Burning active for Ganyu Frostflake Melts.'
    },
    {
      name: 'Ganyu Classic Melt',
      type: 'Meta',
      members: ['Ganyu', 'Bennett', 'Xiangling', 'Zhongli'],
      note: 'Zhongli shield protects Charged Shots while Bennett and Xiangling enable consistent high-multiplier Melt.'
    },
    {
      name: 'Ganyu Morgana Freeze',
      type: 'Meta',
      members: ['Ganyu', 'Venti', 'Mona', 'Diona'],
      note: 'Venti quadratic Burst grouping amplifies Ganyu icicle AoE while Mona Omen extends Freeze burst windows.'
    },
    {
      name: 'Kaeya Rosaria Reverse Melt',
      type: 'F2P',
      members: ['Kaeya', 'Rosaria', 'Bennett', 'Xiangling'],
      note: 'Quickswap 4-star Reverse Melt classic with high energy generation and strong AoE Cryo/Pyro overlap.'
    },
    {
      name: 'Chongyun National Melt',
      type: 'F2P',
      members: ['Chongyun', 'Bennett', 'Xiangling', 'Xingqiu'],
      note: 'Chongyun Cryo infusion lets Bennett and normal attacks trigger Melts while nuking with triple-Melt Burst.'
    },
    {
      name: 'Eula Hypercarry Physical',
      type: 'Meta',
      members: ['Eula', 'Raiden Shogun', 'Furina', 'Mika'],
      note: 'Raiden triggers Superconduct and batteries Eula Burst while Mika provides team healing for Furina Fanfare and ATK SPD.'
    },
    {
      name: 'Eula Classic Superconduct',
      type: 'F2P',
      members: ['Eula', 'Fischl', 'Rosaria', 'Diona'],
      note: 'Consistent Superconduct, Cryo battery, CRIT sharing from Rosaria, and shielding/healing from Diona.'
    },
    {
      name: 'Freminet Physical Shatter',
      type: 'F2P',
      members: ['Freminet', 'Xingqiu', 'Fischl', 'Mika'],
      note: 'Xingqiu and Fischl enable Freeze/Shatter and Superconduct while Mika buffs ATK SPD and Physical DMG.'
    },
    {
      name: 'Qiqi Clam Driver Taser',
      type: 'F2P',
      members: ['Qiqi', 'Furina', 'Fischl', 'Beidou'],
      note: 'On-field Qiqi maxes Ocean-Hued Clam bubbles and Furina Fanfare while driving Fischl and Beidou off-field Electro.'
    },
    {
      name: 'Aloy Reverse Melt Quickswap',
      type: 'F2P',
      members: ['Aloy', 'Bennett', 'Xiangling', 'Kaedehara Kazuha'],
      note: 'Kazuha groups Aloy Chillwater Bomblets to trigger Rushing Ice while setting up Reverse Melt Burst nukes.'
    },
    {
      name: 'Sandrone Stellar-Conduct Hypercarry',
      type: 'Meta',
      members: ['Sandrone', 'Valeriy', 'Alyosha', 'Shenhe'],
      note: 'Activates Sandrone Radiance: Stellar-Conduct state with Valeriy shield/buffs, Alyosha healing/marks, and Shenhe Cryo quills.'
    },
    {
      name: 'Sandrone Dual Stellar-Conduct',
      type: 'Meta',
      members: ['Sandrone', 'Mitya', 'Valeriy', 'Alyosha'],
      note: 'Dual Cryo/Electro Stellar-Conduct core pairing Sandrone Charged Attacks with Mitya and full Electro support.'
    },
    {
      name: 'Mitya Stellar-Conduct Carry',
      type: 'Meta',
      members: ['Mitya', 'Odette', 'Valeriy', 'Alyosha'],
      note: 'Odette provides dense off-field Cryo aura so Mitya consistently triggers Stellar-Conduct under Valeriy and Alyosha buffs.'
    },
    {
      name: 'Mitya Escoffier Stellar-Conduct',
      type: 'Meta',
      members: ['Mitya', 'Escoffier', 'Valeriy', 'Rosaria'],
      note: 'Double off-field Cryo keeps aura dominant for Mitya reaction triggers while Valeriy shields and amps Electro DMG.'
    },
    {
      name: 'Vesna Stellar Swirl Premium',
      type: 'Meta',
      members: ['Vesna', 'Vodyanitsa', 'Odette', 'Prune'],
      note: 'Full Stellar Swirl & Glimmer core: Vodyanitsa heals and buffs Stellar Swirl, Odette supplies off-field Cryo, and Prune amplifies Swirl.'
    },
    {
      name: 'Vesna Freeze Swirl',
      type: 'Meta',
      members: ['Vesna', 'Vodyanitsa', 'Escoffier', 'Furina'],
      note: 'High off-field Hydro/Cryo application fuels Vesna enhanced 3-stage Skill combos and Furina Fanfare.'
    },
    {
      name: 'Cryo Traveler Freeze',
      type: 'F2P',
      members: ['Traveler (Cryo)', 'Xingqiu', 'Kaedehara Kazuha', 'Charlotte'],
      note: 'Flexible Cryo application paired with Hydro off-fielders, Anemo VV shred, and team healing.'
    },

    // --- Pyro / Vaporize / Overload / Burning / Hexerei ---
    {
      name: 'Diluc Plunge Vaporize',
      type: 'Meta',
      members: ['Diluc', 'Xianyun', 'Furina', 'Bennett'],
      note: 'Xianyun unlocks Diluc high-multiplier Dragonstrike Plunges while Furina and Bennett supercharge every Vaporize.'
    },
    {
      name: 'Gaming Premium Plunge Melt',
      type: 'Meta',
      members: ['Gaming', 'Xianyun', 'Citlali', 'Bennett'],
      note: 'Citlali Cryo application and Pyro RES shred allow Gaming to Forward Melt Xianyun-buffed plunges for huge nukes.'
    },
    {
      name: 'Gaming Plunge Vaporize',
      type: 'Meta',
      members: ['Gaming', 'Xianyun', 'Furina', 'Bennett'],
      note: 'Xianyun heals for Furina Fanfare and massively boosts Gaming Plunge Skill hits.'
    },
    {
      name: 'Lyney Mono Pyro',
      type: 'Meta',
      members: ['Lyney', 'Bennett', 'Kaedehara Kazuha', 'Zhongli'],
      note: '3-Pyro core maximizes Lyney A4 damage bonus while Zhongli guarantees uninterrupted Charged Shots.'
    },
    {
      name: 'Lyney Hexerei Shield Pyro',
      type: 'Meta',
      members: ['Lyney', 'Durin', 'Nicole', 'Bennett'],
      note: 'Nicole shields and grants a huge Flat ATK buff while Durin Purity form shreds Pyro RES.'
    },
    {
      name: 'Yoimiya Double Hydro Vaporize',
      type: 'Meta',
      members: ['Yoimiya', 'Yelan', 'Xingqiu', 'Zhongli'],
      note: 'Zhongli shield lets Yoimiya finish her N5 Vaporize string uninterrupted alongside dual off-field Hydro.'
    },
    {
      name: 'Yoimiya Overload Chevreuse',
      type: 'Meta',
      members: ['Yoimiya', 'Chevreuse', 'Fischl', 'Bennett'],
      note: 'Pyro/Electro-only Overload team giving Yoimiya 40% Pyro RES shred, ATK%, and seamless single-target DPS.'
    },
    {
      name: 'Yoimiya Yun Jin Hypercarry',
      type: 'F2P',
      members: ['Yoimiya', 'Yelan', 'Yun Jin', 'Bennett'],
      note: 'Yun Jin Flat Normal Attack DMG buff pairs directly with Yoimiya fast NA string.'
    },
    {
      name: 'Klee Mono Pyro',
      type: 'Meta',
      members: ['Klee', 'Bennett', 'Xiangling', 'Kaedehara Kazuha'],
      note: 'High particle generation feeds Xiangling Burst while Kazuha groups Klee Jumpy Dumpty mines and shreds Pyro RES.'
    },
    {
      name: 'Klee Hexerei Overload',
      type: 'Meta',
      members: ['Klee', 'Durin', 'Fischl', 'Chevreuse'],
      note: 'Durin and Chevreuse stack Pyro/Electro RES shred while Klee drives rapid Overload reactions.'
    },
    {
      name: 'Yanfei Vaporize',
      type: 'F2P',
      members: ['Yanfei', 'Xingqiu', 'Bennett', 'Sucrose'],
      note: 'Classic 4-star Vaporize team with Sucrose EM share and Xingqiu interruption resistance for Charged Attacks.'
    },
    {
      name: 'Amber Elegy / Melt Support',
      type: 'F2P',
      members: ['Amber', 'Hu Tao', 'Xingqiu', 'Kaedehara Kazuha'],
      note: 'Amber applies rapid Pyro for VV Swirl setups and holds Elegy for the End or Instructor to buff Hu Tao.'
    },
    {
      name: 'Amber Baron Bunny Melt',
      type: 'F2P',
      members: ['Amber', 'Rosaria', 'Bennett', 'Sucrose'],
      note: 'C2+ manual Baron Bunny detonation triggers massive Reverse/Forward Melt bursts under Sucrose EM buffs.'
    },
    {
      name: 'Xinyan Overload / Physical Spin',
      type: 'F2P',
      members: ['Xinyan', 'Bennett', 'Fischl', 'Rosaria'],
      note: 'Superconduct from Fischl and Rosaria shreds Physical RES for Xinyan Burst and Charged Attack spin.'
    },
    {
      name: 'Dehya Mono Pyro',
      type: 'Meta',
      members: ['Dehya', 'Bennett', 'Xiangling', 'Kaedehara Kazuha'],
      note: 'Solves Dehya ER needs with triple Pyro particles while Kazuha and Bennett buff her Burst punches.'
    },
    {
      name: 'Thoma Burgeon',
      type: 'F2P',
      members: ['Thoma', 'Nahida', 'Xingqiu', 'Baizhu'],
      note: 'Full-EM Thoma triggers slow, controlled Burgeon explosions while shielding against self-damage.'
    },
    {
      name: 'Pyro Traveler Overload',
      type: 'F2P',
      members: ['Traveler (Pyro)', 'Chevreuse', 'Fischl', 'Bennett'],
      note: 'Pyro Traveler activates Scroll of the Hero of Cinder City to grant 40% Elemental DMG% in Pyro/Electro cores.'
    },
    {
      name: 'Pyro Traveler Kinich Burning',
      type: 'F2P',
      members: ['Kinich', 'Traveler (Pyro)', 'Emilie', 'Bennett'],
      note: 'Cinder City Pyro Traveler reliably refreshes Burning and buffs Dendro DMG% for Kinich and Emilie.'
    },
    {
      name: 'Varka Hexerei Dual-Pyro Anemo',
      type: 'Meta',
      members: ['Varka', 'Durin', 'Nicole', 'Venti'],
      note: 'Meets all of Varka team conditions: 2 Hexerei units (Durin/Nicole), 2 Anemo, and 2 Pyro for maximum dual-element DMG.'
    },
    {
      name: 'Varka Anemo Carry',
      type: 'Meta',
      members: ['Varka', 'Durin', 'Bennett', 'Faruzan'],
      note: 'Durin provides Hexerei synergy and Anemo/Pyro RES shred while Faruzan and Bennett supercharge Varka personal output.'
    },
    {
      name: 'Durin Nicole Pyro Core',
      type: 'Meta',
      members: ['Arlecchino', 'Durin', 'Nicole', 'Kaedehara Kazuha'],
      note: 'Nicole shields and grants large Flat ATK while Durin Purity form shreds Pyro RES for effortless Mono Pyro.'
    },

    // --- Hydro / Bloom / Vaporize / Lunar-Charged ---
    {
      name: 'Mualani Forward Vaporize',
      type: 'Meta',
      members: ['Mualani', 'Mavuika', 'Xilonen', 'Citlali'],
      note: 'Mavuika applies off-field Pyro while Xilonen and Citlali shred Hydro RES for colossal Sharky Bite Vaporizes.'
    },
    {
      name: 'Mualani Burnvape',
      type: 'Meta',
      members: ['Mualani', 'Xiangling', 'Emilie', 'Xilonen'],
      note: 'Emilie sustains Burning aura so Mualani cleanly Forward Vaporizes every bite with Xilonen RES shred.'
    },
    {
      name: 'Mualani F2P Vaporize',
      type: 'F2P',
      members: ['Mualani', 'Xiangling', 'Sucrose', 'Candace'],
      note: 'Candace grants Hydro Resonance and Normal Attack DMG% while Sucrose shares huge EM for big Vaporize hits.'
    },
    {
      name: 'Tartaglia International',
      type: 'Meta',
      members: ['Tartaglia', 'Xiangling', 'Bennett', 'Kaedehara Kazuha'],
      note: 'Iconic AoE Vaporize team: Childe fast Hydro lets Xiangling Pyronado Vaporize every hit after Kazuha double-Swirl.'
    },
    {
      name: 'Kamisato Ayato Hyperbloom',
      type: 'Meta',
      members: ['Kamisato Ayato', 'Nahida', 'Kuki Shinobu', 'Yelan'],
      note: 'Comfy AoE Hydro driver generating abundant Dendro Cores for EM Kuki Shinobu Hyperblooms.'
    },
    {
      name: 'Kamisato Ayato Soup / Vape',
      type: 'Meta',
      members: ['Kamisato Ayato', 'Bennett', 'Xiangling', 'Kaedehara Kazuha'],
      note: 'Ayato Burst and slashes mix smoothly with Bennett/Xiangling Vaporize and Kazuha grouping.'
    },
    {
      name: 'Nilou Bountiful Bloom Premium',
      type: 'Meta',
      members: ['Nilou', 'Nahida', 'Lauma', 'Sangonomiya Kokomi'],
      note: 'Strict Hydro/Dendro comp pairing Nilou Bountiful Cores with Lauma Lunar-Bloom buffs and Kokomi on-field healing.'
    },
    {
      name: 'Nilou Classic Bloom',
      type: 'Meta',
      members: ['Nilou', 'Nahida', 'Sangonomiya Kokomi', 'Collei'],
      note: 'Fast frontloaded Dendro from Nahida and Collei feeds AoE Bountiful Core detonations with Kokomi sustaining.'
    },
    {
      name: 'Nilou F2P Bloom',
      type: 'F2P',
      members: ['Nilou', 'Traveler (Dendro)', 'Collei', 'Barbara'],
      note: 'Budget all-Hydro/Dendro Bloom team using full-EM Barbara as the safe on-field trigger and healer.'
    },
    {
      name: 'Kokomi Mono Hydro',
      type: 'Meta',
      members: ['Sangonomiya Kokomi', 'Furina', 'Yelan', 'Kaedehara Kazuha'],
      note: 'On-field Kokomi Burst heals the full team for instant Furina Fanfare while driving Yelan dice and Hydro Resonance.'
    },
    {
      name: 'Sigewinne Furina Skill Buffer',
      type: 'Meta',
      members: ['Furina', 'Sigewinne', 'Escoffier', 'Yelan'],
      note: 'Sigewinne team-wide Skill healing maxes Furina Fanfare immediately while buffing Furina and Escoffier off-field Skills.'
    },
    {
      name: 'Sigewinne Navia Double Hydro',
      type: 'Meta',
      members: ['Navia', 'Furina', 'Sigewinne', 'Chiori'],
      note: 'Comfortable Furina healer that provides Hydro aura for Crystallize shards and boosts Chiori/Furina Skill ticks.'
    },
    {
      name: 'Mona Freeze / Nuke Buffer',
      type: 'Meta',
      members: ['Skirk', 'Mona', 'Escoffier', 'Shenhe'],
      note: 'Mona Omen DMG% buff and Thrilling Tales give massive burst-window amplification in Hydro/Cryo teams.'
    },
    {
      name: 'Barbara Hyperbloom Driver',
      type: 'F2P',
      members: ['Barbara', 'Nahida', 'Kuki Shinobu', 'Xingqiu'],
      note: 'Safe on-field Hydro Catalyst driver creating constant Dendro Cores with full team healing.'
    },
    {
      name: 'Candace Arlecchino Vaporize',
      type: 'F2P',
      members: ['Arlecchino', 'Candace', 'Bennett', 'Kaedehara Kazuha'],
      note: 'C6 Candace offers AoE off-field Hydro and a Normal Attack DMG% buff tailored to Arlecchino.'
    },
    {
      name: 'Hydro Traveler Hyperbloom',
      type: 'F2P',
      members: ['Traveler (Hydro)', 'Nahida', 'Kuki Shinobu', 'Xingqiu'],
      note: 'Generates Sourcewater Droplets and extra Hydro hits alongside Xingqiu in an accessible Hyperbloom core.'
    },

    // --- Electro / Aggravate / Overload / Lunar-Charged ---
    {
      name: 'Flins Premium Lunar-Charged',
      type: 'Meta',
      members: ['Flins', 'Ineffa', 'Columbina', 'Jahoda'],
      note: 'Full Nod-Krai Lunar-Charged core: Ineffa shields and converts EC, Columbina massively buffs Lunar DMG, and Jahoda heals/swirls.'
    },
    {
      name: 'Flins F2P Lunar-Charged',
      type: 'F2P',
      members: ['Flins', 'Ineffa', 'Aino', 'Sucrose'],
      note: 'Sucrose shares huge EM (which directly scales Lunar-Charged) while Aino supplies off-field Hydro for Flins bursts.'
    },
    {
      name: 'Ineffa Lunar-Charged Taser',
      type: 'Meta',
      members: ['Neuvillette', 'Furina', 'Ineffa', 'Kaedehara Kazuha'],
      note: 'Ineffa shields Neuvillette and upgrades all Electro-Charged procs into crit-capable Lunar-Charged damage.'
    },
    {
      name: 'Clorinde Overload Chevreuse',
      type: 'Meta',
      members: ['Clorinde', 'Chevreuse', 'Mavuika', 'Iansan'],
      note: 'High-tempo Overload comp stacking Chevreuse RES shred with Mavuika off-field Pyro and Iansan ATK buffs.'
    },
    {
      name: 'Clorinde Aggravate',
      type: 'Meta',
      members: ['Clorinde', 'Fischl', 'Nahida', 'Kaedehara Kazuha'],
      note: 'Clorinde rapid Electro hits spam Fischl A4 passive for explosive single-target and AoE Aggravate DPS.'
    },
    {
      name: 'Varesa Overload Plunge',
      type: 'Meta',
      members: ['Varesa', 'Chevreuse', 'Mavuika', 'Iansan'],
      note: 'Varesa constant movement maxes Iansan ATK buff effortlessly while Chevreuse and Mavuika fuel Overload.'
    },
    {
      name: 'Varesa Xianyun Plunge',
      type: 'Meta',
      members: ['Varesa', 'Xianyun', 'Furina', 'Iansan'],
      note: 'Xianyun flat Plunge DMG and Furina Fanfare turn Varesa high-speed Electro plunges into a hypercarry powerhouse.'
    },
    {
      name: 'Keqing Aggravate',
      type: 'Meta',
      members: ['Keqing', 'Fischl', 'Nahida', 'Kaedehara Kazuha'],
      note: 'Fast Electro application triggers Fischl A4 on cooldown with smooth quickswap Burst i-frames.'
    },
    {
      name: 'Yae Miko Aggravate',
      type: 'Meta',
      members: ['Yae Miko', 'Fischl', 'Nahida', 'Kaedehara Kazuha'],
      note: 'Yae Sesshou Sakura turrets and Burst benefit heavily from Nahida EM share and Kazuha Electro DMG%.'
    },
    {
      name: 'Yae Miko Tighnari Spread',
      type: 'Meta',
      members: ['Tighnari', 'Yae Miko', 'Nahida', 'Zhongli'],
      note: 'Premier Dual-DPS Quicken quickswap: Yae turrets maintain Electro while Tighnari fires rapid Spread Charged Shots.'
    },
    {
      name: 'Cyno Premium Quickbloom',
      type: 'Meta',
      members: ['Cyno', 'Furina', 'Nahida', 'Baizhu'],
      note: 'Baizhu long-duration healing and interruption resistance match Cyno field time while Furina enables both Aggravate and Hyperbloom.'
    },
    {
      name: 'Sethos Aggravate',
      type: 'F2P',
      members: ['Sethos', 'Fischl', 'Nahida', 'Lan Yan'],
      note: 'EM-scaling Charged/Burst Electro DPS protected by Lan Yan VV shield while driving Fischl A4.'
    },
    {
      name: 'Raiden Sara Hypercarry',
      type: 'Meta',
      members: ['Raiden Shogun', 'Kujou Sara', 'Kaedehara Kazuha', 'Bennett'],
      note: 'C6 Kujou Sara grants 60% Electro CRIT DMG and ATK% to maximize Raiden Burst initial slash.'
    },
    {
      name: 'Beidou Sucrose Taser',
      type: 'F2P',
      members: ['Sucrose', 'Fischl', 'Beidou', 'Xingqiu'],
      note: 'Classic 4-star AoE Taser combining Beidou high-damage chain lightning with damage reduction from Beidou + Xingqiu.'
    },
    {
      name: 'Ororon Electro-Charged Driver',
      type: 'F2P',
      members: ['Ifa', 'Ororon', 'Furina', 'Fischl'],
      note: 'Ororon activates Cinder City off-field whenever Electro-Charged procs while Ifa swirls and drives AoE reactions.'
    },
    {
      name: 'Razor Thundering Furry (EM)',
      type: 'F2P',
      members: ['Razor', 'Bennett', 'Nahida', 'Xingqiu'],
      note: 'C6 Bennett Pyro infusion + Razor Electro Burst triggers simultaneous Burgeon, Overload, and Hyperbloom.'
    },
    {
      name: 'Lisa Aggravate / DEF Shred',
      type: 'F2P',
      members: ['Lisa', 'Fischl', 'Nahida', 'Yaoyao'],
      note: 'Lisa A4 Passive provides rare 15% DEF shred while driving Fischl A4 and Aggravate procs.'
    },
    {
      name: 'Dori Aggravate / Quickbloom',
      type: 'F2P',
      members: ['Dori', 'Furina', 'Nahida', 'Fischl'],
      note: 'Dori heals, restores flat Energy, and at C6 infuses Electro on-field to drive Furina/Nahida Quickbloom.'
    },
    {
      name: 'Electro Traveler Battery Core',
      type: 'F2P',
      members: ['Traveler (Electro)', 'Beidou', 'Xingqiu', 'Sucrose'],
      note: 'Abundance Amulets solve high Burst ER costs for Beidou while triggering off-field Electro-Charged.'
    },

    // --- Anemo / Plunge / Rainbow / Swirl ---
    {
      name: 'Xiao FFXX Hypercarry',
      type: 'Meta',
      members: ['Xiao', 'Xianyun', 'Furina', 'Faruzan'],
      note: 'Xiao best-in-slot team: C6 Faruzan shreds Anemo RES and batteries, Xianyun buffs Plunge DMG, and Furina amps everything.'
    },
    {
      name: 'Wanderer Hypercarry',
      type: 'Meta',
      members: ['Wanderer', 'Faruzan', 'Bennett', 'Zhongli'],
      note: 'Zhongli shield prevents mid-air knockback while Faruzan and Bennett skyrocket Wanderer Normal/Charged output.'
    },
    {
      name: 'Wanderer Furina Freeze-Carry',
      type: 'Meta',
      members: ['Wanderer', 'Faruzan', 'Furina', 'Mika'],
      note: 'Mika heals for Furina Fanfare and grants ATK SPD + Cryo infusion CRIT Rate for Wanderer.'
    },
    {
      name: 'Chasca Rainbow Melt/Vape',
      type: 'Meta',
      members: ['Chasca', 'Furina', 'Citlali', 'Bennett'],
      note: 'Three distinct PHEC teammates guarantee converted Shadowhunt Shells triggering Vaporize and Melt every volley.'
    },
    {
      name: 'Chasca Overload/Vape F2P',
      type: 'F2P',
      members: ['Chasca', 'Ororon', 'Bennett', 'Layla'],
      note: 'Accessible triple-PHEC team giving Chasca shielding, Cinder City DMG%, and Bennett ATK buffs.'
    },
    {
      name: 'Jean Sunfire Furina',
      type: 'Meta',
      members: ['Furina', 'Jean', 'Bennett', 'Raiden Shogun'],
      note: 'Jean instant team heal maxes Furina Fanfare while Bennett + Jean Burst self-Swirl rapid AoE Pyro.'
    },
    {
      name: 'Shikanoin Heizou National / Taser',
      type: 'F2P',
      members: ['Shikanoin Heizou', 'Faruzan', 'Bennett', 'Furina'],
      note: 'Heizou stacks Declension via Swirls for huge Heartstopper Strike punches amplified by Faruzan and Furina.'
    },
    {
      name: 'Yumemizuki Mizuki Swirl Taser',
      type: 'Meta',
      members: ['Yumemizuki Mizuki', 'Furina', 'Ororon', 'Ineffa'],
      note: 'Mizuki glides on-field healing and buffing team Swirl DMG while Furina, Ororon, and Ineffa trigger continuous Lunar/Electro-Charged.'
    },
    {
      name: 'Yumemizuki Mizuki F2P Swirl',
      type: 'F2P',
      members: ['Yumemizuki Mizuki', 'Fischl', 'Yae Miko', 'Furina'],
      note: 'Pure off-field turret team letting Mizuki float safely while swirling Electro and Hydro non-stop.'
    },
    {
      name: 'Ifa Furina Sayu Anemo',
      type: 'F2P',
      members: ['Ifa', 'Furina', 'Sayu', 'Faruzan'],
      note: 'Sayu tops up Furina Fanfare alongside Ifa while Faruzan shreds Anemo RES for Ifa personal Anemo DMG.'
    },
    {
      name: 'Sayu Roll-Vape / Furina Healer',
      type: 'F2P',
      members: ['Sayu', 'Furina', 'Xiangling', 'Bennett'],
      note: 'Sayu team-wide Burst heal enables Furina Fanfare while rolling through enemies with VV shred and Pyronado.'
    },
    {
      name: 'Lan Yan VV Shield Driver',
      type: 'F2P',
      members: ['Arlecchino', 'Yelan', 'Bennett', 'Lan Yan'],
      note: 'Lan Yan combines a massive element-absorbing shield, Viridescent Venerer shred, and Thrilling Tales in one slot.'
    },
    {
      name: 'Lynette Anemo Sub-DPS / VV',
      type: 'F2P',
      members: ['Lyney', 'Bennett', 'Xiangling', 'Lynette'],
      note: 'Lynette provides VV Pyro shred, a taunt decoy for safe Charged Shots, and Fontaine ATK% passive.'
    },
    {
      name: 'Prune Swirl Buffer Core',
      type: 'Meta',
      members: ['Neuvillette', 'Furina', 'Prune', 'Xilonen'],
      note: 'Prune converts her Oathhammer into Hydro via Swirl to buff Hydro carries alongside VV shred.'
    },
    {
      name: 'Venti Freeze / Grouping',
      type: 'Meta',
      members: ['Venti', 'Furina', 'Ganyu', 'Charlotte'],
      note: 'Dominates groupable AoE floors with energy refund and massive quadratic Swirl + Cryo overlap.'
    },
    {
      name: 'Anemo Traveler VV Support',
      type: 'F2P',
      members: ['Traveler (Anemo)', 'Fischl', 'Beidou', 'Xingqiu'],
      note: 'Provides Viridescent Venerer shred and C6 20% Elemental RES shred in budget Taser comps.'
    },

    // --- Geo / Crystallize / Lunar-Crystallize ---
    {
      name: 'Zibai Lunar-Crystallize Premium',
      type: 'Meta',
      members: ['Zibai', 'Illuga', 'Linnea', 'Columbina'],
      note: 'Full Lunar-Crystallize synergy: Columbina triggers Hydro/Lunar buffs, Illuga scales Geo/Lunar-Crystallize DMG from EM, and Linnea shreds Geo RES & heals.'
    },
    {
      name: 'Zibai F2P Lunar-Crystallize',
      type: 'F2P',
      members: ['Zibai', 'Illuga', 'Aino', 'Gorou'],
      note: 'Budget Lunar-Crystallize core with Aino Hydro aura, Illuga buffs, and Gorou DEF/Geo support.'
    },
    {
      name: 'Navia Xilonen Double Pyro',
      type: 'Meta',
      members: ['Navia', 'Xilonen', 'Bennett', 'Mavuika'],
      note: 'Xilonen shreds Geo/Pyro RES and activates Cinder City while Mavuika generates steady Crystallize shards for Navia Gunbrella.'
    },
    {
      name: 'Navia Chiori Double Geo',
      type: 'Meta',
      members: ['Navia', 'Chiori', 'Bennett', 'Xiangling'],
      note: 'Chiori brings strong off-field Geo DPS and particles alongside Double Pyro ATK resonance.'
    },
    {
      name: 'Arataki Itto Mono Geo',
      type: 'Meta',
      members: ['Arataki Itto', 'Gorou', 'Chiori', 'Zhongli'],
      note: 'Classic Mono Geo: Gorou maximizes DEF/Geo CRIT DMG while Zhongli Pillar unlocks Chiori second Tamoto doll.'
    },
    {
      name: 'Arataki Itto Furina Geo',
      type: 'Meta',
      members: ['Arataki Itto', 'Gorou', 'Furina', 'Xilonen'],
      note: 'High-ceiling Itto team using Xilonen healing/shred (at C2+ or 2 PHEC) or Linnea to enable Furina Fanfare.'
    },
    {
      name: 'Noelle Furina Wet Rock',
      type: 'Meta',
      members: ['Noelle', 'Furina', 'Yelan', 'Chiori'],
      note: 'On-field Noelle heals the entire party through Furina HP drain while triggering Yelan and Chiori off-field damage.'
    },
    {
      name: 'Noelle Classic Mono Geo',
      type: 'F2P',
      members: ['Noelle', 'Gorou', 'Albedo', 'Yun Jin'],
      note: 'Triple/Quad Geo battery setup buffing Noelle DEF-scaling Sweeping Time slashes with Yun Jin NA bonus.'
    },
    {
      name: 'Albedo Chiori Double Geo Core',
      type: 'Meta',
      members: ['Hu Tao', 'Xingqiu', 'Albedo', 'Zhongli'],
      note: 'Classic Double Geo Hu Tao: Zhongli shield + Geo Resonance + Albedo 125 EM share and off-field Solar Isotoma procs.'
    },
    {
      name: 'Ningguang Double Geo Pyro',
      type: 'F2P',
      members: ['Ningguang', 'Zhongli', 'Bennett', 'Xiangling'],
      note: 'Ningguang Jade Screen buffs Geo DMG% while Zhongli shreds Geo RES and Bennett/Xiangling add strong AoE Pyro.'
    },
    {
      name: 'Geo Traveler Navia Battery',
      type: 'F2P',
      members: ['Navia', 'Traveler (Geo)', 'Bennett', 'Xiangling'],
      note: 'Geo Traveler funnels huge Geo energy particles, activates Geo Resonance, and grants +10% CRIT Rate inside Burst.'
    },

    // --- Dendro / Burning / Bloom / Lunar-Bloom / Quicken ---
    {
      name: 'Nefer Premium Lunar-Bloom',
      type: 'Meta',
      members: ['Nefer', 'Lauma', 'Columbina', 'Baizhu'],
      note: 'Nefer consumes Verdant Dew for Shadow Dance Lunar-Bloom Charged Attacks supercharged by Lauma and Columbina.'
    },
    {
      name: 'Nefer F2P Lunar-Bloom',
      type: 'F2P',
      members: ['Nefer', 'Lauma', 'Aino', 'Yaoyao'],
      note: 'Accessible Lunar-Bloom setup with Aino off-field Hydro and Yaoyao Dendro healing/resonance.'
    },
    {
      name: 'Kinich Burning Premium',
      type: 'Meta',
      members: ['Kinich', 'Emilie', 'Mavuika', 'Bennett'],
      note: 'Emilie turns Burning into massive off-field Dendro DPS while Mavuika Cinder City and Bennett buff Kinich Scalespiker Cannons.'
    },
    {
      name: 'Kinich Iansan Burning',
      type: 'Meta',
      members: ['Kinich', 'Emilie', 'Iansan', 'Thoma'],
      note: 'Kinich constant grappling keeps Iansan ATK buff maxed while Thoma shields and maintains Burning.'
    },
    {
      name: 'Tighnari Quickswap Spread',
      type: 'Meta',
      members: ['Tighnari', 'Fischl', 'Nahida', 'Kirara'],
      note: 'Comfy Spread team with Kirara shield/Dendro Resonance and rapid 12s quickswap rotations.'
    },
    {
      name: 'Alhaitham Baizhu Quickbloom',
      type: 'Meta',
      members: ['Alhaitham', 'Furina', 'Baizhu', 'Kuki Shinobu'],
      note: 'Baizhu team healing fuels Furina Fanfare while buffing Spread and Hyperbloom procs.'
    },
    {
      name: 'Kaveh Shatterbloom / Bloom',
      type: 'F2P',
      members: ['Kaveh', 'Xingqiu', 'Nahida', 'Nilou'],
      note: 'Kaveh instantaneously detonates Dendro Cores with his Skill and heals himself from Bloom recoil.'
    },
    {
      name: 'Kirara Aggravate Shielder',
      type: 'F2P',
      members: ['Keqing', 'Fischl', 'Kirara', 'Kaedehara Kazuha'],
      note: 'Kirara provides a sturdy Dendro shield without overwhelming Electro aura, making Kazuha Electro Swirls effortless.'
    },
    {
      name: 'Yaoyao Aggravate Healer',
      type: 'F2P',
      members: ['Clorinde', 'Fischl', 'Yaoyao', 'Sucrose'],
      note: 'Reliable Dendro application and healing while keeping Electro Swirls clean for Sucrose.'
    },
    {
      name: 'Dendro Traveler Hyperbloom',
      type: 'F2P',
      members: ['Traveler (Dendro)', 'Xingqiu', 'Kuki Shinobu', 'Collei'],
      note: 'Top F2P endgame Hyperbloom core: Double Dendro solves ER needs and triggers nonstop high-EM Hyperblooms.'
    },

    // --- Adaptive Avatars (Miliastra Wonderland) ---
    {
      name: 'Manekin Universal Reaction Core',
      type: 'Meta',
      members: ['Manekin', 'Furina', 'Bennett', 'Kaedehara Kazuha'],
      note: 'Flexible Adaptive core pairing Manekin with universal DMG%, ATK, and VV RES shred supports.'
    },
    {
      name: 'Manekin Hyperbloom Driver',
      type: 'F2P',
      members: ['Manekin', 'Nahida', 'Xingqiu', 'Kuki Shinobu'],
      note: 'Zero-friction Hyperbloom core that works regardless of Manekin adapted element.'
    },
    {
      name: 'Manekina Universal Reaction Core',
      type: 'Meta',
      members: ['Manekina', 'Furina', 'Bennett', 'Kaedehara Kazuha'],
      note: 'Flexible Adaptive core pairing Manekina with universal DMG%, ATK, and VV RES shred supports.'
    },
    {
      name: 'Manekina Hyperbloom Driver',
      type: 'F2P',
      members: ['Manekina', 'Nahida', 'Xingqiu', 'Kuki Shinobu'],
      note: 'Zero-friction Hyperbloom core that works regardless of Manekina adapted element.'
    },

    // --- Complementary Alt / F2P Teams (2+ teams per character) ---
    {
      name: 'Xiao Classic Hypercarry',
      type: 'Meta',
      members: ['Xiao', 'Faruzan', 'Bennett', 'Zhongli'],
      note: 'Zhongli shield provides Anemo RES shred and interruption protection alongside Faruzan and Bennett.'
    },
    {
      name: 'Diluc Classic Vaporize',
      type: 'F2P',
      members: ['Diluc', 'Xingqiu', 'Bennett', 'Kaedehara Kazuha'],
      note: 'Classic Vaporize core weaving Diluc E combos between Xingqiu rain swords and Kazuha Pyro Swirls.'
    },
    {
      name: 'Tartaglia Freeze Escoffier',
      type: 'Meta',
      members: ['Tartaglia', 'Furina', 'Escoffier', 'Citlali'],
      note: 'Fast Hydro application pairs with Escoffier and Citlali Hydro/Cryo RES shred for comfy AoE Freeze.'
    },
    {
      name: 'Cyno F2P Hyperbloom / Aggravate',
      type: 'F2P',
      members: ['Cyno', 'Nahida', 'Xingqiu', 'Kuki Shinobu'],
      note: 'Xingqiu damage reduction and Kuki healing keep Cyno safe throughout his full Burst duration.'
    },
    {
      name: 'Jean Furina Neuvillette Flex',
      type: 'Meta',
      members: ['Neuvillette', 'Furina', 'Jean', 'Zhongli'],
      note: 'Jean combines instant team-wide Fanfare healing and Viridescent Venerer Hydro RES shred in one slot.'
    },
    {
      name: 'Linnea Itto Furina Geo',
      type: 'Meta',
      members: ['Arataki Itto', 'Linnea', 'Gorou', 'Furina'],
      note: 'Linnea teamwide healing and Geo RES shred solve Furina HP drain while boosting Itto Geo damage.'
    },
    {
      name: 'Jahoda Lunar-Bloom Support',
      type: 'Meta',
      members: ['Nefer', 'Lauma', 'Columbina', 'Jahoda'],
      note: 'Jahoda maintains continuous healing and Ascendant Gleam aura infusion for Nod-Krai Lunar teams.'
    },
    {
      name: 'Kachina Navia Cinder City',
      type: 'F2P',
      members: ['Navia', 'Kachina', 'Bennett', 'Xiangling'],
      note: 'Kachina activates Scroll of the Hero of Cinder City for 40% Geo DMG% and generates steady Crystallize shards.'
    },
    {
      name: 'Kujou Sara Clorinde Overload',
      type: 'Meta',
      members: ['Clorinde', 'Kujou Sara', 'Chevreuse', 'Bennett'],
      note: 'C6 Kujou Sara 60% Electro CRIT DMG aligns cleanly with Clorinde short Burst/Skill damage window.'
    },
    {
      name: 'Kaeya Premium Freeze',
      type: 'Meta',
      members: ['Kaeya', 'Escoffier', 'Furina', 'Shenhe'],
      note: 'Escoffier 55% Cryo/Hydro RES shred and Shenhe quills supercharge Kaeya C2+ icicle uptime.'
    },
    {
      name: 'Yanfei Double Hydro Vaporize',
      type: 'Meta',
      members: ['Yanfei', 'Furina', 'Yelan', 'Bennett'],
      note: 'Double Hydro guarantees clean Vaporizes on Yanfei Charged Attacks while Bennett batteries and buffs ATK.'
    },
    {
      name: 'Sethos Baizhu Quickswap',
      type: 'Meta',
      members: ['Sethos', 'Fischl', 'Nahida', 'Baizhu'],
      note: 'Baizhu shield/healing and Aggravate buff protect Sethos aiming stance without breaking Quicken.'
    },
    {
      name: 'Freminet Escoffier Freeze',
      type: 'Meta',
      members: ['Freminet', 'Furina', 'Escoffier', 'Mika'],
      note: 'Escoffier Cryo/Hydro shred and Furina Fanfare maximize Cryo-build Freminet Shattering Pressure.'
    },
    {
      name: 'Kaveh F2P Bloom',
      type: 'F2P',
      members: ['Kaveh', 'Xingqiu', 'Yaoyao', 'Barbara'],
      note: 'Accessible Bloom team with double Dendro ER support and safe Core detonation.'
    },
    {
      name: 'Lynette Furina Hypercarry',
      type: 'F2P',
      members: ['Lynette', 'Faruzan', 'Furina', 'Bennett'],
      note: 'At C6, Lynette Anemo infusion turns her into a strong on-field driver backed by Faruzan and Furina.'
    },
    {
      name: 'Shikanoin Heizou Taser',
      type: 'F2P',
      members: ['Shikanoin Heizou', 'Fischl', 'Beidou', 'Xingqiu'],
      note: 'Fast Catalyst Swirls drive Fischl/Beidou/Xingqiu off-field damage while charging Heartstopper Strike.'
    },
    {
      name: 'Dori Plunge / Electro Battery',
      type: 'F2P',
      members: ['Dori', 'Furina', 'Xianyun', 'Fischl'],
      note: 'C6 Dori Electro-infused Claymore plunges heal the party for Furina Fanfare while triggering Aggravate/EC.'
    },
    {
      name: 'Lisa Overload DEF Shred',
      type: 'F2P',
      members: ['Raiden Shogun', 'Lisa', 'Chevreuse', 'Bennett'],
      note: 'Lisa brings 15% DEF shred and Thrilling Tales of Dragon Slayers in a Pyro/Electro Chevreuse core.'
    },
    {
      name: 'Razor Superconduct Physical',
      type: 'F2P',
      members: ['Razor', 'Fischl', 'Rosaria', 'Mika'],
      note: 'Classic Physical Razor: Mika ATK SPD + Rosaria CRIT share + Superconduct shred.'
    },
    {
      name: 'Ningguang Navia Quickswap',
      type: 'F2P',
      members: ['Navia', 'Ningguang', 'Bennett', 'Zhongli'],
      note: 'Ningguang Jade Screen grants +12% Geo DMG and funnels Geo particles straight to Navia.'
    },
    {
      name: 'Chongyun Escoffier Freeze',
      type: 'Meta',
      members: ['Chongyun', 'Escoffier', 'Furina', 'Shenhe'],
      note: 'Cryo infusion lets Shenhe and Chongyun consume all Icy Quills rapidly under Escoffier 55% Cryo RES shred.'
    },
    {
      name: 'Xinyan Chevreuse Overload',
      type: 'F2P',
      members: ['Xinyan', 'Chevreuse', 'Bennett', 'Fischl'],
      note: 'Chevreuse Pyro RES shred and ATK% boost turn Xinyan into a clean Overload Burst/shield flex.'
    },
    {
      name: 'Qiqi Eula Superconduct',
      type: 'F2P',
      members: ['Eula', 'Raiden Shogun', 'Furina', 'Qiqi'],
      note: 'Qiqi massive team healing maxes Furina Fanfare and procs Clam bubbles alongside Eula Physical shreds.'
    },
    {
      name: 'Aloy Escoffier Freeze',
      type: 'Meta',
      members: ['Aloy', 'Escoffier', 'Furina', 'Shenhe'],
      note: 'Escoffier Cryo shred + Shenhe quills amplify Aloy Coil-infused attacks and fast-cycling Burst.'
    },
    {
      name: 'Hydro Traveler Nilou Bloom',
      type: 'F2P',
      members: ['Nilou', 'Traveler (Hydro)', 'Nahida', 'Yaoyao'],
      note: 'Hydro Traveler contributes extra AoE Hydro hits for Bountiful Core generation in all-Hydro/Dendro teams.'
    },
    {
      name: 'Anemo Traveler National VV',
      type: 'F2P',
      members: ['Traveler (Anemo)', 'Xiangling', 'Bennett', 'Xingqiu'],
      note: 'Accessible Viridescent Venerer Pyro/Hydro RES shredder for National Vaporize cores.'
    },
    {
      name: 'Cryo Traveler Reverse Melt',
      type: 'F2P',
      members: ['Traveler (Cryo)', 'Kaeya', 'Bennett', 'Xiangling'],
      note: 'Double Cryo Reverse Melt setup pairing Cryo Traveler with classic 4-star Melt staples.'
    },
    {
      name: 'Geo Traveler Noelle Battery',
      type: 'F2P',
      members: ['Noelle', 'Traveler (Geo)', 'Gorou', 'Fischl'],
      note: 'Geo Traveler generates frequent Geo particles and +10% CRIT Rate to keep Noelle Burst active 100%.'
    },
    {
      name: 'Electro Traveler Hyperbloom Battery',
      type: 'F2P',
      members: ['Traveler (Electro)', 'Nahida', 'Xingqiu', 'Yaoyao'],
      note: 'Full-EM Electro Traveler can trigger Hyperbloom while refunding heavy Energy to teammates.'
    }
  ],

  hsr: [
    {
      name: 'Mono Quantum Core',
      type: 'Meta',
      members: ['Seele', 'Silver Wolf', 'Sparkle', 'Fu Xuan'],
      note: 'Guarantees Quantum Weakness implant via Silver Wolf while Fu Xuan grants +12% CRIT Rate and Sparkle fuels SP.'
    },
    {
      name: 'Acheron Silver Wolf Debuff Core',
      type: 'Meta',
      members: ['Acheron', 'Jiaoqiu', 'Silver Wolf', 'Fu Xuan'],
      note: 'Silver Wolf stacks single-target DEF shred and debuffs for Acheron Ult stacks while Fu Xuan boosts CRIT Rate.'
    },
    {
      name: 'Dr. Ratio Silver Wolf Follow-Up',
      type: 'Meta',
      members: ['Dr. Ratio', 'Silver Wolf', 'Robin', 'Aventurine'],
      note: 'Silver Wolf instantly fulfills Dr. Ratio 3-debuff requirement and shreds DEF for chalk follow-ups.'
    },
    {
      name: 'Jing Yuan Fu Xuan CRIT Sustain',
      type: 'Meta',
      members: ['Jing Yuan', 'Sunday', 'Robin', 'Fu Xuan'],
      note: 'Fu Xuan protects against CC and provides +12% CRIT Rate to help Jing Yuan hit near-100% CRIT Rate with Sunday.'
    },
    {
      name: 'DoT SPD Support (Asta)',
      type: 'F2P',
      members: ['Kafka', 'Black Swan', 'Asta', 'Huohuo'],
      note: 'Asta team-wide +50 SPD and huge ATK% buff directly scale DoT detonations and hit Glamoth 160 SPD easily.'
    },
    {
      name: 'Mono Fire Break / SPD (Asta)',
      type: 'F2P',
      members: ['Firefly', 'Himeko', 'Asta', 'Gallagher'],
      note: 'Asta shreds Fire Toughness rapidly, grants Fire DMG%, and accelerates the whole team in Fire-weak content.'
    },
    {
      name: 'SP-Positive Hypercarry (Hanya)',
      type: 'F2P',
      members: ['Dan Heng • Imbibitor Lunae', 'Hanya', 'Tingyun', 'Luocha'],
      note: 'Hanya Burden generates extra Skill Points while her Ult grants a massive SPD and ATK% buff to the carry.'
    },
    {
      name: 'Archer SP-Battery Core (Hanya)',
      type: 'F2P',
      members: ['Archer', 'Hanya', 'Sparkle', 'Gallagher'],
      note: 'Double SP-generating supports let Archer chain extra Skills while Hanya boosts SPD and ATK.'
    },
    {
      name: 'Qingque Quantum SP Core',
      type: 'F2P',
      members: ['Qingque', 'Hanya', 'Sparkle', 'Fu Xuan'],
      note: 'Abundant Skill Points for Qingque tile draws backed by Fu Xuan CRIT Rate and damage mitigation.'
    },
    {
      name: 'Imaginary Burst Hypercarry (Yukong)',
      type: 'F2P',
      members: ['Dan Heng • Imbibitor Lunae', 'Yukong', 'Sparkle', 'Luocha'],
      note: 'Speed-tuned Yukong Ult delivers massive ATK%, CRIT Rate, and CRIT DMG into DHIL Enhanced Basic 3 bursts.'
    },
    {
      name: 'Dr. Ratio Imaginary CRIT Burst',
      type: 'F2P',
      members: ['Dr. Ratio', 'Yukong', 'Pela', 'Aventurine'],
      note: 'Yukong buffs Imaginary DMG and CRIT stats while Pela supplies AoE DEF shred debuffs.'
    },
    {
      name: 'Boothill Break Hypercarry',
      type: 'Meta',
      members: ['Boothill', 'Sunday', 'Ruan Mei', 'Gallagher'],
      note: 'Sunday 100% Action Advance doubles Boothill Pocket Trickshot Break turns while Ruan Mei extends Broken state.'
    },
    {
      name: 'Rappa Super Break Meta',
      type: 'Meta',
      members: ['Rappa', 'Fugue', 'Ruan Mei', 'Lingsha'],
      note: 'Fugue Exo-Toughness doubles Rappa Charge stacks while Ruan Mei and Lingsha supercharge AoE Super Break.'
    },
    {
      name: 'Feixiao Moze Follow-Up',
      type: 'Meta',
      members: ['Feixiao', 'Moze', 'Robin', 'Aventurine'],
      note: 'Moze departed Follow-Up attacks rapidly stack Feixiao Flying Aureus and trigger Robin Concert procs.'
    },
    {
      name: 'The Herta + Herta Pure Fiction',
      type: 'Meta',
      members: ['The Herta', 'Herta', 'Robin', 'Aventurine'],
      note: '4-star Herta rapid Kurukuru Follow-Ups feed Interpretation stacks and Energy directly to The Herta.'
    },
    {
      name: 'Kafka Guinaifen F2P DoT',
      type: 'F2P',
      members: ['Kafka', 'Guinaifen', 'Asta', 'Gallagher'],
      note: 'Guinaifen Firekiss vulnerability + Burn pair with Kafka DoT detonation in an accessible 4-star core.'
    },
    {
      name: 'Kafka Sampo Wind Shear DoT',
      type: 'F2P',
      members: ['Kafka', 'Sampo', 'Ruan Mei', 'Huohuo'],
      note: 'Sampo Ultimate increases all DoT DMG taken while stacking Wind Shear for Kafka detonations.'
    },
    {
      name: 'Boothill Luka Bleed Break',
      type: 'F2P',
      members: ['Boothill', 'Luka', 'Ruan Mei', 'Gallagher'],
      note: 'Luka detonates massive Physical Break Bleed alongside Boothill single-target Toughness deletion.'
    },
    {
      name: 'Clara Lynx Counter Core',
      type: 'F2P',
      members: ['Clara', 'Lynx', 'Tingyun', 'Robin'],
      note: 'Lynx Skill increases Clara Destruction aggro so Svarog counters trigger on nearly every enemy action.'
    },
    {
      name: 'Acheron Gepard Trend Sustain',
      type: 'F2P',
      members: ['Acheron', 'Jiaoqiu', 'Pela', 'Gepard'],
      note: 'Gepard innate taunt with Trend of the Universal Market LC generates extra debuff stacks for Acheron.'
    },
    {
      name: 'Jing Yuan Bailu Classic Sustain',
      type: 'F2P',
      members: ['Jing Yuan', 'Sunday', 'Tingyun', 'Bailu'],
      note: 'Bailu Invigoration damage reduction and emergency revive stabilize hypercarry rotations.'
    },
    {
      name: 'Xueyi Super Break',
      type: 'F2P',
      members: ['Xueyi', 'Trailblazer (Harmony)', 'Ruan Mei', 'Gallagher'],
      note: 'Xueyi colorless Ultimate Toughness damage and Break-to-DMG% conversion shine in Super Break.'
    },
    {
      name: 'Sushang Super Break',
      type: 'F2P',
      members: ['Sushang', 'Trailblazer (Harmony)', 'Ruan Mei', 'Gallagher'],
      note: 'Sushang refunded SP and rapid Action Advance against Broken enemies trigger frequent Super Break hits.'
    },
    {
      name: 'March 7th Preservation Counter',
      type: 'F2P',
      members: ['Clara', 'March 7th', 'Robin', 'Tingyun'],
      note: 'March 7th shield funnels enemy aggro onto Clara while countering alongside Robin Follow-Up buffs.'
    },
    {
      name: 'Dan Heng F2P Wind Carry',
      type: 'F2P',
      members: ['Dan Heng', 'Tingyun', 'Pela', 'Gallagher'],
      note: 'Tingyun triggers Dan Heng Wind RES PEN Talent while Pela shreds DEF for Ultimate bursts.'
    },
    {
      name: 'Arlan Shield Hypercarry',
      type: 'F2P',
      members: ['Arlan', 'Sunday', 'Robin', 'Aventurine'],
      note: 'Aventurine shields let Arlan stay at 1 HP safely to maximize his low-HP DMG% bonus.'
    },
    {
      name: 'Hook Mono Fire F2P',
      type: 'F2P',
      members: ['Hook', 'Asta', 'Tingyun', 'Gallagher'],
      note: 'Asta Fire DMG% + SPD and Tingyun Energy feed Hook Burn-amplified Skill and Ultimate.'
    },
    {
      name: 'Misha Freeze Hypercarry',
      type: 'F2P',
      members: ['Misha', 'Sunday', 'Pela', 'Gallagher'],
      note: 'Pela Ice RES shred (E4) + DEF shred and Sunday CRIT buffs amplify Misha 10-hit Freeze Ultimate.'
    },
    {
      name: 'Natasha Early Hypercarry Sustain',
      type: 'F2P',
      members: ['Seele', 'Tingyun', 'Pela', 'Natasha'],
      note: 'Reliable Skill cleanse and emergency AoE Ultimate heal for budget early/midgame clears.'
    },
    {
      name: 'Preservation Trailblazer Acheron',
      type: 'F2P',
      members: ['Acheron', 'Pela', 'Guinaifen', 'Trailblazer (Preservation)'],
      note: 'Taunt Skill counts as a debuff stack for Acheron every turn, doubled with Trend LC.'
    },
    {
      name: 'Destruction Trailblazer F2P',
      type: 'F2P',
      members: ['Trailblazer (Destruction)', 'Tingyun', 'Pela', 'Gallagher'],
      note: 'Straightforward Blast Physical carry core backed by ATK, Energy, and AoE DEF shred.'
    },
    {
      name: 'Sparxie Elation Hypercarry',
      type: 'Meta',
      members: ['Sparxie', 'Sunday', 'Yao Guang', 'Hyacine'],
      note: 'Sunday Action Advance and Yao Guang Elation buffs amplify Sparxie burst turns with Hyacine sustain.'
    },
    {
      name: 'Evanescia Elation Hypercarry',
      type: 'Meta',
      members: ['Evanescia', 'Sunday', 'Yao Guang', 'Hyacine'],
      note: 'Combines Sunday CRIT/Energy support with Yao Guang Elation amplification and Hyacine survivability.'
    }
  ],

  zzz: [
    // --- Standard / Early Agents ---
    {
      name: 'Cunning Hares F2P Core',
      type: 'F2P',
      members: ['Billy', 'Anby', 'Nicole Demara'],
      note: 'Full Cunning Hares faction synergy: Anby stuns quickly, Nicole shreds DEF and groups, and Billy bursts inside the stun window.'
    },
    {
      name: 'Billy Hypercarry Shield',
      type: 'Meta',
      members: ['Billy', 'Caesar King', 'Astra Yao'],
      note: 'Caesar shield protects Billy Crouching Shot stance while granting +1000 ATK alongside Astra Yao Quick Assist buffs.'
    },
    {
      name: 'Nekomata Physical Hypercarry',
      type: 'Meta',
      members: ['Nekomata', 'Caesar King', 'Astra Yao'],
      note: 'Triggers Nekomata Additional Ability with huge ATK/DMG buffs and safe Dodge Counter uptime.'
    },
    {
      name: 'Nekomata F2P Stun',
      type: 'F2P',
      members: ['Nekomata', 'Pulchra', 'Nicole Demara'],
      note: 'Pulchra builds Daze off-field while Nicole DEF shred aligns with Nekomata burst Ultimate.'
    },
    {
      name: 'Soldier 11 Lighter Fire Meta',
      type: 'Meta',
      members: ['Soldier 11', 'Lighter', 'Astra Yao'],
      note: 'Lighter shreds Fire RES, grants up to 75% Fire DMG%, and extends stun duration for Soldier 11 Fire Suppression.'
    },
    {
      name: 'Soldier 11 F2P Fire',
      type: 'F2P',
      members: ['Soldier 11', 'Koleda', 'Lucy'],
      note: 'Koleda fast Stun windows and Lucy Cheer On ATK buff create a crisp accessible Mono-Fire squad.'
    },
    {
      name: 'Belobog Fire Shield Stun',
      type: 'F2P',
      members: ['Soldier 11', 'Koleda', 'Ben'],
      note: 'Koleda + Ben special combo boosts Daze and Damage while Ben adds a sturdy shield and +16% CRIT Rate.'
    },
    {
      name: 'Corin Victoria Housekeeping',
      type: 'F2P',
      members: ['Corin', 'Lycaon', 'Rina'],
      note: 'Full Victoria Housekeeping team: Lycaon ramps Stun DMG Multiplier so Corin chainsaw EX/Ult shreds stunned bosses.'
    },
    {
      name: 'Corin Caesar Burst',
      type: 'Meta',
      members: ['Corin', 'Qingyi', 'Caesar King'],
      note: 'Qingyi +80% Stun DMG Multiplier paired with Caesar shield and +1000 ATK maximizes Corin stationary burst.'
    },
    {
      name: 'Anton Mono Electric Shock',
      type: 'F2P',
      members: ['Anton', 'Grace', 'Rina'],
      note: 'Grace keeps Shock active constantly so Anton triggers extra Shock burst ticks under Rina PEN Ratio buff.'
    },
    {
      name: 'Grace Burnice Disorder',
      type: 'Meta',
      members: ['Grace', 'Burnice', 'Rina'],
      note: 'Rapid Shock + Burn Disorder cycling with Burnice off-field Fire Anomaly and Rina PEN buff.'
    },
    {
      name: 'Harumasa Qingyi Burst Meta',
      type: 'Meta',
      members: ['Harumasa', 'Qingyi', 'Astra Yao'],
      note: 'Qingyi rapid Stun and +80% Stun Multiplier set up long Harumasa Dash Attack combo chains under Astra Yao buffs.'
    },
    {
      name: 'Harumasa Aftershock Electric',
      type: 'Meta',
      members: ['Harumasa', 'Trigger', 'Rina'],
      note: 'Trigger off-field Stun + Stun Multiplier outside stun lets Harumasa play fluidly with Rina PEN Ratio.'
    },
    {
      name: 'Harumasa F2P Electric',
      type: 'F2P',
      members: ['Harumasa', 'Anby', 'Nicole Demara'],
      note: 'Zero-limited-S-rank squad giving Harumasa fast Stun windows and 40% DEF shred.'
    },

    // --- 1.7 / 2.x Agents ---
    {
      name: 'Hugo Double Stun Totalize',
      type: 'Meta',
      members: ['Hugo', 'Lycaon', 'Lighter'],
      note: 'Double Ice/Fire Stun triggers ultra-fast Stun windows and massive Ice RES shred for Hugo Totalize nukes.'
    },
    {
      name: 'Hugo F2P Ice',
      type: 'F2P',
      members: ['Hugo', 'Lycaon', 'Soukaku'],
      note: 'Lycaon Ice RES shred + Soukaku +1000 ATK and Ice DMG% give Hugo clean Totalize burst windows.'
    },
    {
      name: 'Obol Squad Dual Attack Meta',
      type: 'Meta',
      members: ['Seed', 'Orphie & Magus', 'Trigger'],
      note: 'Full Obol Squad synergy: Seed Dual-Attack passive pairs directly with Orphie & Magus off-field Fire attacks and Trigger Aftershock Stun.'
    },
    {
      name: 'Seed Electric Dual Attack',
      type: 'Meta',
      members: ['Seed', 'Soldier 0 - Anby', 'Astra Yao'],
      note: 'Activates Seed Attack-partner passive while Astra Yao buffs both Electric carries seamlessly.'
    },
    {
      name: 'Orphie & Magus Fire Dual Attack',
      type: 'Meta',
      members: ['Soldier 11', 'Orphie & Magus', 'Lighter'],
      note: 'Lighter buffs both Fire carries while Orphie & Magus supply off-field Fire DMG and ATK buffs.'
    },
    {
      name: 'Alice Yuzuha Abloom Disorder',
      type: 'Meta',
      members: ['Alice', 'Yuzuha', 'Vivian'],
      note: 'Yuzuha massively amps Anomaly buildup and ATK while Alice Polarity Assault and Vivian Abloom chain massive Disorders.'
    },
    {
      name: 'Alice Burnice Disorder',
      type: 'Meta',
      members: ['Alice', 'Yuzuha', 'Burnice'],
      note: 'Seamless Physical/Fire Disorder loop powered by Yuzuha Anomaly support and Burnice off-field Burn.'
    },
    {
      name: 'Miyabi Yanagi Yuzuha Anomaly',
      type: 'Meta',
      members: ['Hoshimi Miyabi', 'Tsukishiro Yanagi', 'Yuzuha'],
      note: 'Yuzuha replaces standard supports to accelerate Frost/Shock Anomaly buildup and Disorder scaling.'
    },
    {
      name: 'Ye Shunguang Zhao Meta',
      type: 'Meta',
      members: ['Ye Shunguang', 'Zhao', 'Astra Yao'],
      note: 'Zhao activates Ye Shunguang Defense/Support condition while granting +1000 ATK, +40% DMG, and defensive utility.'
    },
    {
      name: 'Ye Shunguang Dialyn Burst',
      type: 'Meta',
      members: ['Ye Shunguang', 'Dialyn', 'Sunna'],
      note: 'Dialyn free Ultimate conversion and Sunna +1050 ATK buff maximize Ye Shunguang burst phases.'
    },
    {
      name: 'Ye Shunguang F2P Core',
      type: 'F2P',
      members: ['Ye Shunguang', 'Zhao', 'Nicole Demara'],
      note: 'Zhao + Nicole stack massive ATK, DMG%, and 40% DEF shred for accessible endgame clears.'
    },
    {
      name: 'Manato Fire Rupture Meta',
      type: 'Meta',
      members: ['Manato', 'Lucia', 'Ju Fufu'],
      note: 'Lucia Sheer Force buffs and Ju Fufu off-field Fire Stun/CRIT DMG maximize Manato Rupture output.'
    },
    {
      name: 'Manato F2P Rupture',
      type: 'F2P',
      members: ['Manato', 'Pan Yinhu', 'Pulchra'],
      note: 'Pan Yinhu Sheer Force support + Pulchra off-field Stun form an accessible Rupture core.'
    },
    {
      name: 'Angels of Delusion Meta',
      type: 'Meta',
      members: ['Aria', 'Nangong Yu', 'Sunna'],
      note: 'Full Angels of Delusion faction trio: Nangong Yu adds +120 AP and Ether Stun while Sunna grants +1050 ATK to Aria.'
    },
    {
      name: 'Aria Vivian Ether Anomaly',
      type: 'Meta',
      members: ['Aria', 'Vivian', 'Yuzuha'],
      note: 'Double Ether Anomaly backed by Yuzuha Anomaly buildup and ATK buffs for relentless Corruption/Abloom procs.'
    },
    {
      name: 'Cissia Aftershock Electric',
      type: 'Meta',
      members: ['Cissia', 'Trigger', 'Sunna'],
      note: 'Trigger activates Cissia Electric/Stun passive off-field while Sunna funnels +1050 ATK into Cissia CRIT bursts.'
    },
    {
      name: 'Cissia Qingyi Burst',
      type: 'Meta',
      members: ['Cissia', 'Qingyi', 'Astra Yao'],
      note: 'Classic Stun-window Electric Attack core pairing Qingyi Stun Multiplier with Astra Yao buffs.'
    },
    {
      name: 'Starlight Billy Rupture Meta',
      type: 'Meta',
      members: ['Starlight - Billy', 'Lucia', 'Dialyn'],
      note: 'Lucia Sheer Force scaling + Dialyn Stun and extra Ultimate triggers supercharge Starlight - Billy Physical Rupture.'
    },
    {
      name: 'Starlight Billy F2P Rupture',
      type: 'F2P',
      members: ['Starlight - Billy', 'Pan Yinhu', 'Pulchra'],
      note: 'Accessible Sheer Force and off-field Stun core tailored to Physical Rupture.'
    },

    // --- 2.7 / 3.x Agents ---
    {
      name: 'Promeia Ice Anomaly Disorder',
      type: 'Meta',
      members: ['Promeia', 'Vivian', 'Yuzuha'],
      note: 'Promeia converts Anomaly Mastery into AP and pairs with Vivian + Yuzuha for rapid Shatter/Abloom Disorders.'
    },
    {
      name: 'Promeia Zhao Ice Anomaly',
      type: 'Meta',
      members: ['Promeia', 'Zhao', 'Yuzuha'],
      note: 'Double Ice buildup with Zhao +1000 ATK/+40% DMG and Yuzuha Anomaly amplification.'
    },
    {
      name: 'Pyrois Ether Burst Meta',
      type: 'Meta',
      members: ['Pyrois', 'Dialyn', 'Astra Yao'],
      note: 'Dialyn Stun + free Ultima triggers let Pyrois unload high-CRIT-DMG Ether bursts under Astra Yao.'
    },
    {
      name: 'Pyrois F2P Ether Burst',
      type: 'F2P',
      members: ['Pyrois', 'Qingyi', 'Nicole Demara'],
      note: 'Qingyi Stun Multiplier and Nicole Ether DMG + 40% DEF shred deliver explosive Ether stun rotations.'
    },
    {
      name: 'Velina Wind Disorder Meta',
      type: 'Meta',
      members: ['Velina', 'Vivian', 'Yuzuha'],
      note: 'Velina ER-to-AM passive enables rapid Wind Anomaly procs alongside Vivian off-field Abloom and Yuzuha.'
    },
    {
      name: 'Velina Burnice Disorder',
      type: 'F2P',
      members: ['Velina', 'Burnice', 'Lucy'],
      note: 'Smooth Wind/Fire Disorder duo with Burnice off-field Burn and Lucy ATK buffs.'
    },
    {
      name: 'Severian Norma Wind Attack',
      type: 'Meta',
      members: ['Severian', 'Norma', 'Astra Yao'],
      note: 'Norma activates both agents Additional Abilities while bringing CRIT-scaling Stun bursts for Severian.'
    },
    {
      name: 'Severian Dialyn Burst',
      type: 'Meta',
      members: ['Severian', 'Dialyn', 'Sunna'],
      note: 'Fast Stun cycles and +1050 ATK from Sunna maximize Severian CRIT-to-ATK scaling windows.'
    },
    {
      name: 'Norma Fire Rupture Stun',
      type: 'Meta',
      members: ['Manato', 'Norma', 'Lucia'],
      note: 'Norma triggers Rupture Additional Ability while providing Fire Stun and heavy personal CRIT DMG.'
    },
    {
      name: 'Remielle Lumen Disorder Meta',
      type: 'Meta',
      members: ['Remielle', 'Vivian', 'Yuzuha'],
      note: 'Remielle massive ATK self-buff scales Lumen Anomaly Disorders alongside Vivian and Yuzuha.'
    },
    {
      name: 'Remielle Phoenix Dual Anomaly',
      type: 'Meta',
      members: ['Remielle', 'Phoenix', 'Yuzuha'],
      note: 'High-tempo Lumen + Fire Disorder core with Yuzuha accelerating both Anomaly gauges.'
    },
    {
      name: 'Phoenix Fire Disorder Meta',
      type: 'Meta',
      members: ['Phoenix', 'Vivian', 'Yuzuha'],
      note: 'Phoenix high AP Fire Anomaly chains cleanly with Vivian Abloom and Yuzuha support buffs.'
    },
    {
      name: 'Sigrid Ice Attack Meta',
      type: 'Meta',
      members: ['Sigrid', 'Lycaon', 'Astra Yao'],
      note: 'Lycaon Ice RES shred + Stun Multiplier paired with Astra Yao lets Sigrid capitalize on her huge innate CRIT Rate.'
    },
    {
      name: 'Sigrid Dialyn Ice Burst',
      type: 'F2P',
      members: ['Sigrid', 'Dialyn', 'Soukaku'],
      note: 'Dialyn Stun windows and Soukaku +1000 ATK + Ice DMG% form a strong Ice hypercarry setup.'
    },
    {
      name: 'Kafka Electric Disorder',
      type: 'Meta',
      members: ['Kafka', 'Tsukishiro Yanagi', 'Yuzuha'],
      note: 'Double Electric Anomaly core pairing Kafka with Yanagi Polarity Disorder and Yuzuha Anomaly buffs.'
    },
    {
      name: 'Kafka Shock Anomaly',
      type: 'F2P',
      members: ['Kafka', 'Grace', 'Rina'],
      note: 'Shock-focused Electric Anomaly squad boosted by Rina PEN Ratio and Shock duration extension.'
    },
    {
      name: 'Ellen Classic Mono Ice',
      type: 'F2P',
      members: ['Ellen Joe', 'Lycaon', 'Soukaku'],
      note: 'Classic Ice core: Lycaon 25% Ice RES shred + Stun Multiplier and Soukaku +1000 ATK / Ice DMG%.'
    },
    {
      name: 'Ellen Lycaon Astra Meta',
      type: 'Meta',
      members: ['Ellen Joe', 'Lycaon', 'Astra Yao'],
      note: 'Seamless Quick Assists from Astra Yao let Ellen stay on-field weaving Flash Freeze charges smoothly.'
    },
    {
      name: 'Zhu Yuan Astra Trigger',
      type: 'Meta',
      members: ['Zhu Yuan', 'Trigger', 'Astra Yao'],
      note: 'Trigger builds off-field Stun and Stun DMG Multiplier while Astra Yao chains Quick Assists for Ether shells.'
    },
    {
      name: 'Zhu Yuan F2P Ether',
      type: 'F2P',
      members: ['Zhu Yuan', 'Anby', 'Nicole Demara'],
      note: 'Budget Ether burst trio using Anby fast Stun and Nicole 40% DEF shred + Ether DMG buff.'
    },
    {
      name: 'Zhu Yuan Nangong Yu Ether',
      type: 'Meta',
      members: ['Zhu Yuan', 'Nangong Yu', 'Astra Yao'],
      note: 'Nangong Yu provides Ether Stun synergy while Astra Yao buffs Zhu Yuan burst rotation.'
    },
    {
      name: 'Jane Doe Yuzuha Vivian Disorder',
      type: 'Meta',
      members: ['Jane Doe', 'Vivian', 'Yuzuha'],
      note: 'Top-tier Assault + Abloom Disorder comp supercharged by Yuzuha Anomaly buildup and +1200 ATK.'
    },
    {
      name: 'Yanagi Seth Rina Hypercarry',
      type: 'F2P',
      members: ['Tsukishiro Yanagi', 'Seth', 'Rina'],
      note: 'Seth shields Yanagi with +100 Anomaly Proficiency while Rina extends Shock duration and grants PEN Ratio.'
    },
    {
      name: 'Anton Qingyi Burst',
      type: 'Meta',
      members: ['Anton', 'Qingyi', 'Nicole Demara'],
      note: 'Qingyi +80% Stun Multiplier and Nicole DEF shred allow Anton Burst Mode drills to nuke stunned bosses.'
    },
    {
      name: 'Belobog Electric-Fire Core',
      type: 'F2P',
      members: ['Anton', 'Koleda', 'Ben'],
      note: 'Full Belobog Heavy Industries synergy pairing Koleda/Ben combo Daze with Anton stun-window Burst.'
    }
  ]
};
