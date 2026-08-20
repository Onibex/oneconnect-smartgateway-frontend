/*
 * SPDX-License-Identifier: LicenseRef-PolyForm-Strict-1.0.0 OR LicenseRef-PolyForm-Free-Trial-1.0.0
 * Copyright (c) 2026 Onibex, LLC. All rights reserved.
 * 
 * Part of OneConnect, Powered by Apache Kafka.
 * Source-available under PolyForm Strict 1.0.0 / PolyForm Free Trial 1.0.0.
 * Commercial licenses: contact@onibex.com — see LICENSE.md.
 */
import { Dialog, DialogTitle, Typography, DialogContent, DialogActions, Button } from "@mui/material";

export const DeleteWorkspace = ({ deleteFunc, workspaceName, open, onClose }) => {

  const handleCancel = () => {
    onClose();  // cierra el dialogo sin hacer cambios
  };

  const handleOk = () => {
    deleteFunc(); 
    onClose();    
  };

  return (
    <Dialog
      sx={{
        '& .MuiDialog-paper': { width: '80%', maxHeight: 435 },
        '& .MuiBackdrop-root': { backgroundColor: 'rgba(0, 0, 0, 0.1)' } 
      }}
      maxWidth="xs"
      open={open}
      onClose={handleCancel}
    >
      <DialogTitle>Delete Workspace</DialogTitle>
      <DialogContent >
        <Typography>{`Are you sure you want to delete ${workspaceName}?`}</Typography>
      </DialogContent>
      <DialogActions>
        <Button autoFocus onClick={handleCancel}>
          Cancel
        </Button>
        <Button sx={{ color: 'red' }} onClick={handleOk}>
          {`Delete ${workspaceName}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
