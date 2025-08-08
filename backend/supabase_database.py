"""
Supabase database operations for AI Accounting System
Replaces MongoDB with Supabase PostgreSQL
"""

import os
from datetime import datetime
from dotenv import load_dotenv
from supabase_config import get_supabase_client
from engine.chart_of_accounts import DEFAULT_CHART_OF_ACCOUNTS

load_dotenv()

# Get Supabase client
supabase = get_supabase_client()

# Fallback to in-memory storage if Supabase is not available
in_memory_accounts = []
in_memory_journal = []
in_memory_institution_settings = None
in_memory_bank_accounts = []
in_memory_bank_transactions = []
in_memory_reconciliation_records = []
in_memory_expenses = []
use_memory_storage = False

def connect_to_db():
    """Test connection to Supabase and initialize tables"""
    global use_memory_storage
    try:
        # Test connection by trying to fetch from a table
        result = supabase.table('chart_of_accounts').select('*').limit(1).execute()
        print("Connected to Supabase successfully")
        
        # Initialize chart of accounts if empty
        initialize_chart_of_accounts()
        return True
    except Exception as e:
        print(f"Failed to connect to Supabase: {e}")
        print("Using in-memory storage for demonstration")
        use_memory_storage = True
        initialize_in_memory_storage()
        return True

def initialize_in_memory_storage():
    """Initialize in-memory storage when Supabase is not available"""
    global in_memory_accounts, in_memory_journal, in_memory_institution_settings, in_memory_expenses
    in_memory_accounts = DEFAULT_CHART_OF_ACCOUNTS.copy()
    in_memory_journal = []
    in_memory_expenses = []
    in_memory_institution_settings = {
        'institutionName': 'AI Accounting Guru',
        'address': '123 Business Street',
        'phone': '+1 (555) 123-4567',
        'website': 'www.aiaccountingguru.com',
        'city': 'Business City',
        'state': 'BC',
        'zipCode': '12345',
        'country': 'USA',
        'hasPassword': False,
        'adminPassword': ''
    }
    print(f"In-memory storage initialized with {len(in_memory_accounts)} accounts")

def initialize_chart_of_accounts():
    """Initialize chart of accounts if table is empty"""
    try:
        # Check if chart of accounts exists and is empty
        result = supabase.table('chart_of_accounts').select('*').limit(1).execute()
        
        if not result.data:
            # Insert default chart of accounts
            accounts_to_insert = []
            for account in DEFAULT_CHART_OF_ACCOUNTS:
                accounts_to_insert.append({
                    'account_name': account['accountName'],
                    'account_type': account['accountType'],
                    'balance': account.get('balance', 0),
                    'created_at': datetime.now().isoformat()
                })
            
            supabase.table('chart_of_accounts').insert(accounts_to_insert).execute()
            print("Chart of accounts initialized in Supabase")
    except Exception as e:
        print(f"Error initializing chart of accounts: {e}")

def get_chart_of_accounts():
    """Fetch all accounts from chart of accounts"""
    global use_memory_storage, in_memory_accounts

    if use_memory_storage:
        return in_memory_accounts.copy()

    try:
        result = supabase.table('chart_of_accounts').select('*').execute()
        accounts = []
        for row in result.data:
            accounts.append({
                'accountName': row['account_name'],
                'accountType': row['account_type'],
                'balance': row.get('balance', 0)
            })
        return accounts
    except Exception as e:
        print(f"Error fetching chart of accounts: {e}")
        return []

