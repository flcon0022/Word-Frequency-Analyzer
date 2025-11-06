from flask import Flask, render_template, request, jsonify
import re
from collections import Counter

app = Flask(__name__)

def process_text(text):
    # Basic cleaning and word counting
    words = re.findall(r'\b\w+\b', text.lower())
    counts = Counter(words)
    top_words = counts.most_common(20)   # Top 20 for charts
    all_words = counts.most_common()     # Full list for table
    return {"top_words": top_words, "all_words": all_words}

@app.route("/")
def index():
    return render_template("index.html")

@app.route("/analyze", methods=["POST"])
def analyze():
    # Case 1: File upload
    if "file" in request.files and request.files["file"].filename != "":
        file = request.files["file"]
        text = file.read().decode("utf-8", errors="ignore")
        result = process_text(text)
        return jsonify(result)

    # Case 2: Pasted text
    elif "text" in request.form and request.form["text"].strip() != "":
        text = request.form["text"]
        result = process_text(text)
        return jsonify(result)

    return jsonify({"error": "No input provided"}), 400

if __name__ == "__main__":
    app.run(debug=True)
