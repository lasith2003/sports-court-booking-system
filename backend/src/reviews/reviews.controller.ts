import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Reviews')
@Controller()
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  // ── POST /courts/:courtId/reviews ─────────────────────────────
  @Post('courts/:courtId/reviews')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.CUSTOMER)
  @ApiBearerAuth()
  @ApiOperation({
    summary: '[CUSTOMER] Submit or update a review for a court',
    description:
      'Verified booking requirement: Customer must have at least one CONFIRMED or COMPLETED booking for this court.',
  })
  @ApiResponse({ status: 201, description: 'Review submitted' })
  @ApiResponse({ status: 403, description: 'Must have booked this court to review' })
  @ApiResponse({ status: 404, description: 'Court not found' })
  create(
    @Param('courtId') courtId: string,
    @Body() dto: CreateReviewDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.reviewsService.create(courtId, user.id, dto);
  }

  // ── GET /courts/:courtId/reviews ──────────────────────────────
  @Get('courts/:courtId/reviews')
  @ApiOperation({
    summary: 'Get all reviews and average rating for a court (public)',
  })
  @ApiResponse({ status: 200, description: 'Reviews list with aggregate rating' })
  @ApiResponse({ status: 404, description: 'Court not found' })
  findByCourt(@Param('courtId') courtId: string) {
    return this.reviewsService.findByCourt(courtId);
  }

  // ── DELETE /reviews/:id ───────────────────────────────────────
  @Delete('reviews/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a review (Author or Admin)' })
  @ApiResponse({ status: 200, description: 'Review deleted' })
  @ApiResponse({ status: 403, description: 'Forbidden — not review author' })
  @ApiResponse({ status: 404, description: 'Review not found' })
  remove(
    @Param('id') id: string,
    @CurrentUser() user: { id: string; role: Role },
  ) {
    return this.reviewsService.remove(id, user.id, user.role);
  }
}
