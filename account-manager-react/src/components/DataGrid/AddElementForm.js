import React from 'react';
import Button from '@material-ui/core/Button';
import TextField from '@material-ui/core/TextField';
import Dialog from '@material-ui/core/Dialog';
import DialogActions from '@material-ui/core/DialogActions';
import DialogContent from '@material-ui/core/DialogContent';
import DialogContentText from '@material-ui/core/DialogContentText';
import DialogTitle from '@material-ui/core/DialogTitle';
import MenuItem from '@material-ui/core/MenuItem';
import InputLabel from '@material-ui/core/InputLabel';
import FormControl from '@material-ui/core/FormControl';
import Select from '@material-ui/core/Select';

import { CancelOutlined } from '@material-ui/icons';
import AddCircleOutlineOutlinedIcon from '@material-ui/icons/AddCircleOutlineOutlined';

export default function FormDialog(props) {
  const [open, setOpen] = React.useState(props.open);
  const [title] = React.useState(props.title);

  React.useEffect(() => {
    setOpen(props.open);
  }, [props.open]);

  return (
    <Dialog open={open} onClose={props.onToggle} aria-labelledby="form-dialog-title">
      <DialogTitle id="form-dialog-title">{title}</DialogTitle>
      <DialogContent>
        <DialogContentText>
          Add it bitch.
        </DialogContentText>
        <div>
        {
          props.columnDefs.map((column, i) => {
            const {
              field,
              label,
              hiddenModal,
              handleChange,
              values,
              value,
            } = column;

            if (hiddenModal) {
              return null;
            }
        
            return (
              <div>
                { values !== null ?
                  <FormControl>
                    <InputLabel shrink id={'label' + field}>
                      {label}
                    </InputLabel>
                    <Select
                        labelId={'labelId' + field}
                        id={field}
                        value={value}
                        onChange={handleChange}
                        fullWidth
                    >
                      {
                        values.map(option => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))
                      }
                    </Select>
                  </FormControl>
                : <TextField
                    id={field}
                    label={label}
                    fullWidth
                    defaultValue={value}
                    onChange={handleChange}
                    margin="normal"
                    variant="outlined"
                  />
                }
              </div>
            );
          })
        }
        </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={props.onToggle} color="primary">
          <CancelOutlined />
          Cancel
        </Button>
        <Button color="primary"
          onClick={() => { 
              props.onSave(props.getModalRow());
              props.onToggle(); 
          }}>
          <AddCircleOutlineOutlinedIcon />
          Add
        </Button>
      </DialogActions>
    </Dialog>
  );
}
