const gameData = {
    core: {
        start: {
            text: 'You awaken in a sterile, white chamber. In the center, a crystalline sphere pulses with a rhythmic, azure light atop a sleek pedestal. A voice resonates in the room: "Welcome, Protocol Agent. The Chronos Sphere is synchronized to your neural pattern. To proceed, you must first inspect the pedestal for calibration."',
            options: {
                'inspect pedestal': 'core.initialization',
                'look around': 'core.room'
            }
        },
        initialization: {
            text: 'The pedestal contains a series of holographic displays. A message blinking in red reads: "SYSTEM UNCALIBRATED. TEMPORAL DRIFT DETECTED." Beneath it is a command prompt.',
            options: {
                'calibrate chronos': 'core.sphere',
                'back': 'core.start'
            }
        },
        room: {
            text: 'The walls are made of an unknown, iridescent composite. There are no doors, only the pedestal and the sphere. The hum of the machine is the only sound.',
            options: {
                'inspect pedestal': 'core.initialization'
            }
        },
        sphere: {
            text: 'The Chronos Sphere is now stable. It hums with anticipation. "Where will you go, Agent?" the voice asks. You can sense three distinct temporal anchors: the Prehistoric past, the Medieval era, and the Cybernetic future.',
            options: {
                'dino': () => calibrated ? 'dino.intro' : 'core.initialization',
                'past': () => calibrated ? 'past.intro' : 'core.initialization',
                'future': () => calibrated ? 'future.intro' : 'core.initialization'
            },
            onEnter: () => {
                if (!calibrated) {
                    lastResponse = "Error: System must be calibrated before jump.";
                }
            }
        },
        end: {
            text: 'You insert the key into the pedestal. The Chronos Sphere flares with a brilliant light, and the room dissolves around you. You have escaped. Congratulations!',
            options: {
                'play again': () => location.reload()
            }
        },
        master_of_time_ending: {
            text: 'The Temporal Stabilizer hums in unison with Elara\'s locket. The Chronos Sphere resonates with these tokens of science and love, and the room dissolves into a breathtaking vista of the entire timeline. You see Dr. Thorne\'s path and gently nudge it. In this corrected timeline, the accident never happens. Elara grows up, and Thorne remains a brilliant, happy man. Time is no longer a prison, but a canvas for your design.',
            options: {
                'play again': () => location.reload()
            }
        },
        reconciliation_ending: {
            text: 'You stand before Dr. Thorne, holding the silver locket. His eyes well with tears as he recognizes it. "Elara..." he whispers. He realize that his path of destruction is not what she would have wanted. Together, you use the Cores and the Stabilizer to mend the rift safely. Thorne finds peace, and you ensure the timeline remains intact. You have saved not just the world, but a soul as well.',
            options: {
                'play again': () => location.reload()
            }
        },
        true_ending: {
            text: 'The three Temporal Cores orbit the Sphere, stabilizing the temporal energies. You step out into a world that is finally stable, the Chronos Sphere humming its final song. You have mastered your own time now.',
            options: {
                'play again': () => location.reload()
            }
        },
        paradox_ending: {
            text: 'The world around you shatters into a million crystalline fragments. Your meddling with time has created a paradox that has unraveled reality itself. You are lost in the void between moments.',
            options: {
                'start over': () => location.reload()
            }
        },
        final_choice: {
            text: 'The Rift is open. Dr. Thorne stands before you, desperate. You have the means to end this. What will you do?',
            options: {
                'stabilize rift': 'core.true_ending',
                'appeal to thorne': () => hasItem("Elara's Locket") ? 'core.reconciliation_ending' : 'core.final_choice_fail'
            }
        },
        final_choice_fail: {
            text: 'You try to reason with Thorne, but you have nothing to reach his heart. He remains consumed by his grief and desperation.',
            options: {
                'stabilize rift': 'core.true_ending'
            }
        },
        vortex: {
            text: 'You are caught in the Temporal Vortex. You must "sync" to reach your destination.',
            options: {
                'sync': () => pendingDestination || 'core.sphere'
            }
        },
        rift_1: {
            text: 'The timeline is bleeding. You see medieval knights fighting holographic dragons. A T-Rex lumbers through a neon city. The Rift is destabilizing everything.',
            options: { 'move forward': 'core.rift_2' }
        },
        rift_2: {
            text: 'You see yourself in multiple versions. Some are heroes, some are villains. Dr. Thorne\'s voice echoes: "It\'s almost ready! I can save her!"',
            options: { 'move forward': 'core.rift_3' }
        },
        rift_3: {
            text: 'You reach the heart of the Rift. Dr. Thorne is there, desperately trying to stabilize a portal with a makeshift device. It\'s failing.',
            options: { 'approach': 'core.final_choice' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the smell of ozone. You stand in a lush, prehistoric jungle. A deep, guttural roar echoes through the trees. You see a narrow path, a murky swamp, and a field of tall grass.',
            options: {
                'jungle path': 'dino.jungle_path',
                'swamp': 'dino.swamp',
                'enter tall grass': 'dino.tall_grass',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is twice your height. You can hear something moving nearby. You need to move quietly. Options: "forward", "left", "right", or "listen".',
            options: {
                'forward': () => {
                    noiseLevel++;
                    if (noiseLevel >= 3) return 'dino.tall_grass_fail';
                    return 'dino.tall_grass_move';
                },
                'left': () => {
                    noiseLevel++;
                    if (noiseLevel >= 3) return 'dino.tall_grass_fail';
                    return 'dino.tall_grass_move';
                },
                'right': () => {
                    noiseLevel++;
                    if (noiseLevel >= 3) return 'dino.tall_grass_fail';
                    return 'dino.find_toy';
                },
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You creep through the grass. The rustling continues. You feel eyes on you.',
            options: {
                'forward': 'dino.tall_grass',
                'left': 'dino.tall_grass',
                'right': 'dino.tall_grass'
            }
        },
        find_toy: {
            text: 'In a small clearing, you find a tarnished silver locket half-buried in the soil. It feels warm.',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You take the locket. It has the name "Elara" engraved on it.',
            onEnter: () => {
                if (!hasItem("Elara's Locket")) inventory.push("Elara's Locket");
                journal.push("Found Elara's locket in the Dino era.");
            },
            options: { 'leave': 'dino.intro' }
        },
        tall_grass_fail: {
            text: 'A Utahraptor leaps from the grass! You were too loud.',
            options: { 'start over': () => location.reload() }
        },
        jungle_path: {
            text: 'The path leads to ancient ruins. A stone altar stands there with a riddle: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?"',
            puzzle: {
                solution: 'an echo',
                successResponse: 'The altar glows with an ancient light.',
                nextState: 'dino.ruins_success'
            },
            options: { 'leave': 'dino.intro' }
        },
        ruins_success: {
            text: 'A hidden compartment opens. You have found the Temporal Core (Dino)!',
            onEnter: () => {
                if (!hasItem('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)');
            },
            options: { 'leave': 'dino.intro' }
        },
        swamp: {
            text: 'The murky water is still. A strange tree oozes amber sap.',
            options: {
                'collect prehistoric sap': 'dino.collect_sap',
                'investigate skeleton': 'dino.skeleton',
                'leave': 'dino.intro'
            }
        },
        collect_sap: {
            text: 'You collect the thick, glowing Prehistoric Sap.',
            onEnter: () => { if (!hasItem('Prehistoric Sap')) inventory.push('Prehistoric Sap'); },
            options: { 'leave': 'dino.swamp' }
        },
        skeleton: {
            text: 'A massive skeleton holds a pulsating crystal in its jaws.',
            options: {
                'take crystal': 'dino.crystal_acquired',
                'leave': 'dino.swamp'
            }
        },
        crystal_acquired: {
            text: 'You have acquired the Pulsating Crystal!',
            onEnter: () => { if (!hasItem('Pulsating Crystal')) inventory.push('Pulsating Crystal'); },
            options: { 'leave': 'dino.swamp' }
        }
    },
    past: {
        intro: {
            text: 'The marketplace is bustling. You see a blacksmith, an alchemist, and a tavern.',
            options: {
                'blacksmith': 'past.blacksmith',
                'alchemist': 'past.alchemist',
                'tavern': 'past.tavern',
                'monastery': () => (rumorsCollected.includes('singer') && rumorsCollected.includes('innkeeper')) ? 'past.monastery' : 'past.monastery_locked',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_locked: {
            text: 'The guards at the monastery gate turn you away. "We don\'t let just anyone in. You seem... suspicious."',
            options: { 'back': 'past.intro' }
        },
        tavern: {
            text: 'The tavern is full of life. A singer performs in the corner, and the innkeeper is busy.',
            options: {
                'talk to singer': 'past.singer',
                'talk to innkeeper': 'past.innkeeper',
                'leave': 'past.intro'
            }
        },
        singer: {
            text: 'The singer tells a tale of a "man from the stars" who visited the monastery.',
            onEnter: () => { if (!rumorsCollected.includes('singer')) rumorsCollected.push('singer'); },
            options: { 'back': 'past.tavern' }
        },
        innkeeper: {
            text: 'The innkeeper whispers that the monastery is hiding a "great machine".',
            onEnter: () => { if (!rumorsCollected.includes('innkeeper')) rumorsCollected.push('innkeeper'); },
            options: { 'back': 'past.tavern' }
        },
        alchemist: {
            text: 'The alchemist offers "Temporal Dust" for a price... or a riddle. "I have cities, but no houses. I have mountains, but no trees. What am I?"',
            puzzle: {
                solution: 'a map',
                successResponse: 'The alchemist hands you a pouch of dust.',
                nextState: 'past.alchemist_success'
            },
            options: { 'leave': 'past.intro' }
        },
        alchemist_success: {
            text: 'You received Temporal Dust!',
            onEnter: () => { if (!hasItem('temporal dust')) inventory.push('temporal dust'); },
            options: { 'leave': 'past.intro' }
        },
        blacksmith: {
            text: 'The blacksmith has a strange "metal brain" (Ancient CPU) he found.',
            options: {
                'buy cpu': 'past.cpu_acquired',
                'leave': 'past.intro'
            }
        },
        cpu_acquired: {
            text: 'You acquired the Ancient CPU!',
            onEnter: () => { if (!hasItem('ancient cpu')) inventory.push('ancient cpu'); paradoxScore += 10; },
            options: { 'leave': 'past.intro' }
        },
        monastery: {
            text: 'Inside the monastery library, you find a locked chest.',
            options: {
                'open chest': 'past.library_puzzle',
                'read journal': 'past.journal',
                'leave': 'past.intro'
            }
        },
        library_puzzle: {
            text: 'The chest riddle: "I have a spine, but no bones. What am I?"',
            puzzle: {
                solution: 'a book',
                successResponse: 'The chest opens!',
                nextState: 'past.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have found the Temporal Core (Past)!',
            onEnter: () => { if (!hasItem('Temporal Core (Past)')) inventory.push('Temporal Core (Past)'); },
            options: { 'leave': 'past.monastery' }
        },
        journal: {
            text: 'The journal belongs to "Dr. Aris Thorne". It mentions his daughter, Elara, being lost in a "Sphere accident".',
            onEnter: () => { journal.push("Dr. Thorne is trying to save his daughter Elara."); },
            options: { 'back': 'past.monastery' }
        }
    },
    future: {
        intro: {
            text: 'Neon lights and chrome. You see a Tech Lab and a massive AI Tower.',
            options: {
                'tech lab': 'future.tech_lab',
                'ai tower': 'future.ai_tower',
                'return to sphere': 'core.sphere'
            }
        },
        tech_lab: {
            text: 'The lab is full of tools. You can "craft" items here if you have the materials.',
            options: {
                'take data spike': 'future.spike_acquired',
                'leave': 'future.intro'
            }
        },
        spike_acquired: {
            text: 'You took a Data Spike. Useful for hacking.',
            onEnter: () => { if (!hasItem('data spike')) inventory.push('data spike'); },
            options: { 'leave': 'future.tech_lab' }
        },
        ai_tower: {
            text: 'The AI Tower security is formidable. You need to bypass three gates.',
            options: {
                'hack gate 1': () => hasItem('data spike') ? 'future.hacking_gate_1' : 'future.no_spike',
                'leave': 'future.intro'
            }
        },
        no_spike: {
            text: 'You need a Data Spike to begin hacking.',
            options: { 'back': 'future.ai_tower' }
        },
        hacking_gate_1: {
            text: 'Gate 1: Complete the sequence: 2, 3, 5, 7, 11, 13...',
            puzzle: {
                solution: '17',
                successResponse: 'Gate 1 Bypassed.',
                nextState: 'future.hacking_gate_2'
            }
        },
        hacking_gate_2: {
            text: 'Gate 2: Next Fibonacci number: 1, 1, 2, 3, 5...',
            puzzle: {
                solution: '8',
                successResponse: 'Gate 2 Bypassed.',
                nextState: 'future.hacking_gate_3'
            }
        },
        hacking_gate_3: {
            text: 'Gate 3: Enter the "Temporal Constant" (Hint: found in Thorne\'s records - 1.618).',
            puzzle: {
                solution: '1.618',
                successResponse: 'Gate 3 Bypassed! Access Granted.',
                nextState: 'future.ai_core'
            }
        },
        ai_core: {
            text: 'In the heart of the AI, you find the final Core and a Temporal Key.',
            onEnter: () => {
                if (!hasItem('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
                if (!hasItem('temporal key')) inventory.push('temporal key');
                removeItem('data spike');
            },
            options: {
                'read Thorne log': 'future.thorne_log',
                'leave': 'future.intro'
            }
        },
        thorne_log: {
            text: 'Thorne log: "The Constant 1.618 is the only way to stabilize the rift. I will save her, no matter what it does to the world."',
            onEnter: () => { journal.push("The Temporal Constant is 1.618."); },
            options: { 'back': 'future.ai_core' }
        },
        antagonist_encounter: {
            text: 'Dr. Thorne appears! "You don\'t understand! I must save her!" He traps you in a temporal loop.',
            options: { 'try to escape': 'core.paradox_ending' }
        }
    }
};