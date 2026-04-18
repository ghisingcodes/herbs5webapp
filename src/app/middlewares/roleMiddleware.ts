import { NextRequest, NextResponse } from "next/server";

export function roleMiddleware(req: NextRequest, allowedRoles: string[]){
    const role = req.cookies.get("role")?.value;

    if(!role || !allowedRoles.includes(role)) {
        return NextResponse.json({message: "Unauthorized"}, {status:403});
    }

    return NextResponse.next();
}