"""
Main Flask Application for AI Accounting System
Provides REST API endpoints for the frontend
"""

from flask import Flask, request, jsonify, send_file, make_response
from flask_cors import CORS
import os
from datetime import datetime
from dotenv import load_dotenv
from pdf_service import pdf_generator
from ocr_service import process_receipt_image

# Import our modules - using Supabase instead of MongoDB
from supabase_database import (
    connect_to_db, get_chart_of_accounts, insert_journal_entry,
    get_all_journal_entries, get_trial_balance, get_income_statement, get_balance_sheet,
    get_institution_settings, update_institution_settings, verify_admin_password,
    add_bank_account, get_bank_accounts, add_bank_transaction, get_bank_transactions,
    update_transaction_category, add_reconciliation_record, get_reconciliation_records,
    get_unreconciled_transactions, mark_transaction_as_reconciled, detect_anomalies,
    add_expense, get_expenses, update_expense, delete_expense, get_expense_summary
)
from engine.processor import process_transaction
from ai_service import ai_service

load_dotenv()

# Initialize Flask app
app = Flask(__name__)

# Enable CORS for all routes
CORS(app, origins=["http://localhost:3000"])

# Connect to database on startup
def initialize_database():
    """Initialize database connection"""
    if not connect_to_db():
        print("Warning: Could not connect to database")

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({"status": "healthy", "message": "AI Accounting API is running"})

@app.route('/api/transactions', methods=['POST'])
def process_new_transaction():
    """Process a new transaction from natural language input"""
    try:
        data = request.get_json()
        
        if not data or 'text' not in data:
            return jsonify({
                "success": False,
                "error": "Missing 'text' field in request"
            }), 400
        
        text_input = data['text'].strip()
        if not text_input:
            return jsonify({
                "success": False,
                "error": "Transaction text cannot be empty"
            }), 400
        
        # Get chart of accounts
        chart_of_accounts = get_chart_of_accounts()
        if not chart_of_accounts:
            return jsonify({
                "success": False,
                "error": "Chart of accounts not available"
            }), 500
        
        # Process the transaction with AI
        result = process_transaction(text_input, chart_of_accounts)
        
        if not result.get("success"):
            return jsonify(result), 400
        
        # Insert into database
        db_result = insert_journal_entry(result)
        
        if not db_result.get("success"):
            return jsonify({
                "success": False,
                "error": "Failed to save transaction to database"
            }), 500
        
        return jsonify({
            "success": True,
            "message": "Transaction processed successfully",
            "transaction": result
        })
        
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Server error: {str(e)}"
        }), 500

@app.route('/api/manual-journal', methods=['POST'])
def add_manual_journal():
    """Add a manual journal entry"""
    try:
        data = request.get_json()

        # Validate required fields
        required_fields = ['description', 'entries']
        for field in required_fields:
            if field not in data:
                return jsonify({
                    "success": False,
                    "error": f"Missing required field: {field}"
                }), 400

        entries = data.get('entries', [])
        if len(entries) < 2:
            return jsonify({
                "success": False,
                "error": "At least 2 journal entries are required"
            }), 400

        # Validate entries
        total_debits = 0
        total_credits = 0

        for entry in entries:
            if not all(key in entry for key in ['account', 'debit', 'credit']):
                return jsonify({
                    "success": False,
                    "error": "Each entry must have account, debit, and credit fields"
                }), 400

            try:
                debit = float(entry.get('debit', 0))
                credit = float(entry.get('credit', 0))

                if debit < 0 or credit < 0:
                    return jsonify({
                        "success": False,
                        "error": "Debit and credit amounts must be non-negative"
                    }), 400

                if debit > 0 and credit > 0:
                    return jsonify({
                        "success": False,
                        "error": "Each entry must have either debit OR credit, not both"
                    }), 400

                if debit == 0 and credit == 0:
                    return jsonify({
                        "success": False,
                        "error": "Each entry must have either debit or credit amount"
                    }), 400

                total_debits += debit
                total_credits += credit

            except (ValueError, TypeError):
                return jsonify({
                    "success": False,
                    "error": "Invalid debit or credit amount"
                }), 400

        # Check if debits equal credits
        if abs(total_debits - total_credits) > 0.01:  # Allow for small rounding differences
            return jsonify({
                "success": False,
                "error": f"Total debits ({total_debits}) must equal total credits ({total_credits})"
            }), 400

        # Create journal entry
        journal_entry = {
            "date": data.get('date', datetime.now().isoformat()),
            "description": data.get('description'),
            "entries": entries,
            "type": "manual",
            "success": True
        }

        # Save to database
        db_result = insert_journal_entry(journal_entry)

        if not db_result.get("success"):
            return jsonify({
                "success": False,
                "error": "Failed to save journal entry to database"
            }), 500

        return jsonify({
            "success": True,
            "message": "Manual journal entry added successfully",
            "journal_entry": journal_entry
        })

    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Error adding manual journal entry: {str(e)}"
        }), 500

