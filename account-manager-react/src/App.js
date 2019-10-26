//external libraries imports
import React, { Component } from 'react'
import Grid from '@material-ui/core/Grid'
import { Paper } from '@material-ui/core'

//import my components
import TransactionsGrid from './components/TransactionsGrid'

//below is temp import
import CheckBoxGroup from './components/CheckBoxGroup'
import TreeviewExample from './components/TreeView'

class App extends Component {
  constructor(props){
    super(props);
    this.state={
      dbTransactions:[],
      newTransactions:[],
      dbGroups:[],
      newGroups:[],
      dbAccounts:[],
      newAccounts:[],
    }
  }

  //#region fetch from flask distant Api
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
        console.log(result);
        this.setState({
          dbTransactions: fetchType === 'transactions' ? result[fetchType] : this.state.dbTransactions,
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
  //#endregion

  //#region component mount events
  componentDidMount() {
    this.doFetchAll();
    //this.timer = setInterval(() => this.doFetch(), 5000);
    console.log('componentDidMount');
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
            <TransactionsGrid dbTransactions={this.state.dbTransactions}></TransactionsGrid>
          </Grid>
          <Grid item xs={6}>
            <Paper>
              <Grid container spacing={2} direction={'column'}>
                <Grid item xs={6}>
                  <Paper>
                    <CheckBoxGroup 
                      rows={this.state.dbGroups} 
                      acc={this.state.dbAccounts} 
                      groupName={'Groups'}/>
                  </Paper>
                </Grid>
                <Grid item xs={6}>
                  <Paper>
                    <TreeviewExample />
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