import json
import os
from typing import Optional
import redis
import hashlib


class MatchCache:
    def __init__(self):
        url = os.getenv("REDIS_URL", "redis://localhost:6379")
        try:
            self.r = redis.from_url(url, decode_responses=True)
            self.r.ping()
            self.ok = True
        except (redis.ConnectionError, redis.ResponseError):
            self.r = None
            self.ok = False

    def get(self, key: str) -> Optional[dict]:
        if not self.ok:
            return None
        try:
            v = self.r.get(key)
            if v:
                return json.loads(v)
        except Exception:
            pass
        return None

    def set(self, key: str, value: dict, ttl: int = 300) -> bool:
        if not self.ok:
            return False
        try:
            self.r.setex(key, ttl, json.dumps(value))
            return True
        except Exception:
            return False

    def key(self, req: dict) -> str:
        # md5 of sorted json = cache key
        s = json.dumps(req, sort_keys=True, separators=(",", ":"))
        return f"match:{hashlib.md5(s.encode()).hexdigest()}"


cache = MatchCache()
