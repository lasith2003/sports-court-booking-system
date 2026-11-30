import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { ReviewsService } from './reviews.service';
import { PrismaService } from '../prisma/prisma.service';
import { BookingStatus, Role } from '@prisma/client';

describe('ReviewsService', () => {
  let service: ReviewsService;
  let prisma: any;

  const COURT_ID = 'court-123';
  const CUSTOMER_ID = 'customer-123';
  const OTHER_USER_ID = 'customer-456';
  const REVIEW_ID = 'review-123';

  const mockCourt = {
    id: COURT_ID,
    name: 'Badminton Court 1',
  };

  const mockReview = {
    id: REVIEW_ID,
    courtId: COURT_ID,
    customerId: CUSTOMER_ID,
    rating: 5,
    comment: 'Great court!',
    createdAt: new Date(),
    customer: { id: CUSTOMER_ID, name: 'Alice' },
  };

  beforeEach(async () => {
    prisma = {
      court: {
        findUnique: jest.fn(),
      },
      booking: {
        findFirst: jest.fn(),
      },
      review: {
        findFirst: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReviewsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<ReviewsService>(ReviewsService);
  });

  describe('create()', () => {
    it('should throw 404 if court does not exist', async () => {
      prisma.court.findUnique.mockResolvedValue(null);

      await expect(
        service.create(COURT_ID, CUSTOMER_ID, { rating: 5, comment: 'Nice' }),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw 403 if customer has no confirmed or completed bookings', async () => {
      prisma.court.findUnique.mockResolvedValue(mockCourt);
      prisma.booking.findFirst.mockResolvedValue(null);

      await expect(
        service.create(COURT_ID, CUSTOMER_ID, { rating: 5, comment: 'Nice' }),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should create a review when customer has a valid booking', async () => {
      prisma.court.findUnique.mockResolvedValue(mockCourt);
      prisma.booking.findFirst.mockResolvedValue({
        id: 'b-1',
        status: BookingStatus.CONFIRMED,
      });
      prisma.review.findFirst.mockResolvedValue(null); // No previous review
      prisma.review.create.mockResolvedValue(mockReview);

      const result = await service.create(COURT_ID, CUSTOMER_ID, {
        rating: 5,
        comment: 'Great court!',
      });

      expect(prisma.review.create).toHaveBeenCalled();
      expect(result).toEqual(mockReview);
    });

    it('should update existing review if customer already reviewed the court', async () => {
      prisma.court.findUnique.mockResolvedValue(mockCourt);
      prisma.booking.findFirst.mockResolvedValue({
        id: 'b-1',
        status: BookingStatus.COMPLETED,
      });
      prisma.review.findFirst.mockResolvedValue(mockReview);
      prisma.review.update.mockResolvedValue({
        ...mockReview,
        rating: 4,
        comment: 'Updated review',
      });

      const result = await service.create(COURT_ID, CUSTOMER_ID, {
        rating: 4,
        comment: 'Updated review',
      });

      expect(prisma.review.update).toHaveBeenCalled();
      expect(result.rating).toBe(4);
    });
  });

  describe('findByCourt()', () => {
    it('should return aggregated rating stats and reviews list', async () => {
      prisma.court.findUnique.mockResolvedValue(mockCourt);
      prisma.review.findMany.mockResolvedValue([
        { ...mockReview, rating: 5 },
        { ...mockReview, id: 'r2', rating: 4 },
      ]);

      const result = await service.findByCourt(COURT_ID);

      expect(result.totalReviews).toBe(2);
      expect(result.averageRating).toBe(4.5);
      expect(result.reviews).toHaveLength(2);
    });

    it('should return averageRating 0 if no reviews exist', async () => {
      prisma.court.findUnique.mockResolvedValue(mockCourt);
      prisma.review.findMany.mockResolvedValue([]);

      const result = await service.findByCourt(COURT_ID);

      expect(result.totalReviews).toBe(0);
      expect(result.averageRating).toBe(0);
      expect(result.reviews).toEqual([]);
    });

    it('should throw 404 if court does not exist', async () => {
      prisma.court.findUnique.mockResolvedValue(null);

      await expect(service.findByCourt(COURT_ID)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('remove()', () => {
    it('should allow author to delete own review', async () => {
      prisma.review.findUnique.mockResolvedValue(mockReview);
      prisma.review.delete.mockResolvedValue(mockReview);

      const result = await service.remove(REVIEW_ID, CUSTOMER_ID, Role.CUSTOMER);
      expect(prisma.review.delete).toHaveBeenCalledWith({ where: { id: REVIEW_ID } });
      expect(result.message).toContain('deleted successfully');
    });

    it('should allow admin to delete any review', async () => {
      prisma.review.findUnique.mockResolvedValue(mockReview);
      prisma.review.delete.mockResolvedValue(mockReview);

      const result = await service.remove(REVIEW_ID, 'admin-id', Role.ADMIN);
      expect(prisma.review.delete).toHaveBeenCalledWith({ where: { id: REVIEW_ID } });
      expect(result.message).toContain('deleted successfully');
    });

    it('should throw 403 if another customer tries to delete the review', async () => {
      prisma.review.findUnique.mockResolvedValue(mockReview);

      await expect(
        service.remove(REVIEW_ID, OTHER_USER_ID, Role.CUSTOMER),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw 404 if review does not exist', async () => {
      prisma.review.findUnique.mockResolvedValue(null);

      await expect(
        service.remove(REVIEW_ID, CUSTOMER_ID, Role.CUSTOMER),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
