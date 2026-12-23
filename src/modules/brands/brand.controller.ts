import { 
    Request,
    Response
 } from "express";

 import { ApiResponse } from "../../utils/ApiResponse.js";
import { brandService } from "./brand.service.js";

import { BrandIdRequest,
    BrandListRequest,
    CreateBrandRequest,
    UpdateBrandRequest
 } from "./brand.schema.js";


 export async function getBrands(
     _req: Request,
     res: Response
 ): Promise<void> {
     const { query } = res.locals.validated as BrandListRequest
     const result = await brandService.getBrands(query)
     res.status(200).json(
         new ApiResponse(
             "Brands retrived successfully.",
             result.brands,
             {
                 page: query.page,
                 limit: query.limit,
                 total: result.total,
                 totalPages: Math.ceil(result.total / query.limit)
             }
         )
     )
 
 }

 export async function getBrandById(
     _req: Request,
     res: Response
 ): Promise<void> {
     const { params } =
         res.locals.validated as BrandIdRequest;
 
     const brand =
         await brandService.getBrandById(
             params.brandId
         );
 
     res.status(200).json(
         new ApiResponse(
             "Brand retrieved successfully",
             brand
         )
     );
 }

 export async function createBrand(
   _req: Request,
   res: Response
 ): Promise<void> {
   const { body } =
     res.locals.validated as CreateBrandRequest;
 
   const brand =
     await brandService.createBrand(body);
 
   res
     .location(
       `/api/v1/brand/${brand.brandId}`
     )
     .status(201)
     .json(
       new ApiResponse(
         "Brand created successfully",
         brand
       )
     );
 }

 export async function updateBrand(
   _req: Request,
   res: Response
 ): Promise<void> {
   const { params, body } =
     res.locals.validated as UpdateBrandRequest;
 
   const brand =
     await brandService.updateBrand(
       params.brandId,
       body
     );
 
   res.status(200).json(
     new ApiResponse(
       "Brand updated successfully",
       brand
     )
   );
 }