@app.route('/api/reports/journal', methods=['GET'])
def get_journal_report():
    """Get all journal entries"""
    try:
        entries = get_all_journal_entries()
        print(f"Journal entries fetched: {len(entries)} entries")
        print(f"Sample entry: {entries[0] if entries else 'No entries'}")
        return jsonify({
            "success": True,
            "entries": entries
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Error fetching journal entries: {str(e)}"
        }), 500

@app.route('/api/reports/trial-balance', methods=['GET'])
def get_trial_balance_report():
    """Get trial balance report"""
    try:
        trial_balance = get_trial_balance()
        return jsonify({
            "success": True,
            "trialBalance": trial_balance
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Error generating trial balance: {str(e)}"
        }), 500

@app.route('/api/reports/income-statement', methods=['GET'])
def get_income_statement_report():
    """Get income statement report"""
    try:
        income_statement = get_income_statement()
        return jsonify({
            "success": True,
            "incomeStatement": income_statement
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Error generating income statement: {str(e)}"
        }), 500

@app.route('/api/reports/balance-sheet', methods=['GET'])
def get_balance_sheet_report():
    """Get balance sheet report"""
    try:
        balance_sheet = get_balance_sheet()
        return jsonify({
            "success": True,
            "balanceSheet": balance_sheet
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Error generating balance sheet: {str(e)}"
        }), 500

@app.route('/api/reports/financial-statements', methods=['GET'])
def get_all_financial_statements():
    """Get all financial statements in one response"""
    try:
        trial_balance = get_trial_balance()
        income_statement = get_income_statement()
        balance_sheet = get_balance_sheet()
        
        return jsonify({
            "success": True,
            "trialBalance": trial_balance,
            "incomeStatement": income_statement,
            "balanceSheet": balance_sheet
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Error generating financial statements: {str(e)}"
        }), 500

@app.route('/api/chart-of-accounts', methods=['GET'])
def get_chart_of_accounts_endpoint():
    """Get chart of accounts"""
    try:
        accounts = get_chart_of_accounts()
        return jsonify({
            "success": True,
            "accounts": accounts
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Error fetching chart of accounts: {str(e)}"
        }), 500

@app.route('/api/dashboard-data', methods=['GET'])
def get_dashboard_data():
    """Get summary data for dashboard"""
    try:
        income_statement = get_income_statement()
        balance_sheet = get_balance_sheet()
        journal_entries = get_all_journal_entries()
        
        # Calculate summary metrics
        total_transactions = len(journal_entries)
        total_revenue = income_statement.get("totalRevenue", 0)
        total_expenses = income_statement.get("totalExpenses", 0)
        net_income = income_statement.get("netIncome", 0)
        total_assets = balance_sheet.get("totalAssets", 0)
        
        # Recent transactions (last 5)
        recent_transactions = journal_entries[:5] if journal_entries else []
        
        return jsonify({
            "success": True,
            "summary": {
                "totalTransactions": total_transactions,
                "totalRevenue": total_revenue,
                "totalExpenses": total_expenses,
                "netIncome": net_income,
                "totalAssets": total_assets
            },
            "recentTransactions": recent_transactions,
            "incomeData": {
                "revenue": total_revenue,
                "expenses": total_expenses,
                "netIncome": net_income
            }
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Error fetching dashboard data: {str(e)}"
        }), 500

