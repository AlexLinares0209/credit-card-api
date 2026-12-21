import {
   Column,
   CreateDateColumn,
   Entity,
   JoinColumn,
   ManyToOne,
   PrimaryGeneratedColumn,
   UpdateDateColumn,
   ValueTransformer,
} from 'typeorm';
import { User } from '../../users/entities/user.entity.js';

const decimalTransformer: ValueTransformer = {
   to: (value?: number | null) => value,
   from: (value?: string | null) => (value == null ? value : Number(value)),
};

@Entity()
export class Card {
   @PrimaryGeneratedColumn()
   id: number;

   @Column({ type: 'varchar', length: 60 })
   bankName: string;

   @Column({ type: 'varchar', length: 4 })
   lastFourDigits: string;

   @Column({
      type: 'decimal',
      precision: 12,
      scale: 2,
      transformer: decimalTransformer,
   })
   creditLimit: number;

   @Column({ type: 'int' })
   closingDay: number;

   @Column({ type: 'int' })
   paymentDueDay: number;

   @Column()
   userId: number;

   @ManyToOne(() => User, { onDelete: 'CASCADE' })
   @JoinColumn({ name: 'userId' })
   user: User;

   @CreateDateColumn()
   createdAt: Date;

   @UpdateDateColumn()
   updatedAt: Date;
}
