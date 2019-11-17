from sqlalchemy import create_engine, Table, MetaData, Column, String, Date, Float
# from database_setup import Base, Transaction, BankAccount, CostGroup, FxRate

engine = create_engine('sqlite:///account-manager.db?check_same_thread=False')
meta = MetaData()

FxRate = Table('fxrate', meta,
    Column('fx_pair', String(60), primary_key=True),
    Column('rate_dt', Date, primary_key=True),
    Column('rate_val', Float, nullable=False)
)

FxRate.create(bind=engine)