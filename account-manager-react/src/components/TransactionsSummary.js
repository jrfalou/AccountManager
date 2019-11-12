import React from 'react';
import { Paper, Table, TableHead, TableRow, TableCell, TableBody } from '@material-ui/core'
import Grid from '@material-ui/core/Grid';
// import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/core/styles';

//other imports
import NumberFormat from 'react-number-format';
import DatePicker from 'react-datepicker'
import "react-datepicker/dist/react-datepicker.css";

export default function TransactionsSummary(props) {
    const [startDate1, setStartDate1] = React.useState(new Date("2018/01/01"));
    const [endDate1, setEndDate1] = React.useState(new Date("2019/11/06"));
    const [startDate2, setStartDate2] = React.useState(new Date("2018/01/01"));
    const [endDate2, setEndDate2] = React.useState(new Date("2019/11/06"));
    // const [fullBalances, setFullBalances] = React.useState(props.filteredBalances);

    // React.useEffect(() => {
    //     // setBalances(props.filteredBalances);
        
    //     var fullBalances_new = props.filteredBalances.map(
    //         (balance, index) => {
    //             var currentBalance = props.currentBalances[index] ? props.currentBalances[index]['balance'] : 0;
    //             var complement = { current: currentBalance };
    //             balance = Object.assign(balance, complement);
    //             return balance;
    //         }
    //     );
    //     setFullBalances(fullBalances_new);
    // }, [props.filteredBalances, props.currentBalances]);

    const onSetDates = (date) => {
        props.setDates(startDate1, endDate1, startDate2, endDate2);
    }
    const DateCustomInput = ({ value, onClick }) => (
        <button onClick={onClick}>
            {value}
        </button>
    );

    const useStyles = makeStyles({
        gridStyle: {
            padding: 2,
        },
        tableStyle: {
            // margin: 5,
        },
        headerStyle: {
            fontSize: '14px',
            fontWeight: 'bold',
            padding: 2,
            margin: 0,
            maxWidth: '2px',
            minWidth: '1px',
        },
        rowIdxStyle: {
          fontSize: '12px',
          fontWeight: 'bold',
          padding: 2,
          margin: 0,
          textAlign: 'left',
          maxWidth: '2px',
          minWidth: '1px',
        },
        cellStyle: {
          fontSize: '11px',
          padding: 1,
          margin: 0,
          textAlign: 'right',
          maxWidth: '2px',
          minWidth: '1px',
        },
        cellStyle2: {
          fontSize: '11px',
          padding: 2.75,
          margin: 0,
          textAlign: 'right',
          maxWidth: '2px',
          minWidth: '1px',
        },
      });
    const classes = useStyles();

    return (
        <Paper>
            <div>
                <DatePicker
                    selected={startDate1}
                    onChange={date => {
                        setStartDate1(date);
                        onSetDates();
                    }}
                    customInput={<DateCustomInput />}
                    selectsStart
                    dateFormat="dd-MMM-yy"
                    showMonthDropdown
                    showYearDropdown
                    startDate={startDate1}
                    endDate={endDate1}
                />
                <DatePicker
                    selected={endDate1}
                    onChange={date => {
                        setEndDate1(date);
                        onSetDates();
                    }}
                    customInput={<DateCustomInput />}
                    selectsEnd
                    dateFormat="dd-MMM-yy"
                    showMonthDropdown
                    showYearDropdown
                    todayButton="Today"
                    startDate={startDate1}
                    endDate={endDate2}
                    minDate={startDate1}
                />
            </div>
            <div>
                <DatePicker
                    selected={startDate2}
                    onChange={date => {
                        setStartDate2(date);
                        onSetDates();
                    }}
                    customInput={<DateCustomInput />}
                    selectsStart
                    dateFormat="dd-MMM-yy"
                    showMonthDropdown
                    showYearDropdown
                    startDate={startDate2}
                    endDate={endDate2}
                />
                <DatePicker
                    selected={endDate2}
                    onChange={date => {
                        setEndDate2(date);
                        onSetDates();
                    }}
                    customInput={<DateCustomInput />}
                    selectsEnd
                    dateFormat="dd-MMM-yy"
                    showMonthDropdown
                    showYearDropdown
                    todayButton="Today"
                    startDate={startDate2}
                    endDate={endDate2}
                    minDate={startDate2}
                />
            </div>
            <div>
                <Grid container spacing={1} classes={{root: classes.gridStyle}}>
                    <Grid item xs={6}>
                        <Paper>
                            <Table classes={{root: classes.tableStyle}}>
                                <TableHead>
                                    <TableRow>
                                        <TableCell classes={{head: classes.headerStyle}}>Account</TableCell>
                                        <TableCell classes={{head: classes.headerStyle}} align='right'>Balance</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {props.currentBalances.map(row => (
                                    <TableRow key={row.account}>
                                        <TableCell classes={{body: classes.rowIdxStyle}}>
                                            {row.account}
                                        </TableCell>
                                        <TableCell classes={{body: classes.cellStyle}}>
                                        <NumberFormat 
                                            value={row.balance1} 
                                            displayType={'text'} 
                                            thousandSeparator={true} 
                                            decimalScale={2}
                                            prefix={'£'} />
                                        </TableCell>
                                    </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Paper>
                    </Grid>
                    <Grid item xs={6}>
                        <Paper>
                            <Table classes={{root: classes.tableStyle}}>
                                <TableHead>
                                    <TableRow>
                                        <TableCell classes={{head: classes.headerStyle}}>Group</TableCell>
                                        <TableCell classes={{head: classes.headerStyle}} align='right'>Balance</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {props.filteredGroups.map(row => (
                                    <TableRow key={row.group}>
                                        <TableCell classes={{body: classes.rowIdxStyle}}>
                                            {row.group}
                                        </TableCell>
                                        <TableCell classes={{body: classes.cellStyle}}>
                                        <NumberFormat 
                                            value={row.balance} 
                                            displayType={'text'} 
                                            thousandSeparator={true} 
                                            decimalScale={2}
                                            prefix={'£'} />
                                        </TableCell>
                                    </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Paper>
                    </Grid>
                </Grid>
            </div>
            <div>
                <Grid container spacing={1} classes={{root: classes.gridStyle}}>
                    <Grid item xs={7}>
                        <Paper>
                            <Table classes={{root: classes.tableStyle}}>
                                <TableHead>
                                    <TableRow>
                                    <TableCell classes={{head: classes.headerStyle}}>Account</TableCell>
                                    <TableCell classes={{head: classes.headerStyle}} align='right'>Credit</TableCell>
                                    <TableCell classes={{head: classes.headerStyle}} align='right'>Debit</TableCell>
                                    <TableCell classes={{head: classes.headerStyle}} align='right'>Net</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {props.filteredBalances.map(row => (
                                    <TableRow key={row.account}>
                                        <TableCell classes={{body: classes.rowIdxStyle}}>
                                            {row.account}
                                        </TableCell>
                                        <TableCell classes={{body: classes.cellStyle}}>
                                        <NumberFormat 
                                            value={row.credit1} 
                                            displayType={'text'} 
                                            thousandSeparator={true} 
                                            decimalScale={2}
                                            prefix={'£'} />
                                        </TableCell>
                                        <TableCell classes={{body: classes.cellStyle}}>
                                        <NumberFormat 
                                            value={row.debit1} 
                                            displayType={'text'} 
                                            thousandSeparator={true} 
                                            decimalScale={2}
                                            prefix={'£'} />
                                        </TableCell>
                                        <TableCell classes={{body: classes.cellStyle}}>
                                        <NumberFormat 
                                            value={row.balance1} 
                                            displayType={'text'} 
                                            thousandSeparator={true} 
                                            decimalScale={2}
                                            prefix={'£'} />
                                        </TableCell>
                                    </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Paper>
                    </Grid>
                    <Grid item xs={5}>
                        <Paper>
                            <Table classes={{root: classes.tableStyle}}>
                                <TableHead>
                                    <TableRow>
                                    <TableCell classes={{head: classes.headerStyle}} align='right'>Credit</TableCell>
                                    <TableCell classes={{head: classes.headerStyle}} align='right'>Debit</TableCell>
                                    <TableCell classes={{head: classes.headerStyle}} align='right'>Net</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {props.filteredBalances.map(row => (
                                    <TableRow key={row.account}>
                                        <TableCell classes={{body: classes.cellStyle2}}>
                                        <NumberFormat 
                                            value={row.credit2} 
                                            displayType={'text'} 
                                            thousandSeparator={true} 
                                            decimalScale={2}
                                            prefix={'£'} />
                                        </TableCell>
                                        <TableCell classes={{body: classes.cellStyle2}}>
                                        <NumberFormat 
                                            value={row.debit2} 
                                            displayType={'text'} 
                                            thousandSeparator={true} 
                                            decimalScale={2}
                                            prefix={'£'} />
                                        </TableCell>
                                        <TableCell classes={{body: classes.cellStyle2}}>
                                        <NumberFormat 
                                            value={row.balance2} 
                                            displayType={'text'} 
                                            thousandSeparator={true} 
                                            decimalScale={2}
                                            prefix={'£'} />
                                        </TableCell>
                                    </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Paper>
                    </Grid>
                </Grid>
            </div>
            <div>
                <Grid container spacing={1} classes={{root: classes.gridStyle}}>
                    <Grid item xs={7}>
                        <Paper>
                            <Table classes={{root: classes.tableStyle}}>
                                <TableHead>
                                    <TableRow>
                                    <TableCell classes={{head: classes.headerStyle}}>Group</TableCell>
                                    <TableCell classes={{head: classes.headerStyle}} align='right'>Credit</TableCell>
                                    <TableCell classes={{head: classes.headerStyle}} align='right'>Debit</TableCell>
                                    <TableCell classes={{head: classes.headerStyle}} align='right'>Net</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {props.filteredGroups.map(row => (
                                    <TableRow key={row.group}>
                                        <TableCell classes={{body: classes.rowIdxStyle}}>
                                            {row.group}
                                        </TableCell>
                                        <TableCell classes={{body: classes.cellStyle}}>
                                        <NumberFormat 
                                            value={row.credit} 
                                            displayType={'text'} 
                                            thousandSeparator={true} 
                                            decimalScale={2}
                                            prefix={'£'} />
                                        </TableCell>
                                        <TableCell classes={{body: classes.cellStyle}}>
                                        <NumberFormat 
                                            value={row.debit} 
                                            displayType={'text'} 
                                            thousandSeparator={true} 
                                            decimalScale={2}
                                            prefix={'£'} />
                                        </TableCell>
                                        <TableCell classes={{body: classes.cellStyle}}>
                                        <NumberFormat 
                                            value={row.balance} 
                                            displayType={'text'} 
                                            thousandSeparator={true} 
                                            decimalScale={2}
                                            prefix={'£'} />
                                        </TableCell>
                                    </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Paper>
                    </Grid>
                    <Grid item xs={5}>
                        <Paper>
                            <Table classes={{root: classes.tableStyle}}>
                                <TableHead>
                                    <TableRow>
                                    <TableCell classes={{head: classes.headerStyle}} align='right'>Credit</TableCell>
                                    <TableCell classes={{head: classes.headerStyle}} align='right'>Debit</TableCell>
                                    <TableCell classes={{head: classes.headerStyle}} align='right'>Net</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {props.filteredGroups.map(row => (
                                    <TableRow key={row.group}>
                                        <TableCell classes={{body: classes.cellStyle2}}>
                                        <NumberFormat 
                                            value={row.credit} 
                                            displayType={'text'} 
                                            thousandSeparator={true} 
                                            decimalScale={2}
                                            prefix={'£'} />
                                        </TableCell>
                                        <TableCell classes={{body: classes.cellStyle2}}>
                                        <NumberFormat 
                                            value={row.debit} 
                                            displayType={'text'} 
                                            thousandSeparator={true} 
                                            decimalScale={2}
                                            prefix={'£'} />
                                        </TableCell>
                                        <TableCell classes={{body: classes.cellStyle2}}>
                                        <NumberFormat 
                                            value={row.balance} 
                                            displayType={'text'} 
                                            thousandSeparator={true} 
                                            decimalScale={2}
                                            prefix={'£'} />
                                        </TableCell>
                                    </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Paper>
                    </Grid>
                </Grid>
            </div>
        </Paper>
    );
}