import datetime
import pandas as pd
from os import path
from glob import glob
from flask import jsonify
from sqlalchemy import func

from database_setup import BankAccount, Transaction
import utils
import balances_api as balancesApi

def get_accounts(session):
   accounts = session.query(BankAccount).all()
   return jsonify(accounts= [a.serialize for a in accounts])

def insert_accounts(session, newItems):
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

def get_account_current_balances(session, fx_helper, groups_helper):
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

    params_json = {
        'accounts': [
            { 
                'name': account,
                'start_balance': accounts_dates[account][0],
                'start_date': accounts_dates[account][1],
                'end_date': accounts_dates[account][2],
            } for account in accounts_dates
        ], 
        'groups': [
            {'name': 'all'},
        ], 
        'periods': [
            {
                'start_date': '2000-01-01',
                'end_date': '3000-01-01',
            },
        ],
        'currencies' : ['EUR','GBP','USD'],
    }

    return balancesApi.get_balances(
        session=session, 
        fx_helper=fx_helper, 
        groups_helper=groups_helper, 
        params_json=params_json, 
        get_type='current')
    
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
        if not utils.validate_date_format(df['Date'].iloc[1], date_format):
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
    
def get_transactions_from_files(session, account_name, list_of_files):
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

def refresh_account_from_file(session, account):
    print('refresh_account_from_file for account', account)
    max_id = session.query(func.max(Transaction.id)).scalar()
    if account['dataOrigin'] == 'file':
        if path.exists(account['dataPath']):
            account_name = account['name']
            list_of_files = glob(account['dataPath'] + '/*')
            df = get_transactions_from_files(session, account_name, list_of_files)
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
