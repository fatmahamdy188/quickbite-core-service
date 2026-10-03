export class Product {
    id: number;
    restaurantId: number;
    categoryId: number | null;
    name: string;
    description: string | null;
    imageUrl: string | null;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date | null;

    constructor(data: Partial<Product>) {
        this.id = data.id!;
        this.restaurantId = data.restaurantId!;
        this.categoryId = data.categoryId ?? null;
        this.name = data.name!;
        this.description = data.description ?? null;
        this.imageUrl = data.imageUrl ?? null;
        this.createdAt = data.createdAt ?? new Date();
        this.updatedAt = data.updatedAt ?? new Date();
        this.deletedAt = data.deletedAt ?? null;
    }
}
