import { getBots, setBotOpponent, getBotOpponent } from "./bots.js";
import { getRaceTileLength, getRaceLength, getRaceBackgroundSpeed, getRaceTileVisualLength } from "./config.js";
import { activateTooltip, deactivateTooltip } from "./tooltips.js"

const splash_text = [
    "Not baaad, eh?",
    "Proudly sponsored by goat cheese",
    "Live, laugh, love, eat grass",
    "No hamsters included",
    "Also check out Sheep Racer",
    "Nuclear bomb included",
    "By goats, for goats",
    "Don't play at night",
    "Check your noise complaint bylaws",
    "Throat lozenges recommended"
];

const slogan_win_text = [
    "Gapped them",
    "Not even close",
    "GG EZ",
    "GOATed",
    "They're so BAAD"
]

const slogan_lose_text = [
    "Bad day",
    "Sooo close",
    "Wasn't trying",
    "Warmup round",
    "Darn it..."
]

const sound_tiers = [
    "What volume?",
    "You playing in a library?",
    "Quiet",
    "Stealthy",
    "Moderate",
    "Fair",
    "Loud",
    "Cacophonous",
    "Insane",
    "My ears"
    

]
const opponent_selector = document.querySelector("#opponent-selector");
const bot_data = getBots();

const foreground_tiles = Math.ceil(getRaceLength()/getRaceTileLength());
const background_tiles = Math.ceil(getRaceLength()/getRaceTileLength()  * getRaceBackgroundSpeed());

const background_container = document.querySelector("#race-background");
const foreground_container = document.querySelector("#race-foreground");
const player = document.querySelector("#race-player-you");
const bot = document.querySelector("#race-player-other");

const distance_per_pixel = getRaceTileVisualLength()/getRaceTileLength();
const player_distance_indicator = document.querySelector("#race-stats-you h2");
const other_distance_indicator = document.querySelector("#race-stats-other h2");
const other_distance_name = document.querySelector("#race-stats-other h3");

const max_foreground_shift = - distance_per_pixel * getRaceLength();
const max_background_shift = - distance_per_pixel * getRaceLength() * getRaceBackgroundSpeed();

const noise_bars = document.querySelectorAll(".race-stats-volume");
const noise_text = document.querySelector("#race-volume-name-indicator span");
const kaboom_text = document.querySelector("#race-kaboom-indicator span");

const race_prepare = document.querySelector("#race-prepare");
const race_load = document.querySelector("#race-load");
const race = document.querySelector("#race");

const race_button = document.querySelector("#opponent-selector-confirm");

const race_result_box = document.querySelector("#race-result-popup");
const race_result_background = document.querySelector("#race-result-overlay");
const race_result = document.querySelector("#race-result");
const race_slogan = document.querySelector("#slogan");
const race_gap = document.querySelector("#gap span");
const race_distance = document.querySelector("#distance span");
const race_time = document.querySelector("#time span");
const race_result_image = document.querySelector("#race-result-popup img");

const home_button = document.querySelector("#race-home");
const save_button = document.querySelector("#race-save");

const statistics_time = document.querySelector("#statistics-time span");
const statistics_wins = document.querySelector("#statistics-wins span");
const statistics_losses = document.querySelector("#statistics-losses span");
const statistics_win_loss = document.querySelector("#statistics-win-loss span");

const statistics_window = document.querySelector("#player-statistics");

const statistics_enter = document.querySelector("#header-navigation-stats");   
const statistics_leave = document.querySelector("#statistics-home");

const intro = document.querySelector("#intro");
const intro_slides = document.querySelectorAll(".intro-screen");

const ready_beep = new Audio("./assets/ready-states/ready.mp3");
const go_beep = new Audio("./assets/ready-states/go.mp3");
const select_click = new Audio("./assets/opponents/opponent_select.mp3");
const deselect_click = new Audio("./assets/opponents/opponent_deselect.mp3");
const loading_music = new Audio("./assets/background.wav");
const win_sfx = new Audio("./assets/goat/win-sfx.wav");
loading_music.loop = true;
loading_music.volume = 0.3;

