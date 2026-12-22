var scroll_speed = 1;
var move_count = 0;

function Cmd(functor,cmds,condition) {
        functor.commands = cmds;
        functor.condition = condition;
        return functor;
}

function Go(dir,key,condition) {
        var mapping = {
                east:"left",
                west:"right",
        };
        var spanish = { north:"norte", south:"sur", east:"este", west:"oeste", up:"arriba", down:"abajo" };
        var commands = ["go "+dir,"exit "+dir,dir,spanish[dir]];
        if (spanish[dir]) commands = commands.concat(["ir "+spanish[dir],"salir "+spanish[dir]]);
        if(dir in mapping)
                commands = commands.concat(["go "+mapping[dir],"exit "+mapping[dir]]);
        var go = Cmd(function() { go_to(key); },commands,condition);
        go.go = key; // so npcs know its navigable
        go.dir = dir; // for "exits" help
        return go;
}

function PlexAsk(about1,about2,normal_message,humor_message,honest_message) {
        var commands = ["ask plex about "+about1,"ask plex "+about1,"plex about "+about1,"plex "+about1];
        if (about2)
            commands = commands.concat(["ask plex about "+about2,"ask plex "+about2,"plex about "+about2,"plex "+about2]);
        var go = Cmd(function() { if (settings.humor.normal) if (settings.honesty.normal) add_message(current_location, normal_message); else add_message(current_location, honest_message); else add_message(current_location, humor_message); },commands);
        return go;
}

function Take(obj,name,condition) {
        return Cmd(function(){
                remove_from_array(current_location.objects,obj);
                inventory.push(obj);
                add_message(current_location,"you took the "+name);
        },["take "+name,"pick up "+name,"get "+name],condition);
}

function TakeSpecial(obj,name,condition) {
        return Cmd(function(){
                remove_from_array(current_location.objects,obj);
				var current_location2 = locations[current_location.key + "_2"];
				if (current_location2)
				  remove_from_array(current_location2.objects,obj);
                inventory.push(obj);
                add_message(current_location,"you took the "+name);
        },["take "+name,"pick up "+name],condition);
}

function Drop(obj,name,condition) {
        return Cmd(function(){
                remove_from_array(inventory,obj);
                current_location.objects.push(obj);
                add_message(current_location,"you dropped the "+name);
        },["drop "+name,"discard "+name],condition);
}

function DropSpecial(obj,name,condition) {
        return Cmd(function(){
                remove_from_array(inventory,obj);
                current_location.objects.push(obj);
				var current_location2 = locations[current_location.key + "_2"];
				if (current_location2)
                  current_location2.objects.push(obj);
                add_message(current_location,"you dropped the "+name);
        },["drop "+name,"discard "+name],condition);
}

function Msg(msg,cmds,condition) {
        return Cmd(function() { add_message(current_location,msg); },cmds,condition);
}

function remove_from_array(array,obj) {
        for(var i in array)
                if(array[i] === obj) {
                        array.splice(i,1);
                        return true;
                }
        return false;
}

function in_array(array,obj) {
        for(var i in array)
                if(array[i] === obj)
                        return true;
        return false;
}

function getattr(obj,attr) {
        var result = (obj.getAttribute && obj.getAttribute(attr)) || null;
        if(!result && obj.attributes)
                for(var i = 0; i < obj.attributes.length; i++)
                        if(obj.attributes[i].nodeName === attr)
                                return obj.attributes[i].nodeValue;
        return result;
}

function hasattr(obj,name) {
        return getattr(obj,name) != null;
}

function union(assoc_array_1,assoc_array_2) {
        var ret = {}, key;
        for(key in assoc_array_1)
                ret[key] = assoc_array_1[key];
        for(key in assoc_array_2)
                ret[key] = assoc_array_1[key];
        return ret;
}

function update_move_count(location)
{
        ui.get_steps(location).innerHTML = move_count + "&nbsp;";
}
     
