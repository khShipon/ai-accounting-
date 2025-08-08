# AI Accounting Guru

A full-stack AI-powered accounting application that automatically converts natural language transaction descriptions into proper double-entry bookkeeping records.

## Features

- 🤖 **AI-Powered Transaction Processing**: Convert natural language descriptions into accounting entries
- 📊 **Complete Financial Reports**: Journal, Trial Balance, Income Statement, Balance Sheet
- 📈 **Interactive Dashboard**: Visual charts and summary metrics
- 🔄 **Real-time Updates**: Automatic balance calculations and report generation
- 💡 **Smart Account Mapping**: AI automatically selects appropriate accounts
- 📱 **Responsive Design**: Works on desktop and mobile devices

## Technology Stack

### Backend
- **Flask**: Python web framework
- **MongoDB**: NoSQL database for storing transactions and accounts
- **OpenAI API**: AI processing via OpenRouter
- **Python Libraries**: pymongo, flask-cors, python-dotenv

### Frontend
- **React**: Modern JavaScript framework
- **Tailwind CSS**: Utility-first CSS framework
- **Recharts**: Chart library for data visualization
- **Lucide React**: Beautiful icon library
- **Axios**: HTTP client for API calls

## Project Structure

```
ai-accounting-prototype/
├── backend/
│   ├── app.py                 # Main Flask application
│   ├── database.py           # MongoDB operations
│   ├── .env                  # Environment variables
│   ├── requirements.txt      # Python dependencies
│   └── engine/
│       ├── __init__.py
│       ├── processor.py      # AI transaction processing
│       └── chart_of_accounts.py # Default accounts
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/       # React components
    │   ├── services/         # API service functions
    │   ├── App.js           # Main app component
    │   ├── index.js         # React entry point
    │   └── index.css        # Tailwind styles
    ├── package.json
    ├── tailwind.config.js
    └── postcss.config.js
```

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 16+
- MongoDB (local or cloud)
- OpenRouter API key

### Backend Setup

1. **Navigate to backend directory**:
   ```bash
   cd backend
   ```

2. **Install Python dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up environment variables**:
   The `.env` file is already configured with:
   ```
   OPENROUTER_API_KEY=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
   MONGODB_URI=mongodb://localhost:27017/ai_accounting
   FLASK_ENV=development
   FLASK_DEBUG=True
   ```

4. **Start MongoDB**:
   - For local MongoDB: `mongod`
   - For MongoDB Atlas: Update the `MONGODB_URI` in `.env`

5. **Run the Flask application**:
   ```bash
   python app.py
   ```
   
   The backend will start on `http://localhost:5000`

### Frontend Setup

1. **Navigate to frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install Node.js dependencies**:
   ```bash
   npm install
   ```

3. **Start the React development server**:
   ```bash
   npm start
   ```
   
   The frontend will start on `http://localhost:3000`

## Usage

### Adding Transactions

1. Navigate to the "Add Transaction" tab
2. Enter a natural language description like:
   - "Bought office supplies for $150"
   - "Received payment of $2,500 for consulting services"
   - "Paid rent of $1,200 for the office"
3. Click "Process Transaction"
4. The AI will automatically create proper journal entries

### Viewing Reports

- **Dashboard**: Overview with charts and summary metrics
- **Journal**: Complete transaction history
- **Trial Balance**: Account balances verification
- **Income Statement**: Revenue and expenses summary
- **Balance Sheet**: Assets, liabilities, and equity

### Example Transactions

Try these example transactions to see the AI in action:

- "Bought computer equipment for $800"
- "Paid electricity bill of $95"
- "Sold consulting services for $3,000"
- "Purchased office furniture for $500"
- "Received bank loan of $10,000"

## API Endpoints

### Backend API

- `GET /api/health` - Health check
- `POST /api/transactions` - Process new transaction
- `GET /api/reports/journal` - Get journal entries
- `GET /api/reports/trial-balance` - Get trial balance
- `GET /api/reports/income-statement` - Get income statement
- `GET /api/reports/balance-sheet` - Get balance sheet
- `GET /api/reports/financial-statements` - Get all reports
- `GET /api/dashboard-data` - Get dashboard summary

## AI Processing

The AI engine uses OpenRouter's API to process natural language transactions:

1. **Text Analysis**: Extracts amount and transaction details
2. **Account Mapping**: Maps to appropriate chart of accounts
3. **Double-Entry Creation**: Ensures debits equal credits
4. **Validation**: Verifies accounting principles
5. **Fallback Logic**: Rule-based processing if AI fails

## Database Schema

### Collections

1. **chartOfAccounts**:
   - `accountName`: String
   - `accountType`: String (Asset, Liability, Equity, Revenue, Expense)
   - `balance`: Number

2. **journalEntries**:
   - `date`: Date
   - `naturalLanguageInput`: String
   - `narration`: String
   - `entries`: Array of {account, debit, credit}

## Troubleshooting

### Common Issues

1. **Backend connection failed**:
   - Ensure MongoDB is running
   - Check if port 5000 is available
   - Verify environment variables

2. **AI processing errors**:
   - Check OpenRouter API key
   - Ensure internet connection
   - Try simpler transaction descriptions

3. **Frontend build errors**:
   - Clear node_modules: `rm -rf node_modules && npm install`
   - Check Node.js version compatibility

### Development Tips

- Use browser developer tools to debug API calls
- Check backend console for detailed error messages
- MongoDB Compass can help visualize database contents
- Use the example transactions for testing

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is for educational and demonstration purposes.

## Support

For issues and questions, please check the troubleshooting section or create an issue in the repository.
