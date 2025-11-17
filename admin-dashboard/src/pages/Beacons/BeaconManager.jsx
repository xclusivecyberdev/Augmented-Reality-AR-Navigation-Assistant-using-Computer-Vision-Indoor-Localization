import React from 'react';
import { Box, Typography, Paper } from '@mui/material';

function BeaconManager() {
  return (
    <Box>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom>
          Beacon Manager
        </Typography>
        <Typography color="textSecondary">
          Configure and calibrate BLE beacons, WiFi access points, and QR code anchors.
        </Typography>
      </Paper>
    </Box>
  );
}

export default BeaconManager;
