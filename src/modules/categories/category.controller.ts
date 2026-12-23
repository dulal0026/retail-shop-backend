import type {
    Request,
    Response
} from "express";

import { ApiResponse } from "../../utils/ApiResponse.js";

import { categoryService } from "./category.service.js";

import type {
    CategoryIdRequest,
    CategoryListRequest,
    CategoryTreeRequest,
    CategoryChildrenRequest,
    CreateCategoryRequest,
    UpdateCategoryRequest
} from "./category.schema.js";


export async function getCategories(
    _req: Request,
    res: Response
): Promise<void> {
    const { query } = res.locals.validated as CategoryListRequest
    const result = await categoryService.getCategories(query)
    res.status(200).json(
        new ApiResponse(
            "Categories retrived successfully.",
            result.categories,
            {
                page: query.page,
                limit: query.limit,
                total: result.total,
                totalPages: Math.ceil(result.total / query.limit)
            }
        )
    )

}

export async function getCategoryById(
    _req: Request,
    res: Response
): Promise<void> {
    const { params } =
        res.locals.validated as CategoryIdRequest;

    const category =
        await categoryService.getCategoryById(
            params.categoryId
        );

    res.status(200).json(
        new ApiResponse(
            "Category retrieved successfully",
            category
        )
    );
}

export async function getCategoryTree(
    _req: Request,
    res: Response
): Promise<void> {
    const { query } =
        res.locals.validated as CategoryTreeRequest;

    const tree =
        await categoryService.getCategoryTree(
            query.includeInactive
        );

    res.status(200).json(
        new ApiResponse(
            "Category tree retrieved successfully",
            tree
        )
    );
}


export async function getRootCategories(
  _req: Request,
  res: Response
): Promise<void> {
  const { query } =
    res.locals.validated as CategoryTreeRequest;

  const categories =
    await categoryService.getRootCategories(
      query.includeInactive
    );

  res.status(200).json(
    new ApiResponse(
      "Root categories retrieved successfully",
      categories
    )
  );
}

export async function getChildCategories(
  _req: Request,
  res: Response
): Promise<void> {
  const { params, query } =
    res.locals.validated as CategoryChildrenRequest;

  const categories =
    await categoryService.getChildCategories(
      params.categoryId,
      query.includeInactive
    );

  res.status(200).json(
    new ApiResponse(
      "Child categories retrieved successfully",
      categories
    )
  );
}
/*
export async function getCategoryStatistics(
  _req: Request,
  res: Response
): Promise<void> {
  const statistics =
    await categoryService.getCategoryStatistics();

  res.status(200).json(
    new ApiResponse(
      "Category statistics retrieved successfully",
      statistics
    )
  );
}


export async function getCategoryBreadcrumb(
  _req: Request,
  res: Response
): Promise<void> {
  const { params } =
    res.locals.validated as CategoryIdRequest;

  const breadcrumb =
    await categoryService.getCategoryBreadcrumb(
      params.categoryId
    );

  res.status(200).json(
    new ApiResponse(
      "Category breadcrumb retrieved successfully",
      breadcrumb
    )
  );
}
*/


export async function createCategory(
  _req: Request,
  res: Response
): Promise<void> {
  const { body } =
    res.locals.validated as CreateCategoryRequest;

  const category =
    await categoryService.createCategory(body);

  res
    .location(
      `/api/v1/categories/${category.categoryId}`
    )
    .status(201)
    .json(
      new ApiResponse(
        "Category created successfully",
        category
      )
    );
}



export async function updateCategory(
  _req: Request,
  res: Response
): Promise<void> {
  const { params, body } =
    res.locals.validated as UpdateCategoryRequest;

  const category =
    await categoryService.updateCategory(
      params.categoryId,
      body
    );

  res.status(200).json(
    new ApiResponse(
      "Category updated successfully",
      category
    )
  );
}


export async function deactivateCategory(
  _req: Request,
  res: Response
): Promise<void> {
  const { params } =
    res.locals.validated as CategoryIdRequest;

  const category =
    await categoryService.deactivateCategory(
      params.categoryId
    );

  res.status(200).json(
    new ApiResponse(
      "Category deactivated successfully",
      category
    )
  );
}

export async function restoreCategory(
  _req: Request,
  res: Response
): Promise<void> {
  const { params } =
    res.locals.validated as CategoryIdRequest;

  const category =
    await categoryService.restoreCategory(
      params.categoryId
    );

  res.status(200).json(
    new ApiResponse(
      "Category restored successfully",
      category
    )
  );
}