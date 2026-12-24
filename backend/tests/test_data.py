import pandas as pd
import pytest
from pydantic import ValidationError

from data import clean
from schema import Customer, field_errors

# all values are text, as in a CSV upload
CUSTOMER = {
    "gender": "Female",
    "SeniorCitizen": "0",
    "Partner": "Yes",
    "Dependents": "No",
    "tenure": "12",
    "PhoneService": "Yes",
    "MultipleLines": "No",
    "InternetService": "DSL",
    "OnlineSecurity": "No",
    "OnlineBackup": "Yes",
    "DeviceProtection": "No",
    "TechSupport": "No",
    "StreamingTV": "No",
    "StreamingMovies": "No",
    "Contract": "Month-to-month",
    "PaperlessBilling": "Yes",
    "PaymentMethod": "Electronic check",
    "MonthlyCharges": "29.85",
    "TotalCharges": "358.2",
}


def raw_data(tenure: int) -> pd.DataFrame:
    """Two customers, where the first has a blank TotalCharges."""
    return pd.DataFrame({
        "customerID": ["A", "B"],
        "tenure": [tenure, 12],
        "TotalCharges": [" ", "358.2"],
        "Churn": ["No", "Yes"],
    })


def test_clean():
    df = clean(raw_data(tenure=0), "Churn", ["customerID"])

    assert df["TotalCharges"].tolist() == [0, 358.2]
    assert df["Churn"].tolist() == [0, 1]
    assert "customerID" not in df.columns


def test_clean_rejects_blank_total_for_existing_customer():
    with pytest.raises(ValueError, match="tenure > 0"):
        clean(raw_data(tenure=5), "Churn", ["customerID"])


def test_schema_fills_blank_total_for_new_customer():
    customer = Customer.model_validate(CUSTOMER | {"tenure": "0", "TotalCharges": " "})

    assert customer.TotalCharges == 0


@pytest.mark.parametrize(
    ("field", "value", "message"),
    [
        ("gender", "", "This field is required"),
        ("Contract", "Weekly", "Must be one of: Month-to-month, One year, Two year"),
        ("MonthlyCharges", "-1", "Enter a number, 0 or more"),
        ("TotalCharges", " ", "Required unless tenure is 0"),
    ],
)
def test_schema_rejects_invalid_value(field: str, value: str, message: str):
    with pytest.raises(ValidationError) as exc:
        Customer.model_validate(CUSTOMER | {field: value})

    assert field_errors(exc.value.errors()) == {field: message}


def test_schema_rejects_missing_field():
    customer = {name: value for name, value in CUSTOMER.items() if name != "gender"}
    with pytest.raises(ValidationError) as exc:
        Customer.model_validate(customer)

    assert field_errors(exc.value.errors()) == {"gender": "This field is required"}
