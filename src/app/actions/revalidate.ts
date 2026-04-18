'use server'

import { revalidatePath } from "next/cache";

export async function revalidateProductDetail() {
  revalidatePath('/(admin)/productdetail');
  revalidatePath('/description/[productid]', 'page');
}