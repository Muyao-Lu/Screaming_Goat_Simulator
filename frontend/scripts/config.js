const race_length = 1609;
const race_tile_length = 10;
const race_background_speed = 0.1;
const race_tile_visual_size = 500;
const race_update_time = 5;
const kaboom_time = 5000;
const friction = 0.05;
const bot_data_step_size = 100;

const backend_url = "https://backend-lovat-iota-46.vercel.app";

export function getRaceLength(){
    return race_length;
}

export function getRaceTileLength(){
    return race_tile_length;
}

export function getRaceTileVisualLength(){
    return race_tile_visual_size;
}

export function getFriction(){
    return friction;
}

export function getRaceBackgroundSpeed(){
    return race_background_speed;
}

export function getRaceUpdateTime(){
    return race_update_time;
}

export function getBotDataStepSize(){
    return bot_data_step_size;
}

export function getKaboomTime(){
    return kaboom_time;
}

export function getBackendURL(){
    return backend_url;
}