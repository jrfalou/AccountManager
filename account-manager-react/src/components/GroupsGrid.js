import React from 'react';

//import from material-ui
// import { makeStyles } from '@material-ui/core/styles';
import Grid from '@material-ui/core/Grid';
import { Paper, Typography } from '@material-ui/core';

//import from my components
import MyTreeView from './TreeView'

//import from AgGrid
// import { AgGridReact } from 'ag-grid-react';
// import 'ag-grid-community/dist/styles/ag-grid.css';
// import 'ag-grid-community/dist/styles/ag-theme-balham.css';

export default function GroupsGrid(props) {
  const [transactions, setTransactions] = React.useState(props.transactions);
//   const [newTransactions, setNewTransactions] = React.useState([]);
  const [groups, setGroups] = React.useState(props.groups);
  // const [accounts, setAccounts] = React.useState(props.accounts);
  
  React.useEffect(() => {
    setTransactions(props.transactions);
    // setNewTransactions(props.newTransactions);
    setGroups(props.groups);
    // setAccounts(props.accounts);
  }, [props.transactions, props.groups]);

  return (
    <Paper>
        <Grid container alignItems={'flex-start'}>
            <Grid item xs={6}>
                <div>
                    <Typography>PUT PANEL HERE!</Typography>
                </div>
                <div>
                    <Paper>
                        <MyTreeView transactions={transactions} groups={groups} />
                    </Paper>
                </div>
            </Grid>
            <Grid item>
                <Paper>

                </Paper>
            </Grid>
        </Grid>
    </Paper>
  );
}