def insert_journal_entry(entry_data):
    """Insert a new journal entry"""
    global use_memory_storage, in_memory_journal

    try:
        entry_data["timestamp"] = datetime.now().isoformat()

        if use_memory_storage:
            in_memory_journal.append(entry_data.copy())
            update_account_balances(entry_data["entries"])
            return {"success": True, "id": f"mem_{len(in_memory_journal)}"}
        else:
            # Insert journal entry
            journal_entry = {
                'date': entry_data.get('date'),
                'description': entry_data.get('description'),
                'entries': entry_data.get('entries'),
                'type': entry_data.get('type', 'ai'),
                'timestamp': entry_data['timestamp']
            }
            
            result = supabase.table('journal_entries').insert(journal_entry).execute()
            
            # Update account balances
            update_account_balances(entry_data["entries"])
            
            return {"success": True, "id": result.data[0]['id']}
    except Exception as e:
        print(f"Error inserting journal entry: {e}")
        return {"success": False, "error": str(e)}

def update_account_balances(entries):
    """Update account balances after a journal entry"""
    global use_memory_storage, in_memory_accounts

    try:
        for entry in entries:
            account_name = entry["account"]
            debit_amount = float(entry.get("debit", 0))
            credit_amount = float(entry.get("credit", 0))

            if use_memory_storage:
                # Update in-memory accounts
                for account in in_memory_accounts:
                    if account["accountName"] == account_name:
                        current_balance = float(account.get("balance", 0))
                        account_type = account.get("accountType")

                        if account_type in ["Asset", "Expense"]:
                            new_balance = current_balance + debit_amount - credit_amount
                        else:  # Liability, Equity, Revenue
                            new_balance = current_balance + credit_amount - debit_amount

                        account["balance"] = new_balance
                        break
            else:
                # Get current account info
                result = supabase.table('chart_of_accounts').select('*').eq('account_name', account_name).execute()
                
                if result.data:
                    account = result.data[0]
                    current_balance = float(account.get("balance", 0))
                    account_type = account.get("account_type")

                    if account_type in ["Asset", "Expense"]:
                        new_balance = current_balance + debit_amount - credit_amount
                    else:  # Liability, Equity, Revenue
                        new_balance = current_balance + credit_amount - debit_amount

                    # Update the balance
                    supabase.table('chart_of_accounts').update({
                        'balance': new_balance
                    }).eq('account_name', account_name).execute()

    except Exception as e:
        print(f"Error updating account balances: {e}")

def get_all_journal_entries():
    """Fetch all journal entries"""
    global use_memory_storage, in_memory_journal

    if use_memory_storage:
        return sorted(in_memory_journal, key=lambda x: x.get("timestamp", datetime.now().isoformat()), reverse=True)

    try:
        result = supabase.table('journal_entries').select('*').order('timestamp', desc=True).execute()
        return result.data
    except Exception as e:
        print(f"Error fetching journal entries: {e}")
        return []

def get_trial_balance():
    """Generate trial balance from current account balances"""
    global use_memory_storage, in_memory_accounts

    try:
        if use_memory_storage:
            accounts = in_memory_accounts.copy()
        else:
            result = supabase.table('chart_of_accounts').select('*').execute()
            accounts = []
            for row in result.data:
                accounts.append({
                    'accountName': row['account_name'],
                    'accountType': row['account_type'],
                    'balance': row.get('balance', 0)
                })
        
        trial_balance = []
        total_debits = 0
        total_credits = 0
        
        for account in accounts:
            balance = account.get("balance", 0)
            account_type = account.get("accountType")
            
            if balance != 0:
                if account_type in ["Asset", "Expense"]:
                    if balance > 0:
                        trial_balance.append({
                            "account": account["accountName"],
                            "accountType": account_type,
                            "debit": balance,
                            "credit": 0
                        })
                        total_debits += balance
                    else:
                        trial_balance.append({
                            "account": account["accountName"],
                            "accountType": account_type,
                            "debit": 0,
                            "credit": abs(balance)
                        })
                        total_credits += abs(balance)
                else:
                    if balance > 0:
                        trial_balance.append({
                            "account": account["accountName"],
                            "accountType": account_type,
                            "debit": 0,
                            "credit": balance
                        })
                        total_credits += balance
                    else:
                        trial_balance.append({
                            "account": account["accountName"],
                            "accountType": account_type,
                            "debit": abs(balance),
                            "credit": 0
                        })
                        total_debits += abs(balance)
        
        return {
            "accounts": trial_balance,
            "totalDebits": total_debits,
            "totalCredits": total_credits
        }
    except Exception as e:
        print(f"Error generating trial balance: {e}")
        return {"accounts": [], "totalDebits": 0, "totalCredits": 0}

