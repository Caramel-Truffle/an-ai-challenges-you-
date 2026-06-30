const gameData = {
    core: {
        start: {
            text: 'You awaken in a white room. A pedestal stands in the center with a pulsating crystalline sphere. A voice echoes: "The Chronos Sphere is your key and your prison. Calibrate the core to begin." A geometric circle symbol is etched into the pedestal base.',
            puzzle: { answer: '3141', success: 'core.sphere' },
            options: { 'look around': 'core.room' }
        },
        room: {
            text: 'The walls hum with energy. The pedestal base has a keypad. A whisper says: "The constant of the circle is the key to the start."',
            options: { 'return': 'core.start' }
        },
        sphere: {
            text: () => {
                const hasCores = inventory.filter(i => i.includes('Temporal Core')).length >= 3;
                let base = 'The Sphere is calibrated. Its light reveals three temporal focus points: Prehistoric, Medieval, and Future.';
                if (hasCores && !inventory.includes('Temporal Key')) {
                    return base + ' The Sphere begins to pulse rhythmically, creating a solid beam of light that coalesces into a Temporal Key on the pedestal.';
                }
                if (inventory.includes('Temporal Key')) {
                    return base + ' The Temporal Key is ready. Use it to mend the Rift.';
                }
                return base;
            },
            onEnter: () => {
                const hasCores = inventory.filter(i => i.includes('Temporal Core')).length >= 3;
                if (hasCores && !inventory.includes('Temporal Key')) {
                    inventory.push('Temporal Key');
                    journal.push("The Sphere has synthesized a Temporal Key from the three Cores.");
                }
            },
            options: {
                'prehistoric focus': 'dino.intro',
                'medieval focus': 'past.intro',
                'future focus': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in a swirling tunnel of light. Your temporal signature is destabilized. You must "sync" to re-enter reality.',
            options: { 'sync': 'core.vortex_sync' }
        },
        vortex_sync: {
            text: 'The vortex roars. Your atoms vibrate. You must reach 100% synchronization.',
            options: { 'sync': 'core.vortex_sync' }
        },
        rift_1: {
            text: 'The timeline is bleeding. Prehistoric ferns sprout from medieval cobblestones. You see a figure standing near the Sphere.',
            options: { 'move forward': 'core.rift_2' }
        },
        rift_2: {
            text: 'The figure is Dr. Aris Thorne. He looks tired, holding a device. "You don\'t understand," he says. "I just want my Elara back."',
            options: { 'confront him': 'core.final_choice' }
        },
        final_choice: {
            text: 'Thorne offers you the final piece. "Save her with me, or fix the world and let her stay gone."',
            options: {
                'fix timeline': 'core.true_ending',
                'save elara': 'core.sacrifice_ending',
                'redeem thorne': () => {
                    if (inventory.includes("Elara's Locket") && (inventory.includes("Stabilizing Agent") || inventory.includes("Temporal Core (Future)"))) {
                        return 'core.redemption_ending';
                    }
                    return 'core.final_choice';
                }
            }
        },
        true_ending: { text: 'The timeline snaps back. Thorne is gone, Elara is a memory. You are free, but the cost was high.', options: { 'restart': 'core.start' } },
        sacrifice_ending: { text: 'You sacrifice your own existence to rewrite hers. The world changes. Somewhere, a girl named Elara laughs.', options: { 'restart': 'core.start' } },
        redemption_ending: { text: 'You show Thorne the locket. He breaks down. Together, you use the stabilizer to mend the rift without erasing Elara. A new, stable timeline is born.', options: { 'restart': 'core.start' } },
        paradox_ending: { text: 'The timeline shatters. You are lost in the void.', options: { 'restart': 'core.start' } }
    },
    dino: {
        intro: {
            text: 'Prehistoric humidity hits you. Volcanos smoke in the distance. To the left is a murky swamp, to the right is a field of tall grass. Ancient ruins lie ahead.',
            options: {
                'swamp': 'dino.swamp',
                'tall grass': 'dino.tall_grass',
                'ruins': 'dino.ruins',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet high. Something is moving nearby. (Options: forward, left, right, leave)',
            options: {
                'forward': 'dino.find_locket',
                'left': 'dino.raptor_fail',
                'right': 'dino.tall_grass',
                'leave': 'dino.intro'
            }
        },
        find_locket: {
            text: 'You find a silver locket half-buried. It reads "Elara". Inside is a holo-photo of a girl.',
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) {
                    inventory.push("Elara's Locket");
                    journal.push("Found a locket belonging to 'Elara' in the prehistoric era.");
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        raptor_fail: {
            text: 'A Utahraptor leaps from the grass. Your journey ends here.',
            options: { 'restart': 'core.start' }
        },
        swamp: {
            text: 'The swamp is thick with glowing sap. A strange skeleton rests in the muck.',
            options: {
                'collect sap': 'dino.sap_acquired',
                'search skeleton': 'dino.skeleton',
                'leave': 'dino.intro'
            }
        },
        sap_acquired: {
            text: 'You collect a vial of Prehistoric Sap. It hums with potential.',
            onEnter: () => { if (!inventory.includes("Prehistoric Sap")) inventory.push("Prehistoric Sap"); },
            options: { 'leave': 'dino.swamp' }
        },
        skeleton: {
            text: 'In the skeleton\'s hand is a Pulsating Crystal. It radiates pure temporal energy.',
            onEnter: () => { if (!inventory.includes("Pulsating Crystal")) inventory.push("Pulsating Crystal"); },
            options: { 'leave': 'dino.swamp' }
        },
        ruins: {
            text: 'Ancient stone pillars. A riddle is carved: "I have no voice, but I speak to the soul. I have no end, but I am always whole."',
            puzzle: { answer: 'a circle', success: 'dino.core_acquired' },
            options: { 'leave': 'dino.intro' }
        },
        core_acquired: {
            text: 'A hidden slot opens. You have acquired the Temporal Core (Dino).',
            onEnter: () => { if (!inventory.includes("Temporal Core (Dino)")) inventory.push("Temporal Core (Dino)"); },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'The smell of hay and woodsmoke. You are in a medieval market. A tavern is to your left, an alchemist shop to your right. A monastery stands on the hill.',
            options: {
                'tavern': 'past.tavern',
                'alchemist': 'past.alchemist',
                'monastery': 'past.monastery',
                'return to sphere': 'core.sphere'
            }
        },
        tavern: {
            text: 'Noisy and warm. Knights are drinking. One mentions an alchemist who loves "Aurum".',
            onEnter: () => { journal.push("The alchemist is obsessed with 'Aurum' (gold)."); },
            options: { 'leave': 'past.intro' }
        },
        alchemist: {
            text: 'Shelves of potions. The alchemist asks for the password.',
            puzzle: { answer: 'aurum', success: 'past.secret_room' },
            options: { 'leave': 'past.intro' }
        },
        secret_room: {
            text: 'He leads you to a back room. "You seek to stabilize the sphere? Use this." He hands you a Stabilizing Agent.',
            onEnter: () => { if (!inventory.includes("Stabilizing Agent")) inventory.push("Stabilizing Agent"); },
            options: { 'leave': 'past.intro' }
        },
        monastery: {
            text: 'A quiet courtyard. The Abbot is obsessed with the "Divine Proportion". A locked chest requires a 3-digit code.',
            puzzle: { answer: '161', success: 'past.core_acquired' },
            options: { 'leave': 'past.intro' }
        },
        core_acquired: {
            text: 'The chest opens. You have acquired the Temporal Core (Past).',
            onEnter: () => { if (!inventory.includes("Temporal Core (Past)")) inventory.push("Temporal Core (Past)"); },
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Neon lights and flying cars. A massive AI Tower looms over the city. A cyber-market is nearby.',
            options: {
                'market': 'future.market',
                'ai tower': 'future.tower',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'A vendor sells Temporal Dust and a data spike.',
            options: {
                'buy dust': 'future.dust_acquired',
                'buy spike': 'future.spike_acquired',
                'leave': 'future.intro'
            }
        },
        dust_acquired: {
            text: 'You buy the Shimmering Dust.',
            onEnter: () => { if (!inventory.includes("Temporal Dust")) inventory.push("Temporal Dust"); },
            options: { 'leave': 'future.market' }
        },
        spike_acquired: {
            text: 'You buy the Data Spike.',
            onEnter: () => { if (!inventory.includes("Data Spike")) inventory.push("Data Spike"); },
            options: { 'leave': 'future.market' }
        },
        tower: {
            text: 'The AI Terminal blocks you. "Identify or bypass."',
            options: {
                'bypass': () => {
                    if (inventory.includes("Data Spike")) return 'future.hacking_node_1';
                    return 'future.tower_fail';
                },
                'leave': 'future.intro'
            }
        },
        hacking_node_1: {
            text: 'Node 1: Encryption Level Alpha. Clue: "The first single-digit composite number."',
            options: { '4': 'future.hacking_node_2', '6': 'future.hacking_fail', '8': 'future.hacking_fail', '9': 'future.hacking_fail' }
        },
        hacking_node_2: {
            text: 'Node 2: Encryption Level Beta. Clue: "The 10th Fibonacci number (starting 0, 1, 1...)"',
            options: { '21': 'future.hacking_fail', '34': 'future.hacking_node_success', '55': 'future.hacking_fail' }
        },
        hacking_node_success: {
            text: 'Access granted. The core is revealed.',
            onEnter: () => { if (!inventory.includes("Temporal Core (Future)")) inventory.push("Temporal Core (Future)"); },
            options: { 'leave': 'future.intro' }
        },
        hacking_fail: {
            text: 'Security alerted! Suspicion rises.',
            onEnter: () => { suspicion += 20; },
            options: { 'leave': 'future.intro' }
        },
        tower_fail: { text: 'You need a Data Spike to bypass security.', options: { 'leave': 'future.intro' } },
        antagonist_encounter: { text: 'Dr. Thorne has found you. "Your interference ends now." You are trapped in a pocket dimension.', options: { 'restart': 'core.start' } }
    }
};
