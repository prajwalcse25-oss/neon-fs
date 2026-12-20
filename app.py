
from flask import Flask, render_template, jsonify

# Create Flask application
app = Flask(__name__)

# Home page
@app.route("/")
def home():
    return render_template("index.html")

# Backend connection test
@app.route("/api/status")
def status():
    return jsonify({
        "message": "Neon Linked File Allocation Simulator",
        "status": "Backend Connected",
        "total_blocks": 32
    })

# Run the application
if __name__ == "__main__":
    app.run(debug=True, port=5000)
