import { getBackendURL } from "./config.js";
import { confirmSave, loadStatistics, reportError, updateMultiplayerBotProfile } from "./rendering.js";

let uuid = null;
let saved_race = null;
let saved_race_time = null;

let last_race = null;
let last_race_time = null;

const race_save_button = document.querySelector("#race-save");

export function setStateVariables(race_speeds, race_duration){
    last_race = race_speeds;
    last_race_time = race_duration;

}

async function initialize(){
    if (! localStorage.getItem("screaming-goat-uuid")){
        fetch(`${getBackendURL()}/get_uuid/`, {
            method: "POST", 
            headers: {"Content-type": "application/json"}
            }
        )
            .then(response => {
                return response.json()
                
            })
            .then(data => {
                if (data["success"]){
                    uuid = data["data"]["uuid"];
                    localStorage.setItem("screaming-goat-uuid", uuid);
                    getSavedRaces();
                }
                else{
                    reportError(data["error"]);
                }
        });



    }
    else{
        uuid = localStorage.getItem("screaming-goat-uuid");
        getSavedRaces();
        
    }

}

async function getSavedRaces(){
    fetch(`${getBackendURL()}/get_saved_race/`, {
         method: "POST", 
         headers: {"Content-type": "application/json"},
         body: JSON.stringify({"user_id": uuid})
         })
        .then(response => {
            return response.json()
            
        })
        .then(data => {
            console.log(data);
            if (data["success"]){
                console.log(data);
                if (data["data"]["saved_race"]){
                    console.log("hi");
                    saved_race = data["data"];
                    updateMultiplayerBotProfile(saved_race["saved_race_duration"], (new Date(saved_race["saved_time"])).toLocaleDateString(navigator.language, {year: "numeric", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit"}));
                    loadStatistics(saved_race["saved_race_duration"], saved_race["saved_race_rating"][1], saved_race["saved_race_rating"][0])
                }
                
            }
            else{
                reportError(data["error"]);
                localStorage.removeItem("screaming-goat-uuid");
            }
     });
}

async function saveRace(){
    fetch(`${getBackendURL()}/save_race/`, {
        method: "POST", 
        headers: {"Content-type": "application/json"},
        body: JSON.stringify({"user_id": uuid, "user_race": last_race, "user_race_time": last_race_time, "version": "v1"})
        }
    )
        .then(response => {
            return response.json()
            
        })
        .then(data => {
            if (data["success"]){
                saved_race = last_race;
                saved_race_time = last_race_time;
                confirmSave();
                loadStatistics(saved_race["saved_race_duration"], saved_race["saved_race_rating"][1], saved_race["saved_race_rating"][0]);
                // Credit: https://stackoverflow.com/questions/19407305/how-to-show-only-hours-and-minutes-from-javascript-date-tolocaletimestring
                updateMultiplayerBotProfile(saved_race_time, (new Date()).toLocaleDateString(navigator.language, {year: "numeric", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit"}));
            }
            else{
                reportError(data["error"]);
            }
    });
}

export async function getRandomOpponent(){
    return fetch(`${getBackendURL()}/get_random_matchup/`, {
        method: "POST", 
        headers: {"Content-type": "application/json"},
        body: JSON.stringify({"user_id": uuid, "version": "v1"})
        }
    )
        
}


initialize();
race_save_button.addEventListener("click", saveRace);