var wrongCommandCount = 0;	 
function on_commandline(event) {
        if (is_modal()) 
		{
			dismiss_modal();
			return false;
        }
        if (message_more)
        {
			// prevent key press from getting on the text field
			event.preventDefault();
            handleTouchStart(null);						
            return;
        }
		if (message_any)
		{
			// prevent key press from getting on the text field
			event.preventDefault();
			handleAnyKey(null);
            return true;
		}		
        if (event.keyCode == 66 && event.ctrlKey) 
		{
                console.log("changing ui!");
                if (++ui_index >= uis.length) 
					ui_index = 0; // cycle through available UIs
                set_ui(uis[ui_index]);
                return false;
        }
        var line = event.target.value.trim().toLowerCase().replace(/\s+/g," "),
        location = current_location;
        // En español, S/N equivale a Y/N en el código original.
        if (yes_no_flag && line == "s") line = "y";
        ui.on_commandline(location,event,line);
		line = get_substitution(line);
        if (event.keyCode == 13) 
		{
			if (line == "!show map") 
			{
					var restore = location.key;
					for(location in locations)
							go_to(location);
					go_to(restore);
			}
			else if (line.startsWith("!goto ")) 
			{
					location = line.substring(6).trim();
					if(location in locations)
							go_to(location);
					else
							console.log("could not go to "+location);
			}
			else if (line == "!refresh") 
			{
					refresh_location(current_location.key);
			} 
			else if (line.startsWith("!take ")) 
			{
					var object = line.substring(6).trim();
					if(object in objects)
							inventory.push(object); // don't remove it from wherever it is though
					else
							console.log("could not take "+location);
			} 
			else// if (line.length) 
			{
				var commands = ui.get_commands(location), command;
				ui.get_commandline(location).select();
				//console.log(line);	

				for (command in commands)
				{	
					if (yes_no_flag && !(command == "y" || command == "n"))
						continue;
				
					//console.log(command);
					var found_command = false;
					if (command.length == 0) // ALL
					{
						found_command = true;
					}
					else if (command == line) 
					{
						found_command = true;
					}
					if (found_command)
					{
										// Las respuestas S/N son controles de interfaz, no comandos narrativos.
										// No las mostramos como una nueva línea para evitar el eco visual de " >n ".
										if (!yes_no_flag) add_message(current_location, ">" + line);
												
						// don't count moves in special nameless rooms
						//if (current_location.name !=  "!" + current_location.key) 
						//{							
						move_count++;
                        update_move_count(location);
						//}
						
						if (restart_flag > 0)
						  restart_flag--;
						if (resume_flag > 0)
							resume_flag--;
						if (ui)
						{
							var cmd_line = ui.get_commandline(location);
							cmd_line.value = "";
							cmd_line.select();
						}			
						
						commands[command]();						
						wrongCommandCount = 0;
						
						return true;
					}
				}
				
				if (line.length) 
				{
					var cmd_line = ui.get_commandline(location);
					cmd_line.select();
					
					// HACK special handling when unrecognized command is asking plex
					if (line.indexOf("plex ") != -1)
					{
						add_message(location, ">" + line);						
						move_count++;
                        update_move_count(location);
						
						if (location.settings)
						{
							// special answer for unknown question
							if (line.indexOf("plex do you know") != -1)
								add_message(location,"PLEX>> \"Cuando tenga un momento para consultar mi inútil base de datos, te aviso.\"");	
							else if (line.indexOf("plex what is your favorite") != -1)
								add_message(location,"PLEX>> \"Lo que produzca el resultado óptimo.\"");	
							else if (line.indexOf("plex what is it like to") != -1)
								add_message(location,"PLEX>> \"Vos sos el humano; decímelo vos.\"");
							else
								add_message(location,"PLEX>> \"No tengo datos sobre ese tema.\"");							
							cmd_line.value = "";							
						}
						else	
						{
							// general catchall answer 
							ui.set_error(location,"Vas a tener que volver a preguntar después de reunirte con PLEX.");
						}
						wrongCommandCount = 0;
					}
					else if (line == "go north" || line == "go south" || line == "go east" || line == "go west" || line == "left" || line == "right" || line == "go up" || line == "go down")
					{
						// commonly recognized commands that happens to be not appropriate at given location and time
						add_message(location, ">" + line);	
						cmd_line.value = "";			
						ui.set_error(location,"could not "+line);	
						wrongCommandCount = 0;						
					}
					else
					{
						ui.set_error(location,"could not "+line);
						
						// prompt user to use help if repeatedly receive invalid commands
						wrongCommandCount++;
						if (wrongCommandCount >= 2)
						{
							wrongCommandCount = 0;
							add_message(location, "Siempre podés escribir <i>help</i> para ver los comandos disponibles.");
						}
					}					
				}					
			}				
        }
        return true;
}

function get_look_descriptions()
{
        if (current_location.custom_look)
            current_location.custom_look();
        
        if (current_location.objects.length) 
        {
            var description = "";
            for(var i in current_location.objects) 
            {
                var object = objects[current_location.objects[i]];
                if (object.hidden != null && object.hidden())
                    continue;
				if (object.consumed)
                    continue;
                if (object.look)
                {
                    if (object.look.length <= 1)
                        continue;
                    add_message(current_location, object.look);
                    continue;
                }
                if (!description.length)
                {
                    description = "Hay ";
                }
                else
                {
                    description += ", ";
                }
                description += object.name;
            }
            if (description.length)
              add_message(current_location, description);
        }
}

var yes_no_flag = false;
var restart_flag = 0;
var resume_flag = 0;

