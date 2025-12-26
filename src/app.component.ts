import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TollDashboardComponent } from './components/toll-dashboard/toll-dashboard.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TollDashboardComponent],
})
export class AppComponent {}
