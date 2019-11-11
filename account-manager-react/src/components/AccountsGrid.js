import React from 'react';

//import from mdbreact
import { MDBBtn } from "mdbreact";

//import from my components
import DataGrid from './MyDataGrid'

export default function AccountsGrid(props) {
    const [newElementsModal, setNewElementsModal] = React.useState(false);

    const columnDefs = [
    { headerName: 'Account', field: 'name', type: 'stringColumn', checkboxSelection: true, minWidth: 150 },
    { headerName: 'Currency', field: 'currency', type: 'stringColumn', minWidth: 50 },
    { headerName: 'Start Dt', field: 'start_dt', type: 'stringColumn', minWidth: 50 },
    { headerName: 'Start Balance', field: 'start_balance', type: 'floatColumn', minWidth: 100 },
    { headerName: 'Curr. Dt', field: 'current_dt', type: 'stringColumn', minWidth: 50 },
    { headerName: 'Curr. Balance', field: 'current_balance', type: 'floatColumn', minWidth: 100 },
    { headerName: 'DataOrigin', field: 'dataOrigin', type: 'stringColumn', minWidth: 50 },
    { headerName: 'DataPath', field: 'dataPath', type: 'stringColumn', maxWidth: 200, minWidth: 100 },
    { headerName: 'Id', field:'id', type: 'hiddenColumn' },
    { headerName: 'Edited', field: 'edited', type: 'hiddenColumn' },
  ];

  const onInsertToggle = () => {
    setNewElementsModal(!newElementsModal);
  }

  const getHeaderClicker = () => {
    return  <MDBBtn 
              outline color='primary'
              onClick={onInsertToggle}
              size='sm'>
                New Account
            </MDBBtn>
  }

  return (
    <DataGrid
      elementType={props.elementType}
      //Header props
      getHeaderClicker={getHeaderClicker}           
      //AgGrid props
      columnDefs={columnDefs}
      allElements={props.allElements}
      onEditedCell={props.onEditedCell}
      //Modal props
      onInsertToggle={onInsertToggle}
      newElementsModal={newElementsModal}
      onSaveNewElements={props.onSaveNewElements}
      getModalColumns={() => [
        { title: 'Account', field: 'name'},
        { title: 'Currency', field: 'currency' },
        { title: 'Start Dt', field: 'start_dt' },
        { title: 'Start Balance', field: 'start_balance' },
        { title: 'Curr. Dt', field: 'current_dt' },
        { title: 'Curr. Balance', field: 'current_balance' },
        { title: 'DataOrigin', field: 'dataOrigin' },
        { title: 'DataPath', field: 'dataPath' },
      ]}
      //Chips props
      getAllElementsCount={props.getAllElementsCount}
      getEditedElementsCount={props.getEditedElementsCount}
      updateDbElements={props.updateDbElements}>
    </DataGrid>
  );
}