let bot_opponents = {
    whisper:  {name: "Whisper",
                  difficulty: 1,
                  image: "./assets/opponents/whisper.png",
                  description: "Someone tell this bot that it isn't supposed to be ASMR...",
                  online: false,
                  data: getSoundJSON("whisper")},
    clapping:    {name: "ClapBot", 
                  difficulty: 2, 
                  image: "./assets/opponents/clap.png",
                  description: "A round of applause, for... something",
                  online: false,
                  data: getSoundJSON("clapping")},
    convo:       {name: "Yapper",
                  difficulty: 2,
                  image: "./assets/opponents/yapper.png",
                  description: "Technically 2 robots, talking to each other. Ehh, who cares.",
                  online: false,
                  data: getSoundJSON("convo")},
    convo2:      {name: "Yapper II",
                  difficulty: 3,
                  image: "./assets/opponents/yapper_2.png",
                  description: "Wow. Such good projection!",
                  online: false,
                  data: getSoundJSON("convo2")},
    baby:        {name: "Automatic Crying baby",
                  difficulty: 4,
                  image: "./assets/opponents/baby.png",
                  description: "An automatic crying baby, for maximum annoyance",
                  online: false,
                  data: getSoundJSON("baby")},
    bomb:        {name: "Nuclear Bomb",
                  difficulty: 5,
                  image: "./assets/opponents/nuclear_bomb.png",
                  description: "The concequences of simulating Los Alamos with clankers",
                  online: false,
                  data: getSoundJSON("bomb")},
    dad:         {name: "Snoring dad",
                  difficulty: 5,
                  image: "./assets/opponents/snoring.png",
                  description: "Not a robot. Does it beat every other robot? Yes.",
                  online: false,
                  data: getSoundJSON("dad")},
    irl:         {name: "Real Life Player",
                  difficulty: "?",
                  image: "./assets/opponents/goat.png",
                  description: null,
                  online: true,
                  data: null},

    
}

let current_bot = null;

// Credit: https://www.geeksforgeeks.org/javascript/read-json-file-using-javascript/
async function getSoundJSON(name) {
    fetch(`./assets/sounds/${name}.json`)
                .then(response => {
                    return response.json();  
                })
                .then(data => {
                    bot_opponents[name].data = data
                    console.log(bot_opponents);
                });



}

export function getBots(){
    return bot_opponents;
}

export function setBotOpponent(name){
    if (Object.keys(bot_opponents).indexOf(name) !== -1){
        current_bot = name;
        return true;
    }
    else{
        return false;
    }
}

export function getBotOpponent(){
    return current_bot;
}