function get_commands(location,standard_commands,just_first) {
        var commands = {
                "inventory":function() {
                        var description = "";
                        if(inventory.length) {
                                for(var i in inventory) {
                                        if(!description.length)
                                                description = "Llevás ";
                                        else
                                                description += ", ";
                                        description += objects[inventory[i]].name;
                                }
                        } else
                                description = "No llevás nada";
                        add_message(location,description);
                },
                "look":function() {
                        if (current_location.description)
                                add_message_brown(current_location,current_location.description);
                        else if (current_location.short_description)
                                add_message_brown(current_location,current_location.short_description);
                        get_look_descriptions();
                },
                "take":function() {
                        add_message(current_location,"¿Qué querés tomar?");
                },
                "restart":function() {
                        add_message(current_location, "¿Querés reiniciar la partida? Se perderá todo el progreso. (S/N)");                        
						restart_flag = 2;
                        yes_no_flag = true;
						/*
                        var div = document.createElement("div");
                        div.innerHTML = "Are you sure?";
                        show_modal(div);
                        var dismiss = modaliser.dismiss;
                        modaliser.dismiss = function(){
                            dismiss();
                            restart_game();
                        };
                        */
                },
                "help":function() {
                        add_message(current_location, "Opciones de ayuda:<br><i>ayuda juego</i> - descripción general de la aventura<br><i>ayuda aquí</i> - comandos disponibles en este momento<br><i>ayuda comandos</i> - comandos generales<br><i>ayuda plex</i> - configuración de PLEX<br><i>ayuda faq</i> - respuestas y pistas para resolver situaciones<br><br>");
                },
                "plex":function() {
                        add_message(current_location, "PLEX · sarcasmo: " + (settings.humor.normal ? "10 %" : "100 %") + ". Escribí <i>aumentar sarcasmo</i> o <i>disminuir sarcasmo</i> para cambiarlo.");
                },
                
                "help game":function() {
                        add_message(current_location, "Esta es una aventura de texto clásica. Movete por el mundo e interactuá con los objetos escribiendo comandos. Podés usar <i>norte</i>, <i>sur</i>, <i>este</i> u <i>oeste</i> para moverte, <i>mirar</i> para observar y <i>inventario</i> para revisar lo que llevás. También se conservan los comandos originales en inglés.<br><br>");
                },
                "help here":function() {
                        if(location.hint)
                                add_message(current_location,location.hint);
                        ui.show_commands(location,get_commands(location,standard_commands,true),false);
                },
                "help plex":function() {
                        add_message(current_location, "PLEX tiene dos configuraciones relacionadas. En los lugares donde aparecen, podés escribir:<br><i>increase humor</i> - activa respuestas humorísticas y sarcásticas<br><i>decrease humor</i> - vuelve a las respuestas normales<br><i>increase honesty</i> - prioriza respuestas directas<br><i>decrease honesty</i> - permite respuestas menos directas<br><br>Son comandos del juego original y sólo funcionan cuando PLEX los habilita.");
                },
                "help commands":function() {
                        if(location.hint)
                                add_message(current_location,location.hint);
                        ui.show_commands(location,get_commands(location,standard_commands,true),true);
                },
                "help faq":function() {
                        window.open("faq.html");
                },                
                "save":function() {
                        if (save_game(0))
                            add_message(current_location,"Partida guardada correctamente.");
                        else
                            add_message(current_location,"No se pudo guardar la partida.");
                },
                "load":function() {
                        if (load_game(0))
                            add_message(current_location,"Partida cargada correctamente.");
                        else
                            add_message(current_location,"No se pudo cargar la partida.");
                },	
				"clear saves":function() {
					delete_savegame(1);
					delete_savegame(2);
					add_message(current_location,"Partidas guardadas eliminadas.");
				},					
                "y":function() {	
					yes_no_flag	= false;			
                    if (restart_flag > 0)
                    {
                        restart_flag = 0;
                        restart_game();
                    }
					else if (resume_flag > 0)
					{
						resume_flag = 0
						;
						// try load auto-save first, if not, then load check point
						if (has_save(1))
						{
							if (!load_game(1))
							{
								go_to("load_failed");								
							}
						}
						else if (has_save(2))
						{
							if (!load_game(2))
							{
								go_to("load_failed");								;
							}
						}
					}
                },
                "n":function() {	
					yes_no_flag	= false;				
                    if (restart_flag > 0)
                    {
						add_message(current_location, "Continuando desde la partida anterior.<br>");
                        restart_flag = 0;
                    }
					if (resume_flag > 0)
					{
						resume_flag = 0;	
						
						delete_savegame(1);
						delete_savegame(2);
						go_to("start_game");
					}
                },
				/*				
                "exits":function() {
                        var exits = "", commands = get_commands(location,standard_commands,true);
                        for(var command in commands) {
                                command = commands[command];
                                if(command.dir) {
                                        if(exits.length)
                                                exits += ", ";
                                        else
                                                exits = "Exits are: ";
                                        exits += command.dir;
                                }
                        }
                        if(!exits.length) exits = "There are no obvious exits";
                        add_message(current_location,exits);
                },
				*/
        };
        // Alias en español para la ayuda, sin quitar los comandos originales.
        commands["ayuda"] = commands["help"];
        commands["ayuda juego"] = commands["help game"];
        commands["ayuda aquí"] = commands["help here"];
        commands["ayuda comandos"] = commands["help commands"];
        commands["ayuda plex"] = commands["help plex"];
        commands["ayuda faq"] = commands["help faq"];
		commands["inventario"] = commands["inventory"];
		commands["mirar"] = commands["look"];
		commands["observar"] = commands["look"];
		commands["reiniciar"] = commands["restart"];
		commands["guardar"] = commands["save"];
		commands["cargar"] = commands["load"];
		commands["borrar partidas"] = commands["clear saves"];
        if (!just_first)
		{
			commands["inv"] = commands["inventory"];
			commands["look around"] = commands["look"];
			commands["yes"] = commands["y"];
			commands["no"] = commands["n"];
        }
		var command, object;
        if (standard_commands)
                commands = union(commands,standard_commands);
        function add_commands(command) 
		{
                if (command.condition && !command.condition())
                    return;
                for (var alias in command.commands) 
				{
					commands[command.commands[alias]] = command;
                    if (just_first)
						break;
                }
        }
        function add_object(key) {
                var object = objects[key];
				if (object.consumed)
					return;
                if (in_array(inventory, key))
				{
                    if (object.drop)
                        add_commands(object.drop);
                } else if (object.take)
                    add_commands(object.take);
                for(command in object.commands)
                        add_commands(object.commands[command]);
        }
        
	    // location commands
        for(command in location.commands)
                add_commands(location.commands[command]);
            
        // inventory object commands
        for(object in inventory)
                add_object(inventory[object]);
        
        // location object commands
        if(location.objects)
                for(object in location.objects)
                        add_object(location.objects[object]);
					
		// settings commands
		if (location.settings)
            for (setting in settings)
                for(command in settings[setting].commands)
					add_commands(settings[setting].commands[command]);
                
        // npc commands
        for(var npc in location.npcs) {
                npc = location.npcs[npc];
                for(command in npc.commands)
                        add_object(npc.commands[command]);
        }
        
        return commands;
}

