"""MongoDB access. Falls back to in-memory storage if MongoDB is unreachable,
so the app still runs while you are learning / before Atlas is set up."""
import os
from datetime import datetime, timezone
from dotenv import load_dotenv

load_dotenv()

_memory = []
_collection = None
using_mongo = False

uri = os.getenv("MONGO_URI")
if uri:
    try:
        from pymongo import MongoClient
        client = MongoClient(uri, serverSelectionTimeoutMS=3000)
        client.admin.command("ping")
        _collection = client[os.getenv("DB_NAME", "ai_fullstack")]["predictions"]
        using_mongo = True
    except Exception as exc:  # noqa: BLE001
        print(f"[db] MongoDB unavailable ({exc}); using in-memory storage.")


def save(doc):
    doc = {**doc, "created_at": datetime.now(timezone.utc).isoformat()}
    if using_mongo:
        _collection.insert_one(dict(doc))
    else:
        _memory.append(doc)
    return doc


def recent(limit=50):
    if using_mongo:
        return list(_collection.find({}, {"_id": 0}).sort("created_at", -1).limit(limit))
    return list(reversed(_memory))[:limit]
