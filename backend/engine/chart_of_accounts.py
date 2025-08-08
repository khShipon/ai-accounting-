"""
Chart of Accounts for AI Accounting System
Defines the standard list of accounts with their types and initial balances
"""

DEFAULT_CHART_OF_ACCOUNTS = [
    # ASSETS
    {"accountName": "Cash", "accountType": "Asset", "balance": 0.0},
    {"accountName": "Bank Account", "accountType": "Asset", "balance": 0.0},
    {"accountName": "Accounts Receivable", "accountType": "Asset", "balance": 0.0},
    {"accountName": "Inventory", "accountType": "Asset", "balance": 0.0},
    {"accountName": "Office Supplies", "accountType": "Asset", "balance": 0.0},
    {"accountName": "Prepaid Rent", "accountType": "Asset", "balance": 0.0},
    {"accountName": "Equipment", "accountType": "Asset", "balance": 0.0},
    {"accountName": "Office Equipment", "accountType": "Asset", "balance": 0.0},
    {"accountName": "Computer Equipment", "accountType": "Asset", "balance": 0.0},
    {"accountName": "Furniture", "accountType": "Asset", "balance": 0.0},
    {"accountName": "Vehicle", "accountType": "Asset", "balance": 0.0},
    
    # LIABILITIES
    {"accountName": "Accounts Payable", "accountType": "Liability", "balance": 0.0},
    {"accountName": "Credit Card Payable", "accountType": "Liability", "balance": 0.0},
    {"accountName": "Bank Loan", "accountType": "Liability", "balance": 0.0},
    {"accountName": "Accrued Expenses", "accountType": "Liability", "balance": 0.0},
    {"accountName": "Taxes Payable", "accountType": "Liability", "balance": 0.0},
    {"accountName": "Salary Payable", "accountType": "Liability", "balance": 0.0},
    
    # EQUITY
    {"accountName": "Owner's Equity", "accountType": "Equity", "balance": 0.0},
    {"accountName": "Retained Earnings", "accountType": "Equity", "balance": 0.0},
    {"accountName": "Capital", "accountType": "Equity", "balance": 0.0},
    
    # REVENUE
    {"accountName": "Sales Revenue", "accountType": "Revenue", "balance": 0.0},
    {"accountName": "Service Revenue", "accountType": "Revenue", "balance": 0.0},
    {"accountName": "Consulting Revenue", "accountType": "Revenue", "balance": 0.0},
    {"accountName": "Interest Income", "accountType": "Revenue", "balance": 0.0},
    {"accountName": "Other Income", "accountType": "Revenue", "balance": 0.0},
    
    # EXPENSES
    {"accountName": "Rent Expense", "accountType": "Expense", "balance": 0.0},
    {"accountName": "Salary Expense", "accountType": "Expense", "balance": 0.0},
    {"accountName": "Office Supplies Expense", "accountType": "Expense", "balance": 0.0},
    {"accountName": "Utilities Expense", "accountType": "Expense", "balance": 0.0},
    {"accountName": "Internet Expense", "accountType": "Expense", "balance": 0.0},
    {"accountName": "Phone Expense", "accountType": "Expense", "balance": 0.0},
    {"accountName": "Travel Expense", "accountType": "Expense", "balance": 0.0},
    {"accountName": "Fuel Expense", "accountType": "Expense", "balance": 0.0},
    {"accountName": "Maintenance Expense", "accountType": "Expense", "balance": 0.0},
    {"accountName": "Insurance Expense", "accountType": "Expense", "balance": 0.0},
    {"accountName": "Marketing Expense", "accountType": "Expense", "balance": 0.0},
    {"accountName": "Advertising Expense", "accountType": "Expense", "balance": 0.0},
    {"accountName": "Professional Fees", "accountType": "Expense", "balance": 0.0},
    {"accountName": "Bank Charges", "accountType": "Expense", "balance": 0.0},
    {"accountName": "Interest Expense", "accountType": "Expense", "balance": 0.0},
    {"accountName": "Depreciation Expense", "accountType": "Expense", "balance": 0.0},
    {"accountName": "Miscellaneous Expense", "accountType": "Expense", "balance": 0.0}
]

def get_account_by_name(account_name, chart_of_accounts=None):
    """
    Find an account by name in the chart of accounts
    """
    if chart_of_accounts is None:
        chart_of_accounts = DEFAULT_CHART_OF_ACCOUNTS
    
    for account in chart_of_accounts:
        if account["accountName"].lower() == account_name.lower():
            return account
    return None

def get_accounts_by_type(account_type, chart_of_accounts=None):
    """
    Get all accounts of a specific type
    """
    if chart_of_accounts is None:
        chart_of_accounts = DEFAULT_CHART_OF_ACCOUNTS
    
    return [account for account in chart_of_accounts if account["accountType"] == account_type]
