
//external libraries imports
import React, { Component } from 'react'

//import material-ui components
import { Paper, Grid, AppBar, Tabs, Tab, FormControlLabel, Switch, CssBaseline } from '@mui/material'
import { createTheme, ThemeProvider } from '@mui/material/styles'

//import my components
import TransactionsGrid from './components/TransactionsGrid'
import TransactionsSummary from './components/TransactionsSummary'
import AccountsGrid from './components/AccountsGrid'
import GroupsGrid from './components/GroupsGrid'
import TabPanel from './components/TabPanel'

//other import
import moment from 'moment';

class App extends Component {
  constructor(props){
    super(props);
    this.state={
      themeMode: 'dark',
      mainCcy:'EUR',
      dbTransactions:[],
      allTransactions:[],
      editedTransactionIds:[],
      dbGroups:[],
      allGroups:[],
      editedGroupIds:[],
      dbAccounts:[],
      allAccounts:[],
      editedAccountIds:[],
      allBalances:{'EUR': {'accounts': [], 'groups': [],}},
      currentBalances:{'EUR': {'accounts': [], 'groups': [],}},
      filteredBalances:{'EUR': {'accounts': [], 'groups': [],}},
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
      supportedCurrencies: ['EUR','GBP','USD'],
      selectedTab:0,
      accountToCcyPrefix:{'Total': '€ '}
    }
  }

