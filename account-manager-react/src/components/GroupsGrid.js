import React from 'react';

//import from mdbreact
import { MDBBtn } from "mdbreact";

//import from my components
import DataGrid from './MyDataGrid'

export default function GroupsGrid(props) {
    const [newElementsModal, setNewElementsModal] = React.useState(false);

    const columnDefs = [
    { headerName: 'Group', field: 'name', type: 'stringColumn', checkboxSelection: true, minWidth: 150 },
    { headerName: 'Parent', field: 'parent', type: 'stringColumn', minWidth: 50 },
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
                New Group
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
        { title: 'Group', field: 'name'},
        { title: 'Parent', field: 'parent' },
      ]}
      //Chips props
      getAllElementsCount={props.getAllElementsCount}
      getEditedElementsCount={props.getEditedElementsCount}
      updateDbElements={props.updateDbElements}>
    </DataGrid>
  );
}