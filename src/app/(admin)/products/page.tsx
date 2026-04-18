// src/app/(admin)/products/page.tsx
"use client";

import { useEffect, useState, useMemo } from "react";
import { collection, onSnapshot, doc, deleteDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Product } from "@/lib/types"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Star, StarOff, Eye, Edit, Trash2, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "sonner";
import { 
  AlertDialog, 
  AlertDialogTrigger, 
  AlertDialogContent, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogAction, 
  AlertDialogCancel 
} from "@/components/ui/alert-dialog";

import {
  useReactTable,
  getCoreRowModel,
  ColumnDef,
  SortingState,
  RowSelectionState,
  flexRender,
} from "@tanstack/react-table";

import PaginationControls from "@/app/(public)/components/Common/PaginationControls";

const ITEMS_PER_PAGE = 10;

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [recommendedFilter, setRecommendedFilter] = useState<"all" | "recommended" | "not-recommended">("all");
  const [soldoutFilter, setSoldoutFilter] = useState<"all" | "soldout" | "selling">("all");
  const [fragranceFilter, setFragranceFilter] = useState<"all" | "true" | "false">("all");
  const [edibleFilter, setEdibleFilter] = useState<"all" | "true" | "false">("all");
  const [sizeFilter, setSizeFilter] = useState<string>("all");

  // TanStack Table states
  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [currentPage, setCurrentPage] = useState(1);

  // Double-click editing state
  const [editingCell, setEditingCell] = useState<{ rowId: string; columnId: string } | null>(null);

  const pageSize = ITEMS_PER_PAGE;

  // Reset to first page when filters or sorting change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, recommendedFilter, soldoutFilter, fragranceFilter, edibleFilter, sizeFilter, sorting]);

  // Real-time listener
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "Sangfum"), (snapshot) => {
      const list: Product[] = snapshot.docs.map((docSnap) => {
        const val = docSnap.data() as any;

        return {
          id: docSnap.id,
          product: val.product || "",
          size: val.size || "",
          quantity: val.quantity || "",
          recommended: !!val.recommended,
          soldout: val.soldout === "soldout" || val.soldout === true || val.soldout === "품절",
          urls: Array.isArray(val.urls) ? val.urls : [],
          createdAt: typeof val.createdAt === "number"
            ? val.createdAt
            : (val.createdAt?.seconds ? val.createdAt.seconds * 1000 : Date.now()),
          detail: val.detail || { product: val.product || "" },
          fragrance: !!(val.detail?.fragrance === "true" || val.detail?.fragrance === true),
          edible: !!val.detail?.edible,
        };
      });

      setProducts(list);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Processed & filtered products
  const processedProducts = useMemo(() => {
    let result = [...products];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter((p) =>
        p.product.toLowerCase().includes(term) || 
        (p.size || "").toLowerCase().includes(term)
      );
    }

    if (recommendedFilter !== "all") {
      result = result.filter((p) =>
        recommendedFilter === "recommended" ? p.recommended : !p.recommended
      );
    }

    if (soldoutFilter !== "all") {
      const isSoldout = soldoutFilter === "soldout";
      result = result.filter((p) => p.soldout === isSoldout);
    }

    if (fragranceFilter !== "all") {
      const isFragrant = fragranceFilter === "true";
      result = result.filter((p) => p.fragrance === isFragrant);
    }

    if (edibleFilter !== "all") {
      const isEdible = edibleFilter === "true";
      result = result.filter((p) => p.edible === isEdible);
    }

    if (sizeFilter !== "all") {
      result = result.filter((p) => p.size === sizeFilter);
    }

    return result;
  }, [products, searchTerm, recommendedFilter, soldoutFilter, fragranceFilter, edibleFilter, sizeFilter]);

  // Apply sorting manually (so it works on full dataset before pagination)
  const sortedProducts = useMemo(() => {
    let sorted = [...processedProducts];
    if (sorting.length > 0) {
      const { id, desc } = sorting[0];
      sorted.sort((a, b) => {
        let aVal: any = a[id as keyof Product];
        let bVal: any = b[id as keyof Product];

        if (typeof aVal === "boolean") {
          aVal = aVal ? 1 : 0;
          bVal = bVal ? 1 : 0;
        }
        if (aVal == null) aVal = "";
        if (bVal == null) bVal = "";

        if (aVal < bVal) return desc ? 1 : -1;
        if (aVal > bVal) return desc ? -1 : 1;
        return 0;
      });
    }
    return sorted;
  }, [processedProducts, sorting]);

  // Pagination
  const totalPages = Math.ceil(sortedProducts.length / pageSize);
  const paginatedProducts = sortedProducts.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const table = useReactTable({
    data: paginatedProducts,
    columns: [], // defined below
    getCoreRowModel: getCoreRowModel(),
    state: {
      sorting,
      rowSelection,
    },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getRowId: (row) => row.id,
    manualSorting: true,
    manualPagination: true,
  });

  const sizeOptions = ["10cm", "15cm", "18cm", "21cm", "24cm", "30cm"];

  // Update field in Firestore
  const updateField = async (productId: string, field: string, value: any) => {
    try {
      let updateData: Record<string, any> = {};

      if (field === "product") {
        updateData.product = value;
      } else if (field === "size") {
        updateData.size = value;
      } else if (field === "fragrance") {
        updateData["detail.fragrance"] = value ? "true" : "false";
      } else if (field === "edible") {
        updateData["detail.edible"] = value;
      } else if (field === "recommended") {
        updateData.recommended = value;
      } else if (field === "soldout") {
        updateData.soldout = value ? "soldout" : "selling";
      }

      await updateDoc(doc(db, "Sangfum", productId), updateData);
      toast.success(`${field === "soldout" ? "Status" : field.charAt(0).toUpperCase() + field.slice(1)} updated`);
    } catch (err) {
      toast.error("Failed to update");
    }
  };

  // Columns with double-click editing + single sorting icon
  const columns = useMemo<ColumnDef<Product>[]>(() => [
    {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          checked={table.getIsAllRowsSelected()}
          onCheckedChange={(value) => table.toggleAllRowsSelected(!!value)}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
        />
      ),
      enableSorting: false,
    },
    {
      id: "image",
      header: "Image",
      cell: ({ row }) => {
        const urls = row.original.urls || [];
        return urls[0] ? (
          <div className="relative w-12 h-12">
            <Image src={urls[0]} alt={row.original.product} fill className="object-cover rounded-md" />
          </div>
        ) : (
          <div className="w-12 h-12 bg-muted flex items-center justify-center text-xs rounded-md">No img</div>
        );
      },
      enableSorting: false,
    },
    // Product Name - double-click to edit
    {
      accessorKey: "product",
      header: ({ column }) => {
        const sorted = column.getIsSorted();
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting()}
            className="pl-0 hover:bg-transparent"
          >
            Name
            {sorted === "asc" ? <ArrowUp className="ml-2 h-4 w-4" /> : 
             sorted === "desc" ? <ArrowDown className="ml-2 h-4 w-4" /> : 
             <ArrowUpDown className="ml-2 h-4 w-4" />}
          </Button>
        );
      },
      cell: ({ row }) => {
        const isEditing = editingCell?.rowId === row.original.id && editingCell?.columnId === "product";
        const value = row.original.product;

        if (isEditing) {
          return (
            <Input
              autoFocus
              defaultValue={value}
              onBlur={async (e) => {
                const newVal = e.target.value.trim();
                if (newVal && newVal !== value) {
                  await updateField(row.original.id, "product", newVal);
                }
                setEditingCell(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") setEditingCell(null);
              }}
              className="w-full"
            />
          );
        }

        return (
          <div
            className="cursor-pointer py-1 px-2 hover:bg-muted rounded"
            onDoubleClick={() => setEditingCell({ rowId: row.original.id, columnId: "product" })}
          >
            {value || "—"}
          </div>
        );
      },
    },
    // Size - double-click to edit
    {
      accessorKey: "size",
      header: ({ column }) => {
        const sorted = column.getIsSorted();
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting()}
            className="pl-0 hover:bg-transparent"
          >
            Size
            {sorted === "asc" ? <ArrowUp className="ml-2 h-4 w-4" /> : 
             sorted === "desc" ? <ArrowDown className="ml-2 h-4 w-4" /> : 
             <ArrowUpDown className="ml-2 h-4 w-4" />}
          </Button>
        );
      },
      cell: ({ row }) => {
        const isEditing = editingCell?.rowId === row.original.id && editingCell?.columnId === "size";
        const value = row.original.size || "";

        if (isEditing) {
          return (
            <Input
              autoFocus
              defaultValue={value}
              onBlur={async (e) => {
                const newVal = e.target.value.trim();
                if (newVal && newVal !== value) {
                  await updateField(row.original.id, "size", newVal);
                }
                setEditingCell(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") setEditingCell(null);
              }}
              className="w-28"
            />
          );
        }

        return (
          <div
            className="cursor-pointer py-1 px-2 hover:bg-muted rounded"
            onDoubleClick={() => setEditingCell({ rowId: row.original.id, columnId: "size" })}
          >
            {value || "—"}
          </div>
        );
      },
    },
    {
      accessorKey: "quantity",
      header: ({ column }) => {
        const sorted = column.getIsSorted();
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting()}
            className="pl-0 hover:bg-transparent"
          >
            Quantity
            {sorted === "asc" ? <ArrowUp className="ml-2 h-4 w-4" /> : 
             sorted === "desc" ? <ArrowDown className="ml-2 h-4 w-4" /> : 
             <ArrowUpDown className="ml-2 h-4 w-4" />}
          </Button>
        );
      },
    },
    // Fragrance - Yes/No + double-click checkbox
    {
      accessorKey: "fragrance",
      header: ({ column }) => {
        const sorted = column.getIsSorted();
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting()}
            className="pl-0 hover:bg-transparent"
          >
            Fragrance
            {sorted === "asc" ? <ArrowUp className="ml-2 h-4 w-4" /> : 
             sorted === "desc" ? <ArrowDown className="ml-2 h-4 w-4" /> : 
             <ArrowUpDown className="ml-2 h-4 w-4" />}
          </Button>
        );
      },
      cell: ({ row }) => {
        const isEditing = editingCell?.rowId === row.original.id && editingCell?.columnId === "fragrance";
        const value = row.original.fragrance;

        if (isEditing) {
          return (
            <Checkbox
              checked={value}
              onCheckedChange={async (checked) => {
                await updateField(row.original.id, "fragrance", checked);
                setEditingCell(null);
              }}
              autoFocus
            />
          );
        }

        return (
          <div
            className="cursor-pointer py-1 px-2 hover:bg-muted rounded"
            onDoubleClick={() => setEditingCell({ rowId: row.original.id, columnId: "fragrance" })}
          >
            <span className={value ? "text-emerald-600 font-medium" : "text-slate-400"}>
              {value ? "Yes" : "No"}
            </span>
          </div>
        );
      },
    },
    // Edible - Yes/No + double-click checkbox
    {
      accessorKey: "edible",
      header: ({ column }) => {
        const sorted = column.getIsSorted();
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting()}
            className="pl-0 hover:bg-transparent"
          >
            Edible
            {sorted === "asc" ? <ArrowUp className="ml-2 h-4 w-4" /> : 
             sorted === "desc" ? <ArrowDown className="ml-2 h-4 w-4" /> : 
             <ArrowUpDown className="ml-2 h-4 w-4" />}
          </Button>
        );
      },
      cell: ({ row }) => {
        const isEditing = editingCell?.rowId === row.original.id && editingCell?.columnId === "edible";
        const value = row.original.edible;

        if (isEditing) {
          return (
            <Checkbox
              checked={value}
              onCheckedChange={async (checked) => {
                await updateField(row.original.id, "edible", checked);
                setEditingCell(null);
              }}
              autoFocus
            />
          );
        }

        return (
          <div
            className="cursor-pointer py-1 px-2 hover:bg-muted rounded"
            onDoubleClick={() => setEditingCell({ rowId: row.original.id, columnId: "edible" })}
          >
            <span className={value ? "text-emerald-600 font-medium" : "text-slate-400"}>
              {value ? "Yes" : "No"}
            </span>
          </div>
        );
      },
    },
    // Recommended - Yes/No + double-click checkbox
    {
      accessorKey: "recommended",
      header: ({ column }) => {
        const sorted = column.getIsSorted();
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting()}
            className="pl-0 hover:bg-transparent"
          >
            Recommended
            {sorted === "asc" ? <ArrowUp className="ml-2 h-4 w-4" /> : 
             sorted === "desc" ? <ArrowDown className="ml-2 h-4 w-4" /> : 
             <ArrowUpDown className="ml-2 h-4 w-4" />}
          </Button>
        );
      },
      cell: ({ row }) => {
        const isEditing = editingCell?.rowId === row.original.id && editingCell?.columnId === "recommended";
        const value = row.original.recommended;

        if (isEditing) {
          return (
            <Checkbox
              checked={value}
              onCheckedChange={async (checked) => {
                await updateField(row.original.id, "recommended", checked);
                setEditingCell(null);
              }}
              autoFocus
            />
          );
        }

        return (
          <div
            className="cursor-pointer py-1 px-2 hover:bg-muted rounded"
            onDoubleClick={() => setEditingCell({ rowId: row.original.id, columnId: "recommended" })}
          >
            <span className={value ? "text-emerald-600 font-medium" : "text-slate-400"}>
              {value ? "Yes" : "No"}
            </span>
          </div>
        );
      },
    },
    // Soldout - double-click to show Select
    {
      accessorKey: "soldout",
      header: ({ column }) => {
        const sorted = column.getIsSorted();
        return (
          <Button
            variant="ghost"
            onClick={() => column.toggleSorting()}
            className="pl-0 hover:bg-transparent"
          >
            Sold Out
            {sorted === "asc" ? <ArrowUp className="ml-2 h-4 w-4" /> : 
             sorted === "desc" ? <ArrowDown className="ml-2 h-4 w-4" /> : 
             <ArrowUpDown className="ml-2 h-4 w-4" />}
          </Button>
        );
      },
      cell: ({ row }) => {
        const isEditing = editingCell?.rowId === row.original.id && editingCell?.columnId === "soldout";
        const isSoldout = row.original.soldout;

        if (isEditing) {
          return (
            <Select
              value={isSoldout ? "soldout" : "selling"}
              onValueChange={async (value) => {
                await updateField(row.original.id, "soldout", value === "soldout");
                setEditingCell(null);
              }}
              open // keep open until selection
            >
              <SelectTrigger className="w-[130px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="selling">Selling</SelectItem>
                <SelectItem value="soldout">Sold Out</SelectItem>
              </SelectContent>
            </Select>
          );
        }

        return (
          <div
            className="cursor-pointer"
            onDoubleClick={() => setEditingCell({ rowId: row.original.id, columnId: "soldout" })}
          >
            <Badge variant={isSoldout ? "destructive" : "secondary"}>
              {isSoldout ? "Sold Out" : "Selling"}
            </Badge>
          </div>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const product = row.original;
        return (
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/products/${product.id}/detail`}>
                <Eye className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" asChild>
              <Link href={`/products/${product.id}/edit`}>
                <Edit className="h-4 w-4" />
              </Link>
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete "{product.product}"?</AlertDialogTitle>
                  <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive hover:bg-destructive/90"
                    onClick={() => deleteProduct(product.id)}
                  >
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        );
      },
      enableSorting: false,
    },
  ], [editingCell]); // re-render columns when editing changes

  // Attach columns to table
  table.setOptions((prev) => ({
    ...prev,
    columns,
  }));

  const selectedCount = table.getSelectedRowModel().rows.length;

  const deleteProduct = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    try {
      await deleteDoc(doc(db, "Sangfum", id));
      toast.success("Product deleted");
    } catch (err) {
      toast.error("Failed to delete");
    }
  };

  const bulkDelete = async () => {
    const selectedRows = table.getSelectedRowModel().rows;
    const ids = selectedRows.map((row) => row.original.id);
    if (!ids.length) return;

    if (!confirm(`Delete ${ids.length} product(s)?`)) return;

    try {
      await Promise.all(ids.map((id) => deleteDoc(doc(db, "Sangfum", id))));
      toast.success(`${ids.length} products deleted`);
      table.resetRowSelection();
    } catch (err) {
      toast.error("Failed to delete products");
    }
  };

  const goToFirst = () => setCurrentPage(1);
  const goToLast = () => setCurrentPage(totalPages || 1);
  const goToPrev = () => setCurrentPage((p) => Math.max(1, p - 1));
  const goToNext = () => setCurrentPage((p) => Math.min(totalPages, p + 1));

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Top row: Title + Search + Add Button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Products</h1>
        <div className="flex items-center gap-3 flex-1 max-w-md">
          <Input
            placeholder="Search by name or size..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Button asChild>
            <Link href="/products/new">
              <Plus className="h-4 w-4 mr-2" /> Add New Plant
            </Link>
          </Button>
        </div>
      </div>

      {/* Filters row - directly below search/add */}
      <div className="flex flex-wrap items-center gap-3">
        <Select value={recommendedFilter} onValueChange={(v: any) => setRecommendedFilter(v)}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Recommended" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Recommended</SelectItem>
            <SelectItem value="recommended">Recommended</SelectItem>
            <SelectItem value="not-recommended">Not Recommended</SelectItem>
          </SelectContent>
        </Select>

        <Select value={soldoutFilter} onValueChange={(v: any) => setSoldoutFilter(v)}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="selling">Selling</SelectItem>
            <SelectItem value="soldout">Sold Out</SelectItem>
          </SelectContent>
        </Select>

        <Select value={fragranceFilter} onValueChange={(v: any) => setFragranceFilter(v)}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Fragrance" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Fragrance</SelectItem>
            <SelectItem value="true">Fragrant</SelectItem>
            <SelectItem value="false">Not Fragrant</SelectItem>
          </SelectContent>
        </Select>

        <Select value={edibleFilter} onValueChange={(v: any) => setEdibleFilter(v)}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Edible" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Edible</SelectItem>
            <SelectItem value="true">Edible</SelectItem>
            <SelectItem value="false">Not Edible</SelectItem>
          </SelectContent>
        </Select>

        <Select value={sizeFilter} onValueChange={setSizeFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Size" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Sizes</SelectItem>
            {sizeOptions.map((size) => (
              <SelectItem key={size} value={size}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {selectedCount > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">
                Delete {selectedCount}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete {selectedCount} product(s)?</AlertDialogTitle>
                <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive hover:bg-destructive/90"
                  onClick={bulkDelete}
                >
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading products...</div>
      ) : (
        <>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id}>
                        {header.isPlaceholder
                          ? null
                          : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() ? "selected" : undefined}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="h-24 text-center">
                      No products found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Dynamic Pagination */}
          {totalPages > 0 && (
            <PaginationControls
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              goToFirst={goToFirst}
              goToLast={goToLast}
              goToPrev={goToPrev}
              goToNext={goToNext}
            />
          )}

          <div className="text-sm text-muted-foreground text-center">
            Showing {(currentPage - 1) * pageSize + 1} to{" "}
            {Math.min(currentPage * pageSize, sortedProducts.length)} of{" "}
            {sortedProducts.length} products
          </div>
        </>
      )}
    </div>
  );
}