import { EquipmentsEntity } from '../domain/model/equipments.entity';
import { EquipmentReading } from './monitoring-api.service';

export class EquipmentsAssembler {
  static toEntityFromResource(resource: any, readings: EquipmentReading[] = []): EquipmentsEntity {
    const latestReading = this.getLatestReadingByEquipmentId(resource.id, readings);

    return new EquipmentsEntity(
      String(resource.id),
      resource.equipmentId ?? resource.id,
      resource.name,
      resource.model,
      resource.type,
      resource.serial,
      resource.status,
      resource.manufacturer,
      resource.installed ?? resource.installedAt,
      resource.lastSeen ?? resource.lastSeenAt,
      resource.setPoint ?? resource.setpointC,
      resource.online,
      resource.currentTemperature ?? latestReading?.temperature ?? null,
      resource.created ?? resource.installedAt,
      resource.updated ?? resource.lastSeenAt
    );
  }

  static toEntitiesFromResponse(response: any[], readings: EquipmentReading[] = []): EquipmentsEntity[] {
    return response.map(resource => this.toEntityFromResource(resource, readings));
  }

  private static getLatestReadingByEquipmentId(equipmentId: number | string, readings: EquipmentReading[]): EquipmentReading | undefined {
    const equipmentReadings = readings
      .filter(reading => String(reading.equipmentId) === String(equipmentId))
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return equipmentReadings[0];
  }
}
