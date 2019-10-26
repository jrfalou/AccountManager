import React from 'react';

//import from material-ui
// import { makeStyles } from '@material-ui/core/styles';
import Grid from '@material-ui/core/Grid';
import { Paper, Typography } from '@material-ui/core';

//import from my components
import ModalPage from './ModalNewTransactions'

//import from AgGrid
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/dist/styles/ag-grid.css';
import 'ag-grid-community/dist/styles/ag-theme-balham.css';

export default function TransactionsGrid(props) {
  const [dbTransactions, setDbTransactions] = React.useState(props.dbTransactions);
  // const [newTransactions, setNewTransactions] = React.useState(props.newTransactions);
  // const [groups, setGroups] = React.useState(props.groups);
  // const [accounts, setAccounts] = React.useState(props.accounts);
  
  React.useEffect(() => {
    setDbTransactions(props.dbTransactions);
    // setGroups(props.groups);
    // setAccounts(props.accounts);
  }, [props.dbTransactions]);

  const onGridReady  = params => {
    new Promise(resolve => {
      setTimeout(() => {
          resolve();
          // params.api.sizeColumnsToFit();
          params.columnApi.autoSizeColumns(['date', 'origin', 'description','amount','group']);
        }, 1000
      );
    })
  };

  return (
    <Paper>
      <div>
        <Grid container alignItems={'flex-start'}>
          <Grid item xs={9}>
            <Typography>PUT PANEL HERE!</Typography>
          </Grid>
          <Grid item>
            <ModalPage 
              modal={false} 
              title="Add transactions" 
              columns={[
                { title: 'Date', field: 'date' },
                { title: 'Origin', field: 'origin' },
                { title: 'Description', field: 'description' },
                { title: 'Amount', field: 'amount', type: 'numeric' },
                { title: 'Group', field: 'group' },
                // {
                //   title: 'Birth Place',
                //   field: 'birthCity',
                //   lookup: { 34: 'İstanbul', 63: 'Şanlıurfa' },
                // },
              ]}>
            </ModalPage>
          </Grid>
        </Grid>
      </div>
      <div 
        className="ag-theme-balham"
        style={{ 
        height: '700px', 
        /*width: '600px'*/ }} 
      >
        <AgGridReact
          rowSelection="multiple"
          pagination={true}
          // defaultColDef= {[{resizable: true}]}
          columnDefs={[
            { headerName: 'Date', field: 'date', sortable: true, filter: true, checkboxSelection: true, resizable: true },
            { headerName: 'Origin', field: 'origin', sortable: true, filter: true, resizable: true },
            { headerName: 'Description', field: 'description', sortable: true, filter: true, resizable: true, maxWidth: 200 },
            { headerName: 'Amount', field: 'amount', sortable: true, filter: true, resizable: true },
            { headerName: 'Group', field: 'group', sortable: true, filter: true, resizable: true },
            { headerName: 'Id', field:'id', sortable: false, filter: true, hide: true, resizable: true }
          ]}
          rowData={dbTransactions}

          // events
          onGridReady={onGridReady}>

        </AgGridReact>
      </div>
    </Paper>
  );
}
