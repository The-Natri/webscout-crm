import random
from pymongo import MongoClient
from dotenv import load_dotenv
import os

# 1. Connect to DB
load_dotenv()
client = MongoClient(os.getenv("MONGO_URI"))
db = client["webscout_db"]
collection = db["leads"]

print("--- 🤖 STARTING MOCK ENRICHMENT ---")

# 2. Find all leads that don't have ratings yet
leads = list(collection.find({"rating": None}))
print(f"📉 Found {len(leads)} unenriched leads.")

updated_count = 0

for lead in leads:
    # 3. GENERATE DUMMY DATA (Simulating Google Maps)
    # Most businesses have between 3.5 and 5.0 stars
    mock_rating = round(random.uniform(3.5, 5.0), 1)
    
    # Reviews: Most have 10-50, some have 500+
    mock_reviews = random.randint(5, 150)
    
    # 4. Update the DB
    collection.update_one(
        {"_id": lead["_id"]},
        {"$set": {
            "rating": mock_rating,
            "review_count": mock_reviews
        }}
    )
    updated_count += 1

print(f"✅ Successfully enriched {updated_count} leads with mock data.")
print("--- 🎉 DONE ---")