import { DataTypes, Model, Optional } from 'sequelize';

interface ReaderAttributes {
    id: number;
    name: string;
    email: string;
    membershipId: string;
}

interface ReaderCreationAttributes extends Optional<ReaderAttributes, 'id'> {}

export class Reader extends Model<ReaderAttributes, ReaderCreationAttributes> implements ReaderAttributes {
    public id!: number;
    public name!: string;
    public email!: string;
    public membershipId!: string;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

export const initReaderModel = (sequelize: any) => {
    Reader.init(
        {
            id: {
                type: DataTypes.INTEGER,
                primaryKey: true,
                autoIncrement: true,
            },
            name: {
                type: DataTypes.STRING(100),
                allowNull: false,
            },
            email: {
                type: DataTypes.STRING(255),
                allowNull: false,
                unique: true,
            },
            membershipId: {
                type: DataTypes.STRING(50),
                allowNull: false,
                unique: true,
                field: 'membership_id',
            },
        },
        {
            sequelize,
            tableName: 'readers',
            timestamps: true,
        }
    );
};
