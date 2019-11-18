import datetime
from flask import jsonify
from sqlalchemy import desc
from database_setup import Transaction

class TransactionsHelper:
    def __init__(self, session):
        self.transactions_db = {}
        self.session = session
        transactions = self.session.query(Transaction).all()
        for transaction in transactions:
            self.transactions_db[transaction.id] = transaction

    def get_transactions_list(self):
        return self.transactions_db.values()

    def get_transactions_json(self):
        return jsonify(transactions= [t[1].serialize for t in self.transactions_db.items()])

    def get_uniq_references(self):
        return [trans[1].uniq_ref.replace(' 00:00:00','') for trans in self.transactions_db.items()]          

    def get_next_id(self):
        return (max(self.transactions_db.keys()) if len(self.transactions_db) > 0 else 0) + 1

    def insert_transactions(self, newItems):
        # insertedTransactions = []
        for newItem in newItems:
            transaction = None
            #try and find if already present, in that case, update the values
            if newItem['id'] in self.transactions_db:
                transaction = self.session.query(Transaction).filter_by(id=newItem['id']).one()
                transaction.account = newItem['account']
                transaction.origin = newItem['origin']
                transaction.description = newItem['description']
                transaction.amount = newItem['amount']
                transaction.date = datetime.datetime.strptime(newItem['date'], '%Y-%m-%d').date()
                transaction.group = newItem['group']
            else: #if not present, add to table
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
            self.transactions_db[transaction.id] = transaction
            # insertedTransactions.append(transaction)
            self.session.add(transaction)
        self.session.commit()
