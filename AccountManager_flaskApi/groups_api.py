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
