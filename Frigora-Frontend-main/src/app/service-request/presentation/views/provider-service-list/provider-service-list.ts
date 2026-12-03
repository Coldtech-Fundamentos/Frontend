import { Component, OnInit, inject, ViewChild, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { finalize } from 'rxjs';

import { MatCardModule } from '@angular/material/card';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { AvailableServiceRequest, ServiceRequestsApi } from '../../../infrastructure/service-request-api';
import { AuthStoreService } from '../../../../iam/application/iam.store';
import { ServiceRequestAssembler } from '../../../infrastructure/service-request-assembler';
import {MatTooltip} from '@angular/material/tooltip';

@Component({
  selector: 'app-provider-service-list',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    FormsModule,
    MatCardModule,
    MatTableModule,
    MatSelectModule,
    MatFormFieldModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatPaginatorModule,
    MatSortModule,
    MatTooltip
  ],
  templateUrl: './provider-service-list.html',
  styleUrl: './provider-service-list.css'
})
export class ProviderServiceListComponent implements OnInit {
  readonly availableRequests = signal<AvailableServiceRequest[]>([]);
  readonly loadingAvailable = signal(false);
  readonly claiming = signal<number | null>(null);
  readonly availableError = signal('');
  readonly assignedError = signal(false);
  dataSource = new MatTableDataSource<any>([]);
  displayedColumns: string[] = ['orderNumber', 'siteName', 'equipmentName', 'status', 'actions'];

  status = '';
  statusOptions = ['', 'pending', 'accepted', 'inProgress', 'completed', 'canceled', 'rejected'];

  private serviceRequestApi = inject(ServiceRequestsApi);
  private authStore = inject(AuthStoreService);
  private router = inject(Router);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  ngOnInit(): void {
    this.fetchData();
    if (this.authStore.currentUserId) {
      this.loadAvailable();
    }
  }

  loadAvailable(): void {
    if (this.loadingAvailable()) return;
    this.loadingAvailable.set(true);
    this.availableError.set('');
    this.serviceRequestApi.getAvailableRequests().pipe(
      finalize(() => this.loadingAvailable.set(false))
    ).subscribe({
      next: requests => this.availableRequests.set(requests),
      error: () => {
        this.availableRequests.set([]);
        this.availableError.set('provider.services.open.loadError');
      }
    });
  }

  claimRequest(id: number): void {
    if (this.claiming() !== null || this.loadingAvailable()) return;
    this.claiming.set(id);
    this.availableError.set('');
    this.serviceRequestApi.sendAcceptRequestCommand(id).pipe(
      finalize(() => this.claiming.set(null))
    ).subscribe({
      next: () => this.navigateToDetail({ id }),
      error: (error: HttpErrorResponse) => {
        if (error.status === 404 || error.status === 409) {
          this.availableRequests.update(requests => requests.filter(request => request.id !== id));
          this.availableError.set('provider.services.open.unavailable');
        } else {
          this.availableError.set('provider.services.open.claimError');
        }
      }
    });
  }

  fetchData(): void {
    const providerId = this.authStore.currentUserId;
    if (!providerId) return;
    this.serviceRequestApi.getRequestsForProviderQuery(providerId).subscribe({
      next: requests => {
        const assembler = new ServiceRequestAssembler();
        const data = assembler.toEntitiesFromResponse({ serviceRequests: requests });

        this.dataSource.data = data.map((req, index) => ({ ...req, orderNumber: index + 1 }));
        this.dataSource.paginator = this.paginator;
        this.dataSource.sort = this.sort;
      },
      error: () => this.assignedError.set(true)
    });
  }

  applyFilters(): void {
    this.dataSource.filterPredicate = (data, status) => data.status === status;
    this.dataSource.filter = this.status;
  }

  navigateToDetail(request: { id: number | string }): void {
    this.router.navigateByUrl(`/provider/services/${request.id}`);
  }

  statusSeverity(status: string): string {
    const map: Record<string, string> = {
      pending: 'danger',
      accepted: 'warning',
      inProgress: 'info',
      completed: 'success',
      canceled: 'secondary',
      rejected: 'secondary'
    };
    return map[status] || 'secondary';
  }
}
