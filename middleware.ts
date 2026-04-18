import { NextRequest } from "next/server";
import { authMiddleware } from "@/app/middlewares/authMiddleware";

export function middleware(req: NextRequest) {
    if(req.nextUrl.pathname.startsWith("/dashboard")) {
        return authMiddleware(req);
    }
}

export const config = {
    matcher: ["/dashboard/:path*"],
};
