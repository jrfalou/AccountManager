import React from 'react';
import { Paper } from '@mui/material'
import Grid from '@mui/material/Grid';
import { makeStyles } from '@mui/styles';

import NetDonut from './Charts/NetDonut'

//import from AgGrid
import { AgGridReact } from 'ag-grid-react';

import {NumberCellRenderer} from './DataGrid/GridRenderers'
import {NumberCellEditor} from './DataGrid/GridEditors'

export default function ElementSummary2(props){
  const [gridApi, setGridApi] = React.useState();
  const [donutData1, setDonutData1] = React.useState([]);
  const [donutData2, setDonutData2] = React.useState([]);
  const isDark = props.themeMode !== 'light';
  const divisor = (Number(props.summaryDivisor) && Number(props.summaryDivisor) !== 0) ? Number(props.summaryDivisor) : 1;
  const strongBorder = isDark ? '1px solid rgba(255,255,255,0.30)' : '1px solid rgba(0,0,0,0.24)';
  const lightBorder = isDark ? '1px solid rgba(255,255,255,0.12)' : '1px solid rgba(0,0,0,0.10)';

  const outerScrollStyle = React.useMemo(() => ({ maxHeight: '66vh', overflowY: 'auto' }), []);
  const gridWrapperStyle = React.useMemo(() => ({ width: '100%' }), []);
    
  React.useEffect(() => {
    if (gridApi){
      if (gridApi.sizeColumnsToFit){
        gridApi.sizeColumnsToFit();
      }
    }
  }, [gridApi])

  const useStyles = makeStyles({
    gridStyle: {
        padding: 2,
    },
  });
  const classes = useStyles();
  
  const onGridReady  = params => {
      setGridApi(params.api);
      // Initial compute
      computeDonutData(params.api);
      if (params.api && params.api.sizeColumnsToFit){
        params.api.sizeColumnsToFit();
      }
  };

  const onGridModelChanged = () => {
    if (gridApi) {
      computeDonutData(gridApi);
    }
  };

  const computeDonutData = (api) => {
    if (!api) return;
    const totals1 = new Map();
    const totals2 = new Map();
    api.forEachNodeAfterFilterAndSort(node => {
      const name = node.data && node.data.name ? node.data.name : '(unknown)';
      const n1 = (Number(node.data && node.data.net1 ? node.data.net1 : 0) || 0) / divisor;
      const n2 = (Number(node.data && node.data.net2 ? node.data.net2 : 0) || 0) / divisor;
      totals1.set(name, (totals1.get(name) || 0) + n1);
      totals2.set(name, (totals2.get(name) || 0) + n2);
    });
    const arr1 = Array.from(totals1.entries()).map(([name, signed]) => ({ name, value: Math.abs(signed), signed }));
    const arr2 = Array.from(totals2.entries()).map(([name, signed]) => ({ name, value: Math.abs(signed), signed }));
    setDonutData1(arr1);
    setDonutData2(arr2);
  };
  
  const columnDefs = [
    { headerName: '', field: 'name', type: 'stringColumn', minWidth: 120,
      cellStyle: { borderRight: strongBorder } },
    { headerName: 'Credit', field: 'credit1', type: 'floatColumn', flex: 1,
      valueGetter: params => (Number(params.data && params.data.credit1) || 0) / divisor,
      cellRenderer: 'numberCellRenderer', cellRendererParams: {
        decimalScale: 2, prefix: '€ ',
      },
    },
    { headerName: 'Debit', field: 'debit1', type: 'floatColumn', flex: 1,
      valueGetter: params => (Number(params.data && params.data.debit1) || 0) / divisor,
      cellRenderer: 'numberCellRenderer', cellRendererParams: {
        decimalScale: 2, prefix: '€ ',
      },
      cellStyle: { textAlign: 'right', borderRight: lightBorder },
    },
    { headerName: 'Net', field: 'net1', type: 'floatColumn', flex: 1,
      valueGetter: params => (Number(params.data && params.data.net1) || 0) / divisor,
      cellRenderer: 'numberCellRenderer', cellRendererParams: {
        decimalScale: 2, prefix: '€ ',
      },
      cellStyle: params => { 
        return Object.assign({},
          { textAlign: 'right', borderRight: strongBorder },
          params.value > 0 ? {color: 'green'} : {color: 'red'}
        ) 
      } 
    },
    { headerName: 'Credit', field: 'credit2', type: 'floatColumn', flex: 1,
      valueGetter: params => (Number(params.data && params.data.credit2) || 0) / divisor,
      cellRenderer: 'numberCellRenderer', cellRendererParams: {
        decimalScale: 2, prefix: '€ ',
      },
    },
    { headerName: 'Debit', field: 'debit2', type: 'floatColumn', flex: 1,
      valueGetter: params => (Number(params.data && params.data.debit2) || 0) / divisor,
      cellRenderer: 'numberCellRenderer', cellRendererParams: {
        decimalScale: 2, prefix: '€ ',
      },
      cellStyle: { textAlign: 'right', borderRight: lightBorder },
    },
    { headerName: 'Net', field: 'net2', type: 'floatColumn', flex: 1, 
      valueGetter: params => (Number(params.data && params.data.net2) || 0) / divisor,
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
    rowHeight: 26,
    headerHeight: 28,
    autoSizeStrategy: { type: 'fitGridWidth' },
    columnDefs: columnDefs,
    multiSortKey: 'ctrl',
    enableBrowserTooltips: true,

    defaultColDef: {
      filter: true,
      resizable: true,
      flex: 1,
      minWidth: 60,
    },

    components: {
        numberCellRenderer: NumberCellRenderer,
        numberCellEditor: NumberCellEditor,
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
    onFilterChanged: onGridModelChanged,
    onSortChanged: onGridModelChanged,
    onModelUpdated: onGridModelChanged,
    onGridSizeChanged: params => {
      if (params.api && params.api.sizeColumnsToFit){
        params.api.sizeColumnsToFit();
      }
    },
    onDisplayedColumnsChanged: params => {
      if (params.api && params.api.sizeColumnsToFit){
        params.api.sizeColumnsToFit();
      }
    },
    suppressHorizontalScroll: true,
    // onSelectionChanged: onSelectionChanged,
  }

  return(
    <Grid container spacing={1} classes={{root: classes.gridStyle}}>
      <Grid item xs={12}>
        <Paper>
          <div style={outerScrollStyle}>
            <div 
              className={isDark ? "ag-theme-quartz-dark" : "ag-theme-quartz"}
              style={gridWrapperStyle}
            >
              <AgGridReact
                gridOptions={gridOptions}
                rowData={props.filteredBalances}
                domLayout="autoHeight">
              </AgGridReact>
            </div>
          </div>
        </Paper> 
      </Grid>
      <Grid item xs={12}>
        <NetDonut
          title="Net 1"
          data={donutData1}
          themeMode={isDark ? 'dark' : 'light'}
          onSliceClick={props.onDrilldown ? (name) => props.onDrilldown(name, 'net1') : undefined}
        />
      </Grid>
      <Grid item xs={12}>
        <NetDonut
          title="Net 2"
          data={donutData2}
          themeMode={isDark ? 'dark' : 'light'}
          onSliceClick={props.onDrilldown ? (name) => props.onDrilldown(name, 'net2') : undefined}
        />
      </Grid>
    </Grid>
  );
}