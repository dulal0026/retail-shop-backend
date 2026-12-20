import type { Request, Response } from "express";

import { ApiResponse } from "../../utils/ApiResponse.js";

import { productService } from "./product.service.js";

import type {
  ProductIdRequest,
  ProductBarcodeRequest,
  ProductListRequest,
} from "./product.schema.js";

export async function getProductById(
  _req: Request,
  res: Response
): Promise<void> {
  const { params } =
    res.locals.validated as ProductIdRequest;

  const product =
    await productService.getProductById(
      params.productId
    );

  res.status(200).json(
    new ApiResponse(
      "Product retrieved successfully",
      product
    )
  );
}

export async function getProductByBarcode(
  _req: Request,
  res: Response
): Promise<void> {
  const { params } =
    res.locals.validated as ProductBarcodeRequest;

  const product =
    await productService.getProductByBarcode(
      params.barcode
    );

  res.status(200).json(
    new ApiResponse(
      "Product retrieved successfully",
      product
    )
  );
}

export async function getProducts(
  _req: Request,
  res: Response
): Promise<void> {
  const { query } =
    res.locals.validated as ProductListRequest;

  const result =
    await productService.getProducts(query);

  res.status(200).json(
    new ApiResponse(
      "Products retrieved successfully",
      result.products,
      {
        page: query.page,
        limit: query.limit,
        total: result.total,
        totalPages: Math.ceil(
          result.total / query.limit
        ),
      }
    )
  );
}