import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';

export interface EquipmentReading {
  equipmentId: number;
  timestamp: string;
  temperature: number;
}

@Injectable({
  providedIn: 'root'
})
export class MonitoringApiService {
  private equipmentsEndpoint = `${environment.apiBaseUrl}${environment.equipmentsEndpointPath}`;
  private alertsEndpoint = `${environment.apiBaseUrl}${environment.alertsEndpointPath}`;
  private readingsEndpoint = `${this.equipmentsEndpoint}/readings`;

  constructor(private http: HttpClient) {}

  getEquipments(): Observable<any[]> {
    return this.http.get<any[]>(this.equipmentsEndpoint);
  }

  getEquipmentById(id: string): Observable<any> {
    return this.http.get<any>(`${this.equipmentsEndpoint}/${id}`);
  }

  createEquipment(equipment: any): Observable<any> {
    return this.http.post<any>(this.equipmentsEndpoint, equipment);
  }

  deleteEquipment(id: string): Observable<void> {
    return this.http.delete<void>(`${this.equipmentsEndpoint}/${id}`);
  }

  getReadings(): Observable<EquipmentReading[]> {
    return this.http.get<EquipmentReading[]>(this.readingsEndpoint);
  }

  getReadingsByEquipmentId(equipmentId: string): Observable<EquipmentReading[]> {
    return this.http.get<EquipmentReading[]>(this.readingsEndpoint, { params: { equipmentId } });
  }

  getAlerts(): Observable<any[]> {
    return this.http.get<any[]>(this.alertsEndpoint);
  }

  deleteAlert(id: number): Observable<void> {
    return this.http.delete<void>(`${this.alertsEndpoint}/${id}`);
  }

  acknowledgeAlert(id: number): Observable<any> {
    return this.http.patch<any>(
      `${this.alertsEndpoint}/${id}/acknowledge`,
      {}
    );
  }
  getEquipmentsByOwner(ownerId: number | string): Observable<any[]> {
    return this.http.get<any[]>(`${this.equipmentsEndpoint}/by-owner/${ownerId}`);
  }
}
