import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

function NavigationEditor() {
  return (
    <Box>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Navigation Graph Editor
        </Typography>
        <Typography color="textSecondary">
          Create and manage navigation nodes and edges for pathfinding.
        </Typography>
      </Paper>
    </Box>
  );
}

export default NavigationEditor;
