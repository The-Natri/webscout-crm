import requests
import os
from datetime import datetime
from pymongo import MongoClient
from dotenv import load_dotenv

# 1. Load Config
load_dotenv()
MONGO_URI = os.getenv("MONGO_URI")

# 2. Connect to MongoDB
client = MongoClient(MONGO_URI)
db = client["webscout_db"]
collection = db["leads"]

# Create a geospatial index for location queries (Required for Map UI later)
collection.create_index([("location", "2dsphere")])

def fetch_businesses(city_name, business_type="cafe"):
    print(f"🌍 Finding {business_type}s in {city_name} via OpenStreetMap...")
    
    overpass_url = "https://overpass-api.de/api/interpreter"
    headers = {"User-Agent": "WebScout_Student_Project/1.0"}
    
    overpass_query = f"""
    [out:json];
    area[name="{city_name}"]->.searchArea;
    (
      nwr["amenity"="{business_type}"](area.searchArea);
    );
    out center;
    """

    try:
        response = requests.get(overpass_url, params={'data': overpass_query}, headers=headers)
        if response.status_code != 200:
            return []
        data = response.json()
        return data.get("elements", [])
    except Exception as e:
        print(f"❌ Error: {e}")
        return []

def save_leads_to_db(businesses):
    """
    Saves RAW data to MongoDB.
    - No sorting.
    - No filtering by phone.
    - Adds neutral fields (rating, review_count).
    - Updates visit history.
    """
    new_count = 0
    updated_count = 0
    current_time = datetime.now()

    for business in businesses:
        tags = business.get("tags", {})
        name = tags.get("name")
        website = tags.get("website")
        
        # BASIC VALIDATION ONLY: Must have name, Must NOT have website
        if website or not name:
            continue
            
        # Extract Data
        osm_id = f"{business.get('type')}/{business.get('id')}" # e.g., node/12345
        phone = tags.get("phone") or tags.get("contact:phone")
        
        # Address logic
        street = tags.get("addr:street", "")
        city = tags.get("addr:city", "")
        address = f"{street}, {city}".strip(", ")
        
        # Location logic (OSM returns lat/lon differently for nodes vs ways)
        lat = business.get("lat") or business.get("center", {}).get("lat")
        lon = business.get("lon") or business.get("center", {}).get("lon")

        if not lat or not lon:
            continue # Skip if no location data

        # The Document Structure
        lead_data = {
            "osm_id": osm_id,
            "name": name,
            "category": tags.get("amenity", "unknown"),
            "location": {
                "type": "Point",
                "coordinates": [lon, lat] # Note: MongoDB uses [Longitude, Latitude]
            },
            "address": address,
            "phone": phone,         # Stored raw (can be None)
            "has_phone": bool(phone),
            
            # --- New Enrichment Fields (Raw Storage) ---
            "rating": None,         # Placeholder for future data
            "review_count": None,   # Placeholder for future data
            
            "status": "new",
            "last_updated": current_time
        }

        # --- DB OPERATION: UPSERT ---
        result = collection.update_one(
            {"osm_id": osm_id},
            {
                "$set": lead_data,                           # Update these fields
                "$setOnInsert": {"discovered_at": current_time}, # Set ONLY on creation
                "$push": {"visit_history": current_time}     # Append current time to history
            },
            upsert=True
        )

        if result.upserted_id:
            new_count += 1
        else:
            updated_count += 1
            
    return new_count, updated_count

if __name__ == "__main__":
    CITY = "Bengaluru"
    TYPE = "cafe"

    print("--- 🚀 PHASE 3: NEUTRAL STORAGE MODE ---")
    
    # Check DB
    try:
        client.admin.command('ping')
        print("✅ DB Connected.")
    except Exception as e:
        print(f"❌ DB Error: {e}")
        exit()

    raw_data = fetch_businesses(CITY, TYPE)
    print(f"✅ Fetched {len(raw_data)} items.")

    print("💾 Saving raw data...")
    new_added, updated = save_leads_to_db(raw_data)
    
    print(f"\n🎉 OPERATION COMPLETE")
    print(f"🆕 New Discovered: {new_added}")
    print(f"🔄 Updated History: {updated}")
    print(f"📊 Total in DB: {collection.count_documents({})}")