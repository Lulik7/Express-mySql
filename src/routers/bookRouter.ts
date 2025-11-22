import express from "express";
import {bookController} from "../controllers/BookController.js";

export const bookRouter = express.Router();

// GET /api/books - get all books
bookRouter.get('/', bookController.getAllBooks);

// GET /api/books/author?author=name - get books by author
bookRouter.get('/author', bookController.getBooksByAuthor);

// GET /api/books/:id - get book by ID
bookRouter.get('/:id', bookController.getBookById);

// POST /api/books - add new book
bookRouter.post('/', bookController.addBook);

// PUT /api/books/:id - update book
bookRouter.put('/:id', bookController.updateBook);

// DELETE /api/books/:id - delete book
bookRouter.delete('/:id', bookController.removeBook);

// POST /api/books/:id/pick - pick a book
bookRouter.post('/:id/pick', bookController.pickBook);

// POST /api/books/:id/return - return a book
bookRouter.post('/:id/return', bookController.returnBook);