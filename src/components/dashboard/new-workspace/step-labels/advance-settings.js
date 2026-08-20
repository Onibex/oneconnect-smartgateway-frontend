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
  TextField,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import {  useEffect } from 'react';
import { gtm } from '../../../../lib/gtm';
import InputAdornment from '@mui/material/InputAdornment';

export const AdvanceSettings = (props) => {
  const { t } = useTranslation();

  useEffect(() => {
    gtm.push({ event: 'page_view' });
  }, []);

  return (
    <div>
      <div className='row'>
        <div className='col-lg'>
          <Typography
            sx={{
              mt: 3,
              mb: 2,
              fontWeight: '600',
            }}>
            {t('Advance Settings')}
          </Typography>
          <Typography
            sx={{
              mb: 2.5
            }}
          >
            {t('Finally, assign guaranteed resources for the SAP Link container.')}
          </Typography>
        </div>
      </div>
      <div className='row'>
        <div className='col-lg'>
          <TextField
            fullWidth
            error={Boolean(
              props.formik.touched.requestCpu &&
              props.formik.errors.requestCpu
            )}
            helperText={
              props.formik.touched.requestCpu &&
              props.formik.errors.requestCpu
            }
            onChange={(e) => {
              props.formik.handleChange(e);
            }}
            // value={partitionNumber}
            value={props.formik.values.requestCpu}
            label={t('Request cpu')}
            name='requestCpu'
            type='number'
            InputProps={{
              endAdornment: (
                <InputAdornment position='end'>
                  M
                </InputAdornment>
              ),
            }}
            sx={{
              mt: 3,
            }}
          />
        </div>
        <div className='col-lg'>
          <TextField
            fullWidth
            error={Boolean(
              props.formik.touched.requestMemory && props.formik.errors.requestMemory
            )}
            helperText={
              props.formik.touched.requestMemory && props.formik.errors.requestMemory
            }
            onChange={(e) => {
              props.formik.handleChange(e);
            }}
            // value={requestMemory}
            value={props.formik.values.requestMemory}
            label={t('Request memory')}
            name='requestMemory'
            type='number'
            InputProps={{
              endAdornment: (
                <InputAdornment position='end'>
                  Mi
                </InputAdornment>
              ),
            }}
            sx={{
              mt: 3,
            }}
          />
        </div>
      </div>
      <div className='row'>
        <div className='col-lg'>
          <TextField
            fullWidth
            error={Boolean(
              props.formik.touched.limitCpu &&
              props.formik.errors.limitCpu
            )}
            helperText={
              props.formik.touched.limitCpu &&
              props.formik.errors.limitCpu
            }
            onChange={(e) => {
              props.formik.handleChange(e);
            }}
            // value={limitCpu}
            value={props.formik.values.limitCpu}
            label={t('Limits cpu')}
            name='limitCpu'
            type='number'
            InputProps={{
              endAdornment: (
                <InputAdornment position='end'>
                  M
                </InputAdornment>
              ),
            }}
            sx={{
              mt: 3,
            }}
          />
        </div>
        <div className='col-lg'>
          <TextField
            fullWidth
            error={Boolean(
              props.formik.touched.limitMemory && props.formik.errors.limitMemory
            )}
            helperText={
              props.formik.touched.limitMemory && props.formik.errors.limitMemory
            }
            onChange={(e) => {
              props.formik.handleChange(e);
            }}
            // value={limitMemory}
            value={props.formik.values.limitMemory}
            label={t('Limits memory')}
            name='limitMemory'
            type='number'
            InputProps={{
              endAdornment: (
                <InputAdornment position='end'>
                  Mi
                </InputAdornment>
              ),
            }}
            sx={{
              mt: 3,
            }}
          />
        </div>
      </div>
      {/* <div className='row'>
        <div className='col-lg'>
          <TextField
            fullWidth
            error={Boolean(
              props.formik.touched.maxRequestSize && props.formik.errors.maxRequestSize
            )}
            helperText={
              props.formik.touched.maxRequestSize && props.formik.errors.maxRequestSize
            }
            onChange={(e) => {
              props.formik.handleChange(e);
              setReplicaNumber(e.target.value);
            }}
            // value={maxRequestSize}
            value={props.formik.values.maxRequestSize}
            label={t('Maximun request size')}
            name='maxRequestSize'
            type='number'
            InputProps={{
              inputProps: { min: 3 },
            }}
            sx={{
              mt: 3,
            }}
          />
        </div>
      </div> */}
    </div >
  );
};
