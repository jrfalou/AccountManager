import datetime
from flask import jsonify
from database_setup import CostGroup, Transaction

def get_groups(session):
   groups = session.query(CostGroup).all()
   return jsonify(groups= [g.serialize for g in groups])

def insert_groups(session, newItems):
    insertedGroups = []
    for newItem in newItems:
        group = None
        #try and find if already present, in that case, update the values
        if session.query(CostGroup).filter_by(id=newItem['id']).scalar() is not None:
            group = session.query(CostGroup).filter_by(id=newItem['id']).one()
            group.name = newItem['name']
            group.parent = newItem['parent']
        else: #if not present, add to table
            group = CostGroup(
                id = newItem['id'],
                name = newItem['name'],
                parent = newItem['parent'],
            ) 
                        
        insertedGroups.append(group)
        session.add(group)
    session.commit()
