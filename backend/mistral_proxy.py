from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import httpx
import os
import json
import asyncio

router = APIRouter(prefix="/mistral", tags=["mistral-proxy"])

OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")
MODEL_NAME = os.getenv("MISTRAL_MODEL", "mistral")

class ChatRequest(BaseModel):
    messages: list  # list of {role: "user"|"assistant", content: "..."}

@router.post("/chat")
async def chat(req: ChatRequest):
    """
    Stream chat-style conversation to Ollama's /api/chat endpoint.
    Returns a live text stream for real-time typing effect.
    """
    payload = {
        "model": MODEL_NAME,
        "messages": req.messages,
        "stream": True  # enable streaming from Ollama
    }

    async def stream_generator():
        try:
            async with httpx.AsyncClient(timeout=None) as client:
                async with client.stream("POST", f"{OLLAMA_URL}/api/chat", json=payload) as resp:
                    if resp.status_code != 200:
                        body = await resp.aread()
                        raise HTTPException(status_code=502, detail=f"Ollama error: {body.decode()}")

                    async for line in resp.aiter_lines():
                        if not line.strip():
                            continue
                        try:
                            data = json.loads(line)
                            if "message" in data and "content" in data["message"]:
                                content = data["message"]["content"]
                                yield content
                                await asyncio.sleep(0.001)  # smooth streaming
                        except json.JSONDecodeError:
                            continue
        except httpx.RequestError as e:
            yield f"\n⚠️ Request failed: {str(e)}"

    return StreamingResponse(stream_generator(), media_type="text/plain")
