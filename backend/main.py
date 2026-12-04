
import json
import os
from pathlib import Path

import numpy as np
import pandas as pd
import xgboost as xgb
import joblib

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


# =========================================================
# 1. PROJECT AND ARTIFACT PATHS
# =========================================================

BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BACKEND_DIR.parent

ARTIFACT_CANDIDATES = [
    BACKEND_DIR / "artifacts",
    PROJECT_DIR / "artifacts",
]

# Select directory containing the trained model artifacts
ARTIFACT_DIR = next(
    (
        path for path in ARTIFACT_CANDIDATES
        if (
            (path / "model.json").exists()
            and (path / "preprocessor.joblib").exists()
            and (path / "metadata.json").exists()
            and (path / "threshold.json").exists()
        )
    ),
    BACKEND_DIR / "artifacts"
)

# Search comparison JSON independently
COMPARISON_PATH = next(
    (
        path / "model_comparison.json"
        for path in ARTIFACT_CANDIDATES
        if (path / "model_comparison.json").is_file()
    ),
    None
)


# =========================================================
# 2. FASTAPI APPLICATION
# =========================================================

app = FastAPI(
    title="FMCG Financial Risk Intelligence API",
    version="1.0.0",
    description=(
        "Cost-sensitive XGBoost transaction "
        "risk prediction API."
    )
)


# =========================================================
# 3. CORS CONFIGURATION
# =========================================================

default_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://fmcgfri.netlify.app",
    "https://effortless-kataifi-5bafd0.netlify.app",
]

environment_origins = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS", ""
    ).split(",")
    if origin.strip()
]

origins = list(set(default_origins + environment_origins))

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =========================================================
# 4. GLOBAL MODEL VARIABLES
# =========================================================

model = None
preprocessor = None
metadata = None
threshold = None


# =========================================================
# 5. LOAD TRAINED MODEL ARTIFACTS
# =========================================================

@app.on_event("startup")
def load_artifacts():

    global model
    global preprocessor
    global metadata
    global threshold

    required_files = {
        "model": ARTIFACT_DIR / "model.json",
        "preprocessor": ARTIFACT_DIR / "preprocessor.joblib",
        "metadata": ARTIFACT_DIR / "metadata.json",
        "threshold": ARTIFACT_DIR / "threshold.json",
    }

    missing_files = [
        str(path)
        for path in required_files.values()
        if not path.is_file()
    ]

    if missing_files:
        raise RuntimeError(
            "Model artifacts are missing. "
            "Check your artifact directory and run train.py. "
            "Missing files: " + ", ".join(missing_files)
        )

    try:

        # Load XGBoost model
        model = xgb.Booster()
        model.load_model(
            str(required_files["model"])
        )

        # Load preprocessing pipeline
        preprocessor = joblib.load(
            required_files["preprocessor"]
        )

        # Load metadata
        metadata = json.loads(
            required_files["metadata"].read_text(
                encoding="utf-8"
            )
        )

        # Load threshold
        threshold_data = json.loads(
            required_files["threshold"].read_text(
                encoding="utf-8"
            )
        )

        threshold = float(
            threshold_data["threshold"]
        )

        print("========================================")
        print("FMCG Financial Risk Intelligence API")
        print("Model loaded successfully!")
        print("Preprocessor loaded successfully!")
        print("Metadata loaded successfully!")
        print("Threshold:", threshold)
        print("Artifact directory:", ARTIFACT_DIR)
        print("========================================")

    except Exception as exc:

        raise RuntimeError(
            f"Unable to load model artifacts: {str(exc)}"
        ) from exc


# =========================================================
# 6. PREDICTION REQUEST SCHEMA
# =========================================================

class PredictionRequest(BaseModel):

    days_for_shipment_scheduled: float = Field(
        ge=0,
        le=60
    )

    order_item_quantity: float = Field(
        ge=1,
        le=100000
    )

    shipping_mode: str


# =========================================================
# 7. ROOT HEALTH ENDPOINT
# =========================================================

@app.get("/")
def health():

    return {
        "status": "ok",
        "service": "FMCG Financial Risk Intelligence API",
        "model_loaded": model is not None,
    }


# =========================================================
# 8. HEALTH CHECK ENDPOINT
# =========================================================

@app.get("/health")
def health_check():

    if model is None or preprocessor is None:
        raise HTTPException(
            status_code=503,
            detail="Model is not loaded."
        )

    return {
        "status": "healthy",
        "model_loaded": True,
        "service": "FMCG Financial Risk Intelligence API",
    }


