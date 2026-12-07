# import argparse
# import json
# import re
# import warnings
# from pathlib import Path

# import joblib
# import numpy as np
# import pandas as pd
# import xgboost as xgb

# from sklearn.compose import ColumnTransformer
# from sklearn.ensemble import RandomForestClassifier
# from sklearn.impute import SimpleImputer
# from sklearn.linear_model import LogisticRegression
# from sklearn.metrics import (
#     accuracy_score, average_precision_score, confusion_matrix,
#     f1_score, precision_score, recall_score, roc_auc_score
# )
# from sklearn.model_selection import train_test_split
# from sklearn.pipeline import Pipeline
# from sklearn.preprocessing import OneHotEncoder
# from sklearn.tree import DecisionTreeClassifier


# # =========================================================
# # CONFIGURATION
# # =========================================================
# BASE_DIR = Path(__file__).resolve().parent.parent
# ARTIFACT_DIR = BASE_DIR / "artifacts"
# DATE_COLUMN = "order date (DateOrders)"
# TARGET_SOURCE = "Order Item Profit Ratio"
# RANDOM_STATE = 42

# # Exclude target-derived, post-outcome, identifier and personal-information fields.
# LEAKAGE_COLUMNS = [
#     "Order Item Profit Ratio", "Order Profit Per Order", "Benefit per order",
#     "Sales", "Order Item Total", "Order Item Product Price", "Product Price",
#     "Sales per customer", "Order Item Discount", "Order Item Discount Rate",
#     "Delivery Status", "Order Status", "Late_delivery_risk",
#     "Shipping Date (DateOrders)", "Days for shipping (real)",
#     "Customer Id", "Order Customer Id", "Order Id", "Order Item Cardprod Id",
#     "Product Card Id", "Customer Email", "Customer Fname", "Customer Lname",
#     "Customer Password", "Customer Street", "Product Description", "Product Name",
# ]


# # =========================================================
# # FEATURE ENGINEERING
# # =========================================================
# def make_features(frame):
#     frame = frame.copy()
#     frame.columns = frame.columns.astype(str).str.strip()

#     if DATE_COLUMN in frame.columns:
#         dt = pd.to_datetime(frame[DATE_COLUMN], errors="coerce")
#         frame["Order_Month"] = dt.dt.month
#         frame["Order_Day"] = dt.dt.day
#         frame["Order_Weekday"] = dt.dt.dayofweek
#         frame["Order_Quarter"] = dt.dt.quarter
#         frame["Order_Month_Sin"] = np.sin(2 * np.pi * frame["Order_Month"] / 12)
#         frame["Order_Month_Cos"] = np.cos(2 * np.pi * frame["Order_Month"] / 12)
#         frame["Order_Weekday_Sin"] = np.sin(2 * np.pi * frame["Order_Weekday"] / 7)
#         frame["Order_Weekday_Cos"] = np.cos(2 * np.pi * frame["Order_Weekday"] / 7)
#         frame.drop(columns=[DATE_COLUMN], inplace=True)

#     frame.drop(
#         columns=[c for c in LEAKAGE_COLUMNS if c in frame.columns],
#         errors="ignore",
#         inplace=True,
#     )
#     frame.dropna(axis=1, how="all", inplace=True)
#     frame = frame.loc[:, frame.nunique(dropna=False) > 1]

#     for col in frame.columns:
#         if pd.api.types.is_bool_dtype(frame[col]):
#             frame[col] = frame[col].astype("object")
#     return frame


# # =========================================================
# # PREPROCESSING
# # =========================================================
# def make_encoder():
#     # Works with old and new scikit-learn versions.
#     try:
#         return OneHotEncoder(handle_unknown="ignore", sparse_output=True)
#     except TypeError:
#         return OneHotEncoder(handle_unknown="ignore", sparse=True)


# def build_preprocessor(X_train):
#     categorical = X_train.select_dtypes(
#         include=["object", "category", "bool", "string"]
#     ).columns.tolist()
#     numerical = X_train.select_dtypes(include=["number"]).columns.tolist()

#     transformers = []
#     if numerical:
#         transformers.append((
#             "numeric",
#             Pipeline([("imputer", SimpleImputer(strategy="median"))]),
#             numerical,
#         ))
#     if categorical:
#         transformers.append((
#             "categorical",
#             Pipeline([
#                 ("imputer", SimpleImputer(strategy="most_frequent")),
#                 ("encoder", make_encoder()),
#             ]),
#             categorical,
#         ))
#     if not transformers:
#         raise ValueError("No numerical or categorical features remain.")

#     return ColumnTransformer(transformers=transformers)


# def safe_feature_names(preprocessor):
#     names, used = [], set()
#     for raw in preprocessor.get_feature_names_out().tolist():
#         base = re.sub(r"[^A-Za-z0-9_]", "_", str(raw))
#         candidate, suffix = base, 1
#         while candidate in used:
#             suffix += 1
#             candidate = f"{base}_{suffix}"
#         used.add(candidate)
#         names.append(candidate)
#     return names


# # =========================================================
# # METRICS AND THRESHOLD SELECTION
# # =========================================================
# def sigmoid(values):
#     return 1.0 / (1.0 + np.exp(-np.clip(np.asarray(values), -35, 35)))


# def weighted_objective(pos_weight):
#     def objective(preds, dtrain):
#         y = dtrain.get_label()
#         p = sigmoid(preds)
#         w = np.where(y == 1, pos_weight, 1.0)
#         grad = w * (p - y)
#         hess = w * p * (1.0 - p)
#         return grad, hess
#     return objective


# def choose_threshold(y_val, probabilities, fn_cost, fp_cost):
#     # The test set is never used to select this threshold.
#     thresholds = np.unique(np.r_[np.arange(0.05, 0.951, 0.01), 0.50])
#     best_key, best_threshold = None, 0.50

#     for threshold in thresholds:
#         pred = (probabilities >= threshold).astype(int)
#         tn, fp, fn, tp = confusion_matrix(y_val, pred, labels=[0, 1]).ravel()
#         cost = fn_cost * fn + fp_cost * fp
#         f1 = f1_score(y_val, pred, zero_division=0)
#         key = (float(cost), -float(f1), abs(float(threshold) - 0.5))
#         if best_key is None or key < best_key:
#             best_key, best_threshold = key, float(threshold)
#     return best_threshold


