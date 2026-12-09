"""IntelliMock AI backend (FastAPI)."""
from fastapi import Depends, FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

import auth, coding, interview, llm, resume

app = FastAPI(title="IntelliMock AI")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
                   allow_methods=["*"], allow_headers=["*"])
auth.init()


@app.exception_handler(RuntimeError)
async def runtime_err(_, exc):
    from fastapi.responses import JSONResponse
    return JSONResponse({"detail": str(exc)}, status_code=503)


@app.exception_handler(Exception)
async def any_err(_, exc):
    from fastapi.responses import JSONResponse
    return JSONResponse({"detail": f"AI request failed: {exc}"}, status_code=502)


class Signup(BaseModel):
    name: str
    email: str
    password: str


class Login(BaseModel):
    email: str
    password: str


class StartReq(BaseModel):
    profile: dict
    role: str = ""


class AnswerReq(BaseModel):
    session_id: str
    answer: str = Field(max_length=3000)


class SessionReq(BaseModel):
    session_id: str


class HintReq(BaseModel):
    title: str
    desc: str = ""
    code: str = ""
    question: str = ""


class EvalReq(BaseModel):
    title: str
    desc: str = ""
    code: str
    passed: int
    total: int


@app.get("/api/health")
def health():
    return {"ok": True, "llm_configured": llm.has_key(), "model": llm.MODEL}


@app.post("/api/auth/signup")
def signup(b: Signup):
    return auth.signup(b.name, b.email, b.password)


@app.post("/api/auth/login")
def login(b: Login):
    return auth.login(b.email, b.password)


@app.get("/api/me")
def me(email: str = Depends(auth.current_user)):
    return auth.get_user(email)


@app.put("/api/progress")
def progress(p: dict, email: str = Depends(auth.current_user)):
    auth.save_progress(email, p)
    return {"ok": True}


@app.post("/api/resume")
async def upload_resume(file: UploadFile = File(...), email: str = Depends(auth.current_user)):
    if not (file.filename or "").lower().endswith(".pdf"):
        raise HTTPException(400, "Please upload a PDF resume.")
    data = await file.read()
    if len(data) > 5 * 1024 * 1024:
        raise HTTPException(400, "Resume is larger than 5 MB.")
    return await resume.parse(data)


@app.post("/api/interview/start")
async def i_start(b: StartReq, email: str = Depends(auth.current_user)):
    return await interview.start(email, b.profile, b.role)


@app.post("/api/interview/answer")
async def i_answer(b: AnswerReq, email: str = Depends(auth.current_user)):
    return await interview.answer(email, b.session_id, b.answer)


@app.post("/api/interview/report")
async def i_report(b: SessionReq, email: str = Depends(auth.current_user)):
    return await interview.report(email, b.session_id)


@app.post("/api/hint")
async def hint(b: HintReq, _: str = Depends(auth.current_user)):
    return await coding.hint(b.title, b.desc, b.code, b.question)


@app.post("/api/evaluate")
async def evaluate(b: EvalReq, _: str = Depends(auth.current_user)):
    return await coding.evaluate(b.title, b.desc, b.code, b.passed, b.total)
