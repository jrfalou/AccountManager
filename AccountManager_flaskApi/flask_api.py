import json
import itertools
import subprocess
from flask import Flask, request
from flask_cors import CORS

import balances_api as balancesApi
from utils import log_proxy, get_logger

class FlaskApi:
    def __init__(self, debug_mode, session, fx_helper, groups_helper, accounts_helper, transactions_helper):
        self.app = Flask(__name__)
        self.app.debug = debug_mode
        self.app.config['JSON_SORT_KEYS'] = False
        cors = CORS(self.app,
                    resources={
                        r"/*": {
                            "origins": [
                                "http://localhost:3000",
                                "http://192.168.0.23:3000",
                                "http://localhost:5000",
                                "http://192.168.0.23:5000"
                            ]}})

        self.session = session
        self.fx_helper = fx_helper
        self.groups_helper = groups_helper
        self.accounts_helper = accounts_helper
        self.transactions_helper = transactions_helper
    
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
                return self.transactions_helper.get_transactions_json()
            elif request.method == 'POST':
                self.transactions_helper.insert_transactions(
                    newItems=self.transactions_helper.convert_json_to_transactions(request.json))
                return self.get_all_db()

        @self.app.route('/transactions/delete', methods = ['POST'])
        def transaction_delete_function():
            if request.method == 'POST':
                self.transactions_helper.delete_transactions(delItems=request.json)
                return self.get_all_db()

        @self.app.route('/accounts', methods = ['GET', 'POST'])
        def account_function():
            if request.method == 'GET':
                return self.accounts_helper.get_accounts_json()
            elif request.method == 'POST':
                self.accounts_helper.insert_accounts(newItems=request.json)
                return self.get_all_db()

        @self.app.route('/accounts/refreshFromFile/all', methods=['GET','POST'])
        def refresh_all_accounts_from_files():
            if request.method == 'POST':
                logger = get_logger(__name__, __file__)
                # onedrive_resync = subprocess.check_output('/usr/local/bin/onedrive --resync', shell=True)
                # log_proxy('info', logger,
                #           '<refresh_all_accounts_from_files>',
                #           str(onedrive_resync))
                onedrive_sync = subprocess.check_output('/usr/local/bin/onedrive --synchronize', shell=True)
                onedrive_sync = onedrive_sync.decode("utf-8").split('\n')
                if len(onedrive_sync) > 3:
                    for new_file in onedrive_sync[2:-1]:
                        log_proxy('info', logger,
                                '<refresh_all_accounts_from_files>',
                                new_file)
                else:
                    log_proxy('info', logger,
                            '<refresh_all_accounts_from_files>',
                            'no onedrive update')
                all_accounts = json.loads(self.accounts_helper.get_accounts_json().data)
                for account in all_accounts['accounts']:
                    self.accounts_helper.refresh_account_from_file(
                        account=account, 
                        transactions_helper=self.transactions_helper)
            return self.get_all_db()

        @self.app.route('/accounts/balances/current', methods=['GET'])
        def current_account_balances_function():
            return self.accounts_helper.get_account_current_balances(
                fx_helper=self.fx_helper, 
                groups_helper=self.groups_helper,
                transactions_helper=self.transactions_helper)

        @self.app.route('/groups', methods=['GET', 'POST'])
        def group_function():
            if request.method == 'GET':
                return self.groups_helper.get_groups_json()
            elif request.method == 'POST':
                self.groups_helper.insert_groups(newItems=request.json)
                return self.get_all_db()

        @self.app.route('/balances/all', methods=['GET'])
        def all_balances_function():
            return balancesApi.get_balances(
                fx_helper=self.fx_helper, 
                groups_helper=self.groups_helper,
                accounts_helper=self.accounts_helper,
                transactions_helper=self.transactions_helper,
                params_json='',
                get_type='all')
            
        @self.app.route('/balances/filtered', methods=['POST'])
        def filtered_balances_function():
            return balancesApi.get_balances(
                fx_helper=self.fx_helper, 
                groups_helper=self.groups_helper,
                accounts_helper=self.accounts_helper,
                transactions_helper=self.transactions_helper,
                params_json=request.json, 
                get_type='filtered')

        @self.app.route('/fxRates', methods=['GET'])
        def get_fx_rates():
            return self.fx_helper.get_fx_rates_json()

    def get_all_db(self):
        all_accounts = json.loads(self.accounts_helper.get_accounts_json().data)
        all_balances = json.loads(
            balancesApi.get_balances(
                fx_helper=self.fx_helper, 
                groups_helper=self.groups_helper,
                accounts_helper=self.accounts_helper,
                transactions_helper=self.transactions_helper,
                params_json='',
                get_type='all'
            ).data
        )
        all_accounts_current_balances = json.loads(
            self.accounts_helper.get_account_current_balances(
                fx_helper=self.fx_helper, 
                groups_helper=self.groups_helper,
                transactions_helper=self.transactions_helper,
            ).data
        )
        all_groups = json.loads(self.groups_helper.get_groups_json().data)
        all_transactions = json.loads(self.transactions_helper.get_transactions_json().data)
        return dict(itertools.chain(all_accounts.items()
                                    , all_balances.items()
                                    , all_accounts_current_balances.items()
                                    , all_groups.items()
                                    , all_transactions.items()))
