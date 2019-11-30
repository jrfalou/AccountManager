import React from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { lighten, makeStyles } from '@material-ui/core/styles';
import Table from '@material-ui/core/Table';
import TableBody from '@material-ui/core/TableBody';
import TableCell from '@material-ui/core/TableCell';
import TableHead from '@material-ui/core/TableHead';
// import TablePagination from '@material-ui/core/TablePagination';
import TableRow from '@material-ui/core/TableRow';
import TableSortLabel from '@material-ui/core/TableSortLabel';
import Toolbar from '@material-ui/core/Toolbar';
import Typography from '@material-ui/core/Typography';
import Paper from '@material-ui/core/Paper';
import Checkbox from '@material-ui/core/Checkbox';
import IconButton from '@material-ui/core/IconButton';
import Tooltip from '@material-ui/core/Tooltip';
// import FormControlLabel from '@material-ui/core/FormControlLabel';
// import Switch from '@material-ui/core/Switch';
// import DeleteIcon from '@material-ui/icons/Delete';
import EditIcon from '@material-ui/icons/Edit';
import FilterListIcon from '@material-ui/icons/FilterList';
import moment from 'moment';

//#region Row sorting start 
//Single value comparison:
function desc(a, b, orderBy) {
  if (b[orderBy] < a[orderBy]) {
    // console.log(a,b,orderBy,-1);
    return -1;
  }
  if (b[orderBy] > a[orderBy]) {
    // console.log(a,b,orderBy,1);
    return 1;
  }
//   console.log(a,b,orderBy,0);
  return 0;
}

//Row sorting
function stableSort(array, cmp) {
//   console.log(array);
  const stabilizedThis = array.map((el, index) => [el, index]);
//   console.log(stabilizedThis);
  stabilizedThis.sort((a, b) => {
    const order = cmp(a[0], b[0]);
    if (order !== 0) return order;
    return a[1] - b[1];
  });
  return stabilizedThis.map(el => el[0]);
}

function getSorting(order, orderBy) {
  return order === 'desc' ? (a, b) => desc(a, b, orderBy) : (a, b) => -desc(a, b, orderBy);
}
//#endregion Sorting end

//#region EnhancedTableHead: Sortable Table header start
//TODO: make header generic
const headCells = [
  { id: 1, numeric: false, disablePadding: true, label: 'Date' },
  { id: 2, numeric: false, disablePadding: false, label: 'Origin' },
  { id: 3, numeric: false, disablePadding: false, label: 'Description' },
  { id: 4, numeric: true, disablePadding: false, label: 'Amount' },
  { id: 5, numeric: false, disablePadding: false, label: 'Group' },
];

