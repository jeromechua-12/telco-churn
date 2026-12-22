from argparse import ArgumentParser
from contextlib import asynccontextmanager

import pandas as pd
import uvicorn
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from predict import load_model, predict
from schema import Customer


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.model = load_model()
    yield


app = FastAPI(title="Telco Churn API", lifespan=lifespan)


@app.exception_handler(RequestValidationError)
async def show_field_errors(request: Request, exc: RequestValidationError) -> JSONResponse:
    # one message per field name, so the form can show it above the matching input
    errors = {
        str(err["loc"][-1]): err["msg"].removeprefix("Value error, ")
        for err in exc.errors()
    }
    return JSONResponse(status_code=422, content={"errors": errors})


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/predict")
def predict_one(customer: Customer, request: Request) -> dict[str, str]:
    data = pd.DataFrame([customer.model_dump()])
    return {"churn": predict(request.app.state.model, data)[0]}


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--port", type=int, default=8000)
    uvicorn.run(app, port=parser.parse_args().port)
