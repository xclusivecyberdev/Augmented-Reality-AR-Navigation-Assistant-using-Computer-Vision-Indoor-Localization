import React, { useState, useEffect } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
} from '@mui/material';
import {
  Business as BusinessIcon,
  Place as PlaceIcon,
  Navigation as NavigationIcon,
  Bluetooth as BluetoothIcon,
} from '@mui/icons-material';
import { buildingsAPI, poisAPI, navigationAPI, beaconsAPI } from '../services/api';

function StatCard({ title, value, icon, color }) {
  return (
    <Card>
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography color="textSecondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4">{value}</Typography>
          </Box>
          <Box
            sx={{
              backgroundColor: color,
              borderRadius: '50%',
              width: 56,
              height: 56,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}

function Dashboard() {
  const [stats, setStats] = useState({
    buildings: 0,
    pois: 0,
    nodes: 0,
    beacons: 0,
  });

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [buildingsRes, poisRes, nodesRes, beaconsRes] = await Promise.all([
        buildingsAPI.getAll(),
        poisAPI.getAll(),
        navigationAPI.getNodes(),
        beaconsAPI.getAll(),
      ]);

      setStats({
        buildings: buildingsRes.data.length,
        pois: poisRes.data.length,
        nodes: nodesRes.data.length,
        beacons: beaconsRes.data.length,
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Buildings"
            value={stats.buildings}
            icon={<BusinessIcon sx={{ color: 'white' }} />}
            color="#2196F3"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Points of Interest"
            value={stats.pois}
            icon={<PlaceIcon sx={{ color: 'white' }} />}
            color="#4CAF50"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Navigation Nodes"
            value={stats.nodes}
            icon={<NavigationIcon sx={{ color: 'white' }} />}
            color="#FF9800"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Beacons"
            value={stats.beacons}
            icon={<BluetoothIcon sx={{ color: 'white' }} />}
            color="#9C27B0"
          />
        </Grid>
      </Grid>

      <Paper sx={{ mt: 4, p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Quick Actions
        </Typography>
        <Typography color="textSecondary">
          Select "Buildings" from the menu to start managing your indoor navigation system.
        </Typography>
      </Paper>

      <Paper sx={{ mt: 3, p: 3 }}>
        <Typography variant="h6" gutterBottom>
          Getting Started
        </Typography>
        <Typography paragraph>
          1. Create a new building and enter its details
        </Typography>
        <Typography paragraph>
          2. Add floors and upload floor plans
        </Typography>
        <Typography paragraph>
          3. Define Points of Interest (POIs) on each floor
        </Typography>
        <Typography paragraph>
          4. Create navigation nodes and edges to build the navigation graph
        </Typography>
        <Typography paragraph>
          5. Deploy beacons for indoor positioning
        </Typography>
      </Paper>
    </Box>
  );
}

export default Dashboard;
