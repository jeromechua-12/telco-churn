from collections.abc import Sequence
from typing import Annotated, Any, Literal, get_args

from pydantic import BaseModel, Field, ValidationInfo, field_validator

YesNo = Literal["Yes", "No"]
InternetAddOn = Literal["Yes", "No", "No internet service"]
Charge = Annotated[float, Field(ge=0, allow_inf_nan=False)]

NUMBER_MESSAGES = {
    "SeniorCitizen": "Must be 1 (yes) or 0 (no)",
    "tenure": "Enter a whole number, 0 or more",
    "MonthlyCharges": "Enter a number, 0 or more",
    "TotalCharges": "Enter a number, 0 or more",
}


def is_blank(value: Any) -> bool:
    return value is None or (isinstance(value, str) and not value.strip())


def error_message(err: Any) -> str:
    """Replace Pydantic's technical wording with a message for the end user."""
    if err["type"] == "value_error":  # raised by our own validators
        return err["msg"].removeprefix("Value error, ")
    if err["type"] == "missing" or is_blank(err["input"]):
        return "This field is required"

    name = err["loc"][-1]
    if err["type"] == "literal_error":
        options = get_args(Customer.model_fields[name].annotation)
        return f"Must be one of: {', '.join(options)}"
    return NUMBER_MESSAGES.get(name, err["msg"])


def field_errors(errors: Sequence[Any]) -> dict[str, str]:
    """Reduce Pydantic errors to one message per field name."""
    return {str(err["loc"][-1]): error_message(err) for err in errors}


class Customer(BaseModel):
    """Raw model features. Extra columns such as customerID and Churn are ignored."""

    gender: Literal["Female", "Male"]
    # int range instead of Literal[0, 1], which would reject "0" and "1" from a CSV
    SeniorCitizen: int = Field(ge=0, le=1)
    Partner: YesNo
    Dependents: YesNo
    tenure: int = Field(ge=0)
    PhoneService: YesNo
    MultipleLines: Literal["Yes", "No", "No phone service"]
    InternetService: Literal["DSL", "Fiber optic", "No"]
    OnlineSecurity: InternetAddOn
    OnlineBackup: InternetAddOn
    DeviceProtection: InternetAddOn
    TechSupport: InternetAddOn
    StreamingTV: InternetAddOn
    StreamingMovies: InternetAddOn
    Contract: Literal["Month-to-month", "One year", "Two year"]
    PaperlessBilling: YesNo
    PaymentMethod: Literal[
        "Electronic check",
        "Mailed check",
        "Bank transfer (automatic)",
        "Credit card (automatic)",
    ]
    MonthlyCharges: Charge
    TotalCharges: Charge

    @field_validator("TotalCharges", mode="before")
    @classmethod
    def fill_blank_total(cls, value: Any, info: ValidationInfo) -> Any:
        if not is_blank(value):
            return value

        # tenure is absent from info.data if it failed its own validation
        if info.data.get("tenure", 0) > 0:
            raise ValueError("Required unless tenure is 0")
        return 0.0
