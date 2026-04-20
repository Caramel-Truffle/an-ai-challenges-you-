const gameData = {
    core: {
        start: {
            text: 'You awaken in a sterile, white room. A single pedestal stands in the center, upon which rests the pulsating, crystalline Chronos Sphere. A deep voice resonates: "The Sphere is your key and your prison. Navigate the currents of time, but beware the Other Traveler who seeks to rewrite the past for their own design." A faint whisper echoes: "He lies..."',
            options: {
                'inspect pedestal': 'core.initialization',
                'look around': 'core.room'
            }
        },
        room: {
            text: 'The walls hum with temporal energy. There are no doors, only the pedestal. A discarded log on the floor mentions "Dr. Aris Thorne" and a "Temporal Constant" of 1.618.',
            options: {
                'inspect pedestal': 'core.initialization'
            }
        },
        initialization: {
            text: 'The pedestal has a keypad. A prompt reads: "Enter Calibration Code (First four digits of Pi)."',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. The Sphere is ready.',
                nextState: 'core.sphere'
            }
        },
        sphere: {
            text: 'The Chronos Sphere is active. You feel the pull of different eras. Which stream will you enter?',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        vortex: {
            text: 'You are suspended in a swirling vortex of temporal energy. The transition between eras is straining your synchronization. You must "sync" your temporal signature to arrive safely.',
            options: {
                'sync': 'core.vortex_sync'
            }
        },
        vortex_sync: {
            text: 'You focus on your destination. Reality begins to solidify. Continue to "sync" until stable.',
            options: {
                'sync': 'core.vortex_sync'
            }
        },
        rift_1: {
            text: 'The timeline is hemorrhaging. You stand in a prehistoric jungle, but holographic billboards flicker between the ferns, and a medieval knight stares in confusion at a soaring drone. "Stabilize" the rift using Temporal Dust.',
            options: {
                'stabilize': () => {
                    if (inventory.includes('temporal dust')) {
                        inventory = inventory.filter(i => i !== 'temporal dust');
                        return 'core.rift_2';
                    }
                    return 'core.rift_fail';
                },
                'move forward': 'core.rift_fail_damage'
            }
        },
        rift_2: {
            text: 'The scene shifts to a medieval market reclaimed by massive prehistoric vines. Skyscrapers loom in the distance, partially dissolved into pixelated static. Use Prehistoric Sap to bond the realities.',
            options: {
                'use sap': () => {
                    if (inventory.includes('Prehistoric Sap')) {
                        inventory = inventory.filter(i => i !== 'Prehistoric Sap');
                        return 'core.rift_3';
                    }
                    return 'core.rift_fail';
                },
                'move forward': 'core.rift_fail_damage'
            }
        },
        rift_3: {
            text: 'You reach the eye of the storm: the Future City Center, where Dr. Aris Thorne stands before the Sphere, pouring energy into it. He is crying. "Just a few more seconds, Elara... I can bring you back."',
            options: {
                'confront thorne': 'core.final_confrontation'
            }
        },
        rift_fail: {
            text: 'You lack the necessary stabilizing agent. The rift collapses around you.',
            options: { 'start over': 'core.start' }
        },
        rift_fail_damage: {
            text: 'You force your way through without stabilization. The temporal strain is immense.',
            onEnter: () => { paradoxScore += 35; },
            options: { 'move forward': 'core.rift_2' }
        },
        final_confrontation: {
            text: 'Thorne turns to you, his eyes wild. "You don\'t understand! They took her from me in the accident. The project... it was supposed to be for progress, but it cost me everything. I have the power to fix it now!"',
            options: {
                'reason with him': 'core.reason_thorne',
                'stop him by force': 'core.force_thorne'
            }
        },
        reason_thorne: {
            text: 'You speak of the paradoxes, of the worlds he is destroying. "Is this what Elara would want? A world built on the ashes of time?"',
            options: {
                'show locket': () => {
                    if (inventory.includes("Elara's Locket")) return 'core.redemption_ending';
                    return 'core.reason_fail';
                }
            }
        },
        reason_fail: {
            text: 'Your words fall on deaf ears. You have no token of his past to ground him.',
            options: { 'stop him by force': 'core.force_thorne' }
        },
        force_thorne: {
            text: 'You attempt to wrestle control of the Sphere. The conflict triggers a massive energy surge!',
            options: { 'continue': 'core.true_ending' }
        },
        redemption_ending: {
            text: 'Thorne takes the locket, his hands trembling. The sight of his daughter\'s face breaks his resolve. "What have I done?" He helps you stabilize the Sphere. The timeline resets, not to the old one, but to a better one where the accident never happened. You both find yourselves in a quiet park, the sun shining. Thorne is sitting on a bench, a young girl running towards him. "Daddy!" He looks at you and nods. You have saved the future by healing the past.',
            options: { 'play again': 'core.start' }
        },
        true_ending: {
            text: 'You use the cores to stabilize the timeline. Thorne is gone, lost to the rift, but the world is safe. You step out of the Sphere into a bright, stable future. You are a Guardian of Time.',
            options: { 'play again': 'core.start' }
        },
        paradox_ending: {
            text: 'The universe shatters. Your interference has exceeded the limits of reality. You exist nowhere and everywhere, forever.',
            options: { 'start over': 'core.start' }
        },
        antagonist_wins_ending: {
            text: 'Thorne completes his ritual. The world is overwritten. You are a ghost in a new reality that doesn\'t know you exist.',
            options: { 'start over': 'core.start' }
        }
    },
    dino: {
        intro: {
            text: 'Humidity clings to your skin. The Dino Era. You are in a clearing. To the north is a "swamp", to the east is "tall grass", and to the west is a "blocked cave". A "listen" might help you stay alive. You can also sense the "past" and "future" streams.',
            options: {
                'swamp': 'dino.swamp',
                'tall grass': 'dino.tall_grass',
                'blocked cave': 'dino.blocked_cave',
                'past': 'past.intro',
                'future': 'future.intro',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'The grass is ten feet high. Every step makes "noise". You need to move carefully. (forward/left/right)',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You push through the stalks.',
            onEnter: () => {
                state.noiseLevel++;
                if (state.noiseLevel > 3) navigateToState('dino.tall_grass_fail');
                else if (state.noiseLevel === 2) navigateToState('dino.predator_nearby');
            },
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.find_locket',
                'leave': 'dino.intro'
            }
        },
        predator_nearby: {
            text: 'A low growl vibrates in your chest. Something is right in front of you. Change direction!',
            options: {
                'forward': 'dino.tall_grass_fail',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move'
            }
        },
        tall_grass_fail: {
            text: 'A Utahraptor leaps from the shadows. You never stood a chance.',
            options: { 'start over': 'core.start' }
        },
        find_locket: {
            text: 'In a small patch of dirt, you find a silver locket. It contains a holographic photo of a girl and the name "Elara".',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'Locket acquired. This feels out of place.',
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) inventory.push("Elara's Locket");
                if (!journal.includes('Found Elara\'s locket in the prehistoric era.')) journal.push('Found Elara\'s locket in the prehistoric era.');
            },
            options: { 'leave': 'dino.intro' }
        },
        swamp: {
            text: 'The swamp is murky. A Pulsating Crystal rests in the eye of a skeleton. You need to "swing" using vines or "collect prehistoric sap" from a nearby tree.',
            options: {
                'swing': 'dino.crystal_success',
                'collect prehistoric sap': 'dino.sap_success',
                'leave': 'dino.intro'
            }
        },
        sap_success: {
            text: 'You gather the thick, glowing sap.',
            onEnter: () => { if (!inventory.includes('Prehistoric Sap')) inventory.push('Prehistoric Sap'); },
            options: { 'leave': 'dino.swamp' }
        },
        crystal_success: {
            text: 'You grab the Temporal Core (Dino). The swamp creatures stir.',
            onEnter: () => { if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)'); },
            options: { 'leave': 'dino.intro' }
        },
        blocked_cave: {
            text: 'The cave is blocked by boulders.',
            options: {
                'use explosive': () => {
                    if (inventory.includes('explosive')) {
                        inventory = inventory.filter(i => i !== 'explosive');
                        return 'dino.cave_interior';
                    }
                    return 'dino.blocked_cave_fail';
                },
                'leave': 'dino.intro'
            }
        },
        blocked_cave_fail: {
            text: 'You have no way to clear the path.',
            options: { 'leave': 'dino.intro' }
        },
        cave_interior: {
            text: 'Inside, you find carvings of the Sphere. They match the "Temporal Constant" 1.618.',
            onEnter: () => { if (!journal.includes('Cave carvings: 1.618 is the Temporal Constant.')) journal.push('Cave carvings: 1.618 is the Temporal Constant.'); },
            options: { 'leave': 'dino.intro' }
        }
    },
    past: {
        intro: {
            text: 'The Medieval Era. You stand in a market. To the north is the "monastery", to the south the "alchemist". A "blacksmith" is nearby. You sense the "dino" and "future" streams.',
            options: {
                'monastery': () => {
                    const clues = journal.filter(j => j.toLowerCase().includes('clue') || j.toLowerCase().includes('constant') || j.toLowerCase().includes('locket'));
                    if (clues.length >= 2) return 'past.monastery';
                    return 'past.monastery_locked';
                },
                'alchemist': 'past.alchemist',
                'blacksmith': 'past.blacksmith',
                'dino': 'dino.intro',
                'future': 'future.intro',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_locked: {
            text: 'The monks are suspicious of outsiders. You need more "knowledge" (journal entries) to be trusted.',
            options: { 'leave': 'past.intro' }
        },
        monastery: {
            text: 'The Abbot greets you. "You seek the Core? It is in the library, behind a lock of numbers."',
            options: {
                'library': 'past.library',
                'leave': 'past.intro'
            }
        },
        library: {
            text: 'A heavy iron lock requires a 3-digit code. A hint reads: "The first three digits of the Constant."',
            puzzle: {
                answer: '161',
                successResponse: 'The lock clicks. Inside is the Temporal Core (Past).',
                nextState: 'past.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have the Core. There is also a "hidden chamber" nearby.',
            onEnter: () => { if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)'); },
            options: {
                'look for clues': 'past.hidden_chamber',
                'leave': 'past.intro'
            }
        },
        hidden_chamber: {
            text: 'A dusty study. You find a letter: "To my daughter Elara... I will find a way to save you. - Dr. Aris Thorne".',
            onEnter: () => { if (!journal.includes('Dr. Aris Thorne\'s motive: save his daughter Elara.')) journal.push('Dr. Aris Thorne\'s motive: save his daughter Elara.'); },
            options: { 'leave': 'past.intro' }
        },
        alchemist: {
            text: 'The alchemist offers "temporal dust" if you can solve his riddle: "I have cities but no houses, mountains but no trees."',
            puzzle: {
                answer: 'map',
                successResponse: 'Correct! Take this dust.',
                nextState: 'past.dust_acquired'
            }
        },
        dust_acquired: {
            text: 'You have Temporal Dust. It can mend paradoxes.',
            onEnter: () => { if (!inventory.includes('temporal dust')) inventory.push('temporal dust'); },
            options: { 'leave': 'past.intro' }
        },
        blacksmith: {
            text: 'The smith is hammering a strange metal. "Found this shard. Looks like yours."',
            options: {
                'buy shard': 'past.shard_acquired',
                'leave': 'past.intro'
            }
        },
        shard_acquired: {
            text: 'You bought an Ancient CPU shard.',
            onEnter: () => { if (!inventory.includes('ancient cpu')) inventory.push('ancient cpu'); },
            options: { 'leave': 'past.intro' }
        }
    },
    future: {
        intro: {
            text: 'Neon rain falls on a chrome city. The Future Era. To the north is the "AI Tower", to the west the "cyber-market". You sense the "dino" and "past" streams.',
            options: {
                'ai tower': 'future.ai_tower',
                'cyber-market': 'future.market',
                'dino': 'dino.intro',
                'past': 'past.intro',
                'return to sphere': 'core.sphere'
            }
        },
        market: {
            text: 'A merchant sells "explosives" and "stealth decoys".',
            options: {
                'buy explosive': 'future.explosive_acquired',
                'buy decoy': 'future.decoy_acquired',
                'leave': 'future.intro'
            }
        },
        explosive_acquired: {
            text: 'Explosive acquired.',
            onEnter: () => { if (!inventory.includes('explosive')) inventory.push('explosive'); },
            options: { 'leave': 'future.market' }
        },
        decoy_acquired: {
            text: 'Stealth Decoy acquired.',
            onEnter: () => { if (!inventory.includes('Stealth Decoy')) inventory.push('Stealth Decoy'); },
            options: { 'leave': 'future.market' }
        },
        ai_tower: {
            text: 'The AI core is protected by logic gates. You must "hack" the system.',
            options: {
                'hack': 'future.hack_1',
                'leave': 'future.intro'
            }
        },
        hack_1: {
            text: 'Security Node 1: "Square of 6".',
            puzzle: {
                answer: '36',
                successResponse: 'Node 1 bypassed.',
                nextState: 'future.hack_2'
            }
        },
        hack_2: {
            text: 'Security Node 2: "The next prime after 11".',
            puzzle: {
                answer: '13',
                successResponse: 'Node 2 bypassed. Access granted.',
                nextState: 'future.hacking_success'
            }
        },
        hacking_success: {
            text: 'You download the Temporal Core (Future) and a log: "The scientist Thorne is obsessed. He will break the world for his daughter."',
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
                if (!journal.includes('Future log: Thorne will break the world for his daughter.')) journal.push('Future log: Thorne will break the world for his daughter.');
            },
            options: { 'leave': 'future.intro' }
        }
    }
};
