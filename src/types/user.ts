export type UserStatus = "active"|"pending"|"inactive";
export type UserType = "admin"|"manager"|"customer"|"worker";

export interface User {
    id?:string;
    createdAt:Date;
    email:string;
    name:string;
    status:UserStatus;
    userType:UserType
}