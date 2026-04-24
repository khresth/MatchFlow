import os
import json
import re
from typing import List
from groq import Groq
from models import MatchRequest, MatchResult, Freelancer, MatchStrategy

GROQ_API_KEY = os.getenv("GROQ_API_KEY")


def llm_match(request: MatchRequest, freelancers: List[Freelancer]) -> List[MatchResult]:
    if not GROQ_API_KEY:
        print("groq key missing, doing keyword match")
        return _fallback_match(request, freelancers)

    client = Groq(api_key=GROQ_API_KEY)

    people = []
    for f in freelancers:
        people.append({
            "id": f.id,
            "name": f.name,
            "skills": f.skills,
            "experience_years": f.experience_years,
            "hourly_rate": f.hourly_rate,
            "availability": f.availability,
            "rating": f.rating
        })

    prompt = f"""rank these freelancers for this project. be honest about fit.

project: {request.project_description}
skills needed: {', '.join(request.required_skills)}
strategy: {request.strategy}

people:
{json.dumps(people, indent=2)}

explain why each is a good/bad fit in plain english. no marketing speak.

return json:
[
  {{"freelancer_id": "f1", "match_score": 0.95, "match_reason": "has shipped 3 fastapi projects, knows asyncio well"}},
  {{"freelancer_id": "f2", "match_score": 0.72, "match_reason": "junior but fast learner, has basic redis exp"}}
]
"""

    try:
        print(f"calling groq...")
        # print(f"DEBUG prompt: {prompt[:500]}...")  # debug
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            max_tokens=1000,
            response_format={"type": "json_object"}
        )

        raw = response.choices[0].message.content
        print(f"got {len(raw)} chars back")

        # groq sometimes wraps in {"matches": [...]} sometimes just [...]
        try:
            parsed = json.loads(raw)
            if isinstance(parsed, list):
                hits = parsed
            elif isinstance(parsed, dict) and "matches" in parsed:
                hits = parsed["matches"]
            else:
                hits = next((v for v in parsed.values() if isinstance(v, list)), [])
        except json.JSONDecodeError:
            m = re.search(r'\[[\s\S]*\]', raw)
            if m:
                hits = json.loads(m.group())
            else:
                raise ValueError("no json found")

        out = []
        for h in hits[:3]:
            f = next((x for x in freelancers if x.id == h.get("freelancer_id")), None)
            if f:
                out.append(MatchResult(
                    freelancer=f,
                    match_score=float(h.get("match_score", 0)),
                    match_reason=h.get("match_reason", "idk")
                ))

        if out:
            print(f"groq gave us {len(out)} matches")
            return out
        else:
            print(f"groq response weird, falling back to keyword")

    except Exception as e:
        print(f"groq exploded: {e}")

    return _fallback_match(request, freelancers)


def _fallback_match(request: MatchRequest, freelancers: List[Freelancer]) -> List[MatchResult]:
    # keyword matching bc llm is down or no key
    out = []
    needed = set(s.lower() for s in request.required_skills)

    for f in freelancers:
        has = set(s.lower() for s in f.skills)
        overlap = len(needed & has)
        score = overlap / max(len(needed), 1)

        if overlap > 0:
            out.append(MatchResult(
                freelancer=f,
                match_score=round(score, 2),
                match_reason=f"has {overlap} of {len(needed)} skills"
            ))

    out.sort(key=lambda x: x.match_score, reverse=True)
    return out[:3]
