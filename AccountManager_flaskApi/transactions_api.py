import datetime
from flask import jsonify
from sqlalchemy import desc
from database_setup import Transaction

def get_transactions(session):
   transactions = session.query(Transaction).order_by(desc(Transaction.date)).all()
   return jsonify(transactions= [t.serialize for t in transactions])

def insert_transactions(session, newItems):
    insertedTransactions = []
    # accountsList = []
    # groupsList = []
    for newItem in newItems:
        transaction = None
        #try and find if already present, in that case, update the values
        if session.query(Transaction).filter_by(id=newItem['id']).scalar() is not None:
            transaction = session.query(Transaction).filter_by(id=newItem['id']).one()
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
                        
        insertedTransactions.append(transaction)
        # accountsList.append(transaction.account)
        # groupsList.append(transaction.group)
        
        session.add(transaction)

    # insert_accounts(accountsList, False)
    # insert_groups(groupsList, False)
    session.commit()
