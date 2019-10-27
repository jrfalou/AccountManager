#import sys
#creating the mapper code
from sqlalchemy import Column, ForeignKey, Integer, String, Float, Date
#configuration and class code
from sqlalchemy.ext.declarative import declarative_base
#creating foreign key relationship between the tables
#from sqlalchemy.orm import relationship
#configuration
from sqlalchemy import create_engine

#create declarative_base instance
Base = declarative_base()

#create the class Transaction and extend it from the Base Class.
class Transaction(Base):
    __tablename__ = 'transaction'

    id = Column(Integer, primary_key=True)
    origin = Column(String(250), nullable=False) #Manual or db
    account = Column(String(250), nullable=False) #Amex, Santander...
    description = Column(String(250), nullable=False) #Chapel, Couteau, etc...
    amount = Column(Float, nullable=False)
    date = Column(Date, nullable=False)
    group = Column(String(250))

    @property
    def serialize(self):
        return {
            'date':self.date.strftime("%Y-%m-%d"), #.strftime("%m/%d/%Y"),
            'account':self.account,
            'description':self.description.lower().capitalize(),
            'amount':self.amount,
            'group':self.group,
            'origin':self.origin,
            'id':self.id,
            'edited':False,
        }

#create the class CostGroup and extend it from the Base Class.
class CostGroup(Base):
    __tablename__ = 'costgroup'

    id = Column(Integer, primary_key=True)
    name = Column(String(250), nullable=False)
    
    @property
    def serialize(self):
        return {
            'name':self.name,
            'id':self.id,
        }

#create the class BankAccount and extend it from the Base Class.
class BankAccount(Base):
    __tablename__ = 'bankaccount'

    id = Column(Integer, primary_key=True)
    name = Column(String(250), nullable=False)
    balance = Column(Float, nullable=False)
    currency = Column(String(250), nullable=False)

    @property
    def serialize(self):
        return {
            'name':self.name,
            'balance':self.balance,
            'currency':self.currency,
            'id':self.id,
        }

#creates a create_engine instance at the bottom of the file
engine = create_engine('sqlite:///account-manager.db')
Base.metadata.create_all(engine)