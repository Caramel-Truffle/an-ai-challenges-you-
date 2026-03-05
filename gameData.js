const gameData = {
    core: {
        start: {
            text: 'You find yourself in a sterile, white room. A single pedestal stands in the center, upon which rests a pulsating, crystalline sphere. A voice echoes in your mind: "The Chronos Sphere is your key and your prison. To escape, you must navigate the currents of time. But be warned, another traveler is lost in time. They will try to stop you, twisting the past to their own design. Do not let them." A faint, feminine whisper echoes in your mind as the voice fades: "He lies..."',
            options: {
                'inspect pedestal': 'core.initialization',
                'touch sphere': () => calibrated ? 'core.sphere' : 'core.start_fail',
                'look around': 'core.room'
            }
        },
        start_fail: {
            text: 'You touch the sphere, but it remains inert. A holographic warning flashes: "CALIBRATION REQUIRED. ACCESS PEDESTAL TERMINAL."',
            options: {
                'inspect pedestal': 'core.initialization',
                'back': 'core.start'
            }
        },
        initialization: {
            text: 'The pedestal contains a recessed interface. Small, flickering symbols of prehistoric flora, medieval tools, and futuristic circuitry dance across the screen. You must "calibrate chronos" to proceed.',
            puzzle: {
                answer: 'calibrate chronos',
                successResponse: 'The pedestal hums with a deep resonance. The crystalline sphere glows with a steady, welcoming light. Access granted.',
                onSuccess: () => calibrated = true,
                nextState: 'core.sphere'
            },
            options: {
                'back': 'core.start'
            }
        },
        room: {
            text: 'The room is bare, with no discernible doors or windows. The walls hum with a faint energy. The only object of interest is the Chronos Sphere.',
            options: {
                'touch sphere': () => calibrated ? 'core.sphere' : 'core.start_fail',
                'back': 'core.start'
            }
        },
        sphere: {
            text: 'The Chronos Sphere is fully activated. It seems to vibrate in tune with your own heartbeat. Where will you go? (dino/past/future)',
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
            text: 'You insert the key into the pedestal. The Temporal Stabilizer in your inventory activates, humming with a powerful energy. Beside it, Elara\'s locket begins to glow with a soft, comforting light. The Chronos Sphere resonates with these tokens of science and love, and the room dissolves into a breathtaking vista of the entire timeline. You see the past, present, and future laid out before you, not as a chaotic mess, but as a beautiful, intricate tapestry. You have not only escaped, but you have become a master of time, a guardian of the timeline. You are free to go anywhere, anywhen. The universe unfolds before you like a map, every moment a destination. You see Dr. Thorne\'s path and gently nudge it, ensuring both safety and stability. In this corrected timeline, the accident never happens. Elara grows up, and Thorne remains a brilliant, happy man. Time is no longer a prison, but a canvas for your design.',
            options: {
                'play again': 'core.start'
            }
        },
        true_ending: {
            text: 'You insert the key into the pedestal. The Temporal Stabilizer components in your inventory resonate with the Sphere, stabilizing the temporal energies. The room dissolves, not into a chaotic vortex, but into a serene landscape of swirling nebulae. You have escaped and mastered the currents of time. You are free to choose your own destiny. You step out into a world that is finally stable, the Chronos Sphere humming its final song. Dr. Thorne\'s daughter, Elara, is seen in the distance, a reminder of the choice you didn\'t have to make. You are the master of your own time now.',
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
        final_choice: {
            text: 'You stand before the Chronos Sphere, the three Temporal Cores orbiting around it. You now understand the antagonist\'s motivations. They are not a monster, but a desperate parent trying to save their child. You have a choice: use the cores to stabilize the timeline and escape, or use them to help the antagonist save their daughter, risking a paradox of unknown proportions.',
            options: {
                'escape': () => hasItem('temporal stabilizer') ? 'core.true_ending' : 'core.end',
                'help the antagonist': 'core.sacrifice_ending',
                'appeal to Thorne': () => hasItem("Elara's Locket") ? 'core.reconciliation_ending' : 'core.final_choice_fail'
            }
        },
        final_choice_fail: {
            text: '"You have nothing to say to me," Thorne growls. "Make your choice, and let this end."',
            options: {
                'escape': 'core.end',
                'help the antagonist': 'core.sacrifice_ending'
            }
        },
        reconciliation_ending: {
            text: 'You show Dr. Thorne the silver locket. He stops, his hand trembling as he takes it. "Elara... where did you...?" The rage vanishes from his eyes, replaced by a profound, weary sadness. "I thought I could bring her back by rewriting the world. But look at what I\'ve done." He looks at the Chronos Sphere, then back at you. "Perhaps we can use the cores together. Not to rewrite the past, but to stabilize the present. To make sure no one else has to lose what I lost." Together, you use the cores to mend the rift. Thorne stays behind to guard the timeline, finally at peace, knowing his daughter is part of a stable, beautiful world. You step into the light, back to your own time, forever changed.',
            options: {
                'play again': 'core.start'
            }
        },
        sacrifice_ending: {
            text: 'You choose to help the antagonist. You pour the energy of the Temporal Cores into the Chronos Sphere, not to escape, but to rewrite the past and save the antagonist\'s daughter. The world dissolves into a brilliant light. You do not know if you have succeeded, or if you have just created a new, even more terrible timeline. But you do know that you have made a choice. You have sacrificed your own escape for the sake of another. You have become a true master of time. The timeline ripples and settles into a new, unfamiliar shape. Dr. Thorne and Elara are reunited in a past that never was, their joy a faint echo in your mind. You remain in the void, a silent guardian of the world you gave everything to save.',
            options: {
                'play again': 'core.start'
            }
        },
        vortex: {
            text: 'You are caught in the temporal vortex. Time and space are meaningless here. You must "sync" with the flow of time to escape.',
            onEnter: () => {
                syncLevel = 0;
            },
            options: {
                'sync': () => {
                    syncLevel += 25;
                    if (syncLevel >= 100) {
                        return 'core.sphere';
                    }
                    return 'core.vortex';
                }
            }
        },
        rift_1: {
            text: 'As you activate the key, the world doesn\'t dissolve. Instead, it bleeds. You are standing in the prehistoric jungle, but the towering ferns are interspersed with flickering holographic neon billboards advertising bio-implants. A robotic drone from the future hums overhead, scanning a passing Stegosaurus. A temporal rift is wide open here. You must "stabilize rift" using Temporal Dust.',
            options: {
                'stabilize rift': () => {
                    if (hasItem('temporal dust')) {
                        removeItem('temporal dust');
                        return 'core.rift_2';
                    }
                    return 'core.rift_fail';
                },
                'move forward': 'core.rift_fail'
            }
        },
        rift_2: {
            text: 'The scene shifts. You are in the medieval marketplace, but the cobblestones are cracked and overgrown with massive prehistoric moss. A Tyrannosaurus Rex wanders through the stalls, casually knocking over a blacksmith\'s anvil while a confused knight watches from a distance. The rift is pulling reality apart. You must "stabilize rift" using Prehistoric Sap.',
            options: {
                'stabilize rift': () => {
                    if (hasItem('Prehistoric Sap')) {
                        removeItem('Prehistoric Sap');
                        return 'core.rift_3';
                    }
                    return 'core.rift_fail';
                },
                'move forward': 'core.rift_fail'
            }
        },
        rift_3: {
            text: 'Finally, you reach the future city. The neon towers are still there, but they are being reclaimed by the jungle. Vines thick as tree trunks wrap around the skyscrapers, and the artificial sky is filled with the smoke of a distant volcano. The Chronos Sphere sits at the center of this chaos, pulsating with a frantic, uneven rhythm. One final stabilization required: use the Temporal Catalyst!',
            options: {
                'stabilize rift': () => {
                    if (hasItem('Temporal Catalyst')) {
                        removeItem('Temporal Catalyst');
                        return 'core.final_choice';
                    }
                    return 'core.rift_fail';
                },
                'reach the sphere': 'core.rift_fail'
            }
        },
        rift_fail: {
            text: 'The rift collapses under the weight of the paradox. You are consumed by the temporal storm.',
            options: {
                'start over': 'core.start'
            }
        }
    },
    dino: {
        intro: {
            text: 'The air is thick with humidity and the smell of ozone. You stand in a lush, prehistoric jungle. Towering ferns and strange, colossal flowers surround you. In the distance, a volcano spews a plume of smoke into the sky. A deep, guttural roar echoes through the trees, a chilling reminder that you are not alone. You see a narrow path winding through the jungle, a steep cliff face, a murky swamp, a strange metallic glint in the distance, a strange clearing, a blocked cave, and some ancient ruins.',
            options: {
                'jungle path': 'dino.jungle_path',
                'cliff face': 'dino.cliff_face',
                'swamp': 'dino.swamp',
                'investigate glint': 'dino.crashed_ship',
                'strange clearing': 'dino.strange_clearing',
                'blocked cave': 'dino.blocked_cave',
                'ancient ruins': 'dino.ancient_ruins',
                'enter tall grass': 'dino.tall_grass',
                'return to sphere': 'core.sphere'
            }
        },
        tall_grass: {
            text: 'You enter a field of towering, prehistoric grass. It\'s thick and restricts your vision. You can hear rustling all around you. You need to be careful. Do you move "forward", "left", or "right"? Or perhaps you should "listen" first?',
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!journal.includes('Lost in the tall grass. Something is stalking me.')) {
                    journal.push('Lost in the tall grass. Something is stalking me.');
                }
            }
        },
        predator_nearby: {
            text: 'The rustling is much louder now. A low growl vibrates through the ground. You are very close to a predator. Which way now?',
            options: {
                'forward': 'dino.tall_grass_fail',
                'left': 'dino.tall_grass_move',
                'right': 'dino.tall_grass_move'
            }
        },
        tall_grass_move: {
            text: 'You move through the grass. The rustling continues.',
            onEnter: () => {
                noiseLevel++;
                if (noiseLevel > 3) {
                    navigateToState('dino.tall_grass_fail');
                }
            },
            options: {
                'forward': 'dino.tall_grass_move',
                'left': 'dino.predator_nearby',
                'right': 'dino.find_toy',
                'leave': 'dino.intro'
            }
        },
        find_toy: {
            text: 'You emerge into a small, sunlit patch in the grass. There, half-buried in the soil, is a small, tarnished silver locket. It seems entirely out of place in this prehistoric world. You open it and see a holographic photo of a young girl.',
            options: {
                'take locket': 'dino.locket_acquired',
                'leave': 'dino.intro'
            }
        },
        locket_acquired: {
            text: 'You take the locket. It feels strangely heavy. On the back, a name is engraved: "Elara".',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!hasItem("Elara's Locket")) {
                    inventory.push("Elara's Locket");
                }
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
        ancient_ruins: {
            text: 'You discover a set of ancient ruins, impossibly old. A stone altar stands in the center, covered in a language you instinctively understand. It reads: "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?"',
            options: {
                'an echo': 'dino.ruins_puzzle_success',
                'a ghost': 'dino.ruins_puzzle_fail',
                'music': 'dino.ruins_puzzle_fail',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!journal.includes('The ruins pose a riddle: "I speak without a mouth and hear without ears..."')) {
                    journal.push('The ruins pose a riddle: "I speak without a mouth and hear without ears..."');
                }
            }
        },
        ruins_puzzle_success: {
            text: 'The altar glows. A hidden compartment opens, revealing a pulsating gem. You have found the Temporal Core (Dino).',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!inventory.includes('Temporal Core (Dino)')) {
                    inventory.push('Temporal Core (Dino)');
                }
            }
        },
        ruins_puzzle_fail: {
            text: 'The altar remains silent. The answer is incorrect.',
            options: {
                'leave': 'dino.intro'
            }
        },
        strange_clearing: {
            text: 'You find a strange clearing in the jungle. In the center of the clearing, a strange symbol is carved into the ground. It seems to be a star map, but the constellations are all wrong. You also see a strange, hooded figure watching you from the edge of the clearing.',
            options: {
                'remember symbol': 'dino.remember_symbol',
                'talk to hooded figure': 'dino.antagonist_encounter',
                'leave': 'dino.intro'
            }
        },
        remember_symbol: {
            text: 'You commit the strange symbol to memory. It feels important.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!memory.includes('symbol')) {
                    memory.push('symbol');
                }
                if (!journal.includes('A strange symbol, a star map with unfamiliar constellations.')) {
                    journal.push('A strange symbol, a star map with unfamiliar constellations.');
                }
            }
        },
        antagonist_encounter: {
            text: 'As you are about to leave the clearing, the hooded figure reappears. "You are not supposed to be here," it says, its voice a distorted whisper. "Every time you jump, you weaken the fabric of reality. I am trying to prevent a catastrophe, and you are making it worse. I will not let you interfere." The figure raises a hand, and you feel a sharp pain in your head. The world around you begins to fade. You have been sent back to the sphere.',
            options: {
                'return to sphere': 'core.sphere'
            },
            onEnter: () => {
                paradoxScore += 10;
            }
        },
        crashed_ship: {
            text: 'You follow the glint and find a small, heavily damaged alien scout ship half-buried in the mud. The entry hatch is open. Inside, a console is flickering with a faint light.',
            options: {
                'enter ship': 'dino.ship_console',
                'leave': 'dino.intro'
            }
        },
        ship_console: {
            text: 'You enter the ship. The console displays a sequence of three alien symbols. A keypad below the screen shows the same symbols. It seems to be a simple pattern-matching puzzle. The symbols are: Zorp, Gleep, Floop. Below the symbols, there is a slot to insert a memory.',
            options: {
                'press zorp gleep floop': 'dino.ship_puzzle_with_memory',
                'leave': 'dino.intro'
            }
        },
        ship_puzzle_with_memory: {
            text: 'You insert the memory of the strange symbol into the console. The console whirs to life, and the alien symbols on the screen begin to glow. You press the symbols in the correct order. The console beeps and a small compartment opens, revealing a small, intricate device. You have acquired the Ancient CPU.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!hasItem('Ancient CPU')) {
                    inventory.push('Ancient CPU');
                }
            }
        },
        jungle_path: {
            text: 'You follow the jungle path. The path is overgrown and treacherous. You hear the rustling of unseen creatures in the undergrowth. After a short walk, you come to a clearing. In the clearing, you see a group of dinosaurs: a Stegosaurus, a Triceratops, and a Velociraptor. They seem to be communicating with each other. There is a strange, pulsating plant in the center of the clearing.',
            options: {
                'approach stegosaurus': 'dino.dino_puzzle_stegosaurus',
                'approach triceratops': 'dino.dino_puzzle_fail',
                'approach raptor': 'dino.dino_puzzle_fail',
                'leave': 'dino.intro'
            }
        },
        dino_puzzle_stegosaurus: {
            text: 'You approach the Stegosaurus. It watches you with its small, intelligent eyes. It seems calm. The Triceratops now seems to be watching you expectantly.',
            options: {
                'approach triceratops': 'dino.dino_puzzle_triceratops',
                'approach raptor': 'dino.dino_puzzle_fail',
                'leave': 'dino.intro'
            }
        },
        dino_puzzle_triceratops: {
            text: 'You approach the Triceratops. It lowers its massive, horned head in a gesture of respect. The Velociraptor now seems to be observing you with a calculating gaze.',
            options: {
                'approach raptor': 'dino.dino_puzzle_raptor',
                'leave': 'dino.intro'
            }
        },
        dino_puzzle_raptor: {
            text: 'You approach the Velociraptor. It lets out a series of clicks and whistles. The other dinosaurs seem to relax. The Velociraptor gestures with its head towards the strange plant. You have gained the dinosaurs\' trust.',
            options: {
                'take plant': 'dino.dino_puzzle_success',
                'leave': 'dino.intro'
            }
        },
        dino_puzzle_success: {
            text: 'You take the strange plant. It feels warm to the touch and emits a low, humming sound. You have acquired a Dino-Lure.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!hasItem('dino-lure')) {
                    inventory.push('dino-lure');
                }
            }
        },
        dino_puzzle_fail: {
            text: 'You approach the dinosaur, but it becomes agitated. The other dinosaurs also become hostile. You are forced to retreat. The dinosaurs have reset their positions.',
            options: {
                'leave': 'dino.jungle_path'
            }
        },
        cliff_face: {
            text: 'You approach the cliff face. A massive Tyrannosaurus Rex blocks your path. It seems to be guarding something in a cave behind it. It hasn\'t seen you yet.',
            options: {
                'use dino-lure': 'dino.trex_distracted',
                'sneak past': 'dino.trex_fail',
                'leave': 'dino.intro'
            }
        },
        trex_distracted: {
            text: 'You use the Dino-Lure. The T-Rex is drawn to the strange plant\'s scent and sound. It lumbers away from the cave to investigate. The path is clear.',
            options: {
                'enter cave': 'dino.cave',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                removeItem('dino-lure');
            }
        },
        trex_fail: {
            text: 'You try to sneak past the T-Rex, but it spots you. You are not fast enough. You have reached a dead end.',
            options: {
                'start over': 'core.start'
            }
        },
        cave: {
            text: 'You enter the cave. Inside, you find a strange, alien artifact. It seems to be a piece of the Chronos Sphere. You take it.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!hasItem('sphere piece')) {
                    inventory.push('sphere piece');
                }
                paradoxScore += 40;
            }
        },
        swamp: {
            text: 'You enter the swamp. The air is thick with the smell of decay. Strange, glowing fungi illuminate the murky water. In the middle of a deep pool, a half-submerged skeleton of a massive creature rests. In one of its eye sockets, you spot a faint, pulsating light. Sturdy vines hang from the trees overhead. You also notice a strange, weeping tree nearby, oozing a thick, amber-colored sap.',
            options: {
                'use vines': 'dino.swing_to_skeleton',
                'swim': 'dino.swim_fail',
                'collect prehistoric sap': 'dino.collect_sap',
                'leave': 'dino.intro'
            }
        },
        collect_sap: {
            text: 'You use a small container to collect the thick, glowing sap from the tree. It feels warm and seems to have unique chemical properties. This might be useful for stabilization.',
            options: {
                'leave': 'dino.swamp'
            },
            onEnter: () => {
                if (!hasItem('Prehistoric Sap')) {
                    inventory.push('Prehistoric Sap');
                }
            }
        },
        swing_to_skeleton: {
            text: 'You grab a thick vine and swing out over the murky water. You land silently on the creature\'s massive skull, right next to the glowing crystal.',
            options: {
                'take crystal': 'dino.crystal_acquired',
                'leave': 'dino.intro'
            }
        },
        crystal_acquired: {
            text: 'You carefully pry the Pulsating Crystal from the eye socket. It hums with a powerful energy. You now have a key component for the Temporal Stabilizer. You swing back to solid ground.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!hasItem('Pulsating Crystal')) {
                    inventory.push('Pulsating Crystal');
                }
            }
        },
        swim_fail: {
            text: 'You try to swim across, but the moment you enter the water, a large, unseen creature pulls you under. You have reached a dead end.',
            options: {
                'start over': 'core.start'
            }
        },
        blocked_cave: {
            text: 'You find a cave that is blocked by a massive rockfall. There is no way to get through.',
            options: {
                'use explosive': 'dino.cave_cleared',
                'leave': 'dino.intro'
            }
        },
        cave_cleared: {
            text: 'You use the explosive to clear the rockfall. The cave is now open. Inside, you find a strange, alien data chip.',
            options: {
                'take chip': 'dino.chip_acquired',
                'leave': 'dino.intro'
            },
            onEnter: () => {
                removeItem('explosive');
            }
        },
        chip_acquired: {
            text: 'You take the data chip. It feels cool to the touch and hums with a faint energy.',
            options: {
                'leave': 'dino.intro'
            },
            onEnter: () => {
                if (!hasItem('alien data chip')) {
                    inventory.push('alien data chip');
                }
            }
        }
    },
    past: {
        intro: {
            text: 'The scent of hay and woodsmoke fills the air. You stand in a bustling medieval marketplace, the cobblestones beneath your feet worn smooth by centuries of foot traffic. Merchants hawk their wares from colorful stalls, and the air buzzes with a dozen different languages. Your sudden appearance in a flash of light has not gone unnoticed. A guard in polished steel armor eyes you suspiciously, but you manage to slip into the throng of people. You see a blacksmith\'s forge, its chimney belching black smoke, an alchemist\'s shop with a sign depicting a bubbling potion, and a raucous tavern with music spilling out of its open door. The Chronos Sphere hums gently, a familiar anchor in this unfamiliar time.',
            options: {
                'blacksmith': 'past.blacksmith',
                'alchemist': 'past.alchemist_shop',
                'tavern': 'past.tavern',
                'visit monastery': () => {
                    if (rumorsCollected.includes('singer') && rumorsCollected.includes('innkeeper')) {
                        return 'past.monastery';
                    }
                    return 'past.monastery_locked';
                },
                'return to sphere': 'core.sphere'
            }
        },
        monastery_locked: {
            text: 'The path to the monastery is guarded. "No pilgrims allowed today," a guard grunts. "Unless you have business with the elders." You need more information about the monastery before you can enter.',
            options: {
                'back': 'past.intro'
            }
        },
        monastery: {
            text: 'You leave the bustling marketplace and follow a winding path up a hill to a secluded monastery. The monks are known for their wisdom and their collection of rare artifacts. An elderly monk greets you at the gate. You notice a heavy, sealed stone door at the back of the courtyard, pulsing with a faint, low frequency. He eyes your clothing. "You look... different, traveler."',
            onEnter: () => {
                if (reputation < 10) {
                    navigateToState('past.monastery_rejection');
                }
            },
            options: {
                'ask about artifacts': 'past.monastery_artifacts',
                'visit library': 'past.library',
                'examine stone door': 'past.stone_door',
                'leave': 'past.intro'
            }
        },
        monastery_rejection: {
            text: '"I am sorry, traveler, but we do not trust strangers here. You must prove your character in the village before we allow you further into our sanctuary."',
            options: {
                'back': 'past.intro'
            }
        },
        stone_door: {
            text: 'The door is made of solid granite, with no visible keyhole or handle. It seems completely immovable.',
            options: {
                'use sonic resonator': () => {
                    if (hasItem('Sonic Resonator')) {
                        return 'past.hidden_chamber';
                    }
                    return 'past.stone_door_fail';
                },
                'leave': 'past.monastery'
            }
        },
        stone_door_fail: {
            text: 'You try to push the door, but it doesn\'t budge. You need something more than brute force to open this.',
            options: {
                'leave': 'past.monastery'
            }
        },
        hidden_chamber: {
            text: 'You activate the Sonic Resonator. The stone door vibrates violently for a moment, then slides smoothly into the wall. Inside, you find a small, private study. A nameplate on the desk reads: "Dr. Aris Thorne". A notebook lies open, filled with mentions of his daughter, "daughter", and her tragic accident.',
            options: {
                'leave': 'past.monastery'
            },
            onEnter: () => {
                if (!journal.includes("The lead scientist, Dr. Aris Thorne, once sought solace in this monastery before the accident that took his daughter, Elara.")) {
                    journal.push("The lead scientist, Dr. Aris Thorne, once sought solace in this monastery before the accident that took his daughter, Elara.");
                }
            }
        },
        library: {
            text: 'The monk leads you to a vast library, filled with ancient scrolls and leather-bound books. In the center of the room is a locked chest with a riddle inscribed on it: "I have a spine, but no bones. I have pages, but no age. I can be a friend or a foe. What am I?"',
            options: {
                'a book': 'past.library_puzzle_success',
                'a scroll': 'past.library_puzzle_fail',
                'a map': 'past.library_puzzle_fail',
                'read antagonist journal': 'past.antagonist_journal_1',
                'examine ancient manuscript': 'past.ancient_manuscript',
                'leave': 'past.monastery'
            },
            onEnter: () => {
                if (!journal.includes('The monastery library has a locked chest with a riddle.')) {
                    journal.push('The monastery library has a locked chest with a riddle.');
                }
            }
        },
        ancient_manuscript: {
            text: 'You carefully unroll a fragile, yellowed manuscript. It seems to be a collection of riddles and lore from a much older civilization. One passage is circled: "The key to the ancient voices is that which repeats but has no breath of its own. The Temporal Constant is 1.618."',
            options: {
                'leave': 'past.library'
            },
            onEnter: () => {
                if (!journal.includes("Manuscript clue: 'that which repeats but has no breath'. Constant: 1.618")) {
                    journal.push("Manuscript clue: 'that which repeats but has no breath'. Constant: 1.618");
                }
            }
        },
        library_puzzle_success: {
            text: 'The chest clicks open. Inside, you find another pulsating gem. You have found the Temporal Core (Past).',
            options: {
                'leave': 'past.monastery'
            },
            onEnter: () => {
                if (!hasItem('Temporal Core (Past)')) {
                    inventory.push('Temporal Core (Past)');
                }
            }
        },
        library_puzzle_fail: {
            text: 'The chest remains locked. The answer is incorrect.',
            options: {
                'leave': 'past.monastery'
            }
        },
        antagonist_journal_1: {
            text: 'You find a loose page from a journal tucked into a book. The handwriting is familiar. It reads: "I finally have the key. The Chronos Sphere is within my grasp. I can finally go back. I can save her. They will try to stop me. They will call me a monster. But they don\'t understand. I\'m not destroying the timeline. I\'m fixing it."',
            options: {
                'leave': 'past.library'
            },
            onEnter: () => {
                if (!journal.includes('The antagonist wants to save someone. They believe they are "fixing" the timeline.')) {
                    journal.push('The antagonist wants to save someone. They believe they are "fixing" the timeline.');
                }
            }
        },
        monastery_artifacts: {
            text: 'The monk leads you to a room filled with ancient relics. He points to a faintly glowing crystal on a pedestal. "This is the Pulsating Crystal," he says. "It is said to resonate with the echoes of time. To prove your worthiness to possess it, you must answer a riddle: What has an eye, but cannot see?"',
            options: {
                'a needle': 'past.monastery_puzzle_success',
                'leave': 'past.intro'
            }
        },
        monastery_puzzle_success: {
            text: 'The monk smiles. "You are wise. The crystal is yours." He hands you the Pulsating Crystal.',
            options: {
                'leave': 'past.intro'
            },
            onEnter: () => {
                if (!hasItem('Pulsating Crystal')) {
                    inventory.push('Pulsating Crystal');
                }
            }
        },
        alchemist_shop: {
            text: 'You enter the alchemist\'s shop. Strange potions and herbs line the shelves. The alchemist, a wizened old man, greets you. "Welcome, traveler. What can I do for you?"',
            options: {
                'ask about sphere': 'past.alchemist_sphere',
                'ask for a challenge': 'past.alchemist_riddle',
                'ask about synthesis': 'past.alchemist_synthesis',
                'deliver Chronos-Fern': () => {
                    if (hasItem('sphere piece')) { // Using sphere piece as proxy for fern for now or just change it
                         reputation += 15;
                         removeItem('sphere piece');
                         return 'past.alchemist_fern_success';
                    }
                    return 'past.alchemist_no_fern';
                },
                'say "Aurum"': () => {
                    if (memory.includes('alchemist_password')) {
                        return 'past.alchemist_secret';
                    }
                    return 'past.alchemist_confused';
                },
                'leave': 'past.intro'
            }
        },
        alchemist_fern_success: {
            text: '"Incredible! The Chronos-Fern! I can use this to create two pouches of Temporal Dust for you."',
            options: {
                'take dust': 'past.alchemist_dust_acquired',
                'leave': 'past.alchemist_shop'
            }
        },
        alchemist_dust_acquired: {
            text: 'You receive the Temporal Dust. Your reputation has increased.',
            options: { 'leave': 'past.intro' },
            onEnter: () => {
                inventory.push('temporal dust');
                inventory.push('temporal dust');
            }
        },
        alchemist_no_fern: {
            text: '"A Chronos-Fern? I\'ve heard they grow in the deep jungles of the past. If you find one, bring it to me."',
            options: { 'back': 'past.alchemist_shop' }
        },
        alchemist_confused: {
            text: '"Aurum? Yes, that is Latin for gold, traveler. Why do you mention it?"',
            options: {
                'back': 'past.alchemist_shop'
            }
        },
        alchemist_secret: {
            text: 'The alchemist\'s eyes widen. He looks around to make sure the shop is empty, then beckons you closer. "So, you are a friend of the order. I see. I have something that might help you on your journey." He pulls a small, glowing vial from beneath the counter. "This is a Concentrated Temporal Catalyst. It will make your stabilizer much more effective."',
            options: {
                'take catalyst': 'past.catalyst_acquired',
                'leave': 'past.alchemist_shop'
            }
        },
        catalyst_acquired: {
            text: 'You take the Concentrated Temporal Catalyst. It pulses with a warm, golden light.',
            options: {
                'leave': 'past.alchemist_shop'
            },
            onEnter: () => {
                if (!hasItem('Temporal Catalyst')) {
                    inventory.push('Temporal Catalyst');
                }
            }
        },
        alchemist_synthesis: {
            text: 'You ask about synthesis. The alchemist\'s eyes gleam with interest. "Ah, you are interested in the higher arts. I can create a powerful Stabilizing Agent, but I require a potent energy source and a catalyst. The Temporal Dust I gave you can serve as the catalyst, but you will need to find an energy source on your own."',
            options: {
                'synthesize agent': 'past.alchemist_synthesis_success',
                'leave': 'past.alchemist_shop'
            }
        },
        alchemist_synthesis_success: {
            text: 'You give the alchemist the Pulsating Crystal and the Temporal Dust. He combines them in a flash of light, creating a swirling, iridescent liquid. "Here you are," he says, handing you the Stabilizing Agent. "Use it wisely."',
            options: {
                'leave': 'past.alchemist_shop'
            },
            onEnter: () => {
                if (hasItem('Pulsating Crystal') && hasItem('temporal dust')) {
                    removeItem('Pulsating Crystal');
                    removeItem('temporal dust');
                    if (!hasItem('Stabilizing Agent')) {
                        inventory.push('Stabilizing Agent');
                    }
                } else {
                    navigateToState('past.alchemist_synthesis_fail');
                }
            }
        },
        alchemist_synthesis_fail: {
            text: 'You don\'t have the necessary components. The alchemist requires a powerful energy source and a catalyst.',
            options: {
                'leave': 'past.alchemist_shop'
            }
        },
        alchemist_riddle: {
            text: 'The alchemist smiles. "A seeker of knowledge, are you? Very well. I have a riddle for you. I have cities, but no houses. I have mountains, but no trees. I have water, but no fish. What am I?"',
            options: {
                'a map': 'past.alchemist_riddle_success',
                'leave': 'past.intro'
            }
        },
        alchemist_riddle_success: {
            text: 'The alchemist\'s eyes twinkle. "Correct! You are wise beyond your years. For your troubles, take this." He hands you a pouch of shimmering dust. "This is Temporal Dust. It can mend small paradoxes." You thank him and leave.',
            options: {
                'leave': 'past.intro'
            },
            onEnter: () => {
                if (!hasItem('temporal dust')) {
                    inventory.push('temporal dust');
                }
            }
        },
        alchemist_sphere: {
            text: 'You ask the alchemist about the Chronos Sphere. His eyes widen. "A dangerous artifact," he whispers. "It is said to be a key to time itself. But it requires a key of its own to be controlled." He will say no more.',
            options: {
                'leave': 'past.intro'
            }
        },
        blacksmith: {
            text: 'You enter the blacksmith\'s forge. The air is hot and filled with the sound of hammering. The blacksmith is a large, muscular man. "What do you want?" he grunts.',
            options: {
                'ask about metal': 'past.blacksmith_metal',
                'leave': 'past.intro'
            }
        },
        blacksmith_metal: {
            text: 'You ask the blacksmith about rare metals. He shows you a strange, intricate metal object with geometric patterns etched into its surface. "Found this in a crater," he says. "It\'s harder than any steel I\'ve ever seen, and it hums with a faint warmth. You can have it if you have the reputation of a true hero."',
            options: {
                'take cpu': () => {
                    if (reputation >= 10) {
                        return 'past.buy_cpu';
                    }
                    return 'past.blacksmith_refusal';
                },
                'leave': 'past.intro'
            }
        },
        blacksmith_refusal: {
            text: '"I don\'t trust you enough to give you this, stranger. Do some good in this town first."',
            options: { 'back': 'past.blacksmith' }
        },
        buy_cpu: {
            text: 'The blacksmith hands you the strange metal. It feels warm to the touch and hums with a faint energy.',
            options: {
                'leave': 'past.intro'
            },
            onEnter: () => {
                if (!hasItem('ancient cpu')) {
                    inventory.push('ancient cpu');
                }
                paradoxScore += 20;
            }
        },
        tavern: {
            text: 'You enter the tavern. It is a noisy, crowded place. A woman with a lute is singing a sad song. A group of knights is gambling. The innkeeper is cleaning a mug. You also see a strange, hooded figure sitting in a dark corner.',
            options: {
                'talk to singer': 'past.singer_dialogue',
                'talk to innkeeper': 'past.innkeeper_dialogue',
                'talk to hooded figure': 'past.antagonist_encounter',
                'talk to mysterious stranger': 'past.stranger_dialogue_start',
                'eavesdrop on knights': 'past.eavesdrop_knights',
                'leave': 'past.intro'
            }
        },
        eavesdrop_knights: {
            text: 'You lean against a nearby pillar, pretending to watch the singer while straining to hear the knights\' conversation. "...and then the old alchemist told me," one knight whispers, "that if I ever needed his secret stash, I just had to mention \'Aurum\' to him. Funny old coot."',
            options: {
                'leave': 'past.tavern'
            },
            onEnter: () => {
                if (!memory.includes('alchemist_password')) {
                    memory.push('alchemist_password');
                }
                if (!journal.includes('The alchemist\'s secret password is "Aurum".')) {
                    journal.push('The alchemist\'s secret password is "Aurum".');
                }
            }
        },
        singer_dialogue: {
            text: 'You approach the singer. She smiles sadly. "Hello, stranger. Care to hear a song? Or perhaps you seek word of the Monastery on the hill?"',
            options: {
                'listen to song': 'past.singer_song',
                'ask about monastery': 'past.singer_monastery',
                'compliment her': 'past.singer_compliment',
                'no': 'past.tavern'
            }
        },
        singer_compliment: {
            text: '"Why, thank you, traveler. You have a kind soul."',
            onEnter: () => reputation += 15,
            options: { 'back': 'past.singer_dialogue' }
        },
        singer_monastery: {
            text: '"The Monastery? It\'s a quiet place, but they don\'t like outsiders. You\'ll need to show them you mean no harm."',
            onEnter: () => {
                if (!rumorsCollected.includes('singer')) rumorsCollected.push('singer');
            },
            options: { 'back': 'past.singer_dialogue' }
        },
        singer_song: {
            text: 'The singer plays a beautiful, haunting melody. The song tells the story of a knight who fell in love with a mysterious woman who could travel through time. The woman eventually left him, and the knight was heartbroken.',
            options: {
                'leave': 'past.tavern'
            }
        },
        innkeeper_dialogue: {
            dialogue: {
                start: {
                    text: '"Welcome, stranger," the innkeeper says, polishing a mug. "What can I get for you? A drink? Or perhaps you\'re seeking information about the Monastery?"',
                    options: {
                        'ask for a drink': 'drink',
                        'ask about rumors': 'rumors',
                        'ask about monastery': 'monastery_clue',
                        'ask about the hooded figure': 'hooded_figure_direct'
                    }
                },
                monastery_clue: {
                    text: '"The Monastery elders only speak to those who have earned the town\'s respect. And they keep their secrets behind a stone door that no key can open."',
                    onEnter: () => {
                        if (!rumorsCollected.includes('innkeeper')) rumorsCollected.push('innkeeper');
                    },
                    nextState: 'start'
                },
                drink: {
                    text: '"An ale, then. That\'ll be two coins." He slides a mug across the bar.',
                    options: {
                        'ask about rumors': 'rumors',
                        'leave': 'past.tavern'
                    }
                },
                rumors: {
                    text: '"Rumors, eh? This tavern is full of \'em. But lately... there are whispers of a hooded figure, flitting through the shadows. Some say they\'re a ghost, others a sorcerer."',
                    options: {
                        'tell me more': 'hooded_figure_indirect',
                        'leave': 'past.tavern'
                    }
                },
                hooded_figure_direct: {
                    text: 'The innkeeper\'s eyes narrow. "You know something about them? Speak plainly, stranger."',
                    options: {
                        'i\'m trying to stop them': 'convince',
                        'i\'m just curious': 'fail'
                    }
                },
                hooded_figure_indirect: {
                    text: '"They were seen near the old blacksmith\'s forge. Seemed mighty interested in a strange piece of metal he found."',
                    options: {
                        'thank you': 'success',
                        'leave': 'past.tavern'
                    }
                },
                convince: {
                    text: 'He studies your face. "I see... You have an honest face. The figure was seen near the old blacksmith\'s forge."',
                    options: {
                        'thank you': 'success'
                    }
                },
                success: {
                    text: 'You thank the innkeeper for the information.',
                    onEnter: () => {
                        if (!memory.includes('innkeeper_clue')) {
                            memory.push('innkeeper_clue');
                        }
                    },
                    nextState: 'past.tavern'
                },
                fail: {
                    text: '"Curiosity killed the cat, stranger. Now get out."',
                    nextState: 'past.intro'
                }
            }
        },
        antagonist_encounter: {
            text: 'You see the hooded figure again, this time talking to the blacksmith. The blacksmith is showing the figure the strange metal object. The hooded figure notices you and quickly leaves. The blacksmith seems shaken. "That person... they offered me a fortune for that metal."',
            options: {
                'convince blacksmith': 'past.convince_blacksmith',
                'leave': 'past.intro'
            }
        },
        convince_blacksmith: {
            text: 'You convince the blacksmith to sell you the metal. "I don\'t want any trouble," he says. "Take it." You have acquired the Ancient CPU.',
            options: {
                'leave': 'past.intro'
            },
            onEnter: () => {
                if (!hasItem('Ancient CPU')) {
                    inventory.push('Ancient CPU');
                }
            }
        },
        stranger_dialogue_start: {
            text: 'You approach the mysterious stranger. They look up from their drink. "You\'re not from around here, are you?" they ask. "I can see the threads of time clinging to you. What do you seek?"',
            dialogue: {
                'who are you?': {
                    response: '"Who I am is not important. What matters is what you are doing here."',
                    nextState: 'past.stranger_dialogue_start'
                },
                'i seek the chronos sphere.': {
                    response: '"The Chronos Sphere... a dangerous toy. Tell me, what do you hope to achieve?"',
                    nextState: 'past.stranger_dialogue_reveal_motive'
                }
            }
        },
        stranger_dialogue_reveal_motive: {
            text: 'The stranger leans in closer. "So, you seek to control the Sphere. But to what end? To save the world? Or perhaps... to save someone you love?"',
            dialogue: {
                'i want to save the world.': {
                    response: '"A noble goal, but naive. Your interference will only make things worse."',
                    nextState: 'past.stranger_dialogue_end'
                },
                'i want to save someone i love.': {
                    response: '"Then we are not so different, you and I. I, too, am trying to save someone I love. But our methods... they are not the same." The stranger stands up, their eyes glowing with a faint, blue light. "We will meet again, traveler." They disappear in a flash of light.',
                    onChoose: () => {
                        if (!memory.includes('stranger motive')) memory.push('stranger motive');
                    },
                    nextState: 'past.tavern'
                },
                'show elara\'s locket': {
                    response: 'The stranger\'s eyes widen as they see the locket. "Where... where did you find this? This belongs to... to Elara. My Elara." They look at you with shock. "You... you have found a piece of her. Keep it safe, traveler. It may be the key to everything." The stranger disappears in a shimmer of light.',
                    onChoose: () => {
                        if (!memory.includes('stranger motive')) memory.push('stranger motive');
                        if (!journal.includes('The stranger is Dr. Thorne. He recognized Elara\'s locket.')) {
                            journal.push('The stranger is Dr. Thorne. He recognized Elara\'s locket.');
                        }
                    },
                    nextState: 'past.tavern'
                }
            }
        },
        stranger_dialogue_end: {
            text: 'The stranger sighs. "You do not understand. I will not help you." They walk away.',
            options: {
                'leave': 'past.tavern'
            }
        }
    },
    future: {
        intro: {
            text: 'The city is a symphony of chrome and neon. Towering skyscrapers pierce the clouds. Flying vehicles weave between the buildings. A hovering drone swivels to scan you. You duck into a crowded cyber-market. You also spot a discreet sign for a "Temporal Mechanics Lab" and a monolithic AI Tower in the distance.',
            options: {
                'market': 'future.cyber_market',
                'enter lab': 'future.tech_lab',
                'approach AI Tower': 'future.ai_tower',
                'leave': 'future.leave'
            }
        },
        tech_lab: {
            text: 'You enter the lab. Advanced equipment hums everywhere. A holographic terminal displays temporal equations.',
            options: {
                'use terminal': 'future.use_terminal',
                'craft': 'future.craft_menu',
                'take sonic resonator': 'future.take_resonator',
                'leave': 'future.intro'
            }
        },
        craft_menu: {
            text: 'The terminal is ready to "craft" items. You can try to "craft stabilizing agent" or "craft temporal stabilizer" if you have the materials.',
            options: { 'back': 'future.tech_lab' }
        },
        take_resonator: {
            text: 'You find a handheld "Sonic Resonator". It uses frequency resonance to vibrate molecular barriers. You take it.',
            options: {
                'leave': 'future.tech_lab'
            },
            onEnter: () => {
                if (!hasItem('Sonic Resonator')) {
                    inventory.push('Sonic Resonator');
                }
            }
        },
        use_terminal: {
            text: 'You place the Ancient CPU on the terminal. A blueprint for a "Temporal Stabilizer" appears. It needs: an Ancient CPU, a Stabilizing Agent, and Prehistoric Sap. The terminal flashes a warning: "High energy signature located in prehistoric era, near a large body of water."',
            options: {
                'leave': 'future.intro'
            }
        },
        cyber_market: {
            text: 'A vendor is selling "temporal dust" for an Ancient CPU. A data broker offers information. A shady dealer sells "Stealth Decoys".',
            options: {
                'buy temporal dust': 'future.buy_dust',
                'talk to data broker': 'future.data_broker',
                'buy decoy': 'future.buy_decoy',
                'leave': 'future.intro'
            }
        },
        buy_dust: {
            text: 'You trade the Ancient CPU for the Temporal Dust.',
            options: { 'leave': 'future.cyber_market' },
            onEnter: () => {
                if (hasItem('ancient cpu')) {
                    removeItem('ancient cpu');
                    inventory.push('temporal dust');
                }
            }
        },
        buy_decoy: {
            text: 'You buy a Stealth Decoy.',
            options: { 'leave': 'future.cyber_market' },
            onEnter: () => {
                inventory.push('Stealth Decoy');
            }
        },
        data_broker: {
            text: 'The broker offers a "data spike" for disrupting AI systems.',
            options: {
                'take data spike': 'future.data_spike',
                'leave': 'future.cyber_market'
            }
        },
        data_spike: {
            text: 'You take the data spike.',
            options: { 'leave': 'future.cyber_market' },
            onEnter: () => {
                if (!hasItem('data spike')) inventory.push('data spike');
            }
        },
        ai_tower: {
            text: 'You approach the AI tower. A holographic interface appears. "State your purpose."',
            options: {
                'use data spike': () => {
                    if (hasItem('data spike')) {
                        return 'future.hacking_gate_1';
                    }
                    return 'future.ai_tower_no_spike';
                },
                'leave': 'future.intro'
            }
        },
        ai_tower_no_spike: {
            text: "You don't have a data spike.",
            options: { 'back': 'future.ai_tower' }
        },
        hacking_gate_1: {
            text: 'GATE 1: Sequence Completion. "2, 3, 5, 7, 11, 13, ?" Enter the next prime.',
            puzzle: {
                answer: '17',
                successResponse: 'Gate 1 bypassed.',
                nextState: 'future.hacking_gate_2'
            }
        },
        hacking_gate_2: {
            text: 'GATE 2: Logic Deduction. "1, 1, 2, 3, 5, ?" Enter the next Fibonacci number.',
            puzzle: {
                answer: '8',
                successResponse: 'Gate 2 bypassed.',
                nextState: 'future.hacking_gate_3'
            }
        },
        hacking_gate_3: {
            text: 'GATE 3: The Final Key. "Enter the Temporal Constant found in the ancient records."',
            puzzle: {
                answer: '1.618',
                successResponse: 'Firewall collapsed! Accessing Core...',
                nextState: 'future.ai_core_puzzle'
            }
        },
        ai_core_puzzle: {
            text: 'Inside the core, you find the Temporal Core (Future) and a "temporal key". A log reads: "I am trying to save her. No matter the cost."',
            options: {
                'take items': 'future.items_acquired',
                'leave': 'future.intro'
            }
        },
        items_acquired: {
            text: 'You have the Future Core and the Temporal Key.',
            options: { 'leave': 'future.intro' },
            onEnter: () => {
                if (!hasItem('Temporal Core (Future)')) inventory.push('Temporal Core (Future)');
                if (!hasItem('temporal key')) inventory.push('temporal key');
                paradoxScore += 30;
            }
        },
        antagonist_encounter: {
            text: 'Dr. Thorne is waiting for you. "You think you are saving the world, but you are only ensuring its destruction. I will not let you interfere." He activates a device, sending you to a timeless void.',
            options: {
                'try to escape': 'core.antagonist_wins_ending'
            },
            onEnter: () => {
                paradoxScore += 20;
            }
        },
        leave: {
            text: 'You leave the city center and return to the Chronos Sphere.',
            options: {
                'return to sphere': 'core.sphere'
            }
        }
    }
};
