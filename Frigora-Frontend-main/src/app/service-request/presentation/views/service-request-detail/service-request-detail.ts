import {ChangeDetectorRef, Component, computed, inject, OnInit} from '@angular/core';
import {ActivatedRoute, Router, RouterModule} from '@angular/router';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {MatCardModule} from '@angular/material/card';
import {MatButtonModule} from '@angular/material/button';
import {MatIconModule} from '@angular/material/icon';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatInputModule} from '@angular/material/input';
import {MatSelectModule} from '@angular/material/select';
import {MatProgressSpinnerModule} from '@angular/material/progress-spinner';
import {MatChipsModule} from '@angular/material/chips';
import {MatDividerModule} from '@angular/material/divider';
import {MatTooltipModule} from '@angular/material/tooltip';
import {MatSnackBar, MatSnackBarModule} from '@angular/material/snack-bar';
import {firstValueFrom} from 'rxjs';

import {ServiceRequestsApi} from '../../../infrastructure/service-request-api';
import {MonitoringApiService} from '../../../../monitoring/infrastructure/monitoring-api.service';
import {AuthStoreService} from '../../../../iam/application/iam.store';
import {TranslatePipe} from '@ngx-translate/core';

@Component({
  selector: 'app-service-request-detail',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatDividerModule,
    MatTooltipModule,
    MatSnackBarModule,
    TranslatePipe,
  ],
  templateUrl: './service-request-detail.html',
  styleUrl: './service-request-detail.css'
})
export class ServiceRequestDetailComponent implements OnInit {

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(ServiceRequestsApi);
  private readonly monitoringApi = inject(MonitoringApiService);
  private readonly cdr = inject(ChangeDetectorRef);
  protected readonly authStore = inject(AuthStoreService);
  private readonly snackBar = inject(MatSnackBar);

  private readonly cloudName = 'sfseyc73';
  private readonly uploadPreset = 'frigora_uploads';

  readonly isProvider = computed(() => this.authStore.currentUserRole === 'Provider');
  readonly isOwner = computed(() => this.authStore.currentUserRole === 'Owner');
  readonly requestId = computed(() => String(this.route.snapshot.paramMap.get('requestId')));

  isLoading = false;
  isUploadingPhoto = false;

  serviceRequest: any = null;
  interventions: any[] = [];

  displayEquipmentDialog = false;
  selectedEquipment: any = null;

  newIntervention = {
    summary: '',
    startTime: '',
    endTime: '',
    photoUrls: [] as string[]
  };

  newPhotoUrl = '';

  async ngOnInit(): Promise<void> {
    if (!this.isProvider() && !this.isOwner()) {
      this.snackBar.open('Unauthorized access', 'Close', {duration: 3000});
      this.router.navigate(['/dashboard']);
      return;
    }

    await this.fetchRequestDetails();
  }

  async fetchRequestDetails(): Promise<void> {
    this.isLoading = true;
    this.cdr.markForCheck();
    try {
      const requestRes: any = await firstValueFrom(
        this.api.getServiceRequestDetailsQuery(this.requestId())
      );

      this.serviceRequest = {
        ...requestRes,
        equipmentName: requestRes.equipmentName ?? '#' + requestRes.equipmentId,
        siteName: requestRes.siteName ?? '#' + requestRes.siteId
      };

      await this.fetchInterventions();
    } catch (error) {
      console.error(error);
      this.snackBar.open('Failed to load request', 'Close', {duration: 3000});
    } finally {
      this.isLoading = false;
      this.cdr.markForCheck();
    }
  }

  async fetchInterventions(): Promise<void> {
    try {
      const res: any = await firstValueFrom(this.api.getInterventionsByRequestQuery(this.requestId()));
      this.interventions = res ?? [];
      this.cdr.markForCheck();
    } catch (error) {
      console.error(error);
    }
  }

