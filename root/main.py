from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
from scipy.io import wavfile
import io

app = FastAPI(title="Waveform Audio API")

# Allow frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/upload")
async def upload_wav(file: UploadFile = File(...)):
    contents = await file.read()

    rate, data = wavfile.read(io.BytesIO(contents))

    if len(data.shape) == 2:
        data = data[:, 0]

    duration = len(data) / rate

    return {
        "sample_rate": rate,
        "duration": round(duration, 2),
        "samples": len(data)
    }
