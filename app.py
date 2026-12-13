from __future__ import annotations

import csv
import io
import os
from datetime import datetime, timezone
from typing import Any

from flask import Flask, jsonify, render_template, request
from dotenv import load_dotenv
from transformers import pipeline

load_dotenv()

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 8 * 1024 * 1024

MODEL_NAME = os.getenv("SENTIMENT_MODEL", "typeform/distilbert-base-uncased-mnli")
LABELS = ["positive customer review", "negative customer review", "neutral customer review"]
_classifier = None


def get_classifier():
    """Load the local Hugging Face model once, on the first analysis request."""
    global _classifier
    if _classifier is None:
        _classifier = pipeline("zero-shot-classification", model=MODEL_NAME)
    return _classifier


def analyze_one(review: str) -> dict[str, Any]:
    review = " ".join((review or "").split())
    if not review:
        raise ValueError("Review cannot be empty.")
    if len(review) < 5:
        raise ValueError("Review is too short. Please enter a little more detail.")

    result = get_classifier()(
        review,
        candidate_labels=LABELS,
        hypothesis_template="The sentiment of this customer review is {}.",
        multi_label=False,
    )
    label = result["labels"][0]
    score = float(result["scores"][0])
    sentiment = "positive" if label.startswith("positive") else "negative" if label.startswith("negative") else "neutral"
    return {
        "id": f"r-{int(datetime.now(timezone.utc).timestamp() * 1000)}-{abs(hash(review)) % 10000}",
        "review": review,
        "sentiment": sentiment,
        "confidence": round(score * 100, 2),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/")
def home():
    return render_template("index.html", model_name=MODEL_NAME)


@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "model": MODEL_NAME, "model_loaded": _classifier is not None})


@app.post("/api/analyze")
def analyze():
    payload = request.get_json(silent=True) or {}
    try:
        result = analyze_one(payload.get("review", ""))
        return jsonify(result)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    except Exception as exc:
        app.logger.exception("Sentiment analysis failed")
        return jsonify({"error": f"Analysis failed: {exc}"}), 500


@app.post("/api/analyze/batch")
def analyze_batch():
    payload = request.get_json(silent=True) or {}
    reviews = payload.get("reviews", [])
    if not isinstance(reviews, list) or not reviews:
        return jsonify({"error": "Please provide at least one review."}), 400
    if len(reviews) > 500:
        return jsonify({"error": "Please upload no more than 500 reviews at a time."}), 400

    results, errors = [], []
    for index, review in enumerate(reviews, start=1):
        try:
            results.append(analyze_one(str(review)))
        except ValueError as exc:
            errors.append({"row": index, "error": str(exc), "review": str(review)[:160]})
        except Exception as exc:
            app.logger.exception("Batch analysis failed on row %s", index)
            errors.append({"row": index, "error": str(exc), "review": str(review)[:160]})
    return jsonify({"results": results, "errors": errors, "total_submitted": len(reviews)})


@app.post("/api/analyze/csv")
def analyze_csv():
    uploaded = request.files.get("file")
    if not uploaded or not uploaded.filename.lower().endswith(".csv"):
        return jsonify({"error": "Please choose a .csv file."}), 400
    try:
        content = uploaded.read().decode("utf-8-sig")
        reader = csv.DictReader(io.StringIO(content))
        if not reader.fieldnames:
            return jsonify({"error": "The CSV file is empty or has no header row."}), 400
        review_column = next((name for name in reader.fieldnames if name and name.strip().lower() in {"review", "text", "comment", "content", "feedback"}), None)
        if review_column is None:
            return jsonify({"error": "Could not find a review column. Use a header named review, text, comment, content, or feedback."}), 400
        reviews = [row.get(review_column, "") for row in reader]
        if not reviews:
            return jsonify({"error": "No review rows found in the CSV."}), 400
        if len(reviews) > 500:
            return jsonify({"error": "Please upload no more than 500 reviews at a time."}), 400
        results, errors = [], []
        for index, review in enumerate(reviews, start=2):
            try:
                results.append(analyze_one(review))
            except ValueError as exc:
                errors.append({"row": index, "error": str(exc), "review": str(review)[:160]})
        return jsonify({"results": results, "errors": errors, "total_submitted": len(reviews), "column": review_column})
    except UnicodeDecodeError:
        return jsonify({"error": "Could not read this CSV. Save it as UTF-8 and try again."}), 400
    except Exception as exc:
        app.logger.exception("CSV analysis failed")
        return jsonify({"error": f"CSV analysis failed: {exc}"}), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=int(os.getenv("PORT", "5000")), debug=True)
