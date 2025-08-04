import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

@Schema({
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  versionKey: false,
  collection: 'users',
})
export class User {
  @Prop({ type: String })
  _id!: string;

  @Prop({ required: true, unique: true, index: true })
  name!: string;

  @Prop({ default: null })
  picture!: string;

  @Prop({ required: true, index: true })
  email!: string;

  @Prop({ default: null })
  phone?: string;

  @Prop({ required: true, index: true })
  password!: string;

  @Prop({ enum: ['user', 'admin'], default: 'user' })
  roles!: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
