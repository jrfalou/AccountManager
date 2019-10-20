import React, { Component } from 'react'
//import NavBar from './components/NavBar'
//import CoursesList from './components/CoursesList'
// import SimpleTable from './components/Table'
import TransactionsGrid from './components/TransactionsGrid'
import MainMenu from './components/MainMenu'

// const Http = new XMLHttpRequest();
// const url='http://localhost:4996/booksApi';
// Http.open("GET", url);
// Http.send();

//Http.onreadystatechange = (e) => {
  //serverContent = Http.responseText;
  //console.log(serverContent);
//}

class App extends Component {
  constructor(props){
    super(props);
    this.state={
      transactions:[],
      groups:[],
      accounts:[],
    }
  }

  doFetch(){
    this.fetchTransactions();
    this.fetchGroups();
    this.fetchAccounts();
  }

  fetchTransactions(){
    fetch("http://localhost:4996/transactions")
    .then(res => res.json())
    .then(
      (result) => {
        this.setState({
          transactions: result.transactions,
        });
      },
      // Note: it's important to handle errors here
      // instead of a catch() block so that we don't swallow
      // exceptions from actual bugs in components.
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

  fetchGroups(){
    fetch("http://localhost:4996/groups")
    .then(res => res.json())
    .then(
      (result) => {
        this.setState({
          groups: result.groups,
        });
      },
      // Note: it's important to handle errors here
      // instead of a catch() block so that we don't swallow
      // exceptions from actual bugs in components.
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

  fetchAccounts(){
    fetch("http://localhost:4996/accounts")
    .then(res => res.json())
    .then(
      (result) => {
        this.setState({
          accounts: result.accounts,
        });
      },
      // Note: it's important to handle errors here
      // instead of a catch() block so that we don't swallow
      // exceptions from actual bugs in components.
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

  componentDidMount() {
    this.doFetch();
    //this.timer = setInterval(() => this.doFetch(), 5000);
    console.log('componentDidMount');
    // console.log(this.state);
  }

  componentWillUnmount() {
    clearInterval(this.timer);
    this.timer = null;
  }

  render() {
    return (
      <div>
        {/* <NavBar />
        <CoursesList /> */}
        <MainMenu />
        <TransactionsGrid 
          transactions={this.state.transactions} 
          groups={this.state.groups} 
          accounts={this.state.accounts}
        />
      </div>
    )
  }
}
export default App