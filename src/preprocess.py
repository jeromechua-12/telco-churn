from typing import Any

from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

ESTIMATORS = {"logistic_regression", "random_forest"}
NEED_SCALING = {"logistic_regression"}

def build_preprocessor(features: dict, model_name: str) -> ColumnTransformer:
    if model_name not in ESTIMATORS:
        raise ValueError(f"Unknown model:{model_name}. Options: {list(ESTIMATORS)}")

    # numerical cols
    numeric_steps: list[tuple[str, Any]] = [("impute", SimpleImputer(strategy="median"))]

    if model_name in NEED_SCALING:
        numeric_steps.append(("scale", StandardScaler()))

    num_pipe = Pipeline(numeric_steps)

    # binary cols
    binary_pipe = Pipeline([
        ("impute", SimpleImputer(strategy="most_frequent")),
        ("ohe", OneHotEncoder(drop="if_binary", handle_unknown="ignore"))
    ])

    # categorical cols
    cat_pipe = Pipeline([
        ("impute", SimpleImputer(strategy="most_frequent")),
        ("ohe", OneHotEncoder(handle_unknown="ignore"))
    ])

    preprocess = ColumnTransformer([
        ("num", num_pipe, features["numeric"]),
        ("bin", binary_pipe, features["binary"]),
        ("cat", cat_pipe, features["categorical"])
    ])

    return preprocess

