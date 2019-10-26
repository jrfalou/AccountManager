import React from 'react';
import { MDBContainer, MDBBtn, MDBModal, MDBModalBody, MDBModalHeader, MDBModalFooter } from 'mdbreact';
import MyMaterialTable from './MaterialTable'

export default function ModalPage(props) {
    const [modal, setModal] = React.useState(props.modal);
    const [columns] = React.useState(props.columns);
    const [title] = React.useState(props.title);
    const toggle = () => {
        setModal(!modal);
    }

    return (
        <MDBContainer>
            <MDBBtn onClick={toggle} size="sm" outline color="primary" >NEW</MDBBtn>
            <MDBModal isOpen={modal} toggle={toggle}>
                <MDBModalHeader toggle={toggle}>{title}</MDBModalHeader>
                <MDBModalBody>
                    <MyMaterialTable columns={columns} title={title}></MyMaterialTable>
                </MDBModalBody>
                <MDBModalFooter>
                    <MDBBtn color="secondary" onClick={toggle}>Close</MDBBtn>
                    <MDBBtn color="primary">Save changes</MDBBtn>
                </MDBModalFooter>
            </MDBModal>
        </MDBContainer>
    );
}