def get_income_statement():
    """Generate income statement"""
    global use_memory_storage, in_memory_accounts

    try:
        if use_memory_storage:
            accounts = in_memory_accounts.copy()
        else:
            result = supabase.table('chart_of_accounts').select('*').execute()
            accounts = []
            for row in result.data:
                accounts.append({
                    'accountName': row['account_name'],
                    'accountType': row['account_type'],
                    'balance': row.get('balance', 0)
                })
        
        revenues = []
        expenses = []
        total_revenue = 0
        total_expenses = 0
        
        for account in accounts:
            balance = account.get("balance", 0)
            account_type = account.get("accountType")
            
            if account_type == "Revenue" and balance != 0:
                revenues.append({
                    "account": account["accountName"],
                    "amount": balance
                })
                total_revenue += balance
            elif account_type == "Expense" and balance != 0:
                expenses.append({
                    "account": account["accountName"],
                    "amount": balance
                })
                total_expenses += balance
        
        net_income = total_revenue - total_expenses
        
        return {
            "revenues": revenues,
            "expenses": expenses,
            "totalRevenue": total_revenue,
            "totalExpenses": total_expenses,
            "netIncome": net_income
        }
    except Exception as e:
        print(f"Error generating income statement: {e}")
        return {"revenues": [], "expenses": [], "totalRevenue": 0, "totalExpenses": 0, "netIncome": 0}

def get_balance_sheet():
    """Generate balance sheet"""
    global use_memory_storage, in_memory_accounts

    try:
        if use_memory_storage:
            accounts = in_memory_accounts.copy()
        else:
            result = supabase.table('chart_of_accounts').select('*').execute()
            accounts = []
            for row in result.data:
                accounts.append({
                    'accountName': row['account_name'],
                    'accountType': row['account_type'],
                    'balance': row.get('balance', 0)
                })
        
        assets = []
        liabilities = []
        equity = []
        total_assets = 0
        total_liabilities = 0
        total_equity = 0
        
        for account in accounts:
            balance = account.get("balance", 0)
            account_type = account.get("accountType")
            
            if balance != 0:
                if account_type == "Asset":
                    assets.append({
                        "account": account["accountName"],
                        "amount": balance
                    })
                    total_assets += balance
                elif account_type == "Liability":
                    liabilities.append({
                        "account": account["accountName"],
                        "amount": balance
                    })
                    total_liabilities += balance
                elif account_type == "Equity":
                    equity.append({
                        "account": account["accountName"],
                        "amount": balance
                    })
                    total_equity += balance
        
        # Add net income to equity
        income_statement = get_income_statement()
        net_income = income_statement["netIncome"]
        if net_income != 0:
            equity.append({
                "account": "Net Income",
                "amount": net_income
            })
            total_equity += net_income
        
        return {
            "assets": assets,
            "liabilities": liabilities,
            "equity": equity,
            "totalAssets": total_assets,
            "totalLiabilities": total_liabilities,
            "totalEquity": total_equity
        }
    except Exception as e:
        print(f"Error generating balance sheet: {e}")
        return {"assets": [], "liabilities": [], "equity": [], "totalAssets": 0, "totalLiabilities": 0, "totalEquity": 0}