# def evaluate(y_true, probabilities, threshold, fn_cost, fp_cost):
#     pred = (probabilities >= threshold).astype(int)
#     tn, fp, fn, tp = confusion_matrix(y_true, pred, labels=[0, 1]).ravel()
#     auc = roc_auc_score(y_true, probabilities) if len(np.unique(y_true)) == 2 else None
#     return {
#         "accuracy": round(float(accuracy_score(y_true, pred)), 6),
#         "precision": round(float(precision_score(y_true, pred, zero_division=0)), 6),
#         "recall": round(float(recall_score(y_true, pred, zero_division=0)), 6),
#         "f1_score": round(float(f1_score(y_true, pred, zero_division=0)), 6),
#         "roc_auc": None if auc is None else round(float(auc), 6),
#         "pr_auc": round(float(average_precision_score(y_true, probabilities)), 6),
#         "threshold": round(float(threshold), 6),
#         "false_positive_rate": round(float(fp / max(fp + tn, 1)), 6),
#         "false_negative_rate": round(float(fn / max(fn + tp, 1)), 6),
#         "false_positives": int(fp),
#         "false_negatives": int(fn),
#         "true_positives": int(tp),
#         "true_negatives": int(tn),
#         "expected_misclassification_cost": round(float(fn_cost * fn + fp_cost * fp), 2),
#     }


# # =========================================================
# # SMALL VALIDATION-BASED HYPERPARAMETER SEARCHES
# # =========================================================
# def tune_decision_tree(Xtr, ytr, Xv, yv):
#     candidates = [
#         {"max_depth": 6, "min_samples_leaf": 10},
#         {"max_depth": 10, "min_samples_leaf": 10},
#         {"max_depth": 14, "min_samples_leaf": 20},
#         {"max_depth": None, "min_samples_leaf": 30},
#     ]
#     best_model, best_params, best_score = None, None, -1.0

#     for params in candidates:
#         model = DecisionTreeClassifier(
#             **params, class_weight="balanced", random_state=RANDOM_STATE
#         )
#         model.fit(Xtr, ytr)
#         score = average_precision_score(yv, model.predict_proba(Xv)[:, 1])
#         print(f"Decision Tree {params} | validation PR-AUC={score:.5f}", flush=True)
#         if score > best_score:
#             best_model, best_params, best_score = model, params, score
#     return best_model, best_params, float(best_score)


# def tune_random_forest(Xtr, ytr, Xv, yv, quick=False):
#     candidates = [
#         {"n_estimators": 80 if quick else 150, "max_depth": 12, "min_samples_leaf": 10},
#         {"n_estimators": 100 if quick else 200, "max_depth": 18, "min_samples_leaf": 10},
#         {"n_estimators": 100 if quick else 200, "max_depth": 24, "min_samples_leaf": 20},
#     ]
#     best_model, best_params, best_score = None, None, -1.0

#     for params in candidates:
#         model = RandomForestClassifier(
#             **params,
#             class_weight="balanced_subsample",
#             n_jobs=-1,
#             random_state=RANDOM_STATE,
#         )
#         model.fit(Xtr, ytr)
#         score = average_precision_score(yv, model.predict_proba(Xv)[:, 1])
#         print(f"Random Forest {params} | validation PR-AUC={score:.5f}", flush=True)
#         if score > best_score:
#             best_model, best_params, best_score = model, params, score
#     return best_model, best_params, float(best_score)


# # =========================================================
# # MAIN
# # =========================================================
# def main():
#     parser = argparse.ArgumentParser(
#         description="FMCG Financial Risk Intelligence model training"
#     )
#     parser.add_argument("--data", required=True, help="Path to DataCo CSV")
#     parser.add_argument("--false-negative-cost", type=float, default=5.0)
#     parser.add_argument("--false-positive-cost", type=float, default=1.0)
#     parser.add_argument("--quick", action="store_true", help="Short run for pipeline testing")
#     args = parser.parse_args()

#     if args.false_negative_cost < 0 or args.false_positive_cost < 0:
#         raise ValueError("Misclassification costs cannot be negative.")
#     if args.false_negative_cost + args.false_positive_cost == 0:
#         raise ValueError("At least one misclassification cost must be positive.")

#     data_path = Path(args.data)
#     if not data_path.is_absolute():
#         data_path = (Path.cwd() / data_path).resolve()
#     if not data_path.exists():
#         raise FileNotFoundError(f"Dataset not found: {data_path}")

#     ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)

#     print("\n========================================", flush=True)
#     print("FMCG FINANCIAL RISK INTELLIGENCE - TRAINING", flush=True)
#     print("========================================", flush=True)

#     df = pd.read_csv(data_path, encoding="latin1", low_memory=False)
#     df.columns = df.columns.astype(str).str.strip()
#     print("Dataset shape:", df.shape, flush=True)

#     if TARGET_SOURCE not in df.columns:
#         raise ValueError(f"Missing target column: {TARGET_SOURCE}")

#     df[TARGET_SOURCE] = pd.to_numeric(df[TARGET_SOURCE], errors="coerce")
#     df.dropna(subset=[TARGET_SOURCE], inplace=True)

#     # Class 1 means negative profit ratio.
#     y = (df[TARGET_SOURCE] < 0).astype(int)
#     if y.nunique() != 2:
#         raise ValueError("The target must contain both classes.")

#     print("\nTarget distribution:\n", y.value_counts().sort_index().to_string(), flush=True)
#     print(f"Negative-profit transactions: {100 * y.mean():.2f}%", flush=True)

#     X = make_features(df.drop(columns=[TARGET_SOURCE]))
#     if X.empty:
#         raise ValueError("No usable features remain after feature engineering.")
#     print("Features after leakage control:", X.shape[1], flush=True)

#     # Stratified 70/15/15 train/validation/test split.
#     X_train, X_temp, y_train, y_temp = train_test_split(
#         X, y, test_size=0.30, random_state=RANDOM_STATE, stratify=y
#     )
#     X_val, X_test, y_val, y_test = train_test_split(
#         X_temp, y_temp, test_size=0.50,
#         random_state=RANDOM_STATE, stratify=y_temp
#     )
#     print(
#         f"Train={len(X_train):,} | Validation={len(X_val):,} | Test={len(X_test):,}",
#         flush=True,
#     )

#     print("\nFitting preprocessing...", flush=True)
#     preprocessor = build_preprocessor(X_train)
#     Xtr = preprocessor.fit_transform(X_train)
#     Xv = preprocessor.transform(X_val)
#     Xte = preprocessor.transform(X_test)
#     feature_names = safe_feature_names(preprocessor)
#     if len(feature_names) != len(set(feature_names)):
#         raise ValueError("Duplicate transformed feature names.")

#     n0, n1 = int((y_train == 0).sum()), int((y_train == 1).sum())
#     pos_weight = n0 / max(n1, 1)
#     print(f"Training class counts: 0={n0:,}, 1={n1:,}; pos_weight={pos_weight:.4f}", flush=True)

