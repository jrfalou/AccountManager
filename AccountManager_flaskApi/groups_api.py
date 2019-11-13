import datetime
from flask import jsonify
from database_setup import CostGroup, Transaction

def get_groups(session):
   groups = session.query(CostGroup).all()
   return jsonify(groups= [g.serialize for g in groups])

def insert_groups(session, newItems, doCommit):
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
            # print('get_group_filter_dates', group)
            dico[group['name']] = (datetime.datetime.strptime(group['filter_dates']['startDate1'], "%Y-%m-%d").date()
                                    , datetime.datetime.strptime(group['filter_dates']['endDate1'], "%Y-%m-%d").date())
        return dico

def get_group_balances(session, params_json='', get_type=''):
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
