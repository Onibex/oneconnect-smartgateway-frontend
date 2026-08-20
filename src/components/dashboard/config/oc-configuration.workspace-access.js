/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import {
  Box,
  Typography,
  Card,
  CardContent,
  TextField,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  IconButton,
  Divider,
  Stack,
  Button
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import DeleteIcon from '@mui/icons-material/Delete';
import React, { useEffect, useState } from "react";
import axios from "axios";


export const WorkspaceAccess = ({
  workspaceId,
}) => {

  const [users, setUsers] = useState([]);
  const [ownerEmail, setOwnerEmail] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState('');
  const [userRole, setUserRole] = useState("");
  const config = {
    headers: { Authorization: `Bearer ${localStorage.getItem("token_oc")}` },
  };

  useEffect(() => {
    const email = localStorage.getItem('email');
    setCurrentUserEmail(email);
  }, []);

  const fetchWorkspaceAccess = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/access/${workspaceId}`,
        config
      );
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching workspace access:", error);
    }
  };
  const fetchWorkspaceDetails = async () => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/workspace/${workspaceId}`,
        config
      );
      setOwnerEmail(response.data.companyEmail);
    } catch (error) {
      console.error("Error fetching workspace owner:", error);
    }
  };
  const handleAddUser = async () => {
    try {
      const payload = {
        workspaceId,
        email: newUserEmail,
      };
      await axios.post(
        `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/access/new-access`,
        payload,
        config
      );
      fetchWorkspaceAccess();
      setNewUserEmail("");
    } catch (error) {
      console.error("Error adding new user:", error);
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      await axios.delete(
        `${process.env.NEXT_PUBLIC_API_BASE}${process.env.NEXT_PUBLIC_WORKSPACE_PATH_API_BASE}/access/${userId}`,
        config
      );
      fetchWorkspaceAccess();
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  useEffect(() => {
    if (workspaceId) {
      fetchWorkspaceDetails();
      fetchWorkspaceAccess();
    }
  }, [workspaceId]);

  const isOwner = currentUserEmail && currentUserEmail === ownerEmail;
  useEffect(() => {
    const role = sessionStorage.getItem("role");
    setUserRole(role);
  }, []);

  const isAdmin = userRole === "ROLE_ADMIN";

  return (
    <Box sx={{ p: { xs: 1, sm: 0 } }}>
      <Typography variant="h5" gutterBottom>
        SAP Link Access
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        {/* Aquí podrías poner el 'text' que faltaba */}
        Manage who has access to this SAP Link.
      </Typography>

      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="subtitle1" gutterBottom>
            SAP Link Owner
          </Typography>
          {/* CAMBIO: Reemplazado TextField por ListItem para mejor manejo de texto y consistencia */}
          <List disablePadding>
            <ListItem sx={{ pl: 0 }}>
              <ListItemAvatar>
                <Avatar sx={{ bgcolor: "primary.main" }}>
                  {ownerEmail[0]?.toUpperCase() || "U"}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={ownerEmail}
                // Esto permite que el email se rompa y pase a la siguiente línea si es muy largo
                primaryTypographyProps={{ sx: { wordBreak: 'break-word' } }}
              />
            </ListItem>
          </List>
        </CardContent>
      </Card>

      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Typography variant="subtitle1" gutterBottom>
            Users with Access
          </Typography>
          <List disablePadding>
            {users.length === 0 && (
              <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
                No users have access to this workspace.
              </Typography>
            )}
            {users.map((user, index) => (
              <React.Fragment key={user.id}>
                <ListItem
                  secondaryAction={
                    isAdmin && (
                      <IconButton
                        onClick={() => handleDeleteUser(user.id)}
                        sx={{ flexShrink: 0 }}
                      >
                        <DeleteIcon color="error" />
                      </IconButton>
                    )
                  }
                >
                  <ListItemAvatar>
                    <Avatar>
                      <PersonIcon />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={user.userEmail}
                    secondary="Access granted"
                    primaryTypographyProps={{ sx: { wordBreak: 'break-word' } }}
                  />
                </ListItem>
                {index < users.length - 1 && <Divider variant="inset" component="li" />}
              </React.Fragment>
            ))}
          </List>
        </CardContent>
      </Card>

      {isAdmin && (
        <Card>
          <CardContent>
            <Typography variant="subtitle1" gutterBottom>
              Add New User
            </Typography>
            {/* CAMBIO: Stack se hace responsive. 'column' en móvil, 'row' en escritorio */}
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              alignItems={{ xs: 'stretch', sm: 'center' }}
            >
              <TextField
                label="Email address"
                value={newUserEmail}
                onChange={(e) => setNewUserEmail(e.target.value)}
                fullWidth
                placeholder="Enter user email"
              />
              <Button
                variant="contained"
                onClick={handleAddUser}
                disabled={isSubmitting || !newUserEmail}
              >
                Add User
              </Button>
            </Stack>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};