import { Model } from 'mongoose';
import BaseRepository from './base.repository';

import { InjectModel } from '@nestjs/mongoose';
import { User } from '../models/user.model.js';
import { Injectable } from '@nestjs/common';

@Injectable()
class UserRepository extends BaseRepository<User> {
  constructor(@InjectModel(User.name) protected model: Model<User>) {
    super(model);
  }
}

export default UserRepository;
