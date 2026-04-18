// app/api/user-types/route.ts
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const snapshot = await getDocs(collection(db, "Users"));

    const typesSet = new Set<string>();

    snapshot.forEach((doc) => {
      const type = doc.data().userType;
      if (type && typeof type === "string") {
        typesSet.add(type);
      }
    });

    const uniqueTypes = Array.from(typesSet).sort();

    return NextResponse.json({
      types: uniqueTypes,
      count: uniqueTypes.length,
    });
  } catch (error) {
    console.error("Error fetching unique user types:", error);
    return NextResponse.json({ error: "Failed to load user types" }, { status: 500 });
  }
}