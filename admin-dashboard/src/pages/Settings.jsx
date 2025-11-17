import React from 'react';
import {
  Box,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';

function Settings() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Settings
      </Typography>

      <Paper sx={{ mt: 3 }}>
        <List>
          <ListItem>
            <ListItemText
              primary="System Version"
              secondary="AR Indoor Navigation v1.0.0"
            />
          </ListItem>
          <Divider />
          <ListItem>
            <ListItemText
              primary="API Endpoint"
              secondary={import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}
            />
          </ListItem>
          <Divider />
          <ListItem>
            <ListItemText
              primary="Database"
              secondary="PostgreSQL with PostGIS"
            />
          </ListItem>
          <Divider />
          <ListItem>
            <ListItemText
              primary="About"
              secondary="AR Indoor Navigation Admin Dashboard - Manage buildings, maps, POIs, navigation graphs, and beacons"
            />
          </ListItem>
        </List>
      </Paper>
    </Box>
  );
}

export default Settings;
