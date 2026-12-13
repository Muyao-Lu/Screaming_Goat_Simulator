import { loadRaceVisual, beginRaceVisual, updateRaceVisual, updateNoiseBar, beginRaceCountdownVisual, generateRaceResult, beginKaboomVisual, endKaboomVisual, reportNotice } from "./rendering.js";
import { getBotOpponent, getBots } from "./bots.js";
import { getBotDataStepSize, getFriction, getKaboomTime, getRaceLength, getRaceUpdateTime } from "./config.js";
import { getRandomOpponent, getSavedRaces, setStateVariables } from "./backend-connect.js";

const opponent_confirm = document.querySelector("#opponent-selector-confirm");
const bots = getBots();

let race = false;
let simulation = false;

let background_noise_data = [];
let race_speeds = [];
let background_noise_average = null;
let player_velocity = 0;
let bot_velocity = 0;
let player_position = 0;
let bot_position = 0;

let bot_name = null;
let bot_frame = 0;
let bot_data = null;

let player_data = null;
let player_frame = 0;


let race_timer = null;

let kabooms_left = 1;
let kaboom = false;

let race_simulation_time = 0;

function resetRace(){
    race = false; 
    simulation = false;

    background_noise_data = [];
    race_speeds = [];
    background_noise_average = null;
    player_velocity = 0;
    bot_velocity = 0;
    player_position = 0;
    bot_position = 0;

    player_data = null;
    player_frame = 0;  

    bot_name = null;
    bot_frame = 0;
    bot_data = null;

    race_timer = null;

    kabooms_left = 1;
    kaboom = false;
    race_simulation_time = 0;
}

function computeMedian(arr){
    let sorted = arr.sort((a, b) => {return a-b});
    if (sorted.length % 2 == 0){
        return (sorted[Math.floor(sorted.length / 2)] + sorted[Math.floor(sorted.length / 2) - 1])/2
    }
    else{
        return sorted[Math.floor(sorted.length / 2)]
    }
}

function accelerationFromNoise(noise_data_max){
    return Math.max(noise_data_max**2.5, 0);
}
async function beginRace(){
    let opponent = getBotOpponent();
    if (opponent === null){
        reportNotice("Select a opponent first");
        return;
    }
    else if (background_noise_data.length < 1000/getRaceUpdateTime() * 3){
        reportNotice("Please wait a few seconds while we gather background noise levels...");
        return;
    }

    loadRaceVisual(bots[opponent].name);

    if (! bots[opponent].online){
        bot_data = getBots()[opponent].data;
        setTimeout(() => {
            beginRaceVisual();
            beginRaceCountdown();
            background_noise_average = computeMedian(background_noise_data);
        }, 3000);

    }
    else{
        let data = await getRandomOpponent()
        .then(response => {
            return response.json()  
        })
        .then(data => {
                if (data["success"]){
                    return {"user_race": data["data"]["user_race"], "opponent_race": data["data"]["opponent_race"], "win": data["data"]["win"]}
                }
                else{
                    reportError(data["error"]);
                }}
        );

        bot_data = await data["opponent_race"];
        player_data = await data["user_race"];
        setTimeout(() => {
            let id = setInterval(() => {
                if (bot_data && player_data){
                    beginRaceVisual(); 
                    beginRaceCountdownMultiplayer();
                    clearInterval(id);
                }
            }, 100);

        }, 3000);
    }

    

}

function updatePlayerRace(){
    player_position += player_velocity * (getRaceUpdateTime()/50);
    race_speeds.push(player_velocity);
    updateRaceVisual(player_position, bot_position);
    if ((player_position) >= getRaceLength()){
        race = false;
        generateRaceResult(player_position, bot_position, race_timer, false);
        setStateVariables(race_speeds, (new Date() - race_timer)/1000);
        setTimeout(resetRace, 100);
    }
}

function updateBotRace(){
    bot_velocity *= (1-getFriction());
    let bot_noise_data = bot_data[Math.floor(bot_frame * getRaceUpdateTime()/getBotDataStepSize())]
    if (bot_noise_data === undefined || bot_noise_data === null){
        bot_frame = 0;
    }
    else{
        bot_velocity += accelerationFromNoise(bot_noise_data);
    }
    
    bot_position += bot_velocity * (getRaceUpdateTime()/50);
    if ((bot_position) >= getRaceLength()){
        race = false;
        generateRaceResult(player_position, bot_position, race_timer, false);
        setTimeout(resetRace, 100);
    }

    bot_frame += 1;

}

