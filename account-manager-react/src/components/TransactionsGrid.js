import React from 'react';

//import from my components
import DataGrid from './MyDataGrid'

export default function TransactionsGrid(props) {
  const columnDefs = [
    { headerName: 'Date', field: 'date', type: 'stringColumn', checkboxSelection: true },
    { headerName: 'Account', field: 'account', type: 'stringColumn' },
    { headerName: 'Description', field: 'description', type: 'stringColumn', maxWidth: 200 },
    { headerName: 'Amount', field: 'amount', type: 'floatColumn' },
    { headerName: 'Group', field: 'group', type: 'stringColumn' },
    { headerName: 'Origin', field: 'origin', type: 'stringColumn' },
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
        { title: 'Date', field: 'date' },
        { title: 'Account', field: 'account'},
        { title: 'Description', field: 'description' },
        { title: 'Amount', field: 'amount', type: 'numeric' },
        { title: 'Group', field: 'group' },
      ]}
      //Chips props
      getAllElementsCount={props.getAllElementsCount}
      getEditedElementsCount={props.getEditedElementsCount}
      updateDbElements={props.updateDbElements}>
    </DataGrid>
  );
}
