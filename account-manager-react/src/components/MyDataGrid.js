import React from 'react';

//import from material-ui
// import { makeStyles } from '@material-ui/core/styles';
// import Grid from '@material-ui/core/Grid';
import { Paper, Chip, Avatar } from '@material-ui/core';

//import from my components
import ModalPage from './NewElementsModal'
import MainMenu from './MainMenu'

//import from AgGrid
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/dist/styles/ag-grid.css';
import 'ag-grid-community/dist/styles/ag-theme-balham.css';

//import from mdbreact
// import { MDBBtn } from 'mdbreact';

export default function ElementsGrid(props) {
    const [elementType] = React.useState(props.elementType);
    const [newElementsModal, setNewElementsModal] = React.useState(false);
    const [columnDefs] = React.useState(props.columnDefs);

    const onGridReady  = params => {
        new Promise(resolve => {
            setTimeout(() => {
                resolve();
                // params.api.sizeColumnsToFit();
                var visibleCols = []
                columnDefs.map(col => {
                    if (col.type !== 'hiddenColumn'){
                        visibleCols.push(col.field);
                    }
                    return col.field;
                })
                params.columnApi.autoSizeColumns(visibleCols);
            }, 1000
        );})
    };

    const onInsertToggle = () => {
        setNewElementsModal(!newElementsModal);
    }

    //#region gridOptions
    const gridOptions = () => {
        return {
            rowSelection: 'multiple',
            pagination: true,
            columnDefs: columnDefs,

            columnTypes: {
                'stringColumn': {
                sortable: true,  
                editable: true, 
                filter: true, 
                resizable: true,
                onCellValueChanged: ((eventCellChanged) => props.onEditedCell(elementType, eventCellChanged))
                },
                'floatColumn': {
                sortable: true,  
                editable: true, 
                filter: true, 
                resizable: true,
                onCellValueChanged: ((eventCellChanged) => props.onEditedCell(elementType, eventCellChanged))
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
                    <MainMenu //TODO replace with button or menu depending...
                        onInsertToggle={onInsertToggle}
                        menuContent={[
                        { index: 0, label: 'Accounts' },
                        { index: 1, label: 'Insert new', onClick: 'onInsertToggle' },
                        { index: 2, label: 'What else?'}
                        ]}>
                    </MainMenu>
                    <Chip
                        avatar={<Avatar>T</Avatar>}
                        label={'TOTAL  (' + props.getAllElementsCount(elementType) + ')'}
                        //clickable should not be clickable
                        //onClick={handleTotalClick}
                        color="primary"
                    />
                    <Chip
                        avatar={<Avatar>E</Avatar>}
                        label={'EDITED (' + props.getEditedElementsCount(elementType) + ')'}
                        clickable
                        onClick= { () => { props.updateDbElements(elementType); } } //{handleEditedClick}
                        color="secondary" //color will be based on either there are or not edited items
                    />
                    <ModalPage 
                        modal={newElementsModal} 
                        title="Add Elements" 
                        columns={props.getModalColumns()}
                        onSave={props.onSaveNewElements}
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
                    rowData={props.allElements}>
                </AgGridReact>
            </div>
        </Paper>
    );
}
