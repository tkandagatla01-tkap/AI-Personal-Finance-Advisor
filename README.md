
# AI Personal Finance Advisor 💰

## Project Overview
AI Personal Finance Advisor is a web-based financial management application that helps users track expenses, manage monthly budgets, monitor savings goals, and understand their spending habits.

It provides financial insights and rule-based recommendations to encourage better money management.

## Features
- Add, edit and delete expenses
- MySQL database integration
- Expense search, filtering and sorting
- Interactive dashboard and charts
- Monthly budget management
- Financial health score
- Financial goal planner
- Smart savings recommendations
- Expense reduction planner
- Monthly expense forecasting
- Financial risk analysis
- Emergency fund planner
- CSV financial reports
- Financial data backup and restore
- Input validation and secure API handling

## Technologies Used

### Frontend
- HTML
- CSS
- JavaScript
- Chart.js

### Backend
- Python
- Flask

### Database
- MySQL

### AI Integration
- OpenAI API integration configured
- Rule-based financial recommendations

## Project Structure

AI-Personal-Finance-Advisor/
│
├── index.html
├── style.css
├── script.js
├── app.py
├── .env
├── .gitignore
├── README.md
└── venv/

## Installation and Setup

1. Clone the repository.

2. Navigate to the project folder.

3. Create and activate a virtual environment:

```bash
python3 -m venv venv
source venv/bin/activate
```

4. Install dependencies:

```bash
pip install flask flask-cors mysql-connector-python python-dotenv openai
```

5. Configure your `.env` file with your own credentials:

```env
MYSQL_PASSWORD=your_mysql_password
OPENAI_API_KEY=your_openai_api_key
```

6. Create the MySQL database and expenses table.

7. Start the Flask application:

```bash
python3 app.py
```

8. Open the application at:

http://127.0.0.1:5000

If your Flask application does not serve the frontend, open `index.html` separately in your browser.

## Future Enhancements
- Activate live AI-powered financial advice.
- Add user authentication.
- Deploy the application online.
- Add advanced financial analytics.

## Project Status
Core application development and testing completed.