ready_beep.volume = 0.25;
go_beep.volume = 0.25;
select_click.volume = 0.25;
deselect_click.volume = 0.25;


function choice(arr){
    let length = arr.length;
    let idx = Math.floor(Math.random() * length);
    return arr[idx];
}

export function createBotProfile(key){
    let individual_data = bot_data[key];
    let bot_profile = document.createElement("div");
    
    if (key == "irl"){
        bot_profile.className = "opponent-choice disabled";
        bot_profile.id = "opponent-multiplayer"
        bot_profile.innerHTML = `
                        <div class="opponent-profile">
                            <img src="${individual_data.image}" class="opponent-profile-picture">
                            <div class="opponent-profile-rank">
                                <img src="./assets/ratings/rating-unknown.png">
                                <h3>${individual_data.difficulty}/5</h3>
                                
                            </div>
                        </div>
                        <div class="opponent-description">
                            <h2 class="opponent-description-name">${individual_data.name}</h2>
                            <hr>
                            <p class="opponent-description-text">
                                Send a champion run that you have to race against others' champions! May the most GOATed run win.

                                
                            </p>
                            <p style="margin-top: 10px;">Current champion run:</p>
                            <p style="margin-left: 10px;">
                                Time: <span id="multiplayer-saved-duration"></span>s<br>
                                Time Saved: <span id="multiplayer-saved-time"></span>
                            </p>
                        </div>` 
    }
    else{
        bot_profile.className = "opponent-choice";
        bot_profile.innerHTML = `
                        <div class="opponent-profile">
                            <img src="${individual_data.image}" class="opponent-profile-picture">
                            <div class="opponent-profile-rank">
                                <img src="./assets/ratings/rating-${individual_data.difficulty}.png">
                                <h3>${individual_data.difficulty}/5</h3>
                                
                            </div>
                        </div>
                        <div class="opponent-description">
                            <h2 class="opponent-description-name">${individual_data.name}</h2>
                            <hr>
                            <p class="opponent-description-text">${individual_data.description}</p>
                        </div>` 
    }
    bot_profile.addEventListener("click", ()=>{
        
        if (bot_profile.classList.contains("active")){
            deselect_click.play();
            setBotOpponent(null);
            bot_profile.classList.remove("active");
        }
        else{
            race_button.scrollIntoView({behavior: "smooth"});
            select_click.play();
            setBotOpponent(key);
            for (let item of document.querySelectorAll(".opponent-choice")){
                item.classList.remove("active");
            }
            bot_profile.classList.add("active");
        }
    });
    opponent_selector.appendChild(bot_profile);
}

export function updateMultiplayerBotProfile(duration, time_saved){
    console.log("hi");
    document.querySelector("#opponent-multiplayer").classList.remove("disabled");
    document.querySelector("#multiplayer-saved-time").textContent = time_saved;
    document.querySelector("#multiplayer-saved-duration").textContent = duration;
}

export function loadStatistics(time, losses, wins){
    statistics_time.textContent = time;
    statistics_time.classList.add("positive");
    statistics_losses.textContent = losses;
    if (losses > 0){
        statistics_losses.classList.add("negative");
    }
    else{
        statistics_losses.classList.remove("negative");
    }
    
    statistics_wins.textContent = wins;

    if (wins > 0){
        statistics_wins.classList.add("positive");
    }
    else{
        statistics_wins.classList.remove("positive");
    }
    
    statistics_win_loss.textContent = (wins/losses).toFixed(2);
}

function initializeRaceBackground(){
    for (let i = 0; i < background_tiles + 1; i++){
        let background_image = document.createElement("img");
        background_image.src = "./assets/background/background-image.png";
        background_image.style.width = `${getRaceTileVisualLength()}px`
        background_image.style.height = `${getRaceTileVisualLength() * 7/12}px`
        background_container.appendChild(background_image)
    }

}

