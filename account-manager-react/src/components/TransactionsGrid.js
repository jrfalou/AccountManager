import React from 'react';

//import from material-ui
// import { makeStyles } from '@material-ui/core/styles';
// import Grid from '@material-ui/core/Grid';
import { Paper, Chip, Avatar } from '@material-ui/core';

//import from my components
import ModalPage from './ModalNewTransactions'
import MainMenu from './MainMenu'

//import from AgGrid
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/dist/styles/ag-grid.css';
import 'ag-grid-community/dist/styles/ag-theme-balham.css';

//import from mdbreact
// import { MDBBtn } from 'mdbreact';

export default function TransactionsGrid(props) {
  const [newTransactionsModal, setNewTransactionsModal] = React.useState(false);

  const onGridReady  = params => {
    new Promise(resolve => {
      setTimeout(() => {
          resolve();
          // params.api.sizeColumnsToFit();
          params.columnApi.autoSizeColumns(['date', 'account', 'origin', 'description','amount','group']);
        }, 1000
      );
    })
  };

  const onInsertToggle = () => {
    setNewTransactionsModal(!newTransactionsModal);
  }

  //#region gridOptions
  const gridOptions = () => {
    return {
      rowSelection: 'multiple',
      pagination: true,
      columnDefs: [
        { headerName: 'Date', field: 'date', type: 'stringColumn', checkboxSelection: true },
        { headerName: 'Account', field: 'account', type: 'stringColumn' },
        { headerName: 'Description', field: 'description', type: 'stringColumn', maxWidth: 200 },
        { headerName: 'Amount', field: 'amount', type: 'floatColumn' },
        { headerName: 'Group', field: 'group', type: 'stringColumn' },
        { headerName: 'Origin', field: 'origin', type: 'stringColumn' },
        { headerName: 'Id', field:'id', type: 'hiddenColumn' },
        { headerName: 'Edited', field: 'edited', type: 'hiddenColumn' },
      ],

      columnTypes: {
        'stringColumn': {
          sortable: true,  
          editable: true, 
          filter: true, 
          resizable: true,
          onCellValueChanged: ((eventCellChanged) => props.onEditedCell(eventCellChanged))
        },
        'floatColumn': {
          sortable: true,  
          editable: true, 
          filter: true, 
          resizable: true,
          onCellValueChanged: ((eventCellChanged) => props.onEditedCell(eventCellChanged))
        },
        'hiddenColumn': {hide: true},
        // "dateColumn": {filter: 'agDateColumnFilter', filterParams: {comparator: myDateComparator}, suppressMenu:true}
      },

      // events
      onGridReady: onGridReady,
    };
  }
  //#endregion

  return (
    <Paper>
      <div>
        <Paper>
          <MainMenu
            onInsertToggle={onInsertToggle}
            menuContent={[
              { index: 0, label: 'Accounts' },
              { index: 1, label: 'Insert new', onClick: 'onInsertToggle' },
              { index: 2, label: 'What else?'}
            ]}>
          </MainMenu>
          <Chip
            avatar={<Avatar>T</Avatar>}
            label={'TOTAL  (' + props.getAllTransactionsCount() + ')'}
            //clickable should not be clickable
            //onClick={handleTotalClick}
            color="primary"
          />
          <Chip
            avatar={<Avatar>E</Avatar>}
            label={'EDITED (' + props.getEditedTransactionsCount() + ')'}
            clickable
            onClick= { () => { props.updateDbTransactions(); } } //{handleEditedClick}
            color="secondary" //color will be based on either there are or not edited items
          />
          <ModalPage 
            modal={newTransactionsModal} 
            title="Add transactions" 
            columns={[
              { title: 'Date', field: 'date' },
              { title: 'Account', field: 'account'},
              { title: 'Description', field: 'description' },
              { title: 'Amount', field: 'amount', type: 'numeric' },
              { title: 'Group', field: 'group' },
              // {
              //   title: 'Birth Place',
              //   field: 'birthCity',
              //   lookup: { 34: 'İstanbul', 63: 'Şanlıurfa' },
              // },
            ]}
            onSave={props.onSaveNewTransactions}
            onToggle={onInsertToggle}>
          </ModalPage>
        </Paper>
      </div>
      <div 
        className="ag-theme-balham"
        style={{ 
        height: '700px', 
        /*width: '600px'*/ }} 
      >
        <AgGridReact
          gridOptions={gridOptions()}
          rowData={props.allTransactions}>
        </AgGridReact>
      </div>
    </Paper>
  );
}
