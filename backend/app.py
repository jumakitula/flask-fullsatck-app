import io
import os

from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from PIL import Image, ImageStat, UnidentifiedImageError
from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

load_dotenv()
import db  # noqa: E402  (after load_dotenv)

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 5 * 1024 * 1024  # 5 MB uploads
origins = [o.strip() for o in os.getenv("FRONTEND_ORIGIN", "http://localhost:5173").split(",")]
CORS(app, origins=origins)

analyzer = SentimentIntensityAnalyzer()
ALLOWED_FORMATS = {"JPEG", "PNG"}


@app.get("/api/health")
def health():
    return jsonify({"status": "ok", "message": "Flask API is running",
                    "database": "mongodb" if db.using_mongo else "in-memory"})


@app.post("/api/sentiment")
def sentiment():
    data = request.get_json(silent=True) or {}
    text = (data.get("text") or "").strip()
    if not text:
        return jsonify({"error": "text is required"}), 400
    if len(text) > 2000:
        return jsonify({"error": "text must be 2000 characters or fewer"}), 400

    compound = analyzer.polarity_scores(text)["compound"]
    label = "positive" if compound >= 0.05 else "negative" if compound <= -0.05 else "neutral"
    score = round(abs(compound), 2)
    db.save({"type": "sentiment", "input": text[:200], "label": label, "score": score})
    return jsonify({"label": label, "score": score, "text": text})


@app.post("/api/classify")
def classify():
    file = request.files.get("image")
    if not file:
        return jsonify({"error": "image is required"}), 400
    try:
        image = Image.open(io.BytesIO(file.read()))
        if image.format not in ALLOWED_FORMATS:
            return jsonify({"error": "Only JPEG and PNG images are allowed"}), 400
        image = image.convert("RGB").resize((64, 64))
    except (UnidentifiedImageError, OSError):
        return jsonify({"error": "File is not a valid image"}), 400

    # Demo classifier (no deep-learning dependency): brightness + dominant colour.
    # Replace this block with a real model (TensorFlow/torch/scikit-learn) later.
    r, g, b = ImageStat.Stat(image).mean
    brightness = (r + g + b) / 3
    if brightness < 60:
        label, confidence = "dark image", 1 - brightness / 120
    elif brightness > 200:
        label, confidence = "bright image", brightness / 255
    else:
        channels = {"reddish": r, "greenish": g, "bluish": b}
        label = max(channels, key=channels.get)
        spread = max(channels.values()) - min(channels.values())
        confidence = min(0.5 + spread / 100, 0.99)
    confidence = round(float(min(max(confidence, 0.5), 0.99)), 2)

    db.save({"type": "image", "input": "uploaded image", "label": label, "score": confidence})
    return jsonify({"label": label, "confidence": confidence})


@app.get("/api/predictions")
def predictions():
    return jsonify(db.recent(50))


@app.get("/api/stats")
def stats():
    items = db.recent(500)
    counts = {}
    for it in items:
        counts[it["label"]] = counts.get(it["label"], 0) + 1
    runs = [it["score"] for it in reversed(items[:10])]
    avg = round(sum(i["score"] for i in items) / len(items), 2) if items else 0
    return jsonify({
        "total": len(items),
        "average_confidence": avg,
        "labels": list(counts.keys()),
        "counts": list(counts.values()),
        "runs": runs,
    })


@app.errorhandler(413)
def too_large(_):
    return jsonify({"error": "File too large (max 5 MB)"}), 413


@app.errorhandler(500)
def server_error(_):
    return jsonify({"error": "Internal server error"}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
