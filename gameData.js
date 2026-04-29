const gameData = {
    core: {
        start: {
            text: 'The Chronos Sphere pulses with a dim, rhythmic light. A terminal on the pedestal displays a sequence: "3, 1, 4, ...". It seems you must calibrate the sphere before it can be fully initialized.',
            puzzle: {
                answer: '3141',
                successResponse: 'The Sphere flares with brilliant white light. Calibration complete.',
                nextState: 'core.calibrated'
            }
        },
        calibrated: {
            text: 'The Chronos Sphere is now stable. You can feel its power vibrating through your fingertips. Where will you go?',
            options: {
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'future era': 'future.intro'
            }
        },
        vortex: {
            text: 'You are caught in the temporal vortex. The world outside is a blur of colors and sound. You must "sync" with your destination to emerge safely.',
            options: {
                'sync': 'core.vortex' // Handled by script.js
            }
        },
        sphere: {
            text: 'You stand before the Chronos Sphere. It is the heart of time itself. You can see the three slots for the Temporal Cores.',
            options: {
                'prehistoric era': 'dino.intro',
                'medieval era': 'past.intro',
                'future era': 'future.intro'
            },
            onEnter: () => {
                if (inventory.includes('Temporal Core (Dino)') && inventory.includes('Temporal Core (Past)') && inventory.includes('Temporal Core (Future)')) {
                    lastResponse = 'The cores in your possession begin to hum in unison with the Sphere. Type "ACTIVATE CORES" to proceed.';
                }
            }
        },
        rift_1: {
            text: 'The timeline is fracturing! You see high-tech drones scanning dinosaurs in a medieval marketplace. Dr. Aris Thorne stands before the Sphere, his hand trembling as he reaches for it.',
            options: {
                'confront thorne': 'core.confrontation'
            }
        },
        confrontation: {
            text: 'Thorne looks at you, his eyes filled with grief. "You don\'t understand! My daughter, Elara... she was lost in the accident. I can bring her back! I just need to rewrite one moment!"',
            options: {
                'reason with him': () => {
                    const hasLocket = inventory.includes("Elara's Locket");
                    const knowsMotive = journal.some(j => j.toLowerCase().includes('daughter') || j.toLowerCase().includes('elara'));
                    if (hasLocket && knowsMotive) return 'core.master_of_time_ending';
                    return 'core.confrontation_fail';
                },
                'stop him by force': 'core.antagonist_wins_ending'
            }
        },
        confrontation_fail: {
            text: 'Thorne shakes his head. "You have no proof of what I\'ve lost! You are just another obstacle!" He activates the Sphere, and the world collapses.',
            options: { 'play again': 'core.start' }
        },
        master_of_time_ending: {
            text: 'You show Thorne the silver locket. He collapses to his knees, clutching it. "Elara..." In that moment of shared grief and understanding, you work together to stabilize the timeline. You don\'t just save the world; you save him. In the corrected timeline, the accident never happens. Elara is safe.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'The timeline shatters. Paradox score reached 100%. Reality dissolves into nothingness.',
            options: { 'play again': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick and humid. Enormous ferns tower over you. In the distance, a volcano rumbles. You see "tall grass", a "murky swamp", and "ancient ruins".',
            options: {
                'enter tall grass': 'dino.tall_grass',
                'murky swamp': 'dino.swamp',
                'ancient ruins': 'dino.ancient_ruins',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet tall. Every step is a gamble. You can "move forward", "left", or "right". You should "listen" carefully.',
            options: {
                'move forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You push through the grass.',
            onEnter: () => {
                window.state.noiseLevel++;
                if (window.state.noiseLevel >= 3) {
                    navigateToState('dino.tall_grass_fail');
                } else if (Math.random() < 0.3) {
                    navigateToState('dino.find_locket');
                }
            },
            options: {
                'move forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move'
            }
        },
        find_locket: {
            text: 'You find a silver locket on the ground. It contains a picture of a girl named Elara.',
            options: {
                'take locket': 'dino.locket_taken',
                'leave': 'dino.intro'
            }
        },
        locket_taken: {
            text: 'You take the locket. It feels significant.',
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) inventory.push("Elara's Locket");
                if (!journal.includes("Found Elara's locket in the prehistoric era.")) journal.push("Found Elara's locket in the prehistoric era.");
            },
            options: { 'leave': 'dino.intro' }
        },
        tall_grass_fail: {
            text: 'A predator heard you! A pack of raptors emerges from the grass. You are lost to time.',
            options: { 'play again': 'core.start' }
        },
        ancient_ruins: {
            text: 'The ruins of a civilization that shouldn\'t exist. A riddle is carved here: "I speak without a mouth and hear without ears. What am I?"',
            puzzle: {
                answer: 'an echo',
                successResponse: 'A hidden compartment opens.',
                nextState: 'dino.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have found the Temporal Core (Dino).',
            onEnter: () => { if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)'); },
            options: { 'leave': 'dino.intro' }
        },
        swamp: {
            text: 'A thick, bubbling swamp. A "Temporal Core" is visible on a distant island, but the water is filled with prehistoric crocodiles. You see some "sturdy vines".',
            options: {
                'use vines': 'dino.swing',
                'swim': 'dino.tall_grass_fail',
                'leave': 'dino.intro'
            }
        },
        swing: {
            text: 'You swing across and grab the core!',
            onEnter: () => { if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)'); },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'A bustling medieval market. You see a "tavern", an "alchemist", and a "monastery".',
            options: {
                'tavern': 'past.tavern',
                'alchemist': 'past.alchemist',
                'monastery': () => {
                    if (memory.includes('knows_monastery')) return 'past.monastery';
                    return 'past.monastery_blocked';
                },
                'return to sphere': 'core.sphere'
            }
        },
        monastery_blocked: {
            text: 'The path to the monastery is guarded by knights. They won\'t let you pass without a reason.',
            options: { 'return to market': 'past.intro' }
        },
        tavern: {
            text: 'The tavern is full of travelers. You can "talk to innkeeper" or "eavesdrop".',
            options: {
                'talk to innkeeper': 'past.innkeeper',
                'eavesdrop': 'past.eavesdrop',
                'leave': 'past.intro'
            }
        },
        innkeeper: {
            text: '"Seeking the monastery? They say the monks are hiding a secret study of a man named Thorne. But you\'ll need the code to the lock: 161."',
            onEnter: () => {
                if (!memory.includes('knows_monastery')) memory.push('knows_monastery');
                if (!journal.includes('Monastery lock code: 161. Thorne had a study there.')) journal.push('Monastery lock code: 161. Thorne had a study there.');
            },
            options: { 'leave': 'past.tavern' }
        },
        eavesdrop: {
            text: 'You hear rumors of a "Stabilizing Agent" the alchemist is working on.',
            options: { 'leave': 'past.tavern' }
        },
        monastery: {
            text: 'You reach the monastery gates. A heavy bronze lock blocks the way.',
            puzzle: {
                answer: '161',
                successResponse: 'The lock clicks open.',
                nextState: 'past.hidden_chamber'
            }
        },
        hidden_chamber: {
            text: 'Thorne\'s hidden study. You find notes about his daughter, Elara, and her tragic accident. "I will do anything to save her," he wrote. There is also a "look for clues" option.',
            options: {
                'look for clues': 'past.clues',
                'take core': 'past.core_acquired',
                'leave': 'past.intro'
            }
        },
        clues: {
            text: 'You find a detailed schematic of the Chronos Sphere. Thorne was the lead scientist. His motive was always his daughter.',
            onEnter: () => {
                if (!journal.includes("Dr. Thorne's daughter Elara is his motivation.")) journal.push("Dr. Thorne's daughter Elara is his motivation.");
            },
            options: { 'back': 'past.hidden_chamber' }
        },
        core_acquired: {
            text: 'You have found the Temporal Core (Past).',
            onEnter: () => { if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)'); },
            options: { 'leave': 'past.intro' }
        },
        alchemist: {
            text: 'The alchemist offers a "Stabilizing Agent" in exchange for "Prehistoric Sap".',
            options: {
                'give sap': () => {
                    if (inventory.includes('Prehistoric Sap')) {
                        inventory = inventory.filter(i => i !== 'Prehistoric Sap');
                        inventory.push('Stabilizing Agent');
                        return 'past.trade_success';
                    }
                    return 'past.trade_fail';
                },
                'leave': 'past.intro'
            }
        },
        trade_success: {
            text: 'You have acquired the Stabilizing Agent!',
            options: { 'leave': 'past.intro' }
        },
        trade_fail: {
            text: 'You don\'t have any prehistoric sap.',
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'A city of neon and chrome. You see a "cyber-market", a "tech-lab", and a "monolithic tower".',
            options: {
                'cyber-market': 'future.market',
                'tech-lab': 'future.lab',
                'approach tower': 'future.ai_tower',
                'leave': 'future.intro'
            }
        },
        market: {
            text: 'The market is full of drones. You can buy "temporal dust" or "prehistoric sap".',
            options: {
                'buy sap': () => {
                    inventory.push('Prehistoric Sap');
                    suspicion += 10;
                    return 'future.market';
                },
                'leave': 'future.intro'
            }
        },
        ai_tower: {
            text: 'The AI Tower guards the final core. You must solve the logical sequence: 4, 9, 16, 25, ...',
            puzzle: {
                answer: '36',
                successResponse: 'Access granted to AI core.',
                nextState: 'future.ai_core'
            }
        },
        ai_core: {
            text: 'The final core is here. But the AI asks one last question: What is the next prime after 11?',
            puzzle: {
                answer: '13',
                successResponse: 'Temporal Core (Future) released.',
                nextState: 'future.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have found the Temporal Core (Future).',
            onEnter: () => { if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)'); },
            options: { 'leave': 'future.intro' }
        },
        antagonist_encounter: {
            text: 'Thorne\'s security drones have found you! You are captured.',
            options: { 'play again': 'core.start' }
        },
        lab: {
            text: 'A lab for temporal research. You find more notes about the "Chronos Sphere".',
            options: { 'leave': 'future.intro' }
        }
    }
};
