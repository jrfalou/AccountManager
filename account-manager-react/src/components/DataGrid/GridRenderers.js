import React from 'react';

import MyNumberFormat from '../Utils/MyNumberFormat';

export class NumberCellRenderer extends React.Component {
    // constructor(props) {
    //     super(props);
    // }

    render() {
        // or access props using 'this'
        return <MyNumberFormat 
            value={this.props.value} 
            displayType={'text'} 
            thousandSeparator={true} 
            decimalScale={this.props.decimalScale}
            prefix={this.props.prefix} />;
    }
}