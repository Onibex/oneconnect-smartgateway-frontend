/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import PropTypes from 'prop-types';
import toast from 'react-hot-toast';
import {
  Avatar,
  Box,
  Divider,
  ListItemIcon,
  ListItemText,
  MenuItem,
  Popover,
  Typography,
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import { UserCircle as UserCircleIcon } from '../../icons/user-circle';
import { useTranslation } from 'react-i18next';

export const AccountPopover = (props) => {
  const { t } = useTranslation();
  const { anchorEl, onClose, open, ...other } = props;
  const router = useRouter();
  // To get the user from the authContext, you can use
  // `const { user } = useAuth();`
  const name = localStorage.getItem('firstName') + ' ' + localStorage.getItem('lastName')
  const user = {
    avatar:
      localStorage.getItem('profilePicture') == !''
        ? localStorage.getItem('profilePicture')
        : '../../../static/UserLogo.png',
    name: name,
  };
  const handleLogout = async () => {
    try {
      const interval_id = window.setInterval(function () { }, Number.MAX_SAFE_INTEGER);
      for (let i = 1; i < interval_id; i++) {
        window.clearInterval(i);
      }
      sessionStorage.clear();
      if (localStorage.getItem('rememberUser') == 'true') {
        var email = localStorage.getItem('email');
        var password = localStorage.getItem('password');
        var rememberUser = localStorage.getItem('rememberUser');
        localStorage.clear();
        localStorage.setItem('email', email)
        localStorage.setItem('password', password)
        localStorage.setItem('rememberUser', rememberUser)
      } else {
        localStorage.clear()
      }

      onClose?.();
      localStorage.setItem('idUser', null);
      if (localStorage.getItem('showAs') !== 'null') {
        localStorage.setItem('showAs', 1);
      }
      router.push('/');
    } catch (err) {
      toast.error(t('An error occurred: ') + err);
    }
  };

  return (
    <Popover
      anchorEl={anchorEl}
      anchorOrigin={{
        horizontal: 'center',
        vertical: 'bottom',
      }}
      keepMounted
      onClose={onClose}
      open={open}
      PaperProps={{ sx: { width: 300 } }}
      transitionDuration={0}
      {...other}
    >
      <Box
        sx={{
          alignItems: 'center',
          p: 2,
          display: 'flex',
        }}
      >
        <Avatar
          src={user.avatar}
          sx={{
            height: 40,
            width: 40,
          }}
        >
          <UserCircleIcon fontSize='small' />
        </Avatar>
        <Box
          sx={{
            ml: 1,
          }}
        >
          <Typography variant='body1'>{user.name}</Typography>
          <Typography color='textSecondary' variant='body2'>
            {t('One Connect')}
          </Typography>
        </Box>
      </Box>
      <Divider />
      <Box sx={{ my: 1 }}>
        <NextLink href='/dashboard/my-account' style={{ textDecoration: 'none', color: 'inherit' }}>
          <MenuItem>
            <ListItemIcon>
              <UserCircleIcon fontSize='small' />
            </ListItemIcon>
            <ListItemText
              primary={
                <Typography variant='body1'>{t('My Account')}</Typography>
              }
            />
          </MenuItem>
        </NextLink>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <LogoutIcon fontSize='small' />
          </ListItemIcon>
          <ListItemText
            primary={
              <Typography variant='body1'>{t('Log out')}</Typography>
            }
          />
        </MenuItem>
      </Box>
    </Popover>
  );
};

AccountPopover.propTypes = {
  anchorEl: PropTypes.any,
  onClose: PropTypes.func,
  open: PropTypes.bool,
};