#     # 1. Logistic Regression
#     print("\n[1/5] TRAINING LOGISTIC REGRESSION", flush=True)
#     logistic = LogisticRegression(
#         max_iter=2000, class_weight="balanced",
#         solver="liblinear", random_state=RANDOM_STATE,
#     )
#     logistic.fit(Xtr, y_train)
#     logistic_val = logistic.predict_proba(Xv)[:, 1]
#     logistic_test = logistic.predict_proba(Xte)[:, 1]
#     print("Logistic Regression completed.", flush=True)

#     # 2. Decision Tree: choose hyperparameters by validation PR-AUC.
#     print("\n[2/5] TUNING DECISION TREE", flush=True)
#     decision_tree, dt_params, dt_val_score = tune_decision_tree(Xtr, y_train, Xv, y_val)
#     dt_val = decision_tree.predict_proba(Xv)[:, 1]
#     dt_test = decision_tree.predict_proba(Xte)[:, 1]
#     print("Decision Tree completed. Selected:", dt_params, flush=True)

#     # 3. Random Forest: compact search to keep runtime manageable.
#     print("\n[3/5] TUNING RANDOM FOREST", flush=True)
#     random_forest, rf_params, rf_val_score = tune_random_forest(
#         Xtr, y_train, Xv, y_val, args.quick
#     )
#     rf_val = random_forest.predict_proba(Xv)[:, 1]
#     rf_test = random_forest.predict_proba(Xte)[:, 1]
#     print("Random Forest completed. Selected:", rf_params, flush=True)

#     # XGBoost matrices.
#     dtrain = xgb.DMatrix(Xtr, label=y_train, feature_names=feature_names)
#     dval = xgb.DMatrix(Xv, label=y_val, feature_names=feature_names)
#     dtest = xgb.DMatrix(Xte, label=y_test, feature_names=feature_names)

#     rounds = 300 if args.quick else 1000
#     patience = 30 if args.quick else 50
#     xgb_params = {
#         "max_depth": 5,
#         "learning_rate": 0.04,
#         "subsample": 0.85,
#         "colsample_bytree": 0.85,
#         "min_child_weight": 5,
#         "lambda": 3.0,
#         "alpha": 0.5,
#         "tree_method": "hist",
#         "seed": RANDOM_STATE,
#         "verbosity": 1,
#     }

#     # 4. Conventional XGBoost.
#     print("\n[4/5] TRAINING CONVENTIONAL XGBOOST", flush=True)
#     standard_xgb = xgb.train(
#         params={**xgb_params, "objective": "binary:logistic", "eval_metric": "aucpr"},
#         dtrain=dtrain,
#         num_boost_round=rounds,
#         evals=[(dtrain, "train"), (dval, "validation")],
#         early_stopping_rounds=patience,
#         verbose_eval=50,
#     )
#     standard_val = standard_xgb.predict(
#         dval, iteration_range=(0, standard_xgb.best_iteration + 1)
#     )
#     standard_test = standard_xgb.predict(
#         dtest, iteration_range=(0, standard_xgb.best_iteration + 1)
#     )
#     print("Conventional XGBoost completed.", flush=True)

#     # 5. Proposed cost-sensitive XGBoost.
#     print("\n[5/5] TRAINING PROPOSED COST-SENSITIVE XGBOOST", flush=True)

#     def weighted_logloss(preds, matrix):
#         labels = matrix.get_label()
#         probs = np.clip(sigmoid(preds), 1e-12, 1 - 1e-12)
#         weights = np.where(labels == 1, pos_weight, 1.0)
#         loss = -np.mean(
#             weights * (labels * np.log(probs) + (1 - labels) * np.log(1 - probs))
#         )
#         return "weighted_logloss", float(loss)

#     proposed_xgb = xgb.train(
#         params={**xgb_params, "disable_default_eval_metric": 1},
#         dtrain=dtrain,
#         num_boost_round=rounds,
#         obj=weighted_objective(pos_weight),
#         custom_metric=weighted_logloss,
#         evals=[(dval, "validation")],
#         early_stopping_rounds=patience,
#         verbose_eval=50,
#     )
#     proposed_val = sigmoid(proposed_xgb.predict(
#         dval, output_margin=True,
#         iteration_range=(0, proposed_xgb.best_iteration + 1),
#     ))
#     proposed_test = sigmoid(proposed_xgb.predict(
#         dtest, output_margin=True,
#         iteration_range=(0, proposed_xgb.best_iteration + 1),
#     ))
#     print("Proposed Cost-Sensitive XGBoost completed.", flush=True)

#     # Evaluate thresholds selected on validation only.
#     model_data = [
#         ("Logistic Regression", logistic_val, logistic_test, False),
#         ("Decision Tree", dt_val, dt_test, False),
#         ("Random Forest", rf_val, rf_test, False),
#         ("Conventional XGBoost", standard_val, standard_test, False),
#         ("Proposed Cost-Sensitive XGBoost", proposed_val, proposed_test, True),
#     ]

#     comparison_results, model_thresholds = [], {}
#     print("\n========== HELD-OUT TEST COMPARISON ==========", flush=True)

#     for name, val_prob, test_prob, proposed in model_data:
#         threshold = choose_threshold(
#             y_val, val_prob,
#             args.false_negative_cost, args.false_positive_cost,
#         )
#         default_result = evaluate(
#             y_test, test_prob, 0.50,
#             args.false_negative_cost, args.false_positive_cost,
#         )
#         optimized_result = evaluate(
#             y_test, test_prob, threshold,
#             args.false_negative_cost, args.false_positive_cost,
#         )

#         result = {
#             "algorithm": name,
#             **optimized_result,
#             "default_threshold_0_50": default_result,
#             "optimized_threshold_metrics": optimized_result,
#             "validation_pr_auc": round(float(average_precision_score(y_val, val_prob)), 6),
#             "validation_roc_auc": round(float(roc_auc_score(y_val, val_prob)), 6),
#             "proposed": proposed,
#         }
#         comparison_results.append(result)
#         model_thresholds[name] = float(threshold)

#         print(f"\n{name}", flush=True)
#         print(f"  Default 0.50 cost: {default_result['expected_misclassification_cost']}", flush=True)
#         print(f"  Optimized threshold: {threshold:.3f}", flush=True)
#         print(
#             f"  Accuracy={optimized_result['accuracy']:.4f}, "
#             f"Precision={optimized_result['precision']:.4f}, "
#             f"Recall={optimized_result['recall']:.4f}, "
#             f"F1={optimized_result['f1_score']:.4f}, "
#             f"ROC-AUC={optimized_result['roc_auc']}, "
#             f"PR-AUC={optimized_result['pr_auc']}, "
#             f"Cost={optimized_result['expected_misclassification_cost']}",
#             flush=True,
#         )