function EnhancedTableHead(props) {
  const { classes, onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } = props;
  const createSortHandler = property => event => {
    onRequestSort(event, property);
  };

  return (
    <TableHead>
      <TableRow>
        <TableCell padding="checkbox">
          <Checkbox
            //indeterminate={numSelected > 0 && numSelected < rowCount}
            checked={numSelected === rowCount}
            onChange={onSelectAllClick}
            //inputProps={{ 'aria-label': 'select all desserts' }}
          />
        </TableCell>
        {headCells.map(headCell => (
          <TableCell
            key={headCell.id}
            align={headCell.numeric ? 'right' : 'left'}
            padding={headCell.disablePadding ? 'none' : 'default'}
            sortDirection={orderBy === headCell.label.toLowerCase() ? order : false}
          >
            <TableSortLabel
              active={orderBy === headCell.label.toLowerCase()}
              direction={order}
              onClick={orderBy === '' ? null : createSortHandler(headCell.label.toLowerCase())}
              hideSortIcon={orderBy === ''}
            >
              {headCell.label}
              {orderBy === headCell.label.toLowerCase() ? (
                <span className={classes.visuallyHidden}>
                  {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                </span>
              ) : null}
            </TableSortLabel>
          </TableCell>
        ))}
      </TableRow>
    </TableHead>
  );
}

EnhancedTableHead.propTypes = {
  classes: PropTypes.object.isRequired,
  numSelected: PropTypes.number.isRequired,
  onRequestSort: PropTypes.func, //.isRequired,
  onSelectAllClick: PropTypes.func.isRequired,
  order: PropTypes.oneOf(['asc', 'desc']).isRequired,
  orderBy: PropTypes.string.isRequired,
  rowCount: PropTypes.number.isRequired,
};
//#endregion Sortable Table header end

//#region EnhancedTableToolbar: Table ToolBar with delete & filter buttons + number of selected transactions
const useToolbarStyles = makeStyles(theme => ({
  root: {
    paddingLeft: theme.spacing(2),
    paddingRight: theme.spacing(1),
  },
  highlight:
    theme.palette.type === 'light'
      ? {
          color: theme.palette.secondary.main,
          backgroundColor: lighten(theme.palette.secondary.light, 0.85),
        }
      : {
          color: theme.palette.text.primary,
          backgroundColor: theme.palette.secondary.dark,
        },
  spacer: {
    flex: '1 1 100%',
  },
  actions: {
    color: theme.palette.text.secondary,
  },
  title: {
    flex: '0 0 auto',
  },
}));

const EnhancedTableToolbar = props => {
  const classes = useToolbarStyles();
  const { numSelected } = props;

  return (
    <Toolbar
      className={clsx(classes.root, {
        [classes.highlight]: numSelected > 0,
      })}
    >
      <div className={classes.title}>
        {numSelected > 0 ? (
          <Typography color="inherit" variant="subtitle1">
            {numSelected} transactions selected
          </Typography>
        ) : (
          <Typography variant="h6" id="tableTitle">
            Transactions
          </Typography>
        )}
      </div>
      <div className={classes.spacer} />
      <div className={classes.actions}>
        {numSelected > 0 ? (
          <Tooltip title="Edit">
            <IconButton aria-label="edit">
              <EditIcon />
              {/* TODO ADD EDIT ACTION*/}
            </IconButton>
          </Tooltip>
        ) : (
          <Tooltip title="Filter list">
            <IconButton aria-label="filter list">
              <FilterListIcon />
              {/* TODO ADD FILTER ACTION */}
            </IconButton>
          </Tooltip>
        )}
      </div>
    </Toolbar>
  );
};

EnhancedTableToolbar.propTypes = {
  numSelected: PropTypes.number.isRequired,
};
//#endregion EnhancedTableToolbar: Table ToolBar End

//#region EnhancedTable: Table content start
const useStyles = makeStyles(theme => ({
//   root: {
//     width: '100%',
//     // marginTop: theme.spacing(3),
//   },
  paper: {
    width: '100%',
    // padding: 5,
    // marginBottom: theme.spacing(2),
  },
  table: {
    // minWidth: 750,
    // marginLeft: theme.spacing(2),
    // marginRight: theme.spacing(1),
  },
  tableWrapper: {
    // overflowX: 'auto',
    // minWidth: 650,
    // padding: 10,
    maxHeight: 650,
    overflowY: 'auto',
  },
//   tableCell:{
//     fontSize: '10pt',
//   },
  visuallyHidden: {
    border: 0,
    clip: 'rect(0 0 0 0)',
    height: 1,
    margin: -1,
    overflow: 'hidden',
    padding: 0,
    position: 'absolute',
    top: 20,
    width: 1,
  },
}));

export default function EnhancedTable(props) {
  const classes = useStyles();
  const [order, setOrder] = React.useState('desc');
  const [orderBy, setOrderBy] = React.useState(props.orderBy);
  const [selected, setSelected] = React.useState([]);
  
  const handleRequestSort = (event, property) => {
    //console.log('property',property,'orderBy',orderBy,'order',order);
    const isDesc = orderBy === property && order === 'desc';
    setOrder(isDesc ? 'asc' : 'desc');
    setOrderBy(property);
  };

  const handleSelectAllClick = event => {
    if (event.target.checked) {
      const newSelecteds = props.transactions.map(n => n.id);
      setSelected(newSelecteds);
      return;
    }
    setSelected([]);
  };

  const handleClick = (event, id) => {
    const selectedIndex = selected.indexOf(id);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, id);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1),
      );
    }

    setSelected(newSelected);
  };

  const isSelected = id => selected.indexOf(id) !== -1;

  return (
    // <div className={classes.root}>
      <Paper className={classes.paper}>
        <EnhancedTableToolbar numSelected={selected.length} />
        <div className={classes.tableWrapper}>
          <Table
            className={classes.table}
            aria-labelledby="tableTitle"
            size={'small'}
            aria-label="enhanced table"
          >
            <EnhancedTableHead
              classes={classes}
              numSelected={selected.length}
              order={order}
              orderBy={orderBy}
              onSelectAllClick={handleSelectAllClick}
              onRequestSort={orderBy === '' ? null : handleRequestSort}
              rowCount={props.transactions.length}
            />
            <TableBody>
              {(orderBy === '' ? props.transactions 
                                    : stableSort(props.transactions, getSorting(order, orderBy)))
                .map((row, index) => {
                  const isItemSelected = isSelected(row.id);
                  const labelId = `enhanced-table-checkbox-${index}`;

                  return (
                    <TableRow
                    // className={classes.tablecell}
                      hover={true}
                      onClick={event => handleClick(event, row.id)}
                      role="checkbox"
                      aria-checked={isItemSelected}
                      tabIndex={-1}
                      key={row.id}
                      selected={isItemSelected}
                    >
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={isItemSelected}
                          inputProps={{ 'aria-labelledby': labelId }}
                        />
                      </TableCell>
                      <TableCell component="th" id={labelId} scope="row" padding="none">
                        {moment(row.date).format('DD/MM/YY')}
                        {/* {row.date} */}
                      </TableCell>
                      <TableCell align="right">{row.origin}</TableCell>
                      <TableCell align="right">{row.description}</TableCell>
                      <TableCell align="right">{row.amount}</TableCell>
                      <TableCell align="right">{row.group}</TableCell>
                    </TableRow>
                  );
                })}
            </TableBody>
          </Table>
        </div>
      </Paper>
    // </div>
  );
}
//#endregion EnhancedTable