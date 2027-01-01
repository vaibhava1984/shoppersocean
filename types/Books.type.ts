export interface BookType {
    id: string;
    title: string;
    code_name?: string;
    description: string;
    published_date: string;
    isbn: string;
    price: number;
    price_inr?: number | null;
    price_usd?: number | null;
    price_eur?: number | null;
    price_cny?: number | null;
    price_rub?: number | null;
    ratings: number;
    cover_images: string[];
    binding: string;
    language: string;
    original_book_id?: string | null;
    genre: string;
    publisher: string;
    pages: number;
    author_id: string;
    author_name: string;
    updated_at: string;
}