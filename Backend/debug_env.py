import os
from dotenv import load_dotenv

# 1. Try to load the file
is_loaded = load_dotenv()

print(f"📂 Did python-dotenv find a .env file? {is_loaded}")

# 2. Try to read the variable
uri = os.getenv("MONGO_URI")

if uri:
    # We print only the first 10 chars to be safe/secure
    print(f"✅ Found URI: {uri[:15]}...")
else:
    print("❌ MONGO_URI is empty or None.")
    print("   -> Check if your .env file is named exactly '.env'")
    print("   -> Check if you saved the file (Ctrl+S)")