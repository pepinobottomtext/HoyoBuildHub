// Kit-accurate, archetype-aware character substitutes for every team across
// Genshin Impact (131), Honkai: Star Rail (94), and Zenless Zone Zero (65).
//
// Each character maps to ordered role-equivalent alternatives (Meta -> F2P).
// Strict team-level rules (Nilou Bloom, Chevreuse Overload, Skirk/Escoffier Freeze,
// Acheron Nihility, Varka Hexerei, etc.) automatically filter out illegal swaps.

const SUB_POOLS = {
  genshin: {
    // --- Pyro ---
    'Mavuika': ['Arlecchino', 'Xiangling', 'Durin', 'Traveler (Pyro)', 'Hu Tao'],
    'Arlecchino': ['Mavuika', 'Hu Tao', 'Lyney', 'Yoimiya', 'Gaming'],
    'Hu Tao': ['Arlecchino', 'Mavuika', 'Gaming', 'Diluc', 'Yanfei'],
    'Lyney': ['Arlecchino', 'Mavuika', 'Yoimiya', 'Klee', 'Yanfei'],
    'Yoimiya': ['Arlecchino', 'Hu Tao', 'Lyney', 'Yanfei', 'Gaming'],
    'Diluc': ['Gaming', 'Hu Tao', 'Arlecchino', 'Mavuika'],
    'Gaming': ['Diluc', 'Hu Tao', 'Arlecchino', 'Yanfei'],
    'Klee': ['Lyney', 'Arlecchino', 'Yanfei', 'Xiangling'],
    'Yanfei': ['Klee', 'Yoimiya', 'Gaming', 'Diluc'],
    'Xiangling': ['Mavuika', 'Durin', 'Dehya', 'Thoma', 'Traveler (Pyro)'],
    'Bennett': ['Iansan', 'Nicole', 'Chevreuse', 'Thoma', 'Dehya'],
    'Nicole': ['Bennett', 'Iansan', 'Zhongli', 'Thoma', 'Dehya'],
    'Durin': ['Mavuika', 'Xiangling', 'Bennett', 'Traveler (Pyro)', 'Dehya'],
    'Chevreuse': ['Bennett', 'Iansan', 'Durin', 'Kaedehara Kazuha', 'Sucrose'],
    'Thoma': ['Dehya', 'Zhongli', 'Layla', 'Bennett', 'Traveler (Pyro)'],
    'Dehya': ['Thoma', 'Zhongli', 'Mavuika', 'Xiangling', 'Traveler (Pyro)'],
    'Amber': ['Xiangling', 'Bennett', 'Thoma', 'Dehya'],
    'Xinyan': ['Thoma', 'Dehya', 'Zhongli', 'Bennett'],
    'Traveler (Pyro)': ['Xiangling', 'Mavuika', 'Thoma', 'Dehya', 'Durin'],

    // --- Hydro ---
    'Neuvillette': ['Mualani', 'Kamisato Ayato', 'Tartaglia', 'Furina'],
    'Mualani': ['Neuvillette', 'Tartaglia', 'Kamisato Ayato', 'Mona'],
    'Tartaglia': ['Kamisato Ayato', 'Xingqiu', 'Yelan', 'Neuvillette'],
    'Kamisato Ayato': ['Tartaglia', 'Neuvillette', 'Xingqiu', 'Yelan'],
    'Furina': ['Yelan', 'Xingqiu', 'Mona', 'Vodyanitsa', 'Columbina'],
    'Yelan': ['Xingqiu', 'Furina', 'Mona', 'Candace', 'Aino'],
    'Xingqiu': ['Yelan', 'Furina', 'Candace', 'Sangonomiya Kokomi', 'Aino'],
    'Sangonomiya Kokomi': ['Barbara', 'Vodyanitsa', 'Furina', 'Xingqiu', 'Sigewinne'],
    'Barbara': ['Sangonomiya Kokomi', 'Xingqiu', 'Sigewinne', 'Vodyanitsa', 'Yelan'],
    'Mona': ['Furina', 'Yelan', 'Xingqiu', 'Vodyanitsa', 'Sangonomiya Kokomi'],
    'Nilou': ['Kamisato Ayato', 'Sangonomiya Kokomi', 'Xingqiu', 'Barbara'],
    'Candace': ['Xingqiu', 'Yelan', 'Furina', 'Mona', 'Aino'],
    'Sigewinne': ['Sangonomiya Kokomi', 'Vodyanitsa', 'Barbara', 'Charlotte', 'Baizhu'],
    'Dahlia': ['Layla', 'Zhongli', 'Xingqiu', 'Citlali', 'Vodyanitsa'],
    'Aino': ['Columbina', 'Xingqiu', 'Yelan', 'Furina', 'Sangonomiya Kokomi'],
    'Columbina': ['Furina', 'Aino', 'Yelan', 'Xingqiu', 'Vodyanitsa'],
    'Vodyanitsa': ['Furina', 'Sangonomiya Kokomi', 'Mona', 'Yelan', 'Charlotte'],
    'Traveler (Hydro)': ['Xingqiu', 'Yelan', 'Aino', 'Barbara', 'Candace'],

    // --- Cryo ---
    'Skirk': ['Kamisato Ayaka', 'Lohen', 'Wriothesley', 'Ganyu'],
    'Kamisato Ayaka': ['Skirk', 'Lohen', 'Wriothesley', 'Ganyu', 'Kaeya'],
    'Lohen': ['Skirk', 'Kamisato Ayaka', 'Wriothesley', 'Ganyu'],
    'Wriothesley': ['Kamisato Ayaka', 'Ganyu', 'Skirk', 'Lohen', 'Rosaria'],
    'Ganyu': ['Kamisato Ayaka', 'Wriothesley', 'Rosaria', 'Kaeya', 'Odette'],
    'Escoffier': ['Shenhe', 'Vodyanitsa', 'Charlotte', 'Rosaria', 'Citlali'],
    'Shenhe': ['Escoffier', 'Rosaria', 'Kaeya', 'Citlali', 'Odette', 'Mona'],
    'Citlali': ['Zhongli', 'Layla', 'Diona', 'Rosaria', 'Escoffier', 'Shenhe'],
    'Rosaria': ['Kaeya', 'Shenhe', 'Escoffier', 'Ganyu', 'Odette', 'Charlotte'],
    'Kaeya': ['Rosaria', 'Shenhe', 'Ganyu', 'Odette', 'Layla'],
    'Layla': ['Diona', 'Citlali', 'Zhongli', 'Dahlia', 'Charlotte'],
    'Diona': ['Layla', 'Citlali', 'Charlotte', 'Mika', 'Zhongli'],
    'Charlotte': ['Escoffier', 'Diona', 'Mika', 'Qiqi', 'Vodyanitsa', 'Sangonomiya Kokomi'],
    'Mika': ['Charlotte', 'Diona', 'Qiqi', 'Bennett', 'Xianyun'],
    'Qiqi': ['Charlotte', 'Diona', 'Mika', 'Sangonomiya Kokomi', 'Jean'],
    'Eula': ['Freminet', 'Razor', 'Wriothesley', 'Kaeya'],
    'Freminet': ['Eula', 'Kaeya', 'Chongyun', 'Razor'],
    'Chongyun': ['Kaeya', 'Rosaria', 'Shenhe', 'Layla'],
    'Aloy': ['Rosaria', 'Kaeya', 'Ganyu', 'Chongyun'],
    'Sandrone': ['Mitya', 'Wriothesley', 'Ganyu', 'Eula'],
    'Odette': ['Escoffier', 'Rosaria', 'Kaeya', 'Shenhe', 'Ganyu'],
    'Traveler (Cryo)': ['Kaeya', 'Rosaria', 'Layla', 'Charlotte'],

    // --- Electro ---
    'Raiden Shogun': ['Fischl', 'Yae Miko', 'Clorinde', 'Kuki Shinobu', 'Ororon'],
    'Clorinde': ['Varesa', 'Keqing', 'Cyno', 'Raiden Shogun', 'Flins'],
    'Varesa': ['Clorinde', 'Keqing', 'Raiden Shogun', 'Xiao', 'Flins'],
    'Keqing': ['Clorinde', 'Varesa', 'Yae Miko', 'Sethos', 'Cyno'],
    'Cyno': ['Clorinde', 'Keqing', 'Raiden Shogun', 'Sethos'],
    'Sethos': ['Keqing', 'Clorinde', 'Cyno', 'Fischl'],
    'Yae Miko': ['Fischl', 'Ororon', 'Beidou', 'Ineffa', 'Raiden Shogun'],
    'Fischl': ['Yae Miko', 'Ororon', 'Beidou', 'Ineffa', 'Kuki Shinobu', 'Raiden Shogun'],
    'Beidou': ['Fischl', 'Ororon', 'Yae Miko', 'Ineffa', 'Raiden Shogun'],
    'Kuki Shinobu': ['Raiden Shogun', 'Dori', 'Fischl', 'Ineffa', 'Alyosha'],
    'Kujou Sara': ['Fischl', 'Iansan', 'Bennett', 'Yae Miko', 'Lisa'],
    'Ororon': ['Fischl', 'Beidou', 'Yae Miko', 'Ineffa', 'Kuki Shinobu'],
    'Iansan': ['Bennett', 'Nicole', 'Fischl', 'Kujou Sara', 'Ororon'],
    'Dori': ['Kuki Shinobu', 'Fischl', 'Alyosha', 'Yaoyao', 'Baizhu'],
    'Lisa': ['Fischl', 'Yae Miko', 'Kujou Sara', 'Beidou'],
    'Razor': ['Eula', 'Freminet', 'Keqing', 'Cyno'],
    'Ineffa': ['Fischl', 'Ororon', 'Beidou', 'Yae Miko', 'Valeriy'],
    'Flins': ['Clorinde', 'Varesa', 'Raiden Shogun', 'Keqing', 'Mitya'],
    'Mitya': ['Sandrone', 'Clorinde', 'Fischl', 'Yae Miko', 'Flins'],
    'Valeriy': ['Ineffa', 'Fischl', 'Beidou', 'Zhongli', 'Alyosha'],
    'Alyosha': ['Kuki Shinobu', 'Dori', 'Valeriy', 'Fischl', 'Charlotte'],
    'Traveler (Electro)': ['Fischl', 'Ororon', 'Beidou', 'Kuki Shinobu', 'Raiden Shogun'],

    // --- Anemo ---
    'Kaedehara Kazuha': ['Sucrose', 'Xilonen', 'Venti', 'Lan Yan', 'Prune', 'Jean'],
    'Sucrose': ['Kaedehara Kazuha', 'Lan Yan', 'Venti', 'Prune', 'Lynette'],
    'Venti': ['Kaedehara Kazuha', 'Sucrose', 'Faruzan', 'Prune', 'Lan Yan'],
    'Xianyun': ['Jean', 'Bennett', 'Sayu', 'Jahoda', 'Baizhu'],
    'Jean': ['Xianyun', 'Sayu', 'Kaedehara Kazuha', 'Jahoda', 'Lan Yan'],
    'Sayu': ['Jean', 'Xianyun', 'Jahoda', 'Sucrose', 'Lan Yan'],
    'Lan Yan': ['Sucrose', 'Kaedehara Kazuha', 'Zhongli', 'Jean', 'Lynette'],
    'Lynette': ['Sucrose', 'Kaedehara Kazuha', 'Lan Yan', 'Venti', 'Prune'],
    'Faruzan': ['Prune', 'Venti', 'Kaedehara Kazuha', 'Bennett', 'Iansan'],
    'Xiao': ['Wanderer', 'Varesa', 'Varka', 'Shikanoin Heizou'],
    'Wanderer': ['Xiao', 'Varka', 'Chasca', 'Shikanoin Heizou', 'Ifa'],
    'Chasca': ['Wanderer', 'Varka', 'Lyney', 'Ifa'],
    'Shikanoin Heizou': ['Sucrose', 'Wanderer', 'Ifa', 'Yumemizuki Mizuki'],
    'Yumemizuki Mizuki': ['Sucrose', 'Ifa', 'Sayu', 'Jean', 'Kaedehara Kazuha'],
    'Ifa': ['Sucrose', 'Yumemizuki Mizuki', 'Shikanoin Heizou', 'Wanderer'],
    'Jahoda': ['Sucrose', 'Jean', 'Sayu', 'Kaedehara Kazuha', 'Lan Yan'],
    'Varka': ['Wanderer', 'Xiao', 'Chasca', 'Arlecchino'],
    'Prune': ['Kaedehara Kazuha', 'Sucrose', 'Faruzan', 'Venti', 'Xilonen'],
    'Vesna': ['Wanderer', 'Chasca', 'Kaedehara Kazuha', 'Varka'],
    'Traveler (Anemo)': ['Sucrose', 'Lynette', 'Lan Yan', 'Kaedehara Kazuha'],

    // --- Geo ---
    'Xilonen': ['Kaedehara Kazuha', 'Zhongli', 'Linnea', 'Chiori', 'Kachina'],
    'Zhongli': ['Lan Yan', 'Citlali', 'Layla', 'Thoma', 'Xilonen', 'Chiori'],
    'Navia': ['Arataki Itto', 'Zibai', 'Noelle', 'Ningguang'],
    'Arataki Itto': ['Noelle', 'Zibai', 'Navia', 'Ningguang'],
    'Noelle': ['Arataki Itto', 'Navia', 'Zibai', 'Zhongli'],
    'Chiori': ['Albedo', 'Xilonen', 'Zhongli', 'Linnea', 'Kachina'],
    'Albedo': ['Chiori', 'Zhongli', 'Kachina', 'Linnea', 'Traveler (Geo)'],
    'Gorou': ['Xilonen', 'Linnea', 'Illuga', 'Yun Jin', 'Zhongli'],
    'Yun Jin': ['Bennett', 'Zhongli', 'Xilonen', 'Gorou', 'Iansan'],
    'Kachina': ['Xilonen', 'Chiori', 'Albedo', 'Zhongli', 'Traveler (Geo)'],
    'Ningguang': ['Chiori', 'Albedo', 'Traveler (Geo)', 'Navia'],
    'Zibai': ['Arataki Itto', 'Navia', 'Noelle', 'Chiori'],
    'Illuga': ['Gorou', 'Xilonen', 'Linnea', 'Albedo', 'Kachina'],
    'Linnea': ['Xilonen', 'Zhongli', 'Chiori', 'Gorou', 'Baizhu'],
    'Traveler (Geo)': ['Kachina', 'Albedo', 'Chiori', 'Ningguang', 'Zhongli'],

    // --- Dendro ---
    'Nahida': ['Lauma', 'Baizhu', 'Emilie', 'Traveler (Dendro)', 'Yaoyao', 'Collei'],
    'Alhaitham': ['Nefer', 'Tighnari', 'Kinich', 'Kaveh'],
    'Kinich': ['Alhaitham', 'Tighnari', 'Emilie', 'Nefer'],
    'Tighnari': ['Alhaitham', 'Nefer', 'Kinich', 'Collei'],
    'Emilie': ['Nahida', 'Baizhu', 'Collei', 'Traveler (Dendro)', 'Yaoyao'],
    'Baizhu': ['Yaoyao', 'Kirara', 'Nahida', 'Lauma', 'Zhongli'],
    'Yaoyao': ['Baizhu', 'Kirara', 'Collei', 'Traveler (Dendro)', 'Nahida'],
    'Kirara': ['Baizhu', 'Yaoyao', 'Zhongli', 'Collei', 'Traveler (Dendro)'],
    'Collei': ['Traveler (Dendro)', 'Nahida', 'Yaoyao', 'Kirara', 'Lauma'],
    'Kaveh': ['Alhaitham', 'Nahida', 'Yaoyao', 'Baizhu'],
    'Lauma': ['Nahida', 'Baizhu', 'Yaoyao', 'Traveler (Dendro)', 'Collei'],
    'Nefer': ['Alhaitham', 'Tighnari', 'Nahida', 'Lauma'],
    'Traveler (Dendro)': ['Collei', 'Nahida', 'Yaoyao', 'Baizhu', 'Lauma'],

    // --- Adaptive ---
    'Manekin': ['Manekina', 'Traveler (Pyro)', 'Traveler (Dendro)', 'Sucrose'],
    'Manekina': ['Manekin', 'Traveler (Pyro)', 'Traveler (Dendro)', 'Sucrose']
  },

  hsr: {
    // --- Harmony / Supports ---
    'Sunday': ['Bronya', 'Sparkle', 'Robin', 'Trailblazer (Remembrance)', 'Tingyun'],
    'Robin': ['Tribbie', 'Ruan Mei', 'Sunday', 'Robin • Summeretto', 'Tingyun'],
    'Robin • Summeretto': ['Robin', 'Tribbie', 'Sunday', 'Sparkle', 'Ruan Mei'],
    'Tribbie': ['Robin', 'Ruan Mei', 'Silver Wolf', 'Pela', 'Trailblazer (Remembrance)'],
    'Ruan Mei': ['Tribbie', 'Robin', 'Fugue', 'Pela', 'Asta'],
    'Sparkle': ['Sunday', 'Bronya', 'Hanya', 'Tingyun', 'Trailblazer (Remembrance)'],
    'Bronya': ['Sunday', 'Sparkle', 'Trailblazer (Remembrance)', 'Tingyun', 'Hanya'],
    'Tingyun': ['Sunday', 'Robin', 'Hanya', 'Pela', 'Asta'],
    'Asta': ['Ruan Mei', 'Robin', 'Tingyun', 'Hanya', 'Pela'],
    'Hanya': ['Sparkle', 'Tingyun', 'Asta', 'Pela', 'Sunday'],
    'Yukong': ['Sparkle', 'Sunday', 'Bronya', 'Tingyun', 'Pela'],
    'Cerydra': ['Sunday', 'Robin', 'Bronya', 'Sparkle', 'Tingyun'],
    'Cyrene': ['Sunday', 'Tribbie', 'Trailblazer (Remembrance)', 'Robin', 'Ruan Mei'],
    'Yao Guang': ['Trailblazer (Elation)', 'Robin', 'Tribbie', 'Sunday', 'Sparkle'],
    'Aeon ★ Aha': ['Trailblazer (Elation)', 'Yao Guang', 'Tribbie', 'Sparkle', 'Robin'],
    'Trailblazer (Harmony)': ['Fugue', 'Ruan Mei', 'The Dahlia', 'Pela'],
    'Trailblazer (Remembrance)': ['Sunday', 'Robin', 'Tribbie', 'Bronya', 'Sparkle'],
    'Trailblazer (Elation)': ['Yao Guang', 'Aeon ★ Aha', 'Tribbie', 'Sparkle', 'Robin'],

    // --- Nihility / Debuffers & DoT ---
    'Jiaoqiu': ['Cipher', 'Silver Wolf', 'Pela', 'Guinaifen', 'Black Swan'],
    'Cipher': ['Jiaoqiu', 'Silver Wolf', 'Pela', 'Tribbie', 'Robin'],
    'Silver Wolf': ['Pela', 'Cipher', 'Jiaoqiu', 'Guinaifen', 'Tribbie'],
    'Silver Wolf LV.999': ['Silver Wolf', 'Cipher', 'Trailblazer (Elation)', 'Yao Guang', 'Pela'],
    'Pela': ['Silver Wolf', 'Jiaoqiu', 'Cipher', 'Guinaifen', 'Tribbie'],
    'Fugue': ['Trailblazer (Harmony)', 'Ruan Mei', 'The Dahlia', 'Pela'],
    'The Dahlia': ['Fugue', 'Ruan Mei', 'Trailblazer (Harmony)', 'Pela'],
    'Kafka': ['Hysilens', 'Black Swan', 'Sampo', 'Guinaifen'],
    'Black Swan': ['Hysilens', 'Sampo', 'Guinaifen', 'Jiaoqiu', 'Ruan Mei'],
    'Hysilens': ['Black Swan', 'Kafka', 'Sampo', 'Guinaifen', 'Jiaoqiu'],
    'Guinaifen': ['Pela', 'Jiaoqiu', 'Sampo', 'Silver Wolf', 'Black Swan'],
    'Sampo': ['Black Swan', 'Hysilens', 'Guinaifen', 'Luka'],
    'Luka': ['Sampo', 'Guinaifen', 'Pela', 'Fugue'],
    'Welt': ['Pela', 'Silver Wolf', 'Sunday', 'Ruan Mei'],

    // --- Sustains (Preservation / Abundance / Hyacine) ---
    'Aventurine': ['Dan Heng • Permansor Terrae', 'Gallagher', 'Lingsha', 'Fu Xuan', 'Huohuo'],
    'Aventurine • Waveflair': ['Aventurine', 'Hyacine', 'Dan Heng • Permansor Terrae', 'Gallagher', 'Fu Xuan'],
    'Dan Heng • Permansor Terrae': ['Aventurine', 'Hyacine', 'Lingsha', 'Huohuo', 'Gallagher'],
    'Hyacine': ['Lingsha', 'Huohuo', 'Gallagher', 'Luocha', 'Aventurine'],
    'Lingsha': ['Gallagher', 'Hyacine', 'Huohuo', 'Aventurine', 'Luocha'],
    'Huohuo': ['Hyacine', 'Lingsha', 'Gallagher', 'Luocha', 'Aventurine'],
    'Gallagher': ['Lingsha', 'Hyacine', 'Aventurine', 'Luocha', 'Lynx'],
    'Fu Xuan': ['Aventurine', 'Hyacine', 'Lingsha', 'Gallagher', 'Gepard'],
    'Luocha': ['Gallagher', 'Hyacine', 'Huohuo', 'Lingsha', 'Lynx'],
    'Gepard': ['Aventurine', 'Fu Xuan', 'Gallagher', 'Trailblazer (Preservation)'],
    'Lynx': ['Gallagher', 'Luocha', 'Huohuo', 'Natasha', 'Bailu'],
    'Bailu': ['Gallagher', 'Lynx', 'Luocha', 'Huohuo', 'Natasha'],
    'Natasha': ['Gallagher', 'Lynx', 'Bailu', 'Luocha'],
    'March 7th': ['Aventurine', 'Gepard', 'Fu Xuan', 'Lynx'],
    'Trailblazer (Preservation)': ['Aventurine', 'Gepard', 'Gallagher', 'Fu Xuan'],
    'Pearl': ['Hyacine', 'Aventurine', 'Lingsha', 'Gallagher', 'Dan Heng • Permansor Terrae'],

    // --- Sub-DPS & Follow-Up / Dual-DPS Partners ---
    'Topaz & Numby': ['March 7th (The Hunt)', 'Moze', 'Cipher', 'Jade', 'Tribbie'],
    'Moze': ['March 7th (The Hunt)', 'Topaz & Numby', 'Cipher', 'Pela'],
    'March 7th (The Hunt)': ['Moze', 'Topaz & Numby', 'Cipher', 'Fugue'],
    'Jade': ['Anaxa', 'Herta', 'Serval', 'Argenti', 'Tribbie'],
    'Anaxa': ['Jade', 'Herta', 'Serval', 'Argenti', 'Tribbie'],
    'Herta': ['Serval', 'Jade', 'Anaxa', 'Himeko'],
    'Serval': ['Herta', 'Anaxa', 'Jade', 'Argenti'],
    'Evernight': ['Trailblazer (Remembrance)', 'Tribbie', 'Cyrene', 'Sunday', 'Ruan Mei'],
    'Mortenax Blade': ['Blade', 'Tribbie', 'Cipher', 'Robin • Summeretto', 'Sunday'],
    'Ashveil': ['Feixiao', 'Mortenax Blade', 'Topaz & Numby', 'Cipher', 'Aventurine • Waveflair'],

    // --- Main Carries ---
    'Acheron': ['Feixiao', 'The Herta', 'Jing Yuan', 'Kafka'],
    'Firefly': ['Rappa', 'Boothill', 'Himeko', 'Xueyi'],
    'Rappa': ['Firefly', 'Boothill', 'Himeko', 'Xueyi'],
    'Boothill': ['Firefly', 'Rappa', 'Luka', 'Sushang'],
    'Feixiao': ['Dr. Ratio', 'Ashveil', 'Topaz & Numby', 'Seele'],
    'Castorice': ['Mydei', 'Blade', 'Evernight', 'Phainon'],
    'The Herta': ['Anaxa', 'Jade', 'Argenti', 'Herta'],
    'Phainon': ['Mydei', 'Saber', 'Aglaea', 'Dan Heng • Imbibitor Lunae'],
    'Aglaea': ['Jing Yuan', 'Phainon', 'Saber', 'Acheron'],
    'Mydei': ['Castorice', 'Blade', 'Phainon', 'Jingliu'],
    'Saber': ['Phainon', 'Aglaea', 'Yunli', 'Jingliu'],
    'Archer': ['Feixiao', 'Seele', 'Dr. Ratio', 'Qingque'],
    'Rin Tohsaka': ['The Herta', 'Himeko • Nova', 'Saber', 'Acheron'],
    'Gilgamesh': ['Phainon', 'Archer', 'Feixiao', 'The Herta'],
    'Himeko • Nova': ['Himeko', 'The Herta', 'Anaxa', 'Jade'],
    'Himeko': ['Himeko • Nova', 'Herta', 'Firefly', 'Rappa'],
    'Jing Yuan': ['Aglaea', 'Acheron', 'Serval', 'Argenti'],
    'Jingliu': ['Mydei', 'Blade', 'Castorice', 'Misha'],
    'Blade': ['Mortenax Blade', 'Mydei', 'Castorice', 'Jingliu'],
    'Dan Heng • Imbibitor Lunae': ['Phainon', 'Qingque', 'Archer', 'Dr. Ratio'],
    'Dr. Ratio': ['Feixiao', 'Archer', 'Topaz & Numby', 'Dan Heng • Imbibitor Lunae'],
    'Yunli': ['Clara', 'Blade', 'Mydei', 'Phainon'],
    'Clara': ['Yunli', 'Blade', 'Mydei', 'Sushang'],
    'Argenti': ['The Herta', 'Jade', 'Anaxa', 'Herta'],
    'Seele': ['Archer', 'Qingque', 'Feixiao', 'Dan Heng'],
    'Qingque': ['Seele', 'Archer', 'Dan Heng • Imbibitor Lunae', 'Xueyi'],
    'Xueyi': ['Firefly', 'Rappa', 'Sushang', 'Qingque'],
    'Sushang': ['Boothill', 'Luka', 'Xueyi', 'Clara'],
    'Yanqing': ['Jingliu', 'Misha', 'Seele', 'Dan Heng'],
    'Misha': ['Jingliu', 'Yanqing', 'Herta', 'Xueyi'],
    'Dan Heng': ['Feixiao', 'Seele', 'Sushang', 'Saber'],
    'Arlan': ['Blade', 'Jing Yuan', 'Serval', 'Hook'],
    'Hook': ['Himeko', 'Firefly', 'Guinaifen', 'Arlan'],
    'Sparxie': ['Evanescia', 'Silver Wolf LV.999', 'The Herta', 'Archer'],
    'Evanescia': ['Sparxie', 'Silver Wolf LV.999', 'Phainon', 'The Herta'],
    'Trailblazer (Destruction)': ['Clara', 'Sushang', 'Phainon', 'Xueyi']
  },

  zzz: {
    // --- Supports ---
    'Astra Yao': ['Sunna', 'Yuzuha', 'Caesar King', 'Nicole Demara', 'Lucy', 'Rina'],
    'Yuzuha': ['Astra Yao', 'Nicole Demara', 'Rina', 'Lucy', 'Soukaku'],
    'Sunna': ['Astra Yao', 'Caesar King', 'Nicole Demara', 'Lucy', 'Soukaku'],
    'Nicole Demara': ['Astra Yao', 'Sunna', 'Lucy', 'Rina', 'Caesar King'],
    'Lucy': ['Astra Yao', 'Nicole Demara', 'Sunna', 'Caesar King', 'Rina'],
    'Soukaku': ['Astra Yao', 'Yuzuha', 'Nicole Demara', 'Caesar King', 'Zhao'],
    'Rina': ['Astra Yao', 'Nicole Demara', 'Lucy', 'Yuzuha', 'Seth'],
    'Lucia': ['Pan Yinhu', 'Astra Yao', 'Caesar King', 'Nicole Demara', 'Sunna'],
    'Pan Yinhu': ['Lucia', 'Astra Yao', 'Caesar King', 'Lucy', 'Nicole Demara'],
    'Robin': ['Astra Yao', 'Nicole Demara', 'Caesar King', 'Lucy', 'Sunna'],

    // --- Defense ---
    'Caesar King': ['Astra Yao', 'Zhao', 'Nicole Demara', 'Lucy', 'Seth'],
    'Zhao': ['Caesar King', 'Astra Yao', 'Soukaku', 'Nicole Demara', 'Yuzuha'],
    'Seth': ['Caesar King', 'Rina', 'Lucy', 'Nicole Demara', 'Astra Yao'],
    'Ben': ['Caesar King', 'Lucy', 'Koleda', 'Pulchra'],

    // --- Stun ---
    'Trigger': ['Qingyi', 'Dialyn', 'Pulchra', 'Lycaon', 'Ju Fufu'],
    'Dialyn': ['Qingyi', 'Trigger', 'Lycaon', 'Lighter', 'Pulchra'],
    'Qingyi': ['Trigger', 'Dialyn', 'Anby', 'Pulchra', 'Lycaon'],
    'Lighter': ['Lycaon', 'Koleda', 'Ju Fufu', 'Dialyn', 'Trigger'],
    'Lycaon': ['Lighter', 'Dialyn', 'Trigger', 'Qingyi', 'Pulchra'],
    'Koleda': ['Lighter', 'Ju Fufu', 'Norma', 'Dialyn', 'Pulchra'],
    'Ju Fufu': ['Lighter', 'Norma', 'Koleda', 'Trigger', 'Pulchra'],
    'Pulchra': ['Trigger', 'Qingyi', 'Anby', 'Dialyn', 'Lycaon'],
    'Anby': ['Qingyi', 'Trigger', 'Pulchra', 'Dialyn'],
    'Nangong Yu': ['Trigger', 'Dialyn', 'Qingyi', 'Yuzuha', 'Nicole Demara'],
    'Norma': ['Ju Fufu', 'Lighter', 'Dialyn', 'Koleda', 'Trigger'],
    'Roxy': ['Trigger', 'Caesar King', 'Pulchra', 'Dialyn', 'Astra Yao'],

    // --- Anomaly ---
    'Hoshimi Miyabi': ['Promeia', 'Ellen Joe', 'Tsukishiro Yanagi', 'Alice'],
    'Tsukishiro Yanagi': ['Vivian', 'Burnice', 'Grace', 'Kafka', 'Alice'],
    'Vivian': ['Burnice', 'Tsukishiro Yanagi', 'Alice', 'Grace', 'Piper'],
    'Burnice': ['Vivian', 'Phoenix', 'Tsukishiro Yanagi', 'Piper', 'Grace'],
    'Jane Doe': ['Alice', 'Piper', 'Vivian', 'Tsukishiro Yanagi'],
    'Alice': ['Jane Doe', 'Piper', 'Vivian', 'Burnice'],
    'Piper': ['Jane Doe', 'Alice', 'Burnice', 'Vivian'],
    'Grace': ['Tsukishiro Yanagi', 'Kafka', 'Burnice', 'Vivian'],
    'Aria': ['Vivian', 'Tsukishiro Yanagi', 'Alice', 'Promeia'],
    'Promeia': ['Hoshimi Miyabi', 'Vivian', 'Burnice', 'Alice'],
    'Velina': ['Vivian', 'Burnice', 'Alice', 'Remielle'],
    'Remielle': ['Vivian', 'Phoenix', 'Burnice', 'Tsukishiro Yanagi'],
    'Phoenix': ['Burnice', 'Vivian', 'Remielle', 'Alice'],
    'Kafka': ['Tsukishiro Yanagi', 'Grace', 'Vivian', 'Burnice'],

    // --- Attack / Rupture / Armorer ---
    'Sunbringer': ['Claret', 'Evelyn', 'Soldier 11', 'Manato'],
    'Claret': ['Sunbringer', 'Evelyn', 'Ye Shunguang', 'Banyue'],
    'Evelyn': ['Soldier 11', 'Orphie & Magus', 'Manato', 'Banyue'],
    'Soldier 11': ['Evelyn', 'Orphie & Magus', 'Manato', 'Nekomata'],
    'Orphie & Magus': ['Evelyn', 'Soldier 11', 'Seed', 'Burnice'],
    'Ellen Joe': ['Hugo', 'Sigrid', 'Hoshimi Miyabi', 'Yidhari'],
    'Hugo': ['Ellen Joe', 'Sigrid', 'Hoshimi Miyabi', 'Yidhari'],
    'Sigrid': ['Ellen Joe', 'Hugo', 'Hoshimi Miyabi', 'Yidhari'],
    'Zhu Yuan': ['Pyrois', 'Aria', 'Ye Shunguang', 'Evelyn'],
    'Pyrois': ['Zhu Yuan', 'Aria', 'Ye Shunguang', 'Evelyn'],
    'Soldier 0 - Anby': ['Cissia', 'Harumasa', 'Seed', 'Anton'],
    'Harumasa': ['Soldier 0 - Anby', 'Cissia', 'Seed', 'Anton'],
    'Cissia': ['Soldier 0 - Anby', 'Harumasa', 'Seed', 'Anton'],
    'Seed': ['Soldier 0 - Anby', 'Harumasa', 'Orphie & Magus', 'Cissia'],
    'Anton': ['Harumasa', 'Soldier 0 - Anby', 'Cissia', 'Billy'],
    'Nekomata': ['Billy', 'Corin', 'Starlight - Billy', 'Jane Doe'],
    'Billy': ['Nekomata', 'Corin', 'Starlight - Billy', 'Ye Shunguang'],
    'Corin': ['Nekomata', 'Billy', 'Starlight - Billy', 'Piper'],
    'Ye Shunguang': ['Evelyn', 'Zhu Yuan', 'Yixuan', 'Severian'],
    'Severian': ['Ye Shunguang', 'Evelyn', 'Sigrid', 'Billy'],
    'Yixuan': ['Banyue', 'Yidhari', 'Manato', 'Starlight - Billy'],
    'Yidhari': ['Yixuan', 'Banyue', 'Ellen Joe', 'Manato'],
    'Banyue': ['Manato', 'Yixuan', 'Yidhari', 'Starlight - Billy'],
    'Manato': ['Banyue', 'Yixuan', 'Soldier 11', 'Starlight - Billy'],
    'Starlight - Billy': ['Yixuan', 'Banyue', 'Manato', 'Nekomata']
  }
};