#     # Save comparison file in the format consumed by the existing API.
#     comparison_payload = {
#         "target_definition": "Order Item Profit Ratio < 0",
#         "positive_class": "Negative profit ratio",
#         "split": {
#             "training": 0.70, "validation": 0.15, "testing": 0.15,
#             "random_state": RANDOM_STATE,
#             "method": "Stratified random split",
#         },
#         "cost_settings": {
#             "false_negative_cost": args.false_negative_cost,
#             "false_positive_cost": args.false_positive_cost,
#         },
#         "threshold_policy": "Threshold selected on validation data; final metrics measured on held-out test data.",
#         "hyperparameter_selection": {
#             "decision_tree": dt_params,
#             "decision_tree_validation_pr_auc": dt_val_score,
#             "random_forest": rf_params,
#             "random_forest_validation_pr_auc": rf_val_score,
#         },
#         "models": comparison_results,
#     }
#     (ARTIFACT_DIR / "model_comparison.json").write_text(
#         json.dumps(comparison_payload, indent=2), encoding="utf-8"
#     )

#     # Save models. These are additional artifacts; API still uses model.json.
#     print("\nSaving model artifacts...", flush=True)
#     joblib.dump(logistic, ARTIFACT_DIR / "logistic_regression.joblib")
#     joblib.dump(decision_tree, ARTIFACT_DIR / "decision_tree.joblib")
#     joblib.dump(random_forest, ARTIFACT_DIR / "random_forest.joblib")
#     standard_xgb.save_model(str(ARTIFACT_DIR / "standard_xgb.json"))
#     proposed_xgb.save_model(str(ARTIFACT_DIR / "model.json"))
#     joblib.dump(preprocessor, ARTIFACT_DIR / "preprocessor.joblib")

#     (ARTIFACT_DIR / "thresholds.json").write_text(
#         json.dumps({
#             "thresholds": model_thresholds,
#             "selection_method": "Minimum validation misclassification cost",
#             "false_negative_cost": args.false_negative_cost,
#             "false_positive_cost": args.false_positive_cost,
#         }, indent=2),
#         encoding="utf-8",
#     )
#     (ARTIFACT_DIR / "xgb_iterations.json").write_text(
#         json.dumps({
#             "standard_xgb_best_iteration": int(standard_xgb.best_iteration),
#             "proposed_xgb_best_iteration": int(proposed_xgb.best_iteration),
#         }, indent=2),
#         encoding="utf-8",
#     )

#     # Preserve metadata keys used by the current FastAPI prediction endpoint.
#     defaults = {}
#     for col in X_train.columns:
#         series = X_train[col]
#         if pd.api.types.is_numeric_dtype(series):
#             value = series.median()
#             defaults[col] = None if pd.isna(value) else float(value)
#         else:
#             mode = series.mode(dropna=True)
#             defaults[col] = str(mode.iloc[0]) if not mode.empty else None

#     metadata = {
#         "feature_columns": X_train.columns.tolist(),
#         "feature_names_after_transform": feature_names,
#         "defaults": defaults,
#         "positive_class_weight": float(pos_weight),
#         "target_definition": "Order Item Profit Ratio < 0",
#         "prediction_note": (
#             "Demo predictions use training-set reference defaults for unspecified "
#             "fields. Supply complete transaction data for operational use."
#         ),
#         "selected_hyperparameters": {
#             "decision_tree": dt_params,
#             "random_forest": rf_params,
#             "xgboost": xgb_params,
#         },
#     }
#     (ARTIFACT_DIR / "metadata.json").write_text(
#         json.dumps(metadata, indent=2), encoding="utf-8"
#     )

#     # Keep the existing threshold.json schema expected by the API.
#     proposed_threshold = model_thresholds["Proposed Cost-Sensitive XGBoost"]
#     (ARTIFACT_DIR / "threshold.json").write_text(
#         json.dumps({
#             "threshold": proposed_threshold,
#             "false_negative_cost": args.false_negative_cost,
#             "false_positive_cost": args.false_positive_cost,
#         }, indent=2),
#         encoding="utf-8",
#     )

#     print("\n========================================", flush=True)
#     print("TRAINING COMPLETED SUCCESSFULLY", flush=True)
#     print("========================================", flush=True)
#     for item in comparison_results:
#         print(
#             f"{item['algorithm']}: accuracy={item['accuracy']:.4f}, "
#             f"ROC-AUC={item['roc_auc']}, PR-AUC={item['pr_auc']:.4f}, "
#             f"cost={item['expected_misclassification_cost']}",
#             flush=True,
#         )
#     print("\nArtifacts saved in:", ARTIFACT_DIR.resolve(), flush=True)
#     print("Generated files:", flush=True)
#     for item in sorted(ARTIFACT_DIR.iterdir()):
#         if item.is_file():
#             print("-", item.name, flush=True)


# if __name__ == "__main__":
#     warnings.filterwarnings("ignore", category=UserWarning)
#     main()
import argparse
import json
import re
import warnings
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import xgboost as xgb

from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score, average_precision_score, confusion_matrix,
    f1_score, precision_score, recall_score, roc_auc_score
)
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from sklearn.tree import DecisionTreeClassifier


# =========================================================
# CONFIGURATION
# =========================================================
BASE_DIR = Path(__file__).resolve().parent.parent
ARTIFACT_DIR = BASE_DIR / "artifacts"
DATE_COLUMN = "order date (DateOrders)"
TARGET_SOURCE = "Order Item Profit Ratio"
RANDOM_STATE = 42

# Exclude target-derived, post-outcome, identifier and personal-information fields.
LEAKAGE_COLUMNS = [
    "Order Item Profit Ratio", "Order Profit Per Order", "Benefit per order",
    "Sales", "Order Item Total", "Order Item Product Price", "Product Price",
    "Sales per customer", "Order Item Discount", "Order Item Discount Rate",
    "Delivery Status", "Order Status", "Late_delivery_risk",
    "Shipping Date (DateOrders)", "Days for shipping (real)",
    "Customer Id", "Order Customer Id", "Order Id", "Order Item Cardprod Id",
    "Product Card Id", "Customer Email", "Customer Fname", "Customer Lname",
    "Customer Password", "Customer Street", "Product Description", "Product Name",
]


