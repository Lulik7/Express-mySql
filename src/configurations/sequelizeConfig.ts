import { Sequelize } from 'sequelize';
import { initBookModel, Book } from '../model/BookModel.js';
import { initReaderModel, Reader } from '../model/ReaderModel.js';
import { initBookLoanModel, BookLoan } from '../model/BookLoanModel.js';

const sequelize = new Sequelize(
    process.env.MYSQL_DATABASE || 'library_db',
    process.env.MYSQL_USER || 'root',
    process.env.MYSQL_PASSWORD || '',
    {
        host: process.env.MYSQL_HOST || 'localhost',
        port: parseInt(process.env.MYSQL_PORT || '3306'),
        dialect: 'mysql',
        logging: process.env.NODE_ENV === 'development' ? console.log : false,
        pool: {
            max: 10,
            min: 0,
            acquire: 60000,
            idle: 10000,
        },
        define: {
            charset: 'utf8mb4',
            collate: 'utf8mb4_unicode_ci',
            timestamps: true,
        },
    }
);

// Initialize all models
initBookModel(sequelize);
initReaderModel(sequelize);
initBookLoanModel(sequelize);

// Define associations
BookLoan.belongsTo(Book, { foreignKey: 'bookId', as: 'book' });
BookLoan.belongsTo(Reader, { foreignKey: 'readerId', as: 'reader' });
Book.hasMany(BookLoan, { foreignKey: 'bookId', as: 'loans' });
Reader.hasMany(BookLoan, { foreignKey: 'readerId', as: 'loans' });

export { sequelize, Book, Reader, BookLoan };
