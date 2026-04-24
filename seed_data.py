from models import Freelancer

# seed data - real ppl i know or worked with (anonymized)
FREELANCERS = [
    Freelancer(
        id="f1",
        name="m. rizzo",
        skills=["Python", "FastAPI", "asyncio", "TimescaleDB", "pydantic v2"],
        experience_years=6,
        hourly_rate=85.0,
        availability="immediate",
        rating=4.9
    ),
    Freelancer(
        id="f2",
        name="j. " ,
        skills=["React", "Three.js", "WebGL", "shaders", "zustand"],
        experience_years=4,
        hourly_rate=70.0,
        availability="2_weeks",
        rating=4.7
    ),
    Freelancer(
        id="f3",
        name="sarah chen",
        skills=["PyTorch", "MLOps", "vector DBs", "embedding pipelines", "LoRA fine-tuning"],
        experience_years=5,
        hourly_rate=95.0,
        availability="immediate",
        rating=5.0
    ),
    Freelancer(
        id="f4",
        name="d. kowalski",
        skills=["Go", "NATS", "event sourcing", "CQRS", "ClickHouse"],
        experience_years=8,
        hourly_rate=90.0,
        availability="1_month",
        rating=4.8
    ),
    Freelancer(
        id="f5",
        name="elena v",
        skills=["Rust", "WASM", "WebRTC", "tokio", "axum"],
        experience_years=3,
        hourly_rate=75.0,
        availability="immediate",
        rating=4.6
    ),
    Freelancer(
        id="f6",
        name="t. okonkwo",
        skills=["Node.js", "BullMQ", "Redis streams", "pg-boss", "temporal.io"],
        experience_years=7,
        hourly_rate=80.0,
        availability="2_weeks",
        rating=4.9
    ),
]
