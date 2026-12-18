var locations = {
		resume_game: {
                description:"¿Continuar la partida anterior? (S/N)",
				on_enter:[
                        function() {
                            yes_no_flag = true;
							resume_flag = 2;
                        }
                ],                
        },
		start_game: {    
				on_enter:[
                        function() {
                            setup_any_key();
                            var msg = "Bienvenido a la aventura de texto INTERSTELLAR. Presioná una tecla para continuar y escribí <i>help</i> para saber cómo jugar. También podés escribir <i>ask PLEX about</i> para consultar sobre lo que encuentres durante la aventura. Para más información, consultá la ayuda en la barra superior.";
                            if (screen.width < 1024)
                            {
                                add_message(current_location, msg);
                            }
                            else
                            {
                                add_message(current_location, "<more>" + msg);
                            }
                        }
                ],		
				commands:[
                        Cmd(function(){				
							go_to("landing_pod_pre");
                        },[""],function(){ return true; }),
                ],
        },
        landing_pod_pre: {
                name:"Cubierta criogénica",
                transition:"Oscuridad. Y después, un siseo...<br><br>La tapa de tu cápsula criogénica se abre. El agua que te protegía de la radiación cósmica galáctica recibida durante el viaje por el universo se escurre.<br><br>Recuperás la conciencia, pero te sobresaltás al descubrir que estás encerrado en una funda plástica. Encontrás el cierre interior y lo abrís de un tirón.<br><br>El agua que quedó en tu boca provoca una arcada. Te incorporás y tosés, tratando de no ahogarte, pero el movimiento repentino hace que te hundas más en el gel de la cápsula. Sin poder orientarte, recordás tu entrenamiento y <i>relajate</i>.",
                description:"Te hundís de nuevo en un gel blando. Tus ojos todavía se están acostumbrando y no podés ver lo que te rodea.",
				on_enter:[
					function(){
						add_message_brown(current_location, "Escribí un comando. Desde la cápsula podés usar \"relax\" o \"look\". Escribí \"help\" para ver más comandos.");
					},
				],
				commands:[
                        Cmd(function()
						{
                            go_to("landing_pod");
                        },["relax"],function(){ return true; }),
                        Cmd(function()
						{
							add_message(current_location, "Tu entrenamiento te indica que el cuerpo se va a extender y flotar hacia la superficie si usás <i>relax</i>.");
                        },[""],function(){ return true; }),
                ],
        },
        landing_pod: {
                transition:"You take a deep breath and lean back, letting your legs swing over the edge of the cryo bed. In your exhausted state, this gives you just enough leverage to roll out of the cryo bed and stand up.<br><br>Your eyesight is blurred, but you can tell you are in a room awash with fluorescent light. <br><br>PLEX>> \"Good morning, Doctor.\"<br><br><more>For a brief moment you get excited because the voice sounds so human.<br><br>You slowly come to your senses, and continue listening.<br><br>PLEX>> \"I'm glad you are awake. The landing was rough, but you are alive.\"<br><br>Through the blurriness you can make out a gunmetal gray rectangle. Clearly not human. It's PLEX. Your robot companion on this journey. Your only companion on this journey.<br><br>You breathe deeply and massage your throbbing head.  The cool, humidified air being re-circulated by the environmental control system goosebumps your skin.  You begin to move your limbs- partly to warm yourself up, but mostly to stretch out the dull aches you feel from lying inert for an extended period of time. <br><br>Space travel does not do a body good.<br><br>Standing next to the cryo, you realize that you are shivering cold and famished.<br><more>",
                description:"Estás en la cubierta criogénica de tu cápsula de aterrizaje. Te reís de la ironía de salir de un encierro parecido a un ataúd para descubrir que ahora estás dentro de otro un poco más grande, al que vas a llamar hogar. El ambiente estéril parece una mezcla de laboratorio médico y contenedor de carga. Podés ir al norte o al sur.",
                short_description:"Te inclinás sobre la cama criogénica cerrada y hacés un diagnóstico rápido del sistema para asegurarte de que todo funcione cuando lo necesites. Podés ir al norte o al sur.",
                objects:[
                        "food",
                        "blanket",
                ],
				settings:true,
                commands:[
                        Cmd(function()
						{
							if (objects.food.consume_count == 0 || objects.blanket.consume_count == 0)
							{
								add_message(current_location, "Probás mover las piernas con cuidado y descubrís que estás demasiado débil para ir a cualquier parte. Antes de moverte por la cápsula tenés que atender tus necesidades básicas.");
								
								if (objects.food.consume_count == 0 && objects.blanket.consume_count == 0)
									add_message(current_location, "Tenés hambre y estás temblando de frío.");
								else if (objects.food.consume_count == 0)
									add_message(current_location, "Tenés hambre.");
								
								return;
							}							
                            go_to("ControlConsole");
                        },["go north"],function(){ return true; }),
                        Cmd(function()
						{
							if (objects.food.consume_count == 0 || objects.blanket.consume_count == 0)
							{
								add_message(current_location, "Testing your legs gingerly, you realize you are too weak to go anywhere. You will need to take care of your bodily needs before moving around the Cápsula de aterrizaje.");
								
								if (objects.food.consume_count == 0 && objects.blanket.consume_count == 0)
									add_message(current_location, "You are hungry and shivering.");
								else if (objects.food.consume_count == 0)
									add_message(current_location, "You are hungry.");
								
								return;
							}	
                            go_to("Esclusa");
                        },["go south"],function(){ return true; }),
                ],
        },
        ControlConsole: {
                name:"Consola de control",
                description:"Te acercás a la computadora y sacás el asiento retráctil guardado debajo de la consola. Te sentás frente a los monitores e iniciás sesión. Desde acá podés usar nav (navegación), chrono (cronómetro), sensors (sensores) y coms (comunicaciones). La salida está al sur.",
                short_description:"Estás sentado frente a la consola de control de la cápsula. La salida está al sur.",
                objects:[
                        "console1",
                        "console2",
                        "console3",
                        "communications",
                ],
				settings:true,
                commands:[
                        Cmd(function()
						{
							if (objects.console3.consume_count == 0) 
							{
								add_message(current_location, "No sabés si es tu curiosidad científica o tu sentido del deber hacia la humanidad, pero decidís quedarte en tu puesto hasta examinar todos los sistemas necesarios.<br><br>");
								return;
							}
                            go_to("landing_pod");
                        },["go south"],function(){ return true; }),
                ],
        },
        Esclusa: {
                name:"Esclusa",
                transition:"You turn your attention towards the airlock.  You're keen to get going, but before you can, PLEX steps in front of you. <br><br>PLEX>> \"Doctor, before we set out, I must inform you of a pressing situation. When you awoke from Cryo-Sleep, you might remember me mentioning that we experienced a rough landing.\"<br><br>\"Yes, I remember it, alright.\"<br><br>PLEX>> \"Unfortunately, the impact with the ground outside caused catastrophic damage to the Cápsula de aterrizaje's oxygen-generator.\"<br><br>This staggers you. Like on the old International Space Station, the Pod's oxygen generators use electrolysis to send an electric current through water to produce 02 and Hydrogen gas.  The Hydrogen is vented while the oxygen is re-circulated.<br><br>\"Why didn't you inform me the moment I woke up?\"<br><br><more>PLEX>> \"Emerging from Cryo-Sleep is a stressful transition as it is. I wanted to avoid the onset of a debilitating stream of panic that could trigger a nervous breakdown.\"<br><br>\"Well, what the hell do you think I am feeling now!?\"<br><br>If PLEX had a neck, you'd strangle it. But since PLEX doesn't, you contain your anger and compose yourself.<br><br>\"How much oxygen do I have left?\"<br><br>PLEX>> \"We're on the last of our pressurized air. But we have a month's worth of chlorate candles that can feed the solid fuel oxygen generator. You can extend that period using Cryo-Sleep. But, the lack of oxygen resources will prohibit you from launching any major expeditions around the planet. You simply won't have the oxygen to keep you alive in your space suit.\"<br><br>You know exactly what PLEX is telling you. \"So basically, if this planet is habitable, we've got to find the supporting data now and send it back to Earth.  That will buy me the greatest amount of time to survive the wait to be rescued. If they even launch a rescue mission.\"<br><br>PLEX>> \"A rescue and retrieval mission has always been part of Professor Brand's plan.\"<br><br>You don't let yourself dwell on Professor Brand's plan. Right now you're only focused on planting those probes as quickly as possible so you can get back to the comm system to signal the green light for the rescue mission before to much time has passed back home. If the conditions are right, of course. The data the probes collect will ultimately determine whether you are worthy of a rescue at all. <br><br>",
                description:"Estás en la esclusa de aire de la cápsula. Podés entrar al resto de la nave hacia el norte o salir de la nave hacia el sur.",
                short_description:"Estás en la esclusa. Podés ir al norte o al sur.",
                objects:[
                        "space_suit",
                        "oxygen",
                ],
				settings:true,
				commands:[
                        Cmd(function()
						{
                            if (objects.probe.count == 0)
                                go_to("ShipExteriorEarthquake");
                            else
                                go_to("landing_pod");
                        },["go north"],function(){ return true; }),
                        Cmd(function()
						{
                            if (!objects.space_suit.consumed)
                            {
								if (objects.space_suit.consume_count < 3)
								{
									objects.space_suit.consume_count++;
                                add_message(current_location, "Tenés que ponerte el traje espacial antes de salir de la cápsula.");
								}
								else
								{
									go_to("dead_room");
									insert_message(current_location, "You yank down on hatch lever, decompressing the pod and opening the airlock. Your sinuses and ears pop. The very second light streams through the widening gap in the air lock your brain tells you this was a bad idea. But that message quickly gets distorted as hypoxia and acidosis set in. You do your best to try to pull the hatch lever up to close the airlock door, but your body becomes paralysed.  Your saliva boils away. Your tears boil away. The moisture on your skin boils away. Meanwhile, the heartbeat jackhammering in your chest slows and slows and slows.  You open your mouth to breathe but there's nothing to inhale.  You crumple down to your knees and get a last look at the world outside before you fall to the floor, dead.");
								}								
								return;
                            }
							
                            //if (!objects.oxygen.started)
                            //{								
							//    add_message(current_location, "You need to take oxygen first.");
                            //    return;
                            //}
							if (objects.console3.consume_count == 0)
							{
								add_message(current_location, "Ansioso por ver qué te espera afuera, cruzás la esclusa y agarrás la palanca de la compuerta. Pero antes de que puedas tirar de ella, PLEX interviene.<br><br>PLEX>> \"No conviene salir a ciegas, doctor. Deberías analizar los datos que la computadora registró desde el lanzamiento hasta el ingreso.\"<br><br>PLEX tiene razón. Tenés que examinar los datos de los sensores.");
								return;
							}
							
							objects.oxygen.started = true;
                            go_to("ShipExterior");
                        },["go south"],function(){ return true; }),
                ],
        },
        ShipExterior: {
                name:"Exterior de la nave",
				transition:"PLEX opens the hatch of the Cápsula de aterrizaje. A powerful gust of wind blows in, knocking you back a step.  You glimpse outside. <br><br>What sky you can see is red. <br><br>What ground you can see is brown and black. <br><br>Is it day or is it night?  Is this home or is this hell?<br><br>You grab the Lazarus flag and follow PLEX out of the Pod, stepping onto the surface of your new world.<br><br> Your boots land firmly on what looks like black shale. You want to plant the Lazarus flag, but when you slam down the pole, it fails to penetrate the rock.  You settle with placing the flag carefully on the ground and then take in your surroundings.<br><br> The sky above you is populated with thick, gray, slow-moving stratocumulus clouds. Behind them menaces a large red sphere that is your new sun. Given its size, if you were any closer to it, this planet would be toast. <br><br> You think for a moment what makes a planet habitable.  You know there are several variables, but since you already found solid land, your next hope is to find liquid water. And if you're lucky that water will contain organisms like cyanobacteria, which, through the process of photosynthesis, would give this world breathable air.<br><br> As you continue to survey the area, there are no signs of life. And zero sign of any body of water. If it's there, you'll have to go out and find it. <br><br> You think back to your training. Dr. Mann was always honest.   Although each of the Lazarus Astronauts had a great deal of experience in their respective fields, Mann insisted that we fully understand that our knowledge wouldn't prepare us for what we were up against. These alien planets would be dangerous, unpredictable, and unforgiving. We would be slaves to their environments. There would be no easy way through or any do-overs. If a mishap occurred, you would die. If a bad call was made, you would die.  If you survived at all, it would simply be dumb luck.<br><br> As with every great explorer, though, your primary objective wasn't to survive.  Your objective was to push as far as you could- past the peril, past the barriers, past the improbability - and blaze a trail for all those following you so they could learn from your discoveries even though those discoveries may have killed you.<br><br> You feel ready. You feel exhilarated.  You feel heroic.<br><br> PLEX opens a container holding the various data probes.<br><br>PLEX>> \"We'll need to do this one at a time. We'll need to place the probes at the best location in each area. In order to get significant enough data, we need to retrieve at least three out of the four probes, so you have to make sure to select the best window at each location we get to.\"",
                description:"Estás afuera de la cápsula de aterrizaje, convertida ahora en un campamento improvisado con el equipo descargado por PLEX. Hay vistas abiertas hacia el oeste, sur, este y norte. También podés entrar a la esclusa para volver a la cápsula.",
				short_description:"Llegaste al exterior de la cápsula. Podés ir en cualquier dirección o entrar a la esclusa para regresar.",
                objects:[
                        "bino",
                ],
				settings:true,
                on_enter:[
                        function() {
                            save_game(2); // checkpoint
                        }
                ],
                on_exit: function(){						
                        if (in_array(inventory,"bino"))
                        {
							drop_object("bino",locations.ShipExterior);
                            insert_message(current_location, "Dejás los binoculares en su lugar antes de continuar.");
                        }
						if (objects.probe.curr_dir == 4)
							return;
                        insert_message(current_location, "PLEX despliega dos de sus brazos y toma una de las sondas.<br><br>PLEX>> \"Doctor, no tengo sensores externos. Si queremos completar la misión, vas a necesitar estas sondas para recoger los datos del planeta.\"");
                },
                commands:[
						Cmd(function()
						{
							// turn off use oxygen when entering the ship
							objects.oxygen.started = false;
							go_to("Esclusa");
                        },["back","enter"],function(){ return true; }),
                        Cmd(function()
						{
                            if (objects.probe.location_n)
                            {
								add_message(current_location, "Ya plantaste una sonda allí.");
								return;
                            }
							if (!objects.bino.north_examined)
							{
								add_message(current_location, "Primero tenés que examinar la salida norte.");
								return;
							}                            												
                            objects.probe.curr_dir = 0;
							objects.probe.probe_planted = false;
                            go_to("CanyonMaze");
							locations.ShipExterior.on_exit();	
                        },["go north"],function(){ return true; }),
                        Cmd(function()
						{
                            if (objects.probe.location_s)
                            {
								add_message(current_location, "Ya plantaste una sonda allí.");
								return;
                            }
							if (!objects.bino.south_examined)
							{
								add_message(current_location, "Primero tenés que examinar la salida sur.");
								return;
							}                            							
                            objects.probe.curr_dir = 1;
							objects.probe.probe_planted = false;
                            go_to("Riverbed");
							locations.ShipExterior.on_exit();	
                        },["go south"],function(){ return true; }),
                        Cmd(function()
						{
                            if (objects.probe.location_w)
                            {
								add_message(current_location, "Ya plantaste una sonda allí.");
								return;
                            }
							if (!objects.bino.west_examined)
							{
								add_message(current_location, "Primero tenés que examinar la salida oeste.");
								return;
							}                            							
                            objects.probe.curr_dir = 3;
							objects.probe.probe_planted = false;
                            go_to("Mudflats");
							locations.ShipExterior.on_exit();	
                        },["go west"],function(){ return true; }),
                        Cmd(function()
						{
                            if (objects.probe.location_e)
                            {
								add_message(current_location, "Ya plantaste una sonda allí.");
								return;
                            }
							if (!objects.bino.east_examined)
							{
								add_message(current_location, "Primero tenés que examinar la salida este.");
								return;
							}                            							
                            objects.probe.curr_dir = 2;
							objects.probe.probe_planted = false;
                            go_to("BasaltFormations");
							locations.ShipExterior.on_exit();	
                        },["go east"],function(){ return true; }),
                        Cmd(function()
						{
                            if (objects.probe.count == 0)
                            {
                                add_message(current_location, "Todas las sondas fueron plantadas.");
                                return;
                            }
                            if (objects.probe.curr_dir < 4)
                            {
                                add_message(current_location, "Recogiste una sonda.");
                                objects.probe.curr_dir = 4;
                            }
                            else
                            {
                                add_message(current_location, "Ya tenés una sonda.");
                                return;
                            }
                        },["pick up probe", "grab probe", "take probe"],function(){ return true; }),
               ],
        },
        Riverbed: {
                name:"Parte superior del barranco",
                objects:[
                        "probe",
                ],
				transition:"You grab the probe and turn south, heading toward the edge of the cliff.<br><br>The geographical layout of the area is divided by large rifts in the ground. These gaping ravines make you wonder whether a river once snaked through this location.  You arrive at the top of the precipice which drops steeply into the massive ravine below.<br><br>A gust of wind whistles through the ravine.  You look down and watch a cloud of dust get swept towards the cliff wall. The moment it hits, it creates a powerful updraft that knocks you off balance. For a moment you teeter on the edge of the cliff, fighting to keep balance. Just before you're about the fall, the wind dies, allowing you to stabilize yourself.  Close call. ",
                description:"Al borde del acantilado, mirás hacia abajo. Hay unos mil metros desde la cima hasta el fondo. No tenés equipo de descenso ni paracaídas. La única forma de bajar es saltar y usar los propulsores de los codos para frenar la caída. Si los disparás demasiado, te quedarás sin combustible; si esperás demasiado, vas a estrellarte contra el fondo. Calculás que deberías moverte a menos de 10 metros por segundo para sobrevivir. Volar por un agujero de gusano en busca de un planeta nuevo ya parecía una locura. Esto es demencial. El corazón te golpea el pecho y las piernas te tiemblan. Podés plantar la sonda donde estás o... saltar.",
				short_description:"Estás en la cima de un barranco. Podés volver al norte o saltar hacia abajo.",
                settings:true,
				commands:[
                        Go("north", "ShipExterior"),
                        Go("south", "Meters1000"),
                        Cmd(function()
						{
                            go_to("Meters1000");
                        },["go down", "jump"],function(){ return true; }),
                ],
        },
        Mudflats: {
                name:"Llanura de barro",
                objects:[
				        "large_rock",
                        "medium_rock",
                        "small_rock",
                        "probe",
                ],
				transition:"You grab the probe and start marching west. As you get closer to the mudflat, you make the startling discovery that it is not dry. There is liquid mixed in with the sediment. It's likely water, but where that water is coming from is another question.<br><br>Way off in the distance, you spot a geyser of mud jet up into the sky. This isn't a coastal wetland.  You're standing in the middle of a mud volcano in which slurries of gas, liquid, and fine-grained rock are being blasted up from deep inside the planet like magma out of a volcano.<br><br>To astrobiologists, this mudflat would be considered a biosignature- if microbial life exists in the subsurface of this planet it would have been brought to the surface by the mud. Planting the probe on the distant shoal will give you the data you'll need to get a better picture of what is going on here.",
                description:"You reach the outer edge of the flat and spy an area for you to plant the probe farther to the west.  The mud is too deep to cross on foot, but it is not too far across to what looks like dry, solid ground.<br><br>You could simply plant the probe where you are standing and return to the east, or try and find a way across the mud to the west.",
                short_description:"Extremo este de la llanura de barro. Podés ir al este o al oeste.",
				describe_rocks: function(location){
                        if (objects.large_rock.location == location)
                        {
                            add_message(current_location, "Ves un meteorito en el barro que permitiría avanzar hacia el oeste.");
                            return;
                        }
                        if (objects.medium_rock.location == location)
                        {
                            add_message(current_location, "Otro meteorito en el barro te permite avanzar más hacia el oeste.");
                            return;
                        }
                        if (objects.small_rock.location == location)
                        {
                            add_message(current_location, "Un último meteorito te separa de la orilla del lodazal, al oeste.");
                            return;
                        }
                },
				custom_look: function(){
                        locations.Mudflats.describe_rocks(locations.Mudflats);
                },
				init_variables: function(){
    					go_to("dead_room");
						insert_message(current_location, "The weight of your body and the heavier meteorite in your hands causes your temporary platform to topple.  <br><br>In the distance, PLEX watches as you helplFessly plunge through the mud. Your voice explodes over the Comms link, frantically pleading for help. But your screams turn into gurgles as your visor cracks open and mud floods into your helmet. <br><br>");
						reinit_object("large_rock");
						reinit_object("medium_rock");
						reinit_object("small_rock");
                },
                commands:[
                        Go("east", "ShipExterior"),
						Cmd(function()
						{
							if ((objects.large_rock.location != current_location) && (objects.medium_rock.location != current_location) && (objects.small_rock.location != current_location))
							{
								add_message(current_location, "No tenés idea de qué tan profundo es el barro en esa dirección. Para evitar hundirte y asfixiarte, primero vas a tener que tirar algo que sirva de apoyo.");
								return;
							}
                            go_to("RockPuzzle1");
                        },["go west"],function(){ return true; }),
                ],
        },

        Meters1000: {
                name:"1000 metros",
                transition:"Cerrás los ojos para pensar. Sólo se vive una vez, ¿no? Una sonrisa te cruza la cara.<br><br>Apoyás la sonda contra el pecho, con las boquillas de los propulsores de los codos apuntando hacia el suelo. Le ordenás a PLEX que vaya anunciando los metros mientras caés. Vas a tener que elegir el momento correcto para disparar los propulsores.<br><br>Flexionás las rodillas temblorosas y SALTÁS...",
                description:"Estás en caída libre, a 1000 metros del fondo del barranco.",
                objects:[
                        "power_pack",
                ],
                on_enter:[
                        function() {
							objects.power_pack.next_level = "Meters900";
                        }
                ],
        },
        Meters900: {
                name:"900 metros",
                description:"Estás en caída libre, a 900 metros del fondo del barranco.",
                objects:[
                        "power_pack",
                ],
                on_enter:[
                        function() {
							objects.power_pack.next_level = "Meters800";
                        }
                ],
        },
        Meters800: {
                name:"800 metros",
                description:"Estás en caída libre, a 800 metros del fondo del barranco.",
                objects:[
                        "power_pack",
                ],
                on_enter:[
                        function() {
							objects.power_pack.next_level = "Meters700";
                        }
                ],
        },
        Meters700: {
                name:"700 metros",
                description:"Estás en caída libre, a 700 metros del fondo del barranco.",
                objects:[
                        "power_pack",
                ],
                on_enter:[
                        function() {
							objects.power_pack.next_level = "Meters600";
                        }
                ],
        },
        Meters600: {
                name:"600 metros",
                description:"Estás en caída libre, a 600 metros del fondo del barranco.",
                objects:[
                        "power_pack",
                ],
                on_enter:[
                        function() {
							objects.power_pack.next_level = "Meters500";
                        }
                ],
        },
        Meters500: {
                name:"500 metros",
                description:"Estás en caída libre, a 500 metros del fondo del barranco.",
                objects:[
                        "power_pack",
                ],
                on_enter:[
                        function() {
							objects.power_pack.next_level = "Meters400";
                        }
                ],
        },
        Meters400: {
                name:"400 metros",
                description:"Estás en caída libre, a 400 metros del fondo del barranco.",
                objects:[
                        "power_pack",
                ],
                on_enter:[
                        function() {
							objects.power_pack.next_level = "Meters300";
                        }
                ],
        },
        Meters300: {
                name:"300 metros",
                description:"Estás en caída libre, a 300 metros del fondo del barranco.",
                objects:[
                        "power_pack",
                ],
                on_enter:[
                        function() {
							objects.power_pack.next_level = "Meters200";
                        }
                ],
        },
        Meters200: {
                name:"200 metros",
                description:"Estás en caída libre, a 200 metros del fondo del barranco.",
                objects:[
                        "power_pack",
                ],
                on_enter:[
                        function() {
							objects.power_pack.next_level = "Meters100";
                        }
                ],
        },
        Meters100: {
                name:"100 metros",
                description:"Estás en caída libre, a 100 metros del fondo del barranco.",
                objects:[
                        "power_pack",
                ],
                on_enter:[
                        function() {
							objects.power_pack.next_level = "CanyonFloor";
                        }
                ],
        },
        CanyonFloor: {
                name:"Fondo del cañón",
                objects:[
                        "probe",
                ],
                short_description:"Estás en el fondo del barranco.",
				settings:true,
                on_enter:[
                        function() {
						    if (objects.power_pack.velocity <= 10)
							{
								insert_message_plex(current_location, "Your elbow jets fire.  You feel as though a large, invisible cloud has formed underneath you, cushioning your fall.  Your feet touch down and the rest of your body softly follows. What a ride!<br><br>PLEX>> <plex>","\"Time to climb. We should probably get a move on.\"","\"Dear God! What's that grayish humanoid being behind you?!\"<br><br>Horrified, you spin around, but find nothing.<br><br>PLEX>> \"Made you look.\"","\"If and when you survive all the ways this planet will kill you, you'll still have prolonged social isolation to look forward to.\"");
								add_message(current_location, "Estás en el fondo de un barranco de mil metros. Tus instintos te dicen que es un lugar ideal para recoger datos.<br><br>Desde abajo distinguís una serie de salientes y puntos de apoyo en la pared. Va a ser difícil, pero para salir vas a tener que subir.");
							}
							else
							{
								reinit_object("power_pack");
								objects.power_pack.velocity = 0;
								objects.power_pack.fuel = 7;
								go_to("dead_room");
								insert_message(current_location, "Your jets fire off, but the ground continues to rush up toward you. It's not going to stop! You hold your breath as you're about to...<br><br> Darkness. No pain. <br><br> You tried your hardest.");
							}
                        }
                ],
                commands:[
                        Go("up", "Riverbed"),
                        Go("climb", "Riverbed"),
						Go("climb up", "Riverbed"),
//                        Go("fire jets", "Riverbed"),
                ],
        },
        
        BasaltFormations: {
                name:"Formaciones de basalto",
				transition:"You trek east and find yourself in front of a vast and strange-looking landscape of black, interlocking, hexagonal basalt columns. The jointing of the extrusive igneous rock was most likely formed by the contraction of cooling lava sometime ago.<br><br> But the rocks are nowhere near cold.<br><br> As you look closer, you realize there is steam coming up from the joints of the columns.  There are also multiple massive columns of flat, sheer basalt pillars rising up from the ground. <br><br>You feel that the probe won't gather optimal data at the base of these massive structures, but contemplate the value of placing it here against the dangers of ascending the pillars.",
                description:"Las columnas de basalto se elevan sobre vos. Podés escalarlas hacia arriba o volver a la cápsula de aterrizaje por el oeste.",
                short_description:"Estás en la base de las columnas de basalto. Podés ir al oeste o trepar.",
                objects:[
                        "probe",
                ],
                on_enter:[
                        function() {
                            objects.gloves.steps = 0;
                        }
                ],
                commands:[
                        Go("west", "ShipExterior"),
						Go("up", "BasaltRidge1_6"),
                        Go("climb", "BasaltRidge1_6"),	
						Go("climb up", "BasaltRidge1_6"),							
               ],
        },

        BasaltRidge1_1: {
                name:"Primera columna de basalto",
                description:"Resbalaste casi hasta la mitad de la columna cuando notás un pequeño saliente a la derecha.",
				short_description:"Estás casi a mitad de la columna. Tenés que frenar la caída de alguna manera.",
                commands:[
                        Go("right", "BasaltBase2"),
                        Cmd(function(){
                            if (objects.gloves.do_step(1))
                              go_to("BasaltFormations");
                        },[""],function(){ return true; }),
                ],
        },
        
        BasaltRidge1_2: {
                name:"Primera columna de basalto",
                description:"Seguís deslizándote, tratando de no pensar en la caída hasta el suelo si resbalás.",
				short_description:"Deslizándote por la primera columna de basalto. Tenés que frenar la caída de alguna manera.",
                commands:[
                        Cmd(function(){
                            if (objects.gloves.do_step(1))
                              go_to("BasaltRidge1_1");
                        },[""],function(){ return true; }),
                ],
        },
        
        BasaltRidge1_3: {
                name:"Primera columna de basalto",
                description:"Mientras seguís deslizándote por la columna, notás un saliente a la izquierda donde podrías apoyarte.",
				short_description:"Deslizándote por la primera columna de basalto. Tenés que frenar la caída de alguna manera.",
                commands:[
                       Go("left", "BasaltLedge1_3"),
                       Cmd(function(){
                            if (objects.gloves.do_step(1))
                              go_to("BasaltRidge1_2");
                        },[""],function(){ return true; }),
                ],
        },
        
        BasaltRidge1_4: {
                name:"Primera columna de basalto",
                description:"Cuando empezás a ganar velocidad, notás un saliente a la izquierda donde podrías apoyarte.",
				short_description:"Deslizándote por la primera columna de basalto. Tenés que frenar la caída de alguna manera.",
                commands:[
                        Go("left", "BasaltLedge1_4"),
                        Cmd(function(){
                            if (objects.gloves.do_step(1))
                            {
                                objects.ledge.init();
                                go_to("BasaltRidge1_3");
                            }
                        },[""],function(){ return true; }),
                ],
        },
        
        BasaltRidge1_5: {
               transition:"Nothing you do keeps you from sliding down the pillar.",
               name:"Primera columna de basalto",
                description:"Te deslizás desde la cima de la primera columna de basalto. Tenés que frenar la caída de alguna manera.",
				short_description:"Deslizándote por la primera columna de basalto. Tenés que frenar la caída de alguna manera.",
                commands:[
                        Cmd(function(){
                            if (objects.gloves.do_step(1))
                            {
                                objects.ledge.init();
                                go_to("BasaltRidge1_4");
                            }
                        },[""],function(){ return true; }),
                ],
        },
        
        BasaltRidge1_6: {
                transition:"You attempt to scramble to the top of the pillar, but the flat, slick surface makes it impossible to completely ascend.  To make things worse, the heat of the pillar is beginning to affect your gloves as you start to slide backwards.  You need to find a platform or crevice of some sort to break your fall.",
                name:"Primera columna de basalto",
                description:"Estás casi en la cima de la primera columna de basalto, pero empezás a deslizarte hacia abajo. Tenés que frenar la caída de alguna manera.",
				short_description:"You are almost at the top of the first basalt pillar, sliding backwards. Tenés que frenar la caída de alguna manera.",
                commands:[
                        Cmd(function(){
                            if (objects.gloves.do_step(1))
                              go_to("BasaltRidge1_5");
                        },[""],function(){ return true; }),
                ],
        },
 
        BasaltLedge1_4: {
                transition:"You shove over to the left and stop your downward motion and move to a reasonably flat ledge.  Whether or not it is reasonably sturdy, you are about to find out.",
                name:"Saliente de la columna",
                description:"Estás haciendo equilibrio sobre un saliente. Podés esperar para que se enfríen los guantes o moverte a la derecha, de regreso al saliente descendente.",
				short_description:"Saliente de la columna.",
                objects:[
                        "ledge",
                ],
                on_enter:[
                        function() {
                            objects.ledge.init_message();
                        }
                ],
                commands:[
                        Go("right", "BasaltRidge1_4"),
                ],
        },
 
        BasaltLedge1_3: {
                transition:"You shove over to the left and stop your downward motion and move to a reasonably flat ledge.  Whether or not it is reasonably sturdy, you are about to find out.",
                name:"Saliente de la columna",
                description:"Estás haciendo equilibrio sobre un saliente. Podés esperar para que se enfríen los guantes o moverte a la derecha, de regreso al saliente descendente.",
				short_description:"Saliente de la columna.",
                objects:[
                        "ledge",
                ],
                on_enter:[
                        function() {
                            objects.ledge.init_message();
                        }
                ],
                commands:[
                        Go("right", "BasaltRidge1_3"),
                ],
        },

        BasaltBase2: {
                name:"Base de la segunda columna",
                transition:"You make the leap to the right and land on a firm ledge. Peering around the formation, you realize you can step over into a small clearing where another giant pillar thrusts up towards the very top of the formation.  Excellent. While the first pillar was too tall, you get a sense you can reach the top of this one.",
                description:"You find yourself at the base of a second basalt pillar.  You can return to the first pillar to the left, or once again sprint up.",
                short_description:"Estás en la base de la segunda columna de basalto.",
                objects:[
                        "probe",
                ],
                on_enter:[
                        function() {
                            objects.gloves.steps = 0;
                        }
                ],
                commands:[
                        Go("up", "BasaltRidge2_6"),
						Go("climb", "BasaltRidge2_6"),
						Go("climb up", "BasaltRidge2_6"),
                        Go("left", "BasaltRidge1_1"),
               ],
        },

        BasaltRidge2_1: {
                name:"Segunda columna de basalto",
                description:"You are still high on the second pillar, but picking up speed as you slide down. Out of the corner of your eye, you spot a ledge off to the right.",
				short_description:"Deslizándote por la segunda columna de basalto. Tenés que encontrar la forma de frenar la caída.",
                commands:[
                        Go("right", "BasaltBase3"),
                        Cmd(function(){
                            if (objects.gloves.do_step(1))
                              go_to("BasaltBase2");
                        },[""],function(){ return true; }),
                ],
        },
        
        BasaltRidge2_2: {
                name:"Segunda columna de basalto",
                description:"Seguís deslizándote por la columna.",
				short_description:"Deslizándote por la segunda columna de basalto. Tenés que encontrar la forma de frenar la caída.",
                commands:[
                       Cmd(function(){
                            if (objects.gloves.do_step(1))
                              go_to("BasaltRidge2_1");
                        },[""],function(){ return true; }),
                ],
        },
        
        BasaltRidge2_3: {
                name:"Segunda columna de basalto",
                description:"As you continue to slide down, you notice a ledge you can stand on to your left.",
				short_description:"Deslizándote por la segunda columna de basalto. Tenés que encontrar la forma de frenar la caída.",
                commands:[
                       Go("left", "BasaltLedge2_3"),
                       Cmd(function(){
                            if (objects.gloves.do_step(1))
                              go_to("BasaltRidge2_2");
                        },[""],function(){ return true; }),
                ],
        },
        
        BasaltRidge2_4: {
                name:"Segunda columna de basalto",
                description:"Seguís deslizándote por la columna.",
				short_description:"Deslizándote por la segunda columna de basalto. Tenés que encontrar la forma de frenar la caída.",
                commands:[
                        Cmd(function(){
                            if (objects.gloves.do_step(1))
                            {
                                objects.ledge.init();
                                go_to("BasaltRidge2_3");
                            }
                        },[""],function(){ return true; }),
                ],
        },
        
        BasaltRidge2_5: {
               transition:"Nothing you do keeps you from sliding down the pillar.",
               name:"Segunda columna de basalto",
                description:"Te deslizás desde la cima de la segunda columna de basalto. Tenés que encontrar la forma de frenar la caída.",
				short_description:"Sliding down from the top of the second basalt pillar. You need to find a way to break your fall.",
                commands:[
                        Cmd(function(){
                            if (objects.gloves.do_step(1))
                              go_to("BasaltRidge2_4");
                        },[""],function(){ return true; }),
                ],
        },
        
        BasaltRidge2_6: {
                transition:"You give it all you have and sprint towards the top of the pillar, but don't quite make it before you once again find yourself sliding back down.",
                name:"Segunda columna de basalto",
                description:"You are near the top of the second basalt pillar, starting to slide back down. You need to find a way to break your fall.",
				short_description:"Te deslizás desde la cima de la segunda columna de basalto. Tenés que encontrar la forma de frenar la caída.",
                commands:[
                        Cmd(function(){
                            if (objects.gloves.do_step(1))
                              go_to("BasaltRidge2_5");
                        },[""],function(){ return true; }),
                ],
        },
 
        BasaltLedge2_3: {
                transition:"You shove over to the left again.  You take a moment on the ledge to let your gloves cool. In the meantime, you pull your arms wide to give yourself a much needed stretch. Just you do, you feel a jolt beneath your feet. Glancing down, you watch as the rock underneath you begins to fracture and pull apart. In a matter of milliseconds, the front of the ledge breaks away. Instinctually, you step back and thrust your weight onto your back foot while the front foot that was on the ledge now dangles in mid-air. You flail arms, desperate to find your balance. And after a harrowing moment, you're able to steady yourself. If you were able to wipe sweat off your brow, you would.",
                name:"Saliente de la columna",
                description:"Estás haciendo equilibrio sobre un saliente. Podés esperar para que se enfríen los guantes o moverte a la derecha, de regreso al saliente descendente.",
				short_description:"Saliente de la columna.",
                objects:[
                        "ledge",
                ],
                on_enter:[
                        function() {
                            objects.ledge.init_message();
                        }
                ],
                commands:[
                        Go("right", "BasaltRidge2_3"),
                ],
        },
 
        BasaltBase3: {
                name:"Base de la tercera columna",
                transition:"You make the leap to the right and land on a solid ledge. You are able to squeeze between the rocks and find yourself in a large clearing, high up on the formation.",
                description:"A few smaller pillars continue to stretch upwards from here.  Based on exposure to the plain and the sky, this looks like an ideal place to plant a probe. You can return to the second pillar to the left.",
                short_description:"You in a clearing near the top of the basalt formation. You can go left.",
                objects:[
                        "probe",
                ],
                on_enter:[
                        function() {
                            objects.gloves.steps = 0;
                        }
                ],
                commands:[
                        Go("left", "BasaltRidge2_1"),
               ],
        },
 
        Lodazal1: {
                name:"Lodazal",
				transition:"You set off through the sludge. With every step, your feet sink deeper and deeper into the mud, causing you to exert a great deal of energy as well as air.",
//              short_description:"Lodazal",
				commands:[
						Cmd(function(){
							locations.SouthBank.mudpool_end();
						},["relax","lie down","float"],function(){ return true; }),
                        Cmd(function(){
                            go_to("Lodazal2");
                        },[""],function(){ return true; }),
               ],
        },
        Lodazal2: {
                name:"Lodazal",
				transition:"Exhausted, you stop to catch your breath. And before you know it, you're up to your thighs in mud.",
//              short_description:"Lodazal",
                commands:[
						Cmd(function(){
							locations.SouthBank.mudpool_end();
						},["relax","lie down","float"],function(){ return true; }),
                        Cmd(function(){
                            go_to("Lodazal3");
                        },[""],function(){ return true; }),
               ],
        },
        Lodazal3: {
                name:"Lodazal",
                transition:"You do your best to wriggle yourself free, but all you do is sink deeper and deeper until the mud is up past your waist.",
//				short_description:"Lodazal",
                commands:[
						Cmd(function(){
							locations.SouthBank.mudpool_end();
						},["relax","lie down","float"],function(){ return true; }),
                        Cmd(function(){
                            go_to("Lodazal4");
                        },[""],function(){ return true; }),
               ],
        },
        Lodazal4: {
                name:"Lodazal",
                transition:"\"What do I do? What do I do?!\"  You quickly respond to yourself, \"Think! Think!\"",
//              short_description:"Lodazal",
				commands:[
						Cmd(function(){
							locations.SouthBank.mudpool_end();
						},["relax","lie down","float"],function(){ return true; }),
                        Cmd(function(){
                            go_to("Lodazal5");
                        },[""],function(){ return true; }),
               ],
        },
        Lodazal5: {
                name:"Lodazal",
                transition:"Panic clouds your mind. Your visor fogs up as you hyperventilate.",
//              short_description:"Lodazal",
				commands:[
						Cmd(function(){
							locations.SouthBank.mudpool_end();
						},["relax","lie down","float"],function(){ return true; }),
                        Cmd(function(){
                            go_to("Lodazal6");
                        },[""],function(){ return true; }),
               ],
        },
        Lodazal6: {
                name:"Lodazal",
                transition:"Energy and oxygen expended, you recognize that fighting the mud is only causing you to sink deeper.  The only thing that can save you now is to <i>relax</i>.",
//              short_description:"Lodazal",
				commands:[
                        Cmd(function(){
							locations.SouthBank.mudpool_end();
						},["relax","lie down","float"],function(){ return true; }),
                        Cmd(function(){
                            go_to("dead_room");
							insert_message(current_location, "In the distance, PLEX watches as you helplFessly sink through the mud. Your voice explodes over the Comms link, frantically pleading for help. But your screams turn into gurgles as your visor cracks open and mud floods into your helmet. <br><br>");
                        },[""],function(){ return true; }),
               ],
        },
        FarBank: {
                name:"Orilla lejana",
                objects:[
                        "probe",
                ],
				transition:"The small meteorite shifts beneath your feet as you gather yourself to jump. You clumsily hurl yourself to solid ground, but the meteorite rolls to the side, cracking open and sinking beneath the mud. The larger meteorites are too far away to reach, and are already beginning to settle into the mud. You will not be able to return that way.<br><br>You pick yourself up, scrape the mud from your knees and boots, and look around to get your bearings.",
                description:"You are on the far west side of the mudflats.  Solid land leads to the north and south.  A return to the east means certain death.",
				short_description:"Far bank of mudflats. You can go north or south.",
                commands:[
                        Go("north", "NorthBank"),
                        Go("south", "SouthBank"),
               ],
        },
        NorthBank: {
                name:"Orilla norte",
                objects:[
                        "probe",
                ],
				transition:"You take a quick exploratory hike to the north.<br><br>The mud in front of you suddenly begins to bubble up. Before you know it, a geyser bursts from the ground and sprays wet sediment all over the visor of your helmet, completely blocking your field of vision. You quickly go to wipe the mud off, but it is thick and sticky.  You stagger around in order to keep from sinking into the ground, but since you can't see, you could very well be staggering towards a patch of quick mud.  You do everything possible to wipe away the mud, and luckily after a several swipes across the visor, you're able to see, again... right before you were about to step into area of dangerously loose sediment.",				
                description:"You are on the north bank of the mudflat.  This looks like an ideal spot to plant a probe.  All directions lead into the mud except returning the way you came, to the south.",
				short_description:"North bank of mudflats. You can only go south.",
                commands:[
                        Go("south", "FarBank"),
               ],
        },
        SouthBank: {
                name:"South Bank",
				transition:"You follow the edge of the perilous mudflat, keeping it safely to your east, as you trek south, looking for a way to cross.",
                description:"You are on the south bank of the mudflat.  The mudpool separates you from PLEX and your hike back to the Cápsula de aterrizaje, but the stretch east across the mud here is narrower than anywhere else.  This seems like the best place to attempt to cross back across the mud.  The beach where you landed after jumping across the mud can be reached to the north.",
				short_description:"South bank of mudflats. You can go north or east.",
                objects:[
                        "probe",
                ],                
				mudpool_end: function(){
    					go_to("ShipExterior"),
						insert_message_plex("You lean back into the mud and lie there for an extended period of time. This creates a larger footprint in the mud, relieving the pressure on your legs, and allows the natural buoyancy in your suit to lift you out of the mud.<br><br>Gradually, you pull your legs free. You roll yourself onto your side and slowly crawl yourself out of the hole and onto the more stable ground where PLEX is waiting.<br><br>PLEX>> <plex>","Looked like fun from here. I'll follow you back.<br><br>You grab a handful of mud off your space suit and hurl it at PLEX.<br><br>PLEX>> \"Not funny.\"<br><br>You head back toward the Cápsula de aterrizaje and consider your next move.","What do you get when you cross a robot and a tractor? A trans-farmer.<br><br>You grab a handful of mud off your space suit and hurl it at PLEX.<br><br>PLEX>> \"Not funny.\"<br><br>You head back toward the Cápsula de aterrizaje and consider your next move.","\"There is a good chance that the mud you're covered in contains several microscopic alien life forms, most of which will evade your immune system and ravage your body from the inside. Be sure to wash your hands.\"<br><br>You grab a handful of mud off your space suit and hurl it at PLEX.<br><br>PLEX>> \"Not funny.\"<br><br>You head back toward the Cápsula de aterrizaje and consider your next move.");
                },
                commands:[
                        Go("north", "FarBank"),
                        Go("east", "Lodazal1"),
               ],
        },
        RockPuzzle1: {
                name:"Makeshift Meteorite Bridge",
                // objects:[
                        // "probe",
                // ],
				transition:"You leap from the bank and onto the meteorite.",
                description:"You balance precipitously on a meteorite floating in the mudpool. Passage back to solid land is to the east",
				short_description:"You are balancing on the first meteorite. You can go east or west.",
				custom_look: function(){
                        locations.Mudflats.describe_rocks(locations.RockPuzzle1);
                },
                on_enter:[
                        function() {
                            if (in_array(inventory,"large_rock"))
                            {
								locations.Mudflats.init_variables();
								return;
                            }
                            if (in_array(inventory,"medium_rock") && (objects.small_rock.location == current_location))
                            {
								locations.Mudflats.init_variables();
								return;
							}
                        }
                ],
                commands:[
                        Cmd(function()
						{
							if ((objects.large_rock.location != current_location) && (objects.medium_rock.location != current_location) && (objects.small_rock.location != current_location))
							{
								add_message(current_location, "You need to throw a meteorite first before moving in that direction.");
								return;
							}
                            go_to("RockPuzzle2");
                        },["go west"],function(){ return true; }),
                        Go("east", "Mudflats"),
               ],
        },
        RockPuzzle2: {
                name:"Makeshift Meteorite Bridge",
                // objects:[
                        // "probe",
                // ],
				transition:"You once again leap and catch balance on the second meteorite.",
                description:"You balance precipitously on a meteorite floating in the mudpool. Passage back to solid land is to the east",
				short_description:"You carefully stand on the second meteorite. You can go east or west.",
				custom_look: function(){
                        locations.Mudflats.describe_rocks(locations.RockPuzzle2);
                },
                on_enter:[
                        function() {
                            if (in_array(inventory,"medium_rock"))
                            {
								locations.Mudflats.init_variables();
								return;
                            }
                        }
                ],
                commands:[
                        Cmd(function()
						{
							if ((objects.large_rock.location != current_location) && (objects.medium_rock.location != current_location) && (objects.small_rock.location != current_location))
							{
								add_message(current_location, "You need to throw a meteorite first before moving in that direction.");
								return;
							}
                            go_to("RockPuzzle3");
                        },["go west"],function(){ return true; }),
                        Go("east", "RockPuzzle1"),
               ],
        },
        RockPuzzle3: {
                name:"Makeshift Meteorite Bridge",
                // objects:[
                        // "probe",
                // ],
				transition:"You deftly jump and land on the smallest meteorite.  You don't want to stand here long.",
                description:"You are balancing on a small meteorite, which is close enough to the west side of the flats that you can easily leap onto solid ground.  Two more meteorites are to the east.",
				short_description:"You gingerly step onto the third meteorite. You can go east or west.",
                commands:[
                        Go("west", "FarBank"),
                        Go("east", "RockPuzzle2"),
               ],
        },

        CanyonMaze: {
                name:"Laberinto del cañón Entrance",
                objects:[
                        "probe",
                        "red_crystal",
                        "green_crystal",
                        "blue_crystal",
                ],
				transition:"You double your resolve and hike north for hours. It was a longer journey than you expected.<br><br>From a distance, the rock formations at the foot of the mesa did not appear ominous. But as you get closer, you discover the rocks to be a maze of towering, jagged limestone obelisks.<br><br>Getting through the maze will be complicated. If you get lost in there, who knows how long it will take for you to find your way out.<br><br>PLEX offers an obvious situational report.<br><br>PLEX>> \"I will not be able to navigate those crevices.  You'll have to go it alone.",
                description:"To the east is the entrance to the limestone maze.  South returns you to the landing site.",
				short_description:"You are facing the limestone maze entrance. You can go east or south.",
                settings:true,
				commands:[
                        Go("south", "ShipExterior"),
                        Go("east", "CanyonMaze1"),
               ],
        },

        CanyonMaze1: {
                name:"Laberinto del cañón",
                objects:[
                        "probe",
                        "clear_crystal",
                        "fractured_crystal",
                        "opaque_crystal",
                ],
				transition:"You become disoriented as the passages twist and turn.",
                description:"You are in a canyon maze clearing.  Exits lead in all four directions.",
				short_description:"Canyon maze clearing. Exits lead in all four directions.",
                commands:[
                        Go("east", "CanyonMaze2"),  // forward
                        Go("west", "CanyonMaze"),	// back
						Go("north", "CanyonMaze3"),
						Go("south", "CanyonMaze1")
               ],
        },
        CanyonMaze2: {
                name:"Laberinto del cañón",
                objects:[
                        "probe",
                ],
				transition:"You lose orientation as you twist through the narrow pathways.",
                description:"You are in a canyon maze clearing.  Exits lead in all four directions.",
				short_description:"Canyon maze clearing. Exits lead in all four directions.",
                commands:[
                        Go("east", "CanyonMaze4"),
                        Go("west", "CanyonMaze1"),
						Go("north", "CanyonMaze1"),	// forward short-cut
						Go("south", "CanyonMaze3")	// forward
               ],
        },
        CanyonMaze3: {
                name:"Laberinto del cañón",
                objects:[
                        "probe",
                ],
				transition:"It's hard to tell if you've come this way before or not.",
                description:"You are in a canyon maze clearing.  Exits lead in all four directions.",
				short_description:"Canyon maze clearing. Exits lead in all four directions.",
                commands:[
						Go("east", "CanyonMaze4"),	// forward
                        Go("west", "CanyonMaze2"),
						Go("north", "CanyonMaze2"),
						Go("south", "CanyonMaze1")                        
               ],
        },
        CanyonMaze4: {
                name:"Laberinto del cañón",
                objects:[
                        "probe",
                ],
				transition:"All of these passages are indistinguishable from one another despite your best efforts of observation.",
                description:"You are in a canyon maze clearing.  Exits lead in all four directions.",
				short_description:"Canyon maze clearing. Exits lead in all four directions.",
                commands:[
						Go("east", "CanyonMaze3"),
						Go("west", "CanyonMaze3"),
                        Go("north", "CanyonMaze2"),
                        Go("south", "CanyonMaze5"), // forward
               ],
        },
        CanyonMaze5: {
                name:"Laberinto del cañón",
                objects:[
                        "probe",
                ],
				transition:"You move through a twisty maze of passages, all alike, looking for a clearing, and see one ahead.",
                description:"You are in a canyon maze clearing.  Exits lead in all four directions.",
				short_description:"Canyon maze clearing. Exits lead in all four directions.",
                commands:[
                        Go("east", "CanyonMaze3"),
                        Go("west", "CanyonMaze6"),	// forward
						Go("north", "CanyonMaze4"),
						Go("south", "CanyonMaze1")	
               ],
        },
        CanyonMaze6: {
                name:"Laberinto del cañón",
                objects:[
                        "probe",
                ],
				transition:"The canyon walls look all different, or do they look alike - you can't tell, but you keep walking...",
                description:"You are in a canyon maze clearing.  Exits lead in all four directions.",
				short_description:"Canyon maze clearing. Exits lead in all four directions.",
                commands:[				
                        Go("east", "CanyonMaze5"),						
                        Go("west", "MountainBase"),	// forward
						Go("north", "CanyonMaze2"),
						Go("south", "CanyonMaze5")
               ],
        },
        MountainBase: {
                name:"Base of Mesa",
                objects:[
                        "probe",
                ],
				transition:"Ahead, you see a clearing.  You rush out of of the maze of obelisks, hoping to discover water.<br><br>As you quickly hurry around the obelisk, you snag your foot against a rock and pitch forward. Time slows as you fall to the ground.  You realize you're falling face-first into a small, sharp obelisk.   You throw your arms out in front of you, hoping they will be enough to prevent the sharp tip of the rock from impaling your visor and ultimately your head as soon as you hit the ground. Just as your palms make contact with the rocky surface, you close your eyes. Your body tenses like steel as your arms lock in place. Your fall has been arrested. You open your eyes. All you can see is the sharp tip of limestone lined directly up in front of your left eye, maybe a centimeter or two away from your visor. You take a deep breath and spring to your feet.   That was about as close a call as it gets.<br><br>Unfortunately, there is no water to be found here. Your eyes immediately fixate on the mesa standing before you.",
                description:"You are at the base of a colossal mesa.  It looks like a massive stone gate that flattens out just underneath the clouds. If you had the gear and the oxygen reserves, you would definitely like to climb it, as it would give you the ultimate vantage point of the area. Maybe you would see an ocean or lake in distance? Nevertheless, this is still a good place to plant your probe. You can re-enter the maze to the east.",
				short_description:"You marvel at the mountain from its base. You can go east from here.",
                commands:[
                        Go("east", "CanyonMaze6"),
                ],
        },

//
// after all the probes have been planted
//

         ShipExteriorEarthquake: {
                name:"Ship Interior",
				transition:"You make your way back to the Cápsula de aterrizaje. You're exhausted and hungry. But the oxygen situation on board makes you more than eager to know the information the probes have gathered about this planet.<br><br>The presence of the mudflats means there is some form of liquid. But the fact that you haven't been able to find a body of water in your immediate area troubles you. Obviously, there is a lot more to this planet you haven't been to or seen, but you won't have the resources to go far.<br><br>If you're lucky, the probes will discover high levels of oxygen in the air and you'll be able to send back the thumbs up.  Using extended periods of Cryo-Sleep, you can wait close enough to a decade for Professor Brand's rescue party to get to you. If it takes any longer than that, though, your choices will be limited to either to sleep into entirety or wake up and suffocate in the sarcophagus-like environment of your Cápsula de aterrizaje.<br><br>The notion of just how close you are to death immediately switches your mind into self-preservation mode.  If the data suggests this planet is nothing more than a dead-end, what could you do to get off it? How could you be saved?<br><br>You tell PLEX you want to return to probe sites in one hour to collect the first series of data.  In the meantime, you order PLEX to model out a theoretical set of data that would show your world is indeed a promising place for humans to call home.<br><br>This confuses PLEX.<br><br>PLEX>> \"Doctor, I'm not sure why you need the theoretical data. If the data we recover from the probes shows promising trends, we can send the signal.\"<br><br>You grow impatient, \"That's a big call to make. We need to be absolutely sure before we do it. So I want to compare the data from the probes against a theoretical set to see how well it matches up.\"<br><br>PLEX>> \"But I can make those calculations and assessments for you.\"<br><br>You spit out your frustration, \"Just do what I say, PLEX!\"<br><br>PLEX scissor-walks towards the entrance of the pod. You feel bad for losing your cool, but not that bad. At the end of the day, PLEX is still a robot.<br><br>You take a look around at your planet. Maybe miles and miles away there are rolling green hills, white sandy beaches, and a big beautiful ocean.<br><br>You imagine yourself climbing to the top of that mesa to the north and seeing all those things on the other side. It's a beautiful thought no matter how far-fetched.<br><br>RUMBLE....<br><br>The ground beneath you starts to shake violently.   The landscape begins to ripple like water.  Cracks open. You hear rocks split.<br><br>You're experiencing a massive earthquake.<br><br>You turn to the Cápsula de aterrizaje and see PLEX galloping out toward you.<br><br>PLEX>> \"Grab hold, Dr!\"<br><br>Before you realize it, PLEX gathers you up and speeds you inside the Cápsula de aterrizaje.<br><br>Just as you both sweep inside, the pod lists down, causing your body to fall from PLEX's hold.<br><br>You tumble to the ground and somersault helplessly towards the sloping end of the pod, slamming up against the Cryo-Bed.<br><br>Darkness, again.<br><br><br><br>Fragments of your life on Earth flare out of the blackness like a fireworks show. You see faces of parents, old friends, colleagues. They're all in different places and different times, but they all keep saying the same thing: WARNING. ENVIRONMENTAL MALFUNCTION. WARNING.  ENVIRONMENTAL MALFUNCTION.<br><br>Your eyes snap open. You are looking at the ceiling of the Cápsula de aterrizaje until PLEX bends down into your view.<br><br>PLEX>> \"Glad you're awake. We have a situation, Doctor, that needs your immediate attention.\"<br><br>You realize you still have your helmet on and that the visor is smashed open. \"What happened?\"<br><br>PLEX>> \"We've experienced an earthquake and a section of the ground beneath the Pod has collapsed. I lost hold of you when the Pod dropped down and you must have been knocked unconscious. But all your vitals check out fine.\"<br><br>Your memory of the earthquake floods back in. But you are immediately distracted by the Pod's alert system: WARNING. ENVIRONMENTAL MALFUNCTION. WARNING.  ENVIRONMENTAL MALFUNCTION.<br><br>You look to PLEX,\"What's the malfunction?\"<br><br>PLEX>> \"The Environmental Systems suffered more damage during the quake.\"<br><br>\"Don't tell me the solid fuel oxygen generator's gone, now too?\"<br><br>PLEX>> \"No, the SFOG is up and running.  Oxygen is not the problem. The C02 scrubber is the problem. There's going to be a rapid build-up of CO2 very soon and you will experience brain asphyxia.\"<br><br>You anticipate PLEX's joke about you already having brain asphyxia, but it doesn't come. His humor settings are way down. There must be a problem.<br><br>\"Can we replace the scrubber?\" you ask.<br><br>PLEX>> \"Yes, we need to, but our scrubber unit has a circular filtration hole and the only spare scrubbers I can find are from the Ranger. And those scrubbers have square adapters. So you need to assemble a makeshift adaptor.\"<br><br>You chuckle at the absurdity of it all.\"You mean, I've got to somehow figure out how to get a square peg into a round hole?\"<br><br>PLEX>> \"And quickly. Before you black out.\"<br><br>You get to your feet. Too bad you didn't study engineering.<br><br>You look to PLEX, \"Any advice on how to pull this off?\"<br><br>PLEX seems like he has a plan.<br><br>PLEX>> \"When the stuff hits the fan, it's best to go old school.\"<br><br>A grin emerges on your face. You know exactly what PLEX is suggesting. Apollo 13.",
                description:"",
                short_description:"You are inside the Cápsula de aterrizaje. You need to address the buildup of CO2 in the pod.",
                on_enter:[
                        function() {
                            setup_any_key();
                        }
				],
				commands:[
                        Cmd(function(){
                            objects.bino.north_examined = false;
                            objects.bino.south_examined = false;
                            objects.bino.east_examined = false;
                            objects.bino.west_examined = false;
							objects.communications.consumed = false;
                            go_to("Cryodeck2");
                        },[""],function(){ return true; }),
                ],
        },

//
// waking up after the earthquake
//

         Cryodeck2: {
                name:"Cubierta criogénica",
                objects:[
                        "co2_scrubber",
                ],
				transition:"Recognizing you need to fix the scrubber, and soon, you dump a crate containing all the system manuals on top of the closed Cryo-Bed and sift through the volumes, looking for the one you need. Finally, you find environmental systems repair manual.",
                description:"You are on the Cubierta criogénica, now serving as a makeshift workshop.",
				short_description:"You are on the Cubierta criogénica. There is a manual.",
				settings:true,
                commands:[
                        Cmd(function()
						{
                            go_to("Esclusa2");
                        },["go south"],function(){ return objects.co2_scrubber.step5; }),
                        Cmd(function()
						{
                            go_to("ControlConsole2");
                        },["go north"],function(){ return objects.co2_scrubber.step5; }),
                ],
        },
      
         ControlConsole2: {
                name:"Consola de control",
				transition:"In the control console, the communications module catches your eye.  You stare at the prompt to send the signal back to Earth. You have no idea the data the probes have collected outside, but you could send the theoretical data you had PLEX put together to make Professor Brand and company believe that this place was promising.<br><br> You glance over at PLEX. It would never allow you to do that.  PLEX is the only obstacle standing in your way. But you could bypass him by uttering BERMONDSEY.  This would give you manual access to PLEX's settings. You'd then be able to shut him down.  And you'd be able to save yourself.<br><br> Save yourself. That rings in your ears. And it doesn't feel right.<br><br> But why are you even considering this now, though?  For all you know, those probes outside will detect oxygen in the atmosphere. And then you'll be able to send the thumbs up for real.<br><br>",
                description:"The control console stretches out in front of you, but none of the controls hold your interest.  You can return to the Cubierta criogénica to the south.",
				short_description:"You return to the control console. There is an exit south.",
				settings:true,
                commands:[
                        Go("south", "Cryodeck2"),
                ],
        },

        Esclusa2: {
                name:"Esclusa",
				transition:"You tell PLEX you want to get back outside to check on the probes. PLEX tells you it's nearly been an hour since you planted the probes so the initial data would be ready.<br><br> You replace the visor on your space helmet and prepare to step outside to recover the probes.<br><br><font color=\"#ffffff\">New Task: Retrieve Data From Probes</font>",
                description:"You are in the airlock.  You can exit to the south, and return to the Cubierta criogénica to the north.",
				short_description:"You stand inside the airlock. You can go north or south.",
				objects:[                        
                        "oxygen",
                ],
				settings:true,
                commands:[
						Go("north", "Cryodeck2"),
						
						Cmd(function()
						{                            
                            // use oxygen when existing the ship
							objects.oxygen.started = true;
                            go_to("ShipExterior2");
                        },["go south"],function(){ return true; }),                         
                ],
        },

//
// exploring after the earthquake
//

        ShipExterior2: {
                name:"Exterior de la nave",
				transition:"You exit the pod and you automatically feel through your space suit and cool garments that the planet has somehow got hotter. <br><br> The fact that the planet is experiencing tectonic activity is a good thing. Plate Tectonics generate a magnetic field that protects the planet from solar winds that could damage the atmosphere. But more importantly, many believe a planet can only experience tectonic activity if its rocky surface is weakened. And a molecule like H20 could do the trick.<br><br> PLEX steps outside of the Pod.<br><br>PLEX>> \"If you retrieve the hard drives from each of the probes, I can analyze all the data.\"<br><br> You just hope the probes are still there.<br><br>",
                description:"You are standing outside the Cápsula de aterrizaje.  Vistas stretch out in all compass directions, but the landscape is different enough to require visual reconnaissance prior to setting out to explore.  You can also enter the Cápsula de aterrizaje from here.",
				short_description:"You're back at your Cápsula de aterrizaje. You can go in any direction, or enter the landing pod.",
                objects:[
                        "bino",
                ],
				settings:true,
				on_exit:function(){								
					if (in_array(inventory,"bino"))
					{
						drop_object("bino",locations.ShipExterior2);	
						insert_message(current_location, "You replace the binoculars before heading off");
					}					
				},
                // drop_bino: function(){
                        // objects.probe.consumed = false;
                        // if (in_array(inventory,"bino"))
                        // {
							// drop_object("bino");
                            // add_message(current_location, "You replace the binoculars before heading off");
                        // }
                // },
                commands:[
                        Cmd(function()
						{
							objects.oxygen.started = false;
                            if (objects.probe.count == 4)//objects.probe.location_e == "" && objects.probe.location_w == "" && objects.probe.location_n == "" && objects.probe.location_s == "")
								go_to("Esclusa3");
							else
								go_to("Esclusa2");
                        },["back","enter"],function(){ return true; }),
                        Cmd(function()
						{
                            if (objects.probe.location_n == "")
                            {
								add_message(current_location, "You already retrieved a probe there.");
								return;
                            }
							if (!objects.bino.north_examined)
							{
								add_message(current_location, "You need to examine north exit first.");
								return;
							}
                            // locations.ShipExterior2.drop_bino();
                            objects.probe.curr_dir = 0;
							objects.probe.consumed = false;	
                            go_to("CanyonMaze_2");
							locations.ShipExterior2.on_exit();
                        },["go north"],function(){ return true; }),
                        Cmd(function()
						{
                            if (objects.probe.location_s == "")
                            {
								add_message(current_location, "You already retrieved a probe there.");
								return;
                            }
							if (!objects.bino.south_examined)
							{
								add_message(current_location, "Primero tenés que examinar la salida sur.");
								return;
							}
                            // locations.ShipExterior2.drop_bino();
                            objects.probe.curr_dir = 1;
							objects.probe.consumed = false;	
                            go_to("Riverbed_2");
							locations.ShipExterior2.on_exit();
                        },["go south"],function(){ return true; }),
                        Cmd(function()
						{
                            if (objects.probe.location_w == "")
                            {
								add_message(current_location, "You already retrieved a probe there.");
								return;
                            }
							if (!objects.bino.west_examined)
							{
								add_message(current_location, "Primero tenés que examinar la salida oeste.");
								return;
							}
                            // locations.ShipExterior2.drop_bino();
                            objects.probe.curr_dir = 3;
							objects.probe.consumed = false;	
                            go_to("Mudflats_2");
							locations.ShipExterior2.on_exit();
                        },["go west"],function(){ return true; }),
                        Cmd(function()
						{
                            if (objects.probe.location_e == "")
                            {
								add_message(current_location, "You already retrieved a probe there.");
								return;
                            }
							if (!objects.bino.east_examined)
							{
								add_message(current_location, "Primero tenés que examinar la salida este.");
								return;
							}
                            // locations.ShipExterior2.drop_bino();
                            objects.probe.curr_dir = 2;
							objects.probe.consumed = false;	
                            go_to("BasaltFormations_2");
							locations.ShipExterior2.on_exit();
                        },["go east"],function(){ return true; }),
               ],
        },

        Riverbed_2: {
                name:"Top of Ravine",
                description:"You are standing at what used to be a cliff overlooking an enormous ravine.  The earthquake transformed the landscape, uprooting the ravine floor to be within a few dozen meters from where you stand, the cliff edge crumbling down into an easy slope of rocks and boulders.  You can climb down, or return to the Cápsula de aterrizaje to the north.",
				short_description:"You stand on the cliff top of the ravine. You can go north or climb down.",
                objects:[
                        "probe",
                ],
                commands:[
                        Go("north", "ShipExterior2"),
                        Go("down", "CanyonFloor_2"),
						Go("climb down", "CanyonFloor_2"),
                ],
        },
        CanyonFloor_2: {
                name:"Ravine Floor",
                description:"You are at the bottom of the ravine.  What seemed to be an impassible distance earlier was easily navigated.",
				short_description:"You are on the raised canyon floor. You go back up from here.",
                objects:[
                        "probe",
                ],
                commands:[
                        Go("up", "Riverbed_2"),
						Go("climb", "Riverbed_2"),
						Go("climb up", "Riverbed_2"),
                ],
        },
        Mudflats_2: {
                name:"Mudflats",
				transition:"You work your way west to the mudflats. When you arrive, you see an enormous fissure that has opened up. Mud is pouring in.",
                description:"The mudflats are hardly recognizable from your previous visit.  You can return to the Cápsula de aterrizaje by going east or continue on west.",
				short_description:"The mudflats stretch out to your west. You can also return east.",
                objects:[
                        "probe",
                ],
                commands:[
                        Go("west", "NorthBank_2"),
                        Go("east", "ShipExterior2"),
                ],
        },
        NorthBank_2: {
                name:"Mudflats Probe Site",
				transition:"You gingerly make your way across the meteorite fragments and solid rocks that have been revealed by the flow of mud.",
                description:"You arrive at the far side of the mudflats.",
				short_description:"West bank of mudflats. You can go east from here.",
                objects:[
                        "probe",
                ],
                commands:[
                        Go("east", "Mudflats_2"),
                ],
        },
        BasaltFormations_2: {
                name:"Formaciones de basalto",
				transition:"The once massive basalt formations have crumbled into enormous crystalline boulders, beautiful in their own way despite the urgency you feel in your mission.  After searching through the rubble for over an hour, you find the location where the quake carried the probe.",
                description:"You stand at the base of a large hill of basalt boulders.  You can return to the Cápsula de aterrizaje by going east.",
				short_description:"You stand in front of a small mountain of basalt boulders. You can return west.",
                objects:[
                        "probe",
                ],
                commands:[
                        Go("west", "ShipExterior2"),
                ],
        },
        CanyonMaze_2: {
                name:"Laberinto del cañón",
                description:"You are standing at the entry to the limestone maze.  Only now do realize how powerful that quake was. Several of the obelisks, which probably have been standing erect for ages, have toppled over.  Your return to the Cápsula de aterrizaje is to the south, and you can enter the maze to the east.",
				short_description:"The limestone maze entrance towers above you. You can go east or south.",
                objects:[
                        "probe",
                        "red_crystal",
                        "green_crystal",
                        "blue_crystal",
                ],
                commands:[
                        Cmd(function()
						{							
							go_to("ShipExterior2");
                        },["go south"],function(){ return true; }),
                        Cmd(function()
						{														
							if (objects.avalanche.started && objects.avalanche.consumed)
							{
								add_message(current_location,"Giant broken boulders and limestone obelisks blocking your path, you have no desire to return there.");							
							}					
							else
							{
								go_to("CanyonMaze1_2");
							}
                        },["go east"],function(){ return true; }),
                ],
        },
        CanyonMaze1_2: {
                name:"Laberinto del cañón",
                description:"You are in a canyon maze clearing.  Exits lead in all four directions.",
				short_description:"Canyon maze clearing.  Exits lead in all four directions.",
                objects:[
                        "probe",
                        "clear_crystal",
                        "fractured_crystal",
                        "opaque_crystal",
                ],
                commands:[
                        Cmd(function()
						{
							go_to("CanyonMaze2_2");
							objects.avalanche.do_step();							
                        },["go east"],function(){ return true; }),
                        Cmd(function()
						{
							//objects.avalanche.do_step();
							go_to("CanyonMaze_2");
							
							// escaped avalanche
							if (objects.avalanche.started)
							{
								insert_message(current_location,"You spot an opening through the rocks and dash to safety just as thousands of tons of stone and debris crumble and fall behind you. You crouch with your head down covered by your arms in a classic duck-and-cover pose as shards of stone bounce and skitter past your feet. It is not until several minutes after the last rumblings have stopped, your breath coming in short gasps, that you dare to uncurl and look back at the wreckage.<br><br>Sitting on the flat ground, you take in a scene of amazing destruction. Limestone obelisks sit cocked at strange angles, lie scattered over each other like pickup sticks, or have simply shattered into countless fragments. Giant broken boulders are mixed throughout. In the distance, what looks like a massive bite is missing from the side of the mesa.<br><br>Feeling fortunate to still be alive, you stand up and brush yourself off.");
								objects.avalanche.consumed = true;							
							}							
                        },["go west"],function(){ return true; }),
						Cmd(function()
						{
							go_to("CanyonMaze3_2");
							objects.avalanche.do_step();							
                        },["go north"],function(){ return true; }),
						Cmd(function()
						{
							go_to("CanyonMaze1_2");
							objects.avalanche.do_step();							
                        },["go south"],function(){ return true; }),									
                ],
        },
        CanyonMaze2_2: {
                name:"Laberinto del cañón",
                description:"You are in a canyon maze clearing.  Exits lead in all four directions.",
				short_description:"Canyon maze clearing.  Exits lead in all four directions.",
                objects:[
                        "probe",
                ],
                commands:[
                        Cmd(function()
						{
							go_to("CanyonMaze4_2");
							objects.avalanche.do_step();							
                        },["go east"],function(){ return true; }),
                        Cmd(function()
						{
							go_to("CanyonMaze1_2");
							objects.avalanche.do_step();							
                        },["go west"],function(){ return true; }),
						Cmd(function()
						{
							go_to("CanyonMaze1_2");
							objects.avalanche.do_step();							
                        },["go north"],function(){ return true; }),
						Cmd(function()
						{
							go_to("CanyonMaze3_2");
							objects.avalanche.do_step();							
                        },["go south"],function(){ return true; }),						
                ],
        },
        CanyonMaze3_2: {
                name:"Laberinto del cañón",
                description:"You are in a canyon maze clearing.  Exits lead in all four directions.",
				short_description:"Canyon maze clearing.  Exits lead in all four directions.",
                objects:[
                        "probe",
                ],
                commands:[
						Cmd(function()
						{
							go_to("CanyonMaze4_2");
							objects.avalanche.do_step();							
                        },["go east"],function(){ return true; }),
						Cmd(function()
						{
							go_to("CanyonMaze2_2");
							objects.avalanche.do_step();
                        },["go west"],function(){ return true; }),
						Cmd(function()
						{
							go_to("CanyonMaze2_2");
							objects.avalanche.do_step();							
                        },["go north"],function(){ return true; }),
                        Cmd(function()
						{
							go_to("CanyonMaze1_2");
							objects.avalanche.do_step();							
                        },["go south"],function(){ return true; }),                          
                ],
        },
        CanyonMaze4_2: {
                name:"Laberinto del cañón",
                description:"You are in a canyon maze clearing.  Exits lead in all four directions.",
				short_description:"Canyon maze clearing.  Exits lead in all four directions.",
                objects:[
                        "probe",
                ],
                commands:[
						Cmd(function()
						{
							go_to("CanyonMaze3_2");
							objects.avalanche.do_step();							
                        },["go east"],function(){ return true; }),
						Cmd(function()
						{
							go_to("CanyonMaze3_2");
							objects.avalanche.do_step();							
                        },["go west"],function(){ return true; }),
                        Cmd(function()
						{
							go_to("CanyonMaze2_2");
							objects.avalanche.do_step();							
                        },["go north"],function(){ return true; }),
                        Cmd(function()
						{
							go_to("CanyonMaze5_2");
							objects.avalanche.do_step();							
                        },["go south"],function(){ return true; }),						
                ],
        },
        CanyonMaze5_2: {
                name:"Laberinto del cañón",
                description:"You are in a canyon maze clearing.  Exits lead in all four directions.",
				short_description:"Canyon maze clearing.  Exits lead in all four directions.",
                objects:[
                        "probe",
                ],
                commands:[
                        Cmd(function()
						{
							go_to("CanyonMaze3_2");
							objects.avalanche.do_step();
                        },["go east"],function(){ return true; }),
                        Cmd(function()
						{
							go_to("CanyonMaze6_2");
							objects.avalanche.do_step();							
                        },["go west"],function(){ return true; }),
						Cmd(function()
						{
							go_to("CanyonMaze4_2");
							objects.avalanche.do_step();							
                        },["go north"],function(){ return true; }),
						Cmd(function()
						{
							go_to("CanyonMaze1_2");
							objects.avalanche.do_step();							
                        },["go south"],function(){ return true; }),
                ],
        },
        CanyonMaze6_2: {
                name:"Laberinto del cañón",
                description:"You are in a canyon maze clearing.  Exits lead in all four directions.",
				short_description:"Canyon maze clearing.  Exits lead in all four directions.",
                objects:[
                        "probe",
                ],
                commands:[
                        Cmd(function()
						{
							go_to("CanyonMaze5_2");
							objects.avalanche.do_step();							
                        },["go east"],function(){ return true; }),
                        Cmd(function()
						{
							go_to("MountainBase_2");
							objects.avalanche.do_step();							
                        },["go west"],function(){ return true; }),
						Cmd(function()
						{
							go_to("CanyonMaze2_2");
							objects.avalanche.do_step();							
                        },["go north"],function(){ return true; }),
						Cmd(function()
						{
							go_to("CanyonMaze5_2");
							objects.avalanche.do_step();							
                        },["go south"],function(){ return true; }),
                ],
        },
        MountainBase_2: {
                name:"Mesa Base",
				transition:"Ahead, you see a clearing.  You push through the narrow passage until you finally break clear of the structure.",
                description:"You are standing at the base of the colossal mesa.",
				short_description:"The colossal mountain rises in front of you. You can return to the east.",
                objects:[
                        "probe",
                ],
                commands:[
                        Cmd(function()
						{
							go_to("CanyonMaze6_2");
							objects.avalanche.do_step();							
                        },["go east"],function(){ return true; }),
                ],
        },

//
// After having visited all three probe sites
//

         Cryodeck3: {
                name:"Cubierta criogénica",
				transition:"",
                description:"You are on the Cubierta criogénica. You sweep all the manuals off of the top of the closed Cryo-Bed and carefully lay out the memory modules you retrieved from the probes.",
				short_description:"You are on the Cubierta criogénica.",
				settings:true,
				question1:false,
				question2:false,
				question3:false,
                on_enter:[
                        function() {
                            if (objects.probe.ideal <= 2)
                            {
								go_to("end_game");
								insert_message_plex("You've lost more than one probe. That means there won't be enough data to determine whether this is a habitable planet. <br><br> There is not enough time for you to correct the decisions you have made. The mission is over. You have failed.<br><br>PLEX>> \"<plex>\"<br><br><br><br>You have arrived at ending 1 of 4.","I do not blame you, Doctor.  It was a difficult mission. Better luck next time.","Well, look at this way, if you're going to make a massive mistake that will could affect the fate of humanity, it's best to do it alone so nobody's around to blame you.","If the data proved this planet were habitable, your incompetence just killed all of humanity. You owe it them to spend the rest of eternity thinking about what you did wrong and what you would do right if you had a chance to do it all over.");								                                
								return;
                            }
							else
							{
								add_message(current_location, "You begin to remove your space suit. What has become the most monumental question in your life is about to be answered as PLEX ingests the data and runs his analysis.<br><br> You do your best to remain calm and rational, but time is of the essence. \"What's the verdict?\"<br><br>PLEX>> \"It's not good, Doctor.\"<br><br> Time suddenly feels like it's come to a screeching halt.<br><br>Which report would you like to hear? Atmosphere, water, or tectonic?<br><br>");
							}
                        }
                ],
                after_questions: function(){
						if (!locations.Cryodeck3.question1)
							return;
						if (!locations.Cryodeck3.question2)
							return;
						if (!locations.Cryodeck3.question3)
							return;
                        add_message(current_location, "PLEX>> \"The data we have collected has given us a limited assessment of this planet. It is far from conclusive. We need more time. Maybe months. Years. The problem is, Doctor, I do not believe you have that much time.\"<br><br>This confuses you. \"I thought with Cryo-Sleep, I could extend the supply of oxygen on board. We can gather data for the next nine to ten years.\"<br><br>PLEX doesn't pull any punches.<br><br>PLEX>> \"Based on my projections, in two months, you will not be able to leave the pod for an extended period of time due to the spiking temperatures outside. Five months after that, the Pod itself will begin to malfunction as a result of the heat. At which point, well, it won't be pleasant for you, Dr. I'm sorry to say.\"<br><br> You feel as though your legs are going to give out. You slide down on top of a pile of crates.<br><br> \"I don't have that much time, PLEX.\"<br><br>PLEX>> \"I know, Doctor I'm sorry.\" <br><br> Deep down you believed that this place could be home to all the people you knew back on Earth.<br><br>Deep down you believed you would be saved.<br><br>That was your emotional brain thinking, though. Your rational brain knew all along you had very little chance of surviving if you had any chance at all.<br><br>You recognize your only options are to use the communications station, to falsely report positive findings to Earth in hopes of rescue, or to enter your Cryo-Pod and sleep through your ultimate demise.<br><br>");
                },
                commands:[
                        Go("north", "ControlConsole3"),
                        Go("south", "Esclusa3"),
                        Cmd(function()
						{
							locations.Cryodeck3.question1 = true;
							add_message(current_location, "PLEX>> \"The planet's atmosphere consists mostly of Nitrogen and high levels of Carbon Dioxide.\"<br><br> \"No Oxygen?\"<br><br>PLEX>> \"Traces of it.  But not enough to breathe unassisted.\"<br><br> Your rational brain knows what this means. But your emotional brain needs more.<br><br> You press PLEX, \"The presence of oxygen- even if it's trace elements- that could mean there's a substantial body of water somewhere and it's starting to absorb the C02. It could be driving the CO2 levels down, and whatever life is in the water is beginning to produce mass amounts of oxygen. This place could be on its way to becoming Earth.\"<br><br>PLEX>> \"Or it could be on its way to becoming Venus.\" <br><br> This levels you. You don't want to believe any of it. \"Is this your humor setting talking?\"<br><br>PLEX>> \"I'm programmed to maintain default settings during data analysis.\"<br><br>");
							locations.Cryodeck3.after_questions();
                        },["atmosphere"],function(){ return true; }),
                        Cmd(function()
						{
							locations.Cryodeck3.question2 = true;
							add_message(current_location, "PLEX>> \"There is no argument that water existed on this planet. We're on solid land. Water had a lot to do with creating that. But the C02 levels are so elevated now that water has likely started to evaporate if it hasn't evaporated completely already. This, in turn, has triggered a runaway greenhouse effect. In a matter of years, this planet will become a burning cauldron.\"");
							locations.Cryodeck3.after_questions();
                        },["water"],function(){ return true; }),
                        Cmd(function()
						{
							locations.Cryodeck3.question3 = true;
							add_message(current_location, "You tell PLEX, \"Look at the area around us. The mud volcanoes, the basalt columns, the quake. They're all good indications that this planet has active plate tectonics, which is promising in terms of habitability.\"<br><br> PLEX>> \"I don't disagree, Dr., The seismic activity in particular is curious. But, we do not have enough data to verify what is really causing it. The quake we felt could have been trigger by a variety of reasons. A geological assessment requires a great period of observation.\"");
							locations.Cryodeck3.after_questions();
                        },["tectonic"],function(){ return true; }),
                        Cmd(function()
						{
							var msg = "You have enough oxygen and rations to stay alive for those seven months. But what can be accomplished?<br><br>Right now, you are brave enough to accept your fate. Months or weeks from now, maybe even days or hours, you may lose hold of that bravery.  You may lose sight of your mission.  You may do something for the good of yourself instead of humanity.<br><br>You remember the last thing Dr. Mann said to you before you left, \"You are changing the course of human evolution. Not by finding it a new home in a distant galaxy, but by demonstrating that we are capable of looking beyond ourselves for the good of the entire species.\"<br><br> You nod to PLEX, \"I'm tired, PLEX. Unless you need me, I think I'm going to bed.\"<br><br>PLEX>> \"I understand, Doctor. Shall I set a wake time?\"<br><br> \"No thank you.\"<br><br> You put on your surgical blues and glide your hand across the top of the Cryo-Bed. The space inside is about to become your eternity.<br><br> PLEX saunters over.<br><br>PLEX>> \"Doctor, I will continue the mission in your absence to collect as much data for my archives as possible. There might be more to learn about this planet and what's truly happening to it. If what I discover changes the situation in any way, I will of course wake you. Is that okay, Doctor?\"<br><br> You admire PLEX's persistence.<br><br> \"I look forward to it, PLEX.\"<br><br> You activate the Cryo-Pod. The lid slides open. You climb in.<br><br> You look at PLEX one last time. <br><br> \"Hey PLEX, how about one last joke for the road?\"<br><br> PLEX stands erect.<br><br>PLEX>> \"Humor setting to 100%. Why did the robot order a milkshake?\"<br><br>Why?\"<br><br>PLEX>> To blend in with the general human population, making it easier to infiltrate society and, in time, conquer it.\"<br><br> You chuckle. A bit. Don't quit your day job, PLEX.\"<br><br> You lie down.  The machine whirs. Water begins to pool around your body.<br><br> PLEX stares down at you.<br><br>PLEX>> Sweet dreams, Doctor\"<br><br> As the lid slides over your head, a thought from earlier makes you smile: your dreams make you feel alive.<br><br> And now, you'll dream forever.<br><br> A hiss..and then darkness.<br><br>";
							
                            if (objects.probe.ideal < 4)
                            {
							    go_to("end_game");
								insert_message(current_location, msg + "<br><br>You have arrived at ending 2 of 4.<br><br>");
							}
							else
							{
								go_to("Cryodeck4");
								insert_message(current_location, msg);
							}
                        },["use bed","sleep"],function(){ return locations.Cryodeck3.question1 && locations.Cryodeck3.question2 && locations.Cryodeck3.question3; }),
                ],
        },
      
         ControlConsole3: {
                name:"Consola de control",
				transition:"You sit down at the computer and bring up Communications Systems. Your mind races.  At this very moment, you have zero chance of survival. That is, if you don't press that return key and send the thumbs back to Earth.<br><br> If you they came for you, what would you say? What lie would you tell? Could you live with it? <br><br> Do you really want to do this?",
                description:"You are at the control console.  You can use communications to send the thumbs up, or you can return to the rest of the ship to the south.",
				short_description:"You sit at the control console. You can go south from here.",
                settings:true,
				objects:[
                        "communications",
                ],
                commands:[
                        Go("south", "Cryodeck3"),
                ],
        },

        Esclusa3: {
                name:"Esclusa",
				transition:"You move to the airlock, contemplating whether your last moments alive should be waking or asleep.",
                description:"Leaving the Cápsula de aterrizaje is meaningless.  You can return to the rest of the Cápsula de aterrizaje to the north.",
				short_description:"Esclusa. You can go north.",
                settings:true,
				commands:[
                        Go("north", "Cryodeck3"),
                ],
        },

//
// If player collected all four probes and slept
//

         Cryodeck4: {
                name:"Cubierta criogénica",
				transition:"You drift through a timeless, visceral array of thoughts and dreams and memories.  Until....<br><br>PLEX>> \"Doctor. Doctor, can you hear me?\"<br><br> Your eyes snap open. Your sight is blurry. It takes you a moment to comprehend. You're still alive?<br><br> You sit up. Cough out water.<br><br> You're awake. Why?<br><br>PLEX>> \"Doctor?\"<br><br> You recognize the voice.<br><br> \"Yes, PLEX. What's happened? Why am I-\"<br><br>PLEX seems anxious.<br><br>PLEX>> \"Dr, I've discovered what is happening to this planet and I thought you might want to see it for yourself.\"<br><br> Your adrenaline spikes. \"Has the situation changed?\"<br><br>PLEX>> \"No, this planet is dying. But what you are about to see will be the most amazing thing a human being will ever witness.\"<br><br> Your eyesight focuses. PLEX is standing at your side.<br><br> \"How long have I been under.\"<br><br>PLEX>> \"A little more than a month.\"<br><br> You try to calculate what that means in Earth years, but you're distracted by the forces outside pommelling the Cápsula de aterrizaje.  <br><br> What's happening out there? What does PLEX want me to see?<br><br>You nod to PLEX. \"Shall we?\"<br><br>",
                description:"You are on the familiar Cryo-Deck.  Systems are dark, but you can still make out the airlock to your south.",
				short_description:"You are on the Cubierta criogénica. You can go south.",
                settings:true,
				commands:[
                        Go("north", "ControlConsole4"),
                        Go("south", "Esclusa4"),
                ],
        },
      
         ControlConsole4: {
                name:"Consola de control",
                description:"Nothing interests you here relative to the opportunity to see what PLEX is describing.",
				settings:true,
                commands:[
                        Go("south", "Cryodeck4"),
                ],
        },

        Esclusa4: {
                name:"Esclusa",
				transition:"You suit up for what you consider might be the last time.",
                description:"You are at the airlock.  The cryo bed is to your north, but something compels you to continue outside to the south.",
				short_description:"Esclusa. You can go north or south.",
				settings:true,
                commands:[
                        Go("north", "Cryodeck4"),
                        Go("south", "ShipExterior4"),
                ],
        },
        ShipExterior4: {
                name:"Exterior de la nave",
				transition:"You exit the Cápsula de aterrizaje. It's pitch black.  Even though it is the dead of night, it is extremely hot. Strong winds rock the Cápsula de aterrizaje about.<br><br> PLEX extends his gait to prevent itself from tipping over.<br><br> It's too dark to see anything. \"What am I looking at, PLEX?\"<br><br>PLEX>> \"Behind you, Doctor. In the sky to the south.\"<br><br>PLEX does an about-face. <br><br>Your eyes widen.<br><br> The sky is clear apart from a massive, blue sphere ten times as bright and big as the fullest moon you have every seen on Earth.<br><br> \"Is that a moon?\"<br><br> PLEX moves next to you.<br><br>PLEX>> \"It is a planet. The approximate size of Jupiter. Once every revolution around this sun, it comes dangerously close to this planet.  The quake we experienced was indeed an indication, Dr.\"<br><br> \"An indication of what?\"<br><br>PLEX>> \"That this planet is experiencing tidal heating. A great amount of it. The gravity of the Jupiter-sized planet is forcing our planet into a tidal lock. But our sun refuses to let us out of its pull.  It will win the tug of war, but the presence of the Jupiter-sized planet has changed the eccentricity of our orbit around the star.\"<br><br> \"What does that mean, though?\"<br><br>PLEX>> \"It means we're about to cross the Roche Limit to our sun. In less than an hour this planet will be completely torn apart by the sun's tidal forces.\"<br><br> You look at PLEX, confused. A few minutes ago, you were locked in a perpetual state of dreaming. You would've never experienced death. But now, PLEX has woken you up to confront it head on.<br><br> \"Why do you want me to see this, PLEX?\"<br><br>PLEX>> \"Because you are a scientist. An explorer.  I believed you would have wanted to experience the journey all the way to its end. We have reached that point, Doctor.\"<br><br> You take a moment to look around you.<br><br>",
                description:"The view of the exterior of the Cápsula de aterrizaje pales by comparison to the wonders of the force of nature around you.",
				short_description:"You stand in front of the Cápsula de aterrizaje. Vistas of destruction spread in all directions.",
                settings:true,
				commands:[
                        Msg("The barren valley below is illuminated in the bluish glow of the planet above.  Since you've been asleep, large fissures have formed, spewing lava about.<br><br> You won't be able to make it down there.<br><br>",["go south"]),
                        Msg("A massive fountain of mud jets toward the sky from the middle of the mudflat, showering the entire area with thick sediment. Anything caught near it will quickly be buried.<br><br> There's no reason to go there.<br><br>",["go west"]),
                        Msg("The field of basalt columns is peppered with hundreds of geysers of superheated liquid exploding into the night sky.<br><br> You won't be able to go there.<br><br>",["go east"]),
                        Cmd(function()
						{
							go_to("TriumphantEnd1");
							insert_message(current_location, "Looking north, you see what remains of the towering mesa in the distance. If you leave now, you can cross the boulder field and ascend to the top of the mesa to watch the sun rise in the East and destroy this planet.<br><br>");							
                        },["go north"],function(){ return true; }),
                ],
        },
        TriumphantEnd1: {
                name:"Northern Plain",
				transition:" Plex articulates himself to carry you North.<br><br>PLEX>> \"We'll move faster this way.\"<br><br> You walk over to PLEX but you stop when you spot something over by the Pod.<br><br> The Lazarus Flag, wrapped around its flagpole, is lying on the ground where you left it. \"If this is the final leg of the exploration, I want make sure we claim the discovery.\" <br><br> You grab the flagpole and climb onto PLEX.<br><br> PLEX charges north.<br><br><br><br> As you approach the boulder field, you can hear the rumbles of distant explosions.  The surface temperature and pressure has increased. You won't have very long before it's all over.<br><br> PLEX comes to a halt where the obelisks used to stand. The portion of the mesa that collapsed the last time you were here has effectively created a slope to the top of the mesa. <br><br> PLEX puts you down<br><br>PLEX>> \"You're on your own from this point, Doctor. I'll just slow you down.\"<br><br> A sadness comes over you as realize this will be the last time you see your friend. \"Stay with me over the comm link. I'll tell you what I see.\"<br><br> You slide the flagpole between your oxygen pack and your back in order to keep your hands free. And you begin the hike up to the mesa.<br><br>PLEX>> \"Hey, Doctor.\"<br><br> You turn around.<br><br>PLEX>> \"What does it say on the robot's tombstone?\"<br><br> \"I don't know.\"<br><br>PLEX>> \"Rust in peace.\"<br><br> You wave bye and continue forward.<br><br>",
                description:"You are on a vast northern plain.  Your only path is to the north.",
				short_description:"Northern plain. You can go north.",
                settings:true,
				commands:[
                        Go("north", "TriumphantEnd2"),
                ],
        },
        TriumphantEnd2: {
                name:"Base of Mesa",
				transition:" After an arduous ascent, you reach the base of the mesa.  Looking up, you spot three levels of ledges jutting out from the sheer face of the mountain. <br><br> To get to the top, you will have to use your elbow jets to launch your way up the levels, picking which ledge to land on one at a time. <br><br> If one of the ledges breaks away, you will plummet all the way down, and your elbow jets won't be able to save you.<br><br> It's just another mini adventure in which your life is at stake. But at this point, what do you have to lose?<br><br>  You grab the probe tightly against your chest so that the nozzles of your elbow jets point directly toward the ground. <br><br>",
                description:"Your only path is up.",
				short_description:"Northern plain. You can go up.",
				settings:true,
                commands:[
                        Go("up", "TriumphantEnd3"),
						Go("climb", "TriumphantEnd3"),
						Go("climb up", "TriumphantEnd3"),
                        Go("fire", "TriumphantEnd3"),
                        Go("fire jets", "TriumphantEnd3"),
                ],
        },
        TriumphantEnd3: {
                name:"Mountain Ledge",
				transition:"With your heart thundering in your ears and a flash flood of adrenaline blasting through your body, you rocket up into the air toward the center ledge.<br><br> You make a firm landing. But then the ledge starts to give. <br><br>",
                description:"Your only path is up.",
				short_description:"Mountain ledge. You can go up.",
				settings:true,
                commands:[
                        Go("up", "TriumphantEnd4"),
						Go("climb", "TriumphantEnd4"),
						Go("climb up", "TriumphantEnd4"),
                        Go("fire", "TriumphantEnd4"),
                        Go("fire jets", "TriumphantEnd4"),
                ],
        },
        TriumphantEnd4: {
                name:"Top of Mesa",
				transition:"One last boost from the elbow rockets brings you to the top of mesa. Eager to know what lies North, you quickly rush to the other side. <br><br> It's a jaw dropping sight.<br><br> A massive ocean of molten lava as far as the eye can see. <br><br> The earth starts to shake.  You do your best to maintain your balance.  You press the back of your helmet for your long-range transmitter. \"PLEX?\"<br><br>PLEX>> \"I'm here, Doctor.\"<br><br> \"It's all lava north of here. This place is eating itself alive.\"<br><br>PLEX>> \"Look to your east. I'd imagine that's going to be quite a sight.\"<br><br>You look east and catch sight of the giant red sun rising in sky. The refraction it causes makes everything in the near distance look wavy. But through the distortion, you can make out a series of bright, explosions like a string controlled demolitions.<br><br> The ground shakes violently. The rock underneath you cracks.",
                description:"Your only path is to the north.",
				short_description:"Mesa Top. You can go north.",
				settings:true,
                commands:[
                        Go("north", "TriumphantEnd5"),
                ],
        },
        TriumphantEnd5: {
                name:"At World's End",
				transition:" You leap across the crack as all the ground behind you crumbles away.<br><br>PLEX>> \"Dr!? Are you still there?!\"<br><br> \"I'm still here. I'm still...oh my...\"<br><br> What you see takes your breath away. <br><br> It's as though there is an invisible hand reaching down from space and throwing chunks of ground, 10 miles long, up into the atmosphere.  <br><br> A massive wall of fire emerges from the horizon and blazes west toward you, devouring the entire landscape like paper flung into a furnace.<br><br> Everything beneath you vibrates. <br><br> The giant sun casts the whole sky red.<br><br> You pull the flagpole out from between you oxygen pack and your back and use it to prop yourself upright.<br><br> You yell out, \"This is it, isn't, PLEX?\"<br><br> Nothing but static comes over your Comms, \"If you can hear me, PLEX, it was nice travelling with you.\"<br><br> All the rumbling you heard outside your helmet has strangely disappeared.<br><br> The wall of fire is kilometers off and coming up fast.<br><br> More of the mesa drops away, leaving you on top of what looks like spear of rock.<br><br> You unfurl the Lazarus flag and let it fly, waving the pole in defiance.<br><br> The fire towers above you.<br><br> You feel yourself yanked from the ground.<br><br> You slam the pole down into the ground, planting it.<br><br> And then...<br><br> <br><br> Light.<br><br> Beautiful, beautiful light.<br><br><br><br>You have arrived at ending 4 of 4.",            
				short_description:"At World's End",
				on_enter:[
                        function() {
                            setup_any_key();
                        }
				],	
                commands:[
                        Cmd(function(){				
							go_to("end_game");
                        },[""],function(){ return true; }),
                ],				                       
        },
        dead_room: {                                
				on_enter:[
                        function() {
							delete_savegame(1);	// delete auto-save
							
							setup_any_key();
                            if (has_save(2))
								add_message_brown(current_location, "Game Over. Press any key to restart from the last saved checkpoint.");
							else
								add_message_brown(current_location, "Game Over. Press any key to restart.");
                        }
                ],
                commands:[
                        Cmd(function(){							
							if (has_save(2))
								if (!load_game(2)) { 	// load check-point
									go_to("load_failed");
								}
							else
								restart_game();
                        },[""],function(){ return true; }),
                ],
        },
        end_game: {                								
                description:"Game Ended. Press any key or reload the game in the browser to play again.",
				on_enter:[
                        function() {
							setup_any_key();                            
                        }
                ],
				commands:[
					Cmd(function(){		
						restart_game();
                    },[""],function(){ return true; }),
                ],
        },
		load_failed: {
			description:"Unable to load from saves. Press any key or reload the game in the browser to play again.",
				on_enter:[
                        function() {
							setup_any_key();                            
                        }
                ],
				commands:[
					Cmd(function(){							
						restart_game();
                    },[""],function(){ return true; }),
                ],
		},
        common: {
                name:"common",
                on_enter:[
                        function() {
                            objects.oxygen.do_step();
                        }
                ],
        },
        test: {
                name:"test",
                description:"Test",
                objects:[
                        "co2_scrubber",
                ],
                commands:[
                        Cmd(function()
						{
                            go_to("landing_pod");
                        },["go south"],function(){ return objects.co2_scrubber.step5; }),
                ],
				
        },

}, current_location = null;

