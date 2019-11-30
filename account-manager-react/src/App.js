//external libraries imports
import React, { Component } from 'react'

//import material-ui components
import { Paper, Grid, AppBar, Tabs, Tab } from '@material-ui/core'

//import my components
import TransactionsGrid from './components/TransactionsGrid'
import TransactionsSummary from './components/TransactionsSummary'
// import AccountsGrid from './components/AccountsGrid'
// import GroupsGrid from './components/GroupsGrid'
import TabPanel from './components/TabPanel'

import moment from 'moment';

class App extends Component {
  constructor(props){
    super(props);
    this.state={
      mainCcy:'GBP',
      dbTransactions:[],
      allTransactions:[],
      editedTransactionIds:[],
      dbGroups:[],
      allGroups:[],
      editedGroupIds:[],
      dbAccounts:[],
      allAccounts:[],
      editedAccountIds:[],
      allBalances:{'GBP': {'accounts': [], 'groups': [],}},
      currentBalances:{'GBP': {'accounts': [], 'groups': [],}},
      filteredBalances:{'GBP': {'accounts': [], 'groups': [],}},
      filterPeriods: [
        { 
          start_date: moment().startOf('year').format('YYYY-MM-DD'),
          end_date: moment().format('YYYY-MM-DD'),
        },
        {
          start_date: moment().add(-1, 'y').startOf('year').format('YYYY-MM-DD'),
          end_date: moment().add(-1, 'y').format('YYYY-MM-DD'),
        }
      ],
      summaryCurrencies: ['EUR','GBP','USD'],
      selectedTab:0,
    }
  }

  getAllList = (eltType) => {
    var allElements = [];
    if (eltType ==='transactions'){
      allElements = this.state.allTransactions;
    }else if (eltType ==='accounts'){
      allElements = this.state.allAccounts;
    }else if (eltType ==='groups'){
      allElements = this.state.allGroups;
    }
    return allElements;
  }

  getEditedIds = (eltType) => {
    var editedIds = [];
    if (eltType ==='transactions'){
      editedIds = this.state.editedTransactionIds;
    }else if (eltType ==='accounts'){
      editedIds = this.state.editedAccountIds;
    }else if (eltType ==='groups'){
      editedIds = this.state.editedGroupIds;
    }
    return editedIds;
  }

  //#region fetch from/to flask distant Api
  doFetchAll(){
    this.doFetch('all_db');
    // this.getFilteredBalances();
  }

  getFilteredBalances = () => {
    this.doPost('balances/filtered', { 
      'accounts': [{'name': 'all'},], 
      'groups': [{'name': 'all'},], 
      'periods': this.state.filterPeriods,
      'currencies': this.state.summaryCurrencies,
    });
  }

  doFetch = (fetchType) => {
    var mainPath = "http://localhost:4996/";
    var fullPath = mainPath.concat(fetchType);
    
    fetch(fullPath)
    .then(res => res.json())
    .then(
      (result) => {
        if (fetchType === 'transactions'){
          this.setState({ dbTransactions: result[fetchType], allTransactions: result[fetchType],
            editedTransactionIds: [] });
        }else if(fetchType === 'groups'){
          this.setState({ dbGroups: result[fetchType], allGroups: result[fetchType],
          editedAccountIds: [] });
        }else if(fetchType === 'accounts'){
          this.setState({ dbAccounts: result[fetchType], allAccounts: result[fetchType],
          editedAccountIds: [] });
        }else if(fetchType === 'balances/all'){
          this.setState({ allBalances: result['allBalances'] });
        }else if(fetchType === 'balances/current'){
          this.setState({ currentBalances: result['currentBalances'] });
        }else if(fetchType === 'balances/filtered'){
          this.setState({ filteredBalances: result['filteredBalances'] });
        }else if(fetchType === 'all_db'){
          this.setState({ 
            dbTransactions: result['transactions'], 
            allTransactions: result['transactions'],
            editedTransactionIds: [], 
            dbGroups: result['groups'], 
            allGroups: result['groups'],
            editedGroupIds: [],
            dbAccounts: result['accounts'], 
            allAccounts: result['accounts'],
            editedAccountIds: [],
            allBalances: result['allBalances'],
            currentBalances: result['currentBalances'],
          }, this.getFilteredBalances);
        }
      },
      (error) => {
        console.log('ERROR');
        this.setState({
          //isLoaded: false,
          // error
        });
      }
    )
    .catch((e) => console.log(`Error! ${e.message}`));
  }

