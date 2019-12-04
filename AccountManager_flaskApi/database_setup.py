from sqlalchemy import Column, ForeignKey, Integer, String, Float, Date
from sqlalchemy.ext.declarative import declarative_base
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
    uniq_ref = Column(String(250), nullable = False)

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
            'uniq_ref':self.uniq_ref,
        }

    def to_datarow(self):
        return [self.id, 
            self.origin, 
            self.account, 
            self.description, 
            self.amount, 
            self.date, 
            self.group, 
            self.uniq_ref]

#create the class CostGroup and extend it from the Base Class.
class CostGroup(Base):
    __tablename__ = 'costgroup'

    id = Column(Integer, primary_key=True)
    name = Column(String(250), nullable=False)
    parent = Column(String(250), nullable=False)
    
    @property
    def serialize(self):
        return {
            'name':self.name,
            'parent':self.parent,
            'id':self.id,
        }

    def __str__(self):
        return str(self.id) + ',' + self.name + ',' + self.parent

#create the class BankAccount and extend it from the Base Class.
class BankAccount(Base):
    __tablename__ = 'bankaccount'

    id = Column(Integer, primary_key=True)
    name = Column(String(250), nullable=False)
    start_date = Column(Date, nullable=False)
    start_balance = Column(Float, nullable=False)
    current_date = Column(Date, nullable=False)
    current_balance = Column(Float, nullable=False)
    currency = Column(String(250), nullable=False)
    data_origin = Column(String(250), nullable=False) #make it an enum?
    data_path = Column(String(250), nullable=True)

    @property
    def serialize(self):
        return {
            'name':self.name,
            'start_dt':self.start_date.strftime("%Y-%m-%d"),
            'start_balance':self.start_balance,
            'current_dt':self.current_date.strftime("%Y-%m-%d"),
            'current_balance':self.current_balance,
            'currency':self.currency,
            'data_origin':self.data_origin,
            'data_path':self.data_path,
            'id':self.id,
            'edited':False,
        }

    def __str__(self):
        return str(self.id) + ',' + self.name + ',' + self.start_date.strftime("%Y-%m-%d") + ',' + \
            str(self.start_balance) + ',' + self.current_date.strftime("%Y-%m-%d") + ',' + \
            str(self.current_balance) + ',' + self.currency + ',' + self.dataOrigin + ',' + \
            self.dataPath

#create the class BankAccount and extend it from the Base Class.
class FxRate(Base):
    __tablename__ = 'fxrate'

    fx_pair = Column(String(250), primary_key=True)
    rate_dt = Column(Date, primary_key=True)
    rate_val = Column(Float, nullable=False)

    @property
    def serialize(self):
        return {
            'fx_pair':self.fx_pair,
            'rate_dt':self.rate_dt.strftime("%Y-%m-%d"),
            'rate_val':self.rate_val,
        }

    def __str__(self):
        return self.fx_pair + ' ' + self.rate_dt.strftime("%Y-%m-%d") + ' ' + str(self.rate_val)

#creates a create_engine instance at the bottom of the file
engine = create_engine('sqlite:///account-manager.db')
Base.metadata.create_all(bind=engine)
# Base.metadata.create_all(engine)