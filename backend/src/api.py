from argparse import ArgumentParser
from contextlib import asynccontextmanager

import pandas as pd
import uvicorn
from fastapi import FastAPI, Request, UploadFile
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from batch import read_rows, validate_rows
from predict import load_model, predict
from schema import Customer, field_errors


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.model = load_model()
    yield


app = FastAPI(title="Telco Churn API", lifespan=lifespan)


@app.exception_handler(RequestValidationError)
async def show_field_errors(request: Request, exc: RequestValidationError) -> JSONResponse:
    return JSONResponse(status_code=422, content={"errors": field_errors(exc.errors())})


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/predict")
def predict_one(customer: Customer, request: Request) -> dict[str, str]:
    data = pd.DataFrame([customer.model_dump()])
    return {"churn": predict(request.app.state.model, data)[0]}


@app.post("/predict/csv")
def predict_csv(file: UploadFile, request: Request):
    try:
        rows = read_rows(file.file.read())
    except ValueError as err:
        return JSONResponse(status_code=422, content={"errors": {"file": str(err)}})

    customers, row_errors = validate_rows(rows)
    if row_errors:
        return JSONResponse(status_code=422, content={"row_errors": row_errors})

    data = pd.DataFrame([customer.model_dump() for customer in customers])
    preds = predict(request.app.state.model, data).tolist()
    results = [
        {"row": line, "customerID": row.get("customerID"), **customer.model_dump(), "churn": pred}
        for (line, row), customer, pred in zip(rows.items(), customers, preds)
    ]
    summary = {"churn": preds.count("Yes"), "no_churn": preds.count("No")}
    return {"summary": summary, "results": results}


if __name__ == "__main__":
    parser = ArgumentParser()
    parser.add_argument("--port", type=int, default=8000)
    uvicorn.run(app, port=parser.parse_args().port)