  toggleTheme = () => {
    this.setState({ themeMode: this.state.themeMode === 'dark' ? 'light' : 'dark' });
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

  getCurrencyPrefix = (accountName) => {
    if (!accountName || !this.state.allAccounts || !this.state.allAccounts.length){
      return '';
    }
    const acc = this.state.allAccounts.find(a => a && a.name === accountName);
    const ccy = acc ? acc.currency : '';
    const ccyMap = { 'EUR': '€ ', 'GBP': '£ ', 'USD': '$ ' };
    return ccyMap[ccy] || '';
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
      'currencies': this.state.supportedCurrencies,
    });
  }

  doFetch = (fetchType) => {
    // var mainPath = "http://localhost:4996/";
    var mainPath = "http://192.168.68.120:4996/";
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
        console.log('ERROR fetch', error);
        this.setState({
          //isLoaded: false,
          // error
        });
      }
    )
    .catch((e) => console.log(`Error! ${e.message}`));
  }

  doPost = (fetchType, elements) => {
    // var mainPath = "http://localhost:4996/";
    var mainPath = "http://192.168.68.120:4996/";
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
      console.error('ERROR post', error);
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
      }
      
      var selectedIds = cellValueChanged.api.getSelectedRows().map(row => row['id']);
      var editedElements = this.getAllList(eltType).filter(elt => {
          return (selectedIds.includes(elt.id)) || (elt.id === cellValueChanged.data.id);
      });
      var editedIds = this.state.editedTransactionIds;
      editedElements.map(elt => {
          elt.edited = true;
          if (editedIds.indexOf(elt.id) < 0){
              editedIds.push(elt.id);
          }
          elt[cellValueChanged.colDef.field] = cellValueChanged.newValue;
          return elt;
      });
      this.setState({
          editedTransactionIds: eltType === 'transactions' ? editedIds : this.state.editedTransactionIds,
          allTransactions: this.state.allTransactions, //eltType === 'transactions' ? 
          editedAccountIds: eltType === 'accounts' ? editedIds : this.state.editedAccountIds,
          editedGroupIds: eltType === 'groups' ? editedIds : this.state.editedGroupIds,
      });
  }
  //#endregion

  //#region TransactionsGrid props functions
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
  
  onRefreshFromFiles = () => {
    this.doPost('accounts/refreshFromFile/all');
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
  onAddAccount = row => {
    var maxId = Math.max.apply(Math, this.state.allAccounts.map(acc => { return acc.id; }));
    var nextId = maxId + 1;
    row['id']=nextId;
    var allAccountsNew = this.state.allAccounts.concat(row);
    this.setState({
      allAccounts: allAccountsNew, 
      editedAccountIds: this.state.editedAccountIds.concat(nextId),
    });
  }
  //#endregion

  //#region GroupsGrid props functions
  onAddGroup = row => {
    var maxId = Math.max.apply(Math, this.state.allGroups.map(grp => { return grp.id; }));
    var nextId = maxId + 1;
    row['id']=nextId;
    var allGroupsNew = this.state.allGroups.concat(row);
    this.setState({
      allGroups: allGroupsNew, 
      editedGroupIds: this.state.editedGroupIds.concat(nextId),
    });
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
  }

  componentWillUnmount() {
    clearInterval(this.timer);
    this.timer = null;
  }
  //#endregion

  render() {
    const theme = createTheme({
      palette: { 
        mode: this.state.themeMode,
        background: {
          default: this.state.themeMode === 'dark' ? '#121212' : '#fafafa',
        },
      },
      typography: {
        fontSize: 14,
      },
      components: {
        MuiButton: { defaultProps: { size: 'small' } },
        MuiTextField: { defaultProps: { size: 'small' } },
        MuiIconButton: { defaultProps: { size: 'small' } },
        MuiChip: { defaultProps: { size: 'small' } },
        MuiFormControl: { defaultProps: { margin: 'dense' } },
        MuiRadio: { defaultProps: { size: 'small' } },
        MuiTabs: { defaultProps: { variant: 'standard' } },
        MuiTab: { defaultProps: { iconPosition: 'start' } },
      },
    });
    return (
      <ThemeProvider theme={theme}>
      <CssBaseline />
      <div> 
        <AppBar position="static">
          <Grid container alignItems={'center'}>
            <Grid item xs={9}>
              <Tabs value={this.state.selectedTab} onChange={this.handleTabChange} aria-label="simple tabs example">
                <Tab label="Transactions" {...this.a11yProps(0)} />
                <Tab label="Analysis" {...this.a11yProps(1)} />
                <Tab label="Ref Data" {...this.a11yProps(2)} />
              </Tabs>
            </Grid>
            <Grid item xs={3} style={{ display: 'flex', justifyContent: 'flex-end', paddingRight: 8 }}>
              <FormControlLabel
                control={<Switch checked={this.state.themeMode === 'dark'} onChange={this.toggleTheme} color="default" />}
                label={this.state.themeMode === 'dark' ? 'Dark' : 'Light'}
              />
            </Grid>
          </Grid>
        </AppBar>   
        <TabPanel value={this.state.selectedTab} index={0}>
          <Paper>
            <Grid container spacing={1} alignItems={'flex-start'}>
              <Grid item xs={6}>
                <TransactionsGrid 
                  themeMode={this.state.themeMode}
                  hasFocus={this.state.selectedTab === 0}
                  elementType='transactions'
                  //AgGrid props
                  getCurrencyPrefix={this.getCurrencyPrefix}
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
                  themeMode={this.state.themeMode}
                  groups={this.state.allGroups}
                  getCurrencyPrefix={this.getCurrencyPrefix}
                  currentBalancesAccounts={this.state.currentBalances[this.state.mainCcy]['accounts']}
                  currentBalancesGroups={this.state.currentBalances[this.state.mainCcy]['groups']}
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
                <AccountsGrid 
                  themeMode={this.state.themeMode}
                  hasFocus={this.state.selectedTab === 2}
                  elementType='accounts'
                  //AgGrid props
                  accounts={this.state.allAccounts}
                  onEditedCell={this.onGridCellChanged}
                  currencies={this.state.supportedCurrencies}
                  //Modal props
                  onAddAccount={this.onAddAccount}
                  //Chips props
                  editedAccountIds={this.state.editedAccountIds}
                  updateDbElements={this.updateDbElements}
                  deleteDbElements={this.deleteDbElements}>
                </AccountsGrid>
              </Grid>
              <Grid item xs={3}>
                <GroupsGrid 
                  themeMode={this.state.themeMode}
                  hasFocus={this.state.selectedTab === 2}
                  elementType='groups'
                  //AgGrid props
                  groups={this.state.allGroups}
                  onEditedCell={this.onGridCellChanged}
                  //Modal props
                  onAddGroup={this.onAddGroup}
                  //Chips props
                  editedGroupIds={this.state.editedGroupIds}
                  updateDbElements={this.updateDbElements}
                  deleteDbElements={this.deleteDbElements}>
                </GroupsGrid>
              </Grid>
            </Grid>
          </Paper>
        </TabPanel>
      </div>
      </ThemeProvider>
    )
  }
}
export default App