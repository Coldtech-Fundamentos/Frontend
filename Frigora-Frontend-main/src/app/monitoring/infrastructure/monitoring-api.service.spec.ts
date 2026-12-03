import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MonitoringApiService } from './monitoring-api.service';

describe('Monitoring API', () => {
  it('gets temperature readings using the numeric equipment ID as a query parameter', () => {
    const api = TestBed.inject(MonitoringApiService);
    const http = TestBed.inject(HttpTestingController);
    const readings = [{ equipmentId: 42, timestamp: '2026-01-02T10:00:00', temperature: -3.5 }];

    api.getReadingsByEquipmentId('42').subscribe(result => expect(result).toEqual(readings));
    http.expectOne({ method: 'GET', url: '/api/v1/equipment/readings?equipmentId=42' }).flush(readings);
    http.verify();
  });
});
