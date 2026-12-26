import type * as THREE from 'three';

export type LocationType = 'landmark' | 'neighborhood' | 'transit' | 'nature';

export interface MysuruLocation {
  id: string;
  name: string;
  kannada: string;
  type: LocationType;
  pos: [number, number];
  lat_lon: [number, number];
  footprint: [number, number];
  enterable: boolean;
  interiors?: string[];
  description: string;
}

export interface MysuruCircle {
  id: string;
  name: string;
  kannada: string;
  pos: [number, number];
  lat_lon: [number, number];
  radius: number;
  has_statue: boolean;
}

export interface PalaceGate {
  name: string;
  side: string;
  pos: [number, number];
  lat_lon: [number, number];
}

export interface RoadCorridor {
  id: string;
  name: string;
  kannada: string;
  width: number;
  dasara_arches: boolean;
  points: [number, number][];
}

export interface MysuruDataset {
  meta: {
    city: string;
    origin_lat_lon: [number, number];
    projection: string;
    source: string;
  };
  locations: MysuruLocation[];
  circles: MysuruCircle[];
  palace_gates: PalaceGate[];
  road_corridors: RoadCorridor[];
}

export type VehicleKind = 'auto' | 'bus' | 'scooter' | 'sedan' | 'tanker';

export interface DrivableVehicle {
  id: string;
  kind: VehicleKind;
  label: string;
  kannada: string;
  mesh: THREE.Group;
  wheels: THREE.Object3D[];
  headlights: THREE.MeshStandardMaterial[];
  taillights: THREE.MeshStandardMaterial[];
  pos: THREE.Vector3;
  heading: number;
  speed: number;
  maxSpeed: number;
  accel: number;
  turnSpeed: number;
  mass: number;
  radius: number;
}

export interface DoorPortal {
  id: string;
  label: string;
  kannada: string;
  outsidePos: THREE.Vector3;
  insidePos: THREE.Vector3;
  outsideYaw: number;
  insideYaw: number;
  interiorId: string;
  triggerRadius: number;
}

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  label?: string;
}

export type LightingMode = 'day' | 'evening' | 'dasara';
export type GraphicsQuality = 'low' | 'medium' | 'high';
export type RadioStationId = 0 | 1 | 2 | 3;

export interface MissionTarget {
  id: string;
  title: string;
  kannada: string;
  targetPos: [number, number];
  reward: number;
  timeLimit: number;
  kind: 'delivery' | 'race' | 'heritage' | 'oddjob';
}
