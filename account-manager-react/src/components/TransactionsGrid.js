import React from 'react';

//import from my components
import DataGrid from './MyDataGrid'
import MainMenu from './MainMenu'

export default function TransactionsGrid(props) {
  const [newElementsModal, setNewElementsModal] = React.useState(false);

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

  const onInsertToggle = () => {
    setNewElementsModal(!newElementsModal);
  }

  const getHeaderClicker = () => {
    return  <MainMenu //TODO replace with button or menu depending...
                    onInsertToggle={onInsertToggle}
                    onRefreshFromFiles={props.onRefreshFromFiles}
                    menuContent={[
                    { index: 0, label: 'Refresh from files', onClick: 'onRefreshFromFiles' },
                    { index: 1, label: 'Manual insert', onClick: 'onInsertToggle' },
                    // { index: 2, label: 'What else?'}
                    ]}>
            </MainMenu>;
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
