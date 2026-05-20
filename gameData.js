const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But be warned, another traveler is lost in time. They will try to stop you, twisting the past to their own design. Do not let them."\n\n[CALIBRATION REQUIRED]: To initialize the sphere, enter the first four digits of the universal constant of circle ratio (Pi).',
            puzzle: {
                answer: '3141',
                successResponse: 'Calibration successful. The sphere glows with a steady, welcoming light.',
                nextState: 'core.sphere'
            }
        },
        vortex: {
            text: 'You are suspended in a swirling vortex of temporal energy. The laws of physics are crumbling around you. Your body feels heavy, and your thoughts are fragmented. You need to "sync" your temporal signature with the vortex to stabilize your position.',
            options: {
                'sync': 'core.vortex'
            }
        },
        sphere: {
            text: 'The Chronos Sphere pulsates with energy. Where will you go?',
            options: {
                'dino': 'dino.intro',
                'past': 'past.intro',
                'future': 'future.intro'
            }
        },
        end: {
            text: 'You insert the key into the pedestal. The Chronos Sphere flares with a brilliant light, and the room dissolves around you. You have escaped. Congratulations!',
            options: {
                'play again': 'core.start'
            }
        },
        master_of_time_ending: {
            text: 'You stand before Dr. Thorne. He is desperate, his hand hovering over the final override. You show him the silver locket. He freezes. "Elara?" he whispers, his voice trembling. You tell him her name, and the truth you found in his hidden study. The madness leaves his eyes, replaced by a profound, weeping relief. Together, you use the Stabilizing Agent and the Cores to fix the accident without shattering time. In the corrected timeline, Elara grows up, and Thorne remains a brilliant, happy man. Time is no longer a prison, but a canvas. You are the Master of Time.',
            options: {
                'play again': 'core.start'
            }
        },
        true_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer components in your inventory resonate with the Sphere, stabilizing the temporal energies. The room dissolves, not into a chaotic vortex, but into a serene landscape of swirling nebulae. You have escaped and mastered the currents of time. You are the master of your own time now.',
            options: {
                'play again': 'core.start'
            }
        },
        paradox_ending: {
            text: 'The world around you shatters into a million crystalline fragments. Your meddling with time has created a paradox that has unraveled reality itself. You are lost in the void between moments.',
            options: {
                'start over': 'core.start'
            }
        },
        antagonist_wins_ending: {
            text: 'You are trapped in a timeless void, a prison of the antagonist\'s making. You have failed. The antagonist has won. Their plan to reshape the past is now unopposed. You can only watch as the timeline is rewritten, your own existence fading into nothingness.',
            options: {
                'start over': 'core.start'
            }
        },
        rift_1: {
            text: 'The world bleeds. You are standing in the prehistoric jungle, but flickering holographic neon billboards advertising bio-implants are everywhere. A robotic drone from the future hums overhead, scanning a passing Stegosaurus.',
            options: {
                'move forward': 'core.rift_2'
            }
        },
        rift_2: {
            text: 'The scene shifts. You are in the medieval marketplace, but the cobblestones are overgrown with massive prehistoric moss. A Tyrannosaurus Rex wanders through the stalls while a confused knight watches from a distance.',
            options: {
                'move forward': 'core.rift_3'
            }
        },
        rift_3: {
            text: 'Finally, you reach the future city. The neon towers are being reclaimed by the jungle. The Chronos Sphere sits at the center of this chaos, pulsating with a frantic, uneven rhythm. Dr. Thorne stands there, waiting.',
            options: {
                'confront thorne': 'core.final_confrontation'
            }
        },
        final_confrontation: {
            text: 'Dr. Thorne looks at you, his face a mask of grief and determination. "I am so close," he says. "I can bring her back. I just need to use the energy of the cores one last time. If you try to stop me, the paradox will destroy everything. If you help me, we might save her. What will it be?"',
            onEnter: () => {
                const hasLocket = inventory.includes("Elara's Locket");
                const knowsMotive = journal.some(j => j.includes('daughter') || j.includes('Elara'));
                if (hasLocket && knowsMotive) {
                    // Hidden option revealed through narrative
                }
            },
            options: {
                'stop him': 'core.true_ending',
                'help him': 'core.sacrifice_ending',
                'reason with him': () => {
                     const hasLocket = inventory.includes("Elara's Locket");
                     const knowsMotive = journal.some(j => j.includes('daughter') || j.includes('Elara'));
                     return (hasLocket && knowsMotive) ? 'core.master_of_time_ending' : 'core.antagonist_wins_ending';
                }
            }
        },
        sacrifice_ending: {
            text: 'You choose to help the antagonist. You pour the energy of the Temporal Cores into the Chronos Sphere, not to escape, but to rewrite the past and save the antagonist\'s daughter. The world dissolves into a brilliant light. You remain in the void, a silent guardian of the world you gave everything to save.',
            options: {
                'play again': 'core.start'
            }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the smell of ozone. You stand in a lush, prehistoric jungle. Towering ferns and strange, colossal flowers surround you. In the distance, a volcano spews a plume of smoke into the sky. You see a murky swamp, a strange clearing, and a field of tall grass.',
            options: {
                'swamp': 'dino.swamp',
                'strange clearing': 'dino.strange_clearing',
                'enter tall grass': 'dino.tall_grass',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'You enter a field of towering, prehistoric grass. It\'s thick and restricts your vision. You can hear rustling all around you. You need to be careful. Moving too quickly or in the wrong direction will alert predators.\n\n[NOISE LEVEL]: ' + (window.state ? window.state.noiseLevel : 0),
            onEnter: () => {
                const extra = document.getElementById('stats-extra');
                if (extra) extra.textContent = `Noise Level: ${window.state.noiseLevel}/3`;
            },
            options: {
                'move forward': 'dino.tall_grass_move',
                'listen': 'dino.tall_grass',
                'leave': 'dino.intro'
            }
        },
        tall_grass_move: {
            text: 'You slowly push through the grass. Each step is a gamble.',
            onEnter: () => {
                window.state.noiseLevel++;
                const extra = document.getElementById('stats-extra');
                if (extra) extra.textContent = `Noise Level: ${window.state.noiseLevel}/3`;
                if (window.state.noiseLevel >= 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            },
            options: {
                'go left': 'dino.predator_nearby',
                'go right': 'dino.find_toy',
                'move forward': 'dino.tall_grass_move'
            }
        },
        predator_nearby: {
            text: 'The rustling is much louder now. A low growl vibrates through the ground. You are very close to a predator.',
            options: {
                'freeze': 'dino.tall_grass',
                'move forward': 'dino.tall_grass_fail'
            }
        },
        find_toy: {
            text: 'You emerge into a small, sunlit patch. There, half-buried in the soil, is a small, tarnished silver locket. It seems entirely out of place here. You open it and see a holographic photo of a young girl. On the back, a name is engraved: "Elara".',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You take the locket. It feels strangely heavy.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!inventory.includes("Elara's Locket")) inventory.push("Elara's Locket");
                if (!journal.includes('Found a silver locket with the name "Elara" in the prehistoric era.')) {
                    journal.push('Found a silver locket with the name "Elara" in the prehistoric era.');
                }
            }
        },
        tall_grass_fail: {
            text: 'You walk right into the path of a hungry Utahraptor. You don\'t stand a chance.',
            options: {
                'start over': 'core.start'
            }
        },
        strange_clearing: {
            text: 'In the center of the clearing, a stone altar stands covered in a language you instinctively understand. It reads: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?"',
            puzzle: {
                answer: 'echo',
                successResponse: 'The altar glows. A hidden compartment opens, revealing a pulsating gem.',
                nextState: 'dino.crystal_acquired'
            },
            options: {
                'leave': 'dino.intro'
            }
        },
        swamp: {
            text: 'The air is thick with the smell of decay. In the middle of a deep pool, a half-submerged skeleton of a massive creature rests. In one of its eye sockets, you spot a faint, pulsating light. Sturdy vines hang from the trees overhead. You also notice a strange, weeping tree nearby, oozing a thick, amber-colored sap.',
            options: {
                'use vines': 'dino.swing_to_skeleton',
                'collect prehistoric sap': 'dino.collect_sap',
                'leave': 'dino.intro'
            }
        },
        collect_sap: {
            text: 'You collect the thick, glowing sap from the tree. It feels warm and seems to have unique chemical properties.',
            options: {
                'leave': 'dino.swamp'
            },
            onEnter: () => {
                if (!inventory.includes('Prehistoric Sap')) inventory.push('Prehistoric Sap');
            }
        },
        swing_to_skeleton: {
            text: 'You grab a thick vine and swing out over the murky water. You land silently on the creature\'s massive skull.',
            options: {
                'take crystal': 'dino.crystal_acquired',
                'leave': 'dino.intro'
            }
        },
        crystal_acquired: {
            text: 'You pry the Pulsating Crystal from the eye socket. It hums with power. You also find the Temporal Core (Dino) embedded in the bone.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!inventory.includes('Pulsating Crystal')) inventory.push('Pulsating Crystal');
                if (!inventory.includes('Temporal Core (Dino)')) inventory.push('Temporal Core (Dino)');
            }
        }
    },
    past: {
        intro: {
            text: 'Bustling medieval marketplace. Merchants hawk their wares, and the air smells of hay and woodsmoke. You see a blacksmith\'s forge, an alchemist\'s shop, and a raucous tavern. A massive stone monastery overlooks the town, its gates locked by a strange mechanism.',
            options: {
                'blacksmith': 'past.blacksmith',
                'alchemist': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'monastery': 'past.monastery_blocked',
                'return to sphere': 'core.sphere'
            }
        },
        monastery_blocked: {
            text: 'The monastery gate is locked with a numerical combination. A faint inscription reads: "The Golden Ratio holds the key to the heavens."',
            puzzle: {
                answer: '161',
                successResponse: 'The mechanism clicks and the heavy gates swing open.',
                nextState: 'past.monastery_courtyard'
            },
            options: {
                'leave': 'past.intro'
            }
        },
        monastery_courtyard: {
            text: 'The courtyard is silent. In the center is a locked chest with a riddle: "I have a spine, but no bones. I have pages, but no age. What am I?"',
            puzzle: {
                answer: 'book',
                successResponse: 'The chest opens, revealing the Temporal Core (Past).',
                nextState: 'past.core_acquired'
            },
            options: {
                'examine hidden study': 'past.hidden_chamber',
                'leave': 'past.intro'
            }
        },
        core_acquired: {
            text: 'You have found the Temporal Core (Past).',
            options: { 'leave': 'past.intro' },
            onEnter: () => { if (!inventory.includes('Temporal Core (Past)')) inventory.push('Temporal Core (Past)'); }
        },
        hidden_chamber: {
            text: 'Inside a small, private study, you find a nameplate: "Dr. Aris Thorne". A journal entry describes his search for his lost daughter, Elara.',
            options: { 'leave': 'past.monastery_courtyard' },
            onEnter: () => {
                if (!journal.includes('Dr. Aris Thorne once sought solace here after the accident that took his daughter, Elara.')) {
                    journal.push('Dr. Aris Thorne once sought solace here after the accident that took his daughter, Elara.');
                }
            }
        },
        alchemist_shop: {
            text: 'Strange potions and herbs. The alchemist greets you. "Looking for the Stabilizing Agent? I can brew it, but I need the Prehistoric Sap and the Pulsating Crystal."',
            options: {
                'give ingredients': 'past.alchemist_synthesis',
                'ask for rumors': 'past.alchemist_rumors',
                'leave': 'past.intro'
            }
        },
        alchemist_synthesis: {
            text: 'The alchemist combines the ingredients. "Here it is: the Stabilizing Agent."',
            options: { 'leave': 'past.intro' },
            onEnter: () => {
                if (inventory.includes('Prehistoric Sap') && inventory.includes('Pulsating Crystal')) {
                    inventory = inventory.filter(i => i !== 'Prehistoric Sap' && i !== 'Pulsating Crystal');
                    inventory.push('Stabilizing Agent');
                } else {
                    lastResponse = "You don't have the required ingredients.";
                    navigateToState('past.alchemist_shop');
                }
            }
        },
        alchemist_rumors: {
            text: '"They say the Golden Ratio is the key to the monks\' gate. I believe the first three digits are 1.61."',
            options: { 'back': 'past.alchemist_shop' }
        },
        blacksmith: {
            text: 'The blacksmith shows you a piece of "star-metal" he found in a crater. "It hums with a faint warmth. I\'ll trade it for... information."',
            options: {
                'tell him about the future': 'past.blacksmith_success',
                'leave': 'past.intro'
            }
        },
        blacksmith_success: {
            text: 'The smith is awestruck. "Take the metal. It belongs with someone like you." You have acquired the Ancient CPU.',
            options: { 'leave': 'past.intro' },
            onEnter: () => { if (!inventory.includes('Ancient CPU')) inventory.push('Ancient CPU'); }
        },
        tavern: {
            text: 'Noisy and crowded. You can "eavesdrop" or "talk to the innkeeper".',
            options: {
                'eavesdrop': 'past.eavesdrop',
                'talk to innkeeper': 'past.innkeeper',
                'leave': 'past.intro'
            }
        },
        eavesdrop: {
            text: 'You hear knights talking about a hidden chamber in the monastery that belongs to a "man from another time".',
            options: { 'back': 'past.tavern' }
        },
        innkeeper: {
            text: '"A stranger in a hood was asking about a silver locket. Seemed desperate."',
            options: { 'back': 'past.tavern' }
        }
    },
    future: {
        intro: {
            text: 'Chrome and neon. Skyscrapers pierce the clouds. Robots glide along sidewalks. You see a "Temporal Mechanics Lab", a "Cyber-Market", and a monolithic "AI Tower" in the distance.',
            options: {
                'tech lab': 'future.tech_lab',
                'market': 'future.cyber_market',
                'ai tower': 'future.ai_tower',
                'return to sphere': 'core.sphere'
            }
        },
        tech_lab: {
            text: 'Sterile and filled with equipment. A terminal is active.',
            options: {
                'use terminal': 'future.use_terminal',
                'craft temporal stabilizer': 'future.craft_stabilizer',
                'leave': 'future.intro'
            }
        },
        use_terminal: {
            text: 'The terminal scans your inventory. "Ancient CPU detected. Temporal Stabilizer blueprint unlocked."',
            options: { 'back': 'future.tech_lab' }
        },
        craft_stabilizer: {
            text: 'The machine fabricates the Temporal Stabilizer.',
            options: { 'leave': 'future.intro' },
            onEnter: () => {
                if (inventory.includes('Ancient CPU') && inventory.includes('Stabilizing Agent')) {
                    inventory = inventory.filter(i => i !== 'Ancient CPU' && i !== 'Stabilizing Agent');
                    inventory.push('temporal stabilizer');
                } else {
                    lastResponse = "Missing components: Ancient CPU and Stabilizing Agent required.";
                    navigateToState('future.tech_lab');
                }
            }
        },
        cyber_market: {
            text: 'Holographic ads everywhere. A shady dealer offers "Stealth Decoys".',
            options: {
                'buy decoy': 'future.buy_decoy',
                'leave': 'future.intro'
            }
        },
        buy_decoy: {
            text: 'You acquire a Stealth Decoy.',
            options: { 'back': 'future.cyber_market' },
            onEnter: () => { if (!inventory.includes('Stealth Decoy')) inventory.push('Stealth Decoy'); }
        },
        ai_tower: {
            text: 'The AI Tower interface glows. "State your purpose."',
            options: {
                'initiate hack': 'future.hack_1',
                'leave': 'future.intro'
            }
        },
        hack_1: {
            text: 'Node 1: Clue: "The first prime number greater than 11."',
            puzzle: {
                answer: '13',
                successResponse: 'Node 1 bypassed.',
                nextState: 'future.hack_2'
            },
            options: { 'leave': 'future.intro' }
        },
        hack_2: {
            text: 'Node 2: Clue: "Next in sequence: 1, 1, 2, 3, 5..."',
            puzzle: {
                answer: '8',
                successResponse: 'Node 2 bypassed.',
                nextState: 'future.hack_3'
            }
        },
        hack_3: {
            text: 'Node 3: Clue: "Square of 6."',
            puzzle: {
                answer: '36',
                successResponse: 'Node 3 bypassed. Accessing core...',
                nextState: 'future.hack_final'
            }
        },
        hack_final: {
            text: 'Final Security Code Required: "The first is the largest prime under 10, the second is the square of the first prime, and the third is a triangle number whose digits sum to 3."',
            puzzle: {
                answer: '793',
                successResponse: 'Security collapsed. Temporal Core (Future) acquired.',
                nextState: 'future.core_acquired'
            }
        },
        core_acquired: {
            text: 'You have found the Temporal Core (Future). A data log reveals the lead scientist is Dr. Thorne, and he is trying to save his daughter from a temporal accident.',
            options: { 'leave': 'future.intro' },
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
                if (!journal.includes('The antagonist is the lead scientist, Dr. Thorne. He is trying to save his daughter.')) {
                    journal.push('The antagonist is the lead scientist, Dr. Thorne. He is trying to save his daughter.');
                }
                if (!inventory.includes('temporal key')) inventory.push('temporal key');
            }
        },
        antagonist_encounter: {
            text: 'Dr. Thorne intercepts you. "I can\'t let you stop me. Elara is everything." He activates a displacement field.',
            options: {
                'try to escape': 'core.antagonist_wins_ending'
            }
        }
    }
};
