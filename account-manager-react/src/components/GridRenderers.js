import React from 'react';

import NumberFormat from 'react-number-format';

export class NumberCellRenderer extends React.Component {
    // constructor(props) {
    //     super(props);
    // }

    render() {
        // or access props using 'this'
        return <NumberFormat 
            value={this.props.value} 
            displayType={'text'} 
            thousandSeparator={true} 
            decimalScale={this.props.decimalScale}
            prefix={this.props.prefix} />;
    }
}