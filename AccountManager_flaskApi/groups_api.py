import datetime
from flask import jsonify
from database_setup import CostGroup, Transaction
from utils import log_proxy, get_logger

class CostGroupsHelper():
    def __init__(self, session):
        self.groups_db = {}
        self.session = session
        self.logger = get_logger(__name__, __file__)
        groups = self.session.query(CostGroup).all()
        for group in groups:
            self.groups_db[group.name] = group
        log_proxy('info', self.logger,
                '<init>',
                'groups_db', len(self.groups_db), 'entries')

    def __str__(self):
        groups = [(group[1].name, group[1].parent) for group in self.groups_db.items()]
        return str(groups)

    def get_parent(self, group):
        if group in self.groups_db:
            return group  if self.groups_db[group].parent == 'root' else self.groups_db[group].parent
        else:
            log_proxy('error', self.logger,
                    '<get_parent>',
                    'no parent for group', group)
            return ''

    def get_groups_list(self):
        return self.groups_db.values()

    def get_groups_json(self):
        return jsonify(groups= [g[1].serialize for g in self.groups_db.items()])

    def insert_groups(self, newItems):
        insertedGroups = []
        for newItem in newItems:
            group = None
            #try and find if already present, in that case, update the values
            if newItem['name'] in self.groups_db:
                group = self.session.query(CostGroup).filter_by(id=newItem['id']).one()
                group.name = newItem['name']
                group.parent = newItem['parent']
            else: #if not present, add to table
                group = CostGroup(
                    id = newItem['id'],
                    name = newItem['name'],
                    parent = newItem['parent'],
                ) 
            self.groups_db[group.name] = group
            insertedGroups.append(group)
            self.session.add(group)
        self.session.commit()
        log_proxy('info', self.logger,
                '<insert_groups>',
                'added groups', insertedGroups)
