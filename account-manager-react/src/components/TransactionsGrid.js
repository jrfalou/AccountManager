import React from 'react';

import TextField from '@material-ui/core/TextField';

import { makeStyles } from '@material-ui/core/styles';

import IconButton from '@material-ui/core/IconButton';
import MoreVertIcon from '@material-ui/icons/MoreVert';

//import from my components
import DataGrid from './MyDataGrid'
import MyMenu from './MyMenu'
// import MainMenu from './MainMenu'

import moment from 'moment'

export default function TransactionsGrid(props) {
  //modal open status
  const [newElementsModal, setNewElementsModal] = React.useState(false);
  
  //menu
  const [anchorEl, setAnchorEl] = React.useState(null);

  //grid column definitions
  const [columnDefs, setColumnDefs] = React.useState(null);

  //grid search value
  const [searchValue, setSearchValue] = React.useState();

  //modal textfields entries
  const [modalDate, setModalDate] = React.useState(moment().format('YYYY-MM-DD'));
  const [modalAccount, setModalAccount] = React.useState(null);
  const [modalDesc, setModalDesc] = React.useState();
  const [modalAmount, setModalAmount] = React.useState();
  const [modalGroup, setModalGroup] = React.useState(null);

  const useStyles = makeStyles({
    searchField: {
        marginLeft: 10,
        // height: '10px',
        // width: '50px',
    },
  });
  const classes = useStyles();

  React.useEffect(() => {
    if (modalAccount === null && props.accounts.length){
        setModalAccount(props.accounts[0].name);
    }
    if(modalGroup === null && props.groups.length){
        setModalGroup(props.groups[0].name);
    }
    setColumnDefs([
      { headerName: 'Date', field: 'date', type: 'stringColumn', checkboxSelection: true, sort: 'desc' },
      { headerName: 'Account', field: 'account', type: 'stringColumn',
        cellEditor: 'agSelectCellEditor',
        cellEditorParams: {
          values: props.accounts.map( acc => { return acc.name } ),  
        } 
      },
      { headerName: 'Description', field: 'description', type: 'stringColumn', maxWidth: 200 },
      { headerName: 'Amount', field: 'amount', type: 'floatColumn',
        cellRenderer: 'numberCellRenderer', cellRendererParams: {
          decimalScale: 2, prefix: '£',
        },
        cellEditor: 'numberCellEditor',
      },
      { headerName: 'Group', field: 'group', type: 'stringColumn',
        cellEditor: 'agSelectCellEditor',
        cellEditorParams: {
          values: props.groups.map( grp => { return grp.name } ),
            // values: ((props.groups && props.groups.length) ? props.groups.map( grp => { return grp.name } ) : ['nogroup']),
        } 
      },
      { headerName: 'Origin', field: 'origin', type: 'stringColumn' },
      { headerName: 'Id', field:'id', type: 'hiddenColumn' },
      { headerName: 'Edited', field: 'edited', type: 'hiddenColumn' },
    ]);
  }, [props.groups, props.accounts, modalAccount, modalGroup]);

  const getDeletableRows = selectedRows => {
    return selectedRows.filter(row => {
      return (row.origin === 'Manual');
    });
  }

  //#region modal callbacks
  const onInsertToggle = () => {
    setNewElementsModal(!newElementsModal);
  }

  const getModalRow = () => {
    return {
        'date': modalDate,
        'account': modalAccount,
        'description': modalDesc,
        'amount': parseFloat(modalAmount),
        'group': modalGroup,
        'origin': 'Manual',
        'id': 0,
        'edited': true,
    }
  }

  const getModalColumns = () => {
    return [
      { label: 'Date', field: 'date', 
        handleChange:event => setModalDate(event.target.value),
        values:null, 
        value:moment().format('YYYY-MM-DD'),
      },
      { label: 'Account', field: 'account',
        handleChange:event => setModalAccount(event.target.value),
        values:props.accounts.map( acc => {
          return {'label': acc.name, 'value': acc.name};
        }), 
        value:modalAccount,
      },
      { label: 'Description', field: 'description',
        handleChange:event => setModalDesc(event.target.value),
        values:null, 
        value:'',
      },
      { label: 'Amount', field: 'amount',
        handleChange:event => setModalAmount(event.target.value),
        values:null, 
        value:0,
      },
      { label: 'Group', field: 'group',
        handleChange:event => setModalGroup(event.target.value),
        values:props.groups.map( grp => {
          return {'label': grp.name, 'value': grp.name};
        }), 
        value:modalGroup,
      },
    ]
  }
  //#endregion

  const getHeaderClicker = () => {
    return  (
      <div>
        <MyMenu
              menuContent={[
              { index: 0, label: 'Refresh from files', onClick: (event, index) => props.onRefreshFromFiles() },
              { index: 1, label: 'Manual insert', onClick: (event, index) => onInsertToggle() },
              ]}
              anchorEl={ anchorEl }
              setAnchorEl = { setAnchorEl }
              getMenuIcon={ () => 
                <IconButton
                  aria-label="more"
                  aria-controls="long-menu"
                  aria-haspopup="true"
                  onClick={ event => setAnchorEl(event.currentTarget) }
                >
                  <MoreVertIcon />
                </IconButton>}>
        </MyMenu>
        <TextField    
          id='search-bar'
          label='Search'
          // fullWidth
          className={classes.searchField}
          // type="type"
          defaultValue=''
          onChange={(event) => setSearchValue(event.target.value)}
          // autoComplete="autoComplete"
          margin="dense"
          variant="outlined"
        />
      </div>
    );
  }

  return (
    <DataGrid
      elementType={props.elementType}   
      //Header props
      getHeaderClicker={getHeaderClicker}                  
      //AgGrid props
      columnDefs={columnDefs}
      allElements={props.transactions}
      onEditedCell={props.onEditedCell}
      quickSearchValue={searchValue}
      // accounts={props.accounts}
      //Modal props
      onInsertToggle={onInsertToggle}
      newElementsModal={newElementsModal}
      onSaveNewElement={props.onAddTransaction}
      getModalRow={getModalRow}
      getModalColumns={getModalColumns}
      //Chips props
      editedElementIds={props.editedTransactionIds}
      updateDbElements={props.updateDbElements}
      getDeletableRows={getDeletableRows}
      deleteDbElements={props.deleteDbElements}>  
    </DataGrid>
  );
}
