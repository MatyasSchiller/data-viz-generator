from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from faker import Faker
import pandas as pd
import random

app = FastAPI()
fake = Faker()

# Enable CORS for frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

import os

# Static file mounting moved to the end

# In-memory storage for simplicity
users_db = []

@app.get("/generate")
async def generate_data(count: int = 10):
    global users_db
    countries = ["Hungary", "USA", "Germany", "UK", "France", "Japan", "Brazil", "Canada"]
    
    new_users = []
    for _ in range(count):
        user = {
            "name": fake.name(),
            "age": random.randint(18, 80),
            "country": random.choice(countries)
        }
        new_users.append(user)
    
    users_db.extend(new_users)
    return {"message": f"Generated {count} users", "total": len(users_db)}

@app.get("/stats")
async def get_stats():
    if not users_db:
        return {"age_dist": {}, "country_dist": {}}
    
    df = pd.DataFrame(users_db)
    
    # Age distribution (bins: 18-30, 31-45, 46-60, 61+)
    bins = [18, 30, 45, 60, 100]
    labels = ["18-30", "31-45", "46-60", "61+"]
    df['age_group'] = pd.cut(df['age'], bins=bins, labels=labels, right=False)
    age_dist = df['age_group'].value_counts().to_dict()
    
    # Country distribution
    country_dist = df['country'].value_counts().to_dict()
    
    return {
        "age_dist": age_dist,
        "country_dist": country_dist,
        "total": len(users_db)
    }

@app.get("/reset")
async def reset_data():
    global users_db
    users_db = []
    return {"message": "Data reset successfully"}

# Serve static files
current_dir = os.path.dirname(os.path.abspath(__file__))
static_dir = os.path.join(current_dir, "..", "frontend", "static")
app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
