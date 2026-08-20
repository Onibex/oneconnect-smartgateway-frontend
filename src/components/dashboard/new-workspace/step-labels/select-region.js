/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import * as React from 'react';
import _ from 'lodash';
import {
  Typography,
  Box,
  FormHelperText,
  Button
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useState, useCallback, useEffect } from 'react';
import { gtm } from '../../../../lib/gtm';
import { useMounted } from '../../../../hooks/use-mounted';
import toast from "react-hot-toast";
import axios from 'axios';
import { useSettings } from "../../../../hooks/use-settings";
import { handleLogout } from '../../../../functions/logout';
import { useRouter } from 'next/router';

export const SelectRegion = (props) => {
  const router = useRouter();
  const { t } = useTranslation();
  const isMounted = useMounted();
  const getValues = (settings) => ({
    theme: settings.theme,
  });
  const { settings, saveSettings } = useSettings();
  const [theme, setTheme] = useState("");
  const [values, setValues] = useState(getValues(settings));
  const config = {
    headers: { Authorization: `Bearer ${localStorage.getItem('token_oc')}` }
  };
  const getRegions = useCallback(async () => {
    axios.get(`${process.env.NEXT_PUBLIC_API_BASE}/cwc/region-catalog`, config)
      .then(async (response) => {
        setRegions(response.data);
      }).catch((error) => {
        if (error.response.status == 401) {
          toast(t('Token has expired. Please log in again'), {
            icon: '⌛',
            duration: 10000
          });
          handleLogout()
          router.push('/');
        } else {
          toast.error(t('An error occurred: ') + error);
        }
      })
  }, [isMounted]);
  const [regions, setRegions] = useState([]);
  useEffect(() => {
    setValues(getValues(settings));
  }, [settings]);
  useEffect(() => {
    gtm.push({ event: 'page_view' });
    getRegions();
  }, []);

  const [smallScreen, setSmallScreen] = useState(window.innerWidth);
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    const updateWindowDimensions = () => {
      const newWidth = window.innerWidth;
      setWidth(newWidth);
    };
    window.addEventListener("resize", updateWindowDimensions);
    {
      width < 580 ?
        setSmallScreen('1') :
        setSmallScreen('0')
    }
    return () => window.removeEventListener("resize", updateWindowDimensions)
  }, [width]);

  return (
    <>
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
        <Typography
          sx={{
            mb: 2.5
          }}
        >
          {t('You can have a SAP Link in different regions to optimize for performance or comply with local data privacy policies.')}
        </Typography>
        {props.formik.values.region == '' ?
          <FormHelperText error>{props.formik.errors.region}</FormHelperText>
          :
          ''
        }
      </div>
      <div className="row">

        {regions.map((option) => {
          return (
            <div className="col-sm"
              key={option.regionCode}
              id={option.regionCode}
              value={option.regionCode}
              name='region'
              onClick={props.formik.handleChange}
            >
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
                  disabled={option.disabled == 1 ? true : false}
                  id={option.regionCode}
                  value={option.regionCode}
                  name='region'
                  onClick={props.formik.handleChange}
                  sx={{
                    color: props.formik.values.region == option.regionCode ? '#5195c8' : 'gray',
                    border: 2,
                    borderRadius: '16px'
                  }}
                  endIcon={
                    <input
                      type='image'
                      id={option.regionCode}
                      value={option.regionCode}
                      name='region'
                      onClick={props.formik.handleChange}
                      src={values.theme === "light" ? '/static/regions/light/' + option.lightImageSrc : '/static/regions/dark/' + option.darkImageSrc}
                      style={{
                        width: smallScreen == 1 ? '110px' : '300px'
                      }}
                    />
                  }
                >
                  {option.regionName}
                </Button>
              </Box>
            </div>
          );
        })}
      </div >
    </>
  );
};
