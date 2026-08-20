/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import React from "react";
import { useState, useEffect, useRef, useCallback } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import DeleteIcon from "@mui/icons-material/Delete";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import ListItemSecondaryAction from "@mui/material/ListItemSecondaryAction";
import Alert from "@mui/material/Alert";
import Snackbar from "@mui/material/Snackbar";
import { useSettings } from "../../../../../hooks/use-settings";
import EditIcon from "@mui/icons-material/Edit";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import axios from "axios";
import { t } from "i18next";

export const LogsErrorsEmails = ({
  workspaceId,
  config,
  changeEmailsComponent,
}) => {

  const emailValidationSchema = Yup.object().shape({
    email: Yup.string()
      .email("Invalid email address")
      .required("Email is required"),
  });

  const getValues = (settings) => ({
    theme: settings.theme,
  });


  const [theme, setTheme] = React.useState("");
  const { settings, saveSettings } = useSettings();
  const [values, setValues] = React.useState(getValues(settings));
  const color = values.theme === "light" ? "#f3f4f6" : "";

  React.useEffect(() => {
    setValues(getValues(settings));
  }, [settings]);

  const [emailValue, setEmailValue] = useState("");
  const [openAlert, setOpenAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  const handleCloseAlert = (reason) => {
    if (reason === "clickaway") {
      return;
    }
    setOpenAlert(false);
  };

  const showAlert = (message) => {
    setAlertMessage(message);
    setOpenAlert(true);
  };

  const handleEmailValueChange = (event) => {
    setEmailValue(event.target.value);
  };

  const submitEmail = (email, actions) => {
    axios
      .post(
        `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LOGS_PATH_API_BASE}/saveEmail`,
        {
          emailAdd: email.email,
          workspaceId: workspaceId,
        },
        config
      )
      .then(() => {
        showAlert("Email successfully saved");
        actions.resetForm();
        getEmails();
      })
      .catch((error) => {
        showAlert("An error has ocurred");
      })
      .finally(() => {
        actions.setSubmitting(false);
      });
  };

  const [emails, setEmails] = useState([]);

  const getEmails = useCallback(async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LOGS_PATH_API_BASE}/getEmailWithWorkspaceId/${workspaceId}`,
        config
      );
      const data = response.data;
      setEmails(data);
    } catch (error) {
      if (error.response && error.response.status === 401) {
        toast(t('Token has expired. Please log in again'), {
          icon: '⌛',
          duration: 10000
        });
        handleLogout();
        router.push('/');
      } else {
        toast.error(t('An error occurred: ') + error);
      }
      setRows([]);
    }
  }, []);

  useEffect(() => {
    getEmails();
  }, []);

  const handleEmailDelete = (email) => {
    axios
      .delete(
        `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LOGS_PATH_API_BASE}/deleteEmailAdd/${email.id}`,
        config
      )
      .then((response) => {
        showAlert("Email successfully deleted");
        getEmails();
      })
      .catch((error) => {
        if (error.response && error.response.status === 401) {
          toast(t('Token has expired. Please log in again'), {
            icon: '⌛',
            duration: 10000
          });
          handleLogout();
          router.push('/');
        } else {
          toast.error(t('An error occurred: ') + error);
        }
        setRows([]);
      });
  };

  const [openDialog, setOpenDialog] = React.useState(false);
  const [updatedEmail, setUpdatedEmail] = React.useState("");
  const [selectedEmailId, setSelectedEmailId] = React.useState(null);

  const handleDialogOpen = (emailId, currentEmail) => {
    setSelectedEmailId(emailId);
    setUpdatedEmail(currentEmail);
    setOpenDialog(true);
  };

  const handleDialogClose = () => {
    setOpenDialog(false);
    setUpdatedEmail("");
  };

  const handleEmailUpdate = ({ id }) => {
    axios
      .put(
        `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_LOGS_PATH_API_BASE}/updateEmailAdd/${id}`,
        {
          emailAdd: updatedEmail,
          workspaceId: workspaceId,
        },
        config
      )
      .then((response) => {
        getEmails();
        handleDialogClose();
        showAlert("Email successfully updated");
      })
      .catch((error) => {
        console.error(error);
        showAlert("An error has occurred while updating the email");
      });
  };

  return (
    <>
      <Box sx={{ mb: 5 }}>
          <Link
            color="textPrimary"
            component="a"
            position={"relative"}
            href="#"
            sx={{
              alignItems: "center",
              display: "flex",
            }}
            onClick={() => changeEmailsComponent()}
          >
            <FontAwesomeIcon
              icon={faArrowLeft}
              fontSize="small"
              position={"relative"}
              sx={{ mr: 4 }}
            />
            <div style={{ display: "flex", alignItems: "baseline" }}>
              <Typography variant="subtitle2">&nbsp;</Typography>
              <Typography variant="subtitle2"> Back</Typography>
            </div>
          </Link>
      </Box>
      
      <h2>{t("Error notification")}</h2>
      
      <Box
        display="flex"
        flexDirection="column"
        gap={2}
        justifyContent="center"
        sx={{
          borderRadius: 1,
          boxShadow: 1,
          width: "100%",
          bgcolor: "background.paper",
        }}
      >
        <Formik
          initialValues={{ email: "" }}
          validationSchema={emailValidationSchema}
          onSubmit={(values, actions) => {
            submitEmail(values, actions);
          }}
        >
          {({ errors, touched, isSubmitting }) => (
            <Form noValidate autoComplete="off">
              <Box
                noValidate
                autoComplete="off"
                sx={{
                  marginTop: 3,
                  paddingX: 3,
                  display: "flex",
                  flexDirection: "column",
                  gap: 2,
                }}
              >
                <h4 style={{ margin: 0, padding: 3 }}>Email</h4>
                <Box display="flex" alignItems="center" gap={5}>
                  <Field
                    as={TextField}
                    fullWidth
                    id="outlined-basic"
                    name="email"
                    label="Email"
                    variant="outlined"
                    error={touched.email && !!errors.email}
                    helperText={touched.email && errors.email}
                    sx={{ minHeight: "56px", maxHeight: "56px" }}
                  />
                  <Button
                    variant="contained"
                    size="large"
                    type="submit"
                    disabled={isSubmitting}
                    sx={{
                      width: "300px",
                      minHeight: "56px",
                      maxHeight: "56px",
                      margin: "0 1px",
                    }}
                  >
                    {isSubmitting ? "Adding..." : "Add Email"}
                  </Button>
                </Box>
                <Snackbar
                  open={openAlert}
                  autoHideDuration={6000}
                  onClose={handleCloseAlert}
                >
                  <Alert
                    onClose={handleCloseAlert}
                    severity="success"
                    sx={{ width: "100%" }}
                  >
                    {alertMessage}
                  </Alert>
                </Snackbar>
              </Box>
            </Form>
          )}
        </Formik>

        <Box flexGrow={1}>
          <List>
            <Box
              sx={{
                marginTop: 3,
                padding: 3,
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
                backgroundColor: color,
                alignItems: "center",
                height: "25px",
              }}
            >
              <h6>{t("EMAIL")}</h6>
              <h6>{t("ACTION")}</h6>
            </Box>
            {emails.map((email, index) => (
              <ListItem key={index} >
                <ListItemText primary={email.email} />
                <ListItemSecondaryAction>
                  <IconButton
                    edge="start"
                    aria-label="update"
                    onClick={() => handleDialogOpen(email.id, email.email)}
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    edge="end"
                    aria-label="delete"
                    onClick={() => handleEmailDelete(email)}
                  >
                    <DeleteIcon />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>

          <Dialog open={openDialog} onClose={handleDialogClose}>
            <DialogTitle>{t("Update Email")}</DialogTitle>
            <DialogContent>
              <TextField
                fullWidth
                label="Email"
                variant="outlined"
                value={updatedEmail}
                onChange={(event) => setUpdatedEmail(event.target.value)}
              />
            </DialogContent>
            <DialogActions>
              <Button onClick={handleDialogClose} color="primary">
                {t("Cancel")}
              </Button>
              <Button
                onClick={() => handleEmailUpdate({ id: selectedEmailId })}
                color="primary"
              >
                {t("Update")}
              </Button>
            </DialogActions>
          </Dialog>
        </Box>
      </Box>
    </>
  );
};
