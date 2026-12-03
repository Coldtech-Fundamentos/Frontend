import { RouterLink } from '@angular/router';
import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { firstValueFrom } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';

import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

import { ServiceRequestsApi } from '../../../infrastructure/service-request-api';
import { TechniciansService } from '../../../../technician/infrastructure/technicians.service';
import { AuthStoreService } from '../../../../iam/application/iam.store';

@Component({
  selector: 'app-in-progress-services',
  standalone: true,
  imports: [
    RouterLink,
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatSelectModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatIconModule,
    ReactiveFormsModule,
    FormsModule,
    TranslatePipe,
    MatChipsModule,
    MatFormFieldModule
  ],
  templateUrl: './in-progress-services.html',
  styleUrls: ['./in-progress-services.css']
})
export class InProgressServicesComponent implements OnInit {

  private serviceRequestApi = inject(ServiceRequestsApi);
  private techniciansApi = inject(TechniciansService);
  private authStore = inject(AuthStoreService);
  private cdr = inject(ChangeDetectorRef);

  loading = false;
  error: string | null = null;

  activeRequests: any[] = [];
  technicians: any[] = [];

  selectedTechnicians: Record<string, any> = {};

  displayedColumns = [
    'id',
    'description',
    'status',
    'technician',
    'actions'
  ];

  ngOnInit(): void {
    void this.fetchData();
  }

  async fetchData(): Promise<void> {
    const providerId = this.authStore.currentUserId;
    if (!providerId) return;

    this.loading = true;
    this.cdr.markForCheck();

    try {
      const [accepted, inProgress, techs]: any = await Promise.all([
        firstValueFrom(
          this.serviceRequestApi.getRequestsForProviderQuery(
            providerId,
            'accepted'
          )
        ),
        firstValueFrom(
          this.serviceRequestApi.getRequestsForProviderQuery(
            providerId,
            'inProgress'
          )
        ),
        firstValueFrom(
          this.techniciansApi.getTechniciansByProvider(
            providerId
          )
        )
      ]);

      this.technicians = techs ?? [];

      const allRequests = [...(accepted ?? []), ...(inProgress ?? [])];

      this.activeRequests = allRequests.map((r: any) => ({
        ...r,
        technicianName: r.technicianName ??
          this.technicians.find(
            t => String(t.id) === String(r.technicianId)
          )?.name ?? null
      }));

    } catch (err) {
      console.error(err);
      this.error = 'Failed to load data';
    } finally {
      this.loading = false;
      this.cdr.markForCheck();
    }
  }

  async assignTechnician(requestId: string | number): Promise<void> {
    const techId = this.selectedTechnicians[requestId];
    if (!techId) return;

    try {
      await firstValueFrom(
        this.serviceRequestApi.sendAssignTechnicianCommand(
          requestId,
          techId
        )
      );
      await this.fetchData();
    } catch (err) {
      console.error('Error assigning technician', err);
    }
  }

  getStatusTranslation(status: string): string {
    const map: any = {
      accepted: 'Aceptado',
      inProgress: 'En progreso'
    };
    return map[status] ?? status;
  }
}
