from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import requests
import os


# ==================================================
# LOAD ENVIRONMENT VARIABLES
# ==================================================

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
ENV_FILE = os.path.join(BASE_DIR, ".env")

# Load .env
load_dotenv(ENV_FILE, override=True)

GEMINI_KEY = os.getenv("GEMINI_API_KEY")


# ==================================================
# FLASK APPLICATION
# ==================================================

app = Flask(__name__)

# Allow React frontend
CORS(app)


# ==================================================
# GEMINI CONFIGURATION
# ==================================================

GEMINI_URL = (
    "https://generativelanguage.googleapis.com/"
    "v1beta/models/gemini-3.5-flash:generateContent"
)


# ==================================================
# STARTUP INFORMATION
# ==================================================

print("---------------------------------------")
print("Fake News Fact-Checker Backend")
print("---------------------------------------")
print("ENV FILE:", ENV_FILE)
print("ENV FILE EXISTS:", os.path.exists(ENV_FILE))
print("Gemini API Key Loaded:", bool(GEMINI_KEY))

if GEMINI_KEY:
    print("Gemini Key Length:", len(GEMINI_KEY))
    print("Gemini Key Prefix:", GEMINI_KEY[:3])
else:
    print("Gemini Key: NOT FOUND")

print("Gemini URL:", GEMINI_URL)
print("---------------------------------------")


# ==================================================
# HOME API
# ==================================================

@app.route("/", methods=["GET"])
def home():

    return jsonify({
        "success": True,
        "message": "Fake News Fact-Checker API is running",
        "endpoint": "/fact-check",
        "method": "POST"
    })


# ==================================================
# FACT CHECK API
# ==================================================

@app.route("/fact-check", methods=["POST"])
def fact_check():

    # ------------------------------------------------
    # CHECK API KEY
    # ------------------------------------------------

    if not GEMINI_KEY:

        return jsonify({
            "success": False,
            "error": "Gemini API key is not configured"
        }), 500


    # ------------------------------------------------
    # READ JSON
    # ------------------------------------------------

    data = request.get_json(silent=True)

    if not data:

        return jsonify({
            "success": False,
            "error": "Invalid JSON request"
        }), 400


    # ------------------------------------------------
    # GET NEWS TEXT
    # ------------------------------------------------

    text = data.get("text", "")


    if not isinstance(text, str):

        return jsonify({
            "success": False,
            "error": "Text must be a string"
        }), 400


    text = text.strip()


    if not text:

        return jsonify({
            "success": False,
            "error": "No news text provided"
        }), 400


    # ------------------------------------------------
    # GEMINI PROMPT
    # ------------------------------------------------

    prompt = f"""
You are an AI-powered Fake News Fact-Checker.

Analyze the following news text carefully.

NEWS TEXT:
{text}

Your task is to determine whether the claim appears REAL, FAKE, or UNCERTAIN.

Return the response using exactly this structure:

Verdict: REAL / FAKE / UNCERTAIN

Confidence: XX%

Summary:
Provide a short summary of what the news claims.

Analysis:
Explain the reasoning behind the verdict.

Warning:
Mention any limitations or lack of evidence.

Important rules:

1. Do not invent sources.
2. Do not invent facts.
3. Do not claim certainty without sufficient evidence.
4. If the provided text alone is insufficient, use UNCERTAIN.
5. Separate the claim from your assessment.
6. Keep the response clear and understandable.
"""


    # ------------------------------------------------
    # GEMINI REQUEST BODY
    # ------------------------------------------------

    payload = {

        "contents": [

            {

                "parts": [

                    {
                        "text": prompt
                    }

                ]

            }

        ]

    }


    # ------------------------------------------------
    # CALL GEMINI
    # ------------------------------------------------

    try:

        response = requests.post(

            GEMINI_URL,

            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": GEMINI_KEY
            },

            json=payload,

            timeout=30

        )


        # ------------------------------------------------
        # PRINT GEMINI RESPONSE
        # ------------------------------------------------

        print()
        print("---------------------------------------")
        print("Gemini Status:", response.status_code)
        print("Gemini Response:", response.text)
        print("---------------------------------------")
        print()


        # ------------------------------------------------
        # GEMINI ERROR
        # ------------------------------------------------

        if response.status_code != 200:

            try:
                error_details = response.json()

            except Exception:
                error_details = response.text


            return jsonify({

                "success": False,

                "error": "Gemini API request failed",

                "status_code": response.status_code,

                "details": error_details

            }), 500


        # ------------------------------------------------
        # CONVERT RESPONSE TO JSON
        # ------------------------------------------------

        result = response.json()


        # ------------------------------------------------
        # GET CANDIDATES
        # ------------------------------------------------

        candidates = result.get("candidates", [])


        if not candidates:

            return jsonify({

                "success": False,

                "error": "Gemini returned no candidates",

                "details": result

            }), 500


        # ------------------------------------------------
        # GET CONTENT
        # ------------------------------------------------

        content = candidates[0].get("content", {})


        # ------------------------------------------------
        # GET PARTS
        # ------------------------------------------------

        parts = content.get("parts", [])


        if not parts:

            return jsonify({

                "success": False,

                "error": "Gemini returned no response parts",

                "details": result

            }), 500


        # ------------------------------------------------
        # GET TEXT
        # ------------------------------------------------

        output = parts[0].get("text", "")


        if not output:

            return jsonify({

                "success": False,

                "error": "Gemini returned an empty response"

            }), 500


        # ------------------------------------------------
        # SUCCESS RESPONSE
        # ------------------------------------------------

        return jsonify({

            "success": True,

            "result": output

        }), 200


    # ==================================================
    # TIMEOUT
    # ==================================================

    except requests.exceptions.Timeout:

        return jsonify({

            "success": False,

            "error": "Gemini API request timed out"

        }), 500


    # ==================================================
    # CONNECTION ERROR
    # ==================================================

    except requests.exceptions.ConnectionError as e:

        return jsonify({

            "success": False,

            "error": "Could not connect to Gemini API",

            "details": str(e)

        }), 500


    # ==================================================
    # REQUEST ERROR
    # ==================================================

    except requests.exceptions.RequestException as e:

        return jsonify({

            "success": False,

            "error": "Gemini request failed",

            "details": str(e)

        }), 500


    # ==================================================
    # GENERAL ERROR
    # ==================================================

    except Exception as e:

        print("SERVER ERROR:", str(e))


        return jsonify({

            "success": False,

            "error": "Internal server error",

            "details": str(e)

        }), 500


# ==================================================
# RUN APPLICATION
# ==================================================

if __name__ == "__main__":

    app.run(

        host="0.0.0.0",

        port=5000,

        debug=True

    )