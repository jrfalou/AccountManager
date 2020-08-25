import React from 'react';
import { Paper, Button, Typography } from '@material-ui/core'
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
import { withStyles } from '@material-ui/core/styles';
import MuiExpansionPanel from '@material-ui/core/ExpansionPanel';
import MuiExpansionPanelSummary from '@material-ui/core/ExpansionPanelSummary';
import MuiExpansionPanelDetails from '@material-ui/core/ExpansionPanelDetails';

import ElementSummary from './ElementSummary';
import ElementSummary2 from './ElementSummary2';
import CurrentBalances from './CurrentBalances';

import moment from 'moment';

//other imports
import DatePicker from 'react-datepicker'
import "react-datepicker/dist/react-datepicker.css";

class MasterGroupSummary{
    constructor(groupBalances){
        this.credit1 = groupBalances ? groupBalances.credit1 : 0;
        this.debit1 = groupBalances ? groupBalances.debit1 : 0;
        this.net1 = groupBalances ? groupBalances.net1 : 0;
        this.credit2 = groupBalances ? groupBalances.credit2 : 0;
        this.debit2 = groupBalances ? groupBalances.debit2 : 0;
        this.net2 = groupBalances ? groupBalances.net2 : 0;
        this.groups = [];
    }

    addGroup(groupBalances){
        this.credit1 += groupBalances.credit1;
        this.debit1 += groupBalances.debit1;
        this.net1 += groupBalances.net1;
        this.credit2 += groupBalances.credit2;
        this.debit2 += groupBalances.debit2;
        this.net2 += groupBalances.net2;
    }

    toDict(name){
        return {
            'name': name,
            'credit1': this.credit1,
            'debit1': this.debit1,
            'net1': this.net1,
            'credit2': this.credit2,
            'debit2': this.debit2,
            'net2': this.net2,
            'groups': this.groups
        };
    }
}

const ExpansionPanel = withStyles({
    root: {
      border: '1px solid rgba(0, 0, 0, .125)',
      boxShadow: 'none',
      '&:not(:last-child)': {
        borderBottom: 0,
      },
      '&:before': {
        display: 'none',
      },
      '&$expanded': {
        margin: 'auto',
      },
    },
    expanded: {},
  })(MuiExpansionPanel);
  
  const ExpansionPanelSummary = withStyles({
    root: {
      backgroundColor: 'rgba(128, 128, 128, .03)',
      borderBottom: '1px solid rgba(0, 0, 0, .125)',
      marginBottom: -1,
      minHeight: 30,
      '&$expanded': {
        minHeight: 30,
      },
    },
    content: {
      '&$expanded': {
        margin: '3px 0',
      },
    },
    expanded: {},
  })(MuiExpansionPanelSummary);
  
  const ExpansionPanelDetails = withStyles(theme => ({
    root: {
      padding: theme.spacing(2),
    },
  }))(MuiExpansionPanelDetails);

