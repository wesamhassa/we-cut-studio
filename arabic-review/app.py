import os
import secrets
from functools import lru_cache
from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from pyarabic import araby
from camel_tools.morphology.database import MorphologyDB
from camel_tools.morphology.analyzer import Analyzer

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["https://we-cut-studio.vercel.app", "https://wesamhassa.github.io"], allow_methods=["POST"], allow_headers=["Authorization", "Content-Type"])

@lru_cache(maxsize=1)
def analyzer():
    return Analyzer(MorphologyDB.builtin_db("calima-msa-r13"))

class Request(BaseModel):
    text: str = Field(min_length=1, max_length=4000)

@app.post("/analyze")
def analyze(req: Request, authorization: str = Header(default="")):
    token = os.getenv("REVIEW_TOKEN")
    if not token or not secrets.compare_digest(authorization, "Bearer " + token):
        raise HTTPException(401, "Unauthorized")
    words = araby.tokenize(req.text, conditions=araby.is_arabicrange)
    if len(words) > 300:
        raise HTTPException(422, "Maximum 300 words")
    results = []
    for word in words:
        normalized = araby.strip_tatweel(araby.strip_tashkeel(word))
        analyses = analyzer().analyze(normalized)
        candidates = [{k: a.get(k, "") for k in ("lex", "pos", "diac", "gen", "num", "cas")} for a in analyses[:5]]
        results.append({"word": word, "candidates": candidates, "total": len(analyses)})
    return {"results": results, "note": "Out-of-context candidates, not grammatical verdicts"}
