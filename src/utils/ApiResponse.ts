export interface PaginationData {
    page: number,
    limit: number,
    total: number,
    totalPages: number
}

export class ApiResponse<T = null> {
    public readonly success = true 
    constructor(
        public readonly message: string,
        public readonly data: T,
        public readonly meta?: PaginationData
    ){
        
    }
}