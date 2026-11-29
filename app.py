
import math
from datetime import datetime
from flask import Flask, jsonify, request
from flask_cors import CORS
import mysql.connector
from dotenv import load_dotenv
from openai import OpenAI
import os

# ======================================
# 1. LOAD ENVIRONMENT VARIABLES
# ======================================

from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(dotenv_path=BASE_DIR / ".env")
print("MySQL password loaded:", bool(os.getenv("MYSQL_PASSWORD")))
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")

# Create OpenAI client only if API key exists
client = OpenAI(api_key=OPENAI_API_KEY) if OPENAI_API_KEY else None


# ======================================
# 2. FLASK APPLICATION
# ======================================

app = Flask(__name__)
CORS(app)


# ======================================
# 3. MYSQL DATABASE CONNECTION
# ======================================


def get_db_connection():

    connection = mysql.connector.connect(
        host="localhost",
        user="root",
        password=os.getenv("MYSQL_PASSWORD"),
        database="personal_finance"
    )

    return connection
# ======================================
# TEST OPENAI CONNECTION
# ======================================

@app.route("/api/test-ai", methods=["GET"])
def test_ai():

    if client is None:
        return jsonify({
            "message": "OpenAI API key not configured"
        }), 500

    try:

        response = client.responses.create(
            model="gpt-4.1-mini",
            input="Say hello in one short sentence."
        )

        return jsonify({
            "message": response.output_text,
            "status": "success"
        })

    except Exception as error:

        return jsonify({
            "message": "AI connection failed",
            "error": str(error)
        }), 500
  
# ======================================
# FREE AI DEMO MODE
# ======================================



@app.route("/api/ai-demo", methods=["POST"])
def ai_demo():

    data = request.get_json()

    if not data:
        return jsonify({
            "message": "No financial information received"
        }), 400

    income = float(data.get("income", 0))
    expenses = float(data.get("expenses", 0))
    category_totals = data.get("category_totals", {})

    if income <= 0:
        return jsonify({
            "message": "Please enter a valid monthly income."
        }), 400

    balance = income - expenses

    spending_percentage = (expenses / income) * 100
    savings_percentage = 100 - spending_percentage

    # Spending analysis

    if spending_percentage > 100:
        spending_level = "Very High"
        suggestion = "Your expenses exceed your income. Reduce unnecessary spending."
        action_tip = "Review your expenses and avoid unnecessary purchases."

    elif spending_percentage >= 80:
        spending_level = "High"
        suggestion = "You are spending most of your income."
        action_tip = "Reduce non-essential expenses and increase savings."

    elif spending_percentage >= 50:
        spending_level = "Moderate"
        suggestion = "Your spending is moderate. You can improve your savings."
        action_tip = "Try saving a little more every month."

    else:
        spending_level = "Healthy"
        suggestion = "Great job! You are keeping your expenses under control."
        action_tip = "Continue saving regularly and build an emergency fund."

    # Category analysis

    highest_category = "None"
    highest_amount = 0

    if category_totals:

        valid_categories = {
            str(category): float(amount)
            for category, amount in category_totals.items()
            if float(amount) >= 0
        }

        if valid_categories:
            highest_category = max(
                valid_categories,
                key=valid_categories.get
            )

            highest_amount = valid_categories[highest_category]

    # Category-based recommendation

    if highest_category == "None":

        category_tip = "Add expenses to receive category-based recommendations."

    else:

        category_tip = (
            f"Your highest spending category is {highest_category}. "
            f"You spent Rs. {highest_amount:.2f} in this category. "
            f"Try reducing these expenses by 10%."
        )

    return jsonify({

        "status": "success",
        "mode": "demo",

        "income": income,
        "expenses": expenses,
        "remaining_balance": balance,

        "spending_percentage": round(spending_percentage, 2),
        "savings_percentage": round(savings_percentage, 2),

        "spending_level": spending_level,
        "suggestion": suggestion,
        "action_tip": action_tip,

        "highest_category": highest_category,
        "highest_category_amount": highest_amount,
        "category_tip": category_tip

    })

# ======================================
# 4. HOME ROUTE
# ======================================

@app.route("/")
def home():

    return "Welcome to AI Personal Finance Advisor Backend!"


# ======================================
# 5. TEST ROUTE
# ======================================

@app.route("/test")
def test():

    return jsonify({
        "message": "Flask backend is working successfully!",
        "status": "success"
    })


# ======================================
# 6. GET FINANCIAL INFORMATION
# ======================================

@app.route("/api/finance")
def finance():

    return jsonify({
        "monthly_income": 20000,
        "total_expenses": 8000,
        "remaining_balance": 12000,
        "currency": "INR"
    })


# ======================================
# 7. ADD EXPENSE TO MYSQL
# ======================================


