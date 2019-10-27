import React from 'react';
import { MDBContainer, MDBBtn, MDBModal, MDBModalBody, MDBModalHeader, MDBModalFooter } from 'mdbreact';
import MyMaterialTable from './MaterialTable'

export default function ModalPage(props) {
    const [modal, setModal] = React.useState(props.modal);
    const [columns] = React.useState(props.columns);
    const [title] = React.useState(props.title);
    const [newTransactions, setNewTransactions] = React.useState([]);

    React.useEffect(() => {
        setModal(props.modal);
    }, [props.modal]);

    const onNewTransactionAdded = (tableRows) => {
        setNewTransactions(tableRows);
    }

    return (
        <MDBContainer>
            <MDBModal isOpen={modal} toggle={props.onToggle} size='lg'>
                <MDBModalHeader toggle={props.onToggle}>{title}</MDBModalHeader>
                <MDBModalBody>
                    <MyMaterialTable 
                        columns={columns} 
                        title={title}
                        data={newTransactions}
                        onTransactionAdded={onNewTransactionAdded}>    
                    </MyMaterialTable>
                </MDBModalBody>
                <MDBModalFooter>
                    <MDBBtn color="secondary" onClick={props.onToggle}>Close</MDBBtn>
                    <MDBBtn 
                        color="primary" 
                        onClick={() => { 
                            props.onSave(newTransactions);
                            props.onToggle(); 
                        }}>
                        Insert
                    </MDBBtn>
                </MDBModalFooter>
            </MDBModal>
        </MDBContainer>
    );
}
