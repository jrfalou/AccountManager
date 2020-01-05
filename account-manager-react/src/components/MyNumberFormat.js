import React from 'react';
import NumberFormat from 'react-number-format';

export default function CurrentBalances(props){
    return(
        <NumberFormat 
            value={(typeof props.value === 'string' ? Number(props.value) : props.value).toFixed(props.decimalScale)} 
            displayType={props.displayType} 
            thousandSeparator={props.thousandSeparator} 
            decimalScale={props.decimalScale}
            prefix={props.prefix} />
    );
}