function initializeRaceForeground(){
    for (let i = 0; i < foreground_tiles; i++){
        let foreground_image = document.createElement("img");
        foreground_image.src = "./assets/background/foreground-image.png";
        foreground_image.style.width = `${getRaceTileVisualLength()}px`
        foreground_image.style.height = `${getRaceTileVisualLength() * 5/12}px`
        foreground_container.appendChild(foreground_image)
    }

    let foreground_image_last = document.createElement("img");
    foreground_image_last.src = "./assets/background/foreground-image.png";
    foreground_image_last.style.width = `${getRaceTileVisualLength()}px`
    foreground_image_last.style.height = `${getRaceTileVisualLength() * 5/12}px`
    foreground_container.appendChild(foreground_image_last)
}

export function updateRaceVisual(player_distance, bot_distance){
    
    let player_bot_difference = player_distance - bot_distance;

    let foreground_shift = -player_distance * distance_per_pixel;
    let background_shift = -player_distance * distance_per_pixel * getRaceBackgroundSpeed();

    if (foreground_shift < (max_foreground_shift + window.innerWidth - getRaceTileVisualLength())){
        foreground_container.style.left = `${max_foreground_shift + window.innerWidth - getRaceTileVisualLength()}px`
        player.style.left = `calc(10% + ${(max_foreground_shift + window.innerWidth - getRaceTileVisualLength()) - foreground_shift}px)`
    }
    else{
        foreground_container.style.left = `${foreground_shift}px`;
    }
    
    if (background_shift < (max_background_shift + window.innerWidth)){
        background_container.style.left = `${max_background_shift + window.innerWidth}px`
    }
    else{
        background_container.style.left = `${background_shift}px`;
    }
    
    bot.style.left = `calc(10% + ${-player_bot_difference * distance_per_pixel}px)`

    player_distance_indicator.textContent = `${(player_distance/getRaceLength() * 100).toFixed(2)}%`;
    other_distance_indicator.textContent = `${(bot_distance/getRaceLength() * 100).toFixed(2)}%`;



}

export function loadRaceVisual(bot_name){
    race_prepare.classList.remove("active");
    race_load.classList.add("active");
    race.classList.remove("active");

    other_distance_name.textContent = bot_name;

}
export function beginRaceVisual(){
    race_prepare.classList.remove("active");
    race_load.classList.remove("active");
    race.classList.add("active");
}

function endRaceVisual(){
    opponent_selector.classList.add("active");
    race_result_box.classList.remove("active");
    race.classList.remove("active");
    race_prepare.classList.add("active");
    race_result_background.classList.remove("active");

    updateRaceVisual(0, 0);
    endKaboomVisual();
    player.style.left = "10%"
    bot.style.left = "10%"

    kaboom_text.textContent = 1;
    kaboom_text.classList.add("kaboom");

    race_gap.classList.remove("negative");
    race_distance.classList.remove("negative");
    race_gap.classList.remove("positive");
    race_distance.classList.remove("positive");  

    save_button.textContent = "To Goat Arena! (Replaces current save)";
    save_button.classList.remove("finished");
    save_button.classList.add("disabled");

}

export function beginRaceCountdownVisual(ready_state){
    let ready_indicator = document.querySelector("#ready-indicator");
    let stat_indicator = document.querySelector("#race-stats");
    if (ready_state === 0){
        ready_indicator.classList.add("active");
        stat_indicator.classList.remove("active");

        ready_indicator.querySelector("img").src = "./assets/ready-states/ready-state-0.png"
    }
    if (ready_state === 1){
        ready_indicator.querySelector("img").src = "./assets/ready-states/ready-state-1.png"
        ready_beep.play();
    }
    if (ready_state === 2){
        ready_indicator.querySelector("img").src = "./assets/ready-states/ready-state-2.png"
        ready_beep.play();
    }
    if (ready_state === 3){
        ready_indicator.querySelector("img").src = "./assets/ready-states/ready-state-3.png"
        ready_beep.play();
    }
    if (ready_state === 4){
        ready_indicator.classList.remove("active");
        stat_indicator.classList.add("active");
        go_beep.play();
    }
    
}

