import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import BuildingsList from './pages/Buildings/BuildingsList';
import BuildingEdit from './pages/Buildings/BuildingEdit';
import FloorEditor from './pages/Floors/FloorEditor';
import POIManager from './pages/POIs/POIManager';
import NavigationEditor from './pages/Navigation/NavigationEditor';
import BeaconManager from './pages/Beacons/BeaconManager';
import Settings from './pages/Settings';

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/buildings" element={<BuildingsList />} />
        <Route path="/buildings/new" element={<BuildingEdit />} />
        <Route path="/buildings/:id" element={<BuildingEdit />} />
        <Route path="/buildings/:id/floors/:floorId" element={<FloorEditor />} />
        <Route path="/buildings/:id/pois" element={<POIManager />} />
        <Route path="/buildings/:id/navigation" element={<NavigationEditor />} />
        <Route path="/buildings/:id/beacons" element={<BeaconManager />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default App;