function go_to(key) {
        var now = new Date().getTime();
        console.log("go_to("+key+")",now);
        var old_location = current_location;
        current_location = locations[key];
        current_location.entered = now;
        if(old_location) {
                ui.get_commandline(old_location).style.display="none";
                // if you move slowly between rooms, npcs follow
                if((now - old_location.entered) > 2000) { // 2 seconds
                        var move_npcs = old_location.npcs.slice();
                        for(var npc in move_npcs) {
                                npc = move_npcs[npc];
                                move_npc(npc,locations[key]);
                        }
                } else if(old_location.npcs.length && !npc_ticker)
                        npc_ticker = setTimeout(npc_tick,1000*20); // move them randomly starting in 20 seconds
        }
        var block = current_location.ui;
        
        // Add the remaining characters in scroll buffer to screen
        if (message_ticker)
        {
            var html = message_block.innerHTML;
            if (message_string_index > 0)
            {
                var message = old_location.messages[message_index];
                html += message.substr(message_string_index);
                message_string_index = 0;
                message_index++;
            }
            if (old_location)
            {
                for (var i = message_index; i < old_location.messages.length; i++)
                {
                    html += old_location.messages[i];
                }
            }
            reinit_message_params();
            message_block.innerHTML = html;
            message_block.scrollTop = message_block.scrollHeight;
        }
		
		// move the block down 
        /*
		if (block)
		{
			var commandline = ui.get_commandline(current_location);
			commandline.setAttribute("id", "old_" + HistoryCommandLineCounter.toString());
			HistoryCommandLineCounter++;
			
			var error = ui.get_error(current_location);
			error.setAttribute("id", "old_" + HistoryCommandLineCounter.toString());
			HistoryCommandLineCounter++;
			
			var help = ui.get_help(current_location);
			help.setAttribute("id", "old_" + HistoryCommandLineCounter.toString());
			HistoryCommandLineCounter++;
			
			block = null;
		}
        */
        var block = document.getElementsByTagName("body")[0];
	    current_location.messages = [];
        //block = current_location.ui = ui.create_location(current_location);
        current_location.ui = block;
        block.location = current_location;
        //document.getElementById("main").appendChild(block);
		
		// don't show location if name is not specified
		if (current_location.name !=  "!" + current_location.key)
			add_message(current_location, "UBICACIÓN: " + current_location.name);
        
		if (current_location.first_time)
        {
			if (current_location.transition)
			{
				add_message(current_location,current_location.transition);
				//current_location.transition = "";
			}
			current_location.first_time = false;
			if (current_location.description)
				add_message_brown(current_location,current_location.description);
			else
				if (current_location.short_description)
					add_message_brown(current_location,current_location.short_description);
		}
		else
		{
			if (current_location.short_description)
				add_message_brown(current_location,current_location.short_description);
		}
                        
        ui.get_commandline(current_location).onkeydown = on_commandline;
        ui.perform_layout();
        
        var commandline = ui.get_commandline(current_location);
        commandline.style.display="block";
        commandline.select();
        get_look_descriptions();
        if(current_location.on_enter)
                for(var trigger in current_location.on_enter)
                        current_location.on_enter[trigger]();
        if(locations.common.on_enter)
                for(var trigger in locations.common.on_enter)
                        locations.common.on_enter[trigger]();
        ui.enter_room(current_location);
        ui.scroll_into_view(current_location);
        
		if (current_location.name !=  "!" + current_location.key) // don't save in special nameless rooms 
			save_game(1);
}

function refresh_location(location) {
        location = locations[location];
        if (!location.ui)
            return;
        var commandline = ui.get_commandline(location);
        var block = ui.create_location(location);
        //var block = document.getElementsByTagName("body")[0];
        if (!block) return; // wrong layer in illustrations for example
        //location.ui.parentNode.replaceChild(block, location.ui);
        location.ui = block;
        block.location = location;
        //ui.get_title(location).innerHTML = location.name;
        var new_commandline = ui.get_commandline(location);
        //new_commandline.parentNode.replaceChild(commandline,new_commandline);
        commandline.style.display=(location==current_location?"block":"none");
        commandline.onkeydown = on_commandline;
        ui.perform_layout(location);
        if (location === current_location)
		{	
	        //console.log("commandline focus!");
	        setTimeout("ui.get_commandline(current_location).focus()", 500);
		}
}

var npc_ticker = null;

function npc_tick() {
        var roaming = 0;
        for(var npc in npcs) {
                npc = npcs[npc];
                if(npc.location && (npc.location != current_location)) {
                        var commands = get_commands(npc.location), command, go = [];
                        for(command in commands) {
                                command = commands[command];
                                if(command.go)
                                        go.push(command.go);
                        }
                        if(go.length)
                                move_npc(npc,locations[go[Math.floor(Math.random()*go.length)]]);
                        roaming++;
                }
        }
        if(roaming>0)
                npc_ticker = setTimeout(npc_tick,1000*60); // every minute
        else
                npc_ticker = null;
}

function npc_says(npc,location,list) {
        if(!list) return;
        if(!location.ui) return;
        var msg = list[Math.floor(Math.random()*list.length)];
        add_message(location,"<span class=\"talker\">"+npc.handle+"</span> <span class=\"speech\">"+msg+"</span>");
}

function move_npc(npc,location) {
        // going from
        if(npc.location) {
                remove_from_array(npc.location.npcs,npc);
                if(npc.location.ui)
                        ui.update_npcs(npc.location);
        }
        // to
        npc.location = location;
        if(location) {
                location.npcs.push(npc);
                if(location.ui)
                        ui.update_npcs(location);
        }
        // work out if they say anything
        if(location == current_location) {
                var msg = [];
                if(!npc.greeted && npc.lines.greet.length) {
                        npc.greeted = true;
                        msg = npc.lines.greet;
                }
                if(!msg.length && (location.npcs.length > 1))
                        for(var other in location.npcs) {
                                other = location.npcs[other];
                                if(other === npc) continue;
                                if(!hasattr(npc.lines,other.key)) continue;
                                var lines = npc.lines[other.key];
                                if(!lines) continue;
                                if(!lines.greeted && lines.greet.length) {
                                        lines.greeted = true;
                                        msg = msg.concat(lines.greet);
                                } else if(lines.filler.length)
                                        msg = msg.concat(lines.filler);
                        }
                if(!msg.length && npc.lines.filler.length)
                        msg = npc.lines.filler;
                if(msg.length)
                        npc_says(npc,location,msg);
        }
}

var inventory;

function new_game() 
{
	inventory = [];
	move_count = 0;
	
	if (ui != code_ui) 
	{
		try 
		{
			document.getElementById("soundtrack_control").play();
		} 
		catch(e) 
		{
			console.log(e);
		}
	}
	//ui.set_error(location,"");
	//ui.get_help(location).innerHTML = "";
	
	message_block = ui.get_messages(location);
	//message_block.innerHTML = "";
	if (scroll_speed > 0)
	  message_ticker = setInterval(add_message_tick, scroll_speed); // every n ms
  
    if (scroll_speed == 0) // debug
    {
        go_to("Riverbed");
    }
    else
    {
        if (has_save(1) || has_save(2))
            go_to("resume_game");	// prompt user to load from save
        else	
            go_to("start_game");
    }
    
    update_move_count(current_location);
}

