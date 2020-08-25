import React from 'react';
import { Paper, Table, TableHead, TableRow, TableCell, TableBody } from '@material-ui/core'
import Grid from '@material-ui/core/Grid';
import { makeStyles } from '@material-ui/core/styles';

import Demo from './MyPieChart'

import MyNumberFormat from './Utils/MyNumberFormat';

export default function ElementSummary(props){
  // [elementType, setElementType] = React.useState(props.elementType);

  // React.useEffect(() => {

  // }, [props.elementType]);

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

  return(
    <Grid container spacing={1} classes={{root: classes.gridStyle}}>
      <Grid item xs={12}>
        <Grid container spacing={1} classes={{root: classes.gridStyle}}>
          <Grid item xs={7}>
            <Paper>
              <Table classes={{root: classes.tableStyle}}>
                <TableHead>
                  <TableRow>
                    <TableCell classes={{head: classes.headerStyle}}>{props.elementType}</TableCell>
                    <TableCell classes={{head: classes.headerStyle}} align='right'>Credit</TableCell>
                    <TableCell classes={{head: classes.headerStyle}} align='right'>Debit</TableCell>
                    <TableCell classes={{head: classes.headerStyle}} align='right'>Net</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                    {props.filteredBalances.map(row => (
                    <TableRow key={row.name}>
                        <TableCell classes={{body: classes.rowIdxStyle}}>
                            {row.name}
                        </TableCell>
                        <TableCell classes={{body: classes.cellStyle}}>
                        <MyNumberFormat 
                            value={row.credit1/props.summaryDivisor} 
                            displayType={'text'} 
                            thousandSeparator={true} 
                            decimalScale={2}
                            prefix={'£ '} />
                        </TableCell>
                        <TableCell classes={{body: classes.cellStyle}}>
                        <MyNumberFormat 
                            value={row.debit1/props.summaryDivisor} 
                            displayType={'text'} 
                            thousandSeparator={true} 
                            decimalScale={2}
                            prefix={'£ '} />
                        </TableCell>
                        <TableCell classes={{body: classes.cellStyle}}>
                        <MyNumberFormat 
                            value={row.net1/props.summaryDivisor} 
                            displayType={'text'} 
                            thousandSeparator={true} 
                            decimalScale={2}
                            prefix={'£ '} />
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
                          <TableRow key={row.name}>
                              <TableCell classes={{body: classes.cellStyle2}}>
                              <MyNumberFormat 
                                  value={row.credit2/props.summaryDivisor} 
                                  displayType={'text'} 
                                  thousandSeparator={true} 
                                  decimalScale={2}
                                  prefix={'£ '} />
                              </TableCell>
                              <TableCell classes={{body: classes.cellStyle2}}>
                              <MyNumberFormat 
                                  value={row.debit2/props.summaryDivisor} 
                                  displayType={'text'} 
                                  thousandSeparator={true} 
                                  decimalScale={2}
                                  prefix={'£ '} />
                              </TableCell>
                              <TableCell classes={{body: classes.cellStyle2}}>
                              <MyNumberFormat 
                                  value={row.net2/props.summaryDivisor} 
                                  displayType={'text'} 
                                  thousandSeparator={true} 
                                  decimalScale={2}
                                  prefix={'£ '} />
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
        <Demo>
        </Demo>
      </Grid>
    </Grid>
  );
}