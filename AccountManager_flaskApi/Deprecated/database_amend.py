from sqlalchemy import create_engine, Table, MetaData, Integer, Column, String, Date, Float
from database_setup import Base, Transaction, BankAccount, CostGroup, FxRate
from sqlalchemy.orm import sessionmaker

engine = create_engine('sqlite:///account-manager.db?check_same_thread=False')
# meta = MetaData()
Base.metadata.bind = engine
# FxRate = Table('fxrate', meta,
#     Column('fx_pair', String(60), primary_key=True),
#     Column('rate_dt', Date, primary_key=True),
#     Column('rate_val', Float, nullable=False)
# )

# FxRate.create(bind=engine)

# CostGroup.__table__.drop(engine)
# sql = 'DROP TABLE CostGroup;'
# result = engine.execute(sql)
# session.commit()
# Base.metadata.drop_all(bind=engine, tables=[CostGroup.__table__])
# print(CostGroup.__table__.columns)
# print(Base.metadata.tables.keys())
# CostGroup = Table('costgroup', meta,
#     Column('id', Integer, primary_key=True),
#     Column('name', String(250), nullable=False),
#     Column('parent', String(250), nullable=False)
#     , extend_existing=True, autoload=True, autoload_with=engine
# )
# CostGroup.create(bind=engine)