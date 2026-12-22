# AGENTS.md

## Project Overview
- End-to-end Machine Learning Project with a Python backend (`backend`)
  and a typescript frontend (`frontend`).
- Project is about Telco Customer Churn with its raw data in `teclo.csv`.
- Focus of the project is the MLOps, not the model performance.

## Python Backend
- Python 3.13.13
- `uv` as package and project manager
- Minimum packages required:
  - Numpy & Pandas for data clearning, data manipulation and data analysis
  - Scikit-Learn for machine learning
  - Joblib for saving models
  - Pyarrow for parquet files
  - pyyaml for reading params.yaml file
  - MLFlow
  - FastAPI
- All configs are written to `params.yaml` file
- Model paramaters are read from `params.yaml` file
- Essentials functionalities:
  - Data Validation
  - Preprocessing
  - Model training
  - Model evaluation
  - Model prediction
  - FastAPI

## Models
- Traditional classification models: Logistic Regression and RandomForestClassifier
- Good practice of using Column Transformer and Pipeline for preprocessing
- Numeric features: StandardScaler, median imputation
- Categorical features: OneHotEncoder (if needed) and most frequent imputation
- Metrics to monitor: accuracy, recall, precision, f1, roc_auc_score

## Python Coding Style
- Keep code concise and pythonic, but do not make it too compressed and incomprehensible to
  next reader.
- Use meaningful short variable names.
- Do not comment/write a docstring for an obvious code that is simple or self explanatory.
- Use typehints when it helps with clarity of arguments/variable,
  but don't force it if it reuqires complicated unions or nested signatures.
- Do not write your own test cases/files.
- Apart from the FastAPI port, there should not be any additional command line argument needed.

## MLOps
- DVC for version control and reproducibility
- MLFlow for experiment tracking and model registry
- Github Actions for CI/CD
- Docker for packaging
- Prometheus + Grafana for monitoring & observability

## Typescript Frontend
- React typescript using Vite and CSS
- A minimal frontend that focuses on speed and a smooth UX rather than design.
- Features:
  - 1 Page with a simple banner and main container will have 2 options of data input,
    changing it will change the layout:
    - Fill in form for 1 prediction (default)
    - Attach 1 CSV file for multiple predictions
  - Submit button for send input data to backend for data validation + prediction.
  - If validation error, display error depending on input style:
    - Form: keep the entered input, show red error message above affected field
    - CSV File: Below the attach file container, list down errors per affected row, along
      with row numbers.
  - Output Page:
    - Summary of number of churn, no churn
    - Option to look at the details.
    - For details, show each row data and the prediction (churn/no churn)
      in a tabular format.
    - Button to predict again. This clears the inputs/attachment from prior prediction.
  - Loader when waiting for prediction from backend.
- Use Chrome extension to inspect, verify and debug features.

## Action plan
- First a working MVP with:
    - Data Cleaning, manipulation
    - Working Machine Learning Model
    - Model Reproducibility (DVC + Params)
    - Experiment tracking + registry
    - Serving using FastAPI, React Typescript and Docker
    - Basic Monitoring & Observability
    - CI/CD
- Improvment to MVP

## Agent Instruction
- Do not be overzealous and do everything at once, only do what I ask you to do. Do not do anything
  extra.
- When starting on a new feature, propose a plan, do not write any implementation code yet. After I
  approve the plan, write only Step 1, stop and show me the changes so I can review what you
  implemented before you move to Step 2.
- Prefer to further breakdown features into steps. 
- When starting a new feature, create a new worktree `../<feature-name>` and work there.
- Before committing any changes, stop and draft a concise commit message. Once I approve,
  you can commit. 