# =========================================================
# FEATURE ENGINEERING
# =========================================================
def make_features(frame):
    frame = frame.copy()
    frame.columns = frame.columns.astype(str).str.strip()

    if DATE_COLUMN in frame.columns:
        dt = pd.to_datetime(frame[DATE_COLUMN], errors="coerce")
        frame["Order_Month"] = dt.dt.month
        frame["Order_Day"] = dt.dt.day
        frame["Order_Weekday"] = dt.dt.dayofweek
        frame["Order_Quarter"] = dt.dt.quarter
        frame["Order_Month_Sin"] = np.sin(2 * np.pi * frame["Order_Month"] / 12)
        frame["Order_Month_Cos"] = np.cos(2 * np.pi * frame["Order_Month"] / 12)
        frame["Order_Weekday_Sin"] = np.sin(2 * np.pi * frame["Order_Weekday"] / 7)
        frame["Order_Weekday_Cos"] = np.cos(2 * np.pi * frame["Order_Weekday"] / 7)
        frame.drop(columns=[DATE_COLUMN], inplace=True)

    frame.drop(
        columns=[c for c in LEAKAGE_COLUMNS if c in frame.columns],
        errors="ignore",
        inplace=True,
    )
    frame.dropna(axis=1, how="all", inplace=True)
    frame = frame.loc[:, frame.nunique(dropna=False) > 1]

    for col in frame.columns:
        if pd.api.types.is_bool_dtype(frame[col]):
            frame[col] = frame[col].astype("object")
    return frame


# =========================================================
# PREPROCESSING
# =========================================================
def make_encoder():
    # Works with old and new scikit-learn versions.
    try:
        return OneHotEncoder(handle_unknown="ignore", sparse_output=True)
    except TypeError:
        return OneHotEncoder(handle_unknown="ignore", sparse=True)


def build_preprocessor(X_train):
    categorical = X_train.select_dtypes(
        include=["object", "category", "bool", "string"]
    ).columns.tolist()
    numerical = X_train.select_dtypes(include=["number"]).columns.tolist()

    transformers = []
    if numerical:
        transformers.append((
            "numeric",
            Pipeline([("imputer", SimpleImputer(strategy="median"))]),
            numerical,
        ))
    if categorical:
        transformers.append((
            "categorical",
            Pipeline([
                ("imputer", SimpleImputer(strategy="most_frequent")),
                ("encoder", make_encoder()),
            ]),
            categorical,
        ))
    if not transformers:
        raise ValueError("No numerical or categorical features remain.")

    return ColumnTransformer(transformers=transformers)


def safe_feature_names(preprocessor):
    names, used = [], set()
    for raw in preprocessor.get_feature_names_out().tolist():
        base = re.sub(r"[^A-Za-z0-9_]", "_", str(raw))
        candidate, suffix = base, 1
        while candidate in used:
            suffix += 1
            candidate = f"{base}_{suffix}"
        used.add(candidate)
        names.append(candidate)
    return names


# =========================================================
# METRICS AND THRESHOLD SELECTION
# =========================================================
def sigmoid(values):
    return 1.0 / (1.0 + np.exp(-np.clip(np.asarray(values), -35, 35)))


def weighted_objective(pos_weight):
    def objective(preds, dtrain):
        y = dtrain.get_label()
        p = sigmoid(preds)
        w = np.where(y == 1, pos_weight, 1.0)
        grad = w * (p - y)
        hess = w * p * (1.0 - p)
        return grad, hess
    return objective


def choose_threshold(y_val, probabilities, fn_cost, fp_cost):
    # The test set is never used to select this threshold.
    thresholds = np.unique(np.r_[np.arange(0.05, 0.951, 0.01), 0.50])
    best_key, best_threshold = None, 0.50

    for threshold in thresholds:
        pred = (probabilities >= threshold).astype(int)
        tn, fp, fn, tp = confusion_matrix(y_val, pred, labels=[0, 1]).ravel()
        cost = fn_cost * fn + fp_cost * fp
        f1 = f1_score(y_val, pred, zero_division=0)
        key = (float(cost), -float(f1), abs(float(threshold) - 0.5))
        if best_key is None or key < best_key:
            best_key, best_threshold = key, float(threshold)
    return best_threshold


def evaluate(y_true, probabilities, threshold, fn_cost, fp_cost):
    pred = (probabilities >= threshold).astype(int)
    tn, fp, fn, tp = confusion_matrix(y_true, pred, labels=[0, 1]).ravel()
    auc = roc_auc_score(y_true, probabilities) if len(np.unique(y_true)) == 2 else None
    return {
        "accuracy": round(float(accuracy_score(y_true, pred)), 6),
        "precision": round(float(precision_score(y_true, pred, zero_division=0)), 6),
        "recall": round(float(recall_score(y_true, pred, zero_division=0)), 6),
        "f1_score": round(float(f1_score(y_true, pred, zero_division=0)), 6),
        "roc_auc": None if auc is None else round(float(auc), 6),
        "pr_auc": round(float(average_precision_score(y_true, probabilities)), 6),
        "threshold": round(float(threshold), 6),
        "false_positive_rate": round(float(fp / max(fp + tn, 1)), 6),
        "false_negative_rate": round(float(fn / max(fn + tp, 1)), 6),
        "false_positives": int(fp),
        "false_negatives": int(fn),
        "true_positives": int(tp),
        "true_negatives": int(tn),
        "expected_misclassification_cost": round(float(fn_cost * fn + fp_cost * fp), 2),
    }


# =========================================================
# SMALL VALIDATION-BASED HYPERPARAMETER SEARCHES
# =========================================================
def tune_decision_tree(Xtr, ytr, Xv, yv):
    candidates = [
        {"max_depth": 6, "min_samples_leaf": 10},
        {"max_depth": 10, "min_samples_leaf": 10},
        {"max_depth": 14, "min_samples_leaf": 20},
        {"max_depth": None, "min_samples_leaf": 30},
    ]
    best_model, best_params, best_score = None, None, -1.0

    for params in candidates:
        model = DecisionTreeClassifier(
            **params, class_weight="balanced", random_state=RANDOM_STATE
        )
        model.fit(Xtr, ytr)
        score = average_precision_score(yv, model.predict_proba(Xv)[:, 1])
        print(f"Decision Tree {params} | validation PR-AUC={score:.5f}", flush=True)
        if score > best_score:
            best_model, best_params, best_score = model, params, score
    return best_model, best_params, float(best_score)


