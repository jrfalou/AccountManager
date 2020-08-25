import datetime
import logging
import os

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

#import from local file
from database_setup import Base
import flask_api as flaskApi
import fx_api as fxApi
import groups_api as groupsApi
import accounts_api as accountsApi
import transactions_api as transactionsApi
from utils import log_proxy, get_logger

if __name__ == '__main__':
    # Create logger
    logging.basicConfig(filename=os.path.dirname(__file__) + '/app_debug.log',
                        filemode='a',
                        level=logging.DEBUG,
                        format='%(asctime)s - [%(levelname)s] - %(message)s',
                        datefmt='%d-%b-%y %H:%M:%S')

    logger = get_logger(__name__, __file__)

    log_proxy('info', logger, '\n')
    log_proxy('info', logger, '----------NEW START----------')

    # Connect to Database and create database session
    db_path = 'sqlite:///' + os.path.dirname(__file__) + '/account-manager.db'
    log_proxy('info', logger, 'create_engine(' + db_path + '?check_same_thread=False)')
    engine = create_engine(db_path + '?check_same_thread=False')
    Base.metadata.bind = engine
    DBSession = sessionmaker(bind=engine)
    session = DBSession()

    log_proxy('info', logger, 'create helpers')
    fx_helper = fxApi.FxHelper(session=session)
    groups_helper = groupsApi.CostGroupsHelper(session=session)
    accounts_helper = accountsApi.AccountsHelper(session=session)
    transactions_helper = transactionsApi.TransactionsHelper(
        session=session,
        fx_helper=fx_helper,
        accounts_helper=accounts_helper, 
        supported_currencies=['EUR', 'GBP', 'USD'])

    log_proxy('info', logger, 'create flask_api')
    flask_api = flaskApi.FlaskApi(
        debug_mode=False,  # True,
        session=session,
        fx_helper=fx_helper,
        groups_helper=groups_helper,
        accounts_helper=accounts_helper,
        transactions_helper=transactions_helper)
    flask_api.setup_routes()

    log_proxy('info', logger, 'flask_api.run()')
    flask_api.run()
