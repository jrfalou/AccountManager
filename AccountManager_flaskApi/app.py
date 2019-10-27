import sys
from flask import Flask, render_template, request, redirect, url_for, jsonify
from flask_cors import CORS
from sqlalchemy import create_engine, desc, asc
from sqlalchemy.orm import sessionmaker, scoped_session
import json
import datetime

#import from local file
from database_setup import Base, Transaction, BankAccount, CostGroup

app = Flask(__name__)
app.config['JSON_SORT_KEYS'] = False
cors = CORS(app, resources={r"/*": {"origins": "http://localhost:3000"}})

#Connect to Database and create database session
engine = create_engine('sqlite:///account-manager.db?check_same_thread=False')
Base.metadata.bind = engine
DBSession = sessionmaker(bind=engine)
session = DBSession()

@app.route('/')
@app.route('/transactions', methods = ['GET', 'POST'])
def transactionFunction():
    if request.method == 'GET':
        return get_transactions()
    elif request.method == 'POST':
        return insert_transactions(request.json)

@app.route('/transactions/<id>', methods = ['GET', 'PUT', 'DELETE'])
def transactionFunctionId(id):
    if request.method == 'GET':
        return get_transaction(id)
    elif request.method == 'PUT':
        # title = request.args.get('title', '')
        # author = request.args.get('author', '')
        # genre = request.args.get('genre', '')
        return update_transaction(id) #,title, author,genre)
    elif request.method == 'DELETE':
        return delete_transaction(id)

@app.route('/accounts', methods = ['GET'])
def accountFunction():
    return get_accounts()

@app.route('/accounts/<id>', methods = ['GET', 'PUT', 'DELETE'])
def accountFunctionId(id):
    if request.method == 'GET':
        return get_account(id)
    elif request.method == 'PUT':
        # title = request.args.get('title', '')
        # author = request.args.get('author', '')
        # genre = request.args.get('genre', '')
        return update_account(id) #,title, author,genre)
    elif request.method == 'DELETE':
        return delete_account(id)

@app.route('/groups', methods = ['GET'])
def groupFunction():
    return get_groups()

@app.route('/groups/<id>', methods = ['GET', 'PUT', 'DELETE'])
def groupFunctionId(id):
    if request.method == 'GET':
        return get_group(id)
    elif request.method == 'PUT':
        # title = request.args.get('title', '')
        # author = request.args.get('author', '')
        # genre = request.args.get('genre', '')
        return update_group(id) #,title, author,genre)
    elif request.method == 'DELETE':
        return delete_group(id)

def get_transactions():
   transactions = session.query(Transaction).order_by(desc(Transaction.date)).all()
   return jsonify(transactions= [t.serialize for t in transactions])

def get_transaction(tr_id):
   transactions = session.query(Transaction).filter_by(id = tr_id).one()
   return jsonify(transactions= transactions.serialize)

def insert_transactions(newItems):
    newTransactions = []
    for newItem in newItems:
        #try and find if already present
        #in that case, update the values
        if session.query(Transaction).filter_by(id=newItem['id']).scalar() is not None:
            foundTrans = session.query(Transaction).filter_by(id=newItem['id']).one()
            foundTrans.origin = newItem['origin']
            foundTrans.description = newItem['description']
            foundTrans.amount = newItem['amount']
            foundTrans.date = datetime.datetime.strptime(newItem['date'], '%Y-%m-%d').date()
            foundTrans.group = newItem['group']
            newTransactions.append(foundTrans)
            session.add(foundTrans)
        else:
            #if not present, add to table
            transaction = Transaction(
                id = newItem['id'],
                account = newItem['account'],
                origin = newItem['origin'],
                description = newItem['description'],
                amount = newItem['amount'],
                date = datetime.datetime.strptime(newItem['date'], '%Y-%m-%d').date(),
                group = newItem['group'],
            ) 
            newTransactions.append(transaction)
            session.add(transaction)
    session.commit()
    return jsonify(inserted=[t.serialize for t in newTransactions])

def update_transaction(tr_id): #,title,author, genre):
#    updatedBook = session.query(Book).filter_by(id = id).one()
#    if not title:
#        updatedBook.title = title
#    if not author:
#        updatedBook.author = author
#    if not genre:
#        updatedBook.genre = genre
#    session.add(updatedBook)
#    session.commit()
   return 'Updated a Transaction with id %s' % tr_id

def delete_transaction(tr_id):
   transaction = session.query(Transaction).filter_by(id = tr_id).one()
   session.delete(transaction)
   session.commit()
   return 'Removed Transaction with id %s' % tr_id

def get_accounts():
   accounts = session.query(BankAccount).all()
   return jsonify(accounts= [a.serialize for a in accounts])

def get_account(acc_id):
   accounts = session.query(BankAccount).filter_by(id = acc_id).one()
   return jsonify(accounts= accounts.serialize)

def update_account(acc_id): #,title,author, genre):
#    updatedBook = session.query(Book).filter_by(id = id).one()
#    if not title:
#        updatedBook.title = title
#    if not author:
#        updatedBook.author = author
#    if not genre:
#        updatedBook.genre = genre
#    session.add(updatedBook)
#    session.commit()
   return 'Updated an BankAccount with id %s' % acc_id

def delete_account(acc_id):
   account = session.query(BankAccount).filter_by(id = acc_id).one()
   session.delete(account)
   session.commit()
   return 'Removed BankAccount with id %s' % acc_id

def get_groups():
   groups = session.query(CostGroup).all()
   return jsonify(groups= [g.serialize for g in groups])

def get_group(gr_id):
   groups = session.query(CostGroup).filter_by(id = gr_id).one()
   return jsonify(groups= groups.serialize)

def update_group(gr_id): #,title,author, genre):
#    updatedBook = session.query(Book).filter_by(id = id).one()
#    if not title:
#        updatedBook.title = title
#    if not author:
#        updatedBook.author = author
#    if not genre:
#        updatedBook.genre = genre
#    session.add(updatedBook)
#    session.commit()
   return 'Updated a CostGroup with id %s' % gr_id

def delete_group(gr_id):
   group = session.query(CostGroup).filter_by(id = gr_id).one()
   session.delete(group)
   session.commit()
   return 'Removed CostGroup with id %s' % gr_id

if __name__ == '__main__':
   app.debug = True
   app.run(host='0.0.0.0', port=4996)