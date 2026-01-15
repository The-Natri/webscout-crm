from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pymongo import MongoClient
from bson import ObjectId
from pydantic import BaseModel
from dotenv import load_dotenv
import os

# 1. Load Config
load_dotenv()
MONGO_URI = os.getenv("MONGO_URI")

# 2. Database Connection
client = MongoClient(MONGO_URI)
db = client["webscout_db"]
collection = db["leads"]

# 3. Initialize App
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- MODELS ---
class LeadUpdate(BaseModel):
    status: str

# --- HELPERS ---
def fix_id(document):
    document["_id"] = str(document["_id"])
    return document

def calculate_score(lead):
    """
    Calculates a 'Lead Quality Score' from 0 to 100.
    """
    score = 0
    
    # 1. Rating Impact (Max 40 pts)
    if lead.get("rating"):
        score += (lead["rating"] / 5) * 40
        
    # 2. Review Volume (Max 20 pts)
    reviews = lead.get("review_count", 0) or 0
    if reviews > 100:
        score += 20
    else:
        score += (reviews / 100) * 20
        
    # 3. Contactability (Max 20 pts)
    if lead.get("has_phone"):
        score += 20
        
    # 4. The "No Website" Opportunity (Max 20 pts)
    score += 20
    
    return int(score)

# --- ROUTES ---
@app.get("/")
def home():
    return {"message": "WebScout Backend is Running! 🚀"}

@app.get("/leads")
def get_leads(sort_by: str = "default"):
    # 1. Fetch Data
    leads = list(collection.find({}))
    
    # 2. Calculate Score for EVERY lead
    for lead in leads:
        lead["score"] = calculate_score(lead)
        
    # 3. Sort Logic
    if sort_by == "quality":
        leads.sort(key=lambda x: x["score"], reverse=True)
    
    cleaned_leads = [fix_id(lead) for lead in leads]
    return cleaned_leads

@app.put("/leads/{lead_id}")
def update_lead_status(lead_id: str, update: LeadUpdate):
    try:
        obj_id = ObjectId(lead_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid ID format")

    result = collection.update_one(
        {"_id": obj_id},
        {"$set": {"status": update.status}}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    return {"message": "Status updated successfully", "new_status": update.status}