@app.route('/api/pdf/trial-balance', methods=['POST'])
def generate_trial_balance_pdf():
    """Generate Trial Balance PDF"""
    try:
        data = request.get_json()
        report_data = data.get('reportData', {})
        institution_data = data.get('institutionData', {})
        language = data.get('language', 'en')

        # Generate PDF
        pdf_buffer = pdf_generator.generate_trial_balance_pdf(
            report_data, institution_data, language
        )

        # Create filename
        institution_name = institution_data.get('institutionName', 'Institution').replace(' ', '_')
        filename = f"{institution_name}_Trial_Balance_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"

        return send_file(
            pdf_buffer,
            as_attachment=True,
            download_name=filename,
            mimetype='application/pdf'
        )

    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Error generating PDF: {str(e)}"
        }), 500

@app.route('/api/pdf/income-statement', methods=['POST'])
def generate_income_statement_pdf():
    """Generate Income Statement PDF"""
    try:
        data = request.get_json()
        report_data = data.get('reportData', {})
        institution_data = data.get('institutionData', {})
        language = data.get('language', 'en')

        # Generate PDF
        pdf_buffer = pdf_generator.generate_income_statement_pdf(
            report_data, institution_data, language
        )

        # Create filename
        institution_name = institution_data.get('institutionName', 'Institution').replace(' ', '_')
        filename = f"{institution_name}_Income_Statement_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"

        return send_file(
            pdf_buffer,
            as_attachment=True,
            download_name=filename,
            mimetype='application/pdf'
        )

    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Error generating PDF: {str(e)}"
        }), 500

@app.route('/api/pdf/balance-sheet', methods=['POST'])
def generate_balance_sheet_pdf():
    """Generate Balance Sheet PDF"""
    try:
        data = request.get_json()
        report_data = data.get('reportData', {})
        institution_data = data.get('institutionData', {})
        language = data.get('language', 'en')

        # Generate PDF
        pdf_buffer = pdf_generator.generate_balance_sheet_pdf(
            report_data, institution_data, language
        )

        # Create filename
        institution_name = institution_data.get('institutionName', 'Institution').replace(' ', '_')
        filename = f"{institution_name}_Balance_Sheet_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"

        return send_file(
            pdf_buffer,
            as_attachment=True,
            download_name=filename,
            mimetype='application/pdf'
        )

    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Error generating PDF: {str(e)}"
        }), 500

@app.route('/api/pdf/journal', methods=['POST'])
def generate_journal_pdf():
    """Generate Journal Entries PDF"""
    try:
        data = request.get_json()
        report_data = data.get('reportData', {})
        institution_data = data.get('institutionData', {})
        language = data.get('language', 'en')

        # Generate PDF
        pdf_buffer = pdf_generator.generate_journal_pdf(report_data, institution_data, language)

        # Create filename
        institution_name = institution_data.get('institutionName', 'Institution').replace(' ', '_')
        filename = f"{institution_name}_Journal_Entries_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"

        return send_file(
            pdf_buffer,
            as_attachment=True,
            download_name=filename,
            mimetype='application/pdf'
        )

    except Exception as e:
        print(f"Error generating journal PDF: {e}")
        return jsonify({
            "success": False,
            "error": f"Error generating PDF: {str(e)}"
        }), 500