def tune_random_forest(Xtr, ytr, Xv, yv, quick=False):
    candidates = [
        {"n_estimators": 80 if quick else 150, "max_depth": 12, "min_samples_leaf": 10},
        {"n_estimators": 100 if quick else 200, "max_depth": 18, "min_samples_leaf": 10},
        {"n_estimators": 100 if quick else 200, "max_depth": 24, "min_samples_leaf": 20},
    ]
    best_model, best_params, best_score = None, None, -1.0

    for params in candidates:
        model = RandomForestClassifier(
            **params,
            class_weight="balanced_subsample",
            n_jobs=-1,
            random_state=RANDOM_STATE,
        )
        model.fit(Xtr, ytr)
        score = average_precision_score(yv, model.predict_proba(Xv)[:, 1])
        print(f"Random Forest {params} | validation PR-AUC={score:.5f}", flush=True)
        if score > best_score:
            best_model, best_params, best_score = model, params, score
    return best_model, best_params, float(best_score)


def tune_proposed_xgboost(dtrain, dval, y_train, y_val, base_params,
                          pos_weight, quick=False):
    """
    Tune the proposed cost-sensitive XGBoost using validation PR-AUC.
    The held-out test set is not accessed during tuning.
    """
    if quick:
        candidates = [
            {"max_depth": 3, "learning_rate": 0.05, "min_child_weight": 3,
             "subsample": 0.85, "colsample_bytree": 0.85, "lambda": 2.0, "alpha": 0.0,
             "gamma": 0.0},
            {"max_depth": 4, "learning_rate": 0.04, "min_child_weight": 5,
             "subsample": 0.90, "colsample_bytree": 0.90, "lambda": 3.0, "alpha": 0.5,
             "gamma": 0.1},
        ]
        rounds, patience = 300, 30
    else:
        candidates = [
            {"max_depth": 3, "learning_rate": 0.03, "min_child_weight": 3,
             "subsample": 0.85, "colsample_bytree": 0.85, "lambda": 2.0, "alpha": 0.0,
             "gamma": 0.0},
            {"max_depth": 4, "learning_rate": 0.03, "min_child_weight": 5,
             "subsample": 0.90, "colsample_bytree": 0.90, "lambda": 3.0, "alpha": 0.5,
             "gamma": 0.1},
            {"max_depth": 5, "learning_rate": 0.03, "min_child_weight": 5,
             "subsample": 0.85, "colsample_bytree": 0.85, "lambda": 3.0, "alpha": 0.5,
             "gamma": 0.1},
            {"max_depth": 6, "learning_rate": 0.02, "min_child_weight": 8,
             "subsample": 0.90, "colsample_bytree": 0.85, "lambda": 5.0, "alpha": 1.0,
             "gamma": 0.2},
            {"max_depth": 4, "learning_rate": 0.05, "min_child_weight": 3,
             "subsample": 0.80, "colsample_bytree": 0.90, "lambda": 2.0, "alpha": 0.2,
             "gamma": 0.0},
            {"max_depth": 5, "learning_rate": 0.05, "min_child_weight": 8,
             "subsample": 0.90, "colsample_bytree": 0.80, "lambda": 5.0, "alpha": 1.0,
             "gamma": 0.2},
            {"max_depth": 7, "learning_rate": 0.02, "min_child_weight": 10,
             "subsample": 0.85, "colsample_bytree": 0.85, "lambda": 5.0, "alpha": 1.0,
             "gamma": 0.3},
            {"max_depth": 3, "learning_rate": 0.05, "min_child_weight": 1,
             "subsample": 0.90, "colsample_bytree": 0.90, "lambda": 1.0, "alpha": 0.0,
             "gamma": 0.0},
        ]
        rounds, patience = 1400, 70

    def weighted_logloss(preds, matrix):
        labels = matrix.get_label()
        probs = np.clip(sigmoid(preds), 1e-12, 1 - 1e-12)
        weights = np.where(labels == 1, pos_weight, 1.0)
        loss = -np.mean(
            weights * (labels * np.log(probs) +
                       (1 - labels) * np.log(1 - probs))
        )
        return "weighted_logloss", float(loss)

    best_model, best_params, best_score = None, None, -np.inf
    trial_results = []

    for index, candidate in enumerate(candidates, start=1):
        params = {
            **base_params,
            **candidate,
            "disable_default_eval_metric": 1,
        }
        print(
            f"\nProposed XGBoost tuning {index}/{len(candidates)}: {candidate}",
            flush=True
        )
        model = xgb.train(
            params=params,
            dtrain=dtrain,
            num_boost_round=rounds,
            obj=weighted_objective(pos_weight),
            custom_metric=weighted_logloss,
            evals=[(dval, "validation")],
            early_stopping_rounds=patience,
            verbose_eval=False,
        )
        val_margin = model.predict(
            dval, output_margin=True,
            iteration_range=(0, model.best_iteration + 1)
        )
        val_prob = sigmoid(val_margin)
        score = float(average_precision_score(y_val, val_prob))
        trial_results.append({
            "candidate": candidate,
            "best_iteration": int(model.best_iteration),
            "validation_pr_auc": round(score, 6),
        })
        print(
            f"  best_iteration={model.best_iteration}, "
            f"validation PR-AUC={score:.6f}",
            flush=True
        )
        if score > best_score:
            best_model, best_params, best_score = model, candidate, score

    print(
        f"\nSelected proposed XGBoost parameters: {best_params}; "
        f"validation PR-AUC={best_score:.6f}",
        flush=True
    )
    return best_model, best_params, best_score, trial_results