function reinit_message_params()
{
    message_index = 0;
    message_string_index = 0;
    message_bold = false;
    message_italic = false;
    message_span = false;
    message_font = false;
    message_more = false;
	message_any = false;
    message_char_count = 0;
}

function restart_game()
{
    delete_savegame(1);
	delete_savegame(2);
	
    message_ticker = null;
    message_block = null;
    reinit_message_params();
    
    uis = [];
    ui = null;
    ui_index = -1;
    
    for (var i = 0; i < script_count; i++)
    {
      var element = document.getElementById("script" + i);
      if (element)
        element.parentNode.removeChild(element);
    }
    script_count = -1;
    
    //init();
	location.reload();
}

var message_index = 0;
var message_string_index = 0;
var message_ticker = null;
var message_block = null;
var message_bold = false;
var message_italic = false;
var message_span = false;
var message_font = false;
var message_more = false;
var message_any = false;
var message_char_count = 0;

function handleTouchStart(evt) 
{
    //console.log("touchstart");
    if (evt)
      evt.preventDefault();
    message_more = false;
    
    var more = message_block.querySelector('.more-prompt');
    if (more) more.remove();
    message_block.scrollTop = message_block.scrollHeight;
    
    // Remove event listener once fired, otherwise it'll kill scrolling performance
    ui.get_messages().removeEventListener('touchstart', handleTouchStart);
    ui.get_prompt().innerHTML = ">";
}

function handleAnyKey(evt) 
{
    if (!message_any) return;
    if (evt && evt.target === ui.get_commandline(current_location)) return;
    //console.log("touchstart");
    if (evt)
      evt.preventDefault();
    message_any = false;
    if (message_block) {
        var previous_more = message_block.querySelector('.more-prompt');
        if (previous_more) previous_more.remove();
    }
    
    // Remove event listener once fired, otherwise it'll kill scrolling performance
    ui.get_messages().removeEventListener('touchstart', handleAnyKey);
    ui.get_messages().removeEventListener('click', handleAnyKey);
    document.removeEventListener('keydown', handleAnyKey);
    ui.get_prompt().innerHTML = ">";

	var commands = ui.get_commands(current_location), command;
	ui.get_commandline(current_location).select();
	for (command in commands)
	{					
		if (command.length == 0) // ALL
		{						
			commands[command]();
			return true;
		}				
	}									
}

function setup_any_key()
{
    message_any = true;
    ui.get_messages().addEventListener("touchstart", handleAnyKey, false);
    ui.get_messages().addEventListener("click", handleAnyKey, false);
    document.addEventListener("keydown", handleAnyKey, false);
    ui.get_prompt().innerHTML = " ";
}

function setup_more(html)
{
    message_char_count = 0;
    message_more = true;
	if (message_block) {
		var previous_more = message_block.querySelector('.more-prompt');
		if (previous_more) previous_more.remove();
	}
    html += "<span class=\"more-prompt\">MÁS (Tocá/Hacé clic/Espacio)</span>";
    message_block.innerHTML = html;
    message_block.scrollTop = message_block.scrollHeight;
    ui.get_messages().addEventListener("touchstart", handleTouchStart, false);
    ui.get_prompt().innerHTML = " ";
}

function add_message_tick()
{
	if (!message_ticker)
		return;
	
    if (message_index >= current_location.messages.length)
        return;
    if (message_more)
        return;
    
    var html = message_block.innerHTML;
    var message = current_location.messages[message_index];
    var ch = message.substr(message_string_index, 1);
    if (ch == "<") // html tag
    {
        if (message.substr(message_string_index, 3) == "<b>")
        {
            message_bold = true;
            message_string_index += 2;
            ch = "<b></b>";
        }
        else if (message.substr(message_string_index, 4) == "</b>")
        {
            message_bold = false;
            message_string_index += 3;
            ch = "</b>";
        }
        else if (message.substr(message_string_index, 3) == "<i>")
        {
            message_italic = true;
            message_string_index += 2;
            ch = "<i></i>";
        }
        else if (message.substr(message_string_index, 4) == "</i>")
        {
            message_italic = false;
            message_string_index += 3;
            ch = "</i>";
        }
        else if (message.substr(message_string_index, 6) == "<SPAN ")
        {
            message_span = true;
            var ch1;
            while (ch1 != ">")
            {
                message_string_index++;
                ch1 = message.substr(message_string_index, 1);
                ch += ch1;
            }
            ch += "</SPAN>";
        }
        else if (message.substr(message_string_index, 7) == "</SPAN>")
        {
            message_span = false;
            message_string_index += 6;
            ch = "</SPAN>";
        }
        else if (message.substr(message_string_index, 6) == "<font ")
        {
            message_font = true;
            var ch1;
            while (ch1 != ">")
            {
                message_string_index++;
                ch1 = message.substr(message_string_index, 1);
                ch += ch1;
            }
            ch += "</font>";
        }
        else if (message.substr(message_string_index, 7) == "</font>")
        {
            message_font = false;
            message_string_index += 6;
            ch = "</font>";
        }
        else if (message.substr(message_string_index, 4) == "<br>")
        {
            message_string_index += 3;
            ch = "<br>";
            
            if ((screen.width < 1024 && message_char_count > 250) || // mobile 
				(message_char_count > 500)) //800) // 10 lines by 80 characters in line
            {
                html += ch;
                message_string_index++;
                setup_more(html);
                return;
            }
        }
        else if (message.substr(message_string_index, 6) == "<more>")
        {
            message_string_index += 6;
            setup_more(html);
            return;
        }
    }
    else
    {
        message_char_count++;
        if (message_bold)
        {
            html = html.substr(0, html.length - 4);
            ch += "</b>";
        }
        else if (message_italic)
        {
            html = html.substr(0, html.length - 4);
            ch += "</i>";
        }
        else if (message_span)
        {
            html = html.substr(0, html.length - 7);
            ch += "</SPAN>";
        }
        else if (message_font)
        {
            html = html.substr(0, html.length - 7);
            ch += "</font>";
        }
    }
    html += ch;
    message_block.innerHTML = html;
    message_block.scrollTop = message_block.scrollHeight;
    
    message_string_index++;
    if (message_string_index >= message.length)
    {
        message_string_index = 0;
        message_index++;
        
        if (message_index >= current_location.messages.length)
            message_char_count = 0;
    }
}

