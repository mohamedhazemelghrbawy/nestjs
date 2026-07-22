import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  Query,
} from '@nestjs/common';

import { S3Service } from '../../common/service/s3.service.js';
import { HUserDocument } from '../../DB/models/user.model.js';
import slugify from 'slugify';
import CategoryRepository from '../../DB/models/repository/category.repository.js';
import { Types } from 'mongoose';
import ProductRepository from '../../DB/models/repository/product.repository.js';
import { CreateProductDto } from './product.dto.js';
import BrandRepository from '../../DB/models/repository/brand.repository.js';
import { IdDto, QueryDto } from '../brand/brand.dto.js';
import SubCategoryRepository from '../../DB/models/repository/subCategory.repository.js';
import UserRepository from '../../DB/models/repository/user.repository.js';

@Injectable()
export class ProductService {
  constructor(
    private readonly productRepo: ProductRepository,
    private readonly categoryRepo: CategoryRepository,
    private readonly userRepo: UserRepository,
    private readonly brandRepo: BrandRepository,
    private readonly s3Service: S3Service,
    private readonly subCategoryRepo: SubCategoryRepository,
  ) {}

  async createProduct(
    body: CreateProductDto,
    files: {
      mainImage: Express.Multer.File[];
      subImages: Express.Multer.File[];
    },
    user: HUserDocument,
  ) {
    let {
      name,
      brandId,
      categoryId,
      subCategoryId,
      description,
      price,
      discount,
      stock,
    } = body;

    if (!(await this.categoryRepo.findOne({ filter: { _id: categoryId } }))) {
      throw new NotFoundException('category not exist');
    }

    if (!(await this.brandRepo.findOne({ filter: { _id: brandId } }))) {
      throw new NotFoundException('brand not exist');
    }

    const subCategory = await this.subCategoryRepo.findById(subCategoryId);

    if (!subCategory) {
      throw new NotFoundException('sub category not exist');
    }

    if (subCategory.categoryId.toString() !== categoryId.toString()) {
      throw new BadRequestException(
        'sub category does not belong to this category',
      );
    }

    price = price - price * ((discount || 0) / 100);

    const mainImage = await this.s3Service.uploadFile({
      file: files.mainImage[0],
      path: 'product/mainImage',
    });

    let subImages;

    if (files.subImages.length > 0) {
      subImages = await this.s3Service.uploadFiles({
        files: files.subImages,
        path: 'product/subImages',
      });
    }

    const product = await this.productRepo.create({
      name,
      brandId,
      categoryId,
      subCategoryId,
      mainImage,
      subImages,
      price,
      discount,
      stock,
      createdBy: user._id,
    });
    return product;
  }

  async updateProduct(
    id: Types.ObjectId,
    body: CreateProductDto,
    files: {
      mainImage: Express.Multer.File[];
      subImages: Express.Multer.File[];
    },
    user: HUserDocument,
  ) {
    let { name, description, price, discount, stock } = body;

    const product = await this.productRepo.findById(id);

    if (!product) {
      throw new NotFoundException('product not exist');
    }

    // if (!(await this.categoryRepo.findOne({ filter: { _id: categoryId } }))) {
    //   throw new NotFoundException('category not exist');
    // }

    // if (!(await this.brandRepo.findOne({ filter: { _id: brandId } }))) {
    //   throw new NotFoundException('brand not exist');
    // }

    if (price && discount) {
      price = price - price * (discount / 100);
    }
    if (discount) {
      price = product.price * (discount / 100);
    }
    if (price) {
      price = price * (product.discount / 100);
    }

    let mainImage;
    if (files.mainImage.length > 0) {
      mainImage = await this.s3Service.uploadFile({
        file: files.mainImage[0],
        path: 'product/mainImage',
      });
      await this.s3Service.deleteFile(product.mainImage);
    }

    let subImages;
    if (files.subImages.length > 0) {
      subImages = await this.s3Service.uploadFiles({
        files: files.subImages,
        path: 'product/subImages',
      });
      await this.s3Service.deleteFiles(product.subImages);
    }

    const updatedProduct = await this.productRepo.findOneAndUpdate({
      filter: { _id: id },
      update: {
        ...body,
        price,
        mainImage,
        subImages,
      },
    });
    return updatedProduct;
  }

  async addToWhishList(user: HUserDocument, id: Types.ObjectId) {
    const product = await this.productRepo.findOne({
      filter: { _id: id },
    });

    if (!product) {
      throw new NotFoundException('produt not found');
    }

    let isExist = false;
    const productExist = await this.userRepo.findOneAndUpdate({
      filter: {
        _id: user._id,
        whishList: { $in: [id] },
      },
      update: {
        $pull: {
          whishList: id,
        },
      },
    });

    if (!productExist) {
      await this.userRepo.findOneAndUpdate({
        filter: {
          _id: user._id,
        },
        update: {
          $addToSet: {
            whishList: id,
          },
        },
      });
      isExist = true;
    }

    return isExist == true
      ? { message: 'product added to whisList ' }
      : { message: 'product removed from whisList ' };
  }

  async softDeleteProduct(id: Types.ObjectId, user: HUserDocument) {
    const product = await this.productRepo.findOneAndUpdate({
      filter: {
        _id: id,
      },
      update: {
        deletedAt: new Date(),
        deletedBy: user._id,
        isDeleted: true,
      },
    });
    if (!product) {
      throw new NotFoundException('product not found or already deleted');
    }
    return product;
  }

  async hardDeleteProduct(id: Types.ObjectId, user: HUserDocument) {
    const product = await this.productRepo.findById(id);
    if (!product) {
      throw new NotFoundException('product not found or already deleted');
    }
    await this.s3Service.deleteFile(product.mainImage);

    await this.s3Service.deleteFiles(product.subImages);
    await this.productRepo.findOneAndDelete({
      filter: { _id: id },
    });
    return product;
  }

  async getAllProducts(query: QueryDto) {
    const { page, limit, search } = query;
    const data = await this.productRepo.paginate({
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
      populate: [
        {
          path: 'brandId',
        },
        {
          path: 'categoryId',
        },
        {
          path: 'subCategoryId',
        },
      ],
    });
    return data;
  }

  async getProduct(id: Types.ObjectId) {
    const product = await this.productRepo.findById(id);

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return product;
  }
}
