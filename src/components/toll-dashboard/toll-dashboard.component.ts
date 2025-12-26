import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CurrencyPipe, DatePipe } from '@angular/common';

import { TollService } from '../../services/toll.service';
import { LogStatus, VehicleType } from '../../models/toll-log.model';

type FilterStatus = LogStatus | 'Exempt';

@Component({
  selector: 'app-toll-dashboard',
  templateUrl: './toll-dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, CurrencyPipe, DatePipe],
})
export class TollDashboardComponent {
  private tollService = inject(TollService);
  private fb = inject(FormBuilder);

  vehicleTypes: VehicleType[] = ['Car', 'Truck', 'Motorcycle', 'Official/Government'];
  filterStatuses: FilterStatus[] = ['Paid', 'Pending', 'Violation', 'Exempt'];

  logs = this.tollService.logs;
  searchTerm = signal('');
  selectedVehicleType = signal<VehicleType | 'All'>('All');
  selectedStatus = signal<FilterStatus | 'All'>('All');

  newEntryForm = this.fb.group({
    licensePlate: ['', [Validators.required, Validators.pattern('^[A-Z0-9-]{3,10}$')]],
    vehicleType: this.fb.control<VehicleType>('Car', { nonNullable: true, validators: [Validators.required] })
  });
  
  statusColorMap: Record<LogStatus, string> = {
    Paid: 'bg-green-200 text-green-800 dark:bg-green-900 dark:text-green-300',
    Pending: 'bg-yellow-200 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
    Violation: 'bg-red-200 text-red-800 dark:bg-red-900 dark:text-red-300'
  };

  filteredLogs = computed(() => {
    const logs = this.logs();
    const term = this.searchTerm().toLowerCase();
    const type = this.selectedVehicleType();
    const status = this.selectedStatus();

    return logs
      .filter(log => type === 'All' || log.vehicleType === type)
      .filter(log => {
        if (status === 'All') {
          return true;
        }
        if (status === 'Exempt') {
          return log.vehicleType === 'Official/Government';
        }
        // For other statuses, filter by status but exclude the exempt ones.
        return log.vehicleType !== 'Official/Government' && log.status === status;
      })
      .filter(log => log.licensePlate.toLowerCase().includes(term));
  });

  totalRevenue = computed(() => {
    return this.logs()
      .filter(log => log.status === 'Paid')
      .reduce((acc, log) => acc + log.tollFee, 0);
  });

  onSearch(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    this.searchTerm.set(value);
  }

  onSelectType(event: Event) {
    const value = (event.target as HTMLSelectElement).value as VehicleType | 'All';
    this.selectedVehicleType.set(value);
  }

  onSelectStatus(event: Event) {
    const value = (event.target as HTMLSelectElement).value as FilterStatus | 'All';
    this.selectedStatus.set(value);
  }

  onSubmit() {
    if (this.newEntryForm.valid) {
      const { licensePlate, vehicleType } = this.newEntryForm.value;
      if (licensePlate && vehicleType) {
          this.tollService.addLog({ licensePlate, vehicleType });
          this.newEntryForm.reset({ licensePlate: '', vehicleType: 'Car' });
      }
    }
  }
  
  cycleStatus(logId: string) {
    this.tollService.cycleStatus(logId);
  }
}