function add_message_plex(message,normal_message,humor_message,honest_message)
{
    var out_message = "";
    for (var i = 0; i < message.length; i++)
    {
        if (message.substr(i, 6) == "<plex>")
        {
            out_message = message.substr(0, i);
            if (settings.humor.normal) 
                if (settings.honesty.normal) 
                    out_message += normal_message;
                else 
                    out_message += honest_message;
            else 
                out_message += humor_message;
            out_message += message.substr(i + 6);
        }
    }
    add_message(current_location, out_message);
}

function insert_message_plex(message,normal_message,humor_message,honest_message)
{
    var out_message = "";
    for (var i = 0; i < message.length; i++)
    {
        if (message.substr(i, 6) == "<plex>")
        {
            out_message = message.substr(0, i);
            if (settings.humor.normal) 
                if (settings.honesty.normal) 
                    out_message += normal_message;
                else 
                    out_message += honest_message;
            else 
                out_message += humor_message;
            out_message += message.substr(i + 6);
        }
    }
    insert_message(current_location, out_message);
}

function add_message_brown(location,message,timeout) {
    add_message(location, "<font color=\"#d9c09e\">" + message + "</font>", timeout)
}

function do_message_rest(location,message,timeout) {
        if (!message_ticker)
        {
            var block = ui.get_messages(location);
            var html = block.innerHTML;
            html += message + "<br><br>";
            block.innerHTML = html;
            block.scrollTop = block.scrollHeight;
        }
        
        /*
        if(!timeout) timeout = 40; // default 40 seconds
        setTimeout(function() {
                if(remove_from_array(location.messages,message))
                        refresh_location(location.key);
        },1000*timeout);
        */
        refresh_location(location.key);
}

function insert_message(location,message,timeout) {
        remove_from_array(location.messages,message);
        location.messages.splice(0, 0, message + "<br><br>");
        do_message_rest(location,message,timeout);
}

function add_message(location,message,timeout) {
        remove_from_array(location.messages,message);
        location.messages.push(message + "<br><br>");
        do_message_rest(location,message,timeout);
}

function reinit_object(obj)
{
        var object = objects[obj];
		object.consumed = false;
		object.location = null;
		// Drop from inventory to location
		if (in_array(inventory,obj))
		{
    	    drop_object(obj);
		}
		// Restore used objects
		if (!in_array(current_location.objects,obj))
		{
          current_location.objects.push(obj);			
		}
	
}
function drop_object(obj,location)
{
		location = (typeof location === 'undefined') ? current_location : location;
        remove_from_array(inventory, obj);
        location.objects.push(obj);
}

function exchange_object(from,to,msg) {
        if(remove_from_array(inventory,from))
                inventory = inventory.concat(to);
        else if(remove_from_array(current_location.objects,from))
                current_location.objects = current_location.objects.concat(to);
        if(msg)
                add_message(current_location,msg);
}

function is_object_here(object,location) {
        if(!location) location = current_location;
        if(in_array(location.objects,object)) return true;
        if(current_location == location) return in_array(inventory,object);
        return false;
}

function are_objects_here(objects,location) {
        for(var object in objects)
                if(!is_object_here(objects[object],location))
                        return false;
        return true;
}

function combine_objects(from,to,msg) {
        for(var f in from) {
                f = from[f];
                remove_from_array(inventory,f);
                remove_from_array(current_location.objects,f);
        }
        inventory.push(to);
        if(msg)
                add_message(current_location,msg);
}

var uis = [], ui = null, ui_index = -1;
function set_ui(new_ui) {
        if(ui === new_ui) return;
        if(ui && ui.hide)
                ui.hide();
        for(ui_index in uis)
                if(uis[ui_index] == new_ui)
                        break;
        ui = uis[ui_index];
        console.log("UI is "+ui.name);
        //var main = document.getElementById("main"), i, location;
        var main = document.getElementsByTagName("body")[0], i, location;
        ui.init();
        for(i in main.childNodes) {
                location = main.childNodes[i].location;
                if(location)
                        refresh_location(location.key);
        }
        ui.perform_layout();
        if(current_location)
                go_to(current_location.key);
}

var modaliser = null;

function is_modal() {
        return modaliser != null;
}

function dismiss_modal() {
        if(modaliser) {
                modaliser.dismiss();
                if(!modaliser && current_location)
                        refresh_location(current_location.key);
        }
}

function show_modal(modal) {
        dismiss_modal();
        var container = document.getElementById("modal");
        container.innerHTML = "";
        modal.style.maxWidth = modal.style.maxHeight = "100%";
        container.appendChild(modal);
        container.style.display = "block";
        modaliser = {
                dismiss:function() {
                        document.getElementById("modal").style.display = "none";
                        modaliser = null;
                },
        }
}

