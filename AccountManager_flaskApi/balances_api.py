import datetime
from flask import jsonify

from database_setup import Transaction, BankAccount, CostGroup

class DateFilteredSummary:
    def __init__(self, start_balance):
        self.credit = 0
        self.debit = 0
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
    # print(summaries_list)
    for summary in summaries_list:
        summaries['credit' + str(summary_i)] = summary.credit
        summaries['debit' + str(summary_i)] = summary.debit
        summaries['net' + str(summary_i)] = summary.net()
        summary_i += 1
    # print(summaries)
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

def get_balances(session, fx_helper, params_json='', get_type=''):
    if params_json == '':
        params_json = get_default_balances_json()

    print('get_balances', get_type, params_json)

    accounts, groups, periods, currencies = get_summaries_params(params_json=params_json)
    
    all_spendings = session.query(Transaction).with_entities(
        Transaction.account
        , Transaction.group
        , Transaction.amount
        , Transaction.date).all()
    accounts_ccy = session.query(BankAccount).with_entities(
        BankAccount.name
        , BankAccount.currency).all()
    groups_parent = session.query(CostGroup).with_entities(CostGroup.name, CostGroup.parent).all()

    account_ccies = {account.name: account.currency for account in accounts_ccy}
    group_parents = {group.name: group.parent for group in groups_parent}

    #balances is a dictionary with currencies as keys
    #balances[ccy][0]: accounts balances for ccy
    #balances[ccy][1]: groups balances for ccy    
    balances = {ccy: ({},{}) for ccy in currencies} 

    all_accounts_mode = 'all' in accounts
    all_groups_mode = 'all' in groups
    for ccy in balances:
        total_start_balance = 0
        if not all_accounts_mode:
            for account in accounts:
                balances[ccy][0][account] = [DateFilteredSummary(accounts[account].start_balance) for period in periods]
                start_dt = datetime.datetime(accounts[account].start_date.year, 
                                            accounts[account].start_date.month, 
                                            accounts[account].start_date.day)
                start_balance_fx = 1 if ccy == account_ccies[account] \
                                        else fx_helper.get_rate(account_ccies[account] + '/' + ccy, start_dt)
                total_start_balance += accounts[account].start_balance * start_balance_fx
        if not all_groups_mode:
            for group in groups:
                parent_group = group_parents[group]
                if parent_group not in balances[ccy][1]:
                    balances[ccy][1][parent_group] = [DateFilteredSummary(0) for period in periods]

        balances[ccy][0]['Total'] = [DateFilteredSummary(total_start_balance) for period in periods]
        balances[ccy][1]['Total'] = [DateFilteredSummary(0) for period in periods]

    for spending in all_spendings:
        account = spending[0]
        group = spending[1]
        amount = spending[2]
        transaction_dt = spending[3]
        transaction_datetime = datetime.datetime(transaction_dt.year, transaction_dt.month, transaction_dt.day)

        if (not all_accounts_mode and account not in balances[currencies[0]][0]) or (not all_groups_mode and group not in balances[currencies[0]][1]):
            continue
        
        period_i = 0
        for period in periods:
            if transaction_dt >= period[0] and transaction_dt <= period[1]:
                if account in accounts and not accounts[account].is_valid_date(transaction_dt):
                    continue
                for ccy in balances:
                    if account not in balances[ccy][0]:
                        balances[ccy][0][account] = [DateFilteredSummary(0) for period in periods]
                    if group not in balances[ccy][1]:
                        parent_group = group_parents[group]
                        if parent_group not in balances[ccy][1]:
                            balances[ccy][1][parent_group] = [DateFilteredSummary(0) for period in periods]
                    amount_fx = amount * fx_helper.get_rate(account_ccies[account] + '/' + ccy, transaction_datetime)
                    balances[ccy][0][account][period_i].credit -= (amount_fx if amount_fx < 0 else 0) 
                    balances[ccy][0][account][period_i].debit -= (amount_fx if amount_fx > 0 else 0)
                    balances[ccy][1][parent_group][period_i].credit -= (amount_fx if amount_fx < 0 else 0) 
                    balances[ccy][1][parent_group][period_i].debit -= (amount_fx if amount_fx > 0 else 0)
                    balances[ccy][0]['Total'][period_i].credit -= (amount_fx if amount_fx < 0 else 0) 
                    balances[ccy][0]['Total'][period_i].debit -= (amount_fx if amount_fx > 0 else 0)
                    balances[ccy][1]['Total'][period_i].credit -= (amount_fx if amount_fx < 0 else 0) 
                    balances[ccy][1]['Total'][period_i].debit -= (amount_fx if amount_fx > 0 else 0)
            period_i += 1
                
    all_balances = {
        ccy: {
            'accounts': [get_period_summaries(a, balances[ccy][0][a]) for a in get_sorted_elts_from_dict(balances[ccy][0])],
            'groups': [get_period_summaries(a, balances[ccy][1][a]) for a in get_sorted_elts_from_dict(balances[ccy][1])],
        } for ccy in balances
    }
    
    fx_helper.memory_to_db()

    if get_type == 'all':
        return jsonify(allBalances= all_balances)
    elif get_type == 'filtered':
        return jsonify(filteredBalances= all_balances)
    elif get_type == 'current':
        return jsonify(currentBalances = all_balances)