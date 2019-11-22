import React from 'react';

import NumberFormat from 'react-number-format';

//import from my components
import MyBootStrapTable from './BootstrapTable'

import moment from 'moment'

export default function TransactionsTable(props) {
    const [newElementsModal, setNewElementsModal] = React.useState(false);
    const [columnDefs, setColumnDefs] = React.useState(null);
    const [modalDate, setModalDate] = React.useState(moment().format('YYYY-MM-DD'));
    const [modalAccount, setModalAccount] = React.useState(null);
    const [modalDesc, setModalDesc] = React.useState();
    const [modalAmount, setModalAmount] = React.useState();
    const [modalGroup, setModalGroup] = React.useState(null);
    
    React.useEffect(() => {
        if (modalAccount === null && props.accounts.length){
            setModalAccount(props.accounts[0].name);
        }
        if(modalGroup === null && props.groups.length){
            setModalGroup(props.groups[0].name);
        }
        setColumnDefs([
            {
                field: 'date',
                label: 'Date',
                width: '15%',
                values: null,
                hidden: false,
                hiddenModal: false,
                value: moment().format('YYYY-MM-DD'),
                handleChange: event => setModalDate(event.target.value),
                format: undefined,
                isKey: false,
            },
            {
                field: 'account',
                label: 'Account',
                width: '19%',
                values: props.accounts.map( acc => {
                    return {'label': acc.name, 'value': acc.name};
                }),
                hidden: false,
                hiddenModal: false,
                value: modalAccount,
                handleChange: event => setModalAccount(event.target.value),
                format: undefined,
                isKey: false,
            },
            {
                field: 'description',
                label: 'Description',
                width: '34.6%',
                values: null,
                hidden: false,
                hiddenModal: false,
                value: '',
                handleChange: event => setModalDesc(event.target.value),
                format: undefined,
                isKey: false,
            },
            {
                field: 'amount',
                label: 'Amount',
                width: '15%',
                values: null,
                hidden: false,
                hiddenModal: false,
                value: 0,
                handleChange: event => setModalAmount(event.target.value),
                format: priceFormatter,
                isKey: false,
            },
            {
                field: 'group',
                label: 'Group',
                width: '16%',
                values: props.groups.map( grp => {
                    return {'label': grp.name, 'value': grp.name};
                }),
                hidden: false,
                hiddenModal: false,
                value: modalGroup,
                handleChange: event => setModalGroup(event.target.value),
                format: undefined,
                isKey: false,
            },
            {
                field: 'origin',
                label: 'Origin',
                width: null,
                values: null,
                hidden: true,
                hiddenModal: true,
                value: null,
                handleChange: null,
                format: undefined,
                isKey: false,
            },
            {
                field: 'edited',
                label: 'Edited',
                width: null,
                values: null,
                hidden: true,
                hiddenModal: true,
                value: null,
                handleChange: null,
                format: undefined,
                isKey: false,
            },
            {
                field: 'id',
                label: '.',
                width: '0.4%',
                values: null,
                hidden: false,
                hiddenModal: true,
                value: null,
                handleChange: null,
                format: undefined,
                isKey: true,
            },
        ]);
    }, [props.groups, props.accounts, modalAccount, modalGroup]);

    const priceFormatter = (cell, row) => {
        return <NumberFormat 
            value={cell} 
            displayType={'text'} 
            thousandSeparator={true} 
            decimalScale={2}
            prefix={'£'} />;    
    }

    const onInsertToggle = () => {
        // console.log('onInsertToggle', moment().format('hh:mm:ss'));
        setNewElementsModal(!newElementsModal);
    }

    const getModalRow = () => {
        return {
            'date': modalDate,
            'account': modalAccount,
            'description': modalDesc,
            'amount': parseFloat(modalAmount),
            'group': modalGroup,
            'origin': 'Manual',
            'id': 0,
            'edited': true,
        }
    }

    if (columnDefs === null){
        return null;
    }else{
        return (
            <MyBootStrapTable
                //Table
                elementType='transactions'
                //Header
                //BootstrapTable
                elements={props.elements}
                columnDefs={columnDefs}
                //Modal
                onInsertToggle={onInsertToggle}
                newElementsModal={newElementsModal}
                onSaveNewElement={props.onSaveNewElement}
                getModalRow={getModalRow}
                //Chips props
                getAllElementsCount={props.getAllElementsCount}
                getEditedElementsCount={props.getEditedElementsCount}
                updateDbElements={props.updateDbElements}>
            </MyBootStrapTable>
        );
    }
}
