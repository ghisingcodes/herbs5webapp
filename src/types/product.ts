export interface Product {
    id?:string;
    branch:string;
    product:string;
    quantity:number;
    size:string;
    soldout:boolean;
    urls:string[];
    recommended:boolean;
    createdBy: string,
    createdAt:Date;
}