# Telco Churn

## Setup

Requires Docker (with Compose and Buildx) and [uv](https://docs.astral.sh/uv/).

1. Place the dataset at `backend/data/telco.csv`.

2. Start MLflow:

   ```bash
   docker compose up -d --build --wait mlflow
   ```

3. Train the model. The backend can't start without one:

   ```bash
   cd backend
   uvx dvc repro -f
   cd ..
   ```

4. Start the app:

   ```bash
   docker compose up -d --build --wait
   ```

Then open:

- App: http://127.0.0.1:8080
- MLflow: http://127.0.0.1:5000
- Grafana dashboard: http://127.0.0.1:3000/d/telco-churn (view-only, no login)
- Prometheus: http://127.0.0.1:9090

After the first run, only step 4 is needed. To stop, run `docker compose down`. Adding `-v` also deletes the trained model and the Prometheus history, so you'd need to repeat steps 2 and 3.