export function updateNoiseBar(noise, kaboom, simulation){
    let bars = Math.min(Math.round(noise * 10), 10);
    for (let bar of noise_bars){
        bar.classList.remove("active");
    }

    for (let i = 0; i< bars; i++){
        noise_bars[i].classList.add("active");
    }

    if (!simulation){
        if (! kaboom){
            noise_text.textContent = sound_tiers[bars];
            
        }
        else{
            noise_text.textContent = "KABOOM"
            
        }
    }
    else{
        noise_text.textContent = "Simulation. Using pre-recorded noise";
    }
    
    
}

export function generateRaceResult(player_distance, bot_distance, start_time, simulation){
    let now = new Date();
    let time_delta_seconds = (now - start_time)/1000;
    race_result_background.classList.add("active");

    race_time.textContent = `${time_delta_seconds}s`;
    if (bot_distance > player_distance){
        race_result_image.src = "./assets/goat/lose-goat.png";
        race_result.textContent = "Lose :(";
        race_slogan.textContent = choice(slogan_lose_text);
        race_gap.textContent = `${((player_distance - getRaceLength())/getRaceLength() * 100).toFixed(2)}%`;
        race_distance.textContent = `${(player_distance - getRaceLength()).toFixed(2)}m`

        race_gap.classList.add("negative");
        race_distance.classList.add("negative");


    }
    else{
        win_sfx.play();
        race_result_image.src = "./assets/goat/win-goat.png";
        race_result.textContent = "Win!";
        race_slogan.textContent = choice(slogan_win_text);
        race_gap.textContent = `${((getRaceLength() - bot_distance)/getRaceLength() * 100).toFixed(2)}%`;
        race_distance.textContent = `${(getRaceLength() - bot_distance).toFixed(2)}m`

        
        race_gap.classList.add("positive");
        race_distance.classList.add("positive");

        if (! simulation){
            save_button.classList.remove("disabled");
        }

        
    }

    race_result_box.classList.add("active");

    
    
}

export function confirmSave(){
    save_button.classList.add("finished");
    save_button.textContent = "Saved!";
}

export function beginKaboomVisual(){
    document.querySelector("body").classList.add("kaboom");
    document.querySelector("#kaboom-effect-text").classList.add("kaboom");
    noise_text.classList.add("kaboom");
    kaboom_text.textContent = 0;
    kaboom_text.classList.remove("kaboom");
    
}

export function endKaboomVisual(){
    document.querySelector("body").classList.remove("kaboom");
    document.querySelector("#kaboom-effect-text").classList.remove("kaboom");
    noise_text.classList.remove("kaboom");
}

export function reportError(error_text){
    activateTooltip(`
        <h1>Baaad news:</h1>
        <p style="text-align: center; color: #c53030">${error_text}</p>
    `);

    setTimeout(deactivateTooltip, 3000);
}

export function reportNotice(error_text){
    console.log("hi");
    activateTooltip(`
        <h1>Hey!</h1>
        <p style="text-align: center; color: #c53030">${error_text}</p>
    `);

    setTimeout(deactivateTooltip, 3000);
}

initializeRaceBackground();
initializeRaceForeground();
document.querySelector("#header-text-splash").textContent = choice(splash_text);
for (let bot of Object.keys(bot_data)){
    createBotProfile(bot);
    
}

try{
    if (! localStorage.getItem("screaming-goat-onboarded")){
        loading_music.play();
        intro.classList.add("active");
        for (let node of intro_slides){
            node.classList.add("active");
            node.addEventListener("click", ()=>{node.classList.remove("active")});
        }
        intro_slides[0].addEventListener("click", ()=>{intro.classList.remove("active"); loading_music.pause();});
        localStorage.setItem("screaming-goat-onboarded", true);

    }
}
catch{
    loading_music.play();
    intro.classList.add("active");
    for (let node of intro_slides){
        node.classList.add("active");
        node.addEventListener("click", ()=>{node.classList.remove("active")});
    }
    intro_slides[0].addEventListener("click", ()=>{intro.classList.remove("active"); loading_music.pause();});
}

function showStatistics(){
    statistics_window.classList.add("active");
}

function hideStatistics(){
    statistics_window.classList.remove("active");
}


home_button.addEventListener("click", endRaceVisual);
statistics_enter.addEventListener("click", showStatistics)
statistics_leave.addEventListener("click", hideStatistics)