@app.route("/api/expenses", methods=["POST"])
def add_expense():

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({
            "message": "Invalid or missing JSON data"
        }), 400

    required_fields = ["name", "amount", "category", "date"]

    for field in required_fields:
        if field not in data:
            return jsonify({
                "message": f"Missing field: {field}"
            }), 400

    # Validate name
    name = data["name"]

    if not isinstance(name, str) or not name.strip():
        return jsonify({
            "message": "Expense name cannot be empty"
        }), 400

    name = name.strip()

    if len(name) > 100:
        return jsonify({
            "message": "Expense name cannot exceed 100 characters"
        }), 400

    # Validate category
    category = data["category"]

    if not isinstance(category, str) or not category.strip():
        return jsonify({
            "message": "Category cannot be empty"
        }), 400

    category = category.strip()

    if len(category) > 50:
        return jsonify({
            "message": "Category cannot exceed 50 characters"
        }), 400

    # Validate amount
    try:
        if isinstance(data["amount"], bool):
            raise ValueError()

        amount = float(data["amount"])

        if not math.isfinite(amount) or amount <= 0:
            raise ValueError()

    except (ValueError, TypeError):
        return jsonify({
            "message": "Enter a valid positive expense amount"
        }), 400

    # Validate date
    expense_date = data["date"]

    if not isinstance(expense_date, str):
        return jsonify({
            "message": "Invalid expense date"
        }), 400

    try:
        datetime.strptime(expense_date, "%Y-%m-%d")
    except ValueError:
        return jsonify({
            "message": "Date must be in YYYY-MM-DD format"
        }), 400

    # Validate description
    description = data.get("description", "")

    if description is None:
        description = ""

    if not isinstance(description, str):
        return jsonify({
            "message": "Description must be text"
        }), 400

    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor()

        query = """
            INSERT INTO expenses
            (name, amount, category, date, description)
            VALUES (%s, %s, %s, %s, %s)
        """

        values = (
            name,
            amount,
            category,
            expense_date,
            description
        )

        cursor.execute(query, values)
        connection.commit()

        expense_id = cursor.lastrowid

        return jsonify({
            "message": "Expense saved successfully!",
            "expense_id": expense_id
        }), 201

    except mysql.connector.Error:
        if connection:
            connection.rollback()

        app.logger.exception("Database error while saving expense")

        return jsonify({
            "message": "Unable to save expense. Please try again."
        }), 500

    finally:
        if cursor:
            cursor.close()

        if connection:
            connection.close()

# ======================================
# 8. GET EXPENSES FROM MYSQL
# ======================================

@app.route("/api/expenses", methods=["GET"])
def get_expenses():

    try:

        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute(
            "SELECT * FROM expenses ORDER BY id DESC"
        )

        expenses = cursor.fetchall()

        cursor.close()
        connection.close()

        return jsonify({
            "expenses": expenses,
            "total_received": len(expenses)
        })

    except mysql.connector.Error as error:

        return jsonify({
            "message": "Database error",
            "error": str(error)
        }), 500


# ======================================
# 9. DELETE EXPENSE FROM MYSQL
# ======================================

@app.route("/api/expenses/<int:expense_id>", methods=["DELETE"])
def delete_expense(expense_id):

    try:

        connection = get_db_connection()
        cursor = connection.cursor()

        query = "DELETE FROM expenses WHERE id = %s"

        cursor.execute(query, (expense_id,))

        connection.commit()

        if cursor.rowcount == 0:

            cursor.close()
            connection.close()

            return jsonify({
                "message": "Expense not found"
            }), 404

        cursor.close()
        connection.close()

        return jsonify({
            "message": "Expense deleted successfully from MySQL!"
        }), 200

    except mysql.connector.Error as error:

        return jsonify({
            "message": "Database error",
            "error": str(error)
        }), 500


# ======================================
# 10. UPDATE EXPENSE IN MYSQL
# ======================================

@app.route("/api/expenses/<int:expense_id>", methods=["PUT"])
def update_expense(expense_id):

    data = request.get_json()

    if not data:
        return jsonify({
            "message": "No expense data received"
        }), 400

    required_fields = ["name", "amount", "category", "date"]

    for field in required_fields:

        if field not in data:
            return jsonify({
                "message": f"Missing field: {field}"
            }), 400

    try:

        amount = float(data["amount"])

        if amount <= 0:
            return jsonify({
                "message": "Amount must be greater than zero"
            }), 400

        connection = get_db_connection()
        cursor = connection.cursor()

        query = """
            UPDATE expenses
            SET name = %s,
                amount = %s,
                category = %s,
                date = %s,
                description = %s
            WHERE id = %s
        """

        values = (
            str(data["name"]),
            amount,
            str(data["category"]),
            str(data["date"]),
            str(data.get("description", "")),
            expense_id
        )

        cursor.execute(query, values)
        connection.commit()

        if cursor.rowcount == 0:

            cursor.close()
            connection.close()

            return jsonify({
                "message": "Expense not found or no changes made"
            }), 404

        cursor.close()
        connection.close()

        return jsonify({
            "message": "Expense updated successfully in MySQL!"
        }), 200

    except (ValueError, TypeError):

        return jsonify({
            "message": "Invalid expense amount"
        }), 400

    except mysql.connector.Error as error:

        return jsonify({
            "message": "Database error",
            "error": str(error)
        }), 500


# ======================================
# 11. RUN FLASK APPLICATION
# ======================================

if __name__ == "__main__":

    app.run(debug=True)
