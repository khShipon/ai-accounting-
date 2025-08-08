# AI Accounting Guru - Technical Documentation

## Architecture Overview

The AI Accounting Guru is a full-stack application that leverages artificial intelligence to automate accounting processes. The system follows a clean separation between frontend and backend, with AI processing at its core.

### System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Frontend │    │  Flask Backend  │    │   MongoDB       │
│                 │    │                 │    │                 │
│ • Dashboard     │◄──►│ • API Endpoints │◄──►│ • Transactions  │
│ • Forms         │    │ • AI Processing │    │ • Accounts      │
│ • Reports       │    │ • Data Logic    │    │ • Balances      │
│ • Charts        │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                                ▼
                       ┌─────────────────┐
                       │  OpenRouter AI  │
                       │                 │
                       │ • NLP Processing│
                       │ • Account Mapping│
                       │ • Entry Creation│
                       └─────────────────┘
```

## Backend Architecture

### Core Components

#### 1. Flask Application (`app.py`)
- **Purpose**: Main web server and API gateway
- **Responsibilities**:
  - Handle HTTP requests/responses
  - Route management
  - CORS configuration
  - Error handling
  - API endpoint definitions

#### 2. Database Layer (`database.py`)
- **Purpose**: MongoDB operations and data management
- **Responsibilities**:
  - Database connection management
  - CRUD operations for transactions and accounts
  - Financial calculations (trial balance, income statement, balance sheet)
  - Account balance updates
  - Data validation

#### 3. AI Processing Engine (`engine/processor.py`)
- **Purpose**: Natural language processing and accounting logic
- **Responsibilities**:
  - Parse natural language transaction descriptions
  - Extract monetary amounts and transaction details
  - Map transactions to appropriate accounts
  - Generate double-entry bookkeeping entries
  - Validate accounting principles (debits = credits)
  - Fallback rule-based processing

#### 4. Chart of Accounts (`engine/chart_of_accounts.py`)
- **Purpose**: Define and manage accounting accounts
- **Responsibilities**:
  - Maintain standard chart of accounts
  - Account categorization (Asset, Liability, Equity, Revenue, Expense)
  - Account lookup and validation
  - Default account initialization

### API Endpoints

#### Transaction Processing
- `POST /api/transactions`
  - Input: `{"text": "natural language description"}`
  - Process: AI analysis → Journal entry creation → Database storage
  - Output: Success/failure with transaction details

#### Reporting Endpoints
- `GET /api/reports/journal` - All journal entries
- `GET /api/reports/trial-balance` - Trial balance report
- `GET /api/reports/income-statement` - Income statement
- `GET /api/reports/balance-sheet` - Balance sheet
- `GET /api/reports/financial-statements` - All reports combined

#### Utility Endpoints
- `GET /api/health` - System health check
- `GET /api/chart-of-accounts` - Available accounts
- `GET /api/dashboard-data` - Dashboard summary data

### AI Processing Flow

```
Natural Language Input
         │
         ▼
┌─────────────────┐
│ Amount Extraction│ ← Regex patterns for currency
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ AI API Call     │ ← OpenRouter/Gemini processing
│ (OpenRouter)    │
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ JSON Parsing    │ ← Extract accounts and amounts
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ Validation      │ ← Verify debits = credits
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ Fallback Logic  │ ← Rule-based if AI fails
└─────────────────┘
         │
         ▼
