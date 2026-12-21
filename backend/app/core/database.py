"""MongoDB connection and collections."""
from pymongo import MongoClient

from app.core.config import DB_NAME, MONGO_URI

client = MongoClient(MONGO_URI)
db = client[DB_NAME]

users = db["users"]
predictions = db["predictions"]
metrics = db["metrics"]
saved_estimates = db["saved_estimates"]
