// src/app/(admin)/products/new/page.tsx
"use client";

import { useForm } from "@tanstack/react-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useRouter } from "next/navigation";

export default function NewProductPage() {
  const router = useRouter();

  const form = useForm({
    defaultValues: {
      product: "",
      branch: "",
      quantity: 0,
      price: "",
      size: "",
      description: "",
      sunlight: "",
      waterNeeds: "",
      fragrance: false,
      difficulty: "" as "easy" | "medium" | "hard" | "",
      floweringPeriod: "",
      wintering: "",
      edible: false,
      recommended: false,
      soldout: false,
    },

    onSubmit: async ({ value }) => {
      try {
        const productData = {
          product: value.product,
          branch: value.branch,
          quantity: value.quantity,
          price: value.price ? Number(value.price) : undefined,
          size: value.size || undefined,
          recommended: value.recommended,
          soldout: value.soldout,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        const detailData = {
          product: value.product,
          description: value.description,
          sunlight: value.sunlight,
          waterNeeds: value.waterNeeds,
          fragrance: value.fragrance,
          difficulty: value.difficulty || undefined,
          floweringPeriod: value.floweringPeriod,
          wintering: value.wintering,
          edible: value.edible,
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        console.log("Saving Product:", productData);
        console.log("Saving Detail:", detailData);

        alert("상품이 성공적으로 등록되었습니다!");
        router.push("/admin/products");
      } catch (error) {
        console.error(error);
        alert("상품 등록 중 오류가 발생했습니다.");
      }
    },
  });

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">새 상품 등록</h1>
        <Button variant="outline" onClick={() => router.back()}>
          취소
        </Button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          form.handleSubmit();
        }}
        className="space-y-8"
      >
        {/* Basic Information */}
        <div className="space-y-6">
          <form.Field
            name="product"
            validators={{
              onBlur: ({ value }) => !value ? "상품명을 입력해주세요" : undefined,
            }}
          >
            {(field) => (
              <div>
                <Label htmlFor={field.name}>상품명 *</Label>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                />
                {field.state.meta.errors.length > 0 && (
                  <p className="text-red-500 text-sm mt-1">{field.state.meta.errors.join(", ")}</p>
                )}
              </div>
            )}
          </form.Field>

          <div className="grid grid-cols-2 gap-6">
            <form.Field name="price">
              {(field) => (
                <div>
                  <Label htmlFor={field.name}>가격</Label>
                  <Input
                    id={field.name}
                    type="number"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="5000"
                  />
                </div>
              )}
            </form.Field>

            <form.Field name="size">
              {(field) => (
                <div>
                  <Label htmlFor={field.name}>사이즈</Label>
                  <Input
                    id={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="15cm"
                  />
                </div>
              )}
            </form.Field>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <form.Field
              name="branch"
              validators={{
                onBlur: ({ value }) => !value ? "지점을 입력해주세요" : undefined,
              }}
            >
              {(field) => (
                <div>
                  <Label htmlFor={field.name}>지점 *</Label>
                  <Input
                    id={field.name}
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                  />
                  {field.state.meta.errors.length > 0 && (
                    <p className="text-red-500 text-sm mt-1">{field.state.meta.errors.join(", ")}</p>
                  )}
                </div>
              )}
            </form.Field>

            <form.Field name="quantity">
              {(field) => (
                <div>
                  <Label htmlFor={field.name}>수량</Label>
                  <Input
                    id={field.name}
                    type="number"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(Number(e.target.value))}
                  />
                </div>
              )}
            </form.Field>
          </div>
        </div>

        {/* Status Switches */}
        <div className="flex gap-8 p-4 border rounded-lg bg-gray-50">
          <form.Field name="recommended">
            {(field) => (
              <div className="flex items-center gap-3">
                <Switch
                  checked={field.state.value}
                  onCheckedChange={field.handleChange}
                />
                <Label>추천 상품</Label>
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
                <Label>품절</Label>
              </div>
            )}
          </form.Field>
        </div>

        {/* Detailed Information */}
        <div className="space-y-6 border-t pt-8">
          <h2 className="text-xl font-semibold">상세 정보</h2>

          <form.Field name="description">
            {(field) => (
              <div>
                <Label>상품 설명</Label>
                <Textarea
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  rows={5}
                  placeholder="상품 설명을 입력해주세요"
                />
              </div>
            )}
          </form.Field>

          <div className="grid grid-cols-2 gap-6">
            <form.Field name="sunlight">
              {(field) => (
                <div>
                  <Label>일조량</Label>
                  <Input
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="부분음지"
                  />
                </div>
              )}
            </form.Field>

            <form.Field name="waterNeeds">
              {(field) => (
                <div>
                  <Label>물주기</Label>
                  <Input
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    placeholder="중간"
                  />
                </div>
              )}
            </form.Field>
          </div>
        </div>

        <Button type="submit" className="w-full py-6 text-lg">
          상품 등록하기
        </Button>
      </form>
    </div>
  );
}