function updatePlayerSimulation(){
    updateRaceVisual(player_position, bot_position);
    if (player_frame < player_data.length){
        player_position += player_data[player_frame] * (getRaceUpdateTime()/50);
        player_frame += 1;
    }
    

    if ((player_position) >= getRaceLength()){
        simulation = false;
        generateRaceResult(player_position, bot_position, race_timer, true);
        setTimeout(resetRace, 100);
        getSavedRaces();

    }
}

function updateBotSimulation(){
    if (bot_frame < bot_data.length){
        bot_position += bot_data[bot_frame] * (getRaceUpdateTime()/50);
        bot_frame += 1;
    }

    if ((bot_position) >= getRaceLength()){
        simulation = false;
        generateRaceResult(player_position, bot_position, race_timer, true);
        setTimeout(resetRace, 100);
        getSavedRaces();

    }
}

function beginRaceCountdown(){
    beginRaceCountdownVisual(0);
    setTimeout(() => {
        beginRaceCountdownVisual(1);
        setTimeout(() => {
            beginRaceCountdownVisual(2);
            setTimeout(() => {
                beginRaceCountdownVisual(3);
                setTimeout(() => {
                    beginRaceCountdownVisual(4);
                    race_timer = new Date();
                    race = true;
                }, 1000);
            }, 1000);
        }, 1000)

    }, 1000);
}

function beginRaceCountdownMultiplayer(){
    beginRaceCountdownVisual(0);
    setTimeout(() => {
        beginRaceCountdownVisual(1);
        setTimeout(() => {
            beginRaceCountdownVisual(2);
            setTimeout(() => {
                beginRaceCountdownVisual(3);
                setTimeout(() => {
                    beginRaceCountdownVisual(4);
                    race_timer = new Date();
                    simulation = true;

                    
                }, 1000);
            }, 1000);
        }, 1000)

    }, 1000);
}

function interpretNoiseData(noise_data_max){
    if (race){
        let noise_normalized = Math.max(0, (noise_data_max - background_noise_average)/(1 - Math.min(0.999, background_noise_average)));
        player_velocity *= (1-getFriction());
        if (! kaboom){
            player_velocity += accelerationFromNoise(noise_normalized) * 1.5;
        }
        else{
            player_velocity += accelerationFromNoise(noise_normalized)
        }
        
        updateNoiseBar(noise_data_max, kaboom, simulation);
        updatePlayerRace();
        updateBotRace();
    }
    else if (simulation){
        updateNoiseBar(noise_data_max, kaboom, simulation);
        updatePlayerSimulation();
        updateBotSimulation();
    }
    else{
        if (background_noise_data.length >= 1000/getRaceUpdateTime() * 30){
            background_noise_data = background_noise_data.splice(1);
            background_noise_data.push(noise_data_max);
        }
        else{
            background_noise_data.push(noise_data_max);
        }
    }

}

function activateKaboom(){
    if (kabooms_left > 0){
        kabooms_left -= 1;
        kaboom = true;
        beginKaboomVisual();
        console.log("kaboom")
        setTimeout(deactivateKaboom, getKaboomTime());

    }
}

function deactivateKaboom(){
    kaboom = false;
    endKaboomVisual();
}

function bindMicrophoneData(function_endpoint){
    // Credit: https://codepen.io/zhangbenber/pen/eYQJWwd?editors=0010
    navigator.mediaDevices.getUserMedia({
            audio: {autoGainControl: false},
        }).then(stream => {

            // Create an audio context and connect the stream source to an analyzer node
            const context = new AudioContext();
            const source = context.createMediaStreamSource(stream);
            const analyzer = context.createAnalyser();
            source.connect(analyzer);

            // The array we will put sound wave data in
            const array = new Uint8Array(analyzer.fftSize);

            function getArrayData() {
                analyzer.getByteTimeDomainData(array);
                return array.reduce((max, current) => Math.max(max, Math.abs(current - 127)), 0) / 128;
            }

            setInterval(() => {function_endpoint(getArrayData())}, getRaceUpdateTime());
        });
}

opponent_confirm.addEventListener("click", beginRace);
addEventListener("keydown", (event)=>{if (event.code === "ShiftLeft" && race){activateKaboom()}});

bindMicrophoneData(interpretNoiseData);



