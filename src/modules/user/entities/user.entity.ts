// src/modules/user/entities/user.entity.ts

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

import { Exclude } from 'class-transformer';

import { Reminder } from '../../reminder/entities/reminder.entity';


@Entity('users')
export class User {

  @PrimaryGeneratedColumn()
  id!: number;


  @Column({ unique: true })
  email!: string;


  @Column()
  name!: string;


  @Column()
  @Exclude()
  password!: string;



  @Column({
    type: 'text',
    nullable: true,
  })
  @Exclude()
  refreshToken!: string | null;



  @OneToMany(
    () => Reminder,
    (reminder) => reminder.user,
  )
  reminders!: Reminder[];



  @CreateDateColumn()
  createdAt!: Date;



  @UpdateDateColumn()
  updatedAt!: Date;

}