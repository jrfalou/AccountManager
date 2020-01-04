import datetime
from flask import jsonify
import pandas as pd
from database_setup import Transaction, BankAccount, CostGroup

class DateFilteredSummary:
    def __init__(self, start_balance, credit=0, debit=0):
        self.credit = credit
        self.debit = debit
        self.start_balance = start_balance

    def __str__(self):
        return 'credit:' + str(self.credit) + ', debit:' + str(self.debit) + ', net:' + str(self.net())

    def net(self):
        return self.credit + self.debit + self.start_balance

class AccountSummaryParams:
    def __init__(self, name, start_dt, end_dt, start_balance):
        self.name = name
        self.start_date = start_dt
        self.end_date = end_dt
        self.start_balance = start_balance

    def is_valid_date(self, dt):
        return self.start_date == 0 or self.end_date == 0 or (dt >= self.start_date and dt <= self.end_date)

def get_accounts_params(params_json_accounts):
    return {
        account['name']:
            AccountSummaryParams(
                account['name'],
                datetime.datetime.strptime(account['start_date'], "%Y-%m-%d").date() if 'start_date' in account else 0,
                datetime.datetime.strptime(account['end_date'], "%Y-%m-%d").date() if 'end_date' in account else 0,
                account['start_balance'] if 'start_balance' in account else 0
            ) for account in params_json_accounts
    }

def get_summaries_params(params_json):
    accounts = {}
    groups = []
    periods = []
    currencies = []
    if 'accounts' in params_json:
        accounts = get_accounts_params(params_json['accounts'])
    if 'groups' in params_json:
        groups = [group['name'] for group in params_json['groups']]
    if 'periods' in params_json:
        periods = [
            (
                datetime.datetime.strptime(period['start_date'], "%Y-%m-%d").date(),
                datetime.datetime.strptime(period['end_date'], "%Y-%m-%d").date()
            ) 
        for period in params_json['periods']]
    if 'currencies' in params_json:
        currencies = params_json['currencies']

    return (accounts, groups, periods, currencies)

def get_period_summaries(elt, summaries_list):
    summaries = {'name': elt}
    summary_i = 1
    for summary in summaries_list:
        summaries['credit' + str(summary_i)] = summary.credit
        summaries['debit' + str(summary_i)] = summary.debit
        summaries['net' + str(summary_i)] = summary.net()
        summary_i += 1
    return summaries

def get_sorted_elts_from_dict(elts_dict):
    sorted_elts = list(elts_dict.keys())
    sorted_elts.sort()
    if 'Total' in sorted_elts:
        sorted_elts.remove('Total')
        sorted_elts.append('Total') 
    return sorted_elts

def get_default_balances_json():
    params_json = {
        'accounts': [
            {'name': 'all'},
        ], 
        'groups': [
            {'name': 'all'},
        ], 
        'periods': [
            {
                'start_date': '2000-01-01',
                'end_date': '3000-01-01',
            },
            {
                'start_date': '2000-01-01',
                'end_date': '3000-01-01',
            }
        ],
        'currencies': ['EUR', 'GBP', 'USD'],
    }
    return params_json

def get_balances(fx_helper
                , groups_helper
                , accounts_helper
                , transactions_helper
                , params_json=''
                , get_type=''):
    if params_json == '':
        params_json = get_default_balances_json()
    
    #TMP
    print(1, datetime.datetime.now())

    print('get_balances', get_type, params_json)

    #TMP
    print(2, datetime.datetime.now())

    #1. get summary params
    accounts, groups, periods, currencies = get_summaries_params(params_json=params_json)
    if 'all' in accounts:
        accounts_list = [account.name for account in accounts_helper.get_accounts_list()]
    else:
        accounts_list = list(accounts.keys())
    if 'all' in groups:
        groups = [group.name for group in groups_helper.get_groups_list()]

    #TMP
    print(3, datetime.datetime.now())
    
    #2. get all transactions as a dataframe based on filtered accounts and groups
    all_spendings_df = transactions_helper.transactions_df[(transactions_helper.transactions_df['account'].isin(accounts_list)) \
                                                        & (transactions_helper.transactions_df['group'].isin(groups))]

    #3 filter on periods
    if get_type == 'current':
        periods_df = all_spendings_df.copy()
        for account in accounts_list:
            periods_df = periods_df[(periods_df['account'] != account) 
                                    | ((periods_df['date'] >= accounts[account].start_date) 
                                        & (periods_df['date'] <= accounts[account].end_date))]
    else:
        periods_df = [all_spendings_df[(all_spendings_df['date'] >= period[0]) & (all_spendings_df['date'] <= period[1])] for period in periods]
  
    # all_spendings_df[all_spendings_df['account']=='Santander_current'].to_csv('test.csv')
    # print(periods_df[0][periods_df[0]['group']=='Rent'])

    #TMP
    print(4, datetime.datetime.now())
    
    #balances is a dictionary with currencies as keys, this will help on the client end
    #balances[ccy][0]: {accounts balances for ccy}
    #balances[ccy][1]: {groups balances for ccy}    
    balances = {ccy: 
                    ({account: [] for account in (accounts_list + ['Total'])},
                    {group: [] for group in (groups + ['Total'])}) 
                for ccy in currencies}

    #3. iterate on currencies
    for ccy in currencies:
        get_balances_for_ccy(fx_helper, accounts_helper,
            periods_df, accounts_list,
            accounts, groups, periods,
            ccy,
            get_type, 
            balances)
    
    #TMP
    print(5, datetime.datetime.now())
                
    all_balances = {
        ccy: {
            'accounts': [get_period_summaries(a, balances[ccy][0][a]) for a in get_sorted_elts_from_dict(balances[ccy][0])],
            'groups': [get_period_summaries(a, balances[ccy][1][a]) for a in get_sorted_elts_from_dict(balances[ccy][1])],
        } for ccy in balances
    }

    #TMP
    print(6, datetime.datetime.now())
    
    fx_helper.memory_to_db()

    #TMP
    print(7, datetime.datetime.now())

    if get_type == 'all':
        return jsonify(allBalances= all_balances)
    elif get_type == 'filtered':
        return jsonify(filteredBalances= all_balances)
    elif get_type == 'current':
        return jsonify(currentBalances = all_balances)

