import React from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import MenuItem from '@mui/material/MenuItem';
import InputLabel from '@mui/material/InputLabel';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';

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
              <div key={field || i}>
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
          Cancel
        </Button>
        <Button color="primary"
          onClick={() => { 
              props.onSave(props.getModalRow());
              props.onToggle(); 
          }}>
          Add
        </Button>
      </DialogActions>
    </Dialog>
  );
}
