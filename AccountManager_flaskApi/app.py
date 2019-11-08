import sys
from flask import Flask, render_template, request, redirect, url_for, jsonify #, json
from flask_cors import CORS
from sqlalchemy import create_engine, desc, asc, func
from sqlalchemy.orm import sessionmaker, scoped_session
import json
import datetime
import itertools
from os import path
from glob import glob
import pandas as pd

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

#region transactions routes to_delete
# @app.route('/transactions/<id>', methods = ['GET', 'PUT', 'DELETE'])
# def transactionFunctionId(id):
#     if request.method == 'GET':
#         return get_transaction(id)
#     elif request.method == 'PUT':
#         # title = request.args.get('title', '')
#         # author = request.args.get('author', '')
#         # genre = request.args.get('genre', '')
#         return update_transaction(id) #,title, author,genre)
#     elif request.method == 'DELETE':
#         return delete_transaction(id)
#endregion

@app.route('/accounts', methods = ['GET', 'POST'])
def accountFunction():
    if request.method == 'GET':
        return get_accounts()
    elif request.method == 'POST':
        return insert_accounts(request.json)

@app.route('/accounts/refreshFromFile/all', methods=['GET','POST'])
def refresh_all_accounts_from_files():
    if request.method == 'POST':
        all_accounts = json.loads(get_accounts().data)
        print(all_accounts)
        for account in all_accounts['accounts']:
            refresh_account_from_file(account)
    return get_all_db()

#region accounts routes to_delete
# @app.route('/accounts/<id>', methods = ['GET', 'PUT', 'DELETE'])
# def accountFunctionId(id):
#     if request.method == 'GET':
#         return get_account(id)
#     elif request.method == 'PUT':
#         # title = request.args.get('title', '')
#         # author = request.args.get('author', '')
#         # genre = request.args.get('genre', '')
#         return update_account(id) #,title, author,genre)
#     elif request.method == 'DELETE':
#         return delete_account(id)
#endregion

@app.route('/groups', methods = ['GET'])
def groupFunction():
    return get_groups()

#region groups routes to_delete
# @app.route('/groups/<id>', methods = ['GET', 'PUT', 'DELETE'])
# def groupFunctionId(id):
#     if request.method == 'GET':
#         return get_group(id)
#     elif request.method == 'PUT':
#         # title = request.args.get('title', '')
#         # author = request.args.get('author', '')
#         # genre = request.args.get('genre', '')
#         return update_group(id) #,title, author,genre)
#     elif request.method == 'DELETE':
#         return delete_group(id)
#endregion
@app.route('/balances', methods=['GET','POST'])
def balanceFunction():
    if request.method == 'GET':
        return get_account_balances()
    elif request.method == 'POST':
        return get_account_balances(request.json)


@app.route('/all_db', methods=['GET'])
def allFunction():
    return get_all_db()

def get_all_db():
    all_accounts = json.loads(get_accounts().data)
    all_account_balances = json.loads(get_account_balances().data)
    all_groups = json.loads(get_groups().data)
    all_transactions = json.loads(get_transactions().data)
    return dict(itertools.chain(all_accounts.items()
                                , all_account_balances.items()
                                , all_groups.items()
                                , all_transactions.items()))

def get_transactions():
   transactions = session.query(Transaction).order_by(desc(Transaction.date)).all()
   return jsonify(transactions= [t.serialize for t in transactions])

def insert_transactions(newItems):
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

    return get_all_db()

#region transactions api to_delete
# def get_transaction(tr_id):
#    transactions = session.query(Transaction).filter_by(id = tr_id).one()
#    return jsonify(transactions= transactions.serialize)

# def update_transaction(tr_id): #,title,author, genre):
# #    updatedBook = session.query(Book).filter_by(id = id).one()
# #    if not title:
# #        updatedBook.title = title
# #    if not author:
# #        updatedBook.author = author
# #    if not genre:
# #        updatedBook.genre = genre
# #    session.add(updatedBook)
# #    session.commit()
#    return 'Updated a Transaction with id %s' % tr_id

# def delete_transaction(tr_id):
#    transaction = session.query(Transaction).filter_by(id = tr_id).one()
#    session.delete(transaction)
#    session.commit()
#    return 'Removed Transaction with id %s' % tr_id
#endregion

def get_accounts():
   accounts = session.query(BankAccount).all()
   return jsonify(accounts= [a.serialize for a in accounts])