# Institution Settings Functions
def get_institution_settings():
    """Get current institution settings"""
    global use_memory_storage, in_memory_institution_settings
    
    try:
        if use_memory_storage:
            if in_memory_institution_settings is None:
                in_memory_institution_settings = {
                    'institutionName': 'AI Accounting Guru',
                    'address': '123 Business Street',
                    'phone': '+1 (555) 123-4567',
                    'website': 'www.aiaccountingguru.com',
                    'city': 'Business City',
                    'state': 'BC',
                    'zipCode': '12345',
                    'country': 'USA',
                    'hasPassword': False,
                    'adminPassword': '',
                    'isFirstSetup': True
                }
            return in_memory_institution_settings

        result = supabase.table('institution_settings').select('*').order('created_at', desc=True).limit(1).execute()

        if result.data:
            settings = result.data[0]
            return {
                'institutionName': settings.get('institution_name', ''),
                'address': settings.get('address', ''),
                'phone': settings.get('phone', ''),
                'website': settings.get('website', ''),
                'city': settings.get('city', ''),
                'state': settings.get('state', ''),
                'zipCode': settings.get('zip_code', ''),
                'country': settings.get('country', ''),
                'hasPassword': bool(settings.get('admin_password')),
                'isFirstSetup': False
            }
        else:
            return {
                'institutionName': 'AI Accounting Guru',
                'address': '123 Business Street',
                'phone': '+1 (555) 123-4567',
                'website': 'www.aiaccountingguru.com',
                'city': 'Business City',
                'state': 'BC',
                'zipCode': '12345',
                'country': 'USA',
                'hasPassword': False,
                'isFirstSetup': True
            }

    except Exception as e:
        print(f"Error getting institution settings: {e}")
        return {
            'institutionName': 'AI Accounting Guru',
            'address': '123 Business Street',
            'phone': '+1 (555) 123-4567',
            'website': 'www.aiaccountingguru.com',
            'city': 'Business City',
            'state': 'BC',
            'zipCode': '12345',
            'country': 'USA',
            'hasPassword': False,
            'isFirstSetup': True
        }

def update_institution_settings(settings_data):
    """Update institution settings"""
    global use_memory_storage, in_memory_institution_settings
    
    try:
        if use_memory_storage:
            in_memory_institution_settings = {
                'institutionName': settings_data.get('institutionName', ''),
                'address': settings_data.get('address', ''),
                'phone': settings_data.get('phone', ''),
                'website': settings_data.get('website', ''),
                'city': settings_data.get('city', ''),
                'state': settings_data.get('state', ''),
                'zipCode': settings_data.get('zipCode', ''),
                'country': settings_data.get('country', ''),
                'hasPassword': bool(settings_data.get('adminPassword', '')),
                'adminPassword': settings_data.get('adminPassword', ''),
                'isFirstSetup': False
            }
            return True

        settings_doc = {
            'institution_name': settings_data.get('institutionName', ''),
            'address': settings_data.get('address', ''),
            'phone': settings_data.get('phone', ''),
            'website': settings_data.get('website', ''),
            'city': settings_data.get('city', ''),
            'state': settings_data.get('state', ''),
            'zip_code': settings_data.get('zipCode', ''),
            'country': settings_data.get('country', ''),
            'admin_password': settings_data.get('adminPassword', ''),
            'created_at': datetime.now().isoformat(),
            'is_first_setup': False
        }

        supabase.table('institution_settings').insert(settings_doc).execute()
        return True

    except Exception as e:
        print(f"Error updating institution settings: {e}")
        return False

def verify_admin_password(password):
    """Verify admin password"""
    global use_memory_storage, in_memory_institution_settings
    
    try:
        if use_memory_storage:
            if in_memory_institution_settings and in_memory_institution_settings.get('isFirstSetup', True):
                return True
            if in_memory_institution_settings and in_memory_institution_settings.get('adminPassword'):
                return in_memory_institution_settings.get('adminPassword') == password
            else:
                return True

        result = supabase.table('institution_settings').select('*').order('created_at', desc=True).limit(1).execute()
        
        if result.data:
            settings = result.data[0]
            if settings.get('is_first_setup', True):
                return True
            return settings.get('admin_password') == password
        else:
            return True

    except Exception as e:
        print(f"Error verifying admin password: {e}")
        return False