# =========================================================
# MAIN
# =========================================================
def main():
    parser = argparse.ArgumentParser(
        description="FMCG Financial Risk Intelligence model training"
    )
    parser.add_argument("--data", required=True, help="Path to DataCo CSV")
    parser.add_argument("--false-negative-cost", type=float, default=5.0)
    parser.add_argument("--false-positive-cost", type=float, default=1.0)
    parser.add_argument("--quick", action="store_true", help="Short run for pipeline testing")
    args = parser.parse_args()

    if args.false_negative_cost < 0 or args.false_positive_cost < 0:
        raise ValueError("Misclassification costs cannot be negative.")
    if args.false_negative_cost + args.false_positive_cost == 0:
        raise ValueError("At least one misclassification cost must be positive.")

    data_path = Path(args.data)
    if not data_path.is_absolute():
        data_path = (Path.cwd() / data_path).resolve()
    if not data_path.exists():
        raise FileNotFoundError(f"Dataset not found: {data_path}")

    ARTIFACT_DIR.mkdir(parents=True, exist_ok=True)

    print("\n========================================", flush=True)
    print("FMCG FINANCIAL RISK INTELLIGENCE - TRAINING", flush=True)
    print("========================================", flush=True)

    df = pd.read_csv(data_path, encoding="latin1", low_memory=False)
    df.columns = df.columns.astype(str).str.strip()
    print("Dataset shape:", df.shape, flush=True)

    if TARGET_SOURCE not in df.columns:
        raise ValueError(f"Missing target column: {TARGET_SOURCE}")

    df[TARGET_SOURCE] = pd.to_numeric(df[TARGET_SOURCE], errors="coerce")
    df.dropna(subset=[TARGET_SOURCE], inplace=True)

    # Class 1 means negative profit ratio.
    y = (df[TARGET_SOURCE] < 0).astype(int)
    if y.nunique() != 2:
        raise ValueError("The target must contain both classes.")

    print("\nTarget distribution:\n", y.value_counts().sort_index().to_string(), flush=True)
    print(f"Negative-profit transactions: {100 * y.mean():.2f}%", flush=True)

    X = make_features(df.drop(columns=[TARGET_SOURCE]))
    if X.empty:
        raise ValueError("No usable features remain after feature engineering.")
    print("Features after leakage control:", X.shape[1], flush=True)

    # Stratified 70/15/15 train/validation/test split.
    X_train, X_temp, y_train, y_temp = train_test_split(
        X, y, test_size=0.30, random_state=RANDOM_STATE, stratify=y
    )
    X_val, X_test, y_val, y_test = train_test_split(
        X_temp, y_temp, test_size=0.50,
        random_state=RANDOM_STATE, stratify=y_temp
    )
    print(
        f"Train={len(X_train):,} | Validation={len(X_val):,} | Test={len(X_test):,}",
        flush=True,
    )

    print("\nFitting preprocessing...", flush=True)
    preprocessor = build_preprocessor(X_train)
    Xtr = preprocessor.fit_transform(X_train)
    Xv = preprocessor.transform(X_val)
    Xte = preprocessor.transform(X_test)
    feature_names = safe_feature_names(preprocessor)
    if len(feature_names) != len(set(feature_names)):
        raise ValueError("Duplicate transformed feature names.")

    n0, n1 = int((y_train == 0).sum()), int((y_train == 1).sum())
    pos_weight = n0 / max(n1, 1)
    print(f"Training class counts: 0={n0:,}, 1={n1:,}; pos_weight={pos_weight:.4f}", flush=True)

    # 1. Logistic Regression
    print("\n[1/5] TRAINING LOGISTIC REGRESSION", flush=True)
    logistic = LogisticRegression(
        max_iter=2000, class_weight="balanced",
        solver="liblinear", random_state=RANDOM_STATE,
    )
    logistic.fit(Xtr, y_train)
    logistic_val = logistic.predict_proba(Xv)[:, 1]
    logistic_test = logistic.predict_proba(Xte)[:, 1]
    print("Logistic Regression completed.", flush=True)

    # 2. Decision Tree: choose hyperparameters by validation PR-AUC.
    print("\n[2/5] TUNING DECISION TREE", flush=True)
    decision_tree, dt_params, dt_val_score = tune_decision_tree(Xtr, y_train, Xv, y_val)
    dt_val = decision_tree.predict_proba(Xv)[:, 1]
    dt_test = decision_tree.predict_proba(Xte)[:, 1]
    print("Decision Tree completed. Selected:", dt_params, flush=True)

    # 3. Random Forest: compact search to keep runtime manageable.
    print("\n[3/5] TUNING RANDOM FOREST", flush=True)
    random_forest, rf_params, rf_val_score = tune_random_forest(
        Xtr, y_train, Xv, y_val, args.quick
    )
    rf_val = random_forest.predict_proba(Xv)[:, 1]
    rf_test = random_forest.predict_proba(Xte)[:, 1]
    print("Random Forest completed. Selected:", rf_params, flush=True)

    # XGBoost matrices.
    dtrain = xgb.DMatrix(Xtr, label=y_train, feature_names=feature_names)
    dval = xgb.DMatrix(Xv, label=y_val, feature_names=feature_names)
    dtest = xgb.DMatrix(Xte, label=y_test, feature_names=feature_names)

    rounds = 300 if args.quick else 1000
    patience = 30 if args.quick else 50
    xgb_params = {
        "max_depth": 5,
        "learning_rate": 0.04,
        "subsample": 0.85,
        "colsample_bytree": 0.85,
        "min_child_weight": 5,
        "lambda": 3.0,
        "alpha": 0.5,
        "tree_method": "hist",
        "seed": RANDOM_STATE,
        "verbosity": 1,
    }

    # 4. Conventional XGBoost.
    print("\n[4/5] TRAINING CONVENTIONAL XGBOOST", flush=True)
    standard_xgb = xgb.train(
        params={**xgb_params, "objective": "binary:logistic", "eval_metric": "aucpr"},
        dtrain=dtrain,
        num_boost_round=rounds,
        evals=[(dtrain, "train"), (dval, "validation")],
        early_stopping_rounds=patience,
        verbose_eval=50,
    )
    standard_val = standard_xgb.predict(
        dval, iteration_range=(0, standard_xgb.best_iteration + 1)
    )
    standard_test = standard_xgb.predict(
        dtest, iteration_range=(0, standard_xgb.best_iteration + 1)
    )
    print("Conventional XGBoost completed.", flush=True)

    # 5. Proposed cost-sensitive XGBoost with validation-based hyperparameter tuning.
    print("\\n[5/5] TUNING PROPOSED COST-SENSITIVE XGBOOST", flush=True)
    proposed_xgb, proposed_params, proposed_val_score, proposed_trials = (
        tune_proposed_xgboost(
            dtrain, dval, y_train, y_val, xgb_params,
            pos_weight, args.quick
        )
    )

    proposed_val = sigmoid(proposed_xgb.predict(
        dval, output_margin=True,
        iteration_range=(0, proposed_xgb.best_iteration + 1),
    ))
    proposed_test = sigmoid(proposed_xgb.predict(
        dtest, output_margin=True,
        iteration_range=(0, proposed_xgb.best_iteration + 1),
    ))
    print("Proposed Cost-Sensitive XGBoost tuning completed.", flush=True)

    # Evaluate thresholds selected on validation only.
    model_data = [
        ("Logistic Regression", logistic_val, logistic_test, False),
        ("Decision Tree", dt_val, dt_test, False),
        ("Random Forest", rf_val, rf_test, False),
        ("Conventional XGBoost", standard_val, standard_test, False),
        ("Proposed Cost-Sensitive XGBoost", proposed_val, proposed_test, True),
    ]

    comparison_results, model_thresholds = [], {}
    print("\n========== HELD-OUT TEST COMPARISON ==========", flush=True)

    for name, val_prob, test_prob, proposed in model_data:
        threshold = choose_threshold(
            y_val, val_prob,
            args.false_negative_cost, args.false_positive_cost,
        )
        default_result = evaluate(
            y_test, test_prob, 0.50,
            args.false_negative_cost, args.false_positive_cost,
        )
        optimized_result = evaluate(
            y_test, test_prob, threshold,
            args.false_negative_cost, args.false_positive_cost,
        )

        result = {
            "algorithm": name,
            **optimized_result,
            "default_threshold_0_50": default_result,
            "optimized_threshold_metrics": optimized_result,
            "validation_pr_auc": round(float(average_precision_score(y_val, val_prob)), 6),
            "validation_roc_auc": round(float(roc_auc_score(y_val, val_prob)), 6),
            "proposed": proposed,
        }
        comparison_results.append(result)
        model_thresholds[name] = float(threshold)

        print(f"\n{name}", flush=True)
        print(f"  Default 0.50 cost: {default_result['expected_misclassification_cost']}", flush=True)
        print(f"  Optimized threshold: {threshold:.3f}", flush=True)
        print(
            f"  Accuracy={optimized_result['accuracy']:.4f}, "
            f"Precision={optimized_result['precision']:.4f}, "
            f"Recall={optimized_result['recall']:.4f}, "
            f"F1={optimized_result['f1_score']:.4f}, "
            f"ROC-AUC={optimized_result['roc_auc']}, "
            f"PR-AUC={optimized_result['pr_auc']}, "
            f"Cost={optimized_result['expected_misclassification_cost']}",
            flush=True,
        )

    # Save comparison file in the format consumed by the existing API.
    comparison_payload = {
        "target_definition": "Order Item Profit Ratio < 0",
        "positive_class": "Negative profit ratio",
        "split": {
            "training": 0.70, "validation": 0.15, "testing": 0.15,
            "random_state": RANDOM_STATE,
            "method": "Stratified random split",
        },
        "cost_settings": {
            "false_negative_cost": args.false_negative_cost,
            "false_positive_cost": args.false_positive_cost,
        },
        "threshold_policy": "Threshold selected on validation data; final metrics measured on held-out test data.",
        "proposed_model_selection": (
            "Cost-sensitive XGBoost hyperparameters selected by validation PR-AUC "
            "with early stopping; test data was not used for tuning."
        ),
        "hyperparameter_selection": {
            "decision_tree": dt_params,
            "decision_tree_validation_pr_auc": dt_val_score,
            "random_forest": rf_params,
            "random_forest_validation_pr_auc": rf_val_score,
            "proposed_cost_sensitive_xgboost": proposed_params,
            "proposed_validation_pr_auc": proposed_val_score,
            "proposed_tuning_trials": proposed_trials,
        },
        "models": comparison_results,
    }
    (ARTIFACT_DIR / "model_comparison.json").write_text(
        json.dumps(comparison_payload, indent=2), encoding="utf-8"
    )

    # Save models. These are additional artifacts; API still uses model.json.
    print("\nSaving model artifacts...", flush=True)
    joblib.dump(logistic, ARTIFACT_DIR / "logistic_regression.joblib")
    joblib.dump(decision_tree, ARTIFACT_DIR / "decision_tree.joblib")
    joblib.dump(random_forest, ARTIFACT_DIR / "random_forest.joblib")
    standard_xgb.save_model(str(ARTIFACT_DIR / "standard_xgb.json"))
    proposed_xgb.save_model(str(ARTIFACT_DIR / "model.json"))
    joblib.dump(preprocessor, ARTIFACT_DIR / "preprocessor.joblib")

    (ARTIFACT_DIR / "thresholds.json").write_text(
        json.dumps({
            "thresholds": model_thresholds,
            "selection_method": "Minimum validation misclassification cost",
            "false_negative_cost": args.false_negative_cost,
            "false_positive_cost": args.false_positive_cost,
        }, indent=2),
        encoding="utf-8",
    )
    (ARTIFACT_DIR / "xgb_iterations.json").write_text(
        json.dumps({
            "standard_xgb_best_iteration": int(standard_xgb.best_iteration),
            "proposed_xgb_best_iteration": int(proposed_xgb.best_iteration),
        }, indent=2),
        encoding="utf-8",
    )

    # Preserve metadata keys used by the current FastAPI prediction endpoint.
    defaults = {}
    for col in X_train.columns:
        series = X_train[col]
        if pd.api.types.is_numeric_dtype(series):
            value = series.median()
            defaults[col] = None if pd.isna(value) else float(value)
        else:
            mode = series.mode(dropna=True)
            defaults[col] = str(mode.iloc[0]) if not mode.empty else None

    metadata = {
        "feature_columns": X_train.columns.tolist(),
        "feature_names_after_transform": feature_names,
        "defaults": defaults,
        "positive_class_weight": float(pos_weight),
        "target_definition": "Order Item Profit Ratio < 0",
        "prediction_note": (
            "Demo predictions use training-set reference defaults for unspecified "
            "fields. Supply complete transaction data for operational use."
        ),
        "selected_hyperparameters": {
            "decision_tree": dt_params,
            "random_forest": rf_params,
            "xgboost": xgb_params,
            "proposed_cost_sensitive_xgboost": proposed_params,
        },
    }
    (ARTIFACT_DIR / "metadata.json").write_text(
        json.dumps(metadata, indent=2), encoding="utf-8"
    )

    # Keep the existing threshold.json schema expected by the API.
    proposed_threshold = model_thresholds["Proposed Cost-Sensitive XGBoost"]
    (ARTIFACT_DIR / "threshold.json").write_text(
        json.dumps({
            "threshold": proposed_threshold,
            "false_negative_cost": args.false_negative_cost,
            "false_positive_cost": args.false_positive_cost,
        }, indent=2),
        encoding="utf-8",
    )

    print("\n========================================", flush=True)
    print("TRAINING COMPLETED SUCCESSFULLY", flush=True)
    print("========================================", flush=True)
    for item in comparison_results:
        print(
            f"{item['algorithm']}: accuracy={item['accuracy']:.4f}, "
            f"ROC-AUC={item['roc_auc']}, PR-AUC={item['pr_auc']:.4f}, "
            f"cost={item['expected_misclassification_cost']}",
            flush=True,
        )
    print("\nArtifacts saved in:", ARTIFACT_DIR.resolve(), flush=True)
    print("Generated files:", flush=True)
    for item in sorted(ARTIFACT_DIR.iterdir()):
        if item.is_file():
            print("-", item.name, flush=True)


if __name__ == "__main__":
    warnings.filterwarnings("ignore", category=UserWarning)
    main()
