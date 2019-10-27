//external libraries imports
import React, { Component } from 'react'
import Grid from '@material-ui/core/Grid'
import { Paper } from '@material-ui/core'

//import my components
import TransactionsGrid from './components/TransactionsGrid'
import GroupsGrid from './components/GroupsGrid'

//below is temp import
// import CheckBoxGroup from './components/CheckBoxGroup'
// import MyTreeView from './components/TreeView'

class App extends Component {
  constructor(props){
    super(props);
    this.state={
      dbTransactions:[],
      allTransactions:[],
      dbGroups:[],
      newGroups:[],
      dbAccounts:[],
      newAccounts:[],
    }
  }

  //#region fetch from/to flask distant Api
  doFetchAll(){
    this.doFetch('transactions', this.state.dbTransactions);
    this.doFetch('groups', this.state.dbGroups);
    this.doFetch('accounts', this.state.dbAccounts);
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

  doPost = (fetchType, transactions) => {
    var mainPath = "http://localhost:4996/";
    var fullPath = mainPath.concat(fetchType);
    
    fetch(fullPath, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(transactions),
    })
    .then(res => res.json())
    .then(
      (result) => {
        return result.value;
      }
    )
    .catch((error) => {
      console.error(error);
    });
  }
  //#endregion

  //#region TransactionsGrid props functions
  //TransactionsGrid.Chip functions
  getEditedCount = () => {
    var editedTransactions = this.state.allTransactions.filter(trans => {
      return (trans.edited === true);
    });
    return editedTransactions.length;
  }

  getAllCount = () => {
    return this.state.allTransactions.length;
  }

  updateDbTransactions = () => {
    var editedTransactions = this.state.allTransactions.filter(trans => {
      return (trans.edited === true);
    });
    this.doPost('transactions', editedTransactions);
  }

  //TransactionsGrid.Modal on save new items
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

  //TransactionsGrid.AgGrid on cell edited
  onGridCellChanged = (cellValueChanged) => {
    var editedTransactions = this.state.allTransactions.filter(trans => {
      return (trans.id === cellValueChanged.data.id);
    });
    editedTransactions.map(t => {
      Object.keys(t).forEach(key => {
        t[key] = cellValueChanged.data[key];
      });
      t.edited = true;
      return t;
    });
  }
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
        <Grid container spacing={2} alignItems={'flex-start'}>
          <Grid item xs={6}>
            <TransactionsGrid 
              //AgGrid props
              allTransactions={this.state.allTransactions}
              onEditedCell={this.onGridCellChanged}
              //Modal props
              onSaveNewTransactions={this.onSaveNewTransactions}
              //Chips props
              getAllTransactionsCount={this.getAllCount}
              getEditedTransactionsCount={this.getEditedCount}
              updateDbTransactions={this.updateDbTransactions}>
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
      </div>
    )
  }
}
export default App