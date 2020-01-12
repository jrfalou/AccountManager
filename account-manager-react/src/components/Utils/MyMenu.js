import React from 'react';
import Menu from '@material-ui/core/Menu';
import MenuItem from '@material-ui/core/MenuItem';

const ITEM_HEIGHT = 24;

export default function MyMenu(props) {
    const [anchorEl, setAnchorEl] = React.useState(props.anchorEl);
    const [menuContent] = React.useState(props.menuContent);
    const [selectedIndex, setSelectedIndex] = React.useState(0);
    const open = Boolean(anchorEl);

    React.useEffect(() => {
        setAnchorEl(props.anchorEl);
    }, [props.anchorEl]);

    const handleMenuItemClick = (event, index, onClick) => {
        setSelectedIndex(index);
        props.setAnchorEl(null);
        onClick(event, index);
    };

    const handleClose = () => {
        props.setAnchorEl(null);
    };

    return (
        <div>
            { props.getMenuIcon() }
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
                    dense={true}
                    selected={menuItem.index === selectedIndex} 
                    onClick={event => handleMenuItemClick(event, menuItem.index, menuItem.onClick) }>
                    {menuItem.label}
                </MenuItem>
                ))}
            </Menu>
        </div>
    );
}
