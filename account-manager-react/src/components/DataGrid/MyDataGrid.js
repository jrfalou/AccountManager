import React from 'react';

import { confirmAlert } from 'react-confirm-alert';

//import from material-ui
// import { makeStyles } from '@material-ui/core/styles';
import Grid from '@mui/material/Grid';
import { Paper, Chip, Avatar, Box, Button } from '@mui/material';



//import from my components
import FormDialog from './AddElementForm'
import {NumberCellRenderer} from './GridRenderers'
import {NumberCellEditor} from './GridEditors'
import MyMenu from '../Utils/MyMenu'

//import from AgGrid
import { AgGridReact } from 'ag-grid-react';



export default function ElementsGrid(props) {
    const [elementType] = React.useState(props.elementType);
    const [newElementsModal, setNewElementsModal] = React.useState(props.newElementsModal);
    const [gridOptionsApi, setGridOptionsApi] = React.useState();
    const [selectedRows, setSelectedRows] = React.useState([]);
    
    //selected menu
    const [anchorEl, setAnchorEl] = React.useState(null);

    React.useEffect(() => {
        setNewElementsModal(props.newElementsModal);
        if (gridOptionsApi){
            if (props.quickSearchValue !== undefined) {
                gridOptionsApi.setGridOption && gridOptionsApi.setGridOption('quickFilterText', props.quickSearchValue);
            }
            if (props.columnDefs) {
                gridOptionsApi.setGridOption && gridOptionsApi.setGridOption('columnDefs', props.columnDefs);
            }
            setSelectedRows(gridOptionsApi.getSelectedRows());
        }
        if (gridOptionsApi || props.hasFocus){
            // Fit columns to available grid width
            if (gridOptionsApi.sizeColumnsToFit) {
                gridOptionsApi.sizeColumnsToFit();
            }
        }
    }, [props.newElementsModal, 
        props.quickSearchValue, 
        props.columnDefs,
        props.hasFocus, 
        gridOptionsApi]);



    const onGridReady  = params => {
        setGridOptionsApi(params.api);
        // Ensure grid fills available width on first render
        if (params.api && params.api.sizeColumnsToFit) {
            params.api.sizeColumnsToFit();
        }
    };

    const onSelectionChanged = params => {
        setSelectedRows(params.api.getSelectedRows());
    };

    const handleExportCsv = () => {
        if (!gridOptionsApi) {
            return;
        }
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');

        gridOptionsApi.exportDataAsCsv({
            fileName: `transactions_${yyyy}-${mm}-${dd}.csv`,
            allColumns: false, // only visible columns
            processCellCallback: params => {
                const colId = params.column.getColId();
                if (typeof props.exportValueTransform === 'function' && params.node && params.node.data) {
                    const transformed = props.exportValueTransform(colId, params.node.data);
                    if (typeof transformed !== 'undefined') {
                        return transformed;
                    }
                }
                if (colId === 'myamount' && params.node && params.node.data) {
                    return params.node.data.amount;
                }
                return params.value;
            },
            processHeaderCallback: params => {
                const colId = params.column.getColId();
                if (colId === 'myamount') {
                    return 'Amount';
                }
                const def = params.column.getColDef();
                return (def && def.headerName) ? def.headerName : colId;
            },
        });
    };

    const confirmDeletion = () => {
        var deletableRows = props.getDeletableRows(selectedRows);
        if (deletableRows.length === 0){
            confirmAlert({
                title: '', //No deletable ' + elementType + ' selected',
                message: 'No deletable ' + elementType + ' selected',
                buttons: [
                    {
                        label: 'Cancel',
                        onClick: null //() => alert('Click No')
                    }
                ]
            });
        }else{
            confirmAlert({
                title: '', //Confirm deletion',
                message: 'You\'re going to delete ' 
                    + deletableRows.length + ' out of the ' + selectedRows.length + ' ' + elementType,
                buttons: [
                    {
                        label: 'Delete',
                        onClick: () => props.deleteDbElements(elementType, deletableRows),
                    },
                    {
                        label: 'Cancel',
                        onClick: null //() => alert('Click No')
                    }
                ]
            });
        }
    };

    const gridOptions = {
        rowSelection: 'multiple',
        suppressRowClickSelection:true,
        paginationAutoPageSize:true,
        pagination: true,
        rowHeight: 26,
        headerHeight: 28,
        autoSizeStrategy: { type: 'fitGridWidth' },
        columnDefs: props.columnDefs,
        multiSortKey: 'ctrl',
        enableBrowserTooltips: true,

        components: {
            numberCellRenderer: NumberCellRenderer,
            numberCellEditor: NumberCellEditor,
        },

        defaultColDef: {
            filter: true,
            minWidth: 60,
        },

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
                filter: 'agNumberColumnFilter',
                resizable: true,
                onCellValueChanged: ((eventCellChanged) => props.onEditedCell(elementType, eventCellChanged))
            },
            'dateColumn': {
                sortable: true,  
                editable: true, 
                resizable: true,
                onCellValueChanged: ((eventCellChanged) => props.onEditedCell(elementType, eventCellChanged)),
                filter:'agDateColumnFilter', filterParams:{
                    comparator:function (filterLocalDateAtMidnight, cellValue){
                        var dateAsString = cellValue;
                        if (dateAsString == null) return -1;
                        var dateParts  = dateAsString.split("/");
                        var cellDate = new Date(Number(dateParts[2]), Number(dateParts[1]) - 1, Number(dateParts[0]));
            
                        if (filterLocalDateAtMidnight.getTime() === cellDate.getTime()) {
                            return 0
                        }
            
                        if (cellDate < filterLocalDateAtMidnight) {
                            return -1;
                        }
            
                        if (cellDate > filterLocalDateAtMidnight) {
                            return 1;
                        }
                    },
                    browserDatePicker: true
                }
            },
            'hiddenColumn': {hide: true},
        },

        // events
        onGridReady: onGridReady,
        onGridSizeChanged: params => {
            if (params.api && params.api.sizeColumnsToFit) {
                params.api.sizeColumnsToFit();
            }
        },
        onSelectionChanged: onSelectionChanged,
    }



    return (
        <Paper>
            <div>
                <Paper style={{ borderBottom: '1px solid rgba(0,0,0,0.12)' }}>
                    <Grid container>
                        <Grid item xs={6}>
                            <Box 
                                flexDirection="column"
                                display="flex" 
                                alignItems="flex-start"
                                p={0} m={0}>
                                {props.getHeaderClicker()}
                            </Box>
                        </Grid>
                        <Grid item xs={6}>
                            <Box 
                                flexDirection="column"
                                display="flex" 
                                alignItems="flex-end"
                                justifyContent="flex-end"  
                                p={1} m={1}>
                            {
                                (selectedRows.length) ? 
                                    <MyMenu
                                        menuContent={[
                                        { index: 0, label: 'Delete selected', onClick: (event, index) => confirmDeletion() },
                                        { index: 1, label: 'TODO', onClick: (event, index) => console.log('TODO') },
                                        ]}
                                        anchorEl={ anchorEl }
                                        setAnchorEl={ setAnchorEl }
                                        getMenuIcon={ () =>
                                            <Chip
                                                variant="outlined"
                                                size='small'
                                                avatar={<Avatar>S</Avatar>}
                                                label={
                                                    'SELECTED (' + selectedRows.length + ')'
                                                }
                                                clickable
                                                onClick= { event => setAnchorEl(event.currentTarget) }
                                                color="secondary"
                                                sx={{ m: '5px' }}
                                        /> }>
                                    </MyMenu>
                                : null
                            }
                            {
                                (props.editedElementIds && props.editedElementIds.length) ? 
                                    <Chip
                                        variant="outlined"
                                        size='small'
                                        avatar={<Avatar>E</Avatar>}
                                        label={
                                            'EDITED (' + props.editedElementIds.length + 
                                            '/' + props.allElements.length + ')'
                                        }
                                        clickable
                                        onClick= { () => { props.updateDbElements(elementType); } }
                                        color="secondary"
                                        sx={{ m: '5px' }}
                                    />
                                :
                                <Chip
                                    variant="outlined"
                                    size='small'
                                    avatar={<Avatar>T</Avatar>}
                                    label={'TOTAL (' + props.allElements.length + ')'}
                                    color="primary"
                                    sx={{ m: '5px' }}
                                />
                            }
                            </Box>
                        </Grid>
                    </Grid>
                    <FormDialog
                        open={newElementsModal} 
                        title="Add Elements" 
                        columnDefs={props.getModalColumns()}
                        getModalRow={props.getModalRow}
                        onSave={props.onSaveNewElement}
                        onToggle={props.onInsertToggle}>
                    </FormDialog>
                </Paper>
                <Box p={0} m={0} mt={1}>
                    <Button 
                        variant="outlined" 
                        color="primary" 
                        size="small"
                        onClick={handleExportCsv}
                        disabled={!gridOptionsApi}>
                        Export CSV
                    </Button>
                </Box>
            </div>
            <div 
                className={props.themeMode === 'light' ? "ag-theme-quartz" : "ag-theme-quartz-dark"}
                style={{ height: '75vh', width: '100%' }}>
                <AgGridReact
                    gridOptions={gridOptions}
                    rowData={props.allElements}>
                </AgGridReact>
            </div>
        </Paper>
    );
}