function init_game_data() {
        var location, count = 0;
        // init them; todo: validate them?
        for(location in locations) 
		{
                locations[location].key = location;
                location = locations[location];
				location.first_time = true;
                if(!location.name) 
				{
                        console.log("unnamed location",location.key);
                        location.name = "!"+location.key;
                }
                if(!location.objects)
                        location.objects = [];
                location.messages = [];
                count++;
                if (location.illustrated)
                  if (!location.illustrated.layer)
                    location.illustrated.layer = "base";
                location.npcs = [];
        }
        console.log("there are "+count+" locations!");
        
        var object;
        count = 0;
        for(object in objects) 
		{
                objects[object].key = object;
                object = objects[object];
                if(!object.name) {
                        console.log("unnamed object",object.key);
                        object.name = "!"+object.key;
                }
                count++;
        }
        console.log("there are "+count+" objects!");
        
        var setting;
        count = 0;
        for(setting in settings) 
		{
                settings[setting].key = setting;
                setting = settings[setting];
                if(!setting.name) {
                        console.log("unnamed setting",setting.key);
                        setting.name = "!"+setting.key;
                }
                count++;
        }
        console.log("there are "+count+" settings!");
        
        var npc;
        count = 0;
        for(npc in npcs) {
                npcs[npc].key = npc;
                npc = npcs[npc];
                if(!npc.name) {
                        console.log("unamed npc",npc.key);
                        npc.name = "!"+npc.key;
                }
                if(!npc.handle)
                        npc.handle = npc.name;
                if(!npc.lines)
                        npc.lines = {}
                if(!npc.lines.greet)
                        npc.lines.greet = [];
                if(!npc.lines.filler)
                        npc.lines.filler = [];
                if(!npc.commands)
                        npc.commands = [];
                count++;
        }
        console.log("there are "+count+" npcs!");
}

function save_location(location, save_slot)
{
    var save_string = "";
    if (location.first_time)
        save_string = "1";
    else
        save_string = "0";
    for (object in location.objects)
    {
        save_string += " " + location.objects[object];
    }
    localStorage[location.key + save_slot] = save_string;
}

function load_location(location, save_slot)
{
    var load_string = localStorage[location.key + save_slot];
	if (typeof load_string === 'undefined')
		return false;
	
	var params = load_string.split(" ");
	if (params[0] == "0")
		location.first_time = false;
	else
		location.first_time = true;
	location.objects = [];
	for (var i = 1; i < params.length; i++)
	{
	   location.objects.push(params[i]);
	}
	return true;	 
}

function save_object(object, save_slot)
{
    var save_string = "";
    
    if (object.consumed)
        save_string = "1 ";
    else
        save_string = "0 ";
    
    if (object.consume_count)
        save_string += object.consume_count + " ";
    else
        save_string += "0 ";
    
    if (object.bermondsey)
        save_string += "1 ";
    else
        save_string += "0 ";
    
    if (object.location)
        save_string += object.location.key + " ";
    else
        save_string += "0 ";
        
    if (object.north_examined)
        save_string += "1 ";
    else
        save_string += "0 ";
    
    if (object.south_examined)
        save_string += "1 ";
    else
        save_string += "0 ";
    
    if (object.east_examined)
        save_string += "1 ";
    else
        save_string += "0 ";
    
    if (object.west_examined)
        save_string += "1 ";
    else
        save_string += "0 ";
    
    if (object.velocity)
        save_string += object.velocity + " ";
    else
        save_string += "0 ";

    if (object.fuel)
        save_string += object.fuel + " ";
    else
        save_string += "0 ";
    
    if ((object.next_level) && (object.next_level.length > 0))
        save_string += object.next_level + " ";
    else
        save_string += "0 ";
    
    if ((object.location_n) && (object.location_n.length > 0))
        save_string += object.location_n + " ";
    else
        save_string += "0 ";
    
    if ((object.location_s) && (object.location_s.length > 0))
        save_string += object.location_s + " ";
    else
        save_string += "0 ";
    
    if ((object.location_e) && (object.location_e.length > 0))
        save_string += object.location_e + " ";
    else
        save_string += "0 ";
    
    if ((object.location_w) && (object.location_w.length > 0))
        save_string += object.location_w + " ";
    else
        save_string += "0 ";
    
    if (object.curr_dir)
        save_string += object.curr_dir + " ";
    else
        save_string += "0 ";
    
    if (object.probe_planted)
        save_string += "1 ";
    else
        save_string += "0 ";
    
    if (object.count)
        save_string += object.count + " ";
    else
        save_string += "0 ";
    
    if (object.ideal)
        save_string += object.ideal + " ";
    else
        save_string += "0 ";
    
    if (object.step1)
        save_string += "1 ";
    else
        save_string += "0 ";
    
    if (object.step2)
        save_string += "1 ";
    else
        save_string += "0 ";
    
    if (object.step3)
        save_string += "1 ";
    else
        save_string += "0 ";
    
    if (object.step4)
        save_string += "1 ";
    else
        save_string += "0 ";
    
    if (object.step5)
        save_string += "1 ";
    else
        save_string += "0 ";
    
    if (object.started)
        save_string += "1 ";
    else
        save_string += "0 ";
    
    if (object.steps)
        save_string += object.steps + " ";
    else
        save_string += "0 ";
    
    localStorage[object.key + save_slot] = save_string;
}

function save_setting(setting, save_slot)
{
    var save_string = "";
    
    if (setting.normal)
        save_string = "1 ";
    else
        save_string = "0 ";
    
    localStorage[setting.key + save_slot] = save_string;
}