# Bank Feeds & Reconciliation Functions (using in-memory for now)
def add_bank_account(bank_data):
    """Add a new bank account"""
    global use_memory_storage, in_memory_bank_accounts
    
    try:
        if use_memory_storage:
            bank_data["id"] = f"bank_{len(in_memory_bank_accounts) + 1}"
            bank_data["created_at"] = datetime.now().isoformat()
            in_memory_bank_accounts.append(bank_data)
            return {"success": True, "id": bank_data["id"]}
        else:
            bank_data["created_at"] = datetime.now().isoformat()
            result = supabase.table('bank_accounts').insert(bank_data).execute()
            return {"success": True, "id": result.data[0]['id']}
    except Exception as e:
        print(f"Error adding bank account: {e}")
        return {"success": False, "error": str(e)}

def get_bank_accounts():
    """Get all bank accounts"""
    global use_memory_storage, in_memory_bank_accounts
    
    try:
        if use_memory_storage:
            return in_memory_bank_accounts
        else:
            result = supabase.table('bank_accounts').select('*').execute()
            return result.data
    except Exception as e:
        print(f"Error fetching bank accounts: {e}")
        return []

def add_bank_transaction(transaction_data):
    """Add a new bank transaction"""
    global use_memory_storage, in_memory_bank_transactions
    
    try:
        if use_memory_storage:
            transaction_data["id"] = f"txn_{len(in_memory_bank_transactions) + 1}"
            transaction_data["created_at"] = datetime.now().isoformat()
            in_memory_bank_transactions.append(transaction_data)
            return {"success": True, "id": transaction_data["id"]}
        else:
            transaction_data["created_at"] = datetime.now().isoformat()
            result = supabase.table('bank_transactions').insert(transaction_data).execute()
            return {"success": True, "id": result.data[0]['id']}
    except Exception as e:
        print(f"Error adding bank transaction: {e}")
        return {"success": False, "error": str(e)}

def get_bank_transactions(account_id=None, start_date=None, end_date=None):
    """Get bank transactions with optional filtering"""
    global use_memory_storage, in_memory_bank_transactions
    
    try:
        if use_memory_storage:
            transactions = in_memory_bank_transactions.copy()
        else:
            query = supabase.table('bank_transactions').select('*')
            if account_id:
                query = query.eq('account_id', account_id)
            if start_date:
                query = query.gte('date', start_date)
            if end_date:
                query = query.lte('date', end_date)
            result = query.order('date', desc=True).execute()
            return result.data
        
        # Apply filters for in-memory storage
        if account_id:
            transactions = [t for t in transactions if t.get("account_id") == account_id]
        if start_date:
            transactions = [t for t in transactions if t.get("date") >= start_date]
        if end_date:
            transactions = [t for t in transactions if t.get("date") <= end_date]
        
        transactions.sort(key=lambda x: x.get("date", ""), reverse=True)
        return transactions
    except Exception as e:
        print(f"Error fetching bank transactions: {e}")
        return []

def update_transaction_category(transaction_id, category, confidence=0.0):
    """Update transaction category and confidence score"""
    global use_memory_storage, in_memory_bank_transactions
    
    try:
        if use_memory_storage:
            for transaction in in_memory_bank_transactions:
                if transaction.get("id") == transaction_id:
                    transaction["category"] = category
                    transaction["category_confidence"] = confidence
                    return {"success": True}
            return {"success": False, "error": "Transaction not found"}
        else:
            result = supabase.table('bank_transactions').update({
                "category": category,
                "category_confidence": confidence
            }).eq('id', transaction_id).execute()
            
            if result.data:
                return {"success": True}
            else:
                return {"success": False, "error": "Transaction not found"}
    except Exception as e:
        print(f"Error updating transaction category: {e}")
        return {"success": False, "error": str(e)}

