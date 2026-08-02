import {
  BadGatewayException,
  BadRequestException,
  ConflictException,
  ForbiddenException,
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
import {
  CreateProductDto,
  UpdateProductDto,
  UpdateStockDto,
} from './product.dto.js';
import BrandRepository from '../../DB/models/repository/brand.repository.js';
import { IdDto, QueryDto } from '../brand/brand.dto.js';
import SubCategoryRepository from '../../DB/models/repository/subCategory.repository.js';
import UserRepository from '../../DB/models/repository/user.repository.js';
import { RoleEnum } from '../../common/enum/user.enum.js';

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
  private calculateFinalPrice(price: number, discount = 0) {
    return price - price * (discount / 100);
  }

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

    const finalPrice = this.calculateFinalPrice(price, discount);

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
      description,
      categoryId,
      subCategoryId,
      mainImage,
      subImages,
      price,
      discount,
      finalPrice,
      stock,
      createdBy: user._id,
    });
    return product;
  }

  async updateProduct(
    id: Types.ObjectId,
    body: UpdateProductDto,
    files: {
      mainImage: Express.Multer.File[];
      subImages: Express.Multer.File[];
    },
    user: HUserDocument,
  ) {
    const product = await this.productRepo.findOne({
      filter: {
        _id: id,
        isDeleted: false,
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const categoryId = body.categoryId ?? product.categoryId;
    const brandId = body.brandId ?? product.brandId;
    const subCategoryId = body.subCategoryId ?? product.subCategoryId;

    if (
      user.role !== RoleEnum.admin &&
      product.createdBy.toString() !== user._id.toString()
    ) {
      throw new ForbiddenException('You are not authorized');
    }

    const newPrice = body.price ?? product.price;
    const newDiscount = body.discount ?? product.discount ?? 0;

    const finalPrice = this.calculateFinalPrice(newPrice, newDiscount);

    let mainImage = product.mainImage;

    if (files.mainImage?.length) {
      mainImage = await this.s3Service.uploadFile({
        file: files.mainImage[0],
        path: 'product/mainImage',
      });

      await this.s3Service.deleteFile(product.mainImage);
    }

    let subImages = product.subImages;

    if (files.subImages?.length) {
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
        finalPrice,
        categoryId,
        subCategoryId,
        brandId,
        mainImage,
        subImages,
        updatedBy: user._id,
      },
    });

    return updatedProduct;
  }

  async addStock(
    id: Types.ObjectId,
    body: UpdateStockDto,
    user: HUserDocument,
  ) {
    let { quantity } = body;

    const product = await this.productRepo.findOne({
      filter: {
        _id: id,
        isDeleted: false,
      },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (
      user.role !== RoleEnum.admin &&
      product.createdBy.toString() !== user._id.toString()
    ) {
      throw new ForbiddenException('You are not authorized');
    }

    // const newStock = product.stock + quantity;

    const updatedProduct = await this.productRepo.findOneAndUpdate({
      filter: { _id: id },
      update: {
        $inc: {
          stock: quantity,
        },
      },
    });

    return {
      message: 'Stock updated successfully',
      added: quantity,
      currentStock: product.stock + quantity,
    };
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

  async toggleProduct(id: Types.ObjectId, user: HUserDocument) {
    const product = await this.productRepo.findById(id);

    if (!product || product.isDeleted) {
      throw new NotFoundException('Product not found');
    }

    if (
      user.role !== RoleEnum.admin &&
      product.createdBy.toString() !== user._id.toString()
    ) {
      throw new ForbiddenException('You are not authorized');
    }

    const updatedProduct = await this.productRepo.findOneAndUpdate({
      filter: {
        _id: id,
        isDeleted: false,
      },
      update: {
        isActive: !product.isActive,
        updatedBy: user._id,
      },
    });

    return {
      message: `Product ${updatedProduct?.isActive ? 'activated' : 'deactivated'} successfully`,
      product: updatedProduct,
    };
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
      // populate: [
      //   {
      //     path: 'brandId',
      //   },
      //   {
      //     path: 'categoryId',
      //   },
      //   {
      //     path: 'subCategoryId',
      //   },
      // ],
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

  async getProductsByBrand(brandId: Types.ObjectId, query: QueryDto) {
    const { page = 1, limit = 4 } = query;

    const brand = await this.brandRepo.findById(brandId);

    if (!brand) {
      throw new NotFoundException('brand not found');
    }

    const productsWithBrand = await this.productRepo.paginate({
      page,
      limit,
      search: {
        brandId,
        isDeleted: false,
        isActive: true,
      },
      populate: [
        { path: 'brandId' },
        { path: 'categoryId' },
        { path: 'subCategoryId' },
      ],
    });

    return productsWithBrand;
  }

  async getProductsByCategory(categoryId: Types.ObjectId, query: QueryDto) {
    const { page = 1, limit = 4 } = query;

    const category = await this.categoryRepo.findById(categoryId);

    if (!category) {
      throw new NotFoundException('category not found');
    }

    const productsWithCategory = await this.productRepo.paginate({
      page,
      limit,
      search: {
        categoryId,
        isDeleted: false,
        isActive: true,
      },
      populate: [
        { path: 'brandId' },
        { path: 'categoryId' },
        { path: 'subCategoryId' },
      ],
    });

    return productsWithCategory;
  }

  async getProductsBySubCategory(
    subCategoryId: Types.ObjectId,
    query: QueryDto,
  ) {
    const { page = 1, limit = 4 } = query;

    const subCategory = await this.subCategoryRepo.findById(subCategoryId);

    if (!subCategory) {
      throw new NotFoundException('subCategory not found');
    }

    const productsWithSubCategory = await this.productRepo.paginate({
      page,
      limit,
      search: {
        subCategoryId,
        isDeleted: false,
        isActive: true,
      },
      populate: [
        { path: 'brandId' },
        { path: 'categoryId' },
        { path: 'subCategoryId' },
      ],
    });

    return productsWithSubCategory;
  }

  async getRelatedProducts(id: Types.ObjectId, query: QueryDto) {
    const { page = 1, limit = 4 } = query;

    const product = await this.productRepo.findById(id);

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const relatedProducts = await this.productRepo.paginate({
      page,
      limit,
      search: {
        _id: { $ne: id },
        categoryId: product.categoryId,
        subCategoryId: product.subCategoryId,
        isDeleted: false,
        isActive: true,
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

    return relatedProducts;
  }
}
