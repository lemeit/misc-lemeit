
function _code_create_location(location) 
{
        return document.getElementsByTagName("body")[0];
}

var code_ui = {
        name: "code",
        nongraphical:true,
        init: function() {

        },
        hide: function() {
        },
        _elements:[],
        create_location: _code_create_location,
        perform_layout: function(){
        },
        get_commandline: function(location) {
                return document.getElementById("command_line");
        },
        scroll_into_view: function(location) {
                code_ui.get_commandline(current_location).focus();
        },
        set_error: function(location,message) {
                add_message(location,message);
        },
        get_error: function(location) {
                return document.getElementById("error");
        },
        get_help: function(location) {
                return document.getElementById("help_content");
        },
        get_messages: function(location) {
                return document.getElementById("textwindow");
        },
        get_title: function(location) {
                return document.getElementById("status_content");
        },
        get_steps: function(location) {
                return document.getElementById("stepnum");
        },
        get_prompt: function(location) {
                return document.getElementById("textprompt");
        },
        get_banner: function() {
                return document.getElementById("interstellar_banner");
        },
        clear_error: function(location) {
        },
        get_commands: get_commands,
        on_commandline: function(location,event,line) {
                code_ui.clear_error(location);
                var auto_complete = (event.keyCode == 32) && event.shiftKey;
                if (auto_complete)
                {
                    code_ui.show_commands(location,code_ui.get_commands(location));
                }
                else
                {
                }
        },
        show_commands: function(location,commands,only_system) {
                var auto_complete_helper = document.getElementById("help_content"), command, command_names = [];
                var i = 0;
                var add_plex = false;
                for(command in commands)
                {
                    i++;
                    if (only_system)
                    {
                        if (i >= 6)
                            break;
                    }
                    else
                    {
                        if (i < 14)
                            continue;
                    }
                    if (command.substring(0, 8) === "ask plex")
                        add_plex = true;
                    else
                        command_names.push(command);
                }
                if (add_plex)
                    command_names.push("ask plex");
                add_message(location,command_names);
        },
        enter_room: function() {},
        update_npcs: function(location,div) {
                if(code_ui !== ui) return;
                if(!div) div = document.getElementById("npcs_"+location.key);
                if(!div) return;
                var html = "";
                if(location.npcs.length) {
                        for(var npc in location.npcs) {
                                if(html.length) html += ", ";
                                npc = location.npcs[npc];
                                html += npc.name;
                        }
                }
                div.innerHTML = html;
        },
};

uis.push(code_ui);