def add_reconciliation_record(reconciliation_data):
    """Add a new reconciliation record"""
    global use_memory_storage, in_memory_reconciliation_records
    
    try:
        if use_memory_storage:
            reconciliation_data["id"] = f"rec_{len(in_memory_reconciliation_records) + 1}"
            reconciliation_data["created_at"] = datetime.now().isoformat()
            in_memory_reconciliation_records.append(reconciliation_data)
            return {"success": True, "id": reconciliation_data["id"]}
        else:
            reconciliation_data["created_at"] = datetime.now().isoformat()
            result = supabase.table('reconciliation_records').insert(reconciliation_data).execute()
            return {"success": True, "id": result.data[0]['id']}
    except Exception as e:
        print(f"Error adding reconciliation record: {e}")
        return {"success": False, "error": str(e)}

def get_reconciliation_records(account_id=None):
    """Get reconciliation records"""
    global use_memory_storage, in_memory_reconciliation_records
    
    try:
        if use_memory_storage:
            records = in_memory_reconciliation_records.copy()
        else:
            query = supabase.table('reconciliation_records').select('*')
            if account_id:
                query = query.eq('account_id', account_id)
            result = query.order('created_at', desc=True).execute()
            return result.data
        
        if account_id:
            records = [r for r in records if r.get("account_id") == account_id]
        
        records.sort(key=lambda x: x.get("created_at", ""), reverse=True)
        return records
    except Exception as e:
        print(f"Error fetching reconciliation records: {e}")
        return []

def get_unreconciled_transactions(account_id, statement_date):
    """Get unreconciled transactions for an account up to a statement date"""
    global use_memory_storage, in_memory_bank_transactions
    
    try:
        if use_memory_storage:
            transactions = in_memory_bank_transactions.copy()
        else:
            result = supabase.table('bank_transactions').select('*').eq('account_id', account_id).lte('date', statement_date).eq('reconciled', False).order('date').execute()
            return result.data
        
        unreconciled = [
            t for t in transactions
            if t.get("account_id") == account_id
            and not t.get("reconciled", False)
            and t.get("date") <= statement_date
        ]
        
        unreconciled.sort(key=lambda x: x.get("date", ""))
        return unreconciled
    except Exception as e:
        print(f"Error fetching unreconciled transactions: {e}")
        return []

def mark_transaction_as_reconciled(transaction_id):
    """Mark a transaction as reconciled"""
    global use_memory_storage, in_memory_bank_transactions
    
    try:
        if use_memory_storage:
            for transaction in in_memory_bank_transactions:
                if transaction.get("id") == transaction_id:
                    transaction["reconciled"] = True
                    transaction["reconciled_at"] = datetime.now().isoformat()
                    return {"success": True}
            return {"success": False, "error": "Transaction not found"}
        else:
            result = supabase.table('bank_transactions').update({
                "reconciled": True,
                "reconciled_at": datetime.now().isoformat()
            }).eq('id', transaction_id).execute()
            
            if result.data:
                return {"success": True}
            else:
                return {"success": False, "error": "Transaction not found"}
    except Exception as e:
        print(f"Error marking transaction as reconciled: {e}")
        return {"success": False, "error": str(e)}

def detect_anomalies(transactions, threshold=1000.0):
    """Detect anomalies in transactions based on amount thresholds"""
    anomalies = []
    
    for transaction in transactions:
        amount = abs(transaction.get("amount", 0))
        if amount > threshold:
            anomalies.append({
                "transaction_id": transaction.get("id"),
                "amount": amount,
                "description": transaction.get("description", ""),
                "reason": f"Amount exceeds threshold of {threshold}"
            })
    
    return anomalies

# Expense Management Functions
def add_expense(expense_data):
    """Add a new expense"""
    global use_memory_storage, in_memory_expenses
    
    try:
        if use_memory_storage:
            expense_data["id"] = f"exp_{len(in_memory_expenses) + 1}"
            expense_data["created_at"] = datetime.now().isoformat()
            in_memory_expenses.append(expense_data)
            return {"success": True, "id": expense_data["id"]}
        else:
            expense_data["created_at"] = datetime.now().isoformat()
            result = supabase.table('expenses').insert(expense_data).execute()
            return {"success": True, "id": result.data[0]['id']}
    except Exception as e:
        print(f"Error adding expense: {e}")
        return {"success": False, "error": str(e)}

