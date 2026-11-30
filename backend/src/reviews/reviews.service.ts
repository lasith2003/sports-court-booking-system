import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { BookingStatus, Role } from '@prisma/client';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Submit or update a review for a court.
   * Requirement: Customer must have at least one CONFIRMED or COMPLETED booking for this court.
   */
  async create(courtId: string, customerId: string, dto: CreateReviewDto) {
    // 1. Verify court exists
    const court = await this.prisma.court.findUnique({
      where: { id: courtId },
    });
    if (!court) {
      throw new NotFoundException(`Court ${courtId} not found`);
    }

    // 2. Verify verified customer booking (prevent fake reviews)
    const hasBooking = await this.prisma.booking.findFirst({
      where: {
        courtId,
        customerId,
        status: { in: [BookingStatus.CONFIRMED, BookingStatus.COMPLETED] },
      },
    });

    if (!hasBooking) {
      throw new ForbiddenException(
        'You can only review courts that you have booked and played at.',
      );
    }

    // 3. Upsert review (update if customer already reviewed this court)
    const existingReview = await this.prisma.review.findFirst({
      where: { courtId, customerId },
    });

    if (existingReview) {
      return this.prisma.review.update({
        where: { id: existingReview.id },
        data: {
          rating: dto.rating,
          comment: dto.comment ?? null,
        },
        include: {
          customer: { select: { id: true, name: true } },
        },
      });
    }

    return this.prisma.review.create({
      data: {
        courtId,
        customerId,
        rating: dto.rating,
        comment: dto.comment,
      },
      include: {
        customer: { select: { id: true, name: true } },
      },
    });
  }

  /**
   * Get all reviews and aggregated rating stats for a court (public).
   */
  async findByCourt(courtId: string) {
    const court = await this.prisma.court.findUnique({
      where: { id: courtId },
    });
    if (!court) {
      throw new NotFoundException(`Court ${courtId} not found`);
    }

    const reviews = await this.prisma.review.findMany({
      where: { courtId },
      include: {
        customer: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const totalReviews = reviews.length;
    const averageRating =
      totalReviews > 0
        ? Number(
            (
              reviews.reduce((acc, r) => acc + r.rating, 0) / totalReviews
            ).toFixed(1),
          )
        : 0;

    return {
      courtId,
      averageRating,
      totalReviews,
      reviews,
    };
  }

  /**
   * Delete a review. Can be deleted by the review author or platform Admin.
   */
  async remove(id: string, userId: string, userRole: Role) {
    const review = await this.prisma.review.findUnique({
      where: { id },
    });
    if (!review) {
      throw new NotFoundException(`Review ${id} not found`);
    }

    if (review.customerId !== userId && userRole !== Role.ADMIN) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    await this.prisma.review.delete({
      where: { id },
    });

    return { message: 'Review deleted successfully', id };
  }
}
