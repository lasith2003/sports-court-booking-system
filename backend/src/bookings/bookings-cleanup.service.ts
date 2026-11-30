import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BookingStatus, PaymentStatus } from '@prisma/client';

@Injectable()
export class BookingsCleanupService
  implements OnApplicationBootstrap, OnModuleDestroy
{
  private readonly logger = new Logger(BookingsCleanupService.name);
  private timer: NodeJS.Timeout | null = null;

  constructor(private readonly prisma: PrismaService) {}

  onApplicationBootstrap() {
    // Run cleanup on server startup
    void this.cleanupJobs();

    // Schedule to run every 60 seconds
    this.timer = setInterval(() => {
      void this.cleanupJobs();
    }, 60 * 1000);
  }

  onModuleDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }

  private async cleanupJobs() {
    await this.expireStaleBookings();
    await this.completePastBookings();
  }

  /**
   * Automatically cancels PENDING bookings that have not been paid
   * within 15 minutes. This frees up the slot for other customers.
   */
  async expireStaleBookings(cutoffMinutes = 15): Promise<number> {
    const cutoffTime = new Date(Date.now() - cutoffMinutes * 60 * 1000);

    try {
      const staleBookings = await this.prisma.booking.findMany({
        where: {
          status: BookingStatus.PENDING,
          createdAt: { lt: cutoffTime },
        },
        select: { id: true },
      });

      if (staleBookings.length === 0) return 0;

      const ids = staleBookings.map((b) => b.id);

      await this.prisma.$transaction([
        this.prisma.payment.updateMany({
          where: { bookingId: { in: ids }, status: PaymentStatus.PENDING },
          data: { status: PaymentStatus.FAILED },
        }),
        this.prisma.booking.updateMany({
          where: { id: { in: ids }, status: BookingStatus.PENDING },
          data: { status: BookingStatus.CANCELLED },
        }),
      ]);

      this.logger.log(
        `[Auto-Expire] Cancelled ${ids.length} stale PENDING booking(s) older than ${cutoffMinutes}m`,
      );
      return ids.length;
    } catch (err) {
      this.logger.error(
        `Failed to expire stale bookings: ${(err as Error).message}`,
      );
      return 0;
    }
  }

  /**
   * Automatically transitions CONFIRMED bookings to COMPLETED
   * once the booked slot time has elapsed.
   */
  async completePastBookings(): Promise<number> {
    const now = new Date();

    try {
      // Find confirmed bookings for dates on or before today
      const todayMidnightUtc = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
      );

      const candidates = await this.prisma.booking.findMany({
        where: {
          status: BookingStatus.CONFIRMED,
          date: { lte: todayMidnightUtc },
        },
        select: { id: true, date: true, endTime: true },
      });

      const toCompleteIds: string[] = [];

      for (const booking of candidates) {
        const slotEnd = new Date(booking.date);
        const [hour, minute] = booking.endTime.split(':').map(Number);
        slotEnd.setUTCHours(hour, minute || 0, 0, 0);

        if (slotEnd <= now) {
          toCompleteIds.push(booking.id);
        }
      }

      if (toCompleteIds.length === 0) return 0;

      await this.prisma.booking.updateMany({
        where: { id: { in: toCompleteIds } },
        data: { status: BookingStatus.COMPLETED },
      });

      this.logger.log(
        `[Auto-Complete] Marked ${toCompleteIds.length} past booking(s) as COMPLETED`,
      );
      return toCompleteIds.length;
    } catch (err) {
      this.logger.error(
        `Failed to complete past bookings: ${(err as Error).message}`,
      );
      return 0;
    }
  }
}
