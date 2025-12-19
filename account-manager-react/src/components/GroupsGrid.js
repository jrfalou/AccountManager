import React from 'react';

//import from mui
import Button from '@mui/material/Button';

//import from my components
import DataGrid from './DataGrid/MyDataGrid'

//import other
// import moment from 'moment'

export default function GroupsGrid(props) {
  //modal open status
  const [newElementsModal, setNewElementsModal] = React.useState(false);

  //grid column definitions
  const [columnDefs, setColumnDefs] = React.useState(null);

  //modal textfields entries
  const [modalGroup, setModalGroup] = React.useState();
  const [modalParent, setModalParent] = React.useState();

  React.useEffect(() => {
    setColumnDefs([
      { headerName: 'Group', field: 'name', type: 'stringColumn', checkboxSelection: true, sort: 'desc' },
      { headerName: 'Parent', field: 'parent', type: 'stringColumn' },
      { headerName: 'Id', field:'id', type: 'hiddenColumn' },
      { headerName: 'Edited', field: 'edited', type: 'hiddenColumn' },
    ]);
  }, []);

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
      'name': modalGroup,
      'parent': modalParent,
      'id': 0,
      'edited': true,
    }
  }

  const getModalColumns = () => {
    return [
      { label: 'Group', field: 'name',
        handleChange:event => setModalGroup(event.target.value),
        values:null, 
        value:'',
      },
      { label: 'Parent', field: 'parent',
        handleChange:event => setModalParent(event.target.value),
        values:null, 
        value:'',
      },
    ]
  }
  //#endregion

  const getHeaderClicker = () => {
    return  <Button 
              variant="outlined" 
              color="primary"
              onClick={onInsertToggle}
              size="small">
                New Group
            </Button>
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
      allElements={props.groups}
      onEditedCell={props.onEditedCell}
      //Modal props
      onInsertToggle={onInsertToggle}
      newElementsModal={newElementsModal}
      onSaveNewElement={props.onAddGroup}
      getModalRow={getModalRow}
      getModalColumns={getModalColumns}
      //Chips props
      editedElementIds={props.editedGroupIds}
      updateDbElements={props.updateDbElements}
      getDeletableRows={getDeletableRows}
      deleteDbElements={props.deleteDbElements}>
    </DataGrid>
  );
}