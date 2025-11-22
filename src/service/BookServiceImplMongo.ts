import { BookService } from "./BookService.js";
import { Book, BookGenres, BookStatus, PickRecord } from "../model/book.js";
import { HttpError } from "../errorHandler/HttpError.js";
import { BookModel, IBook } from "../model/BookModel.js";
import { generateBookId } from "../utils/tools.js";

export class BookServiceImplMongo implements BookService {
    
    async addBook(book: Book): Promise<void> {
        try {
            // Check if book with same ID already exists
            const existingBook = await BookModel.findOne({ id: book.id });
            if (existingBook) {
                throw new HttpError(409, `Book with id: ${book.id} already exists`);
            }

            // Create new book document
            const bookDocument = new BookModel({
                id: book.id || generateBookId(),
                title: book.title,
                author: book.author,
                genre: book.genre,
                year: book.year,
                status: book.status,
                pickList: book.pickList.map(pick => ({
                    readerId: pick.readerId,
                    readerName: pick.readerName,
                    pickDate: new Date(pick.pickDate),
                    returnDate: pick.returnDate ? new Date(pick.returnDate) : null
                }))
            });

            await bookDocument.save();
        } catch (error) {
            if (error instanceof HttpError) {
                throw error;
            }
            throw new HttpError(500, `Failed to add book: ${error}`);
        }
    }

    async getAllBooks(): Promise<Book[]> {
        try {
            const books = await BookModel.find().sort({ createdAt: -1 });
            return books.map(this.mapToBook);
        } catch (error) {
            throw new HttpError(500, `Failed to fetch books: ${error}`);
        }
    }

    async getBookByAuthor(author: string): Promise<Book[]> {
        try {
            // Case-insensitive search
            const books = await BookModel.find({
                author: { $regex: author, $options: 'i' }
            }).sort({ title: 1 });
            
            return books.map(this.mapToBook);
        } catch (error) {
            throw new HttpError(500, `Failed to search books by author: ${error}`);
        }
    }

    async pickBook(id: string, reader: string, readerId: number): Promise<void> {
        try {
            const book = await BookModel.findOne({ id });
            if (!book) {
                throw new HttpError(404, "Book not found");
            }

            if (book.status !== BookStatus.IN_STOCK) {
                throw new HttpError(400, "Book is not available for picking");
            }

            const pickRecord = {
                readerId,
                readerName: reader,
                pickDate: new Date(),
                returnDate: null
            };

            book.pickList.push(pickRecord);
            book.status = BookStatus.ON_HAND;
            
            await book.save();
        } catch (error) {
            if (error instanceof HttpError) {
                throw error;
            }
            throw new HttpError(500, `Failed to pick book: ${error}`);
        }
    }

    async returnBook(id: string): Promise<void> {
        try {
            const book = await BookModel.findOne({ id });
            if (!book) {
                throw new HttpError(404, "Book not found");
            }

            if (book.status !== BookStatus.ON_HAND) {
                throw new HttpError(400, "Book is not currently picked");
            }

            // Find the active pick record (without return date)
            const activePick = book.pickList.find(pick => pick.returnDate === null);
            if (activePick) {
                activePick.returnDate = new Date();
            }

            book.status = BookStatus.IN_STOCK;
            await book.save();
        } catch (error) {
            if (error instanceof HttpError) {
                throw error;
            }
            throw new HttpError(500, `Failed to return book: ${error}`);
        }
    }

    async removeBook(id: string): Promise<Book> {
        try {
            const book = await BookModel.findOne({ id });
            if (!book) {
                throw new HttpError(404, "Book not found");
            }

            // Soft delete by changing status
            book.status = BookStatus.REMOVED;
            await book.save();

            return this.mapToBook(book);
        } catch (error) {
            if (error instanceof HttpError) {
                throw error;
            }
            throw new HttpError(500, `Failed to remove book: ${error}`);
        }
    }

    // Helper method to convert MongoDB document to Book model
    private mapToBook(bookDoc: IBook): Book {
        return {
            id: bookDoc.id,
            title: bookDoc.title,
            author: bookDoc.author,
            genre: bookDoc.genre as BookGenres,
            year: bookDoc.year,
            status: bookDoc.status as BookStatus,
            pickList: bookDoc.pickList.map(pick => ({
                readerId: pick.readerId,
                readerName: pick.readerName,
                pickDate: pick.pickDate.toISOString(),
                returnDate: pick.returnDate ? pick.returnDate.toISOString() : null
            }))
        };
    }
}

export const bookServiceMongo = new BookServiceImplMongo();