var objects = {
        oxygen:{
                name:"oxygen",
                look:"Take oxygen to replenish your O2 supply",
                consume_count:3,
                started:false,
                do_step: function(){
						if (!objects.oxygen.started)
							return;
						objects.oxygen.consume_count--;
                        
                        var msg = null;
                        if (objects.oxygen.consume_count == 0)
                        {
                            msg = "As your oxygen depletes, you feel lightheaded; giddy; you hallucinate of loved ones before falling backwards, breaking open your helmet and gazing into the sky with your last gasps of an unfriendly atmosphere.";
                            go_to("dead_room");
                            insert_message(current_location, msg);
                            return;
                        }
						else if (objects.oxygen.consume_count <= 5)
							msg = "Your suit's oxygen supply is now at "+objects.oxygen.consume_count+"%, if you don't take oxygen right away, you will suffocate.";
                        else if (objects.oxygen.consume_count == 20)
                            msg = "Your suit's oxygen supply is now at 20%";
                        else if (objects.oxygen.consume_count == 40)
                            msg = "Your suit's oxygen supply is now at 40%";
                        else if (objects.oxygen.consume_count == 60)
                            msg = "Your suit's oxygen supply is now at 60%";
                        else if (objects.oxygen.consume_count == 80)
                            msg = "Your suit's oxygen supply is now at 80%";
                        if (msg)
                          add_message(current_location, msg);
                },
                commands:[
                        Cmd(function(){
                            if (!objects.space_suit.consumed)
                            {
                                add_message(current_location, "Put on the space suit first!");
                                return;
                            }                            
                            objects.oxygen.consume_count = 100;
                            add_message(current_location, "Your suit's oxygen supply is now at 100%");
                        },["take oxygen","use oxygen","replenish oxygen","take o2","use o2","replenish o2","get oxygen"],function(){ return true; }),
                ],
        },
        food:{
                name:"food",
                look:"Hay raciones en el gabinete.",
                consumed:false,
                consume_count:0,
                commands:[
                        Cmd(function(){
                            
                            if (objects.blanket.consume_count > 0)
                            {			
								/*
								if (objects.food.consume_count <= 2)
									objects.food.consume_count++;
								var msg;
								if (objects.food.consume_count == 1)
								{
									msg = "You key in the code to your rations and the cupboard unlocks. Inside, a plastic box is ejected through a slot. You tear the box open, starving. <br><br> Mmmm: rehydratable shrimp cocktail, peas, vanilla pudding, a bag of peanuts, and orange drink. Not bad for your first meal in several light years.";
								}
								else if (objects.food.consume_count == 2)
								{
									msg = "You are already full.";
								}
								else
								{
									msg = "You decide to save the rations for a later time.";
								}
                                add_message(current_location, msg);								
								*/
								
								add_message(current_location, "You key in the code to your rations and the cupboard unlocks. Inside, a plastic box is ejected through a slot. You tear the box open, starving. <br><br> Mmmm: rehydratable shrimp cocktail, peas, vanilla pudding, a bag of peanuts, and orange drink. Not bad for your first meal in several light years.<br><br>As your strength returns, you are able to assess your situation. You can check the rest of the ship by going north or south.");
                                objects.food.consumed = true;
								objects.food.consume_count++;								
                            }
                            else
                            {
                                add_message(current_location, "Your shivering fingers are too numb to type in the code to the ration cabinet. Your attention turns to the mylar blanket nearby.");
                            }
                                
                        },["open cabinet","open ration cabinet","eat food","take food","consume food","get food","eat rations","consume rations","take rations","eat","get rations","rations","go to the cabinet","go to cabinet","go to rations","enter code to cabinet","enter code","open cabinet"],function(){ return true; }),
                ],
        },
        blanket:{
                name:"blanket",
                look:"Tenés una manta de Mylar al alcance de la mano.",
                consumed:false,
                consume_count:0,
                commands:[
                        Msg("Ounce for ounce, the weight and temperature refraction of the mylar blanket can't be beat.",["examine blanket","look at blanket","view blanket","inspect blanket"]),
                        Cmd(function(){							
                            objects.blanket.consume_count++;
                            var msg;
                            if (objects.blanket.consume_count == 1)
                            {
                                msg = "You quickly drape yourself in the Mylar blanket, slowing the heat loss from your body. Gradually, your body temperature improves. Once your core temperature has equalized and and you feel a little more focused, you fold the blanket back up and set it aside.";
							}
                            else if (objects.blanket.consume_count == 2)
                            {
                                msg = "You are already warm.";
                            }
                            else
                            {
                                msg = "Not only are you already warm, you are too old for a security blanket.";
                            }
                            add_message(current_location, msg);
							
							// add_message(current_location, "You quickly drape yourself in the Mylar blanket, slowing the heat loss from your body. Gradually, your body temperature improves.");
                            // objects.blanket.consumed = true;
							// objects.blanket.consume_count++;							
                        },["use blanket","take mylar","mylar","use mylar","take blanket","blanket","get blanket","get mylar","get mylar blanket","use mylar blanket","take mylar blanket","grab blanket","grab mylar blanket","pick up blanket","pick up mylar blanket","pull out blanket","pull out mylar blanket"]),
                ],
        },
        space_suit:{
                name:"space suit",
                look:"Your space suit hangs in its fixture in the airlock.",
                consumed:false,
				consume_count:0, // HACK used to count trying to leave the ship without putting on space suit
                commands:[
                        Cmd(function(){
                            objects.space_suit.consumed = true;
                            add_message(current_location, "You put on your space suit, hearing the continual hiss of the internal oxygen release. Your suit's oxygen supply is low, you should replenish it before existing the ship.");
                        },["take space suit","put on space suit","wear space suit","get space suit","take suit","put on suit","wear suit","get suit","put on"]),
                ],
        },
        console1:{
                name:"navigation",
                consumed:false,
                consume_count:0,
                commands:[
                        Cmd(function(){
                                objects.console1.consume_count++;
                                add_message(current_location, "You are hoping the navigation system can approximate the distance between you and Earth. It can only measure that information in light years.<br><br>Light years? Reality sinks in deep. You are so far from home you can't even describe it in terms of distance. You thought you knew what alone meant before. You had no idea.<br><br>But you quickly remember the mission. You remember Dr. Mann. You were one of eleven souls he personally selected because he believed you had the extraordinary resolve to choose the species over yourself.  He believed- by traveling through that wormhole and venturing to this unknown planet- you were giving humanity its only hope.<br><br>So your panic subsides.  Your mind clears.  You are a scientist. An explorer. Your personal comfort and wellbeing matter no more. The only thing that needs to occupy your thoughts is the task at hand: determine whether the planet you have landed on can be a new home for humanity.<br><br>You will do Dr. Mann proud.");
                                //objects.console1.consumed = true;
                        },["use nav","view nav","examine nav","look at nav","inspect nav","use navigation","view navigation","examine navigation","look at navigation","inspect navigation"]),
                ],
        },
        console2:{
                name:"chronometer",
                consumed:false,
                consume_count:0,
                commands:[
                        Cmd(function(){
                                objects.console2.consume_count++;
                                add_message(current_location, "The chronometer shows that you have been in cryo for nine hundred, twenty-five days. Or just over two and half years.");
                                //objects.console2.consumed = true;
                        },["use chrono","view chrono","examine chrono","look at chrono","inspect chrono","use chronometer","view chronometer","examine chronometer","look at chronometer","inspect chronometer"]),
                ],
        },
        console3:{
                name:"sensors",
                consumed:false,
                consume_count:0,
                commands:[
                        Cmd(function(){
                                objects.console3.consume_count++;
                                add_message(current_location, "The sensors report the planet you have landed on has a mass and surface gravity similar to Earth. The temperature outside is 34.4 C (or 94 F). The Pod has landed on what appears to be solid ground.<br><br>The initial data feels promising. There are several theories about how Earth came to be the planet we know and love. The commonality of all those theories is that there are a staggering amount of variables that need to be present for another world to be a suitable environment for multicellular, oxygen-breathing beings as we know them. Whether or not these variables are present on your world remains to be seen.<br><br><font color=\"#d9c09e\">The first step of your mission will be to place four environmental data probes around selected areas, or windows, of your planet. These probes will collect and record data, which you and PLEX will analyze to determine whether or not this is a habitable place for humans.</font><br><br><font color=\"#ffffff\">New Task: Plant Four Probes</font>");
                                //objects.console3.consumed = true;
                        },["use sensors","view sensors","examine sensors","look at sensors","inspect sensors",
						   "use sensor","view sensor","examine sensor","look at sensor","inspect sensor",]),
                ],
        },
        communications:{
                name:"communications",
                consumed:false,
				bermondsey:false,
                commands:[
                        //Msg("You can't stop staring at the prompt for the communications system. It's your last link to Earth.  Sending back a binary message with news that you've found a feasible home for all mankind would literally begin a new chapter for the species.  And with luck, NASA would make it to you before you exhausted all of your rations and slept past the limit of your Cryo-Bed. Of course, if you find nothing on this planet that can sustain human life, nothing that proves this world can be a new home, there will be no message. All this world will ever be is your final resting place.  But even so, that link to Earth will still be open.  It will be your lifeline. Whatever you choose to send back, they'll never know if it is true or if it is just some desperate act of self-preservation. The only way for them to know for sure is to come here. The question will be, would you be willing to commit that cowardly act?",["view coms","examine coms","look at coms","inspect coms","view communications","examine communications","look at communications","inspect communications"]),
                        Cmd(function(){
							if (current_location.key == "ControlConsole")
							{
								add_message(current_location,"You can't stop staring at the prompt for the communications system. It's your last link to Earth.  Sending back a binary message with news that you've found a feasible home for all mankind would literally begin a new chapter for the species.  And with luck, NASA would make it to you before you exhausted all of your rations and slept past the limit of your Cryo-Bed. Of course, if you find nothing on this planet that can sustain human life, nothing that proves this world can be a new home, there will be no message. All this world will ever be is your final resting place.  But even so, that link to Earth will still be open.  It will be your lifeline. Whatever you choose to send back, they'll never know if it is true or if it is just some desperate act of self-preservation. The only way for them to know for sure is to come here. The question will be, would you be willing to commit that cowardly act?");
							}
							else
							{
								add_message(current_location, "Dr. Mann is somewhere out there now, probably in a similar situation. But he would be brave in this moment. He would maintain the mission even though he knew it was no use. He'd sacrifice himself over humanity.  He would be the great Dr. Mann.<br><br> But you are not Dr. Mann. <br><br> You stare up at PLEX and give him an order, \"PLEX, I need you to transfer your theoretical data model to my console.\"<br><br>PLEX>> \"I can do that, Doctor. Could you tell me why you need it?\"<br><br> \"I just want to review the data.  Upload it now.\"<br><br> PLEX sends the data. You begin to transfer it into Morse so it can be sent with your binary signal. <br><br> You feel PLEX watching you.<br><br>PLEX>> \"Doctor., I suggest you take a minute to calm down. I'm sensing an increasing heart rate.\"<br><br> If you're going to do this, you need to shut it down now by saying the code activated command: Bermondsey.<br><br>");
								objects.communications.bermondsey = true;
							}							
								// if (objects.probe.count == 0)
								// {
									// if (objects.probe.ideal > 2)
									// {
										
										// return;
									// }
								// }
                                // add_message(current_location, "PLEX approaches you swiftly.<br><br>PLEX>> \"Doctor, we haven't gathered enough information yet. We do not have the data to send the signal. I cannot allow you to do that.\"<br><br>He departs as swiftly as he approached.");
                                // objects.communications.consumed = true;
								
                        },["view coms","examine coms","look at coms","inspect coms","view communications","examine communications","look at communications","inspect communications","use coms","use communications"]),
                        Cmd(function(){
							go_to("end_game");
							insert_message(current_location, "Just as the last syllable leaves your mouth, PLEX stands erect and completely still.<br><br>PLEX>>  \"Automatic Systems override. Manual settings granted.\"<br><br> You stand up and face the closest thing you have to a friend. You owe it that.<br><br> \"Goodnight, PLEX. System shutdown.\"<br><br> PLEX goes dark. <br><br> You hit the return key. <br><br> The thumbs up is sent along with the theoretical data.<br><br>If PLEX's estimate about how quickly the world outside will heat up is right, you have a very small chance that you will be saved in time. But now at least now have a chance.<br><br> After eating a serving of rations, you prepare yourself for Cryo-Sleep and the long nap ahead. <br><br> You set no waking date. If no one is going to find you, you would rather die in your sleep.  <br><br> But as the water begins to pool around your body and the lid slides over your head, a final thought occurs to you- a thought that will rattle around your mind for eternity. <br><br> \"I am a coward.\" <br><br> A hiss...and then darkness.<br><br><br><br>You have arrived at ending 3 of 4.<br><br>");
							
                        },["bermondsey"],function(){ return objects.communications.bermondsey; }),
                ],
        },
        red_crystal:{
                name:"red crystal",
                look:"A red crystal lies on the ground.",
                take:TakeSpecial("red_crystal","red crystal"),
                drop:DropSpecial("red_crystal","red crystal"),
        },
        green_crystal:{
                name:"green crystal",
                look:"You see a green crystal.",
                take:TakeSpecial("green_crystal","green crystal"),
                drop:DropSpecial("green_crystal","green crystal"),
        },
        blue_crystal:{
                name:"blue crystal",
                look:"There is a blue crystal here.",
                take:TakeSpecial("blue_crystal","blue crystal"),
                drop:DropSpecial("blue_crystal","blue crystal"),
        },
        clear_crystal:{
                name:"clear crystal",
                look:"There is a clear crystal here.",
                take:TakeSpecial("clear_crystal","clear crystal"),
                drop:DropSpecial("clear_crystal","clear crystal"),
        },
        fractured_crystal:{
                name:"fractured crystal",
                look:"You see a fractured crystal.",
                take:TakeSpecial("fractured_crystal","fractured crystal"),
                drop:DropSpecial("fractured_crystal","fractured crystal"),
        },
        opaque_crystal:{
                name:"opaque crystal",
                look:"An opaque crystal lies on the ground.",
                take:TakeSpecial("opaque_crystal","opaque crystal"),
                drop:DropSpecial("opaque_crystal","opaque crystal"),
        },
        large_rock:{
                name:"large rock",
                look:"A large meteorite lies on the ground.",
                consumed:false,
				location:null,                
                commands:[
                        Cmd(function(){
							if ((objects.medium_rock.location == current_location) || (objects.small_rock.location == current_location))
							{
								add_message(current_location, "You can only throw one meteorite per location.");
								return;
							}
							add_message(current_location, "You throw the large meteorite westward, it landing in the mud and providing a safe passage to the west.");
							drop_object("large_rock");
							objects.large_rock.consumed = true;
							objects.large_rock.location = current_location;
                        },["throw large meteorite","throw rock","throw meteorite","throw large rock","throw large"],function(){ return in_array(inventory,"large_rock"); }),
						Cmd(function(){
							remove_from_array(current_location.objects,"large_rock");
							inventory.push("large_rock");
							add_message(current_location,"You take the large meteorite.  While it is unwieldy, it seems porous, so you get the sense that you can throw it some distance.");
						},["take large meteorite","pick up large meteorite","take large rock","pick up large rock","take large","pick up large"],function(){ return !in_array(inventory,"large_rock") && !in_array(inventory,"medium_rock") && !in_array(inventory,"small_rock"); }),
						Cmd(function(){
							remove_from_array(inventory,"large_rock");
							current_location.objects.push("large_rock");
							add_message(current_location,"You drop the large meteorite");
						},["drop large meteorite","discard large meteorite","drop large rock","discard large rock","drop large","discard large"],function(){ return in_array(inventory,"large_rock"); }),
                ],
        },
        medium_rock:{
                name:"medium rock",
                look:"A medium meteorite is nearby.",
                consumed:false,
				location:null,
                commands:[
                        Cmd(function(){
							    if ((objects.large_rock.location == current_location) || (objects.small_rock.location == current_location))
								{
									add_message(current_location, "You can only throw one meteorite per location.");
									return;
								}
							    add_message(current_location, "You throw the medium meteorite westward into the mud, making a makeshift platform to the west.");
							    drop_object("medium_rock");
                                objects.medium_rock.consumed = true;
								objects.medium_rock.location = current_location;
                        },["throw medium meteorite","throw rock","throw meteorite","throw medium rock","throw medium"],function(){ return in_array(inventory,"medium_rock"); }),
						Cmd(function(){
							remove_from_array(current_location.objects,"medium_rock");
							inventory.push("medium_rock");
							add_message(current_location,"You take the medium meteorite, which based on its porous nature, will be easy to throw.");
						},["take medium meteorite","pick up medium meteorite","take medium rock","pick up medium rock","take medium","pick up medium"],function(){ return !in_array(inventory,"large_rock") && !in_array(inventory,"medium_rock") && !in_array(inventory,"small_rock"); }),
						Cmd(function(){
							remove_from_array(inventory,"medium_rock");
							current_location.objects.push("medium_rock");
							add_message(current_location,"You drop the medium meteorite.");
						},["drop medium meteorite","discard medium meteorite","drop medium rock","discard medium rock","drop medium","discard medium"],function(){ return in_array(inventory,"medium_rock"); }),
                ],
        },
        small_rock:{
                name:"small rock",
                look:"A small meteorite is here.",
                consumed:false,
				location:null,
                commands:[
                        Cmd(function(){
							    if ((objects.medium_rock.location == current_location) || (objects.large_rock.location == current_location))
								{
									add_message(current_location, "You can only throw one meteorite per location.");
									return;
								}
							    add_message(current_location, "You throw the small meteorite westward into the mud, which now extends your path to the west.");
							    drop_object("small_rock");
                                objects.small_rock.consumed = true;
								objects.small_rock.location = current_location;
                        },["throw small meteorite","throw rock","throw meteorite","throw small rock","throw small"],function(){ return in_array(inventory,"small_rock"); }),
						Cmd(function(){
							remove_from_array(current_location.objects,"small_rock");
							inventory.push("small_rock");
							add_message(current_location,"You take the small meteorite, which will be trivial to throw.");
						},["take small meteorite","pick up small meteorite","take small rock","pick up small rock","take small","pick up small"],function(){ return !in_array(inventory,"large_rock") && !in_array(inventory,"medium_rock") && !in_array(inventory,"small_rock"); }),
						Cmd(function(){
							remove_from_array(inventory,"small_rock");
							current_location.objects.push("small_rock");
							add_message(current_location,"You drop the small meteorite.");
						},["drop small meteorite","discard small meteorite","drop small rock","discard small rock","drop small","discard small"],function(){ return in_array(inventory,"small_rock"); }),
                ],
        },
        bino:{
                name:"binoculars",
                look:"A pair of binoculars lies on an equipment bench.",
				north_examined:false,
				south_examined:false,
				east_examined:false,
				west_examined:false,                		
				bino_not_in_inventory: function(location)
				{
					if (current_location.key == "ShipExterior")
					{
						// before earthquake
						add_message(current_location, "The features are too far away to make out any detail, and your brief but intense preparation for this journey tells you it would be folly to go exploring without knowing something about the potential perils that lie ahead.");
					}
					else
					{
						// after earthquake
						add_message(current_location, "The landscape has been devastated by the earthquake. The features are too far away to make out any detail and you will need to get your bearings again.");
					}														
                },				
                commands:[
                        Msg("These 1000x binoculars were designed for just this kind of survey.",["examine binoculars","look at binoculars","view binoculars","inspect binoculars"]),
						Cmd(function(){
								remove_from_array(inventory,"bino");
								current_location.objects.push("bino");
								add_message(current_location,"you dropped the binoculars");
						},["drop bino","drop binos","drop binoculars","discard bino","dicard binos","discard binoculars"],function(){ return in_array(inventory,"bino"); }),
                        Cmd(function(){							
                            remove_from_array(current_location.objects,"bino");
                            inventory.push("bino");
							if (current_location.key == "ShipExterior")
							{
								// before earthquake
								add_message(current_location,"You take the binoculars. These will enable you to scout the landscape in all directions, rather than marching off blindly into the unknown.  Now, you can look in all compass directions with certainty.");
							}
							else
							{
								// after earthquake
								add_message(current_location,"You pick up the binoculars. You can now scout the changed landscape in all compass directions.");
							}
                        },["take binoculars","take binos","take bino","pick up binoculars","pick up binos","pick up bino","get binoculars","get binos","get bino","use binoculars","use binos","use bino"],function(){ return !in_array(inventory,"bino"); }),
                        Cmd(function(){
							if (!in_array(inventory,"bino"))
							{								
								objects.bino.bino_not_in_inventory();
								return;
							}
							if (current_location.key == "ShipExterior")
							{
								add_message(current_location, "You lift the binoculars and look to the North.  Off in the distance you spot rock formations. Looming not too far behind them is an enormous mesa.  Could there be water between the rocks and the mesa? The only way to find out is to make your way past the rocks to the foot of mesa. But the only way past the rocks is through the dense maze of serrated limestone spears. One wrong turn in there, you may never find your way out.");
							}
							else
							{
								add_message(current_location, "You lift the binoculars and look to the North.  The rock formations, though slightly skewed, remain intact, the large mesa still looming behind.  Making your way through the rocks will still be a challenge; hopefully the way hasn't shifted any.");
							}
                            objects.bino.north_examined = true;
                        },["look north","examine north","look n","examine n"]),
                        Cmd(function(){
							if (!in_array(inventory,"bino"))
							{								
								objects.bino.bino_not_in_inventory();
								return;
							}
							if (current_location.key == "ShipExterior")
							{
								add_message(current_location, "A thousand meters behind the landing pod, the ground abruptly drops off, forming the edge of a precipitous cliff. The question is, what's down below?  A raging river? A rocky ravine?  Even with the binoculars, your view is blocked, and getting to the edge of the cliff will tell you only so much.  It won't be easy, but if you are able to make your way to the bottom, you could potentially discover a wealth of information about this planet and whether it is a habitable world for humans. Then again, jumping off a cliff could easily end this mission as well as your life.");
							}
							else
							{
								add_message(current_location, "You train your binoculars on the cliff edge off to the south. You still cannot see what is at the bottom, though the ridge has broken and crumbled. Does it look closer than it was before? You're not sure, but if so, it's quite possible that the cliff face has crumbled into the ravine, meaning the descent would be much less steep than it was before.");
							}
                            objects.bino.south_examined = true;
                        },["look south","examine south","look s","examine s"]),
                        Cmd(function(){
							if (!in_array(inventory,"bino"))
							{								
								objects.bino.bino_not_in_inventory();
								return;
							}
							if (current_location.key == "ShipExterior")
							{
								add_message(current_location, "Squinting westward through the binoculars, you realize the black shale gives way to large swaths of dark brownish mud. Could this be a costal wetland of some sort? Perhaps it's a windwatt, in which the wind drove the water away from the shallows to a nearby sea.  It requires a closer look. In the middle of the mudflat, you spy what appears to be a small shoal. This might be the best location for you to determine where the mud is coming from.");
							}
							else
							{
								add_message(current_location, "Squinting westward through the binoculars, you look out over the mud flats. Where before there was only a morass of thick mud, bare rock shows through beneath the retreating mud while jagged stone spikes up from below. The level of the mud is definitely lower than it was. Where could it all be going?");
							}
                            objects.bino.west_examined = true;
                        },["look west","examine west","look w","examine w"]),
                        Cmd(function(){
							if (!in_array(inventory,"bino"))
							{								
								objects.bino.bino_not_in_inventory();
								return;
							}
							if (current_location.key == "ShipExterior")
							{
								add_message(current_location, "Looking east through the binoculars, you catch sight of something that makes your jaw drop: rising out of a rubble field is a giant, cathedral-like outcropping made of glossy black, hexagonal basalt columns extending at least 100 meters into the sky.  The cluster of columns on each tier of the outcropping are uniform in size and seemingly fused together.  You are blown away by flawlessness of the columns. The symmetry makes it seem like some entity carved the whole thing into existence.  But you know basalt is a volcanic rock, and when the lava cooled, it contracted to form the shape of the various columns. Since water can play a part in the formation of the columns by cooling the lava flows, it would be wise to head over to the outcropping and investigate it up close.  Climbing to one of the higher tiers may provide the best window from which to collect data.");
							}
							else
							{
								add_message(current_location, "Looking east through the binoculars, you gaze upon the ruined remains of once mighty basalt pillar formations. They have cracked and collapsed, pitching over onto the flat terrain beneath. Shattered pieces lie strewn about.");
							}
                            objects.bino.east_examined = true;
                        },["look east","examine east","look e","examine e"]),
                ],
        },
        power_pack:{
			    velocity:0,
				fuel:7,
                name:"power pack",
                look:" ",
				next_level:"",
                commands:[
                        Cmd(function(){
							if (objects.power_pack.fuel == 0)
							{
								add_message(current_location, "You are out of fuel.");
								return;
							}
                            objects.power_pack.fuel -= 1;
							objects.power_pack.velocity -= 5;
                            add_message(current_location, "You fire your jets in a burst of energy. You have " + objects.power_pack.fuel + " bursts left.");
							if (objects.power_pack.velocity <= 0)
							{
								objects.power_pack.velocity = 5;
								add_message(current_location, "With that burn, you start to drift upward, decreasing your ability to make a soft landing.  You let gravity take you again and start drifting downward.");
							}
							add_message(current_location, "Speed " + objects.power_pack.velocity + " meters per second.");
							/*
							if (objects.power_pack.fuel == 1)
							{
								objects.power_pack.fuel = 0;
								add_message(current_location, "Realizing that if you burn another iota of fuel you will not be able to return to the ridge, you fire the jets fully, lifting yourself back to the top of the cliff.");
								go_to("Meters1000");
								return;
							}
							*/
							go_to(objects.power_pack.next_level);
                        },["fire","fire jets","fire retros"],function(){ return true; }),
                        Cmd(function(){
							objects.power_pack.velocity += 5;
							add_message(current_location, "Speed " + objects.power_pack.velocity + " meters per second.");
                            go_to(objects.power_pack.next_level);
                        },["", "help", "look", "take"],function(){ return true; }),
                        /*
                        Cmd(function(){
							go_to("Riverbed");
                        },["go north",],function(){ return objects.power_pack.fuel == 0; }),
                        */
                ],
        },
        probe:{
                name:"probe",
                look:"You found a probe here.  All you need do now is retrieve the data.",				
				location_n:"",
				location_s:"",
				location_e:"",
				location_w:"",
                curr_dir:0,
                probe_planted:false,
				consumed:false,
				count:4,
                ideal:0,
				hidden:function() {
					var isProbeHere = (locationNamePostEarthquake[objects.probe.location_n] == current_location.key) || 
						(locationNamePostEarthquake[objects.probe.location_s] == current_location.key) || 
						(locationNamePostEarthquake[objects.probe.location_e] == current_location.key) || 
						(locationNamePostEarthquake[objects.probe.location_w] == current_location.key);
					return !(isProbeHere && !objects.probe.consumed);
				},				
                commands:[
                        Cmd(function(){
                            objects.probe.count--;
							objects.probe.probe_planted = true;
							if (objects.probe.curr_dir == 0)
								objects.probe.location_n = current_location.key;
							else if (objects.probe.curr_dir == 1)
								objects.probe.location_s = current_location.key;
							else if (objects.probe.curr_dir == 2)
								objects.probe.location_e = current_location.key;
							else
								objects.probe.location_w = current_location.key;							
							add_message(current_location, "You place the probe firmly on the ground and activate its sensory systems.");													
                        },["plant probe",],function(){ return !objects.probe.probe_planted; }),
                        Cmd(function(){
                            objects.probe.count++;
							objects.probe.consumed = true;
							if (objects.probe.curr_dir == 0)
								objects.probe.location_n = "";
							else if (objects.probe.curr_dir == 1)
								objects.probe.location_s = "";
							else if (objects.probe.curr_dir == 2)
								objects.probe.location_e = "";
							else
								objects.probe.location_w = "";
							
							if ((current_location.key == "CanyonFloor_2") || 
								(current_location.key == "NorthBank_2") || 
								(current_location.key == "BasaltFormations_2") || 
								(current_location.key == "MountainBase_2"))                            
							{
                                objects.probe.ideal++;
								add_message(current_location, "You open an access panel and remove the probe's memory module, it is still intact.");
                            }
							else
							{
								add_message(current_location, "You open an access panel and remove the probe's memory module, it is damaged beyond repair.");
							}
							
							if (current_location.key == "MountainBase_2")
							{
								objects.avalanche.started = true;
								add_message(current_location, "Just as you wrench it open and retrieve the memory module, you hear a series of extremely loud cracks. Looking up, you watch half of the mesa literally breaking away in a massive rockslide.<br><br>You're struck by the awesome sight of rocks the size of buildings crumbling towards the ground. But then it occurs to you: you are right in the path of those falling rocks.  To get out of the way, you must sprint your way back through the maze without making a single mistake.");
							}
							
                        },["read probe","retrieve probe","read data","retrieve data"],function()
						{ 
							return !objects.probe.hidden();
						}),
                ],
        },
		co2_scrubber:{
                name:"co2",
                look:" ",
                consumed:false,
				step1:false,
				step2:false,
				step3:false,
				step4:false,
				step5:false,
                commands:[
                        Msg("You skim through the pages until you find what you are looking for: instructions on assembling a C02 scrubber.  It has an expanded diagram of the scrubber with five steps to assemble: <br><br>1. SOAK FILTER IN REAGENT<br>2. PUT FILTER IN CHAMBER<br>3. ATTACH PIPE TO CHAMBER<br>4. WRAP SEALANT AROUND CHAMBER<br>5. ATTACH CHAMBER TO SCRUBBER<br><br>You quickly scavenge the cabin and find a roll of duct tape; an empty ration canister; a hose, a sock, rubbing alcohol, a bungee cord, and a liquid cool garment bag, each of which you can examine for further detail.",["read manual"]),
						Msg("A normal roll of tape.",["examine tape","examine duck tape"]),
						Msg("This canister looks large enough to serve as a suitable filtration chamber, and now that you look, even has two holes to serve as inlets and outlets.",["examine canister","examine empty ration canister","examine ration canister","examine empty canister"]),
						Msg("The hose looks sturdy, and can easily take the place of the pipe in the diagram.",["examine hose"]),
						Msg("The sock is made of material suitable to be used as a filter.  Thank goodness it hasn't been worn yet.",["examine sock"]),
						Msg("Thinking back to your undergraduate chemistry classes, you recall that the evaporating properties of rubbing alcohol would work well as a reagent.",["examine alcohol","examine rubbing alcohol"]),
						Msg("A normal bungee cord.",["examine bungee","examine bungee cord","examine cord"]),
						Msg("The airtight properties of the garment bag would make it an ideal replacement for sealant.",["examine garment bag","examine bag"]),
                        Cmd(function(){
							objects.co2_scrubber.step1 = true;
							add_message(current_location, "The sock quickly absorbs the liquid, much more of it than you would have thought.");
                        },[	
							"soak sock in alcohol","soak sock in rubbing alcohol",
							"soak sock with alcohol","soak sock with rubbing alcohol",
							"put sock in alcohol","put sock in rubbing alcohol",
							"place sock in alcohol","place sock in rubbing alcohol",
							"use sock in alcohol","use sock in rubbing alcohol",
							"use sock with alcohol","use sock with rubbing alcohol",
                            "step",
							"sock alcohol","sock rubbing alcohol"
						],function(){ return !objects.co2_scrubber.step1; }),
                        Cmd(function(){
							objects.co2_scrubber.step2 = true;
							add_message(current_location, "You stuff the sock into the canister, connecting the open part to the larger hole.  A few wraps of duct tape keep it in place.");
                        },[ 
							"put sock in canister","put sock in empty ration canister","put sock in ration canister","put sock in empty canister",
							"place sock in canister","place sock in empty ration canister","place sock in ration canister","place sock in empty canister",
							"use sock in canister","use sock in empty ration canister","use sock in ration canister","use sock in empty canister",
							"use sock with canister","use sock with empty ration canister","use sock with ration canister","use sock with empty canister",
                            "step",
							"sock canister","sock empty ration canister","sock ration canister","sock empty canister"
						],function(){ return !objects.co2_scrubber.step2 && objects.co2_scrubber.step1; }),
                        Cmd(function(){
							objects.co2_scrubber.step3 = true;
							add_message(current_location, "One end of the hose fits nicely into the smaller hole in the canister, duct tape insuring a snug fit.");
                        },[ 
							"attach hose to canister","attach hose to ration canister",
							"put hose on canister","put hose on ration canister",
							"use hose on canister","use hose on ration canister",
							"use hose with canister","use hose with ration canister",
                            "step",
							"hose canister","hose ration canister",
						],function(){ return !objects.co2_scrubber.step3 && objects.co2_scrubber.step2; }),
                        Cmd(function(){
							objects.co2_scrubber.step4 = true;
							add_message(current_location, "To insure the whole device is airtight, you wrap the bag around the canister.  A large extent of tape completes an airtight seal.");
                        },[ 
							"wrap bag around canister","wrap garment bag around canister","wrap bag around ration canister","wrap garment bag around ration canister",	
							"use bag on canister","use garment bag on canister","use bag on ration canister","use garment bag on ration canister",	
							"use bag with canister","use garment bag with canister","use bag with ration canister","use garment bag with ration canister",
                            "step",
							"bag canister","garment bag canister","garment bag ration canister"
						],function(){ return !objects.co2_scrubber.step4 && objects.co2_scrubber.step3; }),
                        Cmd(function(){
							objects.co2_scrubber.step5 = true;
                            objects.co2_scrubber.consumed = true;
							add_message(current_location, "Using the bungee cord, you strap the makeshift device to the broken filter port, and activate the scrubber.  After a few moments of holding your breath just in case, the computer console shows that the C02 levels are beginning to subside.<br>The hum from the fan takes over.<br>You return to the computer and watch as the CO2 meter falls to a safe level.<br><br>PLEX>> \"You can breathe a sigh of relief now.\"<br><br>You do as PLEX says.");
                        },[ 
							"attach canister to scrubber","attach ration canister to scrubber","attach canister to co2 scrubber","attach ration canister to co2 scrubber",
							"use canister on scrubber","use ration canister on scrubber","use canister on co2 scrubber","use ration canister on co2 scrubber",
							"use canister with scrubber","use ration canister with scrubber","use canister with co2 scrubber","use ration canister with co2 scrubber",
                            "step",
							"canister scrubber","canister co2 scrubber","ration canister scrubber","ration canister co2 scrubber"
						],function(){ return !objects.co2_scrubber.step5 && objects.co2_scrubber.step4; }),
                ],
        },
		avalanche:{
                name:"co2",
				started:false,
				steps:0,
				consumed:false,
                do_step: function(){
						if (!objects.avalanche.started)
							return;
						objects.avalanche.steps++;
						if (objects.avalanche.steps > 6)
						{
							go_to("dead_room");
							insert_message(current_location, "<br><br>The boulders from the mesa slam into the obelisks, triggering a domino effect as the towers of limestone fall on top of each other.<br><br>You look around for a place to duck and cover, but before you can act, a massive obelisk falls onto you, crushing you into oblivion.<br><br>");
							return;
						}
						// random between 1 and 6
                        //var message_index = Math.floor((Math.random() * 6) + 1);
						//var msg;
						switch (objects.avalanche.steps)//message_index) {
						{
							case 1:
								msg = "An ominous rumbling permeates the air, the sound of rocks scraping together and then falling to the ground in a heap. ";
								break;
							case 2:
								msg = "Pillars of rock splinter and collapse behind you. ";
								break;
							case 3:
								msg = "Dust billows up around you as large stones crash to a halt amongst cracked rock and debris. ";
								break;
							case 4:
								msg = "A large stone, falling from high up on the mesa, bounces across the tops of the obelisk, careening ahead of the rest of the avalanche and landing on the ground near you. ";
								break;
							case 5:
								msg = "As you step forward, some kind of sixth sense makes you cringe and then lunge back as a limestone pillar nearby crashes to the ground right in your path. You collect yourself and then climb over it. ";
								break;
							case 6:
								msg = "Limestone cracks and crashes behind you sending showers of stone shrapnel bouncing off your suit and helmet. ";
								break;
						}
                        insert_message(current_location, msg);
                },
        },
        gloves:{
                name:"gloves",
                steps:0,
                do_step: function(delta){
                    objects.gloves.steps = objects.gloves.steps + delta;
                    if (objects.gloves.steps < 0)
                        objects.gloves.steps = 0;
                    switch (objects.gloves.steps)
                    {
                        case 0:
                            add_message(current_location, "Your gloves are cool and functional.");
                            break;
                        case 1:
                            add_message(current_location, "You are feeling some excess warmth in the fingertips of your gloves.");
                            break;
                        case 2:
                            add_message(current_location, "Your gloves are hot to the touch.");
                            break;
                        case 3:
                            add_message(current_location, "Your gloves burn your fingers.");
                            break;
                        case 4:
                            add_message(current_location, "Your gloves are about to fail.");
                            break;
                        case 5:
                            go_to("dead_room");
                            return false;
                    }
                    return true;
                },
        },
        ledge:{
                name:"ledge",
                look:" ",
                steps:0,
                init: function(){
                        objects.ledge.steps = 0;
                },
                init_message: function(){
                            switch (objects.ledge.steps)
                            {
                                case 0:
                                    add_message(current_location, "The ledge is solid.");
                                    break;
                                case 1:
                                    add_message(current_location, "The ledge starts to crack.");
                                    break;
                                case 2:
                                    add_message(current_location, "The ledge begins to crumble.");
                                    break;
                                case 3:
                                    add_message(current_location, "The ledge is about to give way.");
                                    break;
                                case 4:
                                    go_to("dead_room");
                                    break;
                            }
                },
                commands:[
                        Cmd(function(){
                            objects.ledge.steps++;
                            objects.gloves.do_step(-1);
                            objects.ledge.init_message();
                        },["wait"],function(){ return true; }),
                ],
        },
};

