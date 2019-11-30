import React from 'react';
import IconButton from '@material-ui/core/IconButton';
import Menu from '@material-ui/core/Menu';
import MenuItem from '@material-ui/core/MenuItem';
import MoreVertIcon from '@material-ui/icons/MoreVert';

const ITEM_HEIGHT = 48;

export default function MainMenu(props) {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const [menuContent] = React.useState(props.menuContent);
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const open = Boolean(anchorEl);

  const handleClick = event => {
    // console.log('handleClickStart', String(event.currentTarget));
    setAnchorEl(event.currentTarget);
    // console.log('handleClickEnd');
  };

  const handleMenuItemClick = (event, index, onClick) => {
    // console.log('handleMenuItemClickStart', 'selectedOption:', options[selectedIndex]);
    console.log(event);
    setSelectedIndex(index);
    setAnchorEl(null);
    // if (onClick === 'onInsertToggle'){
    //   props.onInsertToggle();
    // }else if (onClick === 'onRefreshFromFiles'){
    //   props.onRefreshFromFiles();
    // }
    onClick(event, index);
    // console.log('handleMenuItemClickEnd', 'selectedOption:', options[selectedIndex]);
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
        {menuContent.map((menuItem) => (
          <MenuItem 
            key={menuItem.index} 
            selected={menuItem.index === selectedIndex} 
            onClick={event => handleMenuItemClick(event, menuItem.index, menuItem.onClick) }>
              {menuItem.label}
          </MenuItem>
        ))}
      </Menu>
    </div>
  );
}
