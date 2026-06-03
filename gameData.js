const gameData = {
    core: {
        start: {
            text: 'You awaken in a white void. A pedestal holds the Chronos Sphere. A circle with a slash is carved into the base, and a voice whispers: "The constant of the circle is the key to focus."',
            options: {
                'calibrate 3141': 'core.sphere',
                'calibrate 1234': 'core.calibration_fail',
                'look around': 'core.room'
            }
        },
        calibration_fail: {
            text: 'The sphere shocks you. The calibration was incorrect. The constant of the circle...',
            options: { 'try again': 'core.start' }
        },
        room: {
            text: 'A sterile room. The walls hum with temporal energy. The pedestal is the only anchor.',
            options: { 'return to pedestal': 'core.start' }
        },
        sphere: {
            text: 'The sphere is calibrated. It glows with a steady light. You can now focus on a specific era.',
            options: {
                'prehistoric focus': 'dino.intro',
                'medieval focus': 'past.intro',
                'future focus': 'future.intro'
            }
        },
        vortex: {
            text: 'You are caught in the Temporal Vortex! Reality is blurring. You must "sync" your temporal signature to stabilize the jump.',
            options: {
                'sync': 'core.vortex_sync'
            }
        },
        vortex_sync: {
            text: 'The energies are swirling. Keep syncing!',
            options: { 'sync': 'core.vortex_sync' }
        },
        rift_1: {
            text: 'The timeline is fracturing! You see a T-Rex wandering through a medieval market, while neon billboards flicker in the prehistoric sky.',
            options: { 'move forward': 'core.rift_2' }
        },
        rift_2: {
            text: 'Dr. Thorne stands before the Chronos Sphere in the final hub. "You don\'t understand," he cries. "Elara is gone because of my obsession with this device. I have to go back. I have to save her!"',
            options: {
                'reason with him': () => {
                    if (inventory.includes("Elara's Locket") && journal.some(j => j.includes('Elara'))) {
                        return 'core.redemption_ending';
                    }
                    return 'core.confrontation_fail';
                },
                'use force': 'core.antagonist_wins_ending'
            }
        },
        redemption_ending: {
            text: 'You show him the silver locket. He freezes, tears welling in his eyes. "Elara..." you whisper her name. The recognition breaks his resolve. Together, you use the Cores to stabilize the timeline. Thorne stays behind to dismantle the Sphere, finally at peace. You return to a world where the accident never happened, and Elara is safe.',
            options: { 'reboot timeline': 'core.start' }
        },
        confrontation_fail: {
            text: 'You try to reason with him, but you lack the words or the proof to reach him. His desperation turns to rage, and he activates the Sphere\'s overload.',
            options: { 'timeline shatters': 'core.paradox_ending' }
        },
        paradox_ending: {
            text: 'Reality unravels. You are lost in the void.',
            options: { 'restart': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'Thorne overpowers you and reshapes time to his whim. You are erased from existence.',
            options: { 'restart': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'Prehistoric Jungle. Humidity 98%. You hear a distant roar. There is a "jungle path", a "swamp", and "tall grass".',
            options: {
                'jungle path': 'dino.jungle_path',
                'swamp': 'dino.swamp',
                'enter tall grass': 'dino.tall_grass',
                'medieval focus': 'past.intro',
                'future focus': 'future.intro',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is tall and sharp. Something is moving nearby.',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_fail',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You creep forward. The rustling continues.',
            options: {
                'right': 'dino.find_locket',
                'forward': 'dino.tall_grass_fail',
                'leave': 'dino.intro'
            }
        },
        find_locket: {
            text: 'You find a silver locket half-buried. It reads "Elara".',
            options: { 'take locket': 'dino.locket_acquired', 'leave': 'dino.intro' }
        },
        locket_acquired: {
            text: 'You have the locket. It feels heavy with history.',
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) inventory.push("Elara's Locket");
                if (!journal.includes('Found Elara\'s locket in the prehistoric era.')) journal.push('Found Elara\'s locket in the prehistoric era.');
            },
            options: { 'leave': 'dino.intro' }
        },
        tall_grass_fail: {
            text: 'A Utahraptor pounces. You didn\'t stand a chance.',
            options: { 'start over': 'core.start' }
        },
        swamp: {
            text: 'A murky swamp. A massive skeleton rests in the water. A tree nearby oozes "prehistoric sap".',
            options: {
                'swing to skeleton': 'dino.core_acquired',
                'collect sap': 'dino.sap_acquired',
                'leave': 'dino.intro'
            }
        },
        sap_acquired: {
            text: 'The sap is glowing and sticky.',
            onEnter: () => { if (!inventory.includes('Prehistoric Sap')) inventory.push('Prehistoric Sap'); },
            options: { 'leave': 'dino.swamp' }
        },
        core_acquired: {
            text: 'Inside the skull, you find the Temporal Core (Dino).',
            onEnter: () => { if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)'); },
            options: { 'leave': 'dino.intro' }
        },
        jungle_path: {
            text: 'The path leads to ancient ruins. A riddle is carved here: "What has an eye but cannot see?"',
            options: {
                'a needle': 'dino.ruins_success',
                'a storm': 'dino.ruins_fail',
                'leave': 'dino.intro'
            }
        },
        ruins_success: {
            text: 'The altar opens, revealing an "Ancient CPU".',
            onEnter: () => { if (!inventory.includes('Ancient CPU')) inventory.push('Ancient CPU'); },
            options: { 'leave': 'dino.intro' }
        },
        ruins_fail: {
            text: 'Nothing happens.',
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'Medieval Marketplace. The smell of bread and horses. There is a "tavern", an "alchemist", and a "monastery".',
            options: {
                'tavern': 'past.tavern',
                'alchemist': 'past.alchemist_shop',
                'monastery': 'past.monastery_blocked',
                'prehistoric focus': 'dino.intro',
                'future focus': 'future.intro',
                'return to sphere': 'core.sphere'
            }
        },
        tavern: {
            text: 'The tavern is rowdy. You can "talk to innkeeper" or "eavesdrop".',
            options: {
                'talk to innkeeper': 'past.innkeeper',
                'eavesdrop': 'past.eavesdrop',
                'leave': 'past.intro'
            }
        },
        innkeeper: {
            text: '"Seeking the monastery? The Abbot only admits those who understand the Divine Proportion," the innkeeper says.',
            onEnter: () => { if (!journal.includes('Monastery requires "Divine Proportion".')) journal.push('Monastery requires "Divine Proportion".'); },
            options: { 'leave': 'past.tavern' }
        },
        eavesdrop: {
            text: 'You hear a scholar mumbling: "The Golden Ratio... 1.618... the first three digits are the key."',
            onEnter: () => { if (!journal.includes('Divine Proportion starts with 161.')) journal.push('Divine Proportion starts with 161.'); },
            options: { 'leave': 'past.tavern' }
        },
        monastery_blocked: {
            text: 'The monastery gate is locked. A keypad with numbers 0-9 is built into the stone.',
            options: {
                'enter 161': 'past.monastery',
                'enter 666': 'past.monastery_fail',
                'leave': 'past.intro'
            }
        },
        monastery_fail: {
            text: 'The gate remains shut. A harsh bell rings.',
            options: { 'leave': 'past.intro' }
        },
        monastery: {
            text: 'You are in the monastery library. A monk is writing a journal.',
            options: {
                'read journal': 'past.read_journal',
                'take core': 'past.core_acquired',
                'leave': 'past.intro'
            }
        },
        read_journal: {
            text: 'The journal belongs to Dr. Thorne. "Elara... I will find you. The Golden Ratio was your favorite. I will use it to unlock the secrets of time."',
            onEnter: () => { if (!journal.includes('Thorne\'s daughter is Elara.')) journal.push('Thorne\'s daughter is Elara.'); },
            options: { 'leave': 'past.monastery' }
        },
        core_acquired: {
            text: 'You find the Temporal Core (Past) hidden in a hollow book.',
            onEnter: () => { if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)'); },
            options: { 'leave': 'past.intro' }
        },
        alchemist_shop: {
            text: 'Potions and dust. The alchemist needs "prehistoric sap" and "temporal dust" to make a "stabilizing agent".',
            options: {
                'ask about agent': () => {
                    if (inventory.includes('Prehistoric Sap') && inventory.includes('temporal dust')) {
                        return 'past.agent_success';
                    }
                    return 'past.agent_fail';
                },
                'buy temporal dust': 'past.buy_dust',
                'leave': 'past.intro'
            }
        },
        buy_dust: {
            text: 'You trade some knowledge for temporal dust.',
            onEnter: () => { if (!inventory.includes('temporal dust')) inventory.push('temporal dust'); },
            options: { 'leave': 'past.alchemist_shop' }
        },
        agent_success: {
            text: 'The alchemist mixes the ingredients. You have the Stabilizing Agent!',
            onEnter: () => {
                inventory = inventory.filter(i => i !== 'Prehistoric Sap' && i !== 'temporal dust');
                if (!inventory.includes('Stabilizing Agent')) inventory.push('Stabilizing Agent');
            },
            options: { 'leave': 'past.intro' }
        },
        agent_fail: {
            text: '"I need the ingredients, traveler."',
            options: { 'leave': 'past.alchemist_shop' }
        }
    },
    future: {
        intro: {
            text: 'Neon City. Drones patrol the skies. There is a "market" and an "AI tower".',
            options: {
                'market': 'future.market',
                'approach tower': 'future.ai_tower',
                'prehistoric focus': 'dino.intro',
                'medieval focus': 'past.intro',
                'leave': 'future.leave'
            }
        },
        market: {
            text: 'High-tech vendors. You see a "stealth decoy" for sale.',
            options: {
                'buy decoy': 'future.decoy_acquired',
                'leave': 'future.intro'
            }
        },
        decoy_acquired: {
            text: 'You have a stealth decoy. It will reduce suspicion.',
            onEnter: () => { if (!inventory.includes('Stealth Decoy')) inventory.push('Stealth Decoy'); },
            options: { 'leave': 'future.intro' }
        },
        ai_tower: {
            text: 'The AI Tower looms. To enter the core, you must solve the security sequence.',
            options: {
                'hack core': 'future.hacking_1',
                'leave': 'future.intro'
            }
        },
        hacking_1: {
            text: 'Hacking... Clue: "First prime after 10."',
            options: { '11': 'future.hacking_2', '13': 'future.hacking_fail', '17': 'future.hacking_fail' }
        },
        hacking_2: {
            text: 'Hacking... Clue: "The next Fibonacci: 1, 1, 2, 3, 5..."',
            options: { '8': 'future.hacking_3', '7': 'future.hacking_fail', '13': 'future.hacking_fail' }
        },
        hacking_3: {
            text: 'Hacking... Clue: "Square of 6."',
            options: { '36': 'future.hacking_4', '12': 'future.hacking_fail', '24': 'future.hacking_fail' }
        },
        hacking_4: {
            text: 'FINAL CODE REQUIRED. Clue: "Largest prime < 10, Square of first prime, Triangle sum of 3 (Sum of digits = 3)." Hint: 7, 9, 3.',
            options: { '793': 'future.core_acquired', '397': 'future.hacking_fail', '123': 'future.hacking_fail' }
        },
        hacking_fail: {
            text: 'Access Denied! Suspicion rising.',
            onEnter: () => { suspicion += 20; },
            options: { 'retreat': 'future.intro' }
        },
        core_acquired: {
            text: 'You have the Temporal Core (Future).',
            onEnter: () => { if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)'); },
            options: { 'leave': 'future.intro' }
        },
        leave: {
            text: 'You stand at the city gates. The Chronos Sphere is ready for the final cores.',
            options: {
                'return to sphere': 'core.sphere',
                'activate cores': 'core.rift_1'
            }
        },
        antagonist_encounter: {
            text: 'Thorne has found you! "You\'ve caused enough trouble," he snarls.',
            options: { 'surrender': 'core.antagonist_wins_ending', 'try to escape': 'core.paradox_ending' }
        }
    }
};
