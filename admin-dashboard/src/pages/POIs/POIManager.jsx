import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

function POIManager() {
  return (
    <Box>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          POI Manager
        </Typography>
        <Typography color="textSecondary">
          Manage Points of Interest including shops, restrooms, exits, and other locations.
        </Typography>
      </Paper>
    </Box>
  );
}

export default POIManager;
