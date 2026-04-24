from dotenv import load_dotenv
load_dotenv()  # has to be before anything reads env vars

import os
from uuid import uuid4

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from models import MatchRequest, MatchResponse, MatchResult
from matcher import llm_match
from cache import cache
from seed_data import FREELANCERS

app = FastAPI(title="Freelancer Matcher API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/match", response_model=MatchResponse)
async def match_freelancers(request: MatchRequest):
    # quick hack: hash the request for cache key
    req = request.model_dump()
    key = cache.key(req)

    # check cache first
    hit = cache.get(key)
    if hit:
        # NOTE: cached responses still need fresh query_id for tracking
        # added this after prod issue where cache hits had same id
        return MatchResponse(
            query_id=str(uuid4()),
            matches=[MatchResult(**m) for m in hit["matches"]],
            cache_hit=True,
            strategy=request.strategy
        )

    # actually do the matching
    matches = llm_match(request, FREELANCERS)

    resp = MatchResponse(
        query_id=str(uuid4()),
        matches=matches,
        cache_hit=False,
        strategy=request.strategy
    )

    cache.set(key, resp.model_dump(), ttl=300)
    return resp


@app.get("/freelancers")
async def get_freelancers():
    return {"freelancers": FREELANCERS}


@app.get("/health")
async def health_check():
    return {"status": "ok", "groq": bool(os.getenv("GROQ_API_KEY"))}


@app.get("/")
async def root():
    return {
        "what": "freelancer matcher api",
        "endpoints": {
            "POST /match": "do a match",
            "GET /freelancers": "list ppl",
            "GET /health": "check if alive",
            "GET /docs": "swagger ui"
        }
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
