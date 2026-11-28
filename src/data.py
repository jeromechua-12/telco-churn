from pathlib import Path

import pandas as pd
import yaml
from sklearn.model_selection import train_test_split


def clean(df: pd.DataFrame, target: str, drop_cols: list[str]) -> pd.DataFrame:
    df["tenure"] = df["tenure"].replace("", "0")
    df["tenure"] = pd.to_numeric(df["tenure"])

    target_mapping = {"No": 0, "Yes": 1}
    df["Churn"] = df[target].map(target_mapping)

    df = df.drop(columns=drop_cols)

    return df

def main():
    with open("params.yaml", "r") as f:
        yaml_data: dict = yaml.safe_load(f)

    raw_path = yaml_data["data"]["raw"]
    df = pd.read_csv(raw_path);

    target_col: str = yaml_data["features"]["target"]
    drop_cols: list[str] = yaml_data["features"]["drop"]
    df_cleaned = clean(df, target_col, drop_cols)

    # split into df X and y
    random_state: int = yaml_data["random_state"]
    test_size: float = yaml_data["test_size"]

    train, test = train_test_split(
        df_cleaned,
        test_size = test_size,
        stratify=df_cleaned[target_col],
        random_state=random_state
    )

    # save to parquet file
    processed_dir = Path(yaml_data["data"]["processed"])
    train.to_parquet(processed_dir / "train.parquet", index=False)
    test.to_parquet(processed_dir / "test.parquet", index=False)


if __name__ == "__main__":
    main()