# =========================================================
# 9. TRANSACTION RISK PREDICTION
# =========================================================

@app.post("/predict")
def predict(payload: PredictionRequest):

    if model is None or preprocessor is None:
        raise HTTPException(
            status_code=503,
            detail="Model artifacts are not loaded."
        )

    try:

        row = dict(metadata["defaults"])

        feature_columns = metadata["feature_columns"]

        supplied = {
            "Days for shipment (scheduled)":
                payload.days_for_shipment_scheduled,

            "Order Item Quantity":
                payload.order_item_quantity,

            "Shipping Mode":
                payload.shipping_mode,
        }

        for column, value in supplied.items():

            if column in feature_columns:
                row[column] = value

        frame = pd.DataFrame(
            [row],
            columns=feature_columns
        )

        transformed = preprocessor.transform(frame)

        dmatrix = xgb.DMatrix(
            transformed,
            feature_names=metadata[
                "feature_names_after_transform"
            ],
        )

        margin = float(
            model.predict(
                dmatrix,
                output_margin=True
            )[0]
        )

        probability = float(
            1.0 / (
                1.0 + np.exp(
                    -np.clip(margin, -35, 35)
                )
            )
        )

        predicted_class = int(
            probability >= threshold
        )

        if probability >= 0.80:

            risk = "Critical Risk"

            action = (
                "Prioritize transaction review and "
                "investigate operational conditions."
            )

        elif probability >= 0.60:

            risk = "High Risk"

            action = (
                "Review shipping plan and monitor "
                "the transaction closely."
            )

        elif probability >= 0.40:

            risk = "Moderate Risk"

            action = (
                "Monitor the transaction for emerging "
                "cost and service issues."
            )

        else:

            risk = "Low Risk"

            action = "Continue routine monitoring."

        return {
            "risk_probability": round(probability, 6),
            "prediction": predicted_class,
            "risk_category": risk,
            "threshold": round(threshold, 6),
            "recommended_action": action,
            "target_definition":
                "Negative-profit transaction proxy",
            "demo_mode": True,
            "note": (
                "Unspecified model inputs use training-set "
                "reference values. This is a scenario "
                "demonstration, not a verified live "
                "margin-loss estimate."
            ),
        }

    except Exception as exc:

        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(exc)}"
        )


# =========================================================
# 10. MODEL COMPARISON ENDPOINT
# =========================================================

@app.get("/model-comparison")
def get_model_comparison():

    # Find comparison file
    comparison_path = next(
        (
            path / "model_comparison.json"
            for path in ARTIFACT_CANDIDATES
            if (path / "model_comparison.json").is_file()
        ),
        None
    )

    # Check whether comparison file exists
    if comparison_path is None:

        checked_paths = [
            str(path / "model_comparison.json")
            for path in ARTIFACT_CANDIDATES
        ]

        raise HTTPException(
            status_code=404,
            detail={
                "message": (
                    "Model comparison results are not available."
                ),
                "suggestion": (
                    "Run train.py and ensure "
                    "model_comparison.json is generated."
                ),
                "checked_paths": checked_paths,
            }
        )

    try:

        with open(
            comparison_path,
            "r",
            encoding="utf-8"
        ) as file:

            comparison_data = json.load(file)

        # Validate JSON structure
        if not isinstance(comparison_data, dict):

            raise ValueError(
                "Comparison JSON must contain an object."
            )

        if "models" not in comparison_data:

            raise ValueError(
                "The comparison JSON does not contain "
                "the required 'models' field."
            )

        if not isinstance(
            comparison_data["models"], list
        ):

            raise ValueError(
                "'models' must be a list."
            )

        if len(comparison_data["models"]) == 0:

            raise ValueError(
                "No algorithm comparison results found."
            )

        print(
            "Model comparison loaded successfully:",
            comparison_path
        )

        print(
            "Number of algorithms:",
            len(comparison_data["models"])
        )

        return comparison_data

    except json.JSONDecodeError as exc:

        raise HTTPException(
            status_code=500,
            detail=(
                "Invalid JSON in model_comparison.json: "
                + str(exc)
            )
        )

    except Exception as exc:

        raise HTTPException(
            status_code=500,
            detail=(
                "Unable to load model comparison results: "
                + str(exc)
            )
        )


# =========================================================
# 11. RUN APPLICATION
# =========================================================

if __name__ == "__main__":

    import uvicorn

    uvicorn.run(
        app,
        host="0.0.0.0",
        port=int(os.getenv("PORT", 8000))
    )
