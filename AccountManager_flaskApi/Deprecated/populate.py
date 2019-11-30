from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
#Let’s import our Book and Base classes from our database_setup.py file
from database_setup import Transaction, CostGroup, BankAccount, Base
import pandas

engine = create_engine('sqlite:///account-manager.db')
# Bind the engine to the metadata of the Base class so that the
# declaratives can be accessed through a DBSession instance
Base.metadata.bind = engine

DBSession = sessionmaker(bind=engine)
# A DBSession() instance establishes all conversations with the database
# and represents a "staging zone" for all the objects loaded into the
# database session object.
session = DBSession()

#import transactions from Amex csv file
# dateparse = lambda x: pandas.datetime.strptime(x, '%d/%m/%Y')
# df = pandas.read_csv(
#     'C:/Users/J/OneDrive/Account_Manager_JS/Amex/ofx.csv', 
#     names=['date','amount','description','process_date',''],
#     parse_dates = ['date'],
#     date_parser = dateparse,
#     index_col = 1)
# # print(df.iloc[1:30,0])
# rowId = 1
# for index, row in df.iterrows():
#     # if (rowId > 5):
#     #     break
#     transaction = Transaction(
#         id = rowId,
#         account = 'Amex',
#         description = row['description'],
#         amount = row['amount'],
#         date = row['date'],
#         group = 'nogroup',
#         origin = 'db',
#     )
#     rowId += 1
#     session.add(transaction)
# session.commit()

# account = BankAccount(
#     id = 1,
#     name = 'Santander',
#     balance = 500,
#     currency = 'GBP',
#     dataOrigin = 'file',
#     dataPath = 'C:/Users/J/OneDrive/Account_Manager_JS/Amex/',
# )
# session.add(account)
# account1 = BankAccount(
#     id = 2,
#     name = 'Revolut_EUR',
#     balance = 250,
#     currency = 'EUR',
#     dataOrigin = 'manual',
#     dataPath = '', #C:/Users/J/OneDrive/Account_Manager_JS/Revolut_EUR/',
# )
# session.add(account1)
# account2 = BankAccount(
#     id = 3,
#     name = 'Revolut_GBP',
#     balance = 300,
#     currency = 'GBP',
#     dataOrigin = 'file',
#     dataPath = 'C:/Users/J/OneDrive/Account_Manager_JS/Revolut_GBP/',
# )
# session.add(account2)
# session.commit()

group1 = CostGroup(
    id = 1,
    name = 'noGroup',
)
# session.add(group1)
group2 = CostGroup(
    id = 2,
    name = 'Home',
)
# session.add(group2)
# session.commit()

#to read content of table
#session.query(Book).all() – this will return a list of all the books
#session.query(Book).first() – this will return the first result or ‘None’ if the result doesn’t contain a row

#update entry
# editedBook = session.query(Book).filter_by(id=1).one()
# editedBook.author = "Sylvia Plath"
# session.add(editedBook)
# session.commit()

#delete entry
# transactionsToDelete = session.query(Transaction).delete()
# session.delete(transactionsToDelete)
# session.commit()