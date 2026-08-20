/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import { useSettings } from '../hooks/use-settings';
import { Fab } from '@mui/material';
import { Box } from '@mui/material';
import {
  useEffect,
  useState,
  useRef
} from 'react';
import { useRouter } from 'next/router';

export const PopUp = (props) => {
  const getValues = (settings) => ({
    theme: settings.theme,
  });

  const router = useRouter();
  const [theme, setTheme] = useState('');
  const { settings, saveSettings } = useSettings();
  const [values, setValues] = useState(getValues(settings));
  const anchorRef = useRef(null);

  useEffect(() => {
    setValues(getValues(settings));
  }, [settings]);

  const handleSave = (field, value) => {
    setValues({
      ...values,
      [field]: value,
    });

    {
      values.theme === 'light'
        ? setTheme((values.theme = 'dark'))
        : values.theme === 'dark'
          ? setTheme((values.theme = 'light'))
          : '';
    }

    saveSettings(values);
    setTheme(values.theme);
  };

  return (
    <Fab
      size='small'
      sx={{
        backgroundColor: (theme) =>
          theme.palette.mode === 'dark' ? '#7a7a7a' : '#ebebeb',
        color: (theme) =>
          theme.palette.mode === 'dark' ? 'inherit' : 'inherit',
        margin: (theme) => theme.spacing(0.5),
        position: 'fixed',
        right: 10,
        top: 10,
        zIndex: 1900,
        '&:hover': {
          backgroundColor: values.theme === 'light' ? 'white' : 'gray',
        },
      }}
    >
      <Box
        onClick={handleSave} ref={anchorRef}
        sx={{
          display: 'flex',
          height: 20,
          width: 20,
          '& img': {
            width: '100%',
          },
        }}
      >
        {values.theme === 'light' ? (
          <img alt='' src={'/static/icons/moon-solid.svg'} />
        ) : (
          <img alt='' src={'/static/icons/sun-solid.svg'} />
        )}
      </Box>
    </Fab>
  )
};
