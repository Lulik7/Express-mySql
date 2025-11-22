import { DataTypes, Model, Optional } from 'sequelize';
import { BookGenres, BookStatus } from '../model/book.js';

interface BookAttributes {
    id: string;
    title: string;
    author: string;
    genre: BookGenres;
    year: number;
    status: BookStatus;
}

interface BookCreationAttributes extends Optional<BookAttributes, 'id' | 'status'> {}

export class Book extends Model<BookAttributes, BookCreationAttributes> implements BookAttributes {
    public id!: string;
    public title!: string;
    public author!: string;
    public genre!: BookGenres;
    public year!: number;
    public status!: BookStatus;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;

    public loans?: any[];
}

export const initBookModel = (sequelize: any) => {
    Book.init(
        {
            id: {
                type: DataTypes.STRING(50),
                primaryKey: true,
            },
            title: {
                type: DataTypes.STRING(200),
                allowNull: false,
            },
            author: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },
            genre: {
                type: DataTypes.ENUM(...Object.values(BookGenres)),
                allowNull: false,
            },
            year: {
                type: DataTypes.INTEGER,
                allowNull: false,
            },
            status: {
                type: DataTypes.ENUM(...Object.values(BookStatus)),
                defaultValue: BookStatus.IN_STOCK,
            },
        },
        {
            sequelize,
            tableName: 'books',
            timestamps: true,
            indexes: [
                { fields: ['author'] },
                { fields: ['status'] },
                { fields: ['title', 'author'] },
            ]
        }
    );
};