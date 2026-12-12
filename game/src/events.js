// events.js — mystery rooms: short choices with real trade-offs.
export const EVENTS = [
  {
    id: 'drowned_library',
    title: 'The Drowned Library',
    body: 'Shelves of soaked atlases lean over black water. One dry page glows faintly on a lectern, and something below the surface is turning pages of its own.',
    choices: [
      { label: 'Take the glowing page', detail: 'Add a random rare card to your deck.', effect: 'rare_card' },
      { label: 'Wade in and search', detail: 'Lose 8 HP. Gain 90 gold.', effect: 'wade' },
      { label: 'Leave quietly', detail: 'Nothing happens.', effect: 'leave' },
    ],
  },
  {
    id: 'ember_shrine',
    title: 'Shrine of Embers',
    body: 'A bowl of coals that never cools. The old cartographers left offerings here before the last climb, and the coals still remember every name.',
    choices: [
      { label: 'Offer 40 gold', detail: 'Heal 22 HP.', effect: 'offer_gold', cost: 40 },
      { label: 'Offer a memory', detail: 'Remove a random card from your deck. Gain a relic.', effect: 'offer_memory' },
      { label: 'Warm your hands', detail: 'Heal 6 HP.', effect: 'warm' },
    ],
  },
  {
    id: 'wandering_binder',
    title: 'The Wandering Binder',
    body: 'A travelling bookbinder with ink-stained sleeves offers to rebind one of your pages — or tear one out entirely, for a price.',
    choices: [
      { label: 'Rebind a page (50 gold)', detail: 'Upgrade a random card.', effect: 'rebind', cost: 50 },
      { label: 'Tear out a page (40 gold)', detail: 'Remove a random starter card.', effect: 'tear', cost: 40 },
      { label: 'Decline', detail: 'Nothing happens.', effect: 'leave' },
    ],
  },
  {
    id: 'mirror_pool',
    title: 'The Mirror Pool',
    body: 'Your reflection is holding cards you do not own, and smiling with your mouth a half-second too late.',
    choices: [
      { label: 'Trade reflections', detail: 'Lose 6 max HP. Gain 2 random uncommon cards.', effect: 'trade_reflection' },
      { label: 'Drink from the pool', detail: 'Heal 14 HP, but gain a random tonic slot curse: lose 30 gold.', effect: 'drink' },
      { label: 'Break the surface', detail: 'Gain 45 gold.', effect: 'break_pool' },
    ],
  },
  {
    id: 'fallen_cartographer',
    title: 'A Fallen Cartographer',
    body: 'Her atlas is open to a road that ends mid-page. Her pack, her lantern and her unfinished map are all still here.',
    choices: [
      { label: 'Take her pack', detail: 'Gain a relic and a tonic.', effect: 'take_pack' },
      { label: 'Finish her road', detail: 'Upgrade 2 random cards. Lose 6 HP.', effect: 'finish_road' },
      { label: 'Bury her properly', detail: 'Heal 10 HP. Gain 30 gold.', effect: 'bury' },
    ],
  },
  {
    id: 'gloaming_market',
    title: 'Gloaming Market Stall',
    body: 'A hooded figure sells tonics brewed from dusk-water. "First taste is free," it says, in a voice like turning pages.',
    choices: [
      { label: 'Drink the free taste', detail: 'Gain 2 random tonics. Lose 5 HP.', effect: 'free_taste' },
      { label: 'Buy the whole crate (60 gold)', detail: 'Fill all tonic slots. Gain 8 max HP.', effect: 'buy_crate', cost: 60 },
      { label: 'Walk away', detail: 'Nothing happens.', effect: 'leave' },
    ],
  },
];
