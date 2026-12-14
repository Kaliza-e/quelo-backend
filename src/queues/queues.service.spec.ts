import { QueuesService } from './queues.service';
import { QueuesGateway } from './queues.gateway';

describe('QueuesService', () => {
  const prismaMock = {
    quelo_queue_services: { findUnique: jest.fn() },
    quelo_institutions: { findUnique: jest.fn() },
    quelo_branches: { findUnique: jest.fn() },
    quelo_queue_tickets: {
      count: jest.fn(),
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
    },
  };
  const gatewayMock = {
    broadcastServiceUpdate: jest.fn(),
  } as unknown as QueuesGateway;

  let service: QueuesService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new QueuesService(prismaMock as any, gatewayMock);
  });

  it('issues sequential digital queue tickets with position and estimated wait', async () => {
    prismaMock.quelo_queue_services.findUnique.mockResolvedValue({
      id: BigInt(101),
      institution_id: BigInt(1),
      branch_id: BigInt(11),
      name: 'General Consultation',
      code_prefix: 'G',
      avg_service_minutes: 8,
    });
    prismaMock.quelo_institutions.findUnique.mockResolvedValue({ id: BigInt(1), name: 'City General Health Center' });
    prismaMock.quelo_branches.findUnique.mockResolvedValue({ id: BigInt(11), name: 'Main Outpatient Wing' });
    prismaMock.quelo_queue_tickets.count.mockResolvedValueOnce(13).mockResolvedValueOnce(2);
    prismaMock.quelo_queue_tickets.create.mockImplementation(({ data }) =>
      Promise.resolve({ id: BigInt(50), ...data }),
    );
    prismaMock.quelo_queue_tickets.findMany.mockResolvedValue([]);

    const ticket = await service.joinQueue({ serviceId: 101, joinMode: 'REMOTE' }, {
      id: 4,
      email: 'member@quelo.app',
      role: 'USER',
      firstName: 'Alex',
      lastName: 'Morgan',
    });

    expect(ticket.ticketNumber).toBe('G-014');
    expect(ticket.queuePosition).toBe(3);
    expect(ticket.estimatedWaitMinutes).toBe(24);
    expect(ticket.status).toBe('WAITING');
    expect(gatewayMock.broadcastServiceUpdate).toHaveBeenCalledWith(101, expect.any(Object));
  });
});
