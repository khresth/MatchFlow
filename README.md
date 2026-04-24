freelancer matcher thing

built this bc i was tired of keyword-only matching on upwork. you post "need a rust dev" and get 50 people who "know rust" but never shipped anything. 

uses groq bc openai was overkill for this. llama 3.3 70b does fine for matching. redis cache bc i got tired of burning api credits on the same requests.

**run it**
```bash
# backend
pip install -r requirements.txt
uvicorn main:app --reload

# frontend  
npm install
npm run dev
```

dont @ me about the code quality, it works
