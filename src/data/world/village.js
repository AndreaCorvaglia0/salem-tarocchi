// The village of Salem, chapter 1: a winter night. Format: README.md in this folder.
const EARLY = ['p.session', 'p.road', 'c1.malva', 'c1.cottage', 'c1.client', 'c1.explore', 'c1.read', 'c1.shop', 'c1.back', 'c1.deliver', 'c1.grimoire', 'c1.cart'];

export default {
  id: 'village',
  name: 'Il villaggio',
  season: 'winter',
  start: 'arrival',
  rows: [
    'pppppppppppppppppppppppppppppppppppppppp',
    'pppppppppppppppppppppppppppppppppppppppp',
    'pppppppppppppppppppppppppppppppppppppppp',
    'p.t..tppfffffffffff+fffffffffffftpp.t..p',
    'p..................=.........RRR.ffffffp',
    'ppCCCC.............=.........RRR.=hhhhfp',
    'ppCCCC.............=.........RRR.=hhhhfp',
    'ppCC+C.............=.........R+R.=hhhhfp',
    'pp..::::::::::::::::::::::::::::::hhhhfp',
    'pp.,,,,,,,,,,=,,,,,,,,,=,,,,,,,,,.fffffp',
    'pp.,,,,,,,,,.=.EEEEEEE.=,,,t,,,,,......p',
    'pp.t,,t,,t,,.=.EEEEEEE.=..tTT.L..t....bp',
    'pp.,,,,,b,t,.=.EEEEEEE.=.b..........,,,p',
    ',,,,,,,,,,,,P=.EEEEEEE.=.....JJJJJJJ,b,p',
    ',,=========..=.EEE+EEE.=.....JJJJJJJ,,,.',
    ',,=========###I#############.JJJJJJJ....',
    ',,=SSS=QQQ=#L#############L#.JJJJJJJ.+..',
    ',,=SSS=QQQ=#############Y###.JJJJJJJ....',
    ',,=========#################.JJJ+JJJ....',
    ',,=========#######OO#################...',
    ',,Z========#######OO########............',
    ',,UU=KK==H=#################.ffffff.,,,,',
    ',,=========############W####......f.,,,,',
    ',,=======N=#################......f.,,,.',
    ',,=========#L#############L#......ft,,.,',
    ',,,,,,,,,,.#################......f.,,,,',
    ',,,,,,,,,,........==..............f.,,,.',
    ',,.AAAAA,.........==.........AAAAA..,,,,',
    ',,,AAAAA,..VVVVV..==..GGGGG..AAAAA..,.,,',
    ',,,AAAAA,..VVVVV..==..GGGGG..AAAAA..,,,,',
    ',,.AAAAA,..VVVVV..==..GGGGG..AAAAA..,,,,',
    ',,,,,,,,,,,VVVVV..==..GGGGG.............',
    ',,.===================================..',
    ',,,,,,,,==........==....................',
    ',,sXXXXX==BBBBBB.L==.MMMMMffffFFFFF..t..',
    ',,sXXXXX==BBBBBB..==.MMMMMhhhfFFFFF.....',
    ',,sXXXXX==BBBBBB..==.MMMMMhhhfFFFFF...t.',
    ',,sXX+XX==BBBBBBD.==L+MMMMhhhfFFFFF.....',
    ',,sL======,,,.....==.......fff......t...',
    ',,ssssssssss....b.==.......b............',
    't,,...tt.tt,,,,,..==...,,,,,,,,,..tt....',
    't,,t......,,,,,,..==...,,,,,,,,,t.t.....',
    ',,........,t,,,t..==...,t,,,,,,,........',
    ',,tt....t.tt,,,,..==...,,,,,,,,,.t.t...t',
    'tttt,ttt,ttt,,t,tt==ttt,ttt,tt,ttt,t,tt,',
    'tttt,,ttt,tttt,ttt==tttttt,ttt,,,ttttt,t',
  ],
  key: {
    C: { kind: 'cottage' },
    W: { kind: 'bigtree' }, // the old elm of the square: seen from every street (a landmark)
    M: { kind: 'malva' }, // Malva's saltbox, by the road in (sign: the mortar)
    R: { kind: 'library' }, // tall and narrow, slate-hung, the lit lancet window (sign: the book)
    E: { kind: 'meeting' },
    J: { kind: 'court' },
    O: { kind: 'well' },
    Y: { kind: 'pillory' },
    L: { kind: 'lamp' },
    I: { kind: 'board' },
    S: { kind: 'stall', awning: 'violet', goods: 'odd' },
    Q: { kind: 'stall', awning: 'ochre', goods: 'apples' },
    Z: { kind: 'crate' },
    U: { kind: 'barrel' },
    K: { kind: 'cart' },
    H: { kind: 'hay' },
    N: { kind: 'bench' },
    V: { kind: 'house', roof: 'slate', door: 3, curtain: 1, lit: [1, 0] }, // the seamstress: the curtain (a card behind it)
    G: { kind: 'house', variant: 'rich', door: 0, sill: 2 }, // the Proctors' (famiglia-proctor-retroscena): the glass on the sill (a card on it)
    A: { kind: 'house', roof: 'brown', door: 2, lit: [0, 1] }, // two: Tabita's washing (left), the ruin (right, blockOpts)
    B: { kind: 'house', roof: 'slate', door: 4, lit: [0, 0], extra: 'woodpile' }, // asleep: every window dark
    F: { kind: 'house', roof: 'moss', door: 2, lit: [1, 0], extra: 'barrel' },
    X: { kind: 'shop' },
    T: { kind: 'trough' }, // the washing trough of the upper village
    D: { kind: 'signpost', arrows: [['left', 'bottle'], ['up', 'bell']] }, // by Malva's: the shop, up to the square
    P: { kind: 'signpost', arrows: [['up', 'cat'], ['right', 'scales']] }, // the cottage, the court (symbols: data/world/symbols.js)
  },
  // two houses of one letter, made different (src/world/maps.js); the old elm is W
  blockOpts: {
    '3,27': { extra: 'washing' }, // Tabita's: her washing out under the eave
    // the ruin: the house of Edera's grandmother, empty since the year her room under the court was walled up
    // (lore/storia/retroscena/salem-retroscena.md, «settant'anni fa»; the walled room: data/trials/side.js 'room')
    '29,27': { variant: 'ruined' },
  },
  // how the ground looks underfoot (src/world/art/ground.js); the tiles and walking do not change
  districts: [
    { look: 'upper', area: [0, 3, 40, 10] }, // the upper village: stone slabs, ordered
    { look: 'market', area: [0, 13, 11, 13] }, // the market: straw trodden in
    { look: 'lower', area: [0, 26, 40, 20] }, // the lower village: packed earth, ruts, crooked planks
  ],
  anchors: {
    arrival: [19, 44, 'La strada'], // the first minutes: a short straight road, the card, Malva's lit door
    upper: [27, 12, 'La parte alta'], // the trough between the meetinghouse and the court (an errand ends here)
    road_card: [20, 41, 'Qualcosa brilla'],
    square: [18, 22, 'La piazza'],
    malva_door: [21, 38, 'Casa di Malva'],
    cottage_door: [4, 8, 'La capanna'],
    orto: [7, 7, "L'orto"], // the four beds by the cottage door, once Ortica has given them (glue/garden.js)
    stall: [4, 18, 'Il banco del merciaio'],
    market: [6, 19, 'Il mercato'], market_by: [7, 19, 'Il mercato'], market_cart: [8, 20, 'Il carro della legna'], // the last two: data/deck
    curtain: [12, 32, 'La tenda'],
    garden: [26, 38, "L'orto di Malva"],
    venusglass: [24, 32, 'Il davanzale'],
    cart: [5, 22, 'Il carretto'],
    court_door: [32, 19, 'Il tribunale'],
    meeting_door: [18, 15, 'La casa delle riunioni'],
    shop_door: [5, 38, 'La porta nera'],
    forest_gate: [19, 4, 'Il cancello del bosco'],
    trapdoor: [37, 17, 'La botola'],
    well: [20, 21, 'Il pozzo'],
    lane: [19, 32, 'Il vicolo di sotto'],
    library_door: [30, 8, 'La biblioteca'], // the slate house of the upper village (data/world/library.js)
    reeds: [1, 20, "L'erba alta"],
    arrest_a: [2, 9, 'Conestabile'], arrest_b: [7, 9, 'Conestabile'], arrest_c: [5, 11, 'Conestabile'], // round the cottage door (c2.arrest)
  },
  // The grimoire's hand-drawn map (src/ui/sketchmap.js, docs/KIT.md "La mappa del grimorio"): one entry per anchor.
  //   { label, kind }  a place on the sketch: its pencil name (what the game calls it) and its little drawing
  //   { in: 'name' }   part of that place: its red circle, its pencil notes and «seen» go to the place
  //   { off: 'why' }   not on the map
  // Card hiding spots are not places of their own: they belong to the place they are in.
  map: {
    forest_gate: { label: 'il cancello del bosco', kind: 'gate' },
    cottage_door: { label: 'la mia capanna', kind: 'cottage' },
    orto: { label: 'il mio orto', kind: 'garden', when: { flag: 'garden.given' } }, // once Ortica has given the beds
    library_door: { label: 'la biblioteca', kind: 'library' },
    upper: { label: 'la parte alta', kind: 'trough' },
    meeting_door: { label: 'la casa delle riunioni', kind: 'church' }, // the bell tower
    court_door: { label: 'il tribunale', kind: 'court' },
    trapdoor: { label: 'la botola', kind: 'trap' },
    market: { label: 'il mercato', kind: 'stall' },
    market_by: { in: 'market' }, market_cart: { in: 'market' },
    stall: { in: 'market' }, // the haberdasher's stall (a card under it)
    cart: { in: 'market' }, // the hay cart (a card under it)
    square: { label: 'la piazza', kind: 'well' },
    well: { in: 'square' }, // the well in the middle of the square
    lane: { label: 'il vicolo', kind: 'lane' },
    curtain: { in: 'lane' }, // the seamstress's curtained window (a card behind it)
    venusglass: { in: 'lane' }, // the windowsill with a glass (a card on it)
    shop_door: { label: 'la bottega', kind: 'shop' },
    malva_door: { label: 'casa di Malva', kind: 'malva' },
    garden: { in: 'malva_door' }, // Malva's own vegetable patch, beside her house (a card in it)
    arrival: { label: 'la strada', kind: 'road' },
    road_card: { in: 'arrival' }, // the first card, in the snow of the road
    reeds: { off: 'tall grass at the market edge: Minor Arcana, no place of its own' },
    arrest_a: { off: 'a constable at the arrest' }, arrest_b: { off: 'a constable at the arrest' }, arrest_c: { off: 'a constable at the arrest' },
  },
  doors: [
    { at: 'malva_door', to: 'malva.door' },
    { at: 'cottage_door', to: 'cottage.door' },
    { at: 'court_door', to: 'court.door' },
    { at: 'meeting_door', to: 'meeting.door' },
    { at: 'library_door', to: 'library.door', when: { chapterMin: 1 }, refuse: 'La porta è chiusa, e dentro non c\'è nessuna luce.' },
    { at: 'shop_door', to: 'shop.door', when: { flag: 'shop.open' }, refuse: 'La porta nera è chiusa. Dietro, qualcuno ride piano.' },
    { at: 'forest_gate', to: 'forest.entry', look: 'gate', when: { chapterMin: 2 }, refuse: 'Il cancello è ghiacciato. Il bosco aspetta.' },
    { at: 'trapdoor', to: 'depths.entry', look: 'trapdoor', when: { chapterMin: 3 }, refuse: 'La botola non si muove. Sotto, qualcosa respira.' },
  ],
  chests: [
    { id: 'village.chest.yard', at: [38, 15], ask: { kind: 'name' }, give: { coins: 6, xp: 10 } },
    { id: 'village.chest.field', at: [8, 41], ask: { kind: 'meaning' }, give: { tool: 'bottle', xp: 10 } },
  ],
  dark: [[3, 33, 7, 6], [35, 10, 5, 9]],
  // a warded stone on the yard chest (Terra, level 8: optional)
  obstacles: [{ kind: 'stone', need: 'move', on: 'village.chest.yard' }],
  // Minor Arcana in the tall grass: Denari round the market, Spade in the upper village
  suits: [{ suit: 'p', area: [0, 13, 11, 22] }, { suit: 'p', area: [3, 38, 10, 1] }, { suit: 's', area: [2, 9, 38, 4] }, { suit: 's', area: [24, 13, 16, 10] }],
  patrols: [
    // nobody stops her before the first, scripted Exam (c1.explore); off during the scenes they would break
    { id: 'village.square', route: [[12, 17], [26, 17], [26, 19], [12, 19]], pause: 1400, when: { not: { stepIn: [...EARLY, 'c1.square', 'c2.plan', 'c3.court'] } } },
    { id: 'village.lane', route: [[29, 32], [37, 32]], pause: 2000, when: { not: { stepIn: [...EARLY, 'c1.venus'] } } },
    { id: 'village.upper', route: [[6, 8], [33, 8]], pause: 1600, when: [{ chapterMin: 1 }, { not: { stepIn: [...EARLY, 'c2.home'] } }] },
  ],
};
