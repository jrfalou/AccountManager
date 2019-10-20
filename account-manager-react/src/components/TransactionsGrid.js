import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Grid from '@material-ui/core/Grid';
// import FormLabel from '@material-ui/core/FormLabel';
// import FormControlLabel from '@material-ui/core/FormControlLabel';
// import RadioGroup from '@material-ui/core/RadioGroup';
// import Radio from '@material-ui/core/Radio';
// import Paper from '@material-ui/core/Paper';
// import SimpleTable from './Table'
import CheckBoxGroup from './CheckBoxGroup'
import { Paper } from '@material-ui/core';
import EnhancedTable from './EnhancedTable'

const useStyles = makeStyles(theme => ({
  root: {
    // flexGrow: 1,
    // border: 1,
  },
  paper: {
    height: 140,
    width: 100,
  },
  control: {
    // padding: theme.spacing(2),
  },
}));

export default function TransactionsGrid(props) {
  const [transactions, setTransactions] = React.useState(props.transactions);
  const [groups, setGroups] = React.useState(props.groups);
  const [accounts, setAccounts] = React.useState(props.accounts);
  const classes = useStyles();

  React.useEffect(() => {
    setTransactions(props.transactions);
    setGroups(props.groups);
    setAccounts(props.accounts);
  }, [props.transactions, props.groups, props.accounts]);

  return (
    <Grid container className={classes.root} spacing={2} alignItems={'flex-start'}>
      <Grid item xs={6}>
        <EnhancedTable transactions={transactions}/>
      </Grid>
      <Grid item xs={6}>
        {/* <Paper className={classes.control}>
        </Paper> */}
        <Grid container spacing={2} direction={'column'}>
            <Grid item xs={6}>
                <Paper>
                    <CheckBoxGroup rows={groups} groupName={'Groups'}/>
                </Paper>
            </Grid>
            <Grid item xs={6}>
                <Paper>
                    <CheckBoxGroup rows={accounts} groupName={'Accounts'}/>
                </Paper>
            </Grid>
        </Grid>
      </Grid>
    </Grid>
  );
}
