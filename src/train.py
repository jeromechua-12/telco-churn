from pathlib import Path

import pandas as pd
import yaml
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

from evaluate import evaluate
from preprocess import build_preprocessor

# map model str to estimator class
ESTIMATORS = {
    "logistic_regression": LogisticRegression
}

def build_estimator(model_name: str, hyperparams: dict):
    if model_name not in ESTIMATORS:
        return ValueError(f"Unknown model:'{model_name}'. Options: {list(ESTIMATORS)}")

    return ESTIMATORS[model_name](**hyperparams)

def build_pipeline(model_cfg: dict, features: dict) -> Pipeline:
    model_name = model_cfg["name"]
    hyperparams = model_cfg.get(model_name, {})

    pre = build_preprocessor(features, model_name)
    estimator = build_estimator(model_name, hyperparams)

    pipe = Pipeline([("pre", pre), ("model", estimator)])

    return pipe

def train(pipeline: Pipeline, X: pd.DataFrame, y: pd.Series) -> Pipeline:
    return pipeline.fit(X, y)

def main():
    with open("params.yaml", "r") as f:
        yaml_data: dict = yaml.safe_load(f)

    processed_dir = Path(yaml_data["data"]["processed"])
    df_train = pd.read_parquet(processed_dir / "train.parquet")
    df_test = pd.read_parquet(processed_dir / "test.parquet")

    features: dict = yaml_data["features"]
    target_col: str = features["target"]

    X_train, y_train = df_train.drop(columns=target_col), df_train[target_col]
    X_test, y_test = df_test.drop(columns=target_col), df_test[target_col]

    model_cfg = yaml_data["models"]

    pipe = build_pipeline(model_cfg, features)
    pipe = train(pipe, X_train, y_train)
    metrics = evaluate(pipe, X_test, y_test)
    print(metrics)


if __name__ == "__main__":
    main()
