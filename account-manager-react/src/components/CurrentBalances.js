import React from 'react';
import { Paper, Table, TableHead, TableRow, TableCell, TableBody } from '@material-ui/core'
import Grid from '@material-ui/core/Grid';
import { makeStyles } from '@material-ui/core/styles';

import MyNumberFormat from './Utils/MyNumberFormat';

export default function CurrentBalances(props){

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

  const excludeCurrentAccounts = [
    'Amex_cashback', 'Amex_gold', 'Cynergy', 'HL_ISA', 'N26_marine', 'Nationwide_ISA', 'Santander_ISA', 'Santander_saver',
    'Santander_current', 'Santander_credit', 'Hsbc_current', 'Hsbc_joint', 'Hsbc_vie']

  return(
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
              {props.currentBalancesAccounts.filter(row => !excludeCurrentAccounts.includes(row.name)).map(row => (
                <TableRow key={row.name}>
                  <TableCell classes={{body: classes.rowIdxStyle}}>
                    {row.name}
                  </TableCell>
                  <TableCell classes={{body: classes.cellStyle}}>
                  <MyNumberFormat 
                    value={row.net1} 
                    displayType={'text'} 
                    thousandSeparator={true} 
                    decimalScale={2}
                    prefix={props.getCurrencyPrefix(row.name)} />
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
              {props.currentBalancesGroupMaster.map(row => (
                <TableRow key={row.name}>
                  <TableCell classes={{body: classes.rowIdxStyle}}>
                    {row.name}
                  </TableCell>
                  <TableCell classes={{body: classes.cellStyle}}>
                  <MyNumberFormat 
                    value={row.total} 
                    displayType={'text'} 
                    thousandSeparator={true} 
                    decimalScale={2}
                    prefix={props.getCurrencyPrefix(row.name)} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      </Grid>
    </Grid>
  );
}