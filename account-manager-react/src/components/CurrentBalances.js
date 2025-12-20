import React from 'react';
import { Paper, Box, Button } from '@mui/material';
import Grid from '@mui/material/Grid';
import { AgGridReact } from 'ag-grid-react';

export default function CurrentBalances(props){
  const excludeCurrentAccounts = [
    'Amex_cashback', 'Amex_gold', 'Cynergy', 'HL_ISA', 'N26_marine', 'Nationwide_ISA', 'Santander_ISA', 'Santander_saver',
    'Santander_current', 'Santander_credit', 'Hsbc_current', 'Hsbc_joint', 'Hsbc_vie'
  ];

  const isDark = props.themeMode !== 'light';
  const [gridApi, setGridApi] = React.useState();

  const rows = React.useMemo(() => {
    const acc = (props.currentBalancesAccounts || [])
      .filter(r => r && r.name !== 'Total' && !excludeCurrentAccounts.includes(r.name))
      .map(r => ({ accountName: r.name, accountBalance: Number(r.net1) || 0 }));
    const grp = (props.currentBalancesGroupMaster || [])
      .filter(r => r && r.name !== 'Total')
      .map(r => ({ groupName: r.name, groupBalance: Number(r.total) || 0 }));
    const len = Math.max(acc.length, grp.length);
    const out = new Array(len).fill(0).map((_, i) => ({
      accountName: acc[i]?.accountName || '',
      accountBalance: acc[i]?.accountBalance ?? null,
      groupName: grp[i]?.groupName || '',
      groupBalance: grp[i]?.groupBalance ?? null,
    }));
    return out;
  }, [props.currentBalancesAccounts, props.currentBalancesGroupMaster]);

  const columns = React.useMemo(() => {
    const strongBorder = isDark ? '1px solid rgba(255,255,255,0.30)' : '1px solid rgba(0,0,0,0.24)';
    return [
      { headerName: 'Account', field: 'accountName', minWidth: 140, sortable: false, filter: false, resizable: true },
      { headerName: 'Balance', field: 'accountBalance', type: 'floatColumn', sortable: false, resizable: true,
        valueFormatter: params => {
          const v = Number(params.value) || 0;
          const accName = params.data?.accountName;
          const prefix = (typeof props.getCurrencyPrefix === 'function' ? props.getCurrencyPrefix(accName) : '');
          return `${prefix}${v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        },
        cellStyle: params => {
          const v = Number(params.value) || 0;
          return {
            textAlign: 'right',
            color: v >= 0 ? (isDark ? '#66bb6a' : '#2e7d32') : (isDark ? '#ef5350' : '#c62828'),
            borderRight: strongBorder,
          };
        },
      },
      { headerName: 'Group', field: 'groupName', minWidth: 140, sortable: false, filter: false, resizable: true },
      { headerName: 'Balance', field: 'groupBalance', type: 'floatColumn', sortable: false, resizable: true,
        valueFormatter: params => {
          const v = Number(params.value) || 0;
          const grpName = params.data?.groupName;
          const prefix = (typeof props.getCurrencyPrefix === 'function' ? props.getCurrencyPrefix(grpName) : '');
          return `${prefix}${v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
        },
        cellStyle: params => {
          const v = Number(params.value) || 0;
          return {
            textAlign: 'right',
            color: v >= 0 ? (isDark ? '#66bb6a' : '#2e7d32') : (isDark ? '#ef5350' : '#c62828'),
          };
        },
      },
    ];
  }, [props, isDark]);

  const onGridReady = React.useCallback((params) => {
    setGridApi(params.api);
    params.api.setGridOption && params.api.setGridOption('rowData', rows);
    params.api.setGridOption && params.api.setGridOption('columnDefs', columns);
    // Fit to container
    params.api.sizeColumnsToFit();
  }, [rows, columns]);

  const onGridResized = React.useCallback(() => {
    if (gridApi && gridApi.sizeColumnsToFit){
      gridApi.sizeColumnsToFit();
    }
  }, [gridApi]);

  const onColumnsChanged = React.useCallback(() => {
    if (gridApi && gridApi.sizeColumnsToFit){
      gridApi.sizeColumnsToFit();
    }
  }, [gridApi]);

  const handleExport = React.useCallback(() => {
    if (!gridApi) return;
    gridApi.exportDataAsCsv({
      fileName: 'current_balances.csv',
      allColumns: true,
      suppressQuotes: false,
      // Include pinned bottom total row
      skipPinnedTop: true,
      skipPinnedBottom: false,
      processCellCallback: (params) => {
        const colId = params.column && params.column.getColId ? params.column.getColId() : params.column?.colId;
        if (colId === 'accountBalance' || colId === 'groupBalance') {
          const raw = (params.node && params.node.data) ? params.node.data[colId] : params.value;
          if (raw === null || raw === undefined || raw === '') return '';
          const num = Number(raw);
          return Number.isFinite(num) ? num : '';
        }
        return params.value;
      },
    });
  }, [gridApi]);

  const totals = React.useMemo(() => {
    let accSum = 0;
    let grpSum = 0;
    rows.forEach(r => {
      if (typeof r.accountBalance === 'number') accSum += r.accountBalance;
      if (typeof r.groupBalance === 'number') grpSum += r.groupBalance;
    });
    return { accSum, grpSum };
  }, [rows]);

  const gridOptions = React.useMemo(() => ({
    rowSelection: 'none',
    suppressRowClickSelection: true,
    pagination: false,
    rowHeight: 26,
    headerHeight: 28,
    autoSizeStrategy: { type: 'fitGridWidth' },
    defaultColDef: {
      editable: false,
      sortable: false,
      filter: false,
      resizable: true,
      minWidth: 60,
      flex: 1,
    },
    onGridReady: onGridReady,
    onGridSizeChanged: onGridResized,
    onFirstDataRendered: onGridResized,
    onDisplayedColumnsChanged: onColumnsChanged,
    suppressCsvExport: false,
    suppressHorizontalScroll: true,
    // Compact density is handled via CSS variables in index.css
  }), [onGridReady, onGridResized, onColumnsChanged]);

  return (
    <Paper sx={{ p: 1 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
        {/* <Box component="span" sx={{ fontWeight: 600 }}>Current Balances</Box> */}
        <Button variant="outlined" size="small" onClick={handleExport} disabled={!gridApi}>
          Export CSV
        </Button>
      </Box>
      <div className={isDark ? 'ag-theme-quartz-dark' : 'ag-theme-quartz'} style={{ width: '100%' }}>
        <AgGridReact
          gridOptions={gridOptions}
          rowData={rows}
          columnDefs={columns}
          pinnedBottomRowData={[{
            accountName: 'Total',
            accountBalance: totals.accSum,
            groupName: 'Total',
            groupBalance: totals.grpSum,
          }]}
          domLayout="autoHeight"
        />
      </div>
    </Paper>
  );
}