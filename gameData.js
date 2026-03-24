const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But be warned, another traveler is lost in time. They will try to stop you, twisting the past to their own design. Do not let them."',
            options: {
                'touch sphere': 'core.sphere',
                'inspect pedestal': 'core.initialization'
            }
        },
        initialization: {
            text: 'The pedestal base is covered in complex circuitry. A small holographic display flickers: "SYSTEM OFFLINE. CALIBRATION REQUIRED." To calibrate the Chronos Sphere, you must enter the startup sequence: the first four digits of the Golden Ratio (1.618).',
            puzzle: {
                answer: '1618',
                successResponse: 'Calibration successful. The sphere glows with a steady, welcoming light.',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: 'The Chronos Sphere hums with power. Your journey awaits. Where will you go? (dino/past/future)',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are caught in the temporal vortex between eras. The fabric of reality is thin here. You must emit a series of "sync" pulses to stabilize your position and reach your destination.',
            options: {
                'sync': 'core.vortex'
            }
        },
        paradox_ending: {
            text: 'The timeline shatters. You have created a paradox so severe that the universe ceases to exist. Your last sensation is the feeling of being erased from history.',
            options: { 'restart': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'Dr. Thorne\'s plan has succeeded. He has rewritten the past, but at the cost of your existence. You are trapped in a pocket dimension, watching a world that no longer remembers you.',
            options: { 'restart': 'core.start' }
        },
        rift_1: {
            text: 'Reality is bleeding. Prehistoric ferns pierce through holographic billboards. You stand at the edge of a temporal rift. It requires stabilization.',
            options: {
                'use temporal dust': () => {
                    if (inventory.includes('temporal dust')) return 'core.rift_2';
                    return 'core.rift_fail';
                }
            }
        },
        rift_2: {
            text: 'The rift deepens. A T-Rex roars amidst a medieval marketplace. The energy is erratic.',
            options: {
                'use temporal stabilizer': () => {
                    if (inventory.includes('temporal stabilizer')) return 'core.rift_3';
                    return 'core.rift_fail';
                }
            }
        },
        rift_3: {
            text: 'You reach the eye of the storm. Dr. Thorne stands before the Chronos Sphere. "I can save her," he pleads. "I just need one more core." You have all three.',
            options: {
                'confront thorne': 'core.final_choice'
            }
        },
        rift_fail: {
            text: 'The rift is too unstable. You are torn apart by the conflicting timelines.',
            options: { 'restart': 'core.start' }
        },
        final_choice: {
            text: 'You hold the fate of the timeline in your hands. Do you "sacrifice" the cores to help Thorne save Elara, or "stabilize" the timeline and return home, erasing his chance?',
            options: {
                'sacrifice': 'core.sacrifice_ending',
                'stabilize': 'core.true_ending'
            }
        },
        sacrifice_ending: {
            text: 'You give the cores to Thorne. He saves Elara, but you are left adrift in the void, a silent guardian of a new, happier timeline.',
            options: { 'play again': 'core.start' }
        },
        true_ending: {
            text: 'You stabilize the timeline. The world returns to normal. Thorne is heartbroken, but the universe is safe. You return to your own time.',
            options: { 'play again': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The humidity is stifling. Huge ferns tower above you, and the air is thick with the calls of creatures long extinct. You see a path into the "tall grass", a "swamp" in the distance, and "ancient ruins" on a nearby ridge.',
            options: {
                'tall grass': 'dino.tall_grass',
                'swamp': 'dino.swamp',
                'ancient ruins': 'dino.ancient_ruins',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet high. You can\'t see more than a few inches in front of you. Every step makes a rustling sound. You must be quiet.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'listen': () => {
                    window.noiseLevel = Math.max(0, window.noiseLevel - 1);
                    return 'dino.tall_grass_listen';
                }
            }
        },
        tall_grass_move: {
            text: 'You push through the thick stalks.',
            onEnter: () => {
                window.noiseLevel += 1;
                if (window.noiseLevel > 3) navigateToState('dino.tall_grass_fail');
            },
            options: {
                'move forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.find_toy',
                'listen': () => {
                    window.noiseLevel = Math.max(0, window.noiseLevel - 1);
                    return 'dino.tall_grass_listen';
                }
            }
        },
        tall_grass_listen: {
            text: 'You freeze and listen. The rustling nearby stops, then continues further away. You have lowered your noise level.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        tall_grass_fail: {
            text: 'A Utahraptor bursts from the grass, alerted by your clumsy movements. You don\'t even have time to scream.',
            options: { 'restart': 'core.start' }
        },
        find_toy: {
            text: 'You find a small, silver locket in a clearing. It looks completely out of place here.',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You take the locket. It contains a picture of a young girl named Elara.',
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) inventory.push("Elara's Locket");
                if (!journal.includes('Found Elara\'s locket in the Dino era.')) journal.push('Found Elara\'s locket in the Dino era.');
            },
            options: { 'leave': 'dino.intro' }
        },
        swamp: {
            text: 'A murky swamp. A "Pulsating Crystal" is visible on a skeleton in the middle. You also see a tree oozing "prehistoric sap".',
            options: {
                'take sap': 'dino.sap_acquired',
                'reach for crystal': 'dino.crystal_acquired',
                'leave': 'dino.intro'
            }
        },
        sap_acquired: {
            text: 'The sap is thick and glowing.',
            onEnter: () => { if (!inventory.includes('Prehistoric Sap')) inventory.push('Prehistoric Sap'); },
            options: { 'back': 'dino.swamp' }
        },
        crystal_acquired: {
            text: 'The crystal hums in your hand.',
            onEnter: () => { if (!inventory.includes('Pulsating Crystal')) inventory.push('Pulsating Crystal'); },
            options: { 'back': 'dino.swamp' }
        },
        ancient_ruins: {
            text: 'Stone ruins of an unknown civilization. A riddle is carved here: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?"',
            puzzle: {
                answer: 'echo',
                successResponse: 'The stones shift, revealing the Temporal Core (Dino)!',
                nextState: 'dino.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have the Dino Core.',
            onEnter: () => { if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)'); },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'A bustling medieval marketplace. You can visit the "blacksmith", the "alchemist", or the "monastery".',
            options: {
                'blacksmith': 'past.blacksmith',
                'alchemist': 'past.alchemist_shop',
                'monastery': 'past.monastery',
                'return to sphere': 'core.sphere'
            }
        },
        blacksmith: {
            text: 'The blacksmith is hammering a glowing piece of metal. "Who are you?" he grunts.',
            options: {
                'compliment his work': () => {
                    window.reputation += 10;
                    return 'past.blacksmith_happy';
                },
                'ask for the ancient cpu': 'past.blacksmith_cpu'
            }
        },
        blacksmith_happy: {
            text: '"Well, you have an eye for quality," he smiles. Your reputation has increased.',
            options: { 'ask for the ancient cpu': 'past.blacksmith_cpu', 'leave': 'past.intro' }
        },
        blacksmith_cpu: {
            text: 'He looks you over.',
            onEnter: () => {
                if (window.reputation >= 10) navigateToState('past.cpu_acquired');
                else navigateToState('past.blacksmith_refuse');
            }
        },
        cpu_acquired: {
            text: '"Fine, take it. It\'s just a weird hunk of metal I found anyway."',
            onEnter: () => { if (!inventory.includes('Ancient CPU')) inventory.push('Ancient CPU'); },
            options: { 'leave': 'past.intro' }
        },
        blacksmith_refuse: {
            text: '"I don\'t sell to strangers. Get lost."',
            options: { 'leave': 'past.intro' }
        },
        alchemist_shop: {
            text: 'The alchemist is mixing a bubbling green potion. He offers "temporal dust" for a price.',
            options: {
                'buy dust': 'past.dust_acquired',
                'leave': 'past.intro'
            }
        },
        dust_acquired: {
            text: 'You get a pouch of shimmering dust.',
            onEnter: () => { if (!inventory.includes('temporal dust')) inventory.push('temporal dust'); },
            options: { 'leave': 'past.intro' }
        },
        monastery: {
            text: 'The monastery library is quiet. A chest here requires a password.',
            options: {
                'examine chest': 'past.monastery_chest',
                'read journal': 'past.hidden_chamber',
                'leave': 'past.intro'
            }
        },
        monastery_chest: {
            text: 'The chest is old and heavy. The password seems related to a name found in another era.',
            puzzle: {
                answer: 'elara',
                successResponse: 'The chest clicks open, revealing the Temporal Core (Past)!',
                nextState: 'past.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have the Past Core.',
            onEnter: () => { if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)'); },
            options: { 'leave': 'past.intro' }
        },
        hidden_chamber: {
            text: 'You find a private study belonging to Dr. Aris Thorne. A journal entry reads: "My daughter, Elara... I will save her. The accident was my fault, but the Chronos Sphere will be my redemption. I just need more time."',
            onEnter: () => {
                if (!journal.includes('Dr. Thorne\'s motive: He is trying to save his daughter, Elara.')) {
                    journal.push('Dr. Thorne\'s motive: He is trying to save his daughter, Elara.');
                }
            },
            options: { 'leave': 'past.monastery' }
        }
    },
    future: {
        intro: {
            text: 'A neon-drenched cityscape. You see the "cyber market", a "tech lab", and the massive "AI tower".',
            options: {
                'cyber market': 'future.cyber_market',
                'tech lab': 'future.tech_lab',
                'ai tower': 'future.ai_tower',
                'return to sphere': 'core.sphere'
            }
        },
        cyber_market: {
            text: 'Vendors hawk illegal cyberware. You see a "data spike" for sale.',
            options: {
                'buy data spike': 'future.spike_acquired',
                'leave': 'future.intro'
            }
        },
        spike_acquired: {
            text: 'You have a data spike.',
            onEnter: () => { if (!inventory.includes('data spike')) inventory.push('data spike'); },
            options: { 'leave': 'future.intro' }
        },
        tech_lab: {
            text: 'A high-tech laboratory. You can "craft" the temporal stabilizer if you have the parts.',
            options: {
                'craft': 'future.craft_check',
                'leave': 'future.intro'
            }
        },
        craft_check: {
            text: 'Checking components...',
            onEnter: () => {
                if (inventory.includes('Ancient CPU') && inventory.includes('Pulsating Crystal') && inventory.includes('Prehistoric Sap')) {
                    inventory.push('temporal stabilizer');
                    navigateToState('future.craft_success');
                } else {
                    navigateToState('future.craft_fail');
                }
            }
        },
        craft_success: {
            text: 'The Temporal Stabilizer is complete!',
            options: { 'leave': 'future.intro' }
        },
        craft_fail: {
            text: 'You are missing components (Ancient CPU, Pulsating Crystal, or Prehistoric Sap).',
            options: { 'leave': 'future.intro' }
        },
        ai_tower: {
            text: 'The AI Tower is heavily guarded. A terminal blocks the way. "IDENTIFY AUTHORIZED USER."',
            options: {
                'hack': () => {
                    if (inventory.includes('data spike')) return 'future.hacking_1';
                    return 'future.hacking_fail';
                },
                'leave': 'future.intro'
            }
        },
        hacking_1: {
            text: 'Hacking Security Node 1: Entry level encryption. Clue: "The next number in the sequence: 1, 1, 2, 3, 5, ..."',
            puzzle: {
                answer: '8',
                successResponse: 'Node bypassed.',
                nextState: 'future.hacking_2'
            }
        },
        hacking_2: {
            text: 'Hacking Security Node 2: System level encryption. Clue: "The square of the number of legs on a spider."',
            puzzle: {
                answer: '64',
                successResponse: 'Access granted! You find the Temporal Core (Future) in the AI\'s core.',
                nextState: 'future.core_acquired'
            }
        },
        hacking_fail: {
            text: 'You need a data spike to hack this terminal.',
            options: { 'leave': 'future.intro' }
        },
        core_acquired: {
            text: 'You have the Future Core.',
            onEnter: () => { if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)'); },
            options: { 'leave': 'future.intro' }
        }
    }
};
