import joblib
import pandas as pd
import os
import numpy as np
from typing import Dict, Any, Tuple

class PredictionService:
    def __init__(self, model_path: str, threshold_path: str):
        self.model_path = model_path
        self.threshold_path = threshold_path
        self.model = None
        self.threshold = 0.5
        self.load_model()

    def load_model(self):
        if os.path.exists(self.model_path):
            self.model = joblib.load(self.model_path)
        if os.path.exists(self.threshold_path):
            self.threshold = joblib.load(self.threshold_path)
            if isinstance(self.threshold, np.ndarray):
                self.threshold = float(self.threshold[0])
            elif not isinstance(self.threshold, (float, int)):
                # Fallback if threshold is weirdly serialized
                try:
                    self.threshold = float(self.threshold)
                except:
                    self.threshold = 0.35 # Default from inspection

    def predict(self, data: Dict[str, Any]) -> Tuple[float, int]:
        if self.model is None:
            raise Exception("Model not loaded")
        
        input_df = pd.DataFrame([data])
        
        # Ensure column order matches training
        feature_names = [
            'person_age', 'person_income', 'person_home_ownership', 
            'person_emp_length', 'loan_intent', 'loan_grade', 
            'loan_amnt', 'loan_int_rate', 'loan_percent_income', 
            'cb_person_default_on_file', 'cb_person_cred_hist_length'
        ]
        input_df = input_df[feature_names]
        
        probability = self.model.predict_proba(input_df)[:, 1][0]
        prediction = int(probability >= self.threshold)
        
        return float(probability), prediction

    def get_model_info(self):
        return {
            "model_type": type(self.model.named_steps['classifier']).__name__ if hasattr(self.model, 'named_steps') else str(type(self.model)),
            "features": list(self.model.feature_names_in_) if hasattr(self.model, 'feature_names_in_') else [],
            "threshold": self.threshold
        }
