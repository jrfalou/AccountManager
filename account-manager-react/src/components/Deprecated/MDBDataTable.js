import React from 'react';
import { MDBDataTable } from 'mdbreact';

export default function DatatablePage(props) {
    const [data, setData] = React.useState();

    React.useEffect(() => {
        setData({
            columns:props.columns,
            rows:props.rows
        });
      }, [props.rows, props.columns]);

  return (
    <MDBDataTable
      striped
      bordered
      small
      hover
      data={data}
    />
  );
}