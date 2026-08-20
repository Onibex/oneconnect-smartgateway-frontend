/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router'; // Importante para capturar el query param
import axios from 'axios';
import {
  Box, Stepper, Step, StepLabel, Button, Typography, TextField, Paper, Container, CircularProgress, Alert
} from '@mui/material';

const steps = ['General Information', 'SAP Credentials'];

const AddTraceabilityWizard = () => {
  const router = useRouter();
  const { workspaceId } = router.query;
  const query = router.query;
  var workspaceName = query.workspaceName;

  const config = {
    headers: { Authorization: `Bearer ${localStorage.getItem("token_oc")}` },
  };

  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);

  const [formData, setFormData] = useState({
    username: '',
    name: '',
    sapUser: '',
    sapPassword: ''
  });

  useEffect(() => {
    const email = localStorage.getItem('email');
    if (email) {
      setFormData((prev) => ({ ...prev, username: email }));
    }
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const isStepValid = () => {
    if (activeStep === 0) return formData.name.trim() !== '' && formData.username !== '';
    if (activeStep === 1) return formData.sapUser.trim() !== '' && formData.sapPassword.trim() !== '';
    return true;
  };

  const handleNext = () => {
    if (activeStep === steps.length - 1) {
      handleSubmit();
    } else {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    const payload = {
      ...formData,
      workspaceId: workspaceId
    };

    try {
      const url = `${process.env.NEXT_PUBLIC_API_BASE}/builder/api/v1/sap-otel-bridge`;
      const res = await axios.post(url, payload, config);

      setResponse(res.data);
      setActiveStep((prev) => prev + 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Error configuring SAP Otel Bridge');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField label="Workspace ID" value={workspaceId || ''} disabled fullWidth variant="filled" />
            <TextField label="Username" name="username" value={formData.username} disabled fullWidth />
            <TextField label="Name" name="name" value={formData.name} onChange={handleChange} fullWidth required />
          </Box>
        );
      case 1:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
            <TextField label="SAP User" name="sapUser" value={formData.sapUser} onChange={handleChange} fullWidth required />
            <TextField label="SAP Password" name="sapPassword" type="password" value={formData.sapPassword} onChange={handleChange} fullWidth required />
          </Box>
        );
      default: return null;
    }
  };

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
        <Typography variant="h5" gutterBottom align="center" fontWeight={600}>
          Add Traceability
        </Typography>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}><StepLabel>{label}</StepLabel></Step>
          ))}
        </Stepper>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        {activeStep === steps.length ? (
          <Box sx={{ textAlign: 'center', py: 4 }}> {/* Aumenté el padding vertical de 2 a 4 */}

            {/* Título: de h6 a h4 para que destaque realmente el éxito */}
            <Typography variant="h4" color="success.main" gutterBottom sx={{ fontWeight: 'bold' }}>
              {("Success!")}
            </Typography>

            {/* Nombre del Bridge: de body2 a h6 */}
            <Typography variant="h6" sx={{ mb: 1, fontWeight: 400 }}>
              {("Bridge")} <b>{response?.name}</b> {("created")}.
            </Typography>

            {/* SAP Link: de caption a body1 para que sea legible sin esfuerzo */}
            <Typography variant="body1" sx={{ mb: 4, color: 'text.secondary' }}>
              {("SAP Link")}: <b>{workspaceName}</b>
            </Typography>

            {/* Botón: Agregué size="large" para que acompañe el resto del diseño */}
            <Button
              onClick={() => router.back()}
              variant="contained"
              size="large"
              sx={{ px: 5 }} // Más ancho para mejor apariencia
            >
              {("Return")}
            </Button>

          </Box>
        ) : (
          <Box>
            {renderStepContent(activeStep)}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 4 }}>
              <Button disabled={activeStep === 0 || loading} onClick={() => setActiveStep(prev => prev - 1)}>Back</Button>
              <Button
                variant="contained"
                onClick={handleNext}
                disabled={!isStepValid() || loading || !workspaceId}
                startIcon={loading && <CircularProgress size={20} color="inherit" />}
              >
                {activeStep === steps.length - 1 ? 'Save Configuration' : 'Next'}
              </Button>
            </Box>
          </Box>
        )}
      </Paper>
    </Container>
  );
};

export default AddTraceabilityWizard;