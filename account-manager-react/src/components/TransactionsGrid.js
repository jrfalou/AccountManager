import React from 'react';

//import from material-ui
import { TextField, IconButton, Chip, Avatar, Box, SvgIcon } from '@mui/material';

//css styling
import { makeStyles } from '@mui/styles';

//import from my components
import DataGrid from './DataGrid/MyDataGrid'
import MyMenu from './Utils/MyMenu'

//import other
import moment from 'moment'

export default function TransactionsGrid(props) {
  //modal open status
  const [newElementsModal, setNewElementsModal] = React.useState(false);
  
  //menu anchor
  const [anchorEl, setAnchorEl] = React.useState(null);

  //grid column definitions
  const [columnDefs, setColumnDefs] = React.useState(null);
  const getCurrencyPrefix = props.getCurrencyPrefix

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
    chip: {
      marginLeft: 10,
    }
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
      { headerName: 'Date', field: 'date', type: 'dateColumn', 
        checkboxSelection: true, headerCheckboxSelection: true, headerCheckboxSelectionFilteredOnly: true, sort: 'desc' },
      { headerName: 'Account', field: 'account', type: 'stringColumn',
        cellEditor: 'agSelectCellEditor',
        cellEditorParams: {
          values: props.accounts.map( acc => { return acc.name } ),  
        } 
      },
      { headerName: 'Description', field: 'description', type: 'stringColumn', maxWidth: 200, tooltipField: 'description' },
      { headerName: 'Amount_', field: 'amount', type: 'hiddenColumn',  // 'floatColumn',
        cellRenderer: 'numberCellRenderer', cellRendererParams: {
          decimalScale: 2, prefix: '£ '
        },
        cellEditor: 'numberCellEditor',
        cellStyle: params => { return params.value < 0 ? {color: 'green'} : null }
      },
      { headerName: 'Amount', field: 'myamount', type: 'stringColumn', 
        valueGetter: function(params) {
          return (getCurrencyPrefix(params.data.account) + params.data.amount);
        },
        valueSetter: function(params) {
            params.data.amount = params.newValue;
            return true;
        },
        cellEditor: 'numberCellEditor',
        cellStyle: params => { return parseFloat(params.value.split(' ')[1]) < 0 ? {color: 'green'} : null }
      },
      { headerName: 'Group', field: 'group', type: 'stringColumn',
        cellEditor: 'agSelectCellEditor',
        cellEditorParams: {
          values: props.groups.sort(
            (a, b) => {
              if (a.name < b.name) { return -1 }
              if (a.name > b.name) { return 1 }
              return 0
            }).map( grp => { return grp.name } ),
            // values: ((props.groups && props.groups.length) ? props.groups.map( grp => { return grp.name } ) : ['nogroup']),
        },
        cellStyle: params => { return params.value==='root_nogroup' ? {color: 'red'} : null }
      },
      { headerName: 'Origin', field: 'origin', type: 'hiddenColumn' },
      { headerName: 'Id', field:'id', type: 'hiddenColumn' },
      { headerName: 'Edited', field: 'edited', type: 'hiddenColumn' }
    ]);
  }, [props.groups, props.accounts, getCurrencyPrefix, modalAccount, modalGroup]);

  const getDeletableRows = selectedRows => {
    return selectedRows.filter(row => {
      return (row.origin === 'Manual' && row.edited === false);
    });
  }

  const getNoGroupRowsCount = () => {
    return props.transactions.filter(row => {
      return (row.group === 'root_nogroup');
    }).length
  }

  const exportValueTransform = (colId, row) => {
    if (colId === 'myamount') {
      return row.amount;
    }
    if (colId === 'date') {
      const m = moment(row.date, ['YYYY-MM-DD', 'DD/MM/YYYY'], true);
      return m.isValid() ? m.format('YYYY-MM-DD') : row.date;
    }
    return undefined;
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
    const MoreVertIcon = (iconProps) => (
      <SvgIcon {...iconProps}>
        <path d="M12 6a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4zm0 8a2 2 0 110-4 2 2 0 010 4z" />
      </SvgIcon>
    );
    return  (
      <Box 
        flexDirection="column"
        display="flex" 
        alignItems="flex-start"
        p={0} m={0} 
        >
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
        {
          (getNoGroupRowsCount()) ? 
            <Chip
                variant="outlined"
                size='small'
                avatar={<Avatar>E</Avatar>}
                label={
                    'NOGROUP (' + getNoGroupRowsCount() + ')'
                }
                color="secondary"
                className={classes.chip}
            />
          : null
        }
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
      </Box>
    );
  }

  return (
    <DataGrid
      elementType={props.elementType}   
      themeMode={props.themeMode}
      //Header props
      getHeaderClicker={getHeaderClicker}                  
      //AgGrid props
      columnDefs={columnDefs}
      allElements={props.transactions}
      onEditedCell={props.onEditedCell}
      quickSearchValue={searchValue}
      exportValueTransform={exportValueTransform}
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
