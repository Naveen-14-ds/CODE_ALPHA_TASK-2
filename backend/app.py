# backend/app.py
import os
from datetime import datetime
from io import BytesIO

from flask import Flask, request, jsonify, send_file, send_from_directory
from flask_cors import CORS
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from dotenv import load_dotenv
from openai import OpenAI

from similarity_engine import FAQSimilarityEngine

load_dotenv()

FRONTEND_DIST = os.path.abspath(
    os.path.join(os.path.dirname(__file__), os.pardir, "frontend", "dist")
)
if os.path.isdir(FRONTEND_DIST):
    app = Flask(__name__, static_folder=FRONTEND_DIST, static_url_path="")
else:
    app = Flask(__name__)

CORS(app)

FAQ_PATH = os.path.join(os.path.dirname(__file__), "faq_data.csv")
engine = FAQSimilarityEngine(FAQ_PATH, threshold=0.4)

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
GPT_ENABLED = bool(OPENAI_API_KEY)
openai_client = OpenAI(api_key=OPENAI_API_KEY) if GPT_ENABLED else None

# In-memory chat history; in production, replace with DB
CHAT_HISTORY = []


def call_gpt_fallback(message: str) -> str:
    """Ask GPT for a response if FAQ has low confidence."""
    if not openai_client:
        return "Sorry, I couldn't find a relevant answer. Please contact support."
    completion = openai_client.chat.completions.create(
        model="gpt-4.1-mini",
        messages=[
            {
                "role": "system",
                "content": (
                    "You are a helpful FAQ assistant. "
                    "If you are uncertain or need account-specific info, "
                    "ask the user to contact support."
                ),
            },
            {"role": "user", "content": message},
        ],
    )
    return completion.choices[0].message.content.strip()


@app.route("/chat", methods=["POST"])
def chat():
    data = request.get_json() or {}
    message = data.get("message", "").strip()

    if not message:
        return jsonify({"error": "Message is required"}), 400

    answer, similarity, matched = engine.find_best_match(message)

    used_gpt = False
    if similarity < engine.threshold and GPT_ENABLED:
        gpt_answer = call_gpt_fallback(message)
        answer = f"[GPT Answer] {gpt_answer}"
        used_gpt = True

    record = {
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "user": message,
        "bot": answer,
        "similarity": similarity,
        "used_gpt": used_gpt,
        "matched_faq": matched,
    }
    CHAT_HISTORY.append(record)

    return jsonify(
        {
            "answer": answer,
            "similarity": similarity,
            "used_gpt": used_gpt,
            "matched_faq": matched,
        }
    )


@app.route("/faqs", methods=["GET", "POST", "DELETE"])
def faqs():
    if request.method == "GET":
        return jsonify(engine.get_all_faqs())

    if request.method == "POST":
        data = request.get_json() or {}
        q = data.get("question", "").strip()
        a = data.get("answer", "").strip()
        if not q or not a:
            return jsonify({"error": "question and answer are required"}), 400
        engine.add_faq(q, a)
        return jsonify({"status": "ok"})

    if request.method == "DELETE":
        data = request.get_json() or {}
        idx = data.get("index")
        if idx is None:
            return jsonify({"error": "index is required"}), 400
        try:
            idx = int(idx)
        except ValueError:
            return jsonify({"error": "index must be integer"}), 400
        engine.delete_faq(idx)
        return jsonify({"status": "ok"})


@app.route("/history", methods=["GET"])
def history():
    return jsonify(CHAT_HISTORY)


@app.route("/history/export", methods=["GET"])
def export_history():
    buffer = BytesIO()
    p = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    y = height - 50

    p.setFont("Helvetica-Bold", 14)
    p.drawString(50, y, "Chat History Export")
    y -= 30
    p.setFont("Helvetica", 10)

    for item in CHAT_HISTORY:
        lines = [
            f"Time: {item['timestamp']}",
            f"User: {item['user']}",
            f"Bot: {item['bot']}",
            f"Similarity: {item['similarity']:.2f}",
            f"GPT Used: {item['used_gpt']}",
            "-" * 80,
        ]
        for line in lines:
            if y < 50:
                p.showPage()
                y = height - 50
                p.setFont("Helvetica", 10)
            p.drawString(50, y, line)
            y -= 15

    p.save()
    buffer.seek(0)
    filename = f"chat_history_{datetime.utcnow().strftime('%Y%m%d_%H%M%S')}.pdf"
    return send_file(
        buffer,
        as_attachment=True,
        download_name=filename,
        mimetype="application/pdf",
    )


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})


@app.route("/", defaults={"path": ""})
@app.route("/<path:path>")
def serve_frontend(path):
    if os.path.isdir(FRONTEND_DIST):
        target_path = os.path.join(FRONTEND_DIST, path)
        if path != "" and os.path.exists(target_path):
            return send_from_directory(FRONTEND_DIST, path)
        return send_from_directory(FRONTEND_DIST, "index.html")
    return jsonify({"status": "ok"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)