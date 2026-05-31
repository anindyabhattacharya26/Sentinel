from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from auth import router as auth_router
from mistral_proxy import router as mistral_router
from scan import router as scan_router


app = FastAPI()

# CORS (important for React)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(mistral_router)
app.include_router(scan_router)

@app.get("/")
def home():
    return {"message": "Sentinel Backend Running"}
