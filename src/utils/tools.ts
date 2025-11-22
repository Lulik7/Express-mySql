import {Book, BookDto, BookGenres, BookStatus} from "../model/book.js";
import {HttpError} from "../errorHandler/HttpError.js";

export function getGenre(genre: string) {
    const gen = Object.values(BookGenres).find(v => v === genre);
    if (!gen) throw new HttpError(400, "Wrong genre");
    return gen;
}

export const convertBookDtoToBook = (dto: BookDto): Book => {
    return {
        author: dto.author,
        genre: getGenre(dto.genre),
        id: generateBookId(),
        pickList: [],
        status: BookStatus.IN_STOCK,
        title: dto.title,
        year: dto.year
    };
};

export const generateBookId = (): string => {
    return `book_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};