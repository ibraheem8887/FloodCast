import pandas as pd
import numpy as np
import xgboost as xgb
from sklearn.model_selection import train_test_split, RandomizedSearchCV
from sklearn.metrics import accuracy_score, recall_score, precision_score, f1_score, roc_auc_score, classification_report
import joblib

def main():
    print("Loading data...")
    df = pd.read_csv('master_flood_data.csv')
    
    # Feature columns based on Implementation Plan
    features = [
        'temp_c', 'rainfall_mm', 'rainfall_3day_rolling_mm', 'rainfall_7day_rolling_mm', 'is_monsoon_season',
        'tarbela_water_level_ft', 'river_total_inflow_cusecs', 'mangla_water_level_ft',
        'ndvi_value', 'snow_cover_pct',
        'drainage_efficiency_score', 'elevation_mean_m', 'slope_mean_deg', 'district_area_deg2'
    ]
    
    target = 'flood_occurred'
    
    print("Dropping residual NA values...")
    df = df.dropna(subset=features + [target])

    print(f"Dataset shape: {df.shape}")
    X = df[features]
    y = df[target]

    # Calculate class imbalance
    # scale_pos_weight = sum(negative instances) / sum(positive instances)
    num_neg = (y == 0).sum()
    num_pos = (y == 1).sum()
    spw = num_neg / num_pos if num_pos > 0 else 1.0
    print(f"Class Distribution -> Safe: {num_neg}, Unsafe: {num_pos}")
    print(f"Calculated scale_pos_weight: {spw:.2f}")

    # Split dataset
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
    
    # Define Model
    model = xgb.XGBClassifier(
        objective='binary:logistic',
        eval_metric='auc',
        scale_pos_weight=spw,
        random_state=42
    )

    # RandomizedSearchCV for Hyperparameters
    param_grid = {
        'max_depth': [3, 5, 7],
        'learning_rate': [0.05, 0.1, 0.2],
        'subsample': [0.8, 1.0],
        'colsample_bytree': [0.8, 1.0],
        'n_estimators': [100, 200]
    }

    print("Starting RandomizedSearchCV...")
    rs = RandomizedSearchCV(
        estimator=model,
        param_distributions=param_grid,
        n_iter=10,
        scoring='f1',
        cv=3,
        verbose=1,
        n_jobs=-1,
        random_state=42
    )

    rs.fit(X_train, y_train)
    
    best_model = rs.best_estimator_
    print(f"\nBest Parameters: {rs.best_params_}")

    # Evaluation
    print("\nEvaluating Model on Test Data...")
    y_pred = best_model.predict(X_test)
    y_prob = best_model.predict_proba(X_test)[:, 1]

    print("\n--- Classification Report ---")
    print(classification_report(y_test, y_pred))
    
    print(f"ROC AUC Score: {roc_auc_score(y_test, y_prob):.4f}")
    print(f"Model Recall on Flood events (1): {recall_score(y_test, y_pred):.4f}")
    print(f"Model F1: {f1_score(y_test, y_pred):.4f}")

    # Save Model & Feature list
    joblib.dump(best_model, 'flood_model.pkl')
    # Save the order of features to ensure alignment during inference
    joblib.dump(features, 'feature_columns.pkl')
    print("Model saved to 'flood_model.pkl' & 'feature_columns.pkl'.")

if __name__ == '__main__':
    main()
