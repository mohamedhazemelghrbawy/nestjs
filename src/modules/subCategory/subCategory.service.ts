import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { S3Service } from '../../common/service/s3.service.js';
import { HUserDocument } from '../../DB/models/user.model.js';
import { Types } from 'mongoose';

import CategoryRepository from '../../DB/models/repository/category.repository.js';
import ProductRepository from '../../DB/models/repository/product.repository.js';
import SubCategoryRepository from '../../DB/models/repository/subCategory.repository.js';
import { CreateSubCategoryDto, QueryDto } from './subCategory.dto.js';

@Injectable()
export class SubCategoryService {
  constructor(
    private readonly categoryRepo: CategoryRepository,
    private readonly productRepo: ProductRepository,
    private readonly subCategoryRepo: SubCategoryRepository,
    private readonly s3Service: S3Service,
  ) {}

  async createSubCategory(
    body: CreateSubCategoryDto,
    file: Express.Multer.File,
    user: HUserDocument,
  ) {
    const { name, categoryId } = body;

    if (await this.subCategoryRepo.findOne({ filter: { name } })) {
      throw new ConflictException('name already exist');
    }

    if (!(await this.categoryRepo.findById(categoryId))) {
      throw new NotFoundException('category not found');
    }

    const image = await this.s3Service.uploadFile({
      file,
      path: 'sub-category',
    });

    const subCategory = await this.subCategoryRepo.create({
      name,
      categoryId,
      image,
      createdBy: user._id,
    });

    return subCategory;
  }

  async updateSubCategory(
    id: Types.ObjectId,
    body: CreateSubCategoryDto,
    file: Express.Multer.File,
    user: HUserDocument,
  ) {
    const { name, categoryId } = body;

    const subCategory = await this.subCategoryRepo.findById(id);

    if (!subCategory) {
      throw new NotFoundException('sub category not exist');
    }

    if (
      name &&
      (await this.subCategoryRepo.findOne({
        filter: {
          name,
          _id: { $ne: id },
        },
      }))
    ) {
      throw new ConflictException('name already exist');
    }

    if (categoryId && !(await this.categoryRepo.findById(categoryId))) {
      throw new NotFoundException('category not found');
    }

    let image;

    if (file) {
      image = await this.s3Service.uploadFile({
        file,
        path: 'sub-category',
      });

      await this.s3Service.deleteFile(subCategory.image);
    }

    const updatedSubCategory = await this.subCategoryRepo.findOneAndUpdate({
      filter: { _id: id },
      update: {
        ...(name && { name }),
        ...(categoryId && { categoryId }),
        ...(image && { image }),
        updatedBy: user._id,
      },
    });

    return updatedSubCategory;
  }

  async softDeleteSubCategory(id: Types.ObjectId, user: HUserDocument) {
    const subCategory = await this.subCategoryRepo.findOneAndUpdate({
      filter: {
        _id: id,
      },
      update: {
        deletedAt: new Date(),
        deletedBy: user._id,
        isDeleted: true,
      },
    });

    if (!subCategory) {
      throw new NotFoundException('sub category not found or already deleted');
    }

    return { message: 'deleted done' };
  }

  async hardDeleteSubCategory(id: Types.ObjectId, user: HUserDocument) {
    const subCategory = await this.subCategoryRepo.findById(id);

    if (!subCategory) {
      throw new NotFoundException('sub category not found or already deleted');
    }

    await this.productRepo.deleteMany({
      filter: {
        subCategoryId: id,
      },
    });

    await this.s3Service.deleteFile(subCategory.image);

    await this.subCategoryRepo.findOneAndDelete({
      filter: {
        _id: id,
      },
    });

    return { message: 'deleted done' };
  }

  async getAllSubCategories(query: QueryDto) {
    const { page, limit, search } = query;

    return await this.subCategoryRepo.paginate({
      page,
      limit,
      populate: [
        {
          path: 'categoryId',
        },
      ],
      search: {
        isDeleted: false,
        ...(search && {
          $or: [{ name: { $regex: search, $options: 'i' } }],
        }),
      },
    });
  }

  async getSubCategory(id: Types.ObjectId) {
    const subCategory = await this.subCategoryRepo.findOne({
      filter: {
        _id: id,
        isDeleted: false,
      },
      populate: [
        {
          path: 'categoryId',
        },
      ],
    });

    if (!subCategory) {
      throw new NotFoundException('sub category not found');
    }

    return subCategory;
  }
}
