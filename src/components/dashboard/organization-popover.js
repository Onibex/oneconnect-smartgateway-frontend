/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import {
  MenuItem,
  Popover,
  Typography,
  Modal,
  Box,
  Grid,
  Container,
  Card,
  ButtonGroup,
  Button
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import * as React from 'react';
import IconButton from '@mui/material/IconButton';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { useSettings } from "../../hooks/use-settings";
import { useState, useEffect } from 'react';

const organizations = [
  'Region USA',
  'Region Europe'
];


export const OrganizationPopover = (props) => {
  const { t } = useTranslation();
  const { anchorEl, onClose, open, ...other } = props;
  const [open1, setOpen1] = React.useState(false);
  const handleOpen = () => {
    setOpen1(true)};
  const handleClose = () => setOpen1(false);
  const getValues = (settings) => ({
    theme: settings.theme,
  });
  const { settings, saveSettings } = useSettings();
  const [theme, setTheme] = useState("");
  const [values, setValues] = useState(getValues(settings));

  const handleChange = (organization) => {
    onClose?.();
  };

  useEffect(() => {
    setValues(getValues(settings));
  }, [settings]);

  const [smallScreen, setSmallScreen] = useState(window.innerWidth);
  const [modalWidth, setModalWidth] = useState(window.innerWidth);
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    const updateWindowDimensions = () => {
      const newWidth = window.innerWidth;
      setWidth(newWidth);
    };
    window.addEventListener("resize", updateWindowDimensions);
    {
      width < 580 ?
        setSmallScreen('1')
        :
        width > 580 ?
          setSmallScreen('0') :
          ''
    }
    {
      width < 1024 ?
        setModalWidth('small')
        :
        width > 1024 ?
          setModalWidth('normal') :
          ''
    }
    return () => window.removeEventListener("resize", updateWindowDimensions)
  }, [width]);

  const style = {
    // position: 'absolute',
    // transform: 'translate(-50%, -50%)',
    // left: '50%',
    // top: '40%',
    bgcolor: 'background.paper',
    borderRadius: 3,
    p: 4,
    boxShadow: 24,
    // width: '62%',
    width: modalWidth == 'small' ? '86%' : '62%',
    flexGrow: 1,
    // mx: '19%',
    mx: modalWidth == 'small' ? '7%' : '19%',
  };

  return (
    <>
        <Popover
          anchorEl={anchorEl}
          anchorOrigin={{
            horizontal: 'left',
            vertical: 'bottom'
          }}
          keepMounted 
          onClose={onClose}
          open={open}
          PaperProps={{ sx: { width: 248 } }}
          transitionDuration={0}
          {...other}>
          <MenuItem onClick={handleOpen} 
          >
            <Grid container>
              <Grid item mt={.5} md={12} xs={12}>
                <Typography variant='subtitle2' color='gray'>
                  {localStorage.getItem('email')}
                </Typography>
              </Grid>
              <Grid item my={.5} md={12} xs={12}>
                <Box
                  sx={{
                    alignItems: 'center',
                    display: 'flex',
                    justifyContent: 'space-between',
                    flex: '1 1 auto',
                  }}>
                  <Typography>
                    {('Region: USA-EAST')}
                  </Typography>                  
                    <FontAwesomeIcon icon={faArrowRight} color='gray' />
                </Box>
              </Grid>
            </Grid>
          </MenuItem>
        </Popover>

      <Container
        maxWidth='sm'
      >
        <Modal
          sx={{
            mt: '6%',
            // mb: '5%',
            overflow: 'scroll',
          }}
          open={open1}
          onClose={handleClose}
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
        >
          <Card sx={style}>
            <div className="row">
              <div className="col-lg">
                <Typography
                  sx={{
                    mt: 3,
                    mb: 2,
                    fontWeight: '600',
                  }}>
                  {t('Select region')}
                </Typography>
              </div>
            </div >
            <div className="row">
              <div className="col-sm">
                <Typography
                  sx={{
                    mb: 2.5
                  }}
                >
                  {t('You can have a Workspace in different regions to optimize for performance or comply with local data privacy policies.')}
                </Typography>
              </div>
            </div>
            <div className="row">
              <div className="col-sm">
              <Box
                  sx={{
                    alignItems: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'left',
                    mt: 2,
                  }}
                >
                  <Button
                    sx={{
                      color: '#5195c8',
                      border: 2,
                      borderRadius: '16px'
                    }}
                    endIcon={
                      <input
                        type='image'
                        src={values.theme === "light" ? '/static/regions/light/us-east-light.svg' : '/static/regions/dark/us-east-dark.svg'}
                        style={{
                          width: smallScreen == 1 ? '110px' : '300px'
                        }}
                      />
                    }
                  >
                    USA-EAST
                  </Button>
                </Box>
              </div>
              <div className="col-sm">
                <Box
                  sx={{
                    alignItems: 'center',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'left',
                    mt: 2,
                  }}
                >
                  <Button
                    disabled
                    sx={{
                      color: 'gray',
                      border: 2,
                      borderRadius: '16px'
                    }}
                    endIcon={
                      <input
                        type='image'
                        src={values.theme === "light" ? '/static/regions/light/eu-light.svg' : '/static/regions/dark/eu-dark.svg'}
                        style={{
                          width: smallScreen == 1 ? '110px' : '300px'
                        }}
                      />
                    }
                  >
                    EU
                  </Button>
                </Box>
              </div>
            </div >
          </Card>
        </Modal>
      </Container>
    </>
  );
};