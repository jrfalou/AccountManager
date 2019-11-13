from flask import Flask, request, jsonify
from flask_cors import CORS
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import json
import itertools

from database_setup import Base, Transaction, BankAccount, CostGroup
import accounts_api as accountsApi
import groups_api as groupsApi
import transactions_api as transactionsApi

class FlaskApi:
    def __init__(self, debug_mode):
        self.app = Flask(__name__)
        self.app.debug = debug_mode
        self.app.config['JSON_SORT_KEYS'] = False
        cors = CORS(self.app, resources={r"/*": {"origins": "http://localhost:3000"}})

        #Connect to Database and create database session
        engine = create_engine('sqlite:///account-manager.db?check_same_thread=False')
        Base.metadata.bind = engine
        DBSession = sessionmaker(bind=engine)
        self.session = DBSession()
    
    def run(self, host='0.0.0.0', port=4996):
        self.app.run(host=host, port=port)

    def setup_routes(self):
        @self.app.route('/')
        @self.app.route('/all_db', methods=['GET'])
        def all_db_function():
            print('test')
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

        @self.app.route('/accounts/balances/all', methods=['GET'])
        def all_balance_function():
            return accountsApi.get_account_balances(session=self.session, get_type='all')
            
        @self.app.route('/accounts/balances/filtered', methods=['POST'])
        def filtered_balance_function():
            return accountsApi.get_account_balances(session=self.session
                                                    , params_json=request.json
                                                    , get_type='filtered')

        @self.app.route('/accounts/balances/current', methods=['GET'])
        def current_balance_function():
            return accountsApi.get_account_current_balances(session=self.session, get_type='current')

        @self.app.route('/groups', methods = ['GET'])
        def group_function():
            if request.method == 'GET':
                return groupsApi.get_groups(session=self.session)
            # elif request.method == 'POST':
            #     return insert_accounts(request.json)

        @self.app.route('/groups/balances/all', methods=['GET'])
        def all_group_balance_function():
            return groupsApi.get_group_balances(session=self.session, get_type='all')
            
        @self.app.route('/groups/balances/filtered', methods=['POST'])
        def filtered_group_balance_function():
            return groupsApi.get_group_balances(session=self.session
                                                , params_json=request.json
                                                , get_type='filtered')

    def get_all_db(self):
        all_accounts = json.loads(accountsApi.get_accounts(session=self.session).data)
        all_account_balances = json.loads(accountsApi.get_account_balances(session=self.session, get_type='all').data)
        all_current_balances = json.loads(accountsApi.get_account_current_balances(session=self.session).data)
        all_groups = json.loads(groupsApi.get_groups(session=self.session).data)
        all_transactions = json.loads(transactionsApi.get_transactions(session=self.session).data)
        return dict(itertools.chain(all_accounts.items()
                                    , all_account_balances.items()
                                    , all_current_balances.items()
                                    , all_groups.items()
                                    , all_transactions.items()))