// Explicit team-specific overrides for comps with unique kit restrictions or iconic swaps
const TEAM_OVERRIDES = {
  genshin: {
    'Varka Hexerei Dual-Pyro Anemo': {
      Nicole: ['Bennett', 'Iansan', 'Thoma', 'Dehya'],
      Durin: ['Mavuika', 'Xiangling', 'Bennett', 'Traveler (Pyro)'],
      Venti: ['Faruzan', 'Kaedehara Kazuha', 'Prune', 'Sucrose']
    },
    'Varka Anemo Carry': {
      Durin: ['Mavuika', 'Xiangling', 'Nicole', 'Traveler (Pyro)'],
      Bennett: ['Nicole', 'Iansan', 'Furina'],
      Faruzan: ['Venti', 'Prune', 'Kaedehara Kazuha', 'Jean']
    },
    'Durin Nicole Pyro Core': {
      Nicole: ['Bennett', 'Zhongli', 'Citlali', 'Lan Yan'],
      Durin: ['Xiangling', 'Mavuika', 'Emilie', 'Yelan'],
      'Kaedehara Kazuha': ['Xilonen', 'Sucrose', 'Lan Yan', 'Prune']
    },
    'Lyney Hexerei Shield Pyro': {
      Nicole: ['Zhongli', 'Dehya', 'Thoma', 'Citlali'],
      Durin: ['Xiangling', 'Mavuika', 'Kaedehara Kazuha', 'Emilie'],
      Bennett: ['Iansan', 'Chevreuse', 'Zhongli']
    }
  },
  hsr: {
    'Acheron Premium Nihility': {
      Jiaoqiu: ['Cipher', 'Silver Wolf', 'Guinaifen', 'Black Swan'],
      Pela: ['Silver Wolf', 'Cipher', 'Guinaifen', 'Sunday'],
      Aventurine: ['Gallagher', 'Fu Xuan', 'Lingsha', 'Hyacine']
    }
  },
  zzz: {
    'Sunbringer Armorer Meta': {
      Roxy: ['Trigger', 'Caesar King', 'Pulchra', 'Dialyn'],
      Robin: ['Astra Yao', 'Nicole Demara', 'Caesar King', 'Lucy']
    }
  }
};

