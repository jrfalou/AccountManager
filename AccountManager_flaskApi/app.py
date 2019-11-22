from database_setup import Base
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import datetime

#import from local file
import flask_api as flaskApi
import fx_api as fxApi
import groups_api as groupsApi
import accounts_api as accountsApi
import transactions_api as transactionsApi

if __name__ == '__main__':
    #Connect to Database and create database session
    engine = create_engine('sqlite:///account-manager.db?check_same_thread=False')
    Base.metadata.bind = engine
    DBSession = sessionmaker(bind=engine)
    session = DBSession()

    fx_helper = fxApi.FxHelper(session=session)
    groups_helper = groupsApi.CostGroupsHelper(session=session)
    accounts_helper = accountsApi.AccountsHelper(session=session)
    transactions_helper = transactionsApi.TransactionsHelper(
        session=session,
        fx_helper=fx_helper,
        accounts_helper=accounts_helper, 
        supported_currencies=['EUR','GBP','USD'])

    flask_api = flaskApi.FlaskApi(
        debug_mode=True, 
        session=session, 
        fx_helper=fx_helper, 
        groups_helper=groups_helper,
        accounts_helper=accounts_helper,
        transactions_helper=transactions_helper)    
    flask_api.setup_routes()

    flask_api.run()