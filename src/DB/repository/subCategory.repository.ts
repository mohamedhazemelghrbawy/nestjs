import { Model } from 'mongoose';
import BaseRepository from './base.repository';
import { InjectModel } from '@nestjs/mongoose';
import { Injectable } from '@nestjs/common';
import { SubCategory } from '../models/subCategory.model.js';
// import { subCategory } from '../models/subcategory.model.js';

@Injectable()
class SubCategoryRepository extends BaseRepository<SubCategory> {
  constructor(
    @InjectModel(SubCategory.name) protected model: Model<SubCategory>,
  ) {
    super(model);
  }
}

export default SubCategoryRepository;
