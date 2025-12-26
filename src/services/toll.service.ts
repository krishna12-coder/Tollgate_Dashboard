import { Injectable, signal, effect } from "@angular/core";
import { TollLog, VehicleType, LogStatus } from "../models/toll-log.model";

@Injectable({
  providedIn: "root",
})
export class TollService {
  private _logs = signal<TollLog[]>([]);

  public logs = this._logs.asReadonly();

  constructor() {
    this.loadLogsFromStorage();
    // This effect will automatically run whenever the logs signal changes,
    // and it will save the new state to localStorage.
    effect(() => {
      localStorage.setItem("tollLogs", JSON.stringify(this.logs()));
    });
  }

  addLog(data: { licensePlate: string; vehicleType: VehicleType }): void {
    const fee = this.calculateFee(data.vehicleType);
    const newLog: TollLog = {
      id: self.crypto.randomUUID(),
      licensePlate: data.licensePlate.toUpperCase(),
      vehicleType: data.vehicleType,
      timestamp: new Date(),
      tollFee: fee,
      status: data.vehicleType === "Official/Government" ? "Paid" : "Pending",
    };
    this._logs.update((currentLogs) => [newLog, ...currentLogs]);
  }

  cycleStatus(logId: string): void {
    const statusOrder: LogStatus[] = ["Pending", "Paid", "Violation"];
    this._logs.update((currentLogs) =>
      currentLogs.map((log) => {
        if (log.id === logId && log.vehicleType !== "Official/Government") {
          const currentIndex = statusOrder.indexOf(log.status);
          const nextIndex = (currentIndex + 1) % statusOrder.length;
          return { ...log, status: statusOrder[nextIndex] };
        }
        return log;
      })
    );
  }

  private loadLogsFromStorage(): void {
    const savedLogs = localStorage.getItem("tollLogs");
    if (savedLogs) {
      try {
        const parsedLogs: TollLog[] = JSON.parse(savedLogs);
        // Convert timestamp strings back to Date objects
        const logsWithDates = parsedLogs.map((log) => ({
          ...log,
          timestamp: new Date(log.timestamp),
        }));
        this._logs.set(logsWithDates);
      } catch (e) {
        console.error("Error parsing logs from localStorage", e);
        this._logs.set([]);
      }
    }
  }

  private calculateFee(vehicleType: VehicleType): number {
    switch (vehicleType) {
      case "Car":
        return 5.0;
      case "Motorcycle":
        return 10.0;
      case "Truck":
        return 15.0;
      case "Official/Government":
        return 0.0;
      default:
        return 5.0;
    }
  }
}