function load_object(object, save_slot)
{
    var load_string = localStorage[object.key + save_slot];
	if (typeof load_string === 'undefined')
		return false;
	
    var params = load_string.split(" ");
    var i = 0;
    if (params[i++] == "0")
        object.consumed = false;
    else
        object.consumed = true;
    
    if (params[i++] == "0")
        object.consume_count = 0;
    else
        object.consume_count = parseInt(params[i-1]);
    
    if (params[i++] == "0")
        object.bermondsey = false;
    else
        object.bermondsey = true;
    
    if (params[i++] == "0")
        object.location = null;
    else
        object.location = locations[params[i-1]];
        
    if (params[i++] == "0")
        object.north_examined = false;
    else
        object.north_examined = true;
    
    if (params[i++] == "0")
        object.south_examined = false;
    else
        object.south_examined = true;
    
    if (params[i++] == "0")
        object.east_examined = false;
    else
        object.east_examined = true;
    
    if (params[i++] == "0")
        object.west_examined = false;
    else
        object.west_examined = true;
    
    if (params[i++] == "0")
        object.velocity = 0;
    else
        object.velocity = parseInt(params[i-1]);

    if (params[i++] == "0")
        object.fuel = 0;
    else
        object.fuel = parseInt(params[i-1]);
    
    if (params[i++] == "0")
        object.next_level = "";
    else
        object.next_level = params[i-1];
    
    if (params[i++] == "0")
        object.location_n = "";
    else
        object.location_n = params[i-1];
    
    if (params[i++] == "0")
        object.location_s = "";
    else
        object.location_s = params[i-1];
    
    if (params[i++] == "0")
        object.location_e = "";
    else
        object.location_e = params[i-1];
    
    if (params[i++] == "0")
        object.location_w = "";
    else
        object.location_w = params[i-1];
    
    if (params[i++] == "0")
        object.curr_dir = 0;
    else
        object.curr_dir = parseInt(params[i-1]);
    
    if (params[i++] == "0")
        object.probe_planted = false;
    else
        object.probe_planted = true;
    
    if (params[i++] == "0")
        object.count = 0;
    else
        object.count = parseInt(params[i-1]);
    
    if (params[i++] == "0")
        object.ideal = 0;
    else
        object.ideal = parseInt(params[i-1]);
    
    if (params[i++] == "0")
        object.step1 = false;
    else
        object.step1 = true;
    
    if (params[i++] == "0")
        object.step2 = false;
    else
        object.step2 = true;
    
    if (params[i++] == "0")
        object.step3 = false;
    else
        object.step3 = true;
    
    if (params[i++] == "0")
        object.step4 = false;
    else
        object.step4 = true;
    
    if (params[i++] == "0")
        object.step5 = false;
    else
        object.step5 = true;
    
    if (params[i++] == "0")
        object.started = false;
    else
        object.started = true;
    
    if (params[i++] == "0")
        object.steps = 0;
    else
        object.steps = parseInt(params[i-1]);
	
	return true;
}

function load_setting(setting, save_slot)
{
    var load_string = localStorage[setting.key + save_slot];
	if (typeof load_string === 'undefined')
		return false;
	
    var params = load_string.split(" ");
    var i = 0;
    if (params[i++] == "0")
        setting.normal = false;
    else
        setting.normal = true;
	
	return true;
}

function has_save(save_slot)
{
	return (supports_html5_storage() && (localStorage["current_location" + save_slot] != null));
}

function save_game(save_slot)
{
	if (!supports_html5_storage())
		return false;
    
    localStorage["current_location" + save_slot] = current_location.key;
    localStorage["move_count" + save_slot] = move_count;
    
	var location;
    for (location in locations)
	{
        location = locations[location];
        save_location(location, save_slot);
	}
    
    var object;
    for (object in objects)
	{
        object = objects[object];
        save_object(object, save_slot);
	}
    
    var setting;
    for (setting in settings)
	{
        setting = settings[setting];
        save_setting(setting, save_slot);
	}
    
    var save_string = "";
    var inventory_item;
    for (inventory_item in inventory)
	{
        inventory_item = inventory[inventory_item];
        save_string += inventory_item + " ";
    }
    localStorage["inventory_items" + save_slot] = save_string;
    
    return true;
}

function delete_savegame(save_slot)
{
    localStorage.removeItem("current_location" + save_slot);
}

function load_game(save_slot)
{
	if (!has_save(save_slot))
		return false;
	
    move_count = localStorage["move_count" + save_slot];
    
	var location;
    for (location in locations) 
	{
        location = locations[location];
        if (!load_location(location, save_slot))
			return false;
	}
    current_location = locations[localStorage["current_location" + save_slot]];
    
    var object;
    for (object in objects)
	{
        object = objects[object];
        if (!load_object(object, save_slot))
			return false;
	}
    
    var setting;
    for (setting in settings)
	{
        setting = settings[setting];
        if (!load_setting(setting, save_slot))
			return false;
	}
    
    var load_string = localStorage["inventory_items" + save_slot];
	if (typeof load_string === 'undefined')
		return false;
	
    var params = load_string.split(" ");
    inventory = [];
    for (var i = 0; i < params.length - 1; i++)
    {
       inventory.push(params[i]);
    }
    
    update_move_count(current_location);
    go_to(current_location.key);
    
    return true;
}
//http://diveintohtml5.info/storage.html
function supports_html5_storage()
{
  try 
  {
    return 'localStorage' in window && window['localStorage'] !== null;
  }
  catch (e) 
  {
    return false;
  }
}
Function.prototype.getBody = function() {
    // Get content between first { and last }
    var m = this.toString().match(/\{([\s\S]*)\}/m)[1];
    // Strip comments
    return m.replace(/^\s*\/\/.*$/mg,'');
};

function foo() 
{
    var a = 1, b = "bar";
    alert(b + a);
    return null;
}

//console.log(foo.getBody());
//console.log(foo.getBody().length);

function get_substitution(line)
{
    if (yes_no_flag > 0)
        return line;
    
	var i = 0;
    for (substitution in substitutions) 
	{
		if (line === substitutions[i])
		{
			var j = 0;
	        for (substitution_value in substitution_values)
			{
				if (i == j)
				{
					return substitution_values[j];
				}
				j++;
			}
		}
		i++;
	}
	return line;
}

var npcs = {
};

var substitutions = [
	"n",
	"north",
	"s",
	"south",
	"e",
	"east",
	"w",
	"west",
	"d",
    "down",
	"u",
    "up",
];

var substitution_values = [
  "go north",
  "go north",
  "go south",
  "go south",
  "go east",
  "go east",
  "go west",
  "go west",
  "go down",
  "go down",
  "go up",
  "go up",
];
