export type VehicleType = 'Car' | 'Truck' | 'Motorcycle' | 'Official/Government';
export type LogStatus = 'Paid' | 'Pending' | 'Violation';

export interface TollLog {
  id: string;
  licensePlate: string;
  vehicleType: VehicleType;
  timestamp: Date;
  tollFee: number;
  status: LogStatus;
}
