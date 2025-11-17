import heapq
import math
from typing import List, Dict, Tuple, Optional
from app.models import NavigationNode, NavigationEdge, Floor
from app import db


class PathfindingService:
    """A* pathfinding algorithm for indoor navigation"""

    def __init__(self):
        self.graph = {}
        self.nodes = {}

    def build_graph(self, building_id: int, accessible_only: bool = False):
        """Build navigation graph from database"""
        # Get all nodes for the building
        nodes = db.session.query(NavigationNode).join(Floor).filter(
            Floor.building_id == building_id
        ).all()

        # Get all edges
        node_ids = [n.id for n in nodes]
        edges = db.session.query(NavigationEdge).filter(
            NavigationEdge.from_node_id.in_(node_ids),
            NavigationEdge.to_node_id.in_(node_ids)
        ).all()

        # Build adjacency list
        self.graph = {node.id: [] for node in nodes}
        self.nodes = {node.id: node for node in nodes}

        for edge in edges:
            if accessible_only and not edge.is_accessible:
                continue

            # Add edge
            cost = edge.base_cost or edge.distance
            self.graph[edge.from_node_id].append({
                'node_id': edge.to_node_id,
                'cost': cost,
                'edge': edge
            })

            # Add reverse edge if bidirectional
            if edge.is_bidirectional:
                self.graph[edge.to_node_id].append({
                    'node_id': edge.from_node_id,
                    'cost': cost,
                    'edge': edge
                })

    def heuristic(self, node_id1: int, node_id2: int) -> float:
        """Euclidean distance heuristic"""
        node1 = self.nodes[node_id1]
        node2 = self.nodes[node_id2]

        # Same floor: simple Euclidean distance
        if node1.floor_id == node2.floor_id:
            return math.sqrt((node1.x - node2.x)**2 + (node1.y - node2.y)**2)

        # Different floors: add vertical distance estimate
        floor1 = Floor.query.get(node1.floor_id)
        floor2 = Floor.query.get(node2.floor_id)

        horizontal_dist = math.sqrt((node1.x - node2.x)**2 + (node1.y - node2.y)**2)
        vertical_dist = abs(floor1.height_from_ground - floor2.height_from_ground)

        return horizontal_dist + vertical_dist

    def find_path(
        self,
        start_node_id: int,
        end_node_id: int,
        accessible_only: bool = False
    ) -> Optional[Dict]:
        """
        A* pathfinding algorithm

        Returns:
            Dictionary containing path nodes, edges, distance, and metadata
        """
        if start_node_id not in self.graph or end_node_id not in self.graph:
            return None

        # Priority queue: (f_score, g_score, node_id)
        open_set = [(0, 0, start_node_id)]
        came_from = {}
        g_score = {start_node_id: 0}
        f_score = {start_node_id: self.heuristic(start_node_id, end_node_id)}
        edge_from = {}

        while open_set:
            current_f, current_g, current = heapq.heappop(open_set)

            # Goal reached
            if current == end_node_id:
                return self._reconstruct_path(came_from, edge_from, current, g_score[current])

            # Explore neighbors
            for neighbor_info in self.graph[current]:
                neighbor = neighbor_info['node_id']
                edge = neighbor_info['edge']
                tentative_g = g_score[current] + neighbor_info['cost']

                if neighbor not in g_score or tentative_g < g_score[neighbor]:
                    came_from[neighbor] = current
                    edge_from[neighbor] = edge
                    g_score[neighbor] = tentative_g
                    f_score[neighbor] = tentative_g + self.heuristic(neighbor, end_node_id)
                    heapq.heappush(open_set, (f_score[neighbor], tentative_g, neighbor))

        return None  # No path found

    def _reconstruct_path(
        self,
        came_from: Dict,
        edge_from: Dict,
        current: int,
        total_distance: float
    ) -> Dict:
        """Reconstruct path from A* result"""
        path_nodes = [current]
        path_edges = []

        while current in came_from:
            current = came_from[current]
            path_nodes.append(current)
            if current in edge_from:
                path_edges.append(edge_from[current])

        path_nodes.reverse()
        path_edges.reverse()

        # Generate turn-by-turn instructions
        instructions = self._generate_instructions(path_nodes, path_edges)

        # Calculate metadata
        floor_changes = self._count_floor_changes(path_nodes)
        requires_elevator = any(e.requires_elevator for e in path_edges)
        estimated_time = self._estimate_time(total_distance, path_edges)

        return {
            'path_nodes': [n for n in path_nodes],
            'path_edges': [e.id for e in path_edges],
            'total_distance': round(total_distance, 2),
            'estimated_time': round(estimated_time, 0),
            'floor_changes': floor_changes,
            'requires_elevator': requires_elevator,
            'instructions': instructions
        }

    def _generate_instructions(
        self,
        path_nodes: List[int],
        path_edges: List[NavigationEdge]
    ) -> List[Dict]:
        """Generate turn-by-turn navigation instructions"""
        instructions = []

        for i, node_id in enumerate(path_nodes):
            node = self.nodes[node_id]

            if i == 0:
                instructions.append({
                    'step': i + 1,
                    'type': 'start',
                    'description': f'Start at {node.node_type}',
                    'floor': node.floor_id,
                    'position': {'x': node.x, 'y': node.y}
                })
            elif i == len(path_nodes) - 1:
                instructions.append({
                    'step': i + 1,
                    'type': 'destination',
                    'description': 'You have arrived at your destination',
                    'floor': node.floor_id,
                    'position': {'x': node.x, 'y': node.y}
                })
            else:
                edge = path_edges[i - 1]
                direction = self._get_direction(path_nodes, i)

                instruction = {
                    'step': i + 1,
                    'type': edge.edge_type,
                    'description': self._get_instruction_text(edge, direction, node),
                    'distance': edge.distance,
                    'floor': node.floor_id,
                    'position': {'x': node.x, 'y': node.y}
                }
                instructions.append(instruction)

        return instructions

    def _get_direction(self, path_nodes: List[int], index: int) -> str:
        """Calculate direction from previous and next nodes"""
        if index <= 0 or index >= len(path_nodes) - 1:
            return 'straight'

        prev = self.nodes[path_nodes[index - 1]]
        curr = self.nodes[path_nodes[index]]
        next_node = self.nodes[path_nodes[index + 1]]

        # Calculate angles
        angle1 = math.atan2(curr.y - prev.y, curr.x - prev.x)
        angle2 = math.atan2(next_node.y - curr.y, next_node.x - curr.x)
        angle_diff = math.degrees(angle2 - angle1)

        # Normalize angle
        angle_diff = (angle_diff + 180) % 360 - 180

        if abs(angle_diff) < 30:
            return 'straight'
        elif angle_diff > 0:
            return 'left'
        else:
            return 'right'

    def _get_instruction_text(
        self,
        edge: NavigationEdge,
        direction: str,
        node: NavigationNode
    ) -> str:
        """Generate human-readable instruction"""
        if edge.edge_type == 'stairs':
            return f'Take the stairs {direction}'
        elif edge.edge_type == 'elevator':
            return 'Take the elevator'
        elif edge.edge_type == 'escalator':
            return f'Take the escalator {direction}'
        elif direction == 'straight':
            return f'Continue straight for {edge.distance:.1f}m'
        elif direction == 'left':
            return f'Turn left and continue for {edge.distance:.1f}m'
        elif direction == 'right':
            return f'Turn right and continue for {edge.distance:.1f}m'
        else:
            return f'Continue for {edge.distance:.1f}m'

    def _count_floor_changes(self, path_nodes: List[int]) -> int:
        """Count number of floor transitions"""
        changes = 0
        prev_floor = None

        for node_id in path_nodes:
            node = self.nodes[node_id]
            if prev_floor is not None and node.floor_id != prev_floor:
                changes += 1
            prev_floor = node.floor_id

        return changes

    def _estimate_time(self, distance: float, edges: List[NavigationEdge]) -> float:
        """Estimate travel time in seconds"""
        # Base walking speed: 1.4 m/s
        base_time = distance / 1.4

        # Add time for special edges
        extra_time = 0
        for edge in edges:
            if edge.edge_type == 'stairs':
                extra_time += 20  # 20 seconds per staircase
            elif edge.edge_type == 'elevator':
                extra_time += 30  # 30 seconds for elevator wait + travel
            elif edge.edge_type == 'escalator':
                extra_time += 10  # 10 seconds for escalator

        return base_time + extra_time

    def find_nearest_node(
        self,
        floor_id: int,
        x: float,
        y: float
    ) -> Optional[NavigationNode]:
        """Find nearest navigation node to a position"""
        nodes = NavigationNode.query.filter_by(floor_id=floor_id).all()

        if not nodes:
            return None

        nearest = min(
            nodes,
            key=lambda n: math.sqrt((n.x - x)**2 + (n.y - y)**2)
        )

        return nearest
