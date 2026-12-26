import pandas as pd
import numpy as np
from typing import Dict, Any

try:
    import shap
    SHAP_AVAILABLE = True
except Exception:
    SHAP_AVAILABLE = False


class ExplainabilityService:
    def __init__(self, model):
        self.model = model
        self.explainer = None
        self._initialize_explainer()

    def _initialize_explainer(self):
        if not SHAP_AVAILABLE or self.model is None:
            return
        try:
            classifier = self.model.named_steps['classifier']
            self.explainer = shap.TreeExplainer(classifier)
        except Exception:
            self.explainer = None

    def _lookup_applicant_value(self, raw_name: str, data: Dict[str, Any]):
        clean = raw_name.replace('num__', '').replace('cat__', '')
        if clean in data:
            return data[clean]
        for key, val in data.items():
            if clean.startswith(f"{key}_"):
                cat_val = clean[len(key) + 1:]
                return 'Active' if str(val) == cat_val else 'Inactive'
        return None

    def explain_prediction(self, data: Dict[str, Any]) -> Dict[str, Any]:
        try:
            feature_order = [
                'person_age', 'person_income', 'person_home_ownership',
                'person_emp_length', 'loan_intent', 'loan_grade',
                'loan_amnt', 'loan_int_rate', 'loan_percent_income',
                'cb_person_default_on_file', 'cb_person_cred_hist_length'
            ]
            input_df = pd.DataFrame([data])[feature_order]
            preprocessor = self.model.named_steps['preprocessor']
            classifier = self.model.named_steps['classifier']
            feature_names_out = preprocessor.get_feature_names_out()

            if self.explainer is not None:
                X = preprocessor.transform(input_df)
                if hasattr(X, 'toarray'):
                    X = X.toarray()
                sv = self.explainer.shap_values(X)
                if hasattr(sv, 'ndim') and sv.ndim == 3:
                    vals = sv[0, :, 1]
                elif isinstance(sv, list):
                    vals = sv[1][0]
                else:
                    vals = sv[0]

                ev = self.explainer.expected_value
                base_val = float(ev[1]) if isinstance(ev, (list, np.ndarray)) and len(ev) > 1 else float(ev)

                contributions = []
                for name, val in zip(feature_names_out, vals):
                    contributions.append({
                        "feature": str(name),
                        "contribution": float(val),
                        "importance": float(abs(val)),
                        "direction": "increases_risk" if float(val) >= 0 else "decreases_risk",
                        "applicant_value": self._lookup_applicant_value(str(name), data),
                    })

                contributions.sort(key=lambda x: abs(x["contribution"]), reverse=True)
                top = contributions[:12]

                up = [c for c in top if c["contribution"] > 0]
                down = [c for c in top if c["contribution"] < 0]
                parts = []
                if up:
                    parts.append(
                        f"Top upward risk driver: {up[0]['feature'].replace('num__', '').replace('cat__', '').replace('_', ' ')} ({up[0]['contribution'] * 100:+.1f} pts)."
                    )
                if down:
                    parts.append(
                        f"Top offsetting factor: {down[0]['feature'].replace('num__', '').replace('cat__', '').replace('_', ' ')} ({down[0]['contribution'] * 100:+.1f} pts)."
                    )
                summary = " ".join(parts) or "Prediction aligns closely with the baseline prior."

                return {
                    "method": "SHAP TreeExplainer (RandomForest)",
                    "base_value": base_val,
                    "contributions": top,
                    "summary": summary,
                }

            # Fallback to global RandomForest feature importances
            importances = classifier.feature_importances_
            contributions = [
                {
                    "feature": str(name),
                    "importance": float(imp),
                    "applicant_value": self._lookup_applicant_value(str(name), data),
                }
                for name, imp in zip(feature_names_out, importances)
            ]
            contributions.sort(key=lambda x: x["importance"], reverse=True)
            return {
                "method": "Global Feature Importance (RandomForest)",
                "contributions": contributions[:12],
                "summary": "Local SHAP unavailable; displaying global RandomForest feature weights.",
            }
        except Exception as e:
            return {"error": str(e), "contributions": [], "summary": "Explanation unavailable."}