def get_balances_for_ccy(fx_helper, accounts_helper,
                            periods_df, accounts_list,
                            accounts, groups, periods,
                            ccy, 
                            get_type, 
                            balances):
    if get_type == 'current':
        accounts_df = -periods_df.groupby('account').sum()['amount']
        groups_df = periods_df.groupby('group')['credit_' + ccy, 'debit_' + ccy].sum()
        total_accounts = 0
        for account in accounts_list:
            if account in accounts_df.index:
                credit_amount = max(0, accounts_df.loc[account]) + max(0, accounts[account].start_balance if account in accounts else 0) 
                debit_amount = min(0, accounts_df.loc[account]) + min(0, accounts[account].start_balance if account in accounts else 0)
                fx_rate = fx_helper.get_rate_latest(accounts_helper.get_account_ccy(account) + '/' + ccy)
                balances[ccy][0][account].append(DateFilteredSummary(0, credit_amount * fx_rate, debit_amount * fx_rate))
            else:
                balances[ccy][0][account].append(DateFilteredSummary(0, 0, 0))
            total_accounts += balances[ccy][0][account][0].net()
        for group in groups:
            if group in groups_df.index:
                balances[ccy][1][group].append(DateFilteredSummary(
                    0, 
                    groups_df.loc[group]['credit_' + ccy], 
                    groups_df.loc[group]['debit_' + ccy]))
            else:
                balances[ccy][1][group].append(DateFilteredSummary(0, 0, 0))
        balances[ccy][0]['Total'].append(DateFilteredSummary(
            0, 
            max(0, total_accounts), 
            min(0, total_accounts)))
        balances[ccy][1]['Total'].append(DateFilteredSummary(
            0, 
            groups_df['credit_' + ccy].sum(), 
            groups_df['debit_' + ccy].sum()))
    else:
        for period_i in range(len(periods)):
            accounts_df = periods_df[period_i].groupby('account')['credit_' + ccy, 'debit_' + ccy].sum()
            groups_df = periods_df[period_i].groupby('group')['credit_' + ccy, 'debit_' + ccy].sum()
            for account in accounts_list:
                if account in accounts_df.index:
                    balances[ccy][0][account].append(DateFilteredSummary(
                        0, 
                        accounts_df.loc[account]['credit_' + ccy] + max(0, accounts[account].start_balance if account in accounts else 0), 
                        accounts_df.loc[account]['debit_' + ccy] + min(0, accounts[account].start_balance if account in accounts else 0)))
                else:
                    balances[ccy][0][account].append(DateFilteredSummary(0, 0, 0))
            for group in groups:
                if group in groups_df.index:
                    balances[ccy][1][group].append(DateFilteredSummary(
                        0, 
                        groups_df.loc[group]['credit_' + ccy], 
                        groups_df.loc[group]['debit_' + ccy]))
                else:
                    balances[ccy][1][group].append(DateFilteredSummary(0, 0, 0))

            balances[ccy][0]['Total'].append(DateFilteredSummary(
                0, 
                accounts_df['credit_' + ccy].sum(), 
                accounts_df['debit_' + ccy].sum()))
            balances[ccy][1]['Total'].append(DateFilteredSummary(
                0, 
                groups_df['credit_' + ccy].sum(), 
                groups_df['debit_' + ccy].sum()))

