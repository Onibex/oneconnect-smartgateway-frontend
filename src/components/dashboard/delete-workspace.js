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
