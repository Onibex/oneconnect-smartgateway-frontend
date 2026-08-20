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
import { useState, useEffect } from 'react';
import { gtm } from '../../../../lib/gtm';
import { useMounted } from '../../../../hooks/use-mounted';
import InputAdornment from '@mui/material/InputAdornment';

export const Settings = (props) => {
  const { t } = useTranslation();
  const isMounted = useMounted();
  const [partitionNumber, setPartitionNumber] = useState(1);
  const [replicaNumber, setReplicaNumber] = useState(3);
  const [messageRetentionPeriod, setMessageRetentionPeriod] = useState(7);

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
            {t('Confluent Settings')}
          </Typography>
          <Typography
            sx={{
              mb: 2.5
            }}
          >
            {t('In this section, enter the number of partitions, number of replicas and the retention period in days.')}
          </Typography>
        </div>
      </div>
      <div className='row'>
        <div className='col-lg'>
          <TextField
            fullWidth
            error={Boolean(
              props.formik.touched.partitionNumber &&
              props.formik.errors.partitionNumber
            )}
            helperText={
              props.formik.touched.partitionNumber &&
              props.formik.errors.partitionNumber
            }
            onChange={(e) => {
              props.formik.handleChange(e);
              setPartitionNumber(e.target.value);
            }}
            // value={partitionNumber}
            value={props.formik.values.partitionNumber}
            label={t('Number of Partitions')}
            name='partitionNumber'
            type='number'
            InputProps={{
              inputProps: { min: 1 },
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
              props.formik.touched.replicaNumber && props.formik.errors.replicaNumber
            )}
            helperText={
              props.formik.touched.replicaNumber && props.formik.errors.replicaNumber
            }
            onChange={(e) => {
              props.formik.handleChange(e);
              setReplicaNumber(e.target.value);
            }}
            // value={replicaNumber}
            value={props.formik.values.replicaNumber}
            label={t('Number Of Replicas')}
            name='replicaNumber'
            type='number'
            InputProps={{
              inputProps: { min: 3 },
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
              props.formik.touched.messageRetentionPeriod &&
              props.formik.errors.messageRetentionPeriod
            )}
            helperText={
              props.formik.touched.messageRetentionPeriod &&
              props.formik.errors.messageRetentionPeriod
            }
            onChange={(e) => {
              props.formik.handleChange(e);
              setMessageRetentionPeriod(parseInt(e.target.value));
            }}
            // value={messageRetentionPeriod}
            value={props.formik.values.messageRetentionPeriod}
            label={t('Retention Period')}
            name='messageRetentionPeriod'
            type='number'
            InputProps={{
              inputProps: { min: 1 },
              endAdornment: (
                <InputAdornment position='end'>
                  {messageRetentionPeriod === '' ||
                    messageRetentionPeriod === 0 ||
                    messageRetentionPeriod === 1
                    ? t('DAY')
                    : t('DAYS')}
                </InputAdornment>
              ),
            }}
            sx={{
              mt: 3,
            }}
          />
        </div>
        {/* <div className='col-lg'>
          <TextField
            fullWidth
            error={Boolean(
              props.formik.touched.topicMessageSize &&
              props.formik.errors.topicMessageSize
            )}
            helperText={
              props.formik.touched.topicMessageSize &&
              props.formik.errors.topicMessageSize
            }
            onChange={(e) => {
              props.formik.handleChange(e);
              setPartitionNumber(e.target.value);
            }}
            value={props.formik.values.topicMessageSize}
            label={t('Topic message size')}
            name='topicMessageSize'
            type='number'
            InputProps={{
              inputProps: { min: 1 },
            }}
            sx={{
              mt: 3,
            }}
          />
        </div> */}
      </div>
    </div >
  );
};
