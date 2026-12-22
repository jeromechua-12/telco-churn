from pathlib import Path

import pandas as pd
import yaml
from sklearn.model_selection import train_test_split


def clean(df: pd.DataFrame, target: str, drop_cols: list[str]) -> pd.DataFrame:
    # blank total charges for new customer (tenure = 0)
    blank = df["TotalCharges"].str.strip() == ""
    if not (df.loc[blank, "tenure"] == 0).all():
        raise ValueError("Blank TotalCharges for customers with tenure > 0")

    df.loc[blank, "TotalCharges"] = "0"
    df["TotalCharges"] = pd.to_numeric(df["TotalCharges"])

    target_mapping = {"No": 0, "Yes": 1}
    df["Churn"] = df[target].map(target_mapping)

    df = df.drop(columns=drop_cols)

    return df

def main():
    with open("params.yaml", "r") as f:
        yaml_data: dict = yaml.safe_load(f)

    raw_path = yaml_data["path"]["raw"]
    df = pd.read_csv(raw_path);

    target_col: str = yaml_data["features"]["target"]
    drop_cols: list[str] = yaml_data["features"]["drop"]
    df_cleaned = clean(df, target_col, drop_cols)

    # split into df X and y
    random_state: int = yaml_data["prepare"]["random_state"]
    test_size: float = yaml_data["prepare"]["test_size"]

    train, test = train_test_split(
        df_cleaned,
        test_size = test_size,
        stratify=df_cleaned[target_col],
        random_state=random_state
    )

    # save to parquet file
    processed_dir = Path(yaml_data["path"]["processed"])
    processed_dir.mkdir(parents=True, exist_ok=True)
    train.to_parquet(processed_dir / "train.parquet", index=False)
    test.to_parquet(processed_dir / "test.parquet", index=False)


if __name__ == "__main__":
    main()
