import React from 'react'

import { Paper } from '@material-ui/core'
import { makeStyles } from '@material-ui/core/styles'

//import from my components
import ModalPage from './AddElementModal'

import {BootstrapTable, TableHeaderColumn} from 'react-bootstrap-table'
import { MDBBtn } from 'mdbreact'

import AddCircleOutlineOutlinedIcon from '@material-ui/icons/AddCircleOutlineOutlined';

// import moment from 'moment';

export default function MyBootStrapTable (props) {
    // const [elementType] = React.useState(props.elementType);
    const [newElementsModal, setNewElementsModal] = React.useState(props.newElementsModal);
    // const [isEditedRows, setIsEditedRows] = React.useState(false);

    React.useEffect(() => {
        setNewElementsModal(props.newElementsModal);
    }, [props.newElementsModal]);

    const useStyles = makeStyles({
        tableHeader: {
            padding: '0px',
            margin: '0px',
            fontSize: '13px',
            lineHeight: '0px',
        },
        tableCell: {
            padding: '0px',
            margin: '0px',
            fontSize: '11px',
            lineHeight: '0px',
        },
    });

    // const getEditedCount = () => {
    //     var editedCount = props.getEditedElementsCount(elementType);
    //     if (editedCount > 0 && !isEditedRows){
    //         setIsEditedRows(true);
    //     }else if (editedCount === 0 && isEditedRows){
    //         setIsEditedRows(false);
    //     } 
    //     return editedCount;
    // }

    const onInsertToggle = () => props.onInsertToggle();

    const createCustomToolBar = props => {
        return (
        <div style={ { marginLeft: '11px', marginBottom: '3px' } }>
            { props.components.btnGroup }
            <MDBBtn
                color="primary" 
                size='sm'
                onClick={() => { 
                    onInsertToggle();
                }}>
                <AddCircleOutlineOutlinedIcon />
                Add
            </MDBBtn>
            <div style = {{marginLeft:'4px'}}>
                { props.components.searchPanel }
            </div>
        </div>
    //     <Chip
    //     avatar={<Avatar>T</Avatar>}
    //     label={'TOTAL  (' + props.getAllElementsCount(elementType) + ')'}
    //     //clickable should not be clickable
    //     //onClick={handleTotalClick}
    //     color="primary"
    // />
    // <Chip
    //     avatar={<Avatar>E</Avatar>}
    //     label={'EDITED (' + getEditedCount() + ')'}
    //     clickable
    //     onClick= { () => { props.updateDbElements(elementType); } } //{handleEditedClick}
    //     color= {isEditedRows ? "secondary" : "primary"}
    // />
    
        );
    }
    // const selectRow = {
    //     mode: 'checkbox',
    //     // showOnlySelected: true
    // };

    const options = {
        toolBar: createCustomToolBar,
        defaultSortName: 'date',  // default sort column name
        defaultSortOrder: 'desc',  // default sort order
        sortIndicator: true,
        // page: 0,  // which page you want to show as default
        sizePerPageList: [ {
                text: '25', value: 15
            }, {
                text: '50', value: 10
            },
        ], // you can change the dropdown list for size per page
        sizePerPage: 15,  // which size per page you want to locate as default
        // pageStartIndex: 0, // where to start counting the pages
        paginationSize: 3,  // the pagination bar size
    };
    
    const classes = useStyles();

    return (
        <Paper>
            <ModalPage 
                modal={newElementsModal} 
                title="Add Elements" 
                columnDefs={props.columnDefs}
                getModalRow={props.getModalRow}
                onSave={props.onSaveNewElement}
                onToggle={props.onInsertToggle}>
            </ModalPage>
            <BootstrapTable data={ props.elements }
                options={ options }
                // selectRow={ selectRow }
                // deleteRow
                exportCSV
                search
                pagination 
                striped 
                hover 
                height='500'
                width='500' 
                scrollTop={ 'Top' }>
                {
                    props.columnDefs.map((column) => {
                        return (
                            <TableHeaderColumn 
                                dataField={column.field} 
                                dataSort 
                                width={column.width}
                                className={classes.tableHeader}
                                columnClassName={classes.tableCell}
                                hidden={column.hidden}
                                dataFormat={column.format}
                                isKey={column.isKey}>
                                    {column.label}
                            </TableHeaderColumn>
                        );
                    })
                }
            </BootstrapTable>
        </Paper>
    );
}