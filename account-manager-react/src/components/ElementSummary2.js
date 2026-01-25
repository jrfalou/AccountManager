import React from 'react';
import { Paper, Box, TextField, Typography, Checkbox, FormControlLabel } from '@mui/material'
import Grid from '@mui/material/Grid';
import { makeStyles } from '@mui/styles';

import DonutPair from './Charts/DonutPair'

//import from AgGrid
import { AgGridReact } from 'ag-grid-react';

import {NumberCellRenderer} from './DataGrid/GridRenderers'
import {NumberCellEditor} from './DataGrid/GridEditors'

export default function ElementSummary2(props){
  const [gridApi, setGridApi] = React.useState();
  const [donutData1, setDonutData1] = React.useState([]);
  const [donutData2, setDonutData2] = React.useState([]);
  const [drillGroupName, setDrillGroupName] = React.useState(null);
  const [minPercent, setMinPercent] = React.useState(10);
  const [showIncome, setShowIncome] = React.useState(false);
  const [showOutcome, setShowOutcome] = React.useState(true);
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

  // If Income/Outcome toggles while drilled, reset to top level
  React.useEffect(() => {
    if (drillGroupName) {
      setDrillGroupName(null);
    }
  }, [showIncome, showOutcome]); // eslint-disable-line react-hooks/exhaustive-deps

  const recomputeWithoutGrid = () => {
    const rows = props.filteredBalances || [];
    if (!rows || !rows.length) {
      setDonutData1([]);
      setDonutData2([]);
      return;
    }

    // If drilled, compute from selected master group subgroups
    if (drillGroupName) {
      const row = rows.find(r => r && r.name === drillGroupName);
      if (row && Array.isArray(row.groups)) {
        const arr1 = row.groups.map(g => {
          const signed = (Number(g && g.balances && g.balances.net1) || 0) / divisor;
          return { name: g.name, value: Math.abs(signed), signed };
        });
        const arr2 = row.groups.map(g => {
          const signed = (Number(g && g.balances && g.balances.net2) || 0) / divisor;
          return { name: g.name, value: Math.abs(signed), signed };
        });
        setDonutData1(arr1);
        setDonutData2(arr2);
        return;
      } else {
        // Fallback to top-level if not found
        setDrillGroupName(null);
      }
    }

    // Top-level aggregation by name
    const totals1 = new Map();
    const totals2 = new Map();
    rows.forEach(r => {
      const name = r && r.name ? r.name : '(unknown)';
      const n1 = (Number(r && r.net1 ? r.net1 : 0) || 0) / divisor;
      const n2 = (Number(r && r.net2 ? r.net2 : 0) || 0) / divisor;
      totals1.set(name, (totals1.get(name) || 0) + n1);
      totals2.set(name, (totals2.get(name) || 0) + n2);
    });
    const arr1 = Array.from(totals1.entries()).map(([name, signed]) => ({ name, value: Math.abs(signed), signed }));
    const arr2 = Array.from(totals2.entries()).map(([name, signed]) => ({ name, value: Math.abs(signed), signed }));
    setDonutData1(arr1);
    setDonutData2(arr2);
  };

  // Fallback: compute donuts directly from incoming data when grid hasn't fired yet or when drilling
  React.useEffect(() => {
    recomputeWithoutGrid();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.filteredBalances, divisor, drillGroupName]);

  // Compute filtered donuts based on minPercent
  const filteredDonuts = React.useMemo(() => {
    const abs = d => Math.abs(typeof d.signed === 'number' ? d.signed : (d.value || 0));
    const sign = d => ((typeof d.signed === 'number' ? d.signed : (d.value || 0)) >= 0 ? 1 : -1);

    const partSums = data => {
      let pos = 0, neg = 0;
      data.forEach(d => { const v = typeof d.signed === 'number' ? d.signed : (d.value || 0); if (v >= 0) pos += Math.abs(v); else neg += Math.abs(v); });
      return { pos, neg };
    };

    const pctSet = (data, threshold) => {
      const { pos, neg } = partSums(data);
      const names = new Set();
      data.forEach(d => {
        const vAbs = abs(d);
        const s = sign(d);
        const denom = s >= 0 ? pos : neg;
        const pct = denom > 0 ? (vAbs / denom) * 100 : 0;
        if (pct >= threshold) names.add(d.name);
      });
      return names;
    };

    const leftNames = pctSet(donutData1, minPercent);
    const rightNames = new Set(leftNames);
    // Add any donut2 categories above threshold in their own pos/neg partitions
    pctSet(donutData2, minPercent).forEach(n => rightNames.add(n));

    return {
      left: donutData1.filter(d => leftNames.has(d.name)),
      right: donutData2.filter(d => rightNames.has(d.name)),
    };
  }, [donutData1, donutData2, minPercent]);

  // Apply Income/Outcome filtering by sign
  const visibleDonuts = React.useMemo(() => {
    // While drilled, ignore Income/Outcome filter
    if (drillGroupName) {
      return {
        left: filteredDonuts.left || [],
        right: filteredDonuts.right || [],
      };
    }
    const keep = d => (showIncome && d.signed >= 0) || (showOutcome && d.signed < 0);
    return {
      left: (filteredDonuts.left || []).filter(keep),
      right: (filteredDonuts.right || []).filter(keep),
    };
  }, [filteredDonuts, showIncome, showOutcome, drillGroupName]);
  const computeDonutData = (api) => {
    if (!api) return;
    // If drilled, compute from props subgroups instead of grid
    if (drillGroupName) {
      recomputeWithoutGrid();
      return;
    }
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
        <Box display="flex" alignItems="center" gap={2} sx={{ mb: 1, flexWrap: 'wrap' }}>
          <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>Min %</Typography>
          <TextField
            type="number"
            size="small"
            value={minPercent}
            onChange={(e) => {
              const n = Number(e.target.value);
              if (!Number.isNaN(n)) setMinPercent(Math.max(0, Math.min(50, n)));
            }}
            inputProps={{ step: 1, min: 0, max: 50 }}
            sx={{ width: 80 }}
          />
          <FormControlLabel
            control={<Checkbox size="small" checked={showIncome} onChange={(e) => setShowIncome(e.target.checked)} />}
            label="Income"
          />
          <FormControlLabel
            control={<Checkbox size="small" checked={showOutcome} onChange={(e) => setShowOutcome(e.target.checked)} />}
            label="Outcome"
          />
        </Box>
      </Grid>
      <Grid item xs={12}>
        <DonutPair
          dataLeft={visibleDonuts.left}
          dataRight={visibleDonuts.right}
          themeMode={isDark ? 'dark' : 'light'}
          height={420}
          onSliceClick={({ name }) => {
            if (!name) return;
            // If already drilled, any slice click returns to top-level
            if (drillGroupName) {
              setDrillGroupName(null);
              recomputeWithoutGrid();
              return;
            }
            // Only drill if clicked name matches a master group that has subgroups
            const rows = props.filteredBalances || [];
            const row = rows.find(r => r && r.name === name);
            if (row && Array.isArray(row.groups) && row.groups.length > 0) {
              setDrillGroupName(name);
              recomputeWithoutGrid();
            }
          }}
        />
      </Grid>
    </Grid>
  );
}