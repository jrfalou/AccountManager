import React from 'react';

import { confirmAlert } from 'react-confirm-alert';

//import from material-ui
// import { makeStyles } from '@material-ui/core/styles';
import Grid from '@material-ui/core/Grid';
import { Paper, Chip, Avatar, Box } from '@material-ui/core';

import { makeStyles } from '@material-ui/core/styles';

//import from my components
import FormDialog from './AddElementForm'
import {NumberCellRenderer} from './GridRenderers'
import {NumberCellEditor} from './GridEditors'
import MyMenu from '../Utils/MyMenu'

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
    const [gridOptionsApi, setGridOptionsApi] = React.useState();
    const [gridColumnsApi, setGridColumnsApi] = React.useState();
    const [selectedRows, setSelectedRows] = React.useState([]);
    
    //selected menu
    const [anchorEl, setAnchorEl] = React.useState(null);

    React.useEffect(() => {
        setNewElementsModal(props.newElementsModal);
        if (gridOptionsApi){
            gridOptionsApi.setQuickFilter(props.quickSearchValue);
            gridOptionsApi.setColumnDefs(props.columnDefs);
            setSelectedRows(gridOptionsApi.getSelectedRows());
        }
        if (gridColumnsApi || props.hasFocus){
            var visibleCols = [];
            gridColumnsApi.getAllColumns().map(col => {
                if (col['visible']){
                    visibleCols.push(col['colId']);
                }
                return null;
            })
            gridColumnsApi.autoSizeColumns(visibleCols);
        }
    }, [props.newElementsModal, 
        props.quickSearchValue, 
        props.columnDefs,
        props.hasFocus, 
        gridOptionsApi, 
        gridColumnsApi]);

    const useStyles = makeStyles({
        chip: {
            margin: 5,
        },
    });
    const classes = useStyles();

    const onGridReady  = params => {
        setGridOptionsApi(params.api);
        setGridColumnsApi(params.columnApi);
    };

    const onSelectionChanged = params => {
        setSelectedRows(params.api.getSelectedRows());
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
        columnDefs: props.columnDefs,
        multiSortKey: 'ctrl',
        enableBrowserTooltips: true,
        filter: true,

        frameworkComponents: {
            'numberCellRenderer': NumberCellRenderer,
            'numberCellEditor': NumberCellEditor,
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
        onSelectionChanged: onSelectionChanged,
    }


    // const useStyles = makeStyles({
    //     chip: {
    //         alignText: 'right',
    //         // height: '10px',
    //         // width: '50px',
    //     },
    //   });
    //   const classes = useStyles();
    
    return (
        <Paper>
            <div>
                <Paper>
                    <Grid container>
                        <Grid item xs={6}>
                            {props.getHeaderClicker()}
                        </Grid>
                        <Grid item xs={6}>
                            <Box 
                                flexDirection="column"
                                display="flex" 
                                alignItems="flex-end"
                                justifyContent="flex-end"  
                                p={1} m={1} 
                                bgcolor="background.paper"
                                css={{ height: 100 }}>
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
                                                className={classes.chip}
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
                                        className={classes.chip}
                                    />
                                :
                                <Chip
                                    variant="outlined"
                                    size='small'
                                    avatar={<Avatar>T</Avatar>}
                                    label={'TOTAL (' + props.allElements.length + ')'}
                                    color="primary"
                                    className={classes.chip}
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
            </div>
            <div 
                className="ag-theme-balham-dark" //"ag-theme-balham"
                style={{ 
                height: '600px', 
                /*width: '600px'*/ }} 
            >
                <AgGridReact
                    gridOptions={gridOptions}
                    rowData={props.allElements}>
                </AgGridReact>
            </div>
        </Paper>
    );
}
