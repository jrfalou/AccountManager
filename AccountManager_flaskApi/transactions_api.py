import datetime
import pandas as pd
from flask import jsonify
from sqlalchemy import desc
from database_setup import Transaction
from utils import log_proxy, get_logger

class TransactionsHelper:
    def __init__(self, session, fx_helper, accounts_helper, supported_currencies):
        self.transactions_db = {}
        self.session = session
        self.fx_helper = fx_helper
        self.accounts_helper = accounts_helper
        self.supported_currencies = supported_currencies
        self.transactions_df = pd.DataFrame()
        self.logger = get_logger(__name__, __file__)
        self.update_transactions_df_from_db()
        transactions = self.session.query(Transaction).all()
        for transaction in transactions:
            self.transactions_db[transaction.id] = transaction
        log_proxy('info', self.logger,
                '<init>',
                'transactions_df', len(self.transactions_df), 'entries',
                'transactions_db', len(self.transactions_db), 'entries')

    def update_transactions_df_from_db(self):
        self.transactions_df = pd.read_sql(self.session.query(Transaction).statement, self.session.bind)
        self.compute_credit_debit_df(self.transactions_df)
        
    def update_transactions_df_from_list(self, new_transactions, update_type):
        if new_transactions.empty:
            return

        log_proxy('info', self.logger,
                '<update_transactions_df_from_list>',
                'mode:', update_type,
                len(new_transactions), 'entries')

        if update_type == 'update':
            self.transactions_df.update(new_transactions)
        elif update_type == 'insert':
            self.transactions_df = pd.concat([self.transactions_df, new_transactions])

    def compute_credit_debit_df(self, df):
        for ccy in self.supported_currencies:
            df['credit_' + ccy] = df.apply(
                lambda row: (-row['amount'] if row['amount'] < 0 else 0) * (1 if self.accounts_helper.get_account_ccy(row['account']) == ccy  
                else self.fx_helper.get_rate(
                    self.accounts_helper.get_account_ccy(row['account']) + '/' + ccy, 
                    datetime.datetime(row['date'].year, row['date'].month, row['date'].day)))
            , axis=1)
            df['debit_' + ccy] = df.apply(
                lambda row: (-row['amount'] if row['amount'] > 0 else 0) * (1 if self.accounts_helper.get_account_ccy(row['account']) == ccy  
                else self.fx_helper.get_rate(
                    self.accounts_helper.get_account_ccy(row['account']) + '/' + ccy, 
                    datetime.datetime(row['date'].year, row['date'].month, row['date'].day)))
            , axis=1)

    def complete_transaction_with_ccy(self, transaction):
        transaction_list = transaction.to_datarow()
        for ccy in self.supported_currencies:
            fx_value = 1 if self.accounts_helper.get_account_ccy(transaction.account) == ccy \
                else self.fx_helper.get_rate(
                    self.accounts_helper.get_account_ccy(transaction.account) + '/' + ccy, 
                    datetime.datetime(transaction.date.year, transaction.date.month, transaction.date.day))
            transaction_list.append(-float(transaction.amount) * fx_value if float(transaction.amount) < 0 else 0)
            transaction_list.append(-float(transaction.amount) * fx_value if float(transaction.amount) > 0 else 0)
        return transaction_list

    def get_transactions_list(self):
        return self.transactions_db.values()

    def get_transactions_json(self):
        return jsonify(transactions= [t[1].serialize for t in self.transactions_db.items()])

    def get_uniq_references(self):
        return [trans[1].uniq_ref.replace(' 00:00:00','') for trans in self.transactions_db.items()]          

    def get_next_id(self):
        return (max(self.transactions_db.keys()) if len(self.transactions_db) > 0 else 0) + 1

    def convert_json_to_transactions(self, newItems):
        transactions = []
        for newItem in newItems:
            transaction = Transaction(
                    id = newItem['id'],
                    account = newItem['account'],
                    origin = newItem['origin'],
                    description = newItem['description'],
                    amount = newItem['amount'],
                    date = datetime.datetime.strptime(newItem['date'], '%Y-%m-%d').date(),
                    group = newItem['group'],
                    uniq_ref = newItem['account'] + '_' + str(newItem['date']) + '_' + newItem['description']
                                    + '_' + str(newItem['amount']),
                ) 
            transactions.append(transaction)
        return transactions

    def insert_transactions(self, newItems):
        insert_transactions = {}
        update_transactions = {}
        for newItem in newItems:
            transaction = None
            #try and find if already present, in that case, update the values
            if newItem.id in self.transactions_db:
                transaction = self.transactions_db[newItem.id]
                transaction.account = newItem.account
                transaction.origin = newItem.origin
                transaction.description = newItem.description
                transaction.amount = float(newItem.amount)
                transaction.date = newItem.date
                transaction.group = newItem.group
                update_transactions[self.transactions_df[self.transactions_df['id']==newItem.id].index[0]] = \
                    self.complete_transaction_with_ccy(transaction)
            else: #if not present, add to table
                transaction = Transaction(
                    id = newItem.id,
                    account = newItem.account,
                    origin = newItem.origin,
                    description = newItem.description,
                    amount = float(newItem.amount),
                    date = newItem.date,
                    group = newItem.group,
                    uniq_ref = newItem.uniq_ref
                ) 
                insert_transactions[transaction.id-1] = self.complete_transaction_with_ccy(transaction)
            self.transactions_db[transaction.id] = transaction
            self.session.add(transaction)
        
        insertedTransactions_df = pd.DataFrame.from_dict(insert_transactions,
            orient='index', 
            columns=self.transactions_df.columns)
        updatedTransactions_df = pd.DataFrame.from_dict(update_transactions,
            orient='index', 
            columns=self.transactions_df.columns)
        self.update_transactions_df_from_list(updatedTransactions_df, 'update')
        self.update_transactions_df_from_list(insertedTransactions_df, 'insert')
        self.session.commit()

    def delete_transactions(self, delItems):
        itemIds = [delItem['id'] for delItem in delItems]
        self.session.query(Transaction).filter(Transaction.id.in_(itemIds)).delete(synchronize_session=False)
        self.session.commit()

        for itemId in itemIds:
            self.transactions_db.pop(itemId, None)
        self.transactions_df = self.transactions_df[~self.transactions_df['id'].isin(itemIds)]
