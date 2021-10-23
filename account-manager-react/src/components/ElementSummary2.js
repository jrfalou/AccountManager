import React from 'react';
import { Paper } from '@material-ui/core'
import Grid from '@material-ui/core/Grid';
import { makeStyles } from '@material-ui/core/styles';

import Demo from './MyPieChart'

//import from AgGrid
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/dist/styles/ag-grid.css';
import 'ag-grid-community/dist/styles/ag-theme-balham.css';

import {NumberCellRenderer} from './DataGrid/GridRenderers'
import {NumberCellEditor} from './DataGrid/GridEditors'

export default function ElementSummary2(props){
  const [gridColumnsApi, setGridColumnsApi] = React.useState();
    
  React.useEffect(() => {
    if (gridColumnsApi){
      var visibleCols = [];
      gridColumnsApi.getAllColumns().map(col => {
          if (col['visible']){
              visibleCols.push(col['colId']);
          }
          return null;
      })
      gridColumnsApi.autoSizeColumns(visibleCols);
    }
  }, [gridColumnsApi])

  const useStyles = makeStyles({
    gridStyle: {
        padding: 2,
    },
  });
  const classes = useStyles();
  
  const onGridReady  = params => {
      // setGridOptionsApi(params.api);
      setGridColumnsApi(params.columnApi);
  };
  
  const columnDefs = [
    { headerName: '', field: 'name', type: 'stringColumn', minWidth: 75 },
    { headerName: 'Credit', field: 'credit1', type: 'floatColumn',
      cellRenderer: 'numberCellRenderer', cellRendererParams: {
        decimalScale: 2, prefix: '€ ',
      },
    },
    { headerName: 'Debit', field: 'debit1', type: 'floatColumn',
      cellRenderer: 'numberCellRenderer', cellRendererParams: {
        decimalScale: 2, prefix: '€ ',
      },
    },
    { headerName: 'Net', field: 'net1', type: 'floatColumn',
      cellRenderer: 'numberCellRenderer', cellRendererParams: {
        decimalScale: 2, prefix: '€ ',
      },
      cellStyle: params => { 
        return Object.assign({},
          {textAlign: 'right'},
          params.value > 0 ? {color: 'green'} : {color: 'red'}
        ) 
      } 
    },
    { headerName: 'Credit', field: 'credit2', type: 'floatColumn',
      cellRenderer: 'numberCellRenderer', cellRendererParams: {
        decimalScale: 2, prefix: '€ ',
      },
    },
    { headerName: 'Debit', field: 'debit2', type: 'floatColumn',
      cellRenderer: 'numberCellRenderer', cellRendererParams: {
        decimalScale: 2, prefix: '€ ',
      },
    },
    { headerName: 'Net', field: 'net2', type: 'floatColumn', flex: 'true', 
      cellRenderer: 'numberCellRenderer', cellRendererParams: {
        decimalScale: 2, prefix: '€ ',
      },
      cellStyle: params => { 
        return Object.assign({},
          {textAlign: 'right'},
          params.value > 0 ? {color: 'green'} : {color: 'red'}
        ) 
      } 
    },
  ]

  const gridOptions = {
    rowSelection: 'multiple',
    suppressRowClickSelection:true,
    pagination: false,
    columnDefs: columnDefs,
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
            editable: false, 
            filter: true, 
            resizable: true,
        },
        'floatColumn': {
            sortable: true,  
            editable: false, 
            filter: 'agNumberColumnFilter',
            resizable: true,
            cellStyle: {textAlign: 'right'}
          },
        'dateColumn': {
            sortable: true,  
            editable: false, 
            resizable: true,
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
    // onSelectionChanged: onSelectionChanged,
  }

  return(
    <Grid container spacing={1} classes={{root: classes.gridStyle}}>
      <Grid item xs={12}>
        <Paper>
          <div 
            className="ag-theme-balham-dark" //"ag-theme-balham"
            style={{ 
            height: '400px', 
            /*width: '600px'*/ }} 
          >
            <AgGridReact
              gridOptions={gridOptions}
              rowData={props.filteredBalances}>
            </AgGridReact>
          </div>
        </Paper> 
      </Grid>
      <Grid item xs={12}>
        <Demo>
        </Demo>
      </Grid>
    </Grid>
  );
}