import { db } from "@/lib/firebase";
import { collection, addDoc, getDocs } from "firebase/firestore";
import { NextResponse } from "next/server";
import { User } from "@/types/user";

export async function GET() {
    const snapshot = await getDocs(collection(db, "users"));
    const users = snapshot.docs.map(doc => ({
        id:doc.id,
        ...doc.data()
    }));


    return NextResponse.json(users);
}

export async function POST(req: Request){
    const data: User = await req.json();
    await addDoc(collection(db, "users"), {
        ...data, 
        createdAt: new Date(),
    });

    return NextResponse.json({message: "User created"});
}