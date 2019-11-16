import React from 'react';
import { Paper, Table, TableHead, TableRow, TableCell, TableBody, Button, Typography } from '@material-ui/core'
import Grid from '@material-ui/core/Grid';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import FormControl from '@material-ui/core/FormControl';
import Radio from '@material-ui/core/Radio';
import RadioGroup from '@material-ui/core/RadioGroup';
import FormLabel from '@material-ui/core/FormLabel';
import RadioButtonUncheckedIcon from '@material-ui/icons/RadioButtonUnchecked';
import RadioButtonCheckedIcon from '@material-ui/icons/RadioButtonChecked';
// import Typography from '@material-ui/core/Typography';
import { makeStyles } from '@material-ui/core/styles';

import moment from 'moment';

//other imports
import NumberFormat from 'react-number-format';
import DatePicker from 'react-datepicker'
import "react-datepicker/dist/react-datepicker.css";

export default function TransactionsSummary(props) {
    const [startDate1, setStartDate1] = React.useState(new Date(moment(props.filterDates[0]['start_date']).format('YYYY/MM/DD')));
    const [endDate1, setEndDate1] = React.useState(new Date(moment(props.filterDates[0]['end_date']).format('YYYY/MM/DD')));
    const [startDate2, setStartDate2] = React.useState(new Date(moment(props.filterDates[1]['start_date']).format('YYYY/MM/DD')));
    const [endDate2, setEndDate2] = React.useState(new Date(moment(props.filterDates[1]['end_date']).format('YYYY/MM/DD')));
    const [summaryMode, setSummaryMode] = React.useState('Full');
    const [summaryDivisor1, setSummaryDivisor1] = React.useState(1);
    const [summaryDivisor2, setSummaryDivisor2] = React.useState(1);

    const handleSummaryModeChange = event => {
        setSummaryMode(event.target.value);
        if (event.target.value === 'Full'){
            setSummaryDivisor1(1);
            setSummaryDivisor2(1);
        }else if(event.target.value === 'Month'){
            setSummaryDivisor1(moment.duration(moment(endDate1).diff(moment(startDate1))).asDays()/30.5);
            setSummaryDivisor2(moment.duration(moment(endDate2).diff(moment(startDate2))).asDays()/30.5);
        }else if (event.target.value === 'Week'){
            setSummaryDivisor1(moment.duration(moment(endDate1).diff(moment(startDate1))).asDays()/7.0);
            setSummaryDivisor2(moment.duration(moment(endDate2).diff(moment(startDate2))).asDays()/7.0);
        }
    };
    
    const onSetDates = (stDt1, edDt1, stDt2, edDt2) => {
        props.setDates(stDt1, edDt1, stDt2, edDt2);
    }

    const DateCustomInput = ({ value, onClick }) => (
        <Button variant="outlined" onClick={onClick} className={classes.button}>
            {value}
        </Button>
    );

    const useStyles = makeStyles({
        mainPaper: {
            margin: 8,
        },
        button: {
            fontSize: '12px',
            padding: 1,
            margin: 2,
        },
        radioButtonFormControlRoot: {
            padding: 0,
            margin: 0,
        },
        radioButtonFormControlLabel: {
            fontSize: '12px',
            padding: 2,
            margin: 2,
        },
        radioButtonButtonRoot: {
            padding: 0,
            margin: 5,
            // width: 50,
            // height: 50,
        },
        typoStyle: {
            fontSize: '14px',
            padding: 4,
            margin: 1,
        },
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
        <Paper classes={{root: classes.mainPaper}}>
            <Grid container spacing={2}>
                <Grid item xs={12}>
                    <Grid container spacing={1}>
                        <Grid item>
                            <Paper>
                                <Typography variant="h1" classes={{root: classes.typoStyle}}>Main Period</Typography>
                                <DatePicker
                                    selected={startDate1}
                                    onChange={date => {
                                        setStartDate1(date);
                                        onSetDates(date, endDate1, startDate2, endDate2);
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
                                        onSetDates(startDate1, date, startDate2, endDate2);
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
                            </Paper>
                        </Grid>
                        <Grid item>
                            <Paper>
                                <Typography variant="h1" classes={{root: classes.typoStyle}}>Secondary Period</Typography>
                                <DatePicker
                                    selected={startDate2}
                                    onChange={date => {
                                        setStartDate2(date);
                                        onSetDates(startDate1, endDate1, date, endDate2);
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
                                        onSetDates(startDate1, endDate1, startDate2, date);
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
                            </Paper>
                        </Grid>
                        <Grid item>
                            <Paper>
                            <FormControl component="fieldset">
                                <FormLabel component="legend" classes={{root: classes.typoStyle}}>Summary Params</FormLabel>
                                <RadioGroup name="params" value={summaryMode} onChange={handleSummaryModeChange} row={true}>
                                    <FormControlLabel 
                                        value="Full" 
                                        control={
                                            <Radio 
                                                icon={<RadioButtonUncheckedIcon fontSize='small'/>} 
                                                checkedIcon={<RadioButtonCheckedIcon fontSize='small'/>} 
                                                classes={{root: classes.radioButtonButtonRoot}}
                                            />
                                        } 
                                        label="Full" 
                                        classes={{
                                            root: classes.radioButtonFormControlRoot,
                                            label: classes.radioButtonFormControlLabel,
                                        }}/>
                                    <FormControlLabel 
                                        value="Month" 
                                        control={
                                            <Radio 
                                                icon={<RadioButtonUncheckedIcon fontSize='small'/>} 
                                                checkedIcon={<RadioButtonCheckedIcon fontSize='small'/>} 
                                                classes={{root: classes.radioButtonButtonRoot}}
                                            />
                                        } 
                                        label="Month" 
                                        classes={{
                                            root: classes.radioButtonFormControlRoot,
                                            label: classes.radioButtonFormControlLabel,
                                        }}/>
                                    <FormControlLabel 
                                        value="Week" 
                                        control={
                                            <Radio 
                                                icon={<RadioButtonUncheckedIcon fontSize='small'/>} 
                                                checkedIcon={<RadioButtonCheckedIcon fontSize='small'/>} 
                                                classes={{root: classes.radioButtonButtonRoot}}
                                            />
                                        } 
                                        label="Week" 
                                        classes={{
                                            root: classes.radioButtonFormControlRoot,
                                            label: classes.radioButtonFormControlLabel,
                                        }}/>
                                </RadioGroup>
                            </FormControl>
                            </Paper>
                        </Grid>
                    </Grid>
                </Grid>
                <Grid item xs={12}>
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
                                        {props.currentBalancesAccounts.map(row => (
                                        <TableRow key={row.name}>
                                            <TableCell classes={{body: classes.rowIdxStyle}}>
                                                {row.name}
                                            </TableCell>
                                            <TableCell classes={{body: classes.cellStyle}}>
                                            <NumberFormat 
                                                value={row.net1} 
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
                                        {props.filteredBalancesGroups.map(row => (
                                        <TableRow key={row.name}>
                                            <TableCell classes={{body: classes.rowIdxStyle}}>
                                                {row.name}
                                            </TableCell>
                                            <TableCell classes={{body: classes.cellStyle}}>
                                            <NumberFormat 
                                                value={row.net1} 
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
                </Grid>
                <Grid item xs={12}>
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
                                        {props.filteredBalancesAccounts.map(row => (
                                        <TableRow key={row.name}>
                                            <TableCell classes={{body: classes.rowIdxStyle}}>
                                                {row.name}
                                            </TableCell>
                                            <TableCell classes={{body: classes.cellStyle}}>
                                            <NumberFormat 
                                                value={row.credit1/summaryDivisor1} 
                                                displayType={'text'} 
                                                thousandSeparator={true} 
                                                decimalScale={2}
                                                prefix={'£'} />
                                            </TableCell>
                                            <TableCell classes={{body: classes.cellStyle}}>
                                            <NumberFormat 
                                                value={row.debit1/summaryDivisor1} 
                                                displayType={'text'} 
                                                thousandSeparator={true} 
                                                decimalScale={2}
                                                prefix={'£'} />
                                            </TableCell>
                                            <TableCell classes={{body: classes.cellStyle}}>
                                            <NumberFormat 
                                                value={row.net1/summaryDivisor1} 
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
                                        {props.filteredBalancesAccounts.map(row => (
                                        <TableRow key={row.name}>
                                            <TableCell classes={{body: classes.cellStyle2}}>
                                            <NumberFormat 
                                                value={row.credit2/summaryDivisor2} 
                                                displayType={'text'} 
                                                thousandSeparator={true} 
                                                decimalScale={2}
                                                prefix={'£'} />
                                            </TableCell>
                                            <TableCell classes={{body: classes.cellStyle2}}>
                                            <NumberFormat 
                                                value={row.debit2/summaryDivisor2} 
                                                displayType={'text'} 
                                                thousandSeparator={true} 
                                                decimalScale={2}
                                                prefix={'£'} />
                                            </TableCell>
                                            <TableCell classes={{body: classes.cellStyle2}}>
                                            <NumberFormat 
                                                value={row.net2/summaryDivisor2} 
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
                </Grid>
                <Grid item xs={12}>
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
                                        {props.filteredBalancesGroups.map(row => (
                                        <TableRow key={row.name}>
                                            <TableCell classes={{body: classes.rowIdxStyle}}>
                                                {row.name}
                                            </TableCell>
                                            <TableCell classes={{body: classes.cellStyle}}>
                                            <NumberFormat 
                                                value={row.credit1/summaryDivisor1} 
                                                displayType={'text'} 
                                                thousandSeparator={true} 
                                                decimalScale={2}
                                                prefix={'£'} />
                                            </TableCell>
                                            <TableCell classes={{body: classes.cellStyle}}>
                                            <NumberFormat 
                                                value={row.debit1/summaryDivisor1} 
                                                displayType={'text'} 
                                                thousandSeparator={true} 
                                                decimalScale={2}
                                                prefix={'£'} />
                                            </TableCell>
                                            <TableCell classes={{body: classes.cellStyle}}>
                                            <NumberFormat 
                                                value={row.net1/summaryDivisor1} 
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
                                        {props.filteredBalancesGroups.map(row => (
                                        <TableRow key={row.name}>
                                            <TableCell classes={{body: classes.cellStyle2}}>
                                            <NumberFormat 
                                                value={row.credit2/summaryDivisor2} 
                                                displayType={'text'} 
                                                thousandSeparator={true} 
                                                decimalScale={2}
                                                prefix={'£'} />
                                            </TableCell>
                                            <TableCell classes={{body: classes.cellStyle2}}>
                                            <NumberFormat 
                                                value={row.debit2/summaryDivisor2} 
                                                displayType={'text'} 
                                                thousandSeparator={true} 
                                                decimalScale={2}
                                                prefix={'£'} />
                                            </TableCell>
                                            <TableCell classes={{body: classes.cellStyle2}}>
                                            <NumberFormat 
                                                value={row.net2/summaryDivisor2} 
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
                </Grid>
            </Grid>
        </Paper>
    );
}