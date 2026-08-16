import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateListingDto, UpdateListingDto, BlockDateDto } from './dto';
import { Listing, UserRole, Prisma, BlockedDate } from '@prisma/client';

@Injectable()
export class ListingsService {
  constructor(private prisma: PrismaService) {}

  async create(createListingDto: CreateListingDto, userId: string, files?: Array<Express.Multer.File>): Promise<Listing> {
    const { title, description, price, locationId, type, displayCategory, buildingId, roomId, features, cleaningFee, serviceFee } = createListingDto;
    
    if (type === 'ROOM' && !buildingId) {
      throw new BadRequestException('Building ID is required when listing type is ROOM.');
    }

    if (type === 'BUILDING' && roomId) {
      throw new ForbiddenException('A building listing cannot be associated with a specific room ID.');
    }

    let imagePaths: string[] = [];
    if (files && files.length > 0) {
      imagePaths = files.map(file => `/uploads/listings/${file.filename}`);
    }
    const primaryImageUrl = imagePaths.length > 0 ? imagePaths[0] : undefined;

    const parsedPrice = parseFloat(String(price));
    const parsedCleaningFee = parseFloat(String(cleaningFee));
    const parsedServiceFee = parseFloat(String(serviceFee));

    return this.prisma.listing.create({
      data: {
        title,
        description,
        price: !isNaN(parsedPrice) ? parsedPrice : 0,
        locationId,
        type,
        ownerId: userId,
        buildingId: type === 'BUILDING' || type === 'ROOM' ? buildingId : null,
        roomId: type === 'ROOM' ? roomId : null,
        imageUrl: primaryImageUrl,
        images: imagePaths,
        features: features ? features.split(',').map(f => f.trim()).filter(f => f) : [],
        displayCategory,
        cleaningFee: !isNaN(parsedCleaningFee) ? parsedCleaningFee : 0,
        serviceFee: !isNaN(parsedServiceFee) ? parsedServiceFee : 0,
      },
    });
  }

  async findAll(filters: { ownerId?: string; searchTerm?: string; [key: string]: any }): Promise<Listing[]> {
    const whereClause: any = {};

    if (filters.ownerId) {
      whereClause.ownerId = filters.ownerId;
    } else {
      // For public queries (e.g., home page), only return ACTIVE listings
      whereClause.status = 'ACTIVE';
    }

    if (filters.searchTerm) {
      const searchTerm = filters.searchTerm;
      whereClause.OR = [
        { title: { contains: searchTerm, mode: 'insensitive' } },
        { description: { contains: searchTerm, mode: 'insensitive' } },
        { locationId: { contains: searchTerm, mode: 'insensitive' } },
        { displayCategory: { contains: searchTerm, mode: 'insensitive' } },
      ];
    }

    return this.prisma.listing.findMany({
        where: whereClause,
        include: { owner: { select: { id: true, name: true, email: true, avatarUrl: true } } }
    });
  }

