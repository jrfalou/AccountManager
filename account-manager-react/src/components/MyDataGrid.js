import React from 'react';

//import from material-ui
// import { makeStyles } from '@material-ui/core/styles';
// import Grid from '@material-ui/core/Grid';
import { Paper, Chip, Avatar } from '@material-ui/core';

//import from my components
import ModalPage from './NewElementsModal'

//import from AgGrid
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/dist/styles/ag-grid.css';
import 'ag-grid-community/dist/styles/ag-theme-balham.css';

//import from mdbreact
// import { MDBBtn } from 'mdbreact';

//import temp
// import moment from 'moment';

export default function ElementsGrid(props) {
    const [elementType] = React.useState(props.elementType);
    const [newElementsModal, setNewElementsModal] = React.useState(props.newElementsModal);
    const [columnDefs] = React.useState(props.columnDefs);
    const [isEditedRows, setIsEditedRows] = React.useState(false);

    React.useEffect(() => {
        setNewElementsModal(props.newElementsModal);
    }, [props.newElementsModal]);

    const resizeVisibleColumnsToContents = params => {
        new Promise(resolve => {
            setTimeout(() => {
                resolve();
                var visibleCols = []
                columnDefs.map(col => {
                    if (col.type !== 'hiddenColumn'){
                        visibleCols.push(col.field);
                    }
                    return col.field;
                })
                params.columnApi.autoSizeColumns(visibleCols);
            }, 300
        );})
    };

    const onGridReady  = params => {
        // console.log('onGridReady',elementType,moment().format('HH:mm:ss.SSS'));
        new Promise(resolve => {
            setTimeout(() => {
                resolve();
                // console.log('onGridReady',elementType,moment().toLocaleString());
                params.api.sizeColumnsToFit();
            }, 100
        );})
    };

    const onFirstDataRendered = params => {
        // console.log('onFirstDataRendered',elementType,moment().format('HH:mm:ss.SSS'));
        resizeVisibleColumnsToContents(params);
    };

    // const onModelUpdated = params => {
    //     console.log('onModelUpdated',elementType,moment().format('HH:mm:ss.SSS'));
    //     // resizeVisibleColumnsToContents(params);
    // };

    // const onColumnVisible = params => {
    //     console.log('onColumnVisible',elementType,moment().format('HH:mm:ss.SSS'));
    //     // resizeVisibleColumnsToContents(params);
    // };

    // const onInsertToggle = () => {
    //     setNewElementsModal(!newElementsModal);
    // }

    const getEditedCount = () => {
        var editedCount = props.getEditedElementsCount(elementType);
        if (editedCount > 0 && !isEditedRows){
            setIsEditedRows(true);
        }else if (editedCount === 0 && isEditedRows){
            setIsEditedRows(false);
        } 
        return editedCount;
    }

    //#region gridOptions
    const gridOptions = () => {
        return {
            rowSelection: 'multiple',
            paginationAutoPageSize:true,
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
            // onModelUpdated: onModelUpdated,
            onFirstDataRendered: onFirstDataRendered,
        };
    }
    //#endregion

    return (
        <Paper>
            <div>
                <Paper>
                    {props.getHeaderClicker()}
                    <Chip
                        avatar={<Avatar>T</Avatar>}
                        label={'TOTAL  (' + props.getAllElementsCount(elementType) + ')'}
                        //clickable should not be clickable
                        //onClick={handleTotalClick}
                        color="primary"
                    />
                    <Chip
                        avatar={<Avatar>E</Avatar>}
                        label={'EDITED (' + getEditedCount() + ')'}
                        clickable
                        onClick= { () => { props.updateDbElements(elementType); } } //{handleEditedClick}
                        color= {isEditedRows ? "secondary" : "primary"}
                    />
                    <ModalPage 
                        modal={newElementsModal} 
                        title="Add Elements" 
                        columns={props.getModalColumns()}
                        onSave={props.onSaveNewElements}
                        onToggle={props.onInsertToggle}>
                    </ModalPage>
                </Paper>
            </div>
            <div 
                className="ag-theme-balham"
                style={{ 
                height: '600px', 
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
