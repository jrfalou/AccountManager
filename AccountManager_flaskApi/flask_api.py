from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import itertools

from database_setup import Transaction, BankAccount, CostGroup
import accounts_api as accountsApi
import groups_api as groupsApi
import transactions_api as transactionsApi
import balances_api as balancesApi

class FlaskApi:
    def __init__(self, debug_mode, session, fx_helper, groups_helper):
        self.app = Flask(__name__)
        self.app.debug = debug_mode
        self.app.config['JSON_SORT_KEYS'] = False
        cors = CORS(self.app, resources={r"/*": {"origins": "http://localhost:3000"}})

        self.session = session
        self.fx_helper = fx_helper
        self.groups_helper = groups_helper
    
    def run(self, host='0.0.0.0', port=4996):
        self.app.run(host=host, port=port)

    def setup_routes(self):
        @self.app.route('/')
        @self.app.route('/all_db', methods=['GET'])
        def all_db_function():
            return self.get_all_db()

        @self.app.route('/transactions', methods = ['GET', 'POST'])
        def transaction_function():
            if request.method == 'GET':
                return transactionsApi.get_transactions(session=self.session)
            elif request.method == 'POST':
                transactionsApi.insert_transactions(session=self.session, newItems=request.json)
                return self.get_all_db()

        @self.app.route('/accounts', methods = ['GET', 'POST'])
        def account_function():
            if request.method == 'GET':
                return accountsApi.get_accounts(session=self.session)
            elif request.method == 'POST':
                accountsApi.insert_accounts(session=self.session, newItems=request.json)
                return self.get_all_db()

        @self.app.route('/accounts/refreshFromFile/all', methods=['GET','POST'])
        def refresh_all_accounts_from_files():
            if request.method == 'POST':
                all_accounts = json.loads(accountsApi.get_accounts(session=self.session).data)
                # print(all_accounts)
                for account in all_accounts['accounts']:
                    accountsApi.refresh_account_from_file(session=self.session, account=account)
            return self.get_all_db()

        @self.app.route('/accounts/balances/current', methods=['GET'])
        def current_account_balances_function():
            return accountsApi.get_account_current_balances(session=self.session, get_type='current')

        @self.app.route('/groups', methods = ['GET', 'POST'])
        def group_function():
            if request.method == 'GET':
                return self.groups_helper.get_groups()
            elif request.method == 'POST':
                self.groups_helper.insert_groups(newItems=request.json)
                return self.get_all_db()

        @self.app.route('/balances/all', methods=['GET'])
        def all_balances_function():
            return balancesApi.get_balances(
                session=self.session, 
                fx_helper=self.fx_helper, 
                groups_helper=self.groups_helper,
                get_type='all')
            
        @self.app.route('/balances/filtered', methods=['POST'])
        def filtered_balances_function():
            return balancesApi.get_balances(
                session=self.session, 
                fx_helper=self.fx_helper, 
                groups_helper=self.groups_helper,
                params_json=request.json, 
                get_type='filtered')

        @self.app.route('/fxRates', methods=['GET'])
        def get_fx_rates():
            return self.fx_helper.get_fx_rates()

    def get_all_db(self):
        all_accounts = json.loads(accountsApi.get_accounts(session=self.session).data)
        all_balances = json.loads(
            balancesApi.get_balances(
                session=self.session, 
                fx_helper=self.fx_helper, 
                groups_helper=self.groups_helper,
                get_type='all'
            ).data
        )
        all_accounts_current_balances = json.loads(
            accountsApi.get_account_current_balances(
                session=self.session, 
                fx_helper=self.fx_helper, 
                groups_helper=self.groups_helper
            ).data
        )
        all_groups = json.loads(self.groups_helper.get_groups().data)
        all_transactions = json.loads(transactionsApi.get_transactions(session=self.session).data)
        return dict(itertools.chain(all_accounts.items()
                                    , all_balances.items()
                                    , all_accounts_current_balances.items()
                                    , all_groups.items()
                                    , all_transactions.items()))