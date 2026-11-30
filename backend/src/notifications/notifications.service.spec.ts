import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { NotificationsService } from './notifications.service';
import { PrismaService } from '../prisma/prisma.service';

describe('NotificationsService', () => {
  let service: NotificationsService;
  let prisma: any;

  const mockPrisma = {
    notification: {
      create: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
      updateMany: jest.fn(),
    },
  };

  const mockConfig = {
    get: jest.fn().mockImplementation((key: string, defaultValue: any) => defaultValue),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationsService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: ConfigService, useValue: mockConfig },
      ],
    }).compile();

    service = module.get<NotificationsService>(NotificationsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe('createInApp()', () => {
    it('should create an in-app notification', async () => {
      const payload = {
        userId: 'user-1',
        title: 'Booking Confirmed',
        message: 'Your booking has been confirmed',
        type: 'BOOKING_CONFIRMED',
        link: '/bookings',
      };

      prisma.notification.create.mockResolvedValue({ id: 'notif-1', ...payload, isRead: false });

      const res = await service.createInApp(payload);
      expect(prisma.notification.create).toHaveBeenCalledWith({
        data: payload,
      });
      expect(res).toEqual(expect.objectContaining({ id: 'notif-1' }));
    });
  });

  describe('findMyNotifications()', () => {
    it('should return notifications list and unread count', async () => {
      const mockList = [
        { id: 'notif-1', title: 'Confirmed', isRead: false },
        { id: 'notif-2', title: 'Cancelled', isRead: true },
      ];
      prisma.notification.findMany.mockResolvedValue(mockList);
      prisma.notification.count.mockResolvedValue(1);

      const res = await service.findMyNotifications('user-1');
      expect(prisma.notification.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        orderBy: { createdAt: 'desc' },
        take: 20,
      });
      expect(prisma.notification.count).toHaveBeenCalledWith({
        where: { userId: 'user-1', isRead: false },
      });
      expect(res).toEqual({
        unreadCount: 1,
        notifications: mockList,
      });
    });
  });

  describe('markAsRead()', () => {
    it('should mark a specific notification as read for user', async () => {
      prisma.notification.updateMany.mockResolvedValue({ count: 1 });

      const res = await service.markAsRead('notif-1', 'user-1');
      expect(prisma.notification.updateMany).toHaveBeenCalledWith({
        where: { id: 'notif-1', userId: 'user-1' },
        data: { isRead: true },
      });
      expect(res).toEqual({ success: true });
    });
  });

  describe('markAllAsRead()', () => {
    it('should mark all unread notifications as read for user', async () => {
      prisma.notification.updateMany.mockResolvedValue({ count: 3 });

      const res = await service.markAllAsRead('user-1');
      expect(prisma.notification.updateMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', isRead: false },
        data: { isRead: true },
      });
      expect(res).toEqual({ success: true });
    });
  });
});
