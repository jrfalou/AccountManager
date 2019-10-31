import React from 'react';

//import from my components
import DataGrid from './MyDataGrid'

export default function AccountsGrid(props) {
    const columnDefs = [
    { headerName: 'Account', field: 'account', type: 'stringColumn', checkboxSelection: true },
    { headerName: 'Currency', field: 'currency', type: 'stringColumn' },
    { headerName: 'Balance', field: 'balance', type: 'floatColumn' },
    { headerName: 'DataOrigin', field: 'dataOrigin', type: 'stringColumn' },
    { headerName: 'DataPath', field: 'dataPath', type: 'stringColumn', maxWidth: 200 },
    { headerName: 'Id', field:'id', type: 'hiddenColumn' },
    { headerName: 'Edited', field: 'edited', type: 'hiddenColumn' },
  ];

  return (
    <DataGrid
      elementType={props.elementType}                  
      //AgGrid props
      columnDefs={columnDefs}
      allElements={props.allElements}
      onEditedCell={props.onEditedCell}
      //Modal props
      onSaveNewElements={props.onSaveNewElements}
      getModalColumns={() => [
        { title: 'Account', field: 'account'},
        { title: 'Currency', field: 'currency' },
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