  async findOne(id: string): Promise<Listing | null> {
    const listing = await this.prisma.listing.findUnique({
      where: { id },
      include: {
        owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
        reviews: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatarUrl: true,
              },
            },
          },
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });
    if (!listing) {
      throw new NotFoundException(`Listing with ID "${id}" not found`);
    }
    return listing;
  }

  async update(id: string, updateListingDto: UpdateListingDto, userId: string, userRole: UserRole, files?: Array<Express.Multer.File>): Promise<Listing> {
    const listing = await this.prisma.listing.findUnique({ where: { id } });

    if (!listing) {
      throw new NotFoundException(`Listing with ID "${id}" not found`);
    }

    if (listing.ownerId !== userId && userRole !== UserRole.MANAGER) {
      throw new ForbiddenException('You are not authorized to update this listing');
    }

    const dataForPrismaUpdate: Prisma.ListingUpdateInput = {};
    const { title, description, price, locationId, type, displayCategory, buildingId, roomId, features, cleaningFee, serviceFee } = updateListingDto;

    if (title !== undefined) dataForPrismaUpdate.title = title;
    if (description !== undefined) dataForPrismaUpdate.description = description;
    if (locationId !== undefined) dataForPrismaUpdate.locationId = locationId;
    if (type !== undefined) dataForPrismaUpdate.type = type;

    if (displayCategory !== undefined) dataForPrismaUpdate.displayCategory = displayCategory;

    if (features !== undefined) {
      const featuresArray = typeof features === 'string' 
        ? features.split(',').map(f => f.trim()).filter(f => f) 
        : [];
      dataForPrismaUpdate.features = { set: featuresArray };
    }
    if (cleaningFee !== undefined) {
      const numericFee = parseFloat(String(cleaningFee));
      dataForPrismaUpdate.cleaningFee = !isNaN(numericFee) ? numericFee : 0;
    }
    if (serviceFee !== undefined) {
      const numericFee = parseFloat(String(serviceFee));
      dataForPrismaUpdate.serviceFee = !isNaN(numericFee) ? numericFee : 0;
    }

    if (buildingId !== undefined) {
      dataForPrismaUpdate.buildingId = buildingId || null;
    }
    if (roomId !== undefined) {
      dataForPrismaUpdate.roomId = roomId || null;
    }

    if (price !== undefined) {
      const numericPrice = parseFloat(String(price));
      if (!isNaN(numericPrice)) {
        dataForPrismaUpdate.price = numericPrice;
      }
    }

    if (files && files.length > 0) {
      const newImagePaths = files.map(file => `/uploads/listings/${file.filename}`);
      dataForPrismaUpdate.images = { set: newImagePaths };
      dataForPrismaUpdate.imageUrl = newImagePaths[0]; 
    }

    if (Object.keys(dataForPrismaUpdate).length === 0 && (!files || files.length === 0)) {
      return listing;
    }

    return this.prisma.listing.update({
      where: { id },
      data: dataForPrismaUpdate,
    });
  }

  async remove(id: string, userId: string, userRole: UserRole): Promise<Listing> {
    const listing = await this.prisma.listing.findUnique({ where: { id } });

    if (!listing) {
      throw new NotFoundException(`Listing with ID "${id}" not found`);
    }

    if (listing.ownerId !== userId && userRole !== UserRole.MANAGER) {
      throw new ForbiddenException('You are not authorized to delete this listing');
    }

    return this.prisma.listing.delete({ where: { id } });
  }

  async checkAvailability(listingId: string, startDate: Date, endDate: Date): Promise<boolean> {
    const bookings = await this.prisma.booking.findMany({
      where: {
        listingId,
        status: { in: ['PENDING', 'CONFIRMED'] },
        OR: [
          {
            startDate: { lte: endDate }, 
            endDate: { gte: startDate },
          },
        ],
      },
    });
    return bookings.length === 0;
  }

  async getBookingSummary(listingId: string, userId: string, userRole: UserRole): Promise<any[]> {
    const listing = await this.prisma.listing.findUnique({
      where: { id: listingId },
    });

    if (!listing) {
      throw new NotFoundException(`Listing with ID "${listingId}" not found`);
    }

    if (listing.ownerId !== userId && userRole !== UserRole.MANAGER) {
      throw new ForbiddenException('You are not authorized to view booking summaries for this listing');
    }

    const bookings = await this.prisma.booking.findMany({
      where: {
        listingId: listingId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        startDate: 'asc',
      },
    });

    return bookings.map(booking => ({
      id: booking.id,
      guestName: booking.user?.name || 'N/A',
      checkInDate: booking.startDate.toISOString(),
      checkOutDate: booking.endDate.toISOString(),
      totalPrice: booking.totalPrice,
      status: booking.status.toString(),
    }));
  }

  async blockDates(listingId: string, blockDateDto: BlockDateDto, userId: string, userRole: UserRole): Promise<{ message: string; count: number }> {
    const listing = await this.prisma.listing.findUnique({
      where: { id: listingId },
    });

    if (!listing) {
      throw new NotFoundException(`Listing with ID "${listingId}" not found`);
    }

    if (listing.ownerId !== userId && userRole !== UserRole.MANAGER) {
      throw new ForbiddenException('You are not authorized to block dates for this listing');
    }

    const datesToBlock: Date[] = [];
    if (blockDateDto.dates.length === 1) {
      datesToBlock.push(new Date(blockDateDto.dates[0]));
    } else if (blockDateDto.dates.length === 2) {
      const currentDate = new Date(blockDateDto.dates[0]);
      const endDate = new Date(blockDateDto.dates[1]);
      if (currentDate > endDate) {
        throw new BadRequestException('Start date cannot be after end date for a range.');
      }
      while (currentDate <= endDate) {
        datesToBlock.push(new Date(currentDate));
        currentDate.setDate(currentDate.getDate() + 1);
      }
    } else {
      throw new BadRequestException('Invalid dates provided. Expecting a single date or a start and end date for a range.');
    }

    if (datesToBlock.length === 0) {
        throw new BadRequestException('No valid dates to block.');
    }

    const createdBlockedDates = [];
    for (const date of datesToBlock) {
        // Normalize date to midnight UTC to avoid timezone issues and ensure uniqueness for the day
        const normalizedDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
        try {
            const blocked = await this.prisma.blockedDate.create({
                data: {
                listingId: listingId,
                date: normalizedDate, 
                },
            });
            createdBlockedDates.push(blocked);
        } catch (e) {
            if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
                // Unique constraint violation (date already blocked), skip or log
            } else {
                throw e;
            }
        }
    }

    return { message: `${createdBlockedDates.length} date(s) blocked successfully.`, count: createdBlockedDates.length };
  }

  async getBlockedDates(listingId: string): Promise<BlockedDate[]> {
    return this.prisma.blockedDate.findMany({
      where: { listingId },
      orderBy: { date: 'asc' },
    });
  }
}