from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from random import choice
import supabase, os, dotenv, uvicorn, json, datetime

dotenv.load_dotenv()

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], #Todo: Change on domain get
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

supabase_client = supabase.create_client(supabase_url=os.getenv("SUPABASE_URL"),
                                         supabase_key=os.getenv("SUPABASE_AUTH_KEY"))

class UserIDModel(BaseModel):
    user_id: str

class UserRaceModel(BaseModel):
    user_id: str
    user_race: list
    user_race_time: float
    version: str

class UserIDVersionModel(BaseModel):
    user_id: str
    version: str

@app.post("/get_uuid/")
def create_uuid():
    insert_res = (supabase_client
     .table("racing_speeds")
     .insert({"saved_race": None,
              "saved_race_rating": None,
              "saved_time": None,
              "saved_race_duration": None,
              "saved_race_version": None})
     .execute())

    if insert_res is None or not insert_res.data:
        return {"success": False,
                "error": "User creation failed",
                "data": None}
    else:
        return {"success": True,
                "error": None,
                "data": {"uuid": insert_res.data[0]["uuid"]}}


@app.post("/get_saved_race/")
def get_saved_race(uuid_info: UserIDModel):
    user_res = (supabase_client
     .table("racing_speeds")
     .select("saved_race", "saved_race_rating", "saved_time", "saved_race_duration")
     .eq("uuid", uuid_info.user_id)
     .execute())

    if user_res is None or not user_res.data:
        return {"success": False,
                "error": "User not found",
                "data": None}
    else:
        return {"success": True,
                "error": None,
                "data": {"saved_race": user_res.data[0]["saved_race"],
                         "saved_race_rating": user_res.data[0]["saved_race_rating"],
                         "saved_time": user_res.data[0]["saved_time"],
                         "saved_race_duration": user_res.data[0]["saved_race_duration"]}}

@app.post("/save_race/")
def set_saved_race(user_race_info: UserRaceModel):

    with open(f"versions/config_{user_race_info.version}.json") as f:
        version_data = json.load(f)

    if len(user_race_info.user_race) > version_data["updates"] * 3600:
        print("too slow")
        return {"success": False,
                "error": "Too slow! Keep your races under an hour please...",
                "data": None}

    race_speeds = list(map(float, user_race_info.user_race))
    race_time = user_race_info.user_race_time

    length = version_data["length"]
    updates = version_data["updates"]

    user_position = sum(race_speeds) * (1000/updates)/50
    frames_elapsed = len(race_speeds)


    seconds_elapsed = frames_elapsed/updates

    print(user_position, length, race_time, seconds_elapsed)

    if (abs(user_position - length)/length < 0.03) and (race_time >= seconds_elapsed): # Race + Graphics should be slower than theoretical maximum
        print("hi")
        (supabase_client
         .table("racing_speeds")
         .update({
                  "saved_race": race_speeds,
                  "saved_race_rating": [0, 0], #Wins, losses
                  "saved_time": datetime.datetime.now(),
                  "saved_race_duration": race_time,
                  "saved_race_version": user_race_info.version
                })
         .eq("uuid", user_race_info.user_id)
         .execute())

        return {"success": True,
                "error": None,
                "data": {}}
    else:
        print("inconsistent")
        return {"success": False,
                "error": "Data did not pass check",
                "data": None}

@app.post("/get_random_matchup/")
def get_matchup(uuid_info: UserIDModel):
    user_race = (supabase_client
                 .table("racing_speeds")
                 .select("saved_race_version", "saved_race", "saved_race_rating", "saved_race_duration")
                 .eq("uuid", uuid_info.user_id)
                 .execute())

    if user_race is None or not user_race.data:
        return {"success": False,
                "error": "No race saved!",
                "data": None}
    else:
        user_version = user_race.data[0]["saved_race_version"]

        possible_ids = (supabase_client
                        .table("racing_speeds")
                        .select("uuid")
                        .eq("saved_race_version", user_version)
                        .neq("uuid", uuid_info.user_id)
                        .limit(100)
                        .execute())

        if possible_ids is None or not possible_ids.data:
            return {"success": False,
                    "error": "No opponents found",
                    "data": None}
        else:
            possible_ids_processed = [item["uuid"] for item in possible_ids.data]
            selected_opponent = choice(possible_ids_processed)

            opponent_race = (supabase_client
                             .table("racing_speeds")
                             .select("saved_race", "saved_race_duration")
                             .eq("uuid", selected_opponent)
                             .execute())

            user_time = user_race.data[0]["saved_race_duration"]
            opponent_time = opponent_race.data[0]["saved_race_duration"]

            if user_time < opponent_time:
                win_loss = user_race.data[0]["saved_race_rating"]
                win_loss[0] += 1

                (supabase_client
                 .table("racing_speeds")
                 .update({"saved_race_rating": win_loss})
                 .eq("uuid", uuid_info.user_id)
                 .execute())

                return {"success": True,
                        "error": None,
                        "data": {"user_race": user_race.data[0]["saved_race"],
                                 "opponent_race": opponent_race .data[0]["saved_race"],
                                 "win": True}}
            else:
                win_loss = user_race.data[0]["saved_race_rating"]
                win_loss[1] += 1

                (supabase_client
                 .table("racing_speeds")
                 .update({"saved_race_rating": win_loss})
                 .eq("uuid", uuid_info.user_id)
                 .execute())

                return {"success": True,
                        "error": None,
                        "data": {"user_race": user_race.data[0]["saved_race"],
                                 "opponent_race": opponent_race.data[0]["saved_race"],
                                 "win": False}}




if __name__ == "__main__":
    if os.getenv("DEPLOY_MODE") == "testing":
        uvicorn.run(app)
