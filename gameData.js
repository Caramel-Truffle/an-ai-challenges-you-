const gameData = {
    core: {
        start: {
            text: 'The room is white, sterile, and silent. In the center, the Chronos Sphere pulses with a low, rhythmic light. A geometric symbol - a circle with a diameter line - is etched onto the pedestal. A keypad awaits a 4-digit calibration code. "Input the constant of the circle to initialize," a synthesized voice commands.',
            puzzle: {
                answer: '3141',
                success_text: 'The Sphere resonates. The constant is accepted. The timeline is now accessible.',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: 'The Chronos Sphere is fully active. You can feel the pull of different eras. Which temporal coordinate will you lock onto? (Prehistoric / Medieval / Future)',
            options: {
                'prehistoric': 'dino.intro',
                'medieval': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'WARNING: Temporal instability detected! Your physical form is de-syncing from the local timeline. You must synchronize your frequency to stabilize the jump.',
            options: {
                'sync': 'core.vortex_sync'
            },
            onEnter: () => {
                window.state.syncLevel = 0;
            }
        },
        vortex_sync: {
            text: () => `Synchronization in progress... [${window.state.syncLevel}%]. Intensify temporal focus!`,
            options: {
                'sync': 'core.vortex_sync'
            },
            onEnter: () => {
                window.state.syncLevel += 50;
                if (window.state.syncLevel >= 100) {
                    window.state.lastResponse = "Synchronization complete. The destination era solidifies around you.";
                    // Use setTimeout to allow the UI to show 100% before jumping
                    setTimeout(() => navigateToState(window.state.destination), 500);
                }
            }
        },
        reset: {
            text: 'System rebooting...',
            onEnter: () => {
                location.reload();
            }
        },
        paradox_ending: {
            text: 'The timeline shatters. Reality unravels into a million crystalline fragments. You are lost in the static between moments. Existence was a beautiful dream.',
            options: { 'restart': 'core.reset' }
        },
        antagonist_wins_ending: {
            text: 'Dr. Thorne stands over you, his eyes filled with a terrifying, desperate resolve. "I tried to warn you," he whispers. He activates his device, and you are cast into a timeless void, a spectator as he rewrites history, sacrificing everything to save his daughter. You watch as your own existence fades into a memory of a world that never was.',
            options: { 'restart': 'core.reset' }
        },
        rift_1: {
            text: 'As you activate the Temporal Key, the world doesn\'t dissolve. Instead, it bleeds. You are standing in the prehistoric jungle, but the towering ferns are interspersed with flickering holographic neon billboards. A robotic drone from the future hums overhead, scanning a passing Stegosaurus.',
            options: {
                'move forward': 'core.rift_2'
            }
        },
        rift_2: {
            text: 'The scene shifts. You are in the medieval marketplace, but the cobblestones are cracked and overgrown with massive prehistoric moss. A Tyrannosaurus Rex wanders through the stalls, casually knocking over a blacksmith\'s anvil while a confused knight watches from a distance.',
            options: {
                'move forward': 'core.rift_3'
            }
        },
        rift_3: {
            text: 'Finally, you reach the AI Tower. The neon towers are being reclaimed by the jungle. The Chronos Sphere sits at the center of this chaos, pulsating with a frantic rhythm. Dr. Thorne is there, his hand on the Sphere.',
            options: {
                'confront thorne': 'core.final_encounter'
            }
        },
        final_encounter: {
            text: () => {
                const hasLocket = window.state.inventory.includes("Elara's Locket");
                const hasAgent = window.state.inventory.includes("Stabilizing Agent");
                const knowsName = window.state.journal.some(j => j.includes("Elara"));

                if (hasLocket && hasAgent && knowsName) {
                    window.state.redemptionPath = true;
                    return 'Dr. Thorne looks at you with weary eyes. "It\'s over. I\'m saving her." You show him the locket. He freezes. "Where... where did you get that?" You explain that you have the Stabilizing Agent. You can save Elara AND the timeline.';
                } else {
                    return 'Dr. Thorne looks at you with cold determination. "You don\'t understand. I have to do this. I don\'t care what happens to the rest of time." He prepares to overload the Sphere.';
                }
            },
            options: {
                'use the cores to stabilize': () => window.state.redemptionPath ? 'core.master_of_time_ending' : 'core.true_ending',
                'help thorne rewrite time': 'core.sacrifice_ending'
            }
        },
        master_of_time_ending: {
            text: 'With the locket as a chronal anchor and the Stabilizing Agent preventing feedback, you and Dr. Thorne work together. You reach into the moment of the accident and gently pull Elara out, placing her in a stabilized future. The rifts close. The timeline heals. You have become a Master of Time, a guardian of the tapestry. Dr. Thorne and Elara are reunited, and you watch over the world from the heart of the Sphere.',
            options: { 'play again': 'core.reset' }
        },
        true_ending: {
            text: 'You use the cores to force the timeline back into its proper shape. The rifts collapse, and Dr. Thorne is pulled back into his own time. You escape back to the white room as the Sphere goes dark. You are free, but the cost was high. The timeline is safe, but some wounds never heal.',
            options: { 'play again': 'core.reset' }
        },
        sacrifice_ending: {
            text: 'You choose to help Thorne. You pour the energy of the cores into his device. The world dissolves into a brilliant white light. You don\'t know if you survived, or if this new timeline is better. But as you fade, you hear a child\'s laughter. That is enough.',
            options: { 'play again': 'core.reset' }
        }
    },

    dino: {
        intro: {
            text: 'The air is heavy with the scent of ozone and rotting vegetation. Giant ferns tower like skyscrapers. To the north, a blocked cave hums with energy. To the east, a field of tall, shimmering grass rustles. To the south, a murky swamp beckons. To the west, ancient ruins stand as silent sentinels.',
            options: {
                'north (cave)': 'dino.blocked_cave',
                'east (grass)': 'dino.tall_grass',
                'south (swamp)': 'dino.swamp',
                'west (ruins)': 'dino.ancient_ruins',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet tall and razor-sharp. You can hear something moving... something large. Navigation is blind here. Which way?',
            options: {
                'forward': 'dino.tall_grass_1',
                'back': 'dino.intro'
            }
        },
        tall_grass_1: {
            text: 'You push deeper. The rustling is closer. "Forward", "Left", or "Right"?',
            options: {
                'forward': 'dino.tall_grass_2',
                'left': 'dino.predator_death',
                'right': 'dino.tall_grass_2'
            }
        },
        tall_grass_2: {
            text: 'The grass thins for a moment. You see a glint of silver in the dirt. To the right, more rustling. To the forward, the edge of the field.',
            options: {
                'forward': 'dino.intro',
                'right': 'dino.find_locket'
            }
        },
        find_locket: {
            text: 'You find a tarnished silver locket. It contains a holographic photo of a smiling girl. The name "Elara" is etched on the back.',
            options: {
                'take it': 'dino.locket_acquired',
                'leave it': 'dino.tall_grass_2'
            }
        },
        locket_acquired: {
            text: 'You tuck the locket away. It feels strangely heavy with significance.',
            onEnter: () => {
                if (!window.state.inventory.includes("Elara's Locket")) {
                    window.state.inventory.push("Elara's Locket");
                    window.state.journal.push("Found a locket belonging to 'Elara' in the prehistoric era. How did it get here?");
                }
            },
            options: { 'leave field': 'dino.intro' }
        },
        predator_death: {
            text: 'A pack of Deinonychus leaps from the grass. You are gone before you can even scream.',
            options: { 'restart': 'core.reset' }
        },
        swamp: {
            text: 'The swamp water is thick and glowing. A "weeping tree" oozes a luminous, amber sap. A skeleton of a massive creature rests in a deep pool, a crystal pulsing in its eye socket.',
            options: {
                'collect sap': 'dino.sap_acquired',
                'reach for crystal': 'dino.crystal_death',
                'leave': 'dino.intro'
            }
        },
        sap_acquired: {
            text: 'The sap is incredibly stable and warm. You collect a vial of it.',
            onEnter: () => {
                if (!window.state.inventory.includes("Prehistoric Sap")) {
                    window.state.inventory.push("Prehistoric Sap");
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        crystal_death: {
            text: 'As you reach for the crystal, the "skeleton" moves. It was a camouflage predator. You are its next meal.',
            options: { 'restart': 'core.reset' }
        },
        ancient_ruins: {
            text: 'The ruins are alien in design. A console asks: "I have no voice, but I speak of the past. I have no eyes, but I show what was. What am I?"',
            puzzle: {
                answer: 'an echo',
                success_text: 'The console hums and ejects a glowing gem.',
                nextState: 'dino.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have acquired the Temporal Core (Dino). The ruins go dark.',
            onEnter: () => {
                if (!window.state.inventory.includes("Temporal Core (Dino)")) {
                    window.state.inventory.push("Temporal Core (Dino)");
                }
            },
            options: { 'leave': 'dino.intro' }
        },
        blocked_cave: {
            text: 'The cave is blocked by a massive rockfall. The energy signature inside is immense, but impassable for now.',
            options: {
                'leave': 'dino.intro'
            }
        }
    },

    past: {
        intro: {
            text: 'A medieval marketplace. Muddy cobblestones, the smell of roasted meat and open sewers. A massive monastery sits on a hill overlooking the town. To the north, the monastery. To the east, a tavern. To the west, an alchemist\'s shop.',
            options: {
                'north (monastery)': 'past.monastery_intro',
                'east (tavern)': 'past.tavern',
                'west (alchemist)': 'past.alchemist_shop',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_intro: {
            text: 'The monastery is quiet. A heavy iron gate leads to the inner sanctum. A lock with three rotating dials sits on the gate. The Abbot is obsessed with "The Divine Proportion" (1.618).',
            puzzle: {
                answer: '161',
                success_text: 'The lock clicks. The gate swings open.',
                nextState: 'past.monastery_library'
            }
        },
        monastery_library: {
            text: 'The library is filled with scrolls. A chest in the corner bears a riddle: "I have a spine, but no bones. I have pages, but no age. What am I?"',
            puzzle: {
                answer: 'a book',
                success_text: 'The chest opens, revealing a pulsating core.',
                nextState: 'past.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have acquired the Temporal Core (Past).',
            onEnter: () => {
                if (!window.state.inventory.includes("Temporal Core (Past)")) {
                    window.state.inventory.push("Temporal Core (Past)");
                }
            },
            options: { 'leave': 'past.intro' }
        },
        tavern: {
            text: 'The tavern is rowdy. In a dark corner, two knights are whispering about the alchemist\'s "golden secret". One mentions a password: "Aurum".',
            options: {
                'leave': 'past.intro'
            },
            onEnter: () => {
                if (!window.state.journal.includes("The alchemist's secret password is 'Aurum'.")) {
                    window.state.journal.push("The alchemist's secret password is 'Aurum'.");
                }
            }
        },
        alchemist_shop: {
            text: 'The shop is filled with bubbling vials. The alchemist watches you warily. "What is the word of the order?"',
            puzzle: {
                answer: 'aurum',
                success_text: '"Ah, a seeker." He hands you a shimmering vial.',
                nextState: 'past.agent_success'
            }
        },
        agent_success: {
            text: 'You have acquired the Stabilizing Agent. "This will keep your cores from melting reality," the alchemist warns.',
            onEnter: () => {
                if (!window.state.inventory.includes("Stabilizing Agent")) {
                    window.state.inventory.push("Stabilizing Agent");
                }
            },
            options: { 'leave': 'past.intro' }
        }
    },

    future: {
        intro: {
            text: 'A neon-drenched cyberpunk hellscape. Flying cars scream overhead. A massive AI Tower dominates the skyline. To the north, the AI Tower. To the east, a cyber-market. To the west, a temporal lab.',
            options: {
                'north (tower)': 'future.ai_tower',
                'east (market)': 'future.market',
                'west (lab)': 'future.lab',
                'return to sphere': 'core.sphere'
            }
        },
        ai_tower: {
            text: 'The AI Tower is guarded by drones. You need to bypass the security nodes. Node 1: "What is the first single-digit composite number?"',
            puzzle: {
                answer: '4',
                success_text: 'Node 1 bypassed.',
                nextState: 'future.ai_node_2'
            }
        },
        ai_node_2: {
            text: 'Node 2: "Input the 10th number in the Fibonacci sequence (starting 0, 1, 1...)"',
            puzzle: {
                answer: '34',
                success_text: 'Node 2 bypassed. Core access granted.',
                nextState: 'future.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have acquired the Temporal Core (Future). The AI screams in binary as you pull it out.',
            onEnter: () => {
                if (!window.state.inventory.includes("Temporal Core (Future)")) {
                    window.state.inventory.push("Temporal Core (Future)");
                }
            },
            options: { 'leave': 'future.intro' }
        },
        market: {
            text: 'The cyber-market is full of illegal tech. A merchant offers a "Temporal Key" in exchange for three era cores.',
            options: {
                'trade cores': () => {
                    const hasAll = window.state.inventory.includes("Temporal Core (Dino)") &&
                                   window.state.inventory.includes("Temporal Core (Past)") &&
                                   window.state.inventory.includes("Temporal Core (Future)");
                    if (hasAll) return 'future.key_acquired';
                    return 'future.trade_fail';
                },
                'leave': 'future.intro'
            }
        },
        key_acquired: {
            text: 'The merchant hands you a pulsating key. "This will take you to the source of the rifts. Good luck, traveler."',
            onEnter: () => {
                if (!window.state.inventory.includes("Temporal Key")) {
                    window.state.inventory.push("Temporal Key");
                }
            },
            options: { 'leave': 'future.intro' }
        },
        trade_fail: {
            text: '"Come back when you have all three cores, glitch-face."',
            options: { 'leave': 'future.intro' }
        },
        lab: {
            text: 'The lab contains a terminal with Dr. Thorne\'s logs. "I lost Elara in the 2077 experiment. The Sphere can bring her back, but the stability is failing. I need her name to anchor the sequence."',
            onEnter: () => {
                if (!window.state.journal.includes("Dr. Thorne is trying to save his daughter, Elara.")) {
                    window.state.journal.push("Dr. Thorne is trying to save his daughter, Elara.");
                }
            },
            options: {
                'leave': 'future.intro',
                'use key': () => {
                    if (window.state.inventory.includes("Temporal Key")) return 'core.rift_1';
                    window.state.lastResponse = "The key hums, but there is no anchor point here.";
                    return null;
                }
            }
        }
    }
};