  get canComplete(): boolean {
    return this.isProvider() && this.serviceRequest?.status === 'inProgress' &&
      this.interventions.some(item => item.technicianId === this.serviceRequest.technicianId &&
        item.status?.toLowerCase() === 'completed');
  }

  async completeService(): Promise<void> {
    if (!this.canComplete) return;
    try {
      await firstValueFrom(this.api.sendCompleteRequestCommand(this.requestId()));
      await this.fetchRequestDetails();
    } catch {
      this.snackBar.open('Error completing service', 'Close');
    }
  }

  async openEquipmentDialog(): Promise<void> {
    if (!this.isOwner() || !this.serviceRequest?.equipmentId) return;
    try {
      this.selectedEquipment = await firstValueFrom(this.monitoringApi.getEquipmentById(this.serviceRequest.equipmentId));
      this.displayEquipmentDialog = true;
      this.cdr.markForCheck();
    } catch (error) {
      console.error(error);
    }
  }

  triggerFileInput(): void {
    const input = document.getElementById('photoFileInput') as HTMLInputElement;
    input?.click();
  }

  async onFileSelected(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.isUploadingPhoto = true;
    this.cdr.markForCheck();

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', this.uploadPreset);

      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${this.cloudName}/image/upload`,
        { method: 'POST', body: formData }
      );

      const data = await response.json();

      if (data.secure_url) {
        this.newIntervention.photoUrls.push(data.secure_url);
        this.snackBar.open('Photo uploaded', 'Close', {duration: 2000});
      } else {
        this.snackBar.open('Upload failed', 'Close', {duration: 3000});
      }
    } catch (error) {
      console.error('Upload error', error);
      this.snackBar.open('Upload error', 'Close', {duration: 3000});
    } finally {
      this.isUploadingPhoto = false;
      input.value = '';
      this.cdr.markForCheck();
    }
  }

  addPhotoUrl(): void {
    const url = this.newPhotoUrl.trim();
    if (!url) return;
    if (!this.newIntervention.photoUrls.includes(url)) {
      this.newIntervention.photoUrls.push(url);
    }
    this.newPhotoUrl = '';
  }

  removePhotoUrl(url: string): void {
    this.newIntervention.photoUrls = this.newIntervention.photoUrls.filter(x => x !== url);
  }

  async registerIntervention(): Promise<void> {
    if (!this.isProvider()) return;

    if (!this.newIntervention.summary.trim()) {
      this.snackBar.open('Summary required', 'Close', {duration: 3000});
      return;
    }

    const payload = {
      serviceRequestId: Number(this.requestId()),
      technicianId: this.serviceRequest.technicianId,
      summary: this.newIntervention.summary,
      startTime: this.newIntervention.startTime
        ? this.newIntervention.startTime
        : new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 19),
      endTime: this.newIntervention.endTime
        ? this.newIntervention.endTime
        : null,
      photoUrls: this.newIntervention.photoUrls,
    };

    try {
      await firstValueFrom(this.api.sendRecordInterventionCommand(payload));

      this.newIntervention = {summary: '', startTime: '', endTime: '', photoUrls: []};
      await this.fetchRequestDetails();
      this.snackBar.open('Intervention registered', 'Close', {duration: 3000});
    } catch (error) {
      console.error(error);
      this.snackBar.open('Error registering intervention', 'Close', {duration: 3000});
    }
  }

  navigateToIntervention(intervention: any): void {
    this.router.navigate(['interventions', intervention.id], {relativeTo: this.route});
  }

  statusClass(status: string): string {
    const map: Record<string, string> = {
      pending: 'chip-pending',
      accepted: 'chip-accepted',
      inprogress: 'chip-in-progress',
      completed: 'chip-completed',
      canceled: 'chip-canceled',
      rejected: 'chip-rejected',
    };
    return map[status?.toLowerCase()] ?? '';
  }

  formatDate(date: string | Date): string {
    return new Date(date).toLocaleDateString();
  }

  formatDateTime(date: string | Date): string {
    return new Date(date).toLocaleString();
  }
}
