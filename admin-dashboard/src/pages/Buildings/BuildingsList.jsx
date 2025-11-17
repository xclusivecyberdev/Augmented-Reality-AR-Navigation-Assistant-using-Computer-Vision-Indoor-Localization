import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  IconButton,
  Chip,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Map as MapIcon,
  Place as PlaceIcon,
  Navigation as NavigationIcon,
  Bluetooth as BluetoothIcon,
} from '@mui/icons-material';
import { buildingsAPI } from '../../services/api';
import { useSnackbar } from 'notistack';

function BuildingsList() {
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBuildings();
  }, []);

  const loadBuildings = async () => {
    try {
      setLoading(true);
      const response = await buildingsAPI.getAll();
      setBuildings(response.data);
    } catch (error) {
      enqueueSnackbar('Failed to load buildings', { variant: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this building?')) {
      return;
    }

    try {
      await buildingsAPI.delete(id);
      enqueueSnackbar('Building deleted successfully', { variant: 'success' });
      loadBuildings();
    } catch (error) {
      enqueueSnackbar('Failed to delete building', { variant: 'error' });
    }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Buildings</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate('/buildings/new')}
        >
          Add Building
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Address</TableCell>
              <TableCell>Floors</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {buildings.map((building) => (
              <TableRow key={building.id}>
                <TableCell>{building.name}</TableCell>
                <TableCell>{building.building_type || '-'}</TableCell>
                <TableCell>{building.address || '-'}</TableCell>
                <TableCell>{building.total_floors}</TableCell>
                <TableCell>
                  <Chip
                    label={building.is_active ? 'Active' : 'Inactive'}
                    color={building.is_active ? 'success' : 'default'}
                    size="small"
                  />
                </TableCell>
                <TableCell align="right">
                  <IconButton
                    size="small"
                    onClick={() => navigate(`/buildings/${building.id}`)}
                    title="Edit"
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => navigate(`/buildings/${building.id}/pois`)}
                    title="Manage POIs"
                  >
                    <PlaceIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => navigate(`/buildings/${building.id}/navigation`)}
                    title="Navigation Graph"
                  >
                    <NavigationIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => navigate(`/buildings/${building.id}/beacons`)}
                    title="Manage Beacons"
                  >
                    <BluetoothIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => handleDelete(building.id)}
                    title="Delete"
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}

export default BuildingsList;
