import React from 'react';
import {
  MDBContainer,
  MDBCol,
  MDBTreeview,
  // MDBTreeviewList,
  // MDBTreeviewItem
} from 'mdbreact';

export default function MyTreeview (props) {
  // const [transactions, setTransactions] = React.useState(props.groups);
  // const [groups, setGroups] = React.useState(props.groups);
  
  // React.useEffect(() => {
  //   // setTransactions(props.transactions);
  //   // setNewTransactions(props.newTransactions);
  //   setGroups(props.groups);
  //   // setAccounts(props.accounts);
  // }, [props.groups]);

  return (
    <MDBContainer header='Animated'>
      <MDBCol md='4'>
        <MDBTreeview
          theme='animated'
          header='Groups Summary'
          className='w-20'
          getValue={value => console.log(value)}
        >
          {/* { groups ? groups.map(group => (
              <MDBTreeviewItem title={group.name} far />
            )) : null
          } */}
        </MDBTreeview>
      </MDBCol>
    </MDBContainer>
  );
}