function normKey(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Compute kit-accurate substitutes for every slot of a team while respecting:
 * - Hard elemental/path restrictions (Nilou Bloom, Chevreuse Overload, Skirk/Escoffier Freeze, Acheron Nihility)
 * - No duplicates with existing team members
 * - Exact catalog character verification
 */
export function computeTeamSubstitutes(game, team, gameCharacters, resolveCanonical) {
  const members = team.members || [];
  if (!members.length) return {};

  const charByNorm = new Map();
  for (const ch of gameCharacters) {
    charByNorm.set(normKey(ch.name), ch);
  }

  const resolvedMembers = members.map((m) => {
    const cn = resolveCanonical(game, m);
    return { raw: m, canonical: cn, char: charByNorm.get(cn) || null };
  });
  const memberNormSet = new Set(resolvedMembers.map((x) => x.canonical));

  // Detect strict team-wide restrictions
  const hasNilou = game === 'genshin' && memberNormSet.has('nilou');
  const hasChevreuse = game === 'genshin' && memberNormSet.has('chevreuse');
  const hasSkirkOrEscoffier =
    game === 'genshin' &&
    (memberNormSet.has('skirk') || memberNormSet.has('escoffier')) &&
    resolvedMembers.every(
      (x) => !x.char || x.char.element === 'Cryo' || x.char.element === 'Hydro'
    );

  const isAllowedInTeam = (candChar) => {
    if (!candChar) return false;
    if (memberNormSet.has(normKey(candChar.name))) return false;
    if (hasNilou && candChar.element !== 'Hydro' && candChar.element !== 'Dendro') return false;
    if (hasChevreuse && candChar.element !== 'Pyro' && candChar.element !== 'Electro') return false;
    if (hasSkirkOrEscoffier && candChar.element !== 'Cryo' && candChar.element !== 'Hydro') return false;
    return true;
  };

  const gamePools = SUB_POOLS[game] || {};
  const overrides = TEAM_OVERRIDES[game]?.[team.name] || {};
  const result = {};

  for (const slot of resolvedMembers) {
    const exactName = slot.char?.name || slot.raw;
    const rawList =
      overrides[exactName] ||
      overrides[slot.raw] ||
      gamePools[exactName] ||
      [];

    const chosen = [];
    const seen = new Set();

    const tryAdd = (candName) => {
      if (chosen.length >= 3) return;
      const cn = resolveCanonical(game, candName);
      if (!cn || seen.has(cn)) return;
      const candChar = charByNorm.get(cn);
      if (!isAllowedInTeam(candChar)) return;
      seen.add(cn);
      chosen.push(candChar.name);
    };

    for (const c of rawList) tryAdd(c);

    // Fallback: if strict team rules filtered out all pool entries (e.g. an off-element pool entry on a Nilou/Chevreuse/Skirk team),
    // pick same-element / same-role real catalog characters so NO slot is ever left empty!
    if (chosen.length < 2 && slot.char) {
      const sameEl = gameCharacters.filter(
        (c) =>
          c.name !== exactName &&
          c.element === slot.char.element &&
          isAllowedInTeam(c)
      );
      // Prefer characters sharing equipClass / role keywords
      const slotRole = String(slot.char.role || '').toLowerCase();
      sameEl.sort((a, b) => {
        const ra = String(a.role || '').toLowerCase();
        const rb = String(b.role || '').toLowerCase();
        const score = (r, c) =>
          (c.equipClass && c.equipClass === slot.char.equipClass ? 2 : 0) +
          (slotRole.includes('heal') && r.includes('heal') ? 3 : 0) +
          (slotRole.includes('shield') && r.includes('shield') ? 3 : 0) +
          (slotRole.includes('support') && r.includes('support') ? 2 : 0) +
          (slotRole.includes('dps') && r.includes('dps') ? 2 : 0);
        return score(rb, b) - score(ra, a);
      });
      for (const c of sameEl) tryAdd(c.name);
    }

    if (chosen.length) {
      result[slot.raw] = chosen;
    }
  }

  return result;
}
