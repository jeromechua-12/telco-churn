import csv
from io import StringIO

from pydantic import ValidationError

from schema import Customer, field_errors


def read_rows(content: bytes) -> dict[int, dict]:
    """Map each line number in the file (the header is line 1) to its row."""
    try:
        text = content.decode("utf-8-sig")  # Excel adds a BOM to UTF-8 files
        reader = csv.DictReader(StringIO(text, newline=""), strict=True)
        columns = reader.fieldnames or []
        # skip rows with only empty cells, which spreadsheets often leave at the end
        rows = {reader.line_num: row for row in reader if any(row.values())}
    except (UnicodeDecodeError, csv.Error) as err:
        raise ValueError("This file can't be read. Save it as a CSV (UTF-8) and try again") from err

    missing = [col for col in Customer.model_fields if col not in columns]
    if missing:
        raise ValueError(f"Missing columns: {', '.join(missing)}")
    if not rows:
        raise ValueError("This file has no customer rows")
    return rows


def validate_rows(rows: dict[int, dict]) -> tuple[list[Customer], list[dict]]:
    customers, errors = [], []
    for line, row in rows.items():
        # DictReader collects cells beyond the header under the key None
        if None in row:
            errors.append({"row": line, "errors": {"row": "This row has more values than there are columns"}})
            continue
        try:
            customers.append(Customer.model_validate(row))
        except ValidationError as err:
            errors.append({"row": line, "errors": field_errors(err.errors())})
    return customers, errors