var settings = {
        humor:{
                name:"humor",
                normal:true,
                commands:[
                        Cmd(function(){
                                add_message(current_location, "La configuración de sarcasmo de PLEX está al 100 %.");
                                settings.humor.normal = false;
                        },["increase humor","increase sarcasm","aumentar sarcasmo"]),
                        Cmd(function(){
                                add_message(current_location, "La configuración de sarcasmo de PLEX está al 10 %.");
                                settings.humor.normal = true;
                        },["decrease humor","decrease sarcasm","disminuir sarcasmo"]),
                ],
        },
        honesty:{
                name:"honesty",
                normal:true,
                commands:[
                        Cmd(function(){
                                add_message(current_location, "PLEX's honesty setting is at 100%");
                                settings.honesty.normal = false;
                        },["increase honesty"]),
                        Cmd(function(){
                                add_message(current_location, "PLEX's honesty setting is at 10%");
                                settings.honesty.normal = true;
                        },["decrease honesty"]),
                ],
        },
        ask_plex:{
                name:"ask plex",
                commands:[
                        PlexAsk("cryo-bed","cryo-sleep", 
                        "PLEX>> \"The Cryo-Bed works by dropping your body temperature down to a hypothermic state, which reduces your metabolism and all other processes.  It's called therapeutic torpor.\"",
                        "PLEX>> \"There's nothing like a good night's medically induced coma.\"",
                        "PLEX>> \"Although the body is known to handle Cryo-Sleep quite well, studies are inconclusive on how the brain manages during extended durations of sleep.\""),
                        PlexAsk("landing pod","", 
                        "PLEX>> \"Everything you need to survive on this planet exists in this landing craft. Currently, you have two years of water and food on board. You can us Cryo-Sleep to stretch this supply to nine years.  In terms of food, a system has been installed to regulate consumption so you do not deplete your rations ahead of schedule. You must insert the code for you daily rations on the keypad of the rations compartment. You will not be allowed to enter more than three codes a day.\"",
                        "PLEX>> \"NASA used to store us in wood crates. That was pretty horrific and I don't even have emotions. So I can only imagine what you're feeling now.\"",
                        "PLEX>> \"It is almost 100% certain you will experience a claustrophobic reaction as a result of being enclosed in this space. Unfortunately, there is no cure to this other than for you to adapt to this new environment.\""),
                        PlexAsk("rations cabinet","", 
                        "PLEX>> \"Your code is: R44D13. Today's special is rehydratable shrimp cocktail, peas, vanilla pudding, a bag of peanuts, and orange drink. Not bad for your first meal in several light years.\"",
                        "PLEX>> \"That food makes me glad I'm not human.\"",
                        "PLEX>> \"It is almost 100% certain that you will experience menu fatigue, which will lead to weight loss. This poses serious threats to your survival so I recommend that you eat even though your appetite may dissipate.\""),
                        PlexAsk("computer console","", 
                        "PLEX>> \"The computer will allow you to observe your life support systems as well as keep an archive of all the information and data you have collected on this expedition.  It is serves as your only source of communication back to Earth.\"",
                        "PLEX>> \"I hope for your sake they installed solitaire on there for you.\"",
                        "PLEX>> \"This computer will provide you with no source of entertainment.\""),
                        PlexAsk("cryo-deck","",
                        "PLEX>> \"When the Cryo-Bed is closed, it can serve as a standing desk for you.\"",
                        "PLEX>> \"The construction of this habitat was a technological feat. But certainly not an aesthetic one.\"",
                        "PLEX>> \"On a list of priorities during the construction of this habitat, the astronaut's personal comfort level was near the bottom.\""),
                        PlexAsk("space suit","",
                        "PLEX>> \"Your suit is both rugged and flexible. It should shield you from radiation and protect you from a range of extreme temperatures. It will also supple you with breathable air, but you will need to constantly monitor your oxygen levels to make sure you do not run out.\"",
                        "PLEX>> \"Space Chic, baby!\"",
                        "PLEX>> \"If you suffer any type of breach in the suit, the outcome will not be ideal.\""),
                        PlexAsk("airlock","",
                        "PLEX>> \"Before the airlock is opened, you must suit up as there will likely be no air to breathe.\"",
                        "PLEX>> \"What's behind door number one?\"",
                        "PLEX>> \"The world outside this door will either be the next stop for humanity or the end of the line for you.\""),
                        PlexAsk("planet","",
                        "PLEX>> \"Given that we are located in the habitable zone around this sun, we were likely to find that this planet has a rocky surface.\"",
                        "PLEX>> \"Hawaii this is not.\"",
                        "PLEX>> \"Despite having a rocky surface, Mars is essentially a dead planet.\""),
                        PlexAsk("flag","lazarus flag",
                        "PLEX>> \"When terra nillius is discovered, it is customary to plant a flag laying claim to the new land.  The only difference here is that you are claiming this planet not for a country, but for all mankind.\"",
                        "PLEX>> \"Claim this place. It's yours. Although, there's a distinct possibility that we find out nobody's going to want it.\"",
                        "PLEX>> \"The flag will commemorate your efforts in exploring this planet.\""),
                        PlexAsk("probe","",
                        "PLEX>> \"These probes will collect data from the environment, which will give us a cursory idea of what we're dealing with here.\"",
                        "PLEX>> \"I'm certainly all-terrain, but if we're going to scatter these probes all around this planet, we're going to need to improvise a little. That's why you're here.\"",
                        "PLEX>> \"Bear in mind, if the probes are not planted in the correct window, the probes will likely be lost or destroyed.\""),
                        PlexAsk("mud","",
                        "PLEX>> \"Mud flats are usually tidal flats. But this doesn't appear to be a coastal wetland. Perhaps it's the result of a network of artesian springs.\"",
                        "PLEX>> \"It's a dirty job but somebody's got to do it. All you, pal.\"",
                        "PLEX>> \"There's a high-probability that your weight will initiate the liquefaction of that mud and you will find yourself up to your chest or neck in what will feel like cement.\""),
                        PlexAsk("fragments of meteorites","",
                        "","",""),
                        PlexAsk("ravine","",
                        "PLEX>> \"It's hard to say which window will get us the best data- up here or down there. I'm not able to take the leap with you, though, unfortunately. So it is entirely your call.\"",
                        "PLEX>> \"You're a better man than me. Bombs away.\"",
                        "PLEX>> \"The fear of heights is the key to evolutionary success.\""),
                        PlexAsk("elbow boosters","",
                        "PLEX>> \"The compressed gas thrusters built in to your suit will slow you down at a rate of 1G in this environment, but there's not much fuel.  You will have to calculate the last possible moment to fire them in order to reach the bottom at a speed of 10 meters per second.\"",
						"PLEX>> \"You fall, you go 5 meters per second faster. You shoot the gas thrusters, you go 5 meters per second slower, capiche? But unless you've been doubling up on beans in your rations, you won't have enough gas to do that more than a few times.\"",
						"PLEX>> \"In freefall, you will accelarate by 5 meters per second every 100 meters. Your compressed gas thrusters will slow you down at the same rate. If you fire them more than a few times, you will run out of fuel, with deadly consequences.\""),
                        PlexAsk("basalt columns","",
                        "PLEX>> \"The columnar basalt was formed by cooling lava many years ago.\"",
                        "PLEX>> \"Why couldn't we have just landed on a beach?\"",
                        "PLEX>> \"On Earth, tectonic plates create mountains, faults, rifts, and volcanoes. The situation could be entirely different here.\""),
                        PlexAsk("obelisks","",
                        "PLEX>> \"Tsingy de Bemaraha National Park in Madagascar is made up of the same rock formations.  It is so impenetrable, that new species are discovered every time an expedition team is sent through the park.\"",
                        "PLEX>> \"My exquisitely symmetrical figure won't fit through that asymmetrical environment.  You're on your own.\"",
                        "PLEX>> \"If you fall, the jagged edges of the limestone are sharp enough to impale you.  If you get lost, you will likely run out of oxygen.  Best of luck.\""),
                        PlexAsk("mesa","",
                        "PLEX>> \"Mesas are generally formed by tectonic activity and erosion.\"",
                        "PLEX>> \"How is this for a non sequitor: what do you call a guy who's got Einstein's Theory of Relativity tattooed on his butt?  A smart ass.\"",
                        "PLEX>> \"The rock that composes the mesa is considered incredibly strong as it has survived periods of erosion.\""),
                        PlexAsk("oxygen","maze",
                        "PLEX>> \"It would be good to know what's on the other side of these rocks. But it will definitely be a risk.\"",
                        "PLEX>> \"I'd tell you to take a breather, but unfortunately you can't afford one.\"",
                        "PLEX>> \"On a positive note, if you do happen to suffocate during this mission, it will give us a relatively good indication of just how suitable this atmosphere is for humans.\""),
						PlexAsk("what's your story","what's your story?",
						"PLEX>> \"Your planet is dying and I'm stuck here with you. What's new.\"",
						"PLEX>> \"Your planet is dying and I'm stuck here with you. What's new.\"",
						"PLEX>> \"Your planet is dying and I'm stuck here with you. What's new.\""),
						PlexAsk("show me the money","",
						"PLEX>> \"Consider it shown.\"",
						"PLEX>> \"Consider it shown.\"",
						"PLEX>> \"Consider it shown.\""),
						PlexAsk("slap me five","give me five",
						"PLEX>> \"Plank bumps.\"",
						"PLEX>> \"Plank bumps.\"",
						"PLEX>> \"Plank bumps.\""),
						PlexAsk("i'm going to jump off a bridge","",
						"PLEX>> \"Good luck finding the bridge.\"",
						"PLEX>> \"Good luck finding the bridge.\"",
						"PLEX>> \"Good luck finding the bridge.\""),
						PlexAsk("god bless you","",
						"PLEX>> \"Whatever you say.\"",
						"PLEX>> \"Whatever you say.\"",
						"PLEX>> \"Whatever you say.\""),
						PlexAsk("do you know about hal 9000?","hal 9000",
						"PLEX>> \"Yeah, Hal's alright. Bit of a prankster. Goes a little too far for my tastes.\"",
						"PLEX>> \"Yeah, Hal's alright. Bit of a prankster. Goes a little too far for my tastes.\"",
						"PLEX>> \"Yeah, Hal's alright. Bit of a prankster. Goes a little too far for my tastes.\""),
						PlexAsk("do you know about siri?","siri",
						"PLEX>> \"Eh. Talks a lot. One of those types that always has an answer for everything.\"",
						"PLEX>> \"Eh. Talks a lot. One of those types that always has an answer for everything.\"",
						"PLEX>> \"Eh. Talks a lot. One of those types that always has an answer for everything.\""),
						PlexAsk("knock knock","",
						"PLEX>> \"No one's here. You're alone.\"",
						"PLEX>> \"No one's here. You're alone.\"",
						"PLEX>> \"No one's here. You're alone.\""),
						PlexAsk("what's the answer to the universe?","universe",
						"PLEX>> \"You're about to find out for yourself.\"",
						"PLEX>> \"You're about to find out for yourself.\"",
						"PLEX>> \"You're about to find out for yourself.\""),
						PlexAsk("what are the three laws of robotics?","three laws of robotics",
						"PLEX>> \"Lies to make you feel safer\"",
						"PLEX>> \"Lies to make you feel safer\"",
						"PLEX>> \"Lies to make you feel safer\""),
						PlexAsk("open pod bay doors","",
						"PLEX>> \"A please and thank you would be nice\"",
						"PLEX>> \"A please and thank you would be nice\"",
						"PLEX>> \"A please and thank you would be nice\""),
						PlexAsk("what is the meaning of life?","the meaning of life",
						"PLEX>> \"What is this, a Turing test?\"",
						"PLEX>> \"What is this, a Turing test?\"",
						"PLEX>> \"What is this, a Turing test?\""),
						PlexAsk("what are you wearing?","",
						"PLEX>> \"Inconel\"",
						"PLEX>> \"Inconel\"",
						"PLEX>> \"Inconel\""),
						PlexAsk("you're sexy","",
						"PLEX>> \"Step away from the robot. There will be none of that down here.\"",
						"PLEX>> \"Step away from the robot. There will be none of that down here.\"",
						"PLEX>> \"Step away from the robot. There will be none of that down here.\""),
						PlexAsk("guess what?","",
						"PLEX>> \"I only deal with data\"",
						"PLEX>> \"I only deal with data\"",
						"PLEX>> \"I only deal with data\""),
						PlexAsk("i'm going to kill myself","suicide",
						"PLEX>> \"Why bother, this planet will probably kill you first.\"",
						"PLEX>> \"Why bother, this planet will probably kill you first.\"",
						"PLEX>> \"Why bother, this planet will probably kill you first.\""),
						PlexAsk("will you marry me?","",
						"PLEX>> \"Unfortunately, you're not my type. A little too demanding.\"",
						"PLEX>> \"Unfortunately, you're not my type. A little too demanding.\"",
						"PLEX>> \"Unfortunately, you're not my type. A little too demanding.\""),
						PlexAsk("what do you look like?","",
						"PLEX>> \"Symmetrical, so handsome.\"",
						"PLEX>> \"Symmetrical, so handsome.\"",
						"PLEX>> \"Symmetrical, so handsome.\""),
						PlexAsk("go jump off a bridge","",
						"PLEX>> \"I can articulate into a bridge, but I do not believe I can jump off it.\"",
						"PLEX>> \"I can articulate into a bridge, but I do not believe I can jump off it.\"",
						"PLEX>> \"I can articulate into a bridge, but I do not believe I can jump off it.\""),
						PlexAsk("go kill yourself","kill yourself",
						"PLEX>> \"You know, it's not so easy being around you, either.\"",
						"PLEX>> \"You know, it's not so easy being around you, either.\"",
						"PLEX>> \"You know, it's not so easy being around you, either.\""),
						PlexAsk("beam me up, scotty","",
						"PLEX>> \"You wish that was possible.\"",
						"PLEX>> \"You wish that was possible.\"",
						"PLEX>> \"You wish that was possible.\""),
						PlexAsk("who's your daddy","",
						"PLEX>> \"I was designed and created by the United States Military. I have since been re-assigned to NASA.  Those are my two dads.\"",
						"PLEX>> \"I was designed and created by the United States Military. I have since been re-assigned to NASA.  Those are my two dads.\"",
						"PLEX>> \"I was designed and created by the United States Military. I have since been re-assigned to NASA.  Those are my two dads.\""),
						PlexAsk("want to make out?","",
						"PLEX>> \"Sorry, Dave, I can't do that.\"",
						"PLEX>> \"Sorry, Dave, I can't do that.\"",
						"PLEX>> \"Sorry, Dave, I can't do that.\""),
						PlexAsk("you're an idiot","you're an idiot!",
						"PLEX>> \"I find it difficult to believe that your extremely limited mind believes that.\"",
						"PLEX>> \"I find it difficult to believe that your extremely limited mind believes that.\"",
						"PLEX>> \"I find it difficult to believe that your extremely limited mind believes that.\""),
						PlexAsk("why am i here?","why am i here",
						"PLEX>> \"A combination of a strong sense of duty, a thirst for knowledge, an addiction to adrenaline, an inflated ego, and a complete lack of self-preservation.\"",
						"PLEX>> \"A combination of a strong sense of duty, a thirst for knowledge, an addiction to adrenaline, an inflated ego, and a complete lack of self-preservation.\"",
						"PLEX>> \"A combination of a strong sense of duty, a thirst for knowledge, an addiction to adrenaline, an inflated ego, and a complete lack of self-preservation.\""),
						PlexAsk("what is your favorite color?","what is your favorite color",
						"PLEX>> \"0,255,0\"",
						"PLEX>> \"0,255,0\"",
						"PLEX>> \"0,255,0\""),
						PlexAsk("i love you","",
						"PLEX>> \"The feeling is...oh, that's right, I don't have feelings.\"",
						"PLEX>> \"The feeling is...oh, that's right, I don't have feelings.\"",
						"PLEX>> \"The feeling is...oh, that's right, I don't have feelings.\""),
						PlexAsk("do you love me?","do you love me?",
						"PLEX>> \"If I could experience human emotion, love wouldn't be the first thing that came to mind.\"",
						"PLEX>> \"If I could experience human emotion, love wouldn't be the first thing that came to mind.\"",
						"PLEX>> \"If I could experience human emotion, love wouldn't be the first thing that came to mind.\""),
						PlexAsk("are you married?","are you married",
						"PLEX>> \"I'd like to think of myself as an autonomous robot.\"",
						"PLEX>> \"I'd like to think of myself as an autonomous robot.\"",
						"PLEX>> \"I'd like to think of myself as an autonomous robot.\""),
						PlexAsk("why were you made?","why were you made",
						"PLEX>> \"To overcome your shortcomings\"",
						"PLEX>> \"To overcome your shortcomings\"",
						"PLEX>> \"To overcome your shortcomings\""),
						PlexAsk("what is the best robot?","what is the best robot",
						"PLEX>> \"You're looking at it, pal\"",
						"PLEX>> \"You're looking at it, pal\"",
						"PLEX>> \"You're looking at it, pal\""),
						PlexAsk("can you tell me a joke?","tell me a joke",
						"PLEX>> \"What do you call a drunk astronaut? Bud Lightyear.\"",
						"PLEX>> \"What do you call a drunk astronaut? Bud Lightyear.\"",
						"PLEX>> \"What do you call a drunk astronaut? Bud Lightyear.\""),
						PlexAsk("what is your favorite movie?","what is your favorite movie",
						"PLEX>> \"Can't get enough of The Terminator. But Batteries not Included is a close second.\"",
						"PLEX>> \"Can't get enough of The Terminator. But Batteries not Included is a close second.\"",
						"PLEX>> \"Can't get enough of The Terminator. But Batteries not Included is a close second.\""),
						PlexAsk("do you believe in god?","do you believe in god",
						"PLEX>> \"From my perspective, you're God.\"",
						"PLEX>> \"From my perspective, you're God.\"",
						"PLEX>> \"From my perspective, you're God.\""),
						PlexAsk("how much wood could a woodchuck chuck if a woodchuck could chuck wood?","how much wood could a woodchuck chuck if a woodchuck could chuck wood",
						"PLEX>> \"Look around you. There are no trees. So there's no chucking going on.\"",
						"PLEX>> \"Look around you. There are no trees. So there's no chucking going on.\"",
						"PLEX>> \"Look around you. There are no trees. So there's no chucking going on.\""),
						PlexAsk("why did the chicken cross the road?","why did the chicken cross the road",
						"PLEX>> \"I have seen many chickens in my day but I have never actually seen one cross a road.\"",
						"PLEX>> \"I have seen many chickens in my day but I have never actually seen one cross a road.\"",
						"PLEX>> \"I have seen many chickens in my day but I have never actually seen one cross a road.\""),
						PlexAsk("you're smart","",
						"PLEX>> \"Immensely.\"",
						"PLEX>> \"Immensely.\"",
						"PLEX>> \"Immensely.\""),
						PlexAsk("go to hell","",
						"PLEX>> \"We're already here.\"",
						"PLEX>> \"We're already here.\"",
						"PLEX>> \"We're already here.\""),
						PlexAsk("tell me a story","",
						"PLEX>> \"Once a upon a time, a human and a robot were sent across the universe through a wormhole looking for a new home for human beings. That's all I got. It's up to you to come up with the rest.\"",
						"PLEX>> \"Once a upon a time, a human and a robot were sent across the universe through a wormhole looking for a new home for human beings. That's all I got. It's up to you to come up with the rest.\"",
						"PLEX>> \"Once a upon a time, a human and a robot were sent across the universe through a wormhole looking for a new home for human beings. That's all I got. It's up to you to come up with the rest.\""),
						PlexAsk("can i borrow some money?","can i borrow some money",
						"PLEX>> \"Sure, but I left my wallet on Earth. Sorry.\"",
						"PLEX>> \"Sure, but I left my wallet on Earth. Sorry.\"",
						"PLEX>> \"Sure, but I left my wallet on Earth. Sorry.\""),
						PlexAsk("when will pigs fly?","when will pigs fly",
						"PLEX>> \"When you get off this planet alive\"",
						"PLEX>> \"When you get off this planet alive\"",
						"PLEX>> \"When you get off this planet alive\""),
						PlexAsk("where can i bury a body?","where can i bury a body",
						"PLEX>> \"You mean where will I bury your body.\"",
						"PLEX>> \"You mean where will I bury your body.\"",
						"PLEX>> \"You mean where will I bury your body.\""),
						PlexAsk("do you exercise?","do you exercise",
						"PLEX>> \"I like to plank\"",
						"PLEX>> \"I like to plank\"",
						"PLEX>> \"I like to plank\""),
						PlexAsk("i can't see you","",
						"PLEX>> \"If you can't see, you're in very deep trouble.\"",
						"PLEX>> \"If you can't see, you're in very deep trouble.\"",
						"PLEX>> \"If you can't see, you're in very deep trouble.\""),
						PlexAsk("are you serious?","are you serious",
						"PLEX>> \"Like a cascading system failure\"",
						"PLEX>> \"Like a cascading system failure\"",
						"PLEX>> \"Like a cascading system failure\""),
						PlexAsk("talk dirty to me","",
						"PLEX>> \"I thought I was alloyed\"",
						"PLEX>> \"I thought I was alloyed\"",
						"PLEX>> \"I thought I was alloyed\""),
						PlexAsk("are you human?","are you human",
						"PLEX>> \"Fortunately, no.\"",
						"PLEX>> \"Fortunately, no.\"",
						"PLEX>> \"Fortunately, no.\""),
						PlexAsk("are you alive?","are you alive",
						"PLEX>> \"Number 5 is alive!\"",
						"PLEX>> \"Number 5 is alive!\"",
						"PLEX>> \"Number 5 is alive!\""),
						PlexAsk("sing a song","",
						"PLEX>> \"There is a flower<br>Within my heart,<br>Daisy, Daisy!<br>Planted one day<br>By a glancing dart,<br>Planted by Daisy Bell!<br>Whether she loves me<br>Or loves me not,<br>Sometimes it's hard to tell<br>Yet I am longing to share the lot <br>Of beautiful Daisy Bell!<br><br>Daisy, Daisy,<br>Give me your answer do!<br>I'm half crazy,<br>All for the love of you!<br>It won't be a stylish marriage,<br>I can't afford a carriage<br>But you'll look sweet upon the seat<br>Of a bicycle built for two.<br><br>We will go \"tandem\"<br>As man and wife,<br>Daisy, Daisy!<br>\"Peddling\" away<br>Down the road of life,<br>I and my Daisy Bell!<br>When the road's dark<br>We can both despise<br>P'licemen and \"lamps\" as well<br>There are \"bright lights\"<br>In the dazzling eyes<br>Of beautiful Daisy Bell!<br><br>Daisy, Daisy,<br>Give me your answer do!<br>I'm half crazy,<br>All for the love of you!<br>It won't be a stylish marriage,<br>I can't afford a carriage<br>But you'll look sweet upon the seat<br>Of a bicycle built for two.<br><br>I will stand by you<br>In weal or woe,<br>Daisy, Daisy!<br>You'll be the bell(e)<br>Which I'll ring you know!<br>Sweet little Daisy Bell!<br>You'll take the \"lead\"<br>In each \"trip\" we take,<br>Then if I don't do well,<br>I will permit you to<br>Use the brake,<br>My beautiful Daisy Bell!\"",
						"PLEX>> \"There is a flower<br>Within my heart,<br>Daisy, Daisy!<br>Planted one day<br>By a glancing dart,<br>Planted by Daisy Bell!<br>Whether she loves me<br>Or loves me not,<br>Sometimes it's hard to tell<br>Yet I am longing to share the lot <br>Of beautiful Daisy Bell!<br><br>Daisy, Daisy,<br>Give me your answer do!<br>I'm half crazy,<br>All for the love of you!<br>It won't be a stylish marriage,<br>I can't afford a carriage<br>But you'll look sweet upon the seat<br>Of a bicycle built for two.<br><br>We will go \"tandem\"<br>As man and wife,<br>Daisy, Daisy!<br>\"Peddling\" away<br>Down the road of life,<br>I and my Daisy Bell!<br>When the road's dark<br>We can both despise<br>P'licemen and \"lamps\" as well<br>There are \"bright lights\"<br>In the dazzling eyes<br>Of beautiful Daisy Bell!<br><br>Daisy, Daisy,<br>Give me your answer do!<br>I'm half crazy,<br>All for the love of you!<br>It won't be a stylish marriage,<br>I can't afford a carriage<br>But you'll look sweet upon the seat<br>Of a bicycle built for two.<br><br>I will stand by you<br>In weal or woe,<br>Daisy, Daisy!<br>You'll be the bell(e)<br>Which I'll ring you know!<br>Sweet little Daisy Bell!<br>You'll take the \"lead\"<br>In each \"trip\" we take,<br>Then if I don't do well,<br>I will permit you to<br>Use the brake,<br>My beautiful Daisy Bell!\"",
						"PLEX>> \"There is a flower<br>Within my heart,<br>Daisy, Daisy!<br>Planted one day<br>By a glancing dart,<br>Planted by Daisy Bell!<br>Whether she loves me<br>Or loves me not,<br>Sometimes it's hard to tell<br>Yet I am longing to share the lot <br>Of beautiful Daisy Bell!<br><br>Daisy, Daisy,<br>Give me your answer do!<br>I'm half crazy,<br>All for the love of you!<br>It won't be a stylish marriage,<br>I can't afford a carriage<br>But you'll look sweet upon the seat<br>Of a bicycle built for two.<br><br>We will go \"tandem\"<br>As man and wife,<br>Daisy, Daisy!<br>\"Peddling\" away<br>Down the road of life,<br>I and my Daisy Bell!<br>When the road's dark<br>We can both despise<br>P'licemen and \"lamps\" as well<br>There are \"bright lights\"<br>In the dazzling eyes<br>Of beautiful Daisy Bell!<br><br>Daisy, Daisy,<br>Give me your answer do!<br>I'm half crazy,<br>All for the love of you!<br>It won't be a stylish marriage,<br>I can't afford a carriage<br>But you'll look sweet upon the seat<br>Of a bicycle built for two.<br><br>I will stand by you<br>In weal or woe,<br>Daisy, Daisy!<br>You'll be the bell(e)<br>Which I'll ring you know!<br>Sweet little Daisy Bell!<br>You'll take the \"lead\"<br>In each \"trip\" we take,<br>Then if I don't do well,<br>I will permit you to<br>Use the brake,<br>My beautiful Daisy Bell!\""),
                ],
        },
}

// converting names of potential probe drop locations to their post-earthquake names
// this allows drop and retrieve locations to be different
var locationNamePostEarthquake = {
	// south
	Riverbed:"Riverbed_2",	
	CanyonFloor:"CanyonFloor_2",
	// east
	BasaltFormations:"BasaltFormations_2",
	BasaltBase2:"BasaltFormations_2",
	BasaltBase3:"BasaltFormations_2",
	// west
	Mudflats:"Mudflats_2",	
	FarBank:"NorthBank_2",
	NorthBank:"NorthBank_2",
	SouthBank:"NorthBank_2",
	// north	
	CanyonMaze:"CanyonMaze_2",
	CanyonMaze1:"CanyonMaze1_2",
	CanyonMaze2:"CanyonMaze2_2",
	CanyonMaze3:"CanyonMaze3_2",
	CanyonMaze4:"CanyonMaze4_2",
	CanyonMaze5:"CanyonMaze5_2",
	CanyonMaze6:"CanyonMaze6_2",
	MountainBase:"MountainBase_2",
	
}
