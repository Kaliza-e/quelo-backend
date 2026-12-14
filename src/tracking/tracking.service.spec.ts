import { TrackingService } from './tracking.service';
import { TrackingGateway } from './tracking.gateway';

describe('TrackingService', () => {
  const prismaMock = {
    tracking: {
      create: jest.fn().mockResolvedValue({ id: BigInt(1) }),
      findFirst: jest.fn(),
    },
  };
  const gatewayMock = {
    broadcastLocation: jest.fn(),
  } as unknown as TrackingGateway;

  let service: TrackingService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new TrackingService(prismaMock as any, gatewayMock);
  });

  it('persists GPS updates, caches latest coordinates, and broadcasts once to subscribers', async () => {
    const result = await service.ingestLocation({
      busId: 7,
      latitude: -1.9441,
      longitude: 30.0619,
    });

    expect(result.busId).toBe(7);
    expect(result.latitude).toBe(-1.9441);
    expect(result.isStale).toBe(false);
    expect(prismaMock.tracking.create).toHaveBeenCalledTimes(1);
    expect(gatewayMock.broadcastLocation).toHaveBeenCalledTimes(1);

    const latest = await service.getLatestForBus(7);
    expect(latest?.busId).toBe(7);
    expect(latest?.longitude).toBe(30.0619);
  });

  it('does not persist simulator coordinates to database when source is simulator', async () => {
    await service.ingestLocation({ busId: 1, latitude: -1.95, longitude: 30.06 }, 'simulator');
    expect(prismaMock.tracking.create).not.toHaveBeenCalled();
    expect(gatewayMock.broadcastLocation).toHaveBeenCalledTimes(1);
  });
});
