import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity()
export class User {

   @PrimaryGeneratedColumn()
   id: number

   @Column({ type: "varchar", length: 60 })
   firstName: string

   @Column({ type: "varchar", length: 60 })
   lastName: string

   @Column({ unique: true })
   email: string

   @Column({ select: false })
   passwordHash: string

   @CreateDateColumn()
   createdAt: Date

   @UpdateDateColumn()
   updatedAt: Date

   @Column({ default: true })
   isActive: boolean
}