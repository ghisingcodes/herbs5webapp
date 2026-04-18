// src/app/(admin)/products/[id]/edit/page.tsx
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { useForm } from "@tanstack/react-form";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { UploadCloud, X, Save, ArrowLeft } from "lucide-react";
import Image from "next/image";
import { toast } from "sonner";

// Zod Schema
const formSchema = z.object({
  product: z.string().min(2, "상품명은 최소 2자 이상이어야 합니다."),
  price: z.number().min(0, "가격은 0 이상이어야 합니다.").optional(),
  size: z.string().optional(),
  recommended: z.boolean(),
  soldout: z.boolean(),
  sunlight: z.string().optional(),
  waterNeeds: z.string().optional(),
  fragrance: z.boolean().optional(),
  difficulty: z.string().optional(),
  floweringPeriod: z.string().optional(),
  wintering: z.string().optional(),
  edible: z.boolean().optional(),
  description: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function EditProductPage() {
  const router = useRouter();
  const { id } = useParams() as { id: string };

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Image Management
  const [existingUrls, setExistingUrls] = useState<string[]>([]);
  const [newImages, setNewImages] = useState<File[]>([]);
  const [newPreviews, setNewPreviews] = useState<string[]>([]);
  const [removedUrls, setRemovedUrls] = useState<string[]>([]);

  // TanStack Form - Correct usage with generics
  const form = useForm({
    defaultValues: {
      product: "",
      price: undefined as number | undefined,
      size: "",
      recommended: false,
      soldout: false,
      sunlight: "",
      waterNeeds: "",
      fragrance: false,
      difficulty: "",
      floweringPeriod: "",
      wintering: "",
      edible: false,
      description: "",
    } as FormValues,
  });

  // Fetch existing product
  useEffect(() => {
    if (!id) return;

    const productRef = doc(db, "Sangfum", id);

    const unsubscribe = onSnapshot(productRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();

        const loadedProduct = {
          id,
          product: data.product || "",
          price: data.price,
          size: data.size,
          recommended: data.recommended || false,
          soldout: data.soldout || false,
          urls: data.urls || [],
        };

        setProduct(loadedProduct);
        setExistingUrls(data.urls || []);

        // Update form values
        form.setFieldValue("product", loadedProduct.product);
        form.setFieldValue("price", loadedProduct.price);
        form.setFieldValue("size", loadedProduct.size || "");
        form.setFieldValue("recommended", loadedProduct.recommended);
        form.setFieldValue("soldout", loadedProduct.soldout);
        form.setFieldValue("sunlight", data.sunlight || "");
        form.setFieldValue("waterNeeds", data.waterNeeds || "");
        form.setFieldValue("fragrance", data.fragrance ?? false);
        form.setFieldValue("difficulty", data.difficulty || "");
        form.setFieldValue("floweringPeriod", data.floweringPeriod || "");
        form.setFieldValue("wintering", data.wintering || "");
        form.setFieldValue("edible", data.edible ?? false);
        form.setFieldValue("description", data.description || "");
      } else {
        setError("상품을 찾을 수 없습니다.");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [id, form]);

  // Image handlers
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const imageFiles = acceptedFiles.filter((file) => file.type.startsWith("image/"));
    setNewImages((prev) => [...prev, ...imageFiles]);

    imageFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          setNewPreviews((prev) => [...prev, e.target!.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  }, []);

  const removeNewImage = (index: number) => {
    setNewImages((prev) => prev.filter((_, i) => i !== index));
    setNewPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const removeExistingImage = (url: string) => {
    setRemovedUrls((prev) => [...prev, url]);
    setExistingUrls((prev) => prev.filter((u) => u !== url));
  };

  const onSubmit = async (values: FormValues) => {
    if (!id) return;

    setSaving(true);
    setError(null);

    try {
      const newUploadedUrls: string[] = [];

      for (const file of newImages) {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: formData });
        if (res.ok) {
          const { url } = await res.json();
          newUploadedUrls.push(url);
        }
      }

      const finalUrls = [
        ...existingUrls.filter((url) => !removedUrls.includes(url)),
        ...newUploadedUrls,
      ];

      const productRef = doc(db, "Sangfum", id);

      await updateDoc(productRef, {
        product: values.product,
        price: values.price,
        size: values.size,
        recommended: values.recommended,
        soldout: values.soldout,
        urls: finalUrls.length > 0 ? finalUrls : null,

        sunlight: values.sunlight || null,
        waterNeeds: values.waterNeeds || null,
        fragrance: values.fragrance,
        difficulty: values.difficulty || null,
        floweringPeriod: values.floweringPeriod || null,
        wintering: values.wintering || null,
        edible: values.edible,
        description: values.description || null,

        updatedAt: new Date(),
      });

      toast.success("상품이 성공적으로 수정되었습니다.");
      router.push(`/admin/products/${id}/detail`);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "수정 중 오류가 발생했습니다.");
      toast.error("수정 실패");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center min-h-screen">로딩 중...</div>;
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-red-600 mb-4">상품을 찾을 수 없습니다.</p>
        <Button onClick={() => router.back()}>뒤로가기</Button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="outline" onClick={() => router.back()}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          뒤로
        </Button>
        <h1 className="text-3xl font-bold">상품 수정: {product.product}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>상품 정보 수정</CardTitle>
        </CardHeader>
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={(e) => { e.preventDefault(); form.handleSubmit(); }} className="space-y-8">

            {/* Product Name */}
            <form.Field
              name="product"
              validators={{
                onChange: ({ value }) => 
                  !value || value.length < 2 ? "상품명은 최소 2자 이상이어야 합니다." : undefined,
              }}
            >
              {(field) => (
                <div>
                  <label htmlFor={field.name} className="text-sm font-medium block mb-1">상품명 *</label>
                  <Input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                  {field.state.meta.errors?.length > 0 && (
                    <p className="text-red-500 text-sm mt-1">{field.state.meta.errors.join(", ")}</p>
                  )}
                </div>
              )}
            </form.Field>

            {/* Price */}
            <form.Field
              name="price"
              validators={{
                onChange: ({ value }) => 
                  value !== undefined && value < 0 ? "가격은 0 이상이어야 합니다." : undefined,
                onChangeAsyncDebounceMs: 500,
                onChangeAsync: async ({ value }) => {
                  await new Promise((resolve) => setTimeout(resolve, 600));
                  return value && value > 10000000 ? "가격이 너무 높습니다." : undefined;
                },
              }}
            >
              {(field) => (
                <div>
                  <label htmlFor={field.name} className="text-sm font-medium block mb-1">가격 (원)</label>
                  <Input
                    id={field.name}
                    name={field.name}
                    type="number"
                    value={field.state.value ?? ""}
                    onChange={(e) => field.handleChange(e.target.valueAsNumber)}
                    onBlur={field.handleBlur}
                  />
                  {field.state.meta.errors?.length > 0 && (
                    <p className="text-red-500 text-sm mt-1">{field.state.meta.errors.join(", ")}</p>
                  )}
                </div>
              )}
            </form.Field>

            {/* Size */}
            <form.Field name="size">
              {(field) => (
                <div>
                  <label htmlFor={field.name} className="text-sm font-medium block mb-1">사이즈</label>
                  <Input
                    id={field.name}
                    name={field.name}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                  />
                </div>
              )}
            </form.Field>

            {/* Recommended & Soldout */}
            <div className="flex gap-8">
              <form.Field name="recommended">
                {(field) => (
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={field.state.value}
                      onCheckedChange={field.handleChange}
                    />
                    <label className="text-sm font-medium">추천 상품</label>
                  </div>
                )}
              </form.Field>

              <form.Field name="soldout">
                {(field) => (
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={field.state.value}
                      onCheckedChange={field.handleChange}
                    />
                    <label className="text-sm font-medium">품절</label>
                  </div>
                )}
              </form.Field>
            </div>

            {/* Sunlight */}
            <form.Field name="sunlight">
              {(field) => (
                <div>
                  <label className="text-sm font-medium block mb-1">햇빛 조건</label>
                  <Select value={field.state.value} onValueChange={field.handleChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="선택하세요" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full">직사광선</SelectItem>
                      <SelectItem value="partial">반양지</SelectItem>
                      <SelectItem value="low">그늘</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </form.Field>

            {/* Water Needs */}
            <form.Field name="waterNeeds">
              {(field) => (
                <div>
                  <label className="text-sm font-medium block mb-1">물 주기</label>
                  <Select value={field.state.value} onValueChange={field.handleChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="선택하세요" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">적게</SelectItem>
                      <SelectItem value="medium">보통</SelectItem>
                      <SelectItem value="high">자주</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
            </form.Field>

            {/* Description */}
            <form.Field name="description">
              {(field) => (
                <div>
                  <label htmlFor={field.name} className="text-sm font-medium block mb-1">상품 설명</label>
                  <Textarea
                    id={field.name}
                    value={field.state.value}
                    onChange={(e) => field.handleChange(e.target.value)}
                    onBlur={field.handleBlur}
                    rows={6}
                  />
                </div>
              )}
            </form.Field>

            {/* Image Management */}
            <div className="space-y-6">
              <h3 className="font-medium text-lg">상품 이미지 관리</h3>

              {existingUrls.length > 0 && (
                <div className="grid grid-cols-4 gap-4">
                  {existingUrls.map((url, idx) => (
                    <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border group">
                      <Image src={url} alt="" fill className="object-cover" />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100"
                        onClick={() => removeExistingImage(url)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <div
                className="border-2 border-dashed border-slate-300 rounded-xl p-12 text-center cursor-pointer hover:border-emerald-500 hover:bg-emerald-50 transition-all"
                onClick={() => document.getElementById("image-upload")?.click()}
              >
                <input
                  id="image-upload"
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => onDrop(Array.from(e.target.files || []))}
                />
                <UploadCloud className="mx-auto h-16 w-16 text-slate-400" />
                <p className="mt-4 text-sm font-medium">새 이미지 추가 (클릭 또는 드래그)</p>
              </div>

              {newPreviews.length > 0 && (
                <div className="grid grid-cols-4 gap-4">
                  {newPreviews.map((preview, idx) => (
                    <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border group">
                      <Image src={preview} alt="" fill className="object-cover" />
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100"
                        onClick={() => removeNewImage(idx)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-4 pt-8">
              <Button type="button" variant="outline" onClick={() => router.back()}>
                취소
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "저장 중..." : "변경사항 저장"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}