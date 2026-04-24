from pydantic import BaseModel
from typing import List, Optional
from enum import Enum


class MatchStrategy(str, Enum):
    SKILLS = "skills"
    EXPERIENCE = "experience"
    HYBRID = "hybrid"


class Freelancer(BaseModel):
    id: str
    name: str
    skills: List[str]
    experience_years: int
    hourly_rate: float
    availability: str
    rating: float
    notes: str = ""  # TODO: started tracking this mid-project, not fully used yet


class MatchRequest(BaseModel):
    project_description: str
    required_skills: List[str]
    budget: Optional[float] = None
    timeline: Optional[str] = None
    strategy: MatchStrategy = MatchStrategy.HYBRID


class MatchResult(BaseModel):
    freelancer: Freelancer
    match_score: float
    match_reason: str


class MatchResponse(BaseModel):
    query_id: str
    matches: List[MatchResult]
    cache_hit: bool
    strategy: MatchStrategy
