from datetime import datetime
from pathlib import Path

import joblib
import mlflow
import pandas as pd
import yaml
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline

from evaluate import evaluate
from preprocess import build_preprocessor

# map model str to estimator class
ESTIMATORS = {
    "logistic_regression": LogisticRegression,
    "random_forest": RandomForestClassifier
}

def build_estimator(model_name: str, hyperparams: dict):
    if model_name not in ESTIMATORS:
        raise ValueError(f"Unknown model:{model_name}. Options: {list(ESTIMATORS)}")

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

    processed_dir = Path(yaml_data["path"]["processed"])
    df_train = pd.read_parquet(processed_dir / "train.parquet")
    df_test = pd.read_parquet(processed_dir / "test.parquet")

    features: dict = yaml_data["features"]
    target_col: str = features["target"]

    X_train, y_train = df_train.drop(columns=target_col), df_train[target_col]
    X_test, y_test = df_test.drop(columns=target_col), df_test[target_col]

    model_cfg = yaml_data["models"]

    # main training workflow
    mlflow.set_tracking_uri(yaml_data["mlflow"]["tracking_uri"])
    mlflow.set_experiment("telco-churn")

    # define mlflow run name
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
    run_name = f"{model_cfg["name"]}-{stamp}"

    # build pipeline
    pipe = build_pipeline(model_cfg, features)

    # start mlflow run
    with mlflow.start_run(run_name=run_name):
        mlflow.log_params(pipe["model"].get_params())

        # train model
        pipe = train(pipe, X_train, y_train)
        mlflow.sklearn.log_model(
            sk_model=pipe,
            name="churn_model",
            input_example=X_train[:2],
            skops_trusted_types=["numpy.dtype", "sklearn.tree._tree.Tree"],
            registered_model_name=model_cfg["name"]
        )

        # evaluate on test set
        metrics = evaluate(pipe, X_test, y_test)
        mlflow.log_metrics(metrics)

        # save model
        model_path = Path(yaml_data["path"]["model"])
        model_path.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump(pipe, model_path)


if __name__ == "__main__":
    main()
