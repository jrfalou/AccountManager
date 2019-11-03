//external libraries imports
import React, { Component } from 'react'

//import material-ui components
import { Paper, Grid, AppBar, Tabs, Tab } from '@material-ui/core'

//import my components
import TransactionsGrid from './components/TransactionsGrid'
import AccountsGrid from './components/AccountsGrid'
import GroupsGrid from './components/GroupsGrid'
import TabPanel from './components/TabPanel'

class App extends Component {
  constructor(props){
    super(props);
    this.state={
      dbTransactions:[],
      allTransactions:[],
      dbGroups:[],
      allGroups:[],
      dbAccounts:[],
      allAccounts:[],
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

  //#region fetch from/to flask distant Api
  doFetchAll(){
    this.doFetch('transactions');
    this.doFetch('groups');
    this.doFetch('accounts');
  }

  doFetch = (fetchType) => {
    var mainPath = "http://localhost:4996/";
    var fullPath = mainPath.concat(fetchType);
    
    fetch(fullPath)
    .then(res => res.json())
    .then(
      (result) => {
        this.setState({
          dbTransactions: fetchType === 'transactions' ? result[fetchType] : this.state.dbTransactions,
          allTransactions: fetchType === 'transactions' ? result[fetchType] : this.state.allTransactions,
          dbGroups: fetchType === 'groups' ? result[fetchType] : this.state.dbGroups,
          dbAccounts: fetchType === 'accounts' ? result[fetchType] : this.state.dbAccounts,
          allAccounts: fetchType === 'accounts' ? result[fetchType] : this.state.allAccounts,
        });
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
          dbTransactions: result['transactions'],
          allTransactions: result['transactions'],
          dbGroups: result['groups'],
          dbAccounts: result['accounts'],
          allAccounts: result['accounts'],
        });
      }
    )
    .catch((error) => {
      console.error(error);
    });
  }
  //#endregion

  //#region elementsGrid props functions
  getEditedCount = (eltType) => {
    var editedElements = this.getAllList(eltType).filter(elt => {
        return (elt.edited === true);
    });
    return editedElements.length;
  }

  getAllCount = (eltType) => {
    return this.getAllList(eltType).length;
  }
  
  updateDbElements = (eltType) => {
    var editedElements = this.getAllList(eltType).filter(elt => {
      return (elt.edited === true);
    });
    this.doPost(eltType, editedElements);
  }

  onGridCellChanged = (eltType, cellValueChanged) => {
    var editedElements = this.getAllList(eltType).filter(elt => {
      return (elt.id === cellValueChanged.data.id);
    });
    editedElements.map(elt => {
      Object.keys(elt).forEach(key => {
        elt[key] = cellValueChanged.data[key];
      });
      elt.edited = true;
      return elt;
    });
  }
  //#endregion

  //#region TransactionsGrid props functions
  onSaveNewTransactions = (newTransactions) => {
    var maxId = Math.max.apply(Math, this.state.allTransactions.map(trans => { return trans.id; }));
    var nextId = maxId + 1;
    var newTransactionsComplete = newTransactions.map(
      newTrans => {
        delete newTrans.tableData;
        var complement = { origin:'Manual', id:nextId, edited:true };
        nextId = nextId + 1;
        newTrans = Object.assign(newTrans, complement);
        return newTrans;
      }
    );
    var allTransactionsNew = this.state.allTransactions.concat(newTransactionsComplete);
    this.setState({allTransactions: allTransactionsNew});  
  }

  onRefreshFromFiles = () => {
    this.doPost('accounts/refreshFromFile/all');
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
            <Grid container spacing={2} alignItems={'flex-start'}>
              <Grid item xs={6}>
                <TransactionsGrid 
                  elementType='transactions'
                  //AgGrid props
                  allElements={this.state.allTransactions}
                  onEditedCell={this.onGridCellChanged}
                  //Menu props
                  onRefreshFromFiles={this.onRefreshFromFiles}
                  //Modal props
                  onSaveNewElements={this.onSaveNewTransactions}
                  //Chips props
                  getAllElementsCount={this.getAllCount}
                  getEditedElementsCount={this.getEditedCount}
                  updateDbElements={this.updateDbElements}>
                </TransactionsGrid>
              </Grid>
              <Grid item xs={6}>
                <Paper>
                  <Grid container spacing={2} direction={'column'}>
                    <Grid item xs={6}>
                      <GroupsGrid groups={ this.state.dbGroups } />
                    </Grid>
                    <Grid item xs={6}>
                      <Paper>
                        {/* <MyTreeView /> */}
                          {/* <CheckBoxGroup rows={accounts} groupName={'Accounts'}/> */}
                      </Paper>
                    </Grid>
                  </Grid>
                </Paper>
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
              <Grid item xs={6}>
                <AccountsGrid 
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
                </AccountsGrid>
              </Grid>
              <Grid item xs={6}>
                <Paper>
                </Paper>
              </Grid>
            </Grid>
          </Paper>
        </TabPanel>
      </div>
    )
  }
}
export default App