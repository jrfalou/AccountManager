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


@app.route('/accounts/balances/all', methods=['GET'])
def allBalanceFunction():
    return get_account_balances(get_type='all')
    
@app.route('/accounts/balances/filtered', methods=['POST'])
def filteredBalanceFunction():
    return get_account_balances(params_json=request.json, get_type='filtered')

@app.route('/accounts/balances/current', methods=['GET'])
def currentBalanceFunction():
    return get_account_current_balances(get_type='current')
        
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
    if request.method == 'GET':
        return get_groups()
    # elif request.method == 'POST':
    #     return insert_accounts(request.json)

@app.route('/groups/balances/all', methods=['GET'])
def allGroupBalanceFunction():
    return get_group_balances(get_type='all')
    
@app.route('/groups/balances/filtered', methods=['POST'])
def filteredGroupBalanceFunction():
    return get_group_balances(params_json=request.json, get_type='filtered')
        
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

@app.route('/all_db', methods=['GET'])
def allFunction():
    return get_all_db()

def get_all_db():
    all_accounts = json.loads(get_accounts().data)
    all_account_balances = json.loads(get_account_balances(get_type='all').data)
    all_current_balances = json.loads(get_account_current_balances().data)
    all_groups = json.loads(get_groups().data)
    all_transactions = json.loads(get_transactions().data)
    return dict(itertools.chain(all_accounts.items()
                                , all_account_balances.items()
                                , all_current_balances.items()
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
            account.start_date = datetime.datetime.strptime(newItem['start_dt'], '%Y-%m-%d').date()
            account.start_balance = newItem['start_balance']
            account.current_date = datetime.datetime.strptime(newItem['current_dt'], '%Y-%m-%d').date()
            account.current_balance = newItem['current_balance']
            account.currency = newItem['currency']
            account.dataOrigin = newItem['dataOrigin']
            account.dataPath = newItem['dataPath']
        else: #if not present, add to table
            account = BankAccount(
                id = newItem['id'],
                name = newItem['name'],
                start_date = datetime.datetime.strptime(newItem['start_dt'], '%Y-%m-%d').date(),
                start_balance = newItem['start_balance'],
                current_date = datetime.datetime.strptime(newItem['current_dt'], '%Y-%m-%d').date(),
                current_balance = newItem['current_balance'],
                currency = newItem['currency'],
                dataOrigin = newItem['dataOrigin'],
                dataPath = newItem['dataPath'],
            ) 
                        
        insertedAccounts.append(account)
        session.add(account)
    session.commit()
    return get_all_db()

def get_account_current_balances():
    all_accounts = session.query(BankAccount).with_entities(
                                                            BankAccount.name
                                                            , BankAccount.start_date
                                                            , BankAccount.start_balance).all()
    accounts_dates = {}
    for account in all_accounts:
        account_name = account[0]
        start_dt = account[1].strftime("%Y-%m-%d")
        start_balance = account[2]
        accounts_dates[account_name] = (start_balance, start_dt, datetime.date.today().strftime("%Y-%m-%d"))

    accounts = [
                    { 
                        'name': account
                        , 'start_balance': accounts_dates[account][0]
                        , 'filter_dates': { 
                            'startDate1': accounts_dates[account][1]
                            , 'endDate1': accounts_dates[account][2]
                            , 'startDate2': accounts_dates[account][1]
                            , 'endDate2': accounts_dates[account][1]
                        }
                    } for account in accounts_dates
                ]
    params_json = {'accounts': accounts }
    return get_account_balances(params_json=params_json, get_type='current')
    
def get_account_filter_dates(params_json=''):
    if params_json == '':
        return { 'all': (0
                        , datetime.date(2000, 1, 1)
                        , datetime.date(3000, 1, 1)
                        , datetime.date(2000, 1, 1)
                        , datetime.date(3000, 1, 1)
                        ) 
                }
    else:
        dico = {}
        for account in params_json['accounts']:
            print(account)
            start_balance = account['start_balance'] if 'start_balance' in account else 0
            dico[account['name']] = (start_balance
                                    , datetime.datetime.strptime(account['filter_dates']['startDate1'], "%Y-%m-%d").date()
                                    , datetime.datetime.strptime(account['filter_dates']['endDate1'], "%Y-%m-%d").date()
                                    , datetime.datetime.strptime(account['filter_dates']['startDate2'], "%Y-%m-%d").date()
                                    , datetime.datetime.strptime(account['filter_dates']['endDate2'], "%Y-%m-%d").date())
        return dico

def get_account_balances(params_json='', get_type=''):
    if params_json != '':
        print('params_json',params_json)
    
    dates_dico = get_account_filter_dates(params_json)
    all_mode = 'all' in dates_dico

    balances = {}
    all_spendings = session.query(Transaction).with_entities(
                                                            Transaction.account
                                                            , Transaction.amount
                                                            , Transaction.date).all()
    acc_total = (0, 0, 0, 0, 0, 0)
    for spending in all_spendings:
        account = spending[0]

        if all_mode:
            start_date1 = dates_dico['all'][1]
            end_date1 = dates_dico['all'][2]
            start_date2 = dates_dico['all'][3]
            end_date2 = dates_dico['all'][4]
            start_balance = 0
        elif account not in dates_dico:
            continue
        else:
            start_date1 = dates_dico[account][1]
            end_date1 = dates_dico[account][2]
            start_date2 = dates_dico[account][3]
            end_date2 = dates_dico[account][4]
            start_balance = dates_dico[account][0]

        if account not in balances:
            balances[account] = (0, 0 , start_balance, 0, 0, 0)
            acc_total = (acc_total[0], acc_total[1], acc_total[2] + start_balance
                        , acc_total[3], acc_total[4], acc_total[5])

        if spending[2] >= start_date1 and spending[2] <= end_date1:
            amount = spending[1]
            balances[account] = (balances[account][0] - (amount if amount < 0 else 0) 
                                , balances[account][1] - (amount if amount > 0 else 0)
                                , balances[account][2] - amount
                                , balances[account][3]
                                , balances[account][4]
                                , balances[account][5])
            acc_total = (acc_total[0] - (amount if amount < 0 else 0)
                        , acc_total[1] - (amount if amount > 0 else 0)
                        , acc_total[2] - amount
                        , acc_total[3]
                        , acc_total[4]
                        , acc_total[5])
        if spending[2] >= start_date2 and spending[2] <= end_date2:
            amount = spending[1]
            balances[account] = (balances[account][0] 
                                , balances[account][1]
                                , balances[account][2]
                                , balances[account][3] - (amount if amount < 0 else 0)
                                , balances[account][4] - (amount if amount > 0 else 0)
                                , balances[account][5] - amount)
            acc_total = (acc_total[0]
                        , acc_total[1]
                        , acc_total[2]
                        , acc_total[3] - (amount if amount < 0 else 0)
                        , acc_total[4] - (amount if amount > 0 else 0)
                        , acc_total[5] - amount)

    # print('balances',balances)
    balances['Total'] = acc_total
    all_balances = [{'account':a, 'credit1':b[0], 'debit1':b[1], 'balance1':b[2]
                                , 'credit2':b[3], 'debit2':b[4], 'balance2':b[5]
                    } for (a,b) in balances.items()] 
    # print('all_balances',all_balances)
    if get_type == 'all':
        return jsonify(accountsBalances= all_balances)
    elif get_type == 'filtered':
        return jsonify(filteredAccountsBalances= all_balances)
    elif get_type == 'current':
        return jsonify(currentAccountsBalances = all_balances)

def validate_date_format(date_text, date_format):
    try:
        datetime.datetime.strptime(date_text, date_format)
        return True
    except ValueError:
        #raise ValueError("Incorrect data format, should be YYYY-MM-DD")
        return False

def get_transactions_from_file(account_name, account_uniq_references, current_file):
    print('get_transactions_from_file', account_name, current_file)
    df = None
    duplicates = 0
    if account_name.lower().find('santander') > -1:
        # dateparse = lambda x: pd.datetime.strptime(x, '%d/%m/%Y')
        df = pd.read_html(
            current_file
            , skiprows={0,1,4}
            , header=1)[0]
        df['amount'] = df.fillna('0').apply(
                                        lambda row: -float(row['Money in'].replace('£','').replace(',','')) 
                                        if row['Money Out']=='0' 
                                        else float(row['Money Out'].replace('£','').replace(',',''))
                                    , axis=1)
        if 'Balance' not in df.columns:
            df['Balance'] = -1 
        df = df.rename(columns={ 'Balance': 'balance', 'Description': 'description' }) 
        df = df[pd.notnull(df['Date'])]
        df = df[df['description']!='INITIAL BALANCE']
        date_format = '%d/%m/%Y'
        if not validate_date_format(df['Date'].iloc[1], date_format):
            date_format = '%Y-%m-%d'
        df['date'] = df.apply(lambda row: datetime.datetime.strptime(row['Date'], date_format), axis=1)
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
        new_refs = list(df[df['is_new']==True]['uniq_ref'])
        account_uniq_references += new_refs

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
                    uniq_ref = account_name + '_' + str(row['date']) + '_' + str(row['description'])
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

def get_group_filter_dates(params_json=''):
    if params_json == '':
        return { 'all': (datetime.date(2000, 1, 1), datetime.date(3000, 1, 1)) }
    else:
        dico = {}
        for group in params_json['groups']:
            print('get_group_filter_dates', group)
            dico[group['name']] = (datetime.datetime.strptime(group['filter_dates']['startDate1'], "%Y-%m-%d").date()
                                    , datetime.datetime.strptime(group['filter_dates']['endDate1'], "%Y-%m-%d").date())
        return dico

def get_group_balances(params_json='', get_type=''):
    if params_json != '':
        print('params_json',params_json)
    
    dates_dico = get_group_filter_dates(params_json)
    all_mode = 'all' in dates_dico

    balances = {}
    all_spendings = session.query(Transaction).with_entities(
                                                            Transaction.group
                                                            , Transaction.amount
                                                            , Transaction.date).all()
    grp_total = (0, 0, 0)
    for spending in all_spendings:
        group = spending[0]

        if all_mode:
            start_date = dates_dico['all'][0]
            end_date = dates_dico['all'][1]
        elif group not in dates_dico:
            continue
        else:
            start_date = dates_dico[group][0]
            end_date = dates_dico[group][1]

        if group not in balances:
            balances[group] = (0, 0, 0)
            grp_total = (grp_total[0], grp_total[1], grp_total[2])

        if spending[2] < start_date or spending[2] > end_date:
            continue

        amount = spending[1]
        balances[group] = (balances[group][0] - (amount if amount < 0 else 0) 
                            , balances[group][1] - (amount if amount > 0 else 0)
                            , balances[group][2] - amount)
        grp_total = (grp_total[0] - (amount if amount < 0 else 0)
                    , grp_total[1] - (amount if amount > 0 else 0)
                    , grp_total[2] - amount)

    # print('balances',balances)
    balances['Total'] = grp_total
    all_balances = [{'group':a, 'credit':b[0], 'debit':b[1], 'balance':b[2]} for (a,b) in balances.items()] 
    if get_type == 'all':
        return jsonify(groupsBalances= all_balances)
    elif get_type == 'filtered':
        return jsonify(filteredGroupsBalances= all_balances)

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