def insert_accounts(newItems):
    insertedAccounts = []
    for newItem in newItems:
        account = None
        #try and find if already present, in that case, update the values
        if session.query(BankAccount).filter_by(id=newItem['id']).scalar() is not None:
            account = session.query(BankAccount).filter_by(id=newItem['id']).one()
            account.name = newItem['name']
            account.balance = newItem['balance']
            account.currency = newItem['currency']
            account.dataOrigin = newItem['dataOrigin']
            account.dataPath = newItem['dataPath']
        else: #if not present, add to table
            account = BankAccount(
                id = newItem['id'],
                name = newItem['name'],
                balance = newItem['balance'],
                currency = newItem['currency'],
                dataOrigin = newItem['dataOrigin'],
                dataPath = newItem['dataPath'],
            ) 
                        
        insertedAccounts.append(account)
        session.add(account)
    session.commit()
    return get_all_db()

def get_account_balances(params_json=''):
    print(params_json)
    
    start_date_str = ''
    end_date_str = ''
    if params_json != '':
        start_date_str = params_json['start_date']
        end_date_str = params_json['end_date']
    if start_date_str != ''  and end_date_str != '':
        start_date = datetime.datetime.strptime(start_date_str, "%d/%m/%Y").date()
        end_date = datetime.datetime.strptime(end_date_str, "%d/%m/%Y").date()
    else:
        start_date = datetime.date(2000, 1, 1)
        end_date = datetime.date(3000, 1, 1)

    print(str(start_date), str(end_date))

    balances = {}
    all_spendings = session.query(Transaction).with_entities(
                                                            Transaction.account
                                                            , Transaction.amount
                                                            , Transaction.date).all()
    for spending in all_spendings:
        if spending[2] < start_date or spending[2] > end_date:
            continue

        account = spending[0]
        amount = spending[1]
        if account in balances:
            balances[account] = (balances[account][0] - (amount if amount < 0 else 0) 
                                , balances[account][1] - (amount if amount > 0 else 0)
                                , balances[account][2] - amount)
        else:
            balances[account] = (-amount if amount < 0 else 0, -amount if amount > 0 else 0, -amount)

    # print('balances',balances)
    all_balances = [{'account':a, 'credit':b[0], 'debit':b[1], 'balance':b[2]} for (a,b) in balances.items()] 
    if params_json == '':
        return jsonify(balances= all_balances)
    else:
        return jsonify(filteredBalances= all_balances)

def get_transactions_from_file(account_name, account_uniq_references, current_file):
    print('get_transactions_from_file', account_name, current_file)
    df = None
    duplicates = 0
    if account_name.lower().find('santander') > -1:
        dateparse = lambda x: pd.datetime.strptime(x, '%d/%m/%Y')
        df = pd.read_csv(
            current_file,
            header=0,
            names=['date','type','description','amount','balance','none'],
            parse_dates = ['date'],
            sep=';',
            encoding = "ISO-8859-1",
            date_parser = dateparse,
            skipfooter=1,
            engine='python')
        df['amount'] = df['amount'].to_frame().applymap(lambda x: x.replace('£',''))
        df['balance'] = df['balance'].to_frame().applymap(lambda x: x.replace('£',''))
        df = df.fillna(-1.)
    elif account_name.lower().find('amex') > -1:
        dateparse = lambda x: pd.datetime.strptime(x, '%d/%m/%Y')
        df = pd.read_csv(
            current_file, 
            names=['date','reference','amount','description','process_date','balance'],
            parse_dates = ['date'],
            date_parser = dateparse)
        df = df.fillna(-1.)
    
    if df is not None:
        df['uniq_ref'] = account_name + '_' + df['date'].astype(str) + '_' \
            + df['description'] + '_' + df['amount'].astype(str) + '_' + df['balance'].astype(str)
        df['is_new']=~df['uniq_ref'].isin(account_uniq_references)
        
        duplicates = len(df[df['is_new'] == False])
    
    return df, duplicates
    

def merge_transactions_df(full_df, tmp_df):
    full_df = full_df.append(tmp_df[tmp_df['is_new'] == True][full_df.columns.values]
                                , sort=False, ignore_index=True)
    return full_df
    
