import certifi
from pymongo import MongoClient

from app.core.config import settings

client = MongoClient(
    settings.mongodb_uri,
    tlsCAFile=certifi.where(),
    serverSelectionTimeoutMS=10000,
)
db = client[settings.mongodb_db]


def get_db():
    return db