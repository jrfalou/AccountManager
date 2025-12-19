import React from 'react';

//import from mui
import Button from '@mui/material/Button';

//import from my components
import DataGrid from './DataGrid/MyDataGrid'

//import other
import moment from 'moment'

export default function AccountsGrid(props) {
  //modal open status
  const [newElementsModal, setNewElementsModal] = React.useState(false);

  //grid column definitions
  const [columnDefs, setColumnDefs] = React.useState(null);

  //modal textfields entries
  const [modalAccount, setModalAccount] = React.useState();
  const [modalCcy, setModalCcy] = React.useState(null);
  const [modalStDate, setModalStDate] = React.useState(moment().format('YYYY-MM-DD'));
  const [modalStBalance, setModalStBalance] = React.useState(0);
  const [modalOrigin, setModalOrigin] = React.useState('file');
  const [modalPath, setModalPath] = React.useState(); //TODO make it grey if manual origin

  React.useEffect(() => {
    if (modalCcy === null && props.currencies.length){
      setModalCcy(props.currencies[0]);
    }
    setColumnDefs([
      { headerName: 'Account', field: 'name', type: 'stringColumn', editable: false, checkboxSelection: true, sort: 'asc' },
      { headerName: 'Currency', field: 'currency', type: 'stringColumn' },
      { headerName: 'Inception date', field: 'start_dt', type: 'stringColumn' },
      { headerName: 'Inception balance', field: 'start_balance', type: 'floatColumn' },
      { headerName: 'Last update', field: 'current_dt', type: 'stringColumn' },
      { headerName: 'Last balance', field: 'current_balance', type: 'floatColumn' },
      { headerName: 'Data origin', field: 'data_origin', type: 'stringColumn' },
      { headerName: 'Data path', field: 'data_path', type: 'stringColumn' },
      { headerName: 'Id', field:'id', type: 'hiddenColumn' },
      { headerName: 'Edited', field: 'edited', type: 'hiddenColumn' },
    ]);
  }, [props.currencies, modalCcy]);

  const getDeletableRows = selectedRows => {
    return selectedRows.filter(row => {
      return (row.origin === 'DO NOT');
    });
  }

  //#region modal callbacks
  const onInsertToggle = () => {
    setNewElementsModal(!newElementsModal);
  }

  const getModalRow = () => {
    return {
      'name': modalAccount,
      'currency': modalCcy,
      'start_dt': modalStDate,
      'start_balance': modalStBalance,
      'current_dt': moment().format('YYYY-MM-DD'),
      'current_balance': 0,
      'data_origin': modalOrigin,
      'data_path': modalPath,
      'id': 0,
      'edited': true,
    }
  }
  
  const getModalColumns = () => {
    return [
      { label: 'Account', field: 'name',
        handleChange:event => setModalAccount(event.target.value),
        values:null, 
        value:'',
      },
      { label: 'Currency', field: 'currency',
        handleChange:event => setModalCcy(event.target.value),
        values:props.currencies.map( ccy => {
          return {'label': ccy, 'value': ccy};
        }), 
        value:modalCcy,
      },
      { label: 'Inception date', field: 'start_date', 
        handleChange:event => setModalStDate(event.target.value),
        values:null, 
        value:moment().format('YYYY-MM-DD'),
      },
      { label: 'Inception balance', field: 'start_balance',
        handleChange:event => setModalStBalance(event.target.value),
        values:null, 
        value:0,
      },
      { label: 'Data origin', field: 'data_origin',
        handleChange:event => setModalOrigin(event.target.value),
        values: [{'label': 'file', 'value': 'file'}, {'label': 'manual', 'value': 'manual'}], 
        value:modalOrigin,
      },
      { label: 'Data path', field: 'data_path',
        handleChange:event => setModalPath(event.target.value),
        values:null, 
        value:'',
      },
    ]
  }
  //#endregion

  const getHeaderClicker = () => {
    return (  
      <Button 
        variant="outlined" 
        color="primary"
        onClick={onInsertToggle}
        size="small">
          New Account
      </Button>
    );
  }

  return (
    <DataGrid
      hasFocus={props.hasFocus}
      elementType={props.elementType}
      themeMode={props.themeMode}
      //Header props
      getHeaderClicker={getHeaderClicker}           
      //AgGrid props
      columnDefs={columnDefs}
      allElements={props.accounts}
      onEditedCell={props.onEditedCell}
      //Modal props
      onInsertToggle={onInsertToggle}
      newElementsModal={newElementsModal}
      onSaveNewElement={props.onAddAccount}
      getModalRow={getModalRow}
      getModalColumns={getModalColumns}
      //Chips props
      editedElementIds={props.editedAccountIds}
      updateDbElements={props.updateDbElements}
      getDeletableRows={getDeletableRows}
      deleteDbElements={props.deleteDbElements}>
    </DataGrid>
  );
}