┌─────────────────┐
│ Database Storage│ ← Save transaction & update balances
└─────────────────┘
```

## Frontend Architecture

### Component Structure

```
App.js (Root Component)
├── Dashboard.js (Main overview)
├── TransactionForm.js (Input form)
├── JournalView.js (Transaction history)
├── TrialBalanceView.js (Account balances)
├── IncomeStatementView.js (P&L report)
└── BalanceSheetView.js (Financial position)
```

### State Management

The application uses React's built-in state management:
- **Local State**: Component-specific data (loading, errors, form inputs)
- **Prop Drilling**: Pass refresh triggers and callbacks between components
- **API Service**: Centralized HTTP client for backend communication

### Key Features

#### 1. Real-time Updates
- Transaction form triggers refresh across all components
- Automatic re-fetching of reports after new transactions
- Live connection status monitoring

#### 2. Responsive Design
- Tailwind CSS for consistent styling
- Mobile-first approach
- Flexible grid layouts for different screen sizes

#### 3. Data Visualization
- Recharts library for interactive charts
- Bar charts for revenue vs expenses
- Pie charts for income distribution
- Summary cards with key metrics

#### 4. Error Handling
- Graceful degradation for API failures
- User-friendly error messages
- Retry mechanisms for failed requests

## Database Schema

### Collections

#### 1. `chartOfAccounts`
```javascript
{
  "accountName": "Cash",
  "accountType": "Asset",
  "balance": 1500.00
}
```

#### 2. `journalEntries`
```javascript
{
  "date": "2024-01-15T10:30:00Z",
  "naturalLanguageInput": "Bought office supplies for $150",
  "narration": "Purchase of office supplies",
  "entries": [
    {
      "account": "Office Supplies",
      "debit": 150.00,
      "credit": 0
    },
    {
      "account": "Cash",
      "debit": 0,
      "credit": 150.00
    }
  ],
  "timestamp": "2024-01-15T10:30:00Z"
}
```

### Data Flow

1. **Transaction Input**: User enters natural language description
2. **AI Processing**: Backend processes text and creates journal entry
3. **Database Storage**: Entry saved to `journalEntries` collection
4. **Balance Updates**: Account balances updated in `chartOfAccounts`
5. **Report Generation**: Financial reports calculated from current balances
6. **Frontend Display**: Updated data displayed across all components

## Accounting Principles Implementation

### Double-Entry Bookkeeping
- Every transaction affects at least two accounts
- Total debits must equal total credits
- Automatic validation ensures accounting equation balance

### Account Types and Normal Balances
- **Assets**: Normal debit balance, increase with debits
- **Liabilities**: Normal credit balance, increase with credits
- **Equity**: Normal credit balance, increase with credits
- **Revenue**: Normal credit balance, increase with credits
- **Expenses**: Normal debit balance, increase with debits

### Financial Statement Generation

#### Trial Balance
- Lists all accounts with their debit/credit balances
- Verifies that total debits equal total credits
- Foundation for other financial statements

#### Income Statement
- Revenue accounts (credit balances)
- Expense accounts (debit balances)
- Net Income = Total Revenue - Total Expenses

#### Balance Sheet
- Assets = Liabilities + Equity
- Includes net income as part of equity
- Must balance according to accounting equation

## Security Considerations

### API Security
- CORS configuration for cross-origin requests
- Input validation and sanitization
- Error handling without exposing sensitive information

### Data Protection
- Environment variables for sensitive configuration
- API key management through .env files
- No hardcoded credentials in source code

### Input Validation
- Transaction text length limits
- Amount validation and formatting
- Account name verification against chart of accounts

## Performance Optimization

### Backend
- Efficient MongoDB queries with proper indexing
- Batch operations for balance updates
- Connection pooling for database operations

### Frontend
- Component-level state management
- Efficient re-rendering with React hooks
- Lazy loading for large datasets
- Responsive design for mobile performance

### AI Processing
- Timeout handling for API calls
- Fallback processing for AI failures
- Caching of frequently used account mappings

## Testing Strategy

### Backend Testing
- API endpoint testing with `test_api.py`
- Database operation validation
- AI processing verification
- Error handling scenarios

### Frontend Testing
- Component rendering tests
- User interaction testing
- API integration testing
- Responsive design validation

### Integration Testing
- End-to-end transaction flow
- Report generation accuracy
- Real-time update verification
- Cross-browser compatibility

## Deployment Considerations

### Development Environment
- Local MongoDB instance
- Flask development server
- React development server with hot reload

### Production Deployment
- MongoDB Atlas for cloud database
- Production Flask server (Gunicorn/uWSGI)
- React build optimization
- Environment-specific configuration

### Monitoring and Logging
- API request/response logging
- Error tracking and reporting
- Performance monitoring
- Database query optimization

## Future Enhancements

### Planned Features
1. **Multi-user Support**: User authentication and data isolation
2. **Advanced Reporting**: Cash flow statements, financial ratios
3. **Data Export**: PDF/Excel export functionality
4. **Audit Trail**: Complete transaction history tracking
5. **Integration**: Bank account synchronization
6. **Mobile App**: Native mobile application
7. **Advanced AI**: More sophisticated transaction categorization

### Technical Improvements
1. **Caching**: Redis for improved performance
2. **Testing**: Comprehensive test suite
3. **Documentation**: API documentation with Swagger
4. **Monitoring**: Application performance monitoring
5. **Security**: Enhanced authentication and authorization
