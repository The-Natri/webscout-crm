import os
from pymongo import MongoClient
from dotenv import load_dotenv

# 1. Connect
load_dotenv()
client = MongoClient(os.getenv("MONGO_URI"))
db = client["webscout_db"]
collection = db["leads"]

# 2. Ask for Confirmation
print(f"⚠ WARNING: You are about to delete {collection.count_documents({})} leads.")
confirm = input("Type 'DELETE' to confirm: ")

if confirm == "DELETE":
    # 3. Wipe the collection
    collection.delete_many({})
    print("✅ Database cleared. Ready for fresh import.")
else:
    print("❌ Operation cancelled.")