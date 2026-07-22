import {
  BadGatewayException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import BrandRepository from '../../DB/models/repository/brand.repository.js';
import { CreatUserDto } from '../users/dto/createUser.dto.js';
import {
  CreateBrandDto,
  IdDto,
  QueryDto,
  UpdateBrandDto,
} from './brand.dto.js';
import { S3Service } from '../../common/service/s3.service.js';
import { HUserDocument } from '../../DB/models/user.model.js';
import slugify from 'slugify';

@Injectable()
export class BrandService {
  constructor(
    private readonly brandRepo: BrandRepository,
    private readonly s3Service: S3Service,
  ) {}

  async createBrand(
    body: CreateBrandDto,
    file: Express.Multer.File,
    user: HUserDocument,
  ) {
    const { name, slogan } = body;

    if (await this.brandRepo.findOne({ filter: { name } })) {
      throw new BadGatewayException('Name already exist');
    }

    const logo = await this.s3Service.uploadFile({ file, path: 'prands' });

    const brand = this.brandRepo.create({
      name,
      slogan,
      logo,
      createdBy: user._id,
    });

    return brand;
  }

  async updateBrand(
    params: IdDto,
    body: UpdateBrandDto,

    user: HUserDocument,
  ) {
    const { id } = params;
    const { name, slogan } = body;

    const brand = await this.brandRepo.findOne({ filter: { _id: id } });

    if (!brand) {
      throw new ConflictException('Brand not exist');
    }

    if (name && name == brand.name) {
      throw new ConflictException('you must enter another name');
    }

    if (name && (await this.brandRepo.findOne({ filter: { name } }))) {
      throw new ConflictException("brand's name already exist");
    }

    const updatedBrand = await this.brandRepo.findOneAndUpdate({
      filter: { _id: brand._id },
      update: {
        ...(name
          ? {
              name,
              // slug: slugify(name, {
              //   replacement: '-',
              //   trim: true,
              //   lower: true,
              // }),
            }
          : undefined),
        ...(slogan ? { slogan } : undefined),
      },
    });

    return updatedBrand;
  }

  async getAllBrands(query: QueryDto) {
    const { page, limit, search } = query;

    const data = await this.brandRepo.paginate({
      page,
      limit,
      search: search
        ? {
            $or: [
              { name: { $regex: search, $options: 'i' } },
              { slogan: { $regex: search, $options: 'i' } },
            ],
          }
        : {},
    });
    return data;
  }
}