def get_expenses(user_id=None, start_date=None, end_date=None):
    """Get expenses with optional filtering"""
    global use_memory_storage, in_memory_expenses
    
    try:
        if use_memory_storage:
            expenses = in_memory_expenses.copy()
        else:
            query = supabase.table('expenses').select('*')
            if user_id:
                query = query.eq('user_id', user_id)
            if start_date:
                query = query.gte('date', start_date)
            if end_date:
                query = query.lte('date', end_date)
            result = query.order('date', desc=True).execute()
            return result.data
        
        # Apply filters for in-memory storage
        if user_id:
            expenses = [e for e in expenses if e.get("user_id") == user_id]
        if start_date:
            expenses = [e for e in expenses if e.get("date") >= start_date]
        if end_date:
            expenses = [e for e in expenses if e.get("date") <= end_date]
        
        expenses.sort(key=lambda x: x.get("date", ""), reverse=True)
        return expenses
    except Exception as e:
        print(f"Error fetching expenses: {e}")
        return []

def update_expense(expense_id, update_data):
    """Update an expense"""
    global use_memory_storage, in_memory_expenses
    
    try:
        if use_memory_storage:
            for expense in in_memory_expenses:
                if expense.get("id") == expense_id:
                    expense.update(update_data)
                    return {"success": True}
            return {"success": False, "error": "Expense not found"}
        else:
            result = supabase.table('expenses').update(update_data).eq('id', expense_id).execute()
            if result.data:
                return {"success": True}
            else:
                return {"success": False, "error": "Expense not found"}
    except Exception as e:
        print(f"Error updating expense: {e}")
        return {"success": False, "error": str(e)}

def delete_expense(expense_id):
    """Delete an expense"""
    global use_memory_storage, in_memory_expenses
    
    try:
        if use_memory_storage:
            global in_memory_expenses
            in_memory_expenses = [e for e in in_memory_expenses if e.get("id") != expense_id]
            return {"success": True}
        else:
            result = supabase.table('expenses').delete().eq('id', expense_id).execute()
            if result.data:
                return {"success": True}
            else:
                return {"success": False, "error": "Expense not found"}
    except Exception as e:
        print(f"Error deleting expense: {e}")
        return {"success": False, "error": str(e)}

def get_expense_summary(user_id=None, start_date=None, end_date=None):
    """Get expense summary with category breakdown"""
    global use_memory_storage, in_memory_expenses
    
    try:
        if use_memory_storage:
            expenses = in_memory_expenses.copy()
        else:
            query = supabase.table('expenses').select('*')
            if user_id:
                query = query.eq('user_id', user_id)
            if start_date:
                query = query.gte('date', start_date)
            if end_date:
                query = query.lte('date', end_date)
            result = query.execute()
            expenses = result.data
        
        # Apply filters for in-memory storage
        if use_memory_storage:
            if user_id:
                expenses = [e for e in expenses if e.get("user_id") == user_id]
            if start_date:
                expenses = [e for e in expenses if e.get("date") >= start_date]
            if end_date:
                expenses = [e for e in expenses if e.get("date") <= end_date]
        
        # Calculate summary
        total_amount = sum(e.get("amount", 0) for e in expenses)
        category_breakdown = {}
        
        for expense in expenses:
            category = expense.get("category", "Uncategorized")
            amount = expense.get("amount", 0)
            if category in category_breakdown:
                category_breakdown[category] += amount
            else:
                category_breakdown[category] = amount
        
        return {
            "total_amount": total_amount,
            "category_breakdown": category_breakdown,
            "expense_count": len(expenses)
        }
    except Exception as e:
        print(f"Error generating expense summary: {e}")
        return {"total_amount": 0, "category_breakdown": {}, "expense_count": 0}