@app.route('/api/pdf/comprehensive-journal', methods=['POST'])
def generate_comprehensive_journal_pdf():
    """Generate Comprehensive Journal Entries PDF with all metadata"""
    try:
        data = request.get_json()
        entries = data.get('entries', [])
        institution_data = data.get('institutionData', {})
        language = data.get('language', 'en')

        if not entries:
            return jsonify({
                "success": False,
                "error": "No journal entries provided"
            }), 400

        # Generate comprehensive PDF
        pdf_buffer = pdf_generator.generate_comprehensive_journal_report(
            entries, institution_data, language
        )

        # Create filename
        institution_name = institution_data.get('institutionName', 'Institution').replace(' ', '_')
        filename = f"{institution_name}_Comprehensive_Journal_Report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"

        return send_file(
            pdf_buffer,
            as_attachment=True,
            download_name=filename,
            mimetype='application/pdf'
        )

    except Exception as e:
        print(f"Error generating comprehensive journal PDF: {str(e)}")
        return jsonify({
            "success": False,
            "error": f"Error generating PDF: {str(e)}"
        }), 500

@app.route('/api/pdf/invoice', methods=['POST'])
def generate_invoice_pdf():
    """Generate Invoice PDF"""
    try:
        data = request.get_json()
        invoice_data = data.get('invoiceData', {})
        institution_data = data.get('institutionData', {})
        language = data.get('language', 'en')

        # Generate PDF
        pdf_buffer = pdf_generator.generate_invoice_pdf(invoice_data, institution_data, language)

        # Create filename
        institution_name = institution_data.get('institutionName', 'Institution').replace(' ', '_')
        invoice_number = invoice_data.get('invoiceNumber', 'INV').replace('/', '_')
        filename = f"{institution_name}_Invoice_{invoice_number}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"

        # Return PDF as response
        return send_file(
            pdf_buffer,
            as_attachment=True,
            download_name=filename,
            mimetype='application/pdf'
        )

    except Exception as e:
        return jsonify({
            "success": False,
            "error": f"Error generating PDF: {str(e)}"
        }), 500


# Institution Settings endpoints
@app.route('/api/institution', methods=['GET'])
def get_institution_settings_endpoint():
    """Get current institution settings - now uses Firebase"""
    try:
        # Try to get from database first
        settings = get_institution_settings()

        if not settings:
            # Return default settings if none found
            settings = {
                'institutionName': 'AI Accounting Guru',
                'address': '123 Business Street',
                'phone': '+1 (555) 123-4567',
                'website': 'www.aiaccountingguru.com',
                'city': 'Business City',
                'state': 'BC',
                'zipCode': '12345',
                'country': 'USA',
                'hasPassword': True
            }
        return jsonify({
            'success': True,
            'data': settings
        })
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/institution', methods=['POST'])
def update_institution_settings_endpoint():
    """Update institution settings with admin password verification"""
    try:
        data = request.get_json()

        # Required fields
        required_fields = ['institutionName', 'address', 'adminPassword']
        for field in required_fields:
            if field not in data:
                return jsonify({'success': False, 'error': f'Missing required field: {field}'}), 400

        # Verify admin password if not first setup
        current_settings = get_institution_settings()
        # If this is not the first setup, verify admin password
        if not current_settings.get('isFirstSetup', True):
            if not verify_admin_password(data['adminPassword']):
                return jsonify({'success': False, 'error': 'Invalid admin password. Only admin can update institution settings.'}), 401

        # Update settings
        success = update_institution_settings(data)

        if success:
            return jsonify({
                'success': True,
                'message': 'Institution settings updated successfully'
            })
        else:
            return jsonify({'success': False, 'error': 'Failed to update settings'}), 500

    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# Bank Feeds & Reconciliation endpoints
