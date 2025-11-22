import { BookService } from "./BookService.js";
import { Book as BookModel, BookStatus, PickRecord } from "../model/book.js";
import { HttpError } from "../errorHandler/HttpError.js";
import { sequelize, Book, Reader, BookLoan } from "../configurations/sequelizeConfig.js";
import { generateBookId } from "../utils/tools.js";
import { Op } from 'sequelize';

export class BookServiceImplSequelize implements BookService {
    
    async addBook(book: BookModel): Promise<void> {
        try {
            // Check if book already exists
            const existingBook = await Book.findOne({ where: { id: book.id } });
            if (existingBook) {
                throw new HttpError(409, `Book with id: ${book.id} already exists`);
            }

            // Create new book
            await Book.create({
                id: book.id,
                title: book.title,
                author: book.author,
                genre: book.genre,
                year: book.year,
                status: book.status,
            });

        } catch (error) {
            if (error instanceof HttpError) throw error;
            throw new HttpError(500, `Failed to add book: ${error}`);
        }
    }

    async getAllBooks(): Promise<BookModel[]> {
        try {
            const books = await Book.findAll({
                where: { status: { [Op.ne]: BookStatus.REMOVED } },
                include: [{
                    model: BookLoan,
                    as: 'loans',
                    where: { returnDate: null },
                    required: false,
                    include: [{
                        model: Reader,
                        as: 'reader',
                        attributes: ['id', 'name']
                    }]
                }],
                order: [['createdAt', 'DESC']]
            });

            return books.map(this.mapSequelizeToBook);
        } catch (error) {
            throw new HttpError(500, `Failed to fetch books: ${error}`);
        }
    }

    async getBookByAuthor(author: string): Promise<BookModel[]> {
        try {
            const books = await Book.findAll({
                where: { 
                    author: { [Op.like]: `%${author}%` },
                    status: { [Op.ne]: BookStatus.REMOVED }
                },
                include: [{
                    model: BookLoan,
                    as: 'loans',
                    where: { returnDate: null },
                    required: false,
                    include: [{
                        model: Reader,
                        as: 'reader',
                        attributes: ['id', 'name']
                    }]
                }],
                order: [['title', 'ASC']]
            });

            return books.map(this.mapSequelizeToBook);
        } catch (error) {
            throw new HttpError(500, `Failed to search books by author: ${error}`);
        }
    }

    async pickBook(id: string, readerName: string, readerId: number): Promise<void> {
        const transaction = await sequelize.transaction();
        
        try {
            // Check if book exists and is available
            const book = await Book.findOne({ 
                where: { id, status: BookStatus.IN_STOCK },
                transaction
            });

            if (!book) {
                throw new HttpError(404, "Book not found or not available");
            }

            // Find or create reader
            const [reader] = await Reader.findOrCreate({
                where: { id: readerId },
                defaults: {
                    name: readerName,
                    email: `${readerName.toLowerCase()}@library.com`,
                    membershipId: `MEM${readerId}`
                },
                transaction
            });

            // Create loan record
            await BookLoan.create({
                bookId: id,
                readerId: reader.id,
                pickDate: new Date(),
            }, { transaction });

            // Update book status
            await book.update({ status: BookStatus.ON_HAND }, { transaction });

            await transaction.commit();

        } catch (error) {
            await transaction.rollback();
            if (error instanceof HttpError) throw error;
            throw new HttpError(500, `Failed to pick book: ${error}`);
        }
    }

    async returnBook(id: string): Promise<void> {
        const transaction = await sequelize.transaction();
        
        try {
            // Check if book exists and is picked
            const book = await Book.findOne({ 
                where: { id, status: BookStatus.ON_HAND },
                transaction
            });

            if (!book) {
                throw new HttpError(404, "Book not found or not currently picked");
            }

            // Update the active loan record
            await BookLoan.update(
                { returnDate: new Date() },
                {
                    where: {
                        bookId: id,
                        returnDate: null
                    },
                    transaction
                }
            );

            // Update book status
            await book.update({ status: BookStatus.IN_STOCK }, { transaction });

            await transaction.commit();

        } catch (error) {
            await transaction.rollback();
            if (error instanceof HttpError) throw error;
            throw new HttpError(500, `Failed to return book: ${error}`);
        }
    }

    async removeBook(id: string): Promise<BookModel> {
        const transaction = await sequelize.transaction();
        
        try {
            const book = await Book.findOne({ 
                where: { id },
                transaction
            });

            if (!book) {
                throw new HttpError(404, "Book not found");
            }

            // Soft delete
            await book.update({ status: BookStatus.REMOVED }, { transaction });
            await transaction.commit();

            return this.mapSequelizeToBook(book);

        } catch (error) {
            await transaction.rollback();
            if (error instanceof HttpError) throw error;
            throw new HttpError(500, `Failed to remove book: ${error}`);
        }
    }

    // Helper to convert Sequelize instance to Book model
    // Helper to convert Sequelize instance to Book model
    private mapSequelizeToBook(sequelizeBook: any): BookModel {
        const pickList: PickRecord[] = [];

        // Check both possible locations for loans data
        const loans = sequelizeBook.loans || sequelizeBook.BookLoans;
        
        if (loans) {
            for (const loan of loans) {
                // Only include active loans (not returned)
                if (loan.returnDate === null) {
                    const reader = loan.reader || loan.Reader;
                    if (reader) {
                        pickList.push({
                            readerId: reader.id,
                            readerName: reader.name,
                            pickDate: loan.pickDate.toISOString(),
                            returnDate: null
                        });
                    }
                }
            }
        }

        return {
            id: sequelizeBook.id,
            title: sequelizeBook.title,
            author: sequelizeBook.author,
            genre: sequelizeBook.genre,
            year: sequelizeBook.year,
            status: sequelizeBook.status,
            pickList
        };
    }
}

export const bookServiceMySQL = new BookServiceImplSequelize();
