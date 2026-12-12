from datetime import datetime, date
import pandas as pd
import numpy as np
import time
import tabula
from os import path
from glob import glob
from flask import jsonify
from sqlalchemy import func

import utils
from database_setup import BankAccount, Transaction
import balances_api as balancesApi

class AccountsHelper:
    def __init__(self, session):
        self.accounts_db = {}
        self.session = session
        self.logger = utils.get_logger(__name__, __file__)
        accounts = self.session.query(BankAccount).all()
        for account in accounts:
            self.accounts_db[account.name] = account
        utils.log_proxy('info', self.logger,
                '<init>',
                'accounts_db', len(self.accounts_db), 'entries')

    def __str__(self):
        accounts = [(account[1].name, ) for account in self.accounts_db.items()]
        return str(accounts)

    def get_account_ccy(self, account_name):
        return self.accounts_db[account_name].currency
        
    def get_accounts_list(self):
        return self.accounts_db.values()

    def get_accounts_json(self):
        return jsonify(accounts= [a[1].serialize for a in self.accounts_db.items()])
    
    def insert_accounts(self, newItems):
        insertedAccounts = []
        for newItem in newItems:
            account = None
            #try and find if already present, in that case, update the values
            if newItem['name'] in self.accounts_db:
                account = self.session.query(BankAccount).filter_by(id=newItem['id']).one()
                account.name = newItem['name']
                account.start_date = datetime.strptime(newItem['start_dt'], '%Y-%m-%d').date()
                account.start_balance = newItem['start_balance']
                account.current_date = datetime.strptime(newItem['current_dt'], '%Y-%m-%d').date()
                account.current_balance = newItem['current_balance']
                account.currency = newItem['currency']
                account.data_origin = newItem['data_origin']
                account.data_path = newItem['data_path']
            else: #if not present, add to table
                account = BankAccount(
                    id = newItem['id'],
                    name = newItem['name'],
                    start_date = datetime.strptime(newItem['start_dt'], '%Y-%m-%d').date(),
                    start_balance = newItem['start_balance'],
                    current_date = datetime.strptime(newItem['current_dt'], '%Y-%m-%d').date(),
                    current_balance = newItem['current_balance'],
                    currency = newItem['currency'],
                    data_origin = newItem['data_origin'],
                    data_path = newItem['data_path'],
                ) 
            self.accounts_db[account.name] = account         
            insertedAccounts.append(account)
            self.session.add(account)
        self.session.commit()
        utils.log_proxy('info', self.logger,
                '<insert_accounts>',
                'added accounts',
                insertedAccounts)

    def get_account_current_balances(self, fx_helper, groups_helper, transactions_helper):
        params_json = {
            'accounts': [
                { 
                    'name': account[0],
                    'start_balance': account[1].start_balance,
                    'start_date': account[1].start_date.strftime("%Y-%m-%d"),
                    'end_date': date.today().strftime("%Y-%m-%d"),
                } for account in self.accounts_db.items()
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
            fx_helper=fx_helper, 
            groups_helper=groups_helper, 
            accounts_helper=self,
            transactions_helper=transactions_helper,
            params_json=params_json, 
            get_type='current')
    
    def get_transactions_from_file(self, account_name, account_uniq_references, current_file):
        utils.log_proxy('info', self.logger,
                '<get_transactions_from_file>',
                account_name,
                path.basename(current_file))
        df = None
        duplicates = 0
        try:
            if account_name.lower().find('santander') > -1:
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
                if not utils.validate_date_format(df['Date'].iloc[0], date_format):
                    date_format = '%Y-%m-%d'
                df['date'] = df.apply(lambda row: datetime.strptime(row['Date'], date_format).date(), axis=1)
            elif account_name.lower().find('amex') > -1:
                if current_file[-3:] == 'csv':
                    if path.basename(current_file)[:8] == 'activity':
                        if account_name == 'Amex_blue':
                            dateparse = lambda x: datetime.strptime(x, '%m/%d/%Y')
                        else:
                            dateparse = lambda x: \
                                datetime.strptime(x, '%d/%m/%y') if len(x) == 8 \
                                else datetime.strptime(x, '%d/%m/%Y')
                        df = pd.read_csv(
                            current_file,
                            header=0)
                        df['Date'] = df['Date'].apply(dateparse)
                        df = df.rename(columns={
                            'Date': 'date', 'Description': 'description', 'Amount': 'amount', 'Montant': 'amount'
                        })
                        df['balance'] = -1
                        if account_name == 'Amex_blue':
                            df['amount'] = df['amount'].str.replace(',', '.').astype(float)
                    else:
                        dateparse = lambda x: datetime.strptime(x, '%d/%m/%Y')
                        df = pd.read_csv(
                            current_file,
                            names=['date','reference','amount','description','process_date','balance'])
                        df['date'] = df['date'].apply(dateparse)
                    df = df.fillna(-1.)
                    df['date'] = df.apply(lambda row: row['date'].date(), axis=1)
                elif current_file[-3:] == 'xls':
                    df = pd.read_excel(current_file)
                    dateparse = lambda x: datetime.strptime(x, '%d %b %Y')
                    df = pd.read_excel(
                        current_file,
                        skiprows=range(int(df.index[df['Unnamed: 0'] == 'Date'].tolist()[0])),
                        header=1)
                    df['Date'] = df['Date'].apply(dateparse)
                    df = df.rename(columns={ 
                        'Amount': 'amount',
                        'Description': 'description',
                        'Date Processed': 'process_date'})
                    df['amount'] = df['amount'].str.replace('£', '').str.replace(',', '').astype(float)
                    df['balance'] = -1.0
                    df['date'] = df.apply(lambda row: row['Date'].date(), axis=1)
            elif account_name.lower().find('nationwide') > -1:
                dateparse = lambda x: datetime.strptime(x, '%d %b %Y')
                df = pd.read_csv(
                    current_file,
                    skiprows=[0,1,2,3], 
                    encoding = "ISO-8859-1")
                df['Date'] = df['Date'].apply(dateparse)
                df['amount'] = df.fillna('0').apply(
                                                lambda row: -float(row['Paid in'].replace('£','').replace(',','')) 
                                                if row['Paid out']=='0' 
                                                else float(row['Paid out'].replace('£','').replace(',',''))
                                            , axis=1)
                df = df.rename(columns={'Date': 'date', 'Description': 'description', 'Balance': 'balance'})
                df['date'] = df.apply(lambda row: row['date'].date(), axis=1)
            elif account_name.lower().startswith('hl_'):
                dateparse = lambda x: datetime.strptime(x, '%d/%m/%Y')
                df = pd.read_csv(
                    current_file,  
                    skiprows = [0,1,2,3,4], 
                    encoding = "ISO-8859-1")
                df['Trade date'] = df['Trade date'].apply(dateparse)
                df['balance'] = -1
                df['Value (£)'] = -df['Value (£)']
                df = df.rename(columns={'Trade date': 'date', 'Description': 'description', 'Value (£)': 'amount'})
                df['date'] = df.apply(lambda row: row['date'].date(), axis=1)
            elif account_name.lower().find('n26') > -1:
                parse_date_ = 'Date' if path.basename(current_file)[:20] == 'n26-csv-transactions' else 'Booking Date'
                dateparse = lambda x: datetime.strptime(x, '%Y-%m-%d')
                df = pd.read_csv(
                    current_file)
                df[parse_date_] = df[parse_date_].apply(dateparse)
                df['balance'] = -1 
                df['Amount (EUR)'] = -df['Amount (EUR)']
                df = df.rename(columns={
                    parse_date_: 'date', 'Payee': 'description', 'Amount (EUR)': 'amount',
                    'Partner Name': 'description'}) 
                df['date'] = df.apply(lambda row: row['date'].date(), axis=1)
            elif account_name.lower().find('revolut') > -1:
                if 'account-statement' in current_file:
                    dateparse = lambda x: datetime.strptime(x, '%Y-%m-%d %H:%M:%S')
                    df = pd.read_csv(
                        current_file,
                        sep=',')
                    df['Completed Date'] = df['Completed Date'].apply(dateparse)
                    df = df.rename(columns={
                        'Balance': 'balance', 'Description': 'description', 'Amount': 'amount'
                    })
                    df['amount'] = -df['amount']
                    df['date'] = df.apply(lambda row: row['Completed Date'].date(), axis=1)
                else:
                    def revolut_dateparse(x):
                        try:
                            return datetime.strptime(x, '%d %B %Y')
                        except:
                            try:
                                return datetime.strptime(x, '%d %b')
                            except:
                                return datetime.strptime(x, '%d %b %Y')
                    df = pd.read_csv(
                        current_file,
                        sep = ';')
                    df['Completed Date'] = df['Completed Date'].apply(revolut_dateparse)
                    df = df.rename(columns={ ' Balance (EUR)': 'balance', 'Reference': 'description',
                        'Paid Out (EUR)': 'Money Out', 'Paid In (EUR)': 'Money In'}) 
                    df = df.rename(columns={ ' Balance (GBP)': 'balance', 
                        'Paid Out (GBP)': 'Money Out', 'Paid In (GBP)': 'Money In'}) 
                    df = df.rename(columns={ ' Balance (USD)': 'balance', 
                        'Paid Out (USD)': 'Money Out', 'Paid In (USD)': 'Money In'}) 
                    df['amount'] = df.fillna('0').apply(
                        lambda row: -float(str(row['Money In']).replace(',', '')) 
                        if row['Money Out']=='0' 
                        else float(str(row['Money Out']).replace(',', ''))
                        , axis=1)
                    df['date'] = df.apply(
                        lambda row: row['Completed Date'].date()
                        if row['Completed Date'].year != 1900
                        else datetime(
                            datetime.now().year, 
                            row['Completed Date'].month, 
                            row['Completed Date'].day).date()
                        , axis=1)
            elif account_name.lower().find('cynergy') > -1:
                df = pd.read_excel(current_file, skiprows=[0,1,2,3,4,5,6])
                df['amount'] = df.fillna('0').apply(
                    lambda row: -float(row['Paid in']) 
                        if row['Paid out']=='0' 
                        else float(row['Paid out'])
                    , axis=1)
                df['date'] = df.apply(lambda row: datetime.strptime(row['Value'],'%d/%m/%y').date(), axis=1)
                df = df.rename(columns={'Payment details': 'description', 'Balance': 'balance'})
            elif account_name.lower().find('hsbc') > -1:
                if current_file[-3:] == 'pdf':
                    df = tabula.read_pdf(current_file, pages='all', lattice=True, columns=[100, 200, 400, 500])
                    df = pd.DataFrame(
                        data=df[0].iloc[3:].values,
                        columns=['date', '1', 'description', 'debit', 'credit', '2', '3', '4'])\
                            .drop(['1','2','3','4'], axis=1)
                    df['amount'] = df.fillna('0').apply(
                        lambda row: -float(str(row['credit']).replace(' ','').replace(',', '.')) 
                            if float(str(row['debit']).replace(' ','').replace(',', '.')) == 0
                            else -float(str(row['debit']).replace(' ','').replace(',', '.'))
                        , axis=1)
                    df['date'] = df.apply(lambda row: datetime.strptime(row['date'],'%d/%m/%Y').date(), axis=1)
                    df['balance'] = -1
                else:  # if current_file[-3:] == 'csv':
                    dateparse = lambda x: datetime.strptime(x, '%d/%m/%Y').date() if x != 'Solde au' else x
                    df = pd.read_csv(
                        current_file,
                        encoding='ISO-8859-1',
                        skiprows=[0,1,2],
                        header=0,
                        delimiter=';')[:-1]
                    for c in ['Date Valeur', 'Date Operation']:
                        df[c] = df[c].apply(dateparse)
                    df = df.rename(
                        columns={
                            'Date Valeur': 'date',
                            ('Libelle' if df['Date Valeur'].min() > date(2023, 2, 15) else 'Tiers'): 'description',
                            'Montant': 'amount'
                        })
                    df['amount'] = df.fillna('0').apply(
                        lambda row: -float(str(row['amount']).replace(',', '.')), axis=1)
                    df['balance'] = -1
            elif account_name.lower().startswith('bourso'):
                mode0 = datetime.fromtimestamp(path.getctime(current_file)) < datetime(2022, 1, 10)
                mode1 = datetime.fromtimestamp(path.getctime(current_file)) < datetime(2026, 12, 12)
                df = pd.read_csv(
                    current_file,
                    header=0,
                    delimiter=';',
                    encoding='latin1' if mode0 else None,  # this used to be necessary to handle accents but for some reason it's not from January 2022...
                    parse_dates=['dateOp', 'dateVal'] if mode1 else ['Date Opération', 'Date Valeur'])

                if mode1:
                    df = df.rename(                        
                        columns={
                            'dateOp': 'date',
                            'label': 'description',
                            'accountbalance': 'balance'})
                else:
                    df = df.rename(
                        columns={
                            'Date Opération': 'date',
                            'Libellé': 'description',
                            'Solde': 'amount',
                            'Solde.1': 'balance'})
                # remove accents
                cols = df.select_dtypes(include=[np.object_]).columns
                df[cols] = df[cols].apply(
                    lambda x: x.str.normalize('NFKD').str.encode('ascii', errors='ignore').str.decode('utf-8'))
                
                if isinstance(df['date'].iloc[0], pd.Timestamp): 
                    df['date'] = df['date'].dt.date

                df['amount'] = df.fillna('0').apply(
                    lambda row: -float(str(row['amount']).replace(' ', '').replace(',', '.')), axis=1)
                
                # boursorama rearranges latest transactions from last report into new report
                # so balances are not matching on those transactions and it creates dupes -> remove balance
                # mark as tmp opertions with value date as they will be renamed in the next file and would create dupes
                if account_name in ['Bourso_current', 'Bourso_joint']:
                    df['balance'] = 0
                    tmp_mask = df['dateVal'].isna() if mode1 else df['Date Valeur'].isna()
                    df.loc[tmp_mask, 'description'] = 'TMP_' + df.loc[tmp_mask, 'description']

            elif account_name.lower().startswith('ccf'):
                dateparse = lambda x: datetime.strptime(x, '%d/%m/%Y').date()
                df = pd.read_csv(
                    current_file,
                    header=0,
                    delimiter=';').rename(
                        columns={
                            'Date operation': 'date',
                            'Libelle': 'description',
                            'accountbalance': 'balance'})
                for c in ['Date valeur', 'date']:
                    df[c] = df[c].apply(dateparse)
                df['amount'] = df.fillna('0').apply(
                    lambda row: -float(str(row['Credit']).replace(' ','').replace(',', '.')) 
                        if float(str(row['Debit']).replace(' ','').replace(',', '.')) == 0
                        else float(str(row['Debit']).replace(' ','').replace(',', '.')),
                    axis=1)
                df['balance'] = -1
        except:
            df = None
            utils.log_proxy('exception', self.logger,
                '<get_transactions_from_file>',
                account_name,
                path.basename(current_file))

        if df is not None:
            df['uniq_ref'] = account_name + '_' + df['date'].astype(str) + '_' \
                + df['description'] + '_' + df['amount'].astype(str) + '_' + df['balance'].astype(str)
            df['is_new']=~df['uniq_ref'].isin(account_uniq_references)
            new_refs = list(df[df['is_new']==True]['uniq_ref'])
            account_uniq_references += new_refs

            duplicates = len(df[df['is_new'] == False])
        
        return df, duplicates

    def merge_transactions_df(self, full_df, tmp_df):
        full_df = pd.concat([
            full_df,
            tmp_df[tmp_df['is_new'] == True][full_df.columns.values]
        ], sort=False, ignore_index=True)
        return full_df
        
    def get_transactions_from_files(self, account_name, transactions_helper, list_of_files):
        #first create dataframe of transactions
        #uniq_ref is account_date_description_amount_balance
        #if uniq_ref already in table, do not add it
        #if 10 consecutive rows exist in table, stop importing
        full_df = pd.DataFrame(
            columns=['date','amount','description','balance','uniq_ref','is_new'])
        if len(list_of_files):
            list_of_files.sort(key=path.getmtime, reverse=True)
            if account_name.lower().find('revolut') > -1:
                #for revolut accounts, we process only the last file
                list_of_files = list_of_files[:1]
                file_year = int(time.ctime(path.getctime(list_of_files[0]))[-4:])
                if file_year != datetime.now().year:
                    utils.log_proxy('info', self.logger,
                            '<get_transactions_from_files>',
                            account_name,
                            'no valid file to import')
                    return full_df

            utils.log_proxy('debug', self.logger,
                    '<get_transactions_from_files>',
                    account_name,
                    list_of_files)
            account_uniq_references = transactions_helper.get_uniq_references()
            for current_file in list_of_files:
                tmp_df, duplicates = self.get_transactions_from_file(account_name
                                                                , account_uniq_references
                                                                , current_file)
                if tmp_df is None:
                    utils.log_proxy('info', self.logger,
                            '<get_transactions_from_files>',
                            'No transactions in file',
                            current_file,
                            'for account',
                            account_name)
                    break
                else: #merge with full_df
                    if (len(tmp_df) == duplicates):
                        utils.log_proxy('info', self.logger,
                                '<get_transactions_from_files>',
                                'file is a complete duplicate,',
                                'will stop processing file for account',
                                account_name)
                        break
                    else:
                        full_df = self.merge_transactions_df(full_df, tmp_df)
        else:
            utils.log_proxy('info', self.logger,
                    '<get_transactions_from_files>',
                    'No transactions file for account',
                    account_name)
        return full_df

    def refresh_account_from_file(self, account, transactions_helper):
        utils.log_proxy('info', self.logger,
                '<refresh_account_from_file>',
                account)
        new_transactions = []
        next_transaction_id = transactions_helper.get_next_id()
        if account['data_origin'] == 'file':
            data_path = path.expanduser('~') + '/' + utils.get_path(account['data_path'])
            if path.exists(data_path):
                account_name = account['name']
                list_of_files = glob(data_path + '/*')
                df = self.get_transactions_from_files(
                    account_name=account_name, 
                    transactions_helper=transactions_helper, 
                    list_of_files=list_of_files)
                if df.empty:
                    utils.log_proxy('info', self.logger,
                            '<refresh_account_from_file>',
                            'DataFrame of transactions to import is empty for account',
                            account_name)
                    return
                for _, row in df.iterrows():
                    transaction = Transaction(
                        id = next_transaction_id,
                        account = account_name,
                        description = row['description'],
                        amount = row['amount'],
                        date = row['date'],
                        group = 'root_nogroup', #TODO find group automatically
                        origin = 'db',
                        uniq_ref = account_name + '_' + str(row['date']) + '_' + str(row['description'])
                                + '_' + str(row['amount']) + '_' + str(row['balance']),
                    )
                    next_transaction_id += 1
                    new_transactions.append(transaction)
                transactions_helper.insert_transactions(new_transactions)
