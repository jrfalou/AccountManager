from database_setup import Base
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import datetime

#import from local file
import flask_api as flaskApi
import fx_api as fxApi
import groups_api as groupsApi

if __name__ == '__main__':
    #Connect to Database and create database session
    engine = create_engine('sqlite:///account-manager.db?check_same_thread=False')
    Base.metadata.bind = engine
    DBSession = sessionmaker(bind=engine)
    session = DBSession()

    fx_helper = fxApi.FxHelper(session=session)
    groups_helper = groupsApi.CostGroupsHelper(session=session)

    flask_api = flaskApi.FlaskApi(
        debug_mode=True, 
        session=session, 
        fx_helper=fx_helper, 
        groups_helper=groups_helper)    
    flask_api.setup_routes()

    flask_api.run()