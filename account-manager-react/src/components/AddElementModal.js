import React from 'react';
import { MDBContainer, MDBBtn, MDBModal, MDBModalBody, MDBModalHeader, MDBModalFooter } from 'mdbreact';

// import { makeStyles } from '@material-ui/core/styles'

import TextField from '@material-ui/core/TextField';
import MenuItem from '@material-ui/core/MenuItem';

import { CancelOutlined } from '@material-ui/icons';
import AddCircleOutlineOutlinedIcon from '@material-ui/icons/AddCircleOutlineOutlined';

export default function ModalPage(props) {
    const [modal, setModal] = React.useState(props.modal);
    const [title] = React.useState(props.title);

    React.useEffect(() => {
        setModal(props.modal);
    }, [props.modal]);

    // const useStyles = makeStyles(theme => ({
    // }));
    // const classes = useStyles();

    return (
        <MDBContainer>
            <MDBModal isOpen={modal} toggle={props.onToggle} backdrop={false}>
                <MDBModalHeader toggle={props.onToggle}>{title}</MDBModalHeader>
                <MDBModalBody>
                    <div>
                        {
                            props.columnDefs.map((column, i) => {
                                const {
                                    //   editable,
                                    //   format,
                                    field,
                                    label,
                                    hiddenModal,
                                    handleChange,
                                    values,
                                    value,
                                    // validateState,
                                } = column;

                                if (hiddenModal) {
                                    return null;
                                }
                            
                                // const error = validateState[field] ?
                                //     (<span className='help-block bg-danger'>{ validateState[field] }</span>) :
                                //     null;
                                // console.log(column);
                                return (
                                    <div key={ field }>
                                        { 
                                            values !== null ?
                                                <TextField
                                                    id={field}
                                                    label={label}
                                                    select
                                                    fullWidth
                                                    // className={classes.textField}
                                                    value={value}
                                                    // defaultValue={value}
                                                    onChange={handleChange}
                                                    SelectProps={{
                                                        MenuProps: {
                                                            // className: classes.menu,
                                                        },
                                                    }}
                                                    // helperText="helperText"
                                                    margin="normal"
                                                    >
                                                    {
                                                        values.map(option => (
                                                            <MenuItem key={option.value} value={option.value}>
                                                                {option.label}
                                                            </MenuItem>
                                                    ))} 
                                                </TextField>
                                            :   <TextField
                                                    id={field}
                                                    label={label}
                                                    fullWidth
                                                    // className={classes.textField}
                                                    // type="type"
                                                    defaultValue={value}
                                                    onChange={handleChange}
                                                    // autoComplete="autoComplete"
                                                    margin="normal"
                                                    variant="outlined"
                                                />
                                        }
                                        {/* { error } */}
                                    </div>
                                );
                            })
                        }
                    </div>
                </MDBModalBody>
                <MDBModalFooter>
                    <MDBBtn color="secondary" onClick={props.onToggle}>    
                        <CancelOutlined />
                        Cancel
                    </MDBBtn>
                    <MDBBtn 
                        color="primary" 
                        onClick={() => { 
                            props.onSave(props.getModalRow());
                            props.onToggle(); 
                        }}>
                        <AddCircleOutlineOutlinedIcon />
                        Add
                    </MDBBtn>
                </MDBModalFooter>
            </MDBModal>
        </MDBContainer>
    );
}