  doPost = (fetchType, elements) => {
    var mainPath = "http://localhost:4996/";
    var fullPath = mainPath.concat(fetchType);
    
    fetch(fullPath, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(elements),
    })
    .then(res => res.json())
    .then(
      (result) => {
        this.setState({
          dbTransactions: result['transactions'] ? result['transactions'] : this.state.dbTransactions,
          allTransactions: result['transactions'] ? result['transactions'] : this.state.allTransactions,
          editedTransactionIds: result['transactions'] ? [] : this.state.editedTransactionIds,
          dbGroups: result['groups'] ? result['groups'] : this.state.dbGroups,
          allGroups: result['groups'] ? result['groups'] : this.state.allGroups,
          editedGroupIds: result['groups'] ? [] : this.state.editedGroupIds,
          dbAccounts: result['accounts'] ? result['accounts'] : this.state.dbAccounts,
          allAccounts: result['accounts'] ? result['accounts'] : this.state.allAccounts,
          editedAccountIds: result['accounts'] ? [] : this.state.editedAccountIds,
          allBalances: result['allBalances'] ? result['allBalances'] : this.state.allBalances,
          currentBalances: result['currentBalances'] ? result['currentBalances'] : this.state.currentBalances,
          filteredBalances: result['filteredBalances'] ? result['filteredBalances'] : this.state.filteredBalances,
        }, (fetchType !== 'balances/filtered' ? this.getFilteredBalances : null));
      }
    )
    .catch((error) => {
      console.error(error);
    });
  }
  //#endregion

  //#region elementsGrid props functions 
  updateDbElements = (eltType) => {
    var editedElements = this.getAllList(eltType).filter(elt => {
      return (elt.edited === true);
    });
    this.doPost(eltType, editedElements);
  }
  
  deleteDbElements = (eltType, rows) => {
    if (rows.length){
      this.doPost(eltType + '/delete', rows);
    }
  }

  onGridCellChanged = (eltType, cellValueChanged) => {
    if (cellValueChanged.oldValue === cellValueChanged.newValue){
      return;
    }else{
      console.log('onGridCellChanged',cellValueChanged.oldValue,cellValueChanged.newValue,
        typeof cellValueChanged.oldValue, typeof cellValueChanged.newValue)
    }
    
    var editedElements = this.getAllList(eltType).filter(elt => {
      return (elt.id === cellValueChanged.data.id);
    });
    var editedIds = this.state.editedTransactionIds;
    editedElements.map(elt => {
      elt.edited = true;
      if (editedIds.indexOf(elt.id) < 0){
        editedIds.push(elt.id);
      }
      return elt;
    });
    this.setState({
      editedTransactionIds: editedIds
    });
  }
  //#endregion

  //#region TransactionsGrid props functions
  onSaveNewTransactions = (newTransactions) => {
    var maxId = Math.max.apply(Math, this.state.allTransactions.map(trans => { return trans.id; }));
    var nextId = maxId + 1;
    var newIds = [];
    var newTransactionsComplete = newTransactions.map(
      newTrans => {
        delete newTrans.tableData;
        var complement = { origin:'Manual', id:nextId, edited:true };
        newIds.push(nextId);
        nextId = nextId + 1;
        newTrans = Object.assign(newTrans, complement);
        return newTrans;
      }
    );
    var allTransactionsNew = this.state.allTransactions.concat(newTransactionsComplete);
    this.setState({
      allTransactions: allTransactionsNew, 
      editedTransactionIds: this.state.editedTransactionIds.concat(newIds)
    });  
  }

  onRefreshFromFiles = () => {
    this.doPost('accounts/refreshFromFile/all');
    // this.getFilteredBalances();
  }
  //#endregion

  //#region TransactionsSummary props functions
  onSetFilteredDates = (startDt1, endDt1, startDt2, endDt2) => {
    this.setState( { 
      filterPeriods: [
        { 
          start_date: moment(startDt1).format('YYYY-MM-DD'),
          end_date: moment(endDt1).format('YYYY-MM-DD'),
        },
        { 
          start_date: moment(startDt2).format('YYYY-MM-DD'),
          end_date: moment(endDt2).format('YYYY-MM-DD'),
        },
      ],
    }, this.getFilteredBalances);
  }
  //#endregion

  //#region AccountsGrid props functions
  onSaveNewAccounts = (newAccounts) => {
    var maxId = Math.max.apply(Math, this.state.allAccounts.map(acc => { return acc.id; }));
    var nextId = maxId + 1;
    var newAccountsComplete = newAccounts.map(
      newAcc => {
        delete newAcc.tableData;
        var complement = { id:nextId, edited:true };
        nextId = nextId + 1;
        newAcc = Object.assign(newAcc, complement);
        return newAcc;
      }
    );
    var allAccountsNew = this.state.allAccounts.concat(newAccountsComplete);
    this.setState({allAccounts: allAccountsNew});  
  }
  //#endregion

  //#region GroupsGrid props functions
  onSaveNewGroups = (newGroups) => {
    var maxId = Math.max.apply(Math, this.state.allGroups.map(grp => { return grp.id; }));
    var nextId = maxId + 1;
    var newGroupsComplete = newGroups.map(
      newGrp => {
        delete newGrp.tableData;
        var complement = { id:nextId, edited:true };
        nextId = nextId + 1;
        newGrp = Object.assign(newGrp, complement);
        return newGrp;
      }
    );
    var allGroupsNew = this.state.allGroups.concat(newGroupsComplete);
    this.setState({allGroups: allGroupsNew});  
  }
  //#endregion

  //#region bootstrap table
  onAddTransaction = row => {
    var maxId = Math.max.apply(Math, this.state.allTransactions.map(trans => { return trans.id; }));
    var nextId = maxId + 1;
    row['id']=nextId;
    var allTransactionsNew = this.state.allTransactions.concat(row);
    this.setState({
      allTransactions: allTransactionsNew, 
      editedTransactionIds: this.state.editedTransactionIds.concat(nextId),
    });
  }
  //#region tabs functions
  a11yProps = index => {
    return {
      id: `simple-tab-${index}`,
      'aria-controls': `simple-tabpanel-${index}`,
    };
  }

  handleTabChange = (event, newValue) => {
    this.setState({ selectedTab: newValue });
  };
  //#endregion

  //#region component mount events
  componentDidMount() {
    this.doFetchAll();
    //this.timer = setInterval(() => this.doFetch(), 5000);
    // console.log('componentDidMount');
    // this.setState({allTransactions: this.state.dbTransactions});
  }

  componentWillUnmount() {
    clearInterval(this.timer);
    this.timer = null;
  }
  //#endregion

  render() {
    return (
      <div> 
        <AppBar position="static">
          <Tabs value={this.state.selectedTab} onChange={this.handleTabChange} aria-label="simple tabs example">
            <Tab label="Transactions" {...this.a11yProps(0)} />
            <Tab label="Analysis" {...this.a11yProps(1)} />
            <Tab label="Ref Data" {...this.a11yProps(2)} />
          </Tabs>
        </AppBar>   
        <TabPanel value={this.state.selectedTab} index={0}>
          <Paper>
            <Grid container spacing={1} alignItems={'flex-start'}>
              <Grid item xs={6}>
                <TransactionsGrid 
                  elementType='transactions'
                  //AgGrid props
                  transactions={this.state.allTransactions}
                  onEditedCell={this.onGridCellChanged}
                  accounts={this.state.allAccounts}
                  groups={this.state.allGroups}
                  //Menu props
                  onRefreshFromFiles={this.onRefreshFromFiles}
                  //Modal props
                  onAddTransaction={this.onAddTransaction}
                  //Chips props
                  editedTransactionIds={this.state.editedTransactionIds}
                  updateDbElements={this.updateDbElements}
                  deleteDbElements={this.deleteDbElements}>
                </TransactionsGrid>
              </Grid>
              <Grid item xs={6}>
                <TransactionsSummary 
                  currentBalancesAccounts={this.state.currentBalances[this.state.mainCcy]['accounts']}
                  filteredBalancesAccounts={this.state.filteredBalances[this.state.mainCcy]['accounts']}
                  filteredBalancesGroups={this.state.filteredBalances[this.state.mainCcy]['groups']}
                  filterDates={this.state.filterPeriods}
                  setDates={this.onSetFilteredDates}/>
              </Grid>
            </Grid>
          </Paper>
        </TabPanel>
        <TabPanel value={this.state.selectedTab} index={1}>
        PUT ANALYSIS HERE
       </TabPanel>
        <TabPanel value={this.state.selectedTab} index={2}>
          <Paper>
            <Grid container spacing={2} alignItems={'flex-start'}>
              <Grid item xs={9}>
                {/* <AccountsGrid 
                  elementType='accounts'
                  //AgGrid props
                  allElements={this.state.allAccounts}
                  onEditedCell={this.onGridCellChanged}
                  //Modal props
                  onSaveNewElements={this.onSaveNewAccounts}
                  //Chips props
                  getAllElementsCount={this.getAllCount}
                  getEditedElementsCount={this.getEditedCount}
                  updateDbElements={this.updateDbElements}>
                </AccountsGrid> */}
              </Grid>
              <Grid item xs={3}>
                {/* <GroupsGrid 
                  elementType='groups'
                  //AgGrid props
                  allElements={this.state.allGroups}
                  onEditedCell={this.onGridCellChanged}
                  //Modal props
                  onSaveNewElements={this.onSaveNewGroups}
                  //Chips props
                  getAllElementsCount={this.getAllCount}
                  getEditedElementsCount={this.getEditedCount}
                  updateDbElements={this.updateDbElements}>
                </GroupsGrid> */}
              </Grid>
            </Grid>
          </Paper>
        </TabPanel>
      </div>
    )
  }
}
export default App