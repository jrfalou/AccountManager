import React from 'react';
import IconButton from '@material-ui/core/IconButton';
import Menu from '@material-ui/core/Menu';
import MenuItem from '@material-ui/core/MenuItem';
import MoreVertIcon from '@material-ui/icons/MoreVert';

const options = [
  'Accounts',
  'Transactions',
];

const ITEM_HEIGHT = 48;

export default function MainMenu() {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const open = Boolean(anchorEl);

  const handleClick = event => {
    console.log('handleClickStart', String(event.currentTarget));
    setAnchorEl(event.currentTarget);
    console.log('handleClickEnd');
  };

  const handleMenuItemClick = (event, index) => {
    console.log('handleMenuItemClickStart', 'selectedOption:', options[selectedIndex]);
    setSelectedIndex(index);
    setAnchorEl(null);
    console.log('handleMenuItemClickEnd', 'selectedOption:', options[selectedIndex]);
  };

  const handleClose = () => {
    console.log('handlecloseStart', 'selectedIndex:', selectedIndex);
    setAnchorEl(null);
    console.log('handlecloseEnd');
  };

  return (
    <div>
      <IconButton
        aria-label="more"
        aria-controls="long-menu"
        aria-haspopup="true"
        onClick={handleClick}
      >
        <MoreVertIcon />
      </IconButton>
      <Menu
        id="long-menu"
        anchorEl={anchorEl}
        keepMounted
        open={open}
        onClose={handleClose}
        PaperProps={{
          style: {
            maxHeight: ITEM_HEIGHT * 4.5,
            width: 200,
          },
        }}
      >
        {options.map((option, index) => (
          <MenuItem key={index} selected={index === selectedIndex} onClick={event => handleMenuItemClick(event, index)}>
            {option}
          </MenuItem>
        ))}
      </Menu>
    </div>
  );
}