export default function TransactionsSummary(props) {
    const [startDate1, setStartDate1] = React.useState(new Date(moment(props.filterDates[0]['start_date']).format('YYYY/MM/DD')));
    const [endDate1, setEndDate1] = React.useState(new Date(moment(props.filterDates[0]['end_date']).format('YYYY/MM/DD')));
    const [startDate2, setStartDate2] = React.useState(new Date(moment(props.filterDates[1]['start_date']).format('YYYY/MM/DD')));
    const [endDate2, setEndDate2] = React.useState(new Date(moment(props.filterDates[1]['end_date']).format('YYYY/MM/DD')));
    const [summaryMode, setSummaryMode] = React.useState('Full');
    const [summaryDivisor, setSummaryDivisor] = React.useState(1);
    const [expanded, setExpanded] = React.useState('currentPanel');
    const [currentBalancesGroupMaster, setCurrentBalancesGroupMaster] = React.useState([]);
    const [filteredBalancesGroupMaster, setFilteredBalancesGroupMaster] = React.useState([]);

    React.useEffect(() => {
        const getMasterGroupSummary = (groups, groupBalances) => {
            var summary_dict = {};
            var summary = [];
            if (groups.length && groupBalances.length){
                var groupBalancesDict = {}
                for (var i = 0; i < groupBalances.length; i++){
                    groupBalancesDict[groupBalances[i].name] = groupBalances[i].net1;
                }
                for(i = 0; i < groups.length; i++) {
                    var g = groups[i];
                    if (g.parent in summary_dict === false){
                        summary_dict[g.parent] = {'total': 0, 'groups': []};
                    }
                    var groupNet = g.name in groupBalancesDict ? groupBalancesDict[g.name] : 0;
                    summary_dict[g.parent]['total'] += groupNet;
                    summary_dict[g.parent]['groups'].push([g.name, groupNet]);
                };
                for (var m in summary_dict){
                    var master_group = summary_dict[m];
                    if (master_group.total !== 0){
                        summary.push({
                                'name': m,
                                'total': master_group.total,
                                'groups': master_group.groups}
                        );
                    }
                }
            }
            return summary;
        }
    
        const getFilterMasterGroupSummary = (groups, groupBalances) => {
            var summary_dict = {};
            var summary = [];
            if (groups.length && groupBalances.length){
                var groupBalancesDict = {}
                for (var i = 0; i < groupBalances.length; i++){
                    groupBalancesDict[groupBalances[i].name] = new MasterGroupSummary(groupBalances[i]);
                }
                for(i = 0; i < groups.length; i++) {
                    var g = groups[i];
                    if (g.parent in summary_dict === false){
                        summary_dict[g.parent] = new MasterGroupSummary();
                    }
                    if (g.name in groupBalancesDict){
                        summary_dict[g.parent].addGroup(groupBalancesDict[g.name]);
                    }
                    summary_dict[g.parent].groups.push({'name': g.name, 'balances': groupBalancesDict[g.name]});
                };
                var totalSummary = new MasterGroupSummary();
                var masterGroups = Object.keys(summary_dict).sort();
                for (i = 0; i < masterGroups.length; i++){
                    var master_group = summary_dict[masterGroups[i]];
                    if (master_group.net1 !== 0 || master_group.net2 !== 0){
                        summary.push(master_group.toDict(masterGroups[i]));
                        totalSummary.addGroup(master_group);
                    }
                }
                summary.push(totalSummary.toDict('Total'));
            }
            return summary;
        }

        setCurrentBalancesGroupMaster(getMasterGroupSummary(props.groups, props.currentBalancesGroups));
        setFilteredBalancesGroupMaster(getFilterMasterGroupSummary(props.groups, props.filteredBalancesGroups));
    }, [props.groups, props.currentBalancesGroups, props.filteredBalancesGroups])

    const handleChange = panel => (event, newExpanded) => {
      setExpanded(newExpanded ? panel : false);
    };

    const handleSummaryModeChange = event => {
        setSummaryMode(event.target.value);
        if (event.target.value === 'Full'){
            setSummaryDivisor(1);
        }else if(event.target.value === 'Month'){
            setSummaryDivisor(moment.duration(moment(endDate2).diff(moment(startDate2))).asDays()/30.5);
        }else if (event.target.value === 'Week'){
            setSummaryDivisor(moment.duration(moment(endDate2).diff(moment(startDate2))).asDays()/7.0);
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
                    <ExpansionPanel square expanded={expanded === 'currentPanel'} onChange={handleChange('currentPanel')}>
                        <ExpansionPanelSummary>  {/*aria-controls="panel1d-content" id="panel1d-header">*/}
                            <Typography>Current Balances</Typography>
                        </ExpansionPanelSummary>
                        <ExpansionPanelDetails>
                            <CurrentBalances
                                currentBalancesGroupMaster={currentBalancesGroupMaster}
                                currentBalancesAccounts={props.currentBalancesAccounts}
                                getCurrencyPrefix={props.getCurrencyPrefix}>
                            </CurrentBalances>
                        </ExpansionPanelDetails>
                    </ExpansionPanel>
                    <ExpansionPanel square expanded={expanded === 'accountsPanel'} onChange={handleChange('accountsPanel')}>
                        <ExpansionPanelSummary aria-controls="panel2d-content" id="panel2d-header">
                            <Typography>Accounts Summary</Typography>
                        </ExpansionPanelSummary>
                        <ExpansionPanelDetails>
                            <ElementSummary
                                elementType='Account'
                                filteredBalances={props.filteredBalancesAccounts}
                                summaryDivisor={summaryDivisor}>
                            </ElementSummary>
                        </ExpansionPanelDetails>
                    </ExpansionPanel>
                    <ExpansionPanel square expanded={expanded === 'groupsPanel'} onChange={handleChange('groupsPanel')}>
                        <ExpansionPanelSummary aria-controls="panel3d-content" id="panel3d-header">
                            <Typography>Groups Summary</Typography>
                        </ExpansionPanelSummary>
                        <ExpansionPanelDetails>
                            <ElementSummary2
                                elementType='Group'
                                filteredBalances={filteredBalancesGroupMaster}
                                summaryDivisor={summaryDivisor}>
                            </ElementSummary2>
                        </ExpansionPanelDetails>
                    </ExpansionPanel>
                </Grid>
            </Grid>
        </Paper>
    );
}