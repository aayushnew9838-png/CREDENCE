import pandas as pd
import numpy as np
from typing import Dict, Any

try:
    import shap
    SHAP_AVAILABLE = True
except Exception:
    SHAP_AVAILABLE = False

CATEGORICAL = ["person_home_ownership", "loan_intent", "loan_grade",
               "cb_person_default_on_file"]


def group_features(feature_names, values, applicant):
    """Add one-hot columns back into one entry per original field."""
    totals = {}
    for name, value in zip(feature_names, values):
        name = str(name)
        prefix, sep, clean = name.rpartition("__")
        for c in CATEGORICAL:
            if clean.startswith(c + "_"):
                # label with the applicant's real category, e.g. cat__loan_grade_E
                name = f"{prefix}{sep}{c}_{applicant[c]}"
                clean = c
                break
        entry = totals.setdefault(clean, {
            "feature": name,
            "total": 0.0,
            "applicant_value": applicant.get(clean),
        })
        entry["total"] += float(value)
    return list(totals.values())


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
                for item in group_features(feature_names_out, vals, data):
                    val = item["total"]
                    contributions.append({
                        "feature": item["feature"],
                        "contribution": val,
                        "importance": abs(val),
                        "direction": "increases_risk" if val >= 0 else "decreases_risk",
                        "applicant_value": item["applicant_value"],
                    })

                contributions.sort(key=lambda x: x["importance"], reverse=True)

                up = [c for c in contributions if c["contribution"] > 0]
                down = [c for c in contributions if c["contribution"] < 0]
                parts = []
                for title, group in (("Top upward risk driver", up), ("Top offsetting factor", down)):
                    if group:
                        label = group[0]['feature'].split('__')[-1].replace('_', ' ')
                        parts.append(f"{title}: {label} ({group[0]['contribution'] * 100:+.1f} pts).")
                summary = " ".join(parts) or "Prediction aligns closely with the baseline prior."

                return {
                    "method": "SHAP TreeExplainer (RandomForest)",
                    "base_value": base_val,
                    "contributions": contributions,
                    "summary": summary,
                }

            # Fallback to global RandomForest feature importances
            contributions = [
                {
                    "feature": item["feature"],
                    "importance": item["total"],
                    "applicant_value": item["applicant_value"],
                }
                for item in group_features(feature_names_out, classifier.feature_importances_, data)
            ]
            contributions.sort(key=lambda x: x["importance"], reverse=True)
            return {
                "method": "Global Feature Importance (RandomForest)",
                "contributions": contributions,
                "summary": "Local SHAP unavailable; displaying global RandomForest feature weights.",
            }
        except Exception as e:
            return {"error": str(e), "contributions": [], "summary": "Explanation unavailable."}
