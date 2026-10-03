import { Knex } from "knex";
import { db } from "../../../common/knex/knex";
import { ProductBranchDetails } from "../entity/product-branch-details.entity";

const DETAILS_COLUMNS = [
    'id',
    'product_id',
    'branch_id',
    'price',
    'stock',
    'is_available',
    'created_at',
    'updated_at',
];

function toEntity(row: any): ProductBranchDetails {
    return new ProductBranchDetails({
        id: Number(row.id),
        productId: Number(row.product_id),
        branchId: Number(row.branch_id),
        price: Number(row.price),
        stock: row.stock,
        isAvailable: row.is_available,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    });
}

export async function updateBranchDetails(
    productId: number,
    branchId: number,
    data: { price?: number; stock?: number; isAvailable?: boolean },
    conn: Knex = db,
): Promise<ProductBranchDetails | null> {
    const patch: Record<string, unknown> = {
        updated_at: new Date(),
    };
    if (data.price !== undefined) patch.price = data.price;
    if (data.stock !== undefined) patch.stock = data.stock;
    if (data.isAvailable !== undefined) patch.is_available = data.isAvailable;

    const [row] = await conn('product_branch_details')
        .where({ product_id: productId, branch_id: branchId })
        .update(patch)
        .returning(DETAILS_COLUMNS);
    return row ? toEntity(row) : null;
}