def get_transactions_from_files(account_name, list_of_files):
    #first create dataframe of transactions
    #uniq_ref is account_date_description_amount_balance
    #if uniq_ref already in table, do not add it
    #if 10 consecutive rows exist in table, stop importing
    full_df = pd.DataFrame(
        columns=['date','amount','description','balance','uniq_ref','is_new'])
    if len(list_of_files):
        list_of_files.sort(key=path.getmtime, reverse=True)
        print('get_transactions_from_files for account', account_name, list_of_files)
        account_uniq_references = session.query(Transaction).with_entities(Transaction.uniq_ref).all()
        account_uniq_references = [ref[0].replace(' 00:00:00','')  for ref in account_uniq_references]
        # print('account_uniq_references', account_uniq_references) 
        for current_file in list_of_files:
            tmp_df, duplicates = get_transactions_from_file(account_name
                                                            , account_uniq_references
                                                            , current_file)
            if tmp_df is None:
                print('No transactions in file', current_file, 'for account', account_name)
                break
            else: #merge with full_df
                if (len(tmp_df) == duplicates):
                    print('file is a complete duplicate, will stop processing file for account', account_name)
                    break
                else:
                    full_df = merge_transactions_df(full_df, tmp_df)
    else:
        print('No transactions file for account', account_name)
    return full_df

def refresh_account_from_file(account):
    print('refresh_account_from_file for account', account)
    max_id = session.query(func.max(Transaction.id)).scalar()
    if account['dataOrigin'] == 'file':
        if path.exists(account['dataPath']):
            account_name = account['name']
            list_of_files = glob(account['dataPath'] + '/*')
            df = get_transactions_from_files(account_name, list_of_files)
            if df.empty:
                print('DataFrame of transactions to import is empty for account', account_name)
                return
            rowId = (max_id if max_id is not None else 0) + 1
            for index, row in df.iterrows():
                transaction = Transaction(
                    id = rowId,
                    account = account_name,
                    description = row['description'],
                    amount = row['amount'],
                    date = row['date'],
                    group = 'nogroup', #TODO find group automatically
                    origin = 'db',
                    uniq_ref = account_name + '_' + str(row['date']) + '_' + row['description']
                            + '_' + str(row['amount']) + '_' + str(row['balance']),
                )
                rowId += 1
                session.add(transaction)
            session.commit()

#region accounts api to_delete
# def get_account(acc_id):
#    accounts = session.query(BankAccount).filter_by(id = acc_id).one()
#    return jsonify(accounts= accounts.serialize)

# def update_account(acc_id): #,title,author, genre):
# #    updatedBook = session.query(Book).filter_by(id = id).one()
# #    if not title:
# #        updatedBook.title = title
# #    if not author:
# #        updatedBook.author = author
# #    if not genre:
# #        updatedBook.genre = genre
# #    session.add(updatedBook)
# #    session.commit()
#    return 'Updated an BankAccount with id %s' % acc_id

# def delete_account(acc_id):
#    account = session.query(BankAccount).filter_by(id = acc_id).one()
#    session.delete(account)
#    session.commit()
#    return 'Removed BankAccount with id %s' % acc_id
#endregion

def get_groups():
   groups = session.query(CostGroup).all()
   return jsonify(groups= [g.serialize for g in groups])

def insert_groups(newItems, doCommit):
    groups = session.query(CostGroup).all()
    maxId = 0
    for group in groups:
        if (group.id >= maxId):
            maxId = group.id + 1

    for newItem in newItems:
        if session.query(CostGroup).filter_by(name=newItem).scalar() is None:
            group = CostGroup(
                id = maxId,
                name = newItem,
            ) 
            session.add(group)

    if doCommit:
        session.commit()

#region groups api to_delete
# def get_group(gr_id):
#    groups = session.query(CostGroup).filter_by(id = gr_id).one()
#    return jsonify(groups= groups.serialize)

# def update_group(gr_id): #,title,author, genre):
# #    updatedBook = session.query(Book).filter_by(id = id).one()
# #    if not title:
# #        updatedBook.title = title
# #    if not author:
# #        updatedBook.author = author
# #    if not genre:
# #        updatedBook.genre = genre
# #    session.add(updatedBook)
# #    session.commit()
#    return 'Updated a CostGroup with id %s' % gr_id

# def delete_group(gr_id):
#    group = session.query(CostGroup).filter_by(id = gr_id).one()
#    session.delete(group)
#    session.commit()
#    return 'Removed CostGroup with id %s' % gr_id
#endregion

if __name__ == '__main__':
   app.debug = True
   app.run(host='0.0.0.0', port=4996)