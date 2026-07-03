const gameData = {
    core: {
        start: {
            text: 'The Chronos Sphere hums with a faint, rhythmic pulse. A crystalline interface flickers to life, demanding a calibration code. A geometric symbol of a perfect circle glows beside the input. "Enter the constant of the circle to initialize," a voice echoes.',
            puzzle: (input) => {
                if (input === '3141' || input === '3.141') return 'core.sphere';
                return null;
            }
        },
        sphere: {
            text: 'The Sphere is fully initialized. The timestream lies open before you. Where will you focus your intent?',
            options: {
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'cyberpunk future': 'future.intro'
            }
        },
        vortex: {
            text: () => `You are caught in a temporal vortex! The transition between eras is unstable. Your destination is <b>${window.state.destination}</b>. You must <b>sync</b> your temporal signature to proceed. (Current Sync: ${window.state.syncLevel}%)`,
            options: {
                'sync': 'core.vortex_sync'
            }
        },
        vortex_sync: {
            text: () => {
                if (window.state.syncLevel >= 100) return "Temporal signature stabilized. The path is clear.";
                return `Synchronization in progress... Current Level: ${window.state.syncLevel}%. Keep <b>sync</b>ing or risk being lost in the void.`;
            },
            onEnter: () => {
                if (window.state.syncLevel >= 100) {
                    const dest = window.state.destination;
                    window.state.destination = null;
                    setTimeout(() => navigateToState(dest), 1000);
                } else {
                    window.state.paradoxScore += 5;
                }
            },
            options: {
                'sync': 'core.vortex_sync'
            }
        },
        paradox_ending: {
            text: 'The timeline shatters. You have created too many ripples, and reality itself has unraveled. You are a ghost in a non-existent machine.',
            options: { 'restart': 'core.reset' }
        },
        reset: {
            onEnter: () => location.reload()
        },
        final_encounter: {
            text: 'You stand at the edge of the universe. Dr. Thorne is there, desperate. "Give me the locket and the cores! I can save her!"',
            options: {
                'give him the locket': () => window.state.inventory.includes("Elara's Locket") ? 'core.redemption_ending' : 'core.bad_ending',
                'refuse and stabilize': 'core.master_ending'
            }
        },
        redemption_ending: {
            text: 'You give Thorne the locket. He uses its unique temporal signature to pull Elara from the void. The timeline resets, but this time, they are together. You are sent back to your own time, a hero of a story no one will ever know.',
            options: { 'play again': 'core.reset' }
        },
        master_ending: {
            text: 'You use the cores to stabilize reality. Thorne is defeated, and the Sphere is destroyed. You have saved the universe from collapse, but at the cost of a father\'s hope. You are the Master of Time.',
            options: { 'play again': 'core.reset' }
        },
        bad_ending: {
            text: 'You have nothing to give him. Thorne loses his mind and the resulting paradox consumes you both.',
            options: { 'restart': 'core.reset' }
        }
    },
    dino: {
        intro: {
            text: 'Humidity clings to your skin. Towering ferns and colossal dragonflies define this landscape. A distant volcano rumbles. To the north lies a dense <b>jungle</b>, to the east a murky <b>swamp</b>, and nearby, a field of <b>tall grass</b>.',
            options: {
                'jungle': 'dino.jungle',
                'swamp': 'dino.swamp',
                'tall grass': 'dino.grass_start',
                'return to sphere': 'core.sphere'
            }
        },
        grass_start: {
            text: 'The grass is twice your height. You can hear something large moving nearby. Move "forward", "left", or "right".',
            options: {
                'forward': 'dino.grass_1',
                'left': 'dino.grass_fail',
                'right': 'dino.grass_fail'
            }
        },
        grass_1: {
            text: 'You push deeper into the grass. The rustling is behind you now.',
            options: {
                'forward': 'dino.grass_2',
                'left': 'dino.grass_fail',
                'right': 'dino.grass_fail'
            }
        },
        grass_2: {
            text: 'You see a glint of silver in the dirt.',
            options: {
                'right': 'dino.grass_3',
                'forward': 'dino.grass_fail'
            }
        },
        grass_3: {
            text: 'You see the glint again. Almost there.',
            options: {
                'right': 'dino.find_locket',
                'left': 'dino.grass_fail'
            }
        },
        find_locket: {
            text: 'You find a tarnished silver locket. It opens to reveal a holographic photo of a young girl. The back is engraved with the name "Elara".',
            options: {
                'take it': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You have the locket. It feels strangely heavy with significance.',
            onEnter: () => {
                if (!window.state.inventory.includes("Elara's Locket")) {
                    window.state.inventory.push("Elara's Locket");
                    window.state.journal.push("Found Elara's locket in the prehistoric era.");
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        grass_fail: {
            text: 'A Utahraptor leaps from the grass. You are gone before you can even scream.',
            options: { 'restart': 'core.reset' }
        },
        jungle: {
            text: 'The jungle is a maze of bioluminescent flora. In a clearing, you find a strange altar pulsing with green energy.',
            options: {
                'examine altar': 'dino.altar',
                'leave': 'dino.intro'
            }
        },
        altar: {
            text: 'The altar requires a sacrifice of prehistoric essence to yield its core. You see a depression shaped like a leaf.',
            options: {
                'use sap': () => window.state.inventory.includes('Prehistoric Sap') ? 'dino.core_acquired' : 'dino.altar_fail',
                'leave': 'dino.jungle'
            }
        },
        altar_fail: {
            text: 'The altar remains cold. You need something from the swamp.',
            options: { 'leave': 'dino.jungle' }
        },
        swamp: {
            text: 'The swamp is thick with amber-colored trees. One particular tree is "weeping" a thick, glowing sap.',
            options: {
                'collect sap': 'dino.sap_acquired',
                'leave': 'dino.intro'
            }
        },
        sap_acquired: {
            text: 'You collect a vial of Prehistoric Sap.',
            onEnter: () => {
                if (!window.state.inventory.includes('Prehistoric Sap')) {
                    window.state.inventory.push('Prehistoric Sap');
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        core_acquired: {
            text: 'The altar glows brilliantly. A crystalline shard rises: The Temporal Core (Dino).',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Dino)')) {
                    window.state.inventory.push('Temporal Core (Dino)');
                }
            },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'The smell of woodsmoke and livestock. You are in a medieval monastery. The monks look at you with fear. To the north is the <b>monastery</b> gate, to the south the <b>alchemist</b> shop.',
            options: {
                'monastery': 'past.monastery_gate',
                'alchemist': 'past.alchemist',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_gate: {
            text: 'A heavy iron gate blocks the inner sanctum. A numeric lock is built into the stone - a strange anachronism. A carving reads: "The Divine Proportion, in three digits."',
            puzzle: (input) => {
                if (input === '161') return 'past.sanctum';
                return null;
            },
            options: {
                '161': 'past.sanctum',
                'leave': 'past.intro'
            }
        },
        sanctum: {
            text: 'Inside the sanctum, you find a hidden study. A journal on the desk belongs to Dr. Thorne.',
            options: {
                'read journal': 'past.thorne_journal',
                'take core': 'past.core_acquired',
                'leave': 'past.intro'
            }
        },
        thorne_journal: {
            text: 'The journal reveals Thorne\'s motive: "Elara was lost because I was too careful. Now, I will be reckless. I will tear time apart to bring her back."',
            onEnter: () => {
                if (!window.state.journal.includes("Thorne is trying to save his daughter, Elara.")) {
                    window.state.journal.push("Thorne is trying to save his daughter, Elara.");
                }
            },
            options: { 'leave': 'past.sanctum' }
        },
        core_acquired: {
            text: 'You find the Temporal Core (Past) hidden in a hollowed-out book.',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Past)')) {
                    window.state.inventory.push('Temporal Core (Past)');
                }
            },
            options: { 'leave': 'past.intro' }
        },
        alchemist: {
            text: 'The alchemist is a man of secrets. "I hear whispers in the tavern. They say the word of power is the Latin for gold."',
            options: {
                'say "aurum"': 'past.alchemist_secret',
                'leave': 'past.intro'
            }
        },
        alchemist_secret: {
            text: '"Ah, a seeker of truth. Take this. It will stabilize the energies of your journey."',
            onEnter: () => {
                if (!window.state.inventory.includes('Stabilizing Agent')) {
                    window.state.inventory.push('Stabilizing Agent');
                }
            },
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Rain slicks the neon-lit streets. Hover-cars scream overhead. You are in the undercity. The massive <b>AI Tower</b> looms over everything. A <b>black market</b> is tucked into an alley.',
            options: {
                'ai tower': 'future.ai_tower',
                'black market': 'future.market',
                'return to sphere': 'core.sphere'
            }
        },
        ai_tower: {
            text: 'The Tower is guarded by drones. You need to hack the nodes. Node 1 Clue: "The first composite number."',
            puzzle: (input) => {
                if (input === '4') return 'future.ai_node_2';
                return null;
            },
            options: { 'leave': 'future.intro' }
        },
        ai_node_2: {
            text: 'Node 2 Clue: "The 10th Fibonacci number (starting 0, 1, 1...)"',
            puzzle: (input) => {
                if (input === '34') return 'future.ai_core';
                return null;
            },
            options: { 'leave': 'future.intro' }
        },
        ai_core: {
            text: 'The AI Core is exposed. You see the final core and a data log.',
            options: {
                'take core': 'future.core_acquired',
                'read log': 'future.elara_log',
                'leave': 'future.intro'
            }
        },
        elara_log: {
            text: 'The log contains a voice recording: "Daddy, where are you? It\'s getting dark." The date is from the future. Elara is still alive, but trapped.',
            onEnter: () => {
                if (!window.state.journal.includes("Elara is trapped in a temporal pocket in the future.")) {
                    window.state.journal.push("Elara is trapped in a temporal pocket in the future.");
                }
            },
            options: { 'leave': 'future.ai_core' }
        },
        core_acquired: {
            text: 'You have acquired the Temporal Core (Future). The set is complete.',
            onEnter: () => {
                if (!window.state.inventory.includes('Temporal Core (Future)')) {
                    window.state.inventory.push('Temporal Core (Future)');
                }
                // Check if all cores are collected
                if (window.state.inventory.includes('Temporal Core (Dino)') &&
                    window.state.inventory.includes('Temporal Core (Past)') &&
                    window.state.inventory.includes('Temporal Core (Future)')) {
                    window.state.inventory.push('Temporal Key');
                    window.state.journal.push("The Temporal Key has formed from the three cores!");
                }
            },
            options: {
                'use key': () => window.state.inventory.includes('Temporal Key') ? 'core.final_encounter' : 'future.intro',
                'leave': 'future.intro'
            }
        },
        market: {
            text: 'Shady dealers sell glitches. One offers information for a price.',
            options: {
                'buy info': 'future.info_acquired',
                'leave': 'future.intro'
            }
        },
        info_acquired: {
            text: 'The dealer whispers: "Thorne is waiting at the end of time. He needs your locket to anchor his daughter."',
            onEnter: () => {
                window.state.suspicion += 20;
            },
            options: { 'leave': 'future.intro' }
        },
        antagonist_encounter: {
            text: 'Dr. Thorne appears in a flash of blue light. "You have what I need," he says, looking at your inventory. He overpowers you with future-tech. Game Over.',
            options: { 'restart': 'core.reset' }
        }
    }
};
