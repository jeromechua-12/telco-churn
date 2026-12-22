import os

import mlflow
import numpy as np
import pandas as pd
import yaml
from sklearn.pipeline import Pipeline


def load_model() -> Pipeline:
    with open("params.yaml", "r") as f:
        yaml_data: dict = yaml.safe_load(f)

    # containers reach mlflow at a different address than the host
    tracking_uri = os.getenv("MLFLOW_TRACKING_URI", yaml_data["mlflow"]["tracking_uri"])
    mlflow.set_tracking_uri(tracking_uri)

    # load model from registry
    model_name = yaml_data["models"]["name"]
    model_version = "latest"
    model_uri = f"models:/{model_name}/{model_version}"

    model: Pipeline = mlflow.sklearn.load_model(model_uri)

    return model

def predict(pipe: Pipeline, data: pd.DataFrame) -> np.ndarray:
    preds: np.ndarray = pipe.predict(data)
    res = np.where(preds == 0, "No", "Yes")
    return res
