from pymongo import MongoClient
from dotenv import load_dotenv
import os

# 1. Connect to Database
load_dotenv()
client = MongoClient(os.getenv("MONGO_URI"))
db = client["webscout_db"]
collection = db["leads"]

# 2. The Soft Reset
# We find everything ({}) and set "status" to "new"
result = collection.update_many({}, {"$set": {"status": "new"}})

print(f"✅ Reset Complete. {result.modified_count} leads were set back to 'new'.")