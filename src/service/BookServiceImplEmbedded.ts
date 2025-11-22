import {BookService} from "./BookService.js";
import {Book, BookStatus, PickRecord} from "../model/book.js";
import {HttpError} from "../errorHandler/HttpError.js";

class BookServiceImplEmbedded implements BookService {
    private books: Book[] = [];

    async addBook(book: Book): Promise<void> {
        if (this.books.find(item => item.id === book.id))
            throw new HttpError(409, `Book with id: ${book.id} already exists`);
        this.books.push(book);
    }

    async getAllBooks(): Promise<Book[]> {
        return [...this.books];
    }

    async getBookByAuthor(author: string): Promise<Book[]> {
        return this.books.filter(book => 
            book.author.toLowerCase().includes(author.toLowerCase())
        );
    }

    async pickBook(id: string, reader: string, readerId: number): Promise<void> {
        const book = this.books.find(b => b.id === id);
        if (!book) throw new HttpError(404, "Book not found");
        
        if (book.status !== BookStatus.IN_STOCK) {
            throw new HttpError(400, "Book is not available for picking");
        }

        const pickRecord: PickRecord = {
            readerId,
            readerName: reader,
            pickDate: new Date().toISOString(),
            returnDate: null
        };

        book.pickList.push(pickRecord);
        book.status = BookStatus.ON_HAND;
    }

    async returnBook(id: string): Promise<void> {
        const book = this.books.find(b => b.id === id);
        if (!book) throw new HttpError(404, "Book not found");
        
        if (book.status !== BookStatus.ON_HAND) {
            throw new HttpError(400, "Book is not currently picked");
        }

        const activePick = book.pickList.find(pick => pick.returnDate === null);
        if (activePick) {
            activePick.returnDate = new Date().toISOString();
        }
        
        book.status = BookStatus.IN_STOCK;
    }

    async removeBook(id: string): Promise<Book> {
        const index = this.books.findIndex(b => b.id === id);
        if (index === -1) throw new HttpError(404, "Book not found");
        
        const [removedBook] = this.books.splice(index, 1);
        removedBook.status = BookStatus.REMOVED;
        return removedBook;
    }
}

export const bookServiceEmbedded = new BookServiceImplEmbedded();