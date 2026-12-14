export interface ProductCategory {
    id: string;
    name: string;
}

export interface ProductImage {
    id: string;
    image_path: string;
    is_primary: boolean;
}

export interface ProductItem {
    id: string;
    name: string;
    description: string | null;
    category_id: string;
    category: ProductCategory | null;
    retail_price: string;
    stock_quantity: number;
    unit: string;
    is_active: boolean;
    images: ProductImage[];
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedProducts {
    data: ProductItem[];
    links: PaginationLink[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
}

export interface ProductFilters {
    search: string;
    category_id: string;
    status: string;
}

export interface ProductsIndexProps {
    title: string;
    businessName: string;
    products: PaginatedProducts;
    categories: ProductCategory[];
    filters: ProductFilters;
}

export interface EditableProduct {
    id: string;
    name: string;
    category_id: string;
    unit: string;
    retail_price: string;
    stock_quantity: number;
    description: string | null;
    is_active: boolean;
    images: ProductImage[];
}

export interface ProductFormProps {
    title: string;
    businessName: string;
    isEdit: boolean;
    product: EditableProduct | null;
    categories: ProductCategory[];
}
