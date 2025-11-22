import { DataTypes, Model, Optional } from 'sequelize';

interface BookLoanAttributes {
    id: number;
    bookId: string;
    readerId: number;
    pickDate: Date;
    returnDate: Date | null;
}

// Make 'id' optional for creation (it's auto-increment)
interface BookLoanCreationAttributes extends Optional<BookLoanAttributes, 'id' | 'returnDate'> {}

export class BookLoan extends Model<BookLoanAttributes, BookLoanCreationAttributes> implements BookLoanAttributes {
    public id!: number;
    public bookId!: string;
    public readerId!: number;
    public pickDate!: Date;
    public returnDate!: Date | null;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

export const initBookLoanModel = (sequelize: any) => {
    BookLoan.init(
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            bookId: {
                type: DataTypes.STRING(50),
                allowNull: false,
                field: 'book_id',
            },
            readerId: {
                type: DataTypes.INTEGER,
                allowNull: false,
                field: 'reader_id',
            },
            pickDate: {
                type: DataTypes.DATE,
                allowNull: false,
                defaultValue: DataTypes.NOW,
                field: 'pick_date',
            },
            returnDate: {
                type: DataTypes.DATE,
                allowNull: true,
                field: 'return_date',
            },
        },
        {
            sequelize,
            tableName: 'book_loans',
            timestamps: true,
        }
    );
};