@app.route('/api/bank-accounts', methods=['POST'])
def add_bank_account_endpoint():
    """Add a new bank account"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['account_name', 'account_number', 'bank_name']
        for field in required_fields:
            if field not in data:
                return jsonify({'success': False, 'error': f'Missing required field: {field}'}), 400
        
        result = add_bank_account(data)
        return jsonify(result)
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/bank-accounts', methods=['GET'])
def get_bank_accounts_endpoint():
    """Get all bank accounts"""
    try:
        accounts = get_bank_accounts()
        return jsonify({'success': True, 'accounts': accounts})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/bank-transactions', methods=['POST'])
def add_bank_transaction_endpoint():
    """Add a new bank transaction"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['account_id', 'date', 'description', 'amount']
        for field in required_fields:
            if field not in data:
                return jsonify({'success': False, 'error': f'Missing required field: {field}'}), 400
        
        result = add_bank_transaction(data)
        return jsonify(result)
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/bank-transactions', methods=['GET'])
def get_bank_transactions_endpoint():
    """Get bank transactions with optional filtering"""
    try:
        account_id = request.args.get('account_id')
        start_date = request.args.get('start_date')
        end_date = request.args.get('end_date')
        
        transactions = get_bank_transactions(account_id, start_date, end_date)
        return jsonify({'success': True, 'transactions': transactions})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/bank-transactions/<transaction_id>/categorize', methods=['POST'])
def categorize_transaction_endpoint(transaction_id):
    """Categorize a bank transaction using AI"""
    try:
        data = request.get_json()
        
        if 'category' not in data:
            return jsonify({'success': False, 'error': 'Missing required field: category'}), 400
        
        category = data['category']
        confidence = data.get('confidence', 0.0)
        
        result = update_transaction_category(transaction_id, category, confidence)
        return jsonify(result)
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/reconciliation', methods=['POST'])
def add_reconciliation_record_endpoint():
    """Add a new reconciliation record"""
    try:
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['account_id', 'statement_date', 'statement_balance']
        for field in required_fields:
            if field not in data:
                return jsonify({'success': False, 'error': f'Missing required field: {field}'}), 400
        
        result = add_reconciliation_record(data)
        return jsonify(result)
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/reconciliation', methods=['GET'])
def get_reconciliation_records_endpoint():
    """Get reconciliation records"""
    try:
        account_id = request.args.get('account_id')
        records = get_reconciliation_records(account_id)
        return jsonify({'success': True, 'records': records})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/reconciliation/<account_id>/unreconciled', methods=['GET'])
def get_unreconciled_transactions_endpoint(account_id):
    """Get unreconciled transactions for an account"""
    try:
        statement_date = request.args.get('statement_date')
        if not statement_date:
            return jsonify({'success': False, 'error': 'Missing required parameter: statement_date'}), 400
        
        transactions = get_unreconciled_transactions(account_id, statement_date)
        return jsonify({'success': True, 'transactions': transactions})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/bank-transactions/<transaction_id>/reconcile', methods=['POST'])
def reconcile_transaction_endpoint(transaction_id):
    """Mark a transaction as reconciled"""
    try:
        result = mark_transaction_as_reconciled(transaction_id)
        return jsonify(result)
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/bank-transactions/anomalies', methods=['POST'])
def detect_anomalies_endpoint():
    """Detect anomalies in transactions"""
    try:
        data = request.get_json()
        transactions = data.get('transactions', [])
        threshold = data.get('threshold', 1000.0)
        
        anomalies = detect_anomalies(transactions, threshold)
        return jsonify({'success': True, 'anomalies': anomalies})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/bank-transactions/categorize', methods=['POST'])
def categorize_transaction_ai_endpoint():
    """AI-powered categorization of bank transactions"""
    try:
        from engine.processor import categorize_bank_transaction
        
        data = request.get_json()
        
        # Validate required fields
        required_fields = ['description', 'amount']
        for field in required_fields:
            if field not in data:
                return jsonify({'success': False, 'error': f'Missing required field: {field}'}), 400
        
        description = data['description']
        amount = float(data['amount'])
        
        result = categorize_bank_transaction(description, amount)
        return jsonify(result)
        
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# Expense Capture & Management with OCR

@app.route('/api/expenses/ocr', methods=['POST'])
def ocr_expense_endpoint():
    """Process a receipt image via OCR and extract expense fields"""
    try:
        data = request.get_json() or {}
        image_data = data.get('imageData')
        if not image_data:
            return jsonify({'success': False, 'error': 'Missing required field: imageData'}), 400

        result = process_receipt_image(image_data)
        return jsonify(result)
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/expenses', methods=['POST'])
def add_expense_endpoint():
    """Create a new expense entry"""
    try:
        data = request.get_json() or {}

        # Minimal validation
        required_fields = ['date', 'amount', 'vendor']
        missing = [f for f in required_fields if f not in data]
        if missing:
            return jsonify({'success': False, 'error': f"Missing required field(s): {', '.join(missing)}"}), 400

        # Optional defaults
        data.setdefault('category', 'Uncategorized')
        data.setdefault('tax', 0.0)
        data.setdefault('description', '')

        result = add_expense(data)
        return jsonify(result)
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/expenses', methods=['GET'])
def get_expenses_endpoint():
    """List expenses with optional filters"""
    try:
        user_id = request.args.get('user_id')
        start_date = request.args.get('start_date')
        end_date = request.args.get('end_date')

        items = get_expenses(user_id, start_date, end_date)
        return jsonify({'success': True, 'expenses': items})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/expenses/<expense_id>', methods=['PATCH'])
def update_expense_endpoint(expense_id):
    """Update fields on an existing expense"""
    try:
        data = request.get_json() or {}
        if not data:
            return jsonify({'success': False, 'error': 'No update payload provided'}), 400

        result = update_expense(expense_id, data)
        return jsonify(result)
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/expenses/<expense_id>', methods=['DELETE'])
def delete_expense_endpoint(expense_id):
    """Delete an expense"""
    try:
        result = delete_expense(expense_id)
        return jsonify(result)
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/expenses/summary', methods=['GET'])
def get_expense_summary_endpoint():
    """Get summary and category breakdown for expenses"""
    try:
        user_id = request.args.get('user_id')
        start_date = request.args.get('start_date')
        end_date = request.args.get('end_date')

        summary = get_expense_summary(user_id, start_date, end_date)
        return jsonify({'success': True, 'summary': summary})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500


@app.route('/api/institution/verify-password', methods=['POST'])
def verify_admin_password_endpoint():
    """Verify admin password for editing"""
    try:
        data = request.get_json()
        password = data.get('password')

        if not password:
            return jsonify({'success': False, 'error': 'Password required'}), 400

        if verify_admin_password(password):
            return jsonify({'success': True, 'message': 'Password verified'})
        else:
            return jsonify({'success': False, 'error': 'Invalid password'}), 401

    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

# AI Service Configuration endpoints
@app.route('/api/ai-service/config', methods=['GET'])
def get_ai_service_config():
    """Get current AI service configuration"""
    try:
        config = ai_service.get_current_config()
        return jsonify({'success': True, 'config': config})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/ai-service/config', methods=['POST'])
def update_ai_service_config():
    """Update AI service configuration"""
    try:
        data = request.get_json()
        result = ai_service.update_config(data)
        return jsonify(result)
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/ai-service/test', methods=['POST'])
def test_ai_service_connection():
    """Test AI service connection"""
    try:
        data = request.get_json()
        provider = data.get('provider') if data else None
        result = ai_service.test_connection(provider)
        return jsonify(result)
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@app.route('/api/ai-service/providers', methods=['GET'])
def get_ai_service_providers():
    """Get available AI service providers"""
    try:
        providers = ai_service.get_available_providers()
        return jsonify({'success': True, 'providers': providers})
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

if __name__ == '__main__':
    # Initialize database connection
    initialize_database()

    # Run the Flask app
    app.run(
        host='0.0.0.0',
        port=5000,
        debug=os.getenv('FLASK_DEBUG', 'False').lower() == 'true'
    )
