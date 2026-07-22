import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { CreateCategoryDto, QueryDto } from './category.dto.js';
import { S3Service } from '../../common/service/s3.service.js';
import { HUserDocument } from '../../DB/models/user.model.js';
import slugify from 'slugify';
import CategoryRepository from '../../DB/models/repository/category.repository.js';
import { Types } from 'mongoose';
import BrandRepository from '../../DB/models/repository/brand.repository.js';
import ProductRepository from '../../DB/models/repository/product.repository.js';

@Injectable()
export class CategoryService {
  constructor(
    private readonly brandRepo: BrandRepository,
    private readonly productRepo: ProductRepository,
    private readonly categoryRepo: CategoryRepository,
    private readonly s3Service: S3Service,
  ) {}

  async createCategory(
    body: CreateCategoryDto,
    file: Express.Multer.File,
    user: HUserDocument,
  ) {
    const { name, brands } = body;
    console.log(brands);
    console.log(typeof brands);
    if (await this.categoryRepo.findOne({ filter: { name } })) {
      throw new ConflictException('name already exist');
    }
    const brandsArray = Array.isArray(brands) ? brands : [brands];

    const strictIds = [...new Set(brandsArray)].map((id) => {
      if (!Types.ObjectId.isValid(id)) {
        throw new BadRequestException(`Invalid brand id: ${id}`);
      }

      return new Types.ObjectId(id);
    });

    if (
      brands &&
      (await this.brandRepo.find({ filter: { _id: { $in: strictIds } } }))
        .length != strictIds.length
    ) {
      throw new NotFoundException('some id not found');
    }

    const image = await this.s3Service.uploadFile({
      file,
      path: 'category',
    });

    const category = await this.categoryRepo.create({
      name,
      brands: strictIds,
      image,
      createdBy: user._id,
    });
    return category;
  }

  async updateCategory(
    id: Types.ObjectId,
    body: CreateCategoryDto,
    file: Express.Multer.File,
    user: HUserDocument,
  ) {
    const { name, brands } = body;

    const category = await this.categoryRepo.findById(id);

    if (!category) {
      throw new NotFoundException('category not exist');
    }

    if (
      name &&
      (await this.categoryRepo.findOne({
        filter: {
          name,
          _id: { $ne: id },
        },
      }))
    ) {
      throw new ConflictException('name already exist');
    }

    let strictIds: Types.ObjectId[] | undefined;

    if (brands) {
      strictIds = ([...new Set(brands)] as any).map((id) =>
        Types.ObjectId.createFromHexString(id),
      );

      if (
        (
          await this.brandRepo.find({
            filter: { _id: { $in: strictIds } },
          })
        ).length !== strictIds?.length
      ) {
        throw new NotFoundException('some id not found');
      }
    }

    let image;

    if (file) {
      image = await this.s3Service.uploadFile({
        file,
        path: 'category/image',
      });

      await this.s3Service.deleteFile(category.image);
    }

    const updatedCategory = await this.categoryRepo.findOneAndUpdate({
      filter: { _id: id },
      update: {
        ...(name && { name }),
        ...(strictIds && { brands: strictIds }),
        ...(image && { image }),
      },
    });

    return updatedCategory;
  }

  async softDeleteCategory(id: Types.ObjectId, user: HUserDocument) {
    const category = await this.categoryRepo.findOneAndUpdate({
      filter: {
        _id: id,
      },
      update: {
        deletedAt: new Date(),
        deletedBy: user._id,
        isDeleted: true,
      },
    });
    if (!category) {
      throw new NotFoundException('category not found or already deleted');
    }
    return { message: 'deleted done' };
  }

  async hardDeleteCategory(id: Types.ObjectId, user: HUserDocument) {
    const category = await this.categoryRepo.findById(id);
    if (!category) {
      throw new NotFoundException('category not found or already deleted');
    }

    await this.productRepo.deleteMany({
      filter: {
        categoryId: id,
      },
    });

    await this.categoryRepo.findOneAndDelete({
      filter: { _id: id },
    });
    return { message: 'deleted done' };
  }

  async getAllCategories(query: QueryDto) {
    const { page, limit, search } = query;
    const data = await this.categoryRepo.paginate({
      page,
      limit,
      search: {
        isDeleted: false,
        ...(search && {
          $or: [
            { name: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
          ],
        }),
      },
    });
    return data;
  }

  async getCategory(id: Types.ObjectId) {
    const category = await this.categoryRepo.findById(id);

    if (!category) {
      throw new NotFoundException('category not found');
    }

    return category;
  }
}
