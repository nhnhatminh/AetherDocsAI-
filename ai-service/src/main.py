import os
import uvicorn
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from fastapi.middleware.cors import CORSMiddleware
from rag_engine import RAGEngine

app = FastAPI(
    title="RAG AI Assistant Core Service",
    description="FastAPI service handles semantic search and text generation using ChromaDB and Groq.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

print("[BOOTSTRAP] Loading RAG Engine components into memory...")
rag_instance = RAGEngine()


class QueryRequest(BaseModel):
    query: str = Field(
        ...,
        description="The question from user about the document context",
        example="How to get access token?",
    )


class ChatResponse(BaseModel):
    status: str
    answer: str
    citations: list


@app.get("/health")
def health_check():
    return {"status": "healthy", "service": "ai-service"}


@app.post("/api/ai/chat", response_model=ChatResponse)
async def handle_ai_chat(payload: QueryRequest):
    if not payload.query.strip():
        raise HTTPException(
            status_code=400, detail="Query string cannot be empty or whitespaces."
        )

    result = rag_instance.generate_answer(payload.query)

    if result.get("status") == "error":
        raise HTTPException(status_code=500, detail=result.get("reason"))

    return ChatResponse(
        status=result["status"], answer=result["answer"], citations=result["citations"]
    )


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
