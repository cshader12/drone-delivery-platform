// API Response Types
export interface ApiResponse<T> {
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  timestamp: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// Auth Types
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface JWTPayload {
  userId: string;
  companyId: string;
  email: string;
  roles: string[];
  iat: number;
  exp: number;
}

// Drone Types
export interface DroneDTO {
  id: string;
  registrationId: string;
  serialNumber: string;
  model: string;
  manufacturer: string;
  maxPayloadKg: number;
  maxRangeKm: number;
  batteryCapacityMin: number;
  status: 'active' | 'maintenance' | 'inactive' | 'retired';
  currentLocationLat?: number;
  currentLocationLng?: number;
  lastGpsUpdateAt?: string;
}

// Mission Types
export interface MissionDTO {
  id: string;
  droneId: string;
  deliveryRequestId?: string;
  missionStatus: 'planned' | 'ready' | 'in_flight' | 'completed' | 'cancelled' | 'failed';
  scheduledDeparture?: string;
  actualDeparture?: string;
  scheduledArrival?: string;
  actualArrival?: string;
  distanceFlownKm?: number;
  flightDurationMinutes?: number;
}

// WebSocket Events
export type WebSocketEvent =
  | { type: 'mission_tracking_update'; data: MissionTrackingData }
  | { type: 'mission_status_change'; data: { missionId: string; status: string } }
  | { type: 'drone_alert'; data: { droneId: string; alertType: string; message: string } };

export interface MissionTrackingData {
  missionId: string;
  droneId: string;
  latitude: number;
  longitude: number;
  altitude: number;
  batteryPercent: number;
  signalStrength: number;
  timestamp: string;
}
