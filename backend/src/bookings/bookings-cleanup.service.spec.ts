import { Test, TestingModule } from '@nestjs/testing';
import { BookingsCleanupService } from './bookings-cleanup.service';
import { PrismaService } from '../prisma/prisma.service';
import { BookingStatus, PaymentStatus } from '@prisma/client';

describe('BookingsCleanupService', () => {
  let service: BookingsCleanupService;
  let prisma: any;

  beforeEach(async () => {
    prisma = {
      booking: {
        findMany: jest.fn(),
        updateMany: jest.fn(),
      },
      payment: {
        updateMany: jest.fn(),
      },
      $transaction: jest.fn((promises) => Promise.all(promises)),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsCleanupService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<BookingsCleanupService>(BookingsCleanupService);
  });

  afterEach(() => {
    service.onModuleDestroy();
  });

  it('should expire stale pending bookings older than cutoff', async () => {
    prisma.booking.findMany.mockResolvedValue([
      { id: 'b1' },
      { id: 'b2' },
    ]);
    prisma.payment.updateMany.mockResolvedValue({ count: 2 });
    prisma.booking.updateMany.mockResolvedValue({ count: 2 });

    const count = await service.expireStaleBookings(15);
    expect(count).toBe(2);
    expect(prisma.booking.findMany).toHaveBeenCalled();
    expect(prisma.$transaction).toHaveBeenCalled();
  });

  it('should return 0 when no stale bookings exist', async () => {
    prisma.booking.findMany.mockResolvedValue([]);

    const count = await service.expireStaleBookings(15);
    expect(count).toBe(0);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('should complete past confirmed bookings', async () => {
    // 2 hours ago
    const pastDate = new Date();
    pastDate.setUTCHours(pastDate.getUTCHours() - 2);
    const pastHour = pastDate.getUTCHours();
    const pastTimeString = `${pastHour < 10 ? '0' : ''}${pastHour}:00`;

    prisma.booking.findMany.mockResolvedValue([
      {
        id: 'b-confirmed-1',
        date: pastDate,
        endTime: pastTimeString,
      },
    ]);
    prisma.booking.updateMany.mockResolvedValue({ count: 1 });

    const count = await service.completePastBookings();
    expect(count).toBe(1);
    expect(prisma.booking.updateMany).toHaveBeenCalledWith({
      where: { id: { in: ['b-confirmed-1'] } },
      data: { status: BookingStatus.COMPLETED },
    });
  });
});
