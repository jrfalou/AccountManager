import React from 'react';
import { Paper, Table, TableHead, TableRow, TableCell, TableBody } from '@material-ui/core'

//other imports
import NumberFormat from 'react-number-format';
import DatePicker from 'react-datepicker'
import "react-datepicker/dist/react-datepicker.css";

export default function TransactionsSummary(props) {
    const [startDate, setStartDate] = React.useState(new Date("2018/01/01"));
    const [endDate, setEndDate] = React.useState(new Date("2019/11/06"));
    const [fullBalances, setFullBalances] = React.useState(props.filteredBalances);

    React.useEffect(() => {
        // setBalances(props.filteredBalances);
        
        var fullBalances_new = props.filteredBalances.map(
            (balance, index) => {
                var currentBalance = props.currentBalances[index] ? props.currentBalances[index]['balance'] : 0;
                var complement = { current: currentBalance };
                balance = Object.assign(balance, complement);
                return balance;
            }
        );
        setFullBalances(fullBalances_new);
    }, [props.filteredBalances, props.currentBalances]);

    const onSetStartDate = (date) => {
        setStartDate(date);
        props.setStartDate(date);
        props.setEndDate(endDate);
    }
    const onSetEndDate = (date) => {
        setEndDate(date);
        props.setStartDate(startDate);
        props.setEndDate(date);
    }
    const DateCustomInput = ({ value, onClick }) => (
        <button onClick={onClick}>
            {value}
        </button>
    );

    return (
        <Paper>
            <div>
                <DatePicker
                    selected={startDate}
                    onChange={date => onSetStartDate(date)}
                    customInput={<DateCustomInput />}
                    selectsStart
                    dateFormat="dd-MMM-yy"
                    showMonthDropdown
                    showYearDropdown
                    startDate={startDate}
                    endDate={endDate}
                />
                <DatePicker
                    selected={endDate}
                    onChange={date => onSetEndDate(date)}
                    customInput={<DateCustomInput />}
                    selectsEnd
                    dateFormat="dd-MMM-yy"
                    showMonthDropdown
                    showYearDropdown
                    todayButton="Today"
                    startDate={startDate}
                    endDate={endDate}
                    minDate={startDate}
                />
            </div>
            <div>
                <Table size="small">
                    <TableHead>
                        <TableRow>
                        <TableCell>Account</TableCell>
                        <TableCell align="right">Current</TableCell>
                        <TableCell align="right">Credit</TableCell>
                        <TableCell align="right">Debit</TableCell>
                        <TableCell align="right">Balance</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {fullBalances.map(row => (
                        <TableRow key={row.account}>
                            <TableCell component="th" scope="row">
                            {row.account}
                            </TableCell>
                            <TableCell align="right">
                            <NumberFormat 
                                value={row.current} 
                                displayType={'text'} 
                                thousandSeparator={true} 
                                decimalScale={2}
                                prefix={'£'} />
                            </TableCell>
                            <TableCell align="right">
                            <NumberFormat 
                                value={row.credit} 
                                displayType={'text'} 
                                thousandSeparator={true} 
                                decimalScale={2}
                                prefix={'£'} />
                            </TableCell>
                            <TableCell align="right">
                            <NumberFormat 
                                value={row.debit} 
                                displayType={'text'} 
                                thousandSeparator={true} 
                                decimalScale={2}
                                prefix={'£'} />
                            </TableCell>
                            <TableCell align="right">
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
            </div>
        </Paper>
    );
}