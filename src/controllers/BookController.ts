// import {bookServiceEmbedded} from "../service/BookServiceImplEmbedded.js";
import {BookService} from "../service/BookService.js";
// import {bookServiceMongo} from "../service/BookServiceImplMongo.js";
import {bookServiceMySQL} from "../service/BookServiceImplMySQL.js";
import {NextFunction, Request, Response} from "express";
import {Book, BookDto, BookGenres} from "../model/book.js";
import {convertBookDtoToBook} from "../utils/tools.js";
import {bookSchema} from "../joiSchemas/bookSchema.js";
import {HttpError} from "../errorHandler/HttpError.js";

export class BookController {
    // MongoDB service
    // private service: BookService = bookServiceMongo;
    
    // MySQL service
    private service: BookService = bookServiceMySQL;

    // Fix context loss - use arrow functions for all methods
    addBook = async (req: Request, res: Response) => {
        const dto = req.body as BookDto;
        
        // Joi validation
        const { error } = bookSchema.validate(dto);
        if (error) throw new HttpError(400, error.message);

        const book: Book = convertBookDtoToBook(dto);
        await this.service.addBook(book);
        res.status(201).json({ message: "Book successfully added", book });
    }

    getAllBooks = async (req: Request, res: Response) => {
        const result = await this.service.getAllBooks();
        res.status(200).json(result);
    }

    getBookById = async (req: Request, res: Response) => {
        const { id } = req.params;
        const books = await this.service.getAllBooks();
        const book = books.find(b => b.id === id);
        if (!book) throw new HttpError(404, "Book not found");
        res.json(book);
    }

    getBooksByAuthor = async (req: Request, res: Response) => {
        const { author } = req.query;
        if (!author) throw new HttpError(400, "Author parameter is required");
        const result = await this.service.getBookByAuthor(author as string);
        res.json(result);
    }

    removeBook = async (req: Request, res: Response) => {
        const { id } = req.params;
        const removedBook = await this.service.removeBook(id);
        res.json({ message: "Book removed successfully", book: removedBook });
    }

    pickBook = async (req: Request, res: Response) => {
        const { id } = req.params;
        const { reader, readerId } = req.body;
        
        if (!reader || !readerId) {
            throw new HttpError(400, "Reader name and ID are required");
        }
        
        await this.service.pickBook(id, reader, readerId);
        res.json({ message: "Book picked successfully" });
    }

    returnBook = async (req: Request, res: Response) => {
        const { id } = req.params;
        await this.service.returnBook(id);
        res.json({ message: "Book returned successfully" });
    }

    updateBook = async (req: Request, res: Response) => {
        const { id } = req.params;
        const updateData = req.body as Partial<BookDto>;
        
        const { error } = bookSchema.validate(updateData);
        if (error) throw new HttpError(400, error.message);

        // For simplicity, we'll remove and re-add with updated data
        const books = await this.service.getAllBooks();
        const existingBook = books.find(b => b.id === id);
        if (!existingBook) throw new HttpError(404, "Book not found");

        const updatedBook: Book = {
            ...existingBook,
            title: updateData.title || existingBook.title,
            author: updateData.author || existingBook.author,
            genre: updateData.genre ? getGenre(updateData.genre) : existingBook.genre,
            year: updateData.year || existingBook.year
        };

        await this.service.removeBook(id);
        await this.service.addBook(updatedBook);
        
        res.json({ message: "Book updated successfully", book: updatedBook });
    }
}

// Helper function (you might want to move this to tools.ts)
function getGenre(genre: string) {
    const gen = Object.values(BookGenres).find(v => v === genre);
    if (!gen) throw new HttpError(400, "Wrong genre");
    return gen;
}

export const bookController = new BookController();
