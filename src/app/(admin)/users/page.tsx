// src/app/(admin)/users/page.tsx
"use client";

import { useEffect, useState, useMemo } from "react";
import {
  collection,
  onSnapshot,
  doc,
  deleteDoc,
  updateDoc,
  addDoc,
  writeBatch,
} from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { FirebaseUser } from "@/lib/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Plus,
  Trash2,
  Download,
  Edit,
  Eye,
  RefreshCw,
  Search,
  ShieldCheck,
  UserCog,
  Users as UsersIcon,
  AlertCircle,
  CheckCircle,
  Clock,
  XCircle,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";
import Link from "next/link";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { uuidv4 } from "zod";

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

export default function UsersPage() {
  const [users, setUsers] = useState<FirebaseUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // TanStack states
  const [sorting, setSorting] = useState<SortingState>([{ id: "createdAt", desc: true }]);
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [currentPage, setCurrentPage] = useState(1);

  // Double-click editing
  const [editingCell, setEditingCell] = useState<{ rowId: string; columnId: string } | null>(null);

  // Create user modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newUser, setNewUser] = useState<Partial<FirebaseUser>>({
    name: "",
    email: "",
    userType: "customer",
    status: "pending",
    profile: { photoURL: "" },
  });
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const pageSize = ITEMS_PER_PAGE;

  // Available filters
  const availableUserTypes = useMemo(() => {
    const typeSet = new Set<string>();
    users.forEach((user) => {
      if (user.userType && typeof user.userType === "string") {
        typeSet.add(user.userType.trim());
      }
    });
    return Array.from(typeSet).sort();
  }, [users]);

  const availableStatuses = useMemo(() => {
    const map: Record<string, number> = {};
    users.forEach((u) => {
      const s = u.status || "unknown";
      map[s] = (map[s] || 0) + 1;
    });
    return Object.entries(map).map(([status, count]) => ({ status, count }));
  }, [users]);

  // Real-time users listener
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "Users"), (snapshot) => {
      const list = snapshot.docs.map((docSnap) => ({
        uid: docSnap.id,
        ...docSnap.data(),
        createdAt: Number(docSnap.data().createdAt) || Date.now(),
      })) as FirebaseUser[];

      setUsers(list);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Reset page on filter/sort change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, typeFilter, statusFilter, sorting]);

  // Processed, filtered & sorted data
  const processedUsers = useMemo(() => {
    let result = [...users];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      result = result.filter(
        (u) =>
          u.name?.toLowerCase().includes(term) ||
          u.email?.toLowerCase().includes(term)
      );
    }

    if (typeFilter !== "all") {
      result = result.filter((u) => u.userType === typeFilter);
    }

    if (statusFilter !== "all") {
      result = result.filter((u) => u.status === statusFilter);
    }

    return result;
  }, [users, searchTerm, typeFilter, statusFilter]);

  // Apply sorting (manual)
  const sortedUsers = useMemo(() => {
    let sorted = [...processedUsers];
    if (sorting.length > 0) {
      const { id, desc } = sorting[0];
      sorted.sort((a, b) => {
        let aVal: any = (a as any)[id];
        let bVal: any = (b as any)[id];

        if (aVal == null) aVal = "";
        if (bVal == null) bVal = "";

        // Special handling for dates
        if (id === "createdAt" || id === "lastLoginAt") {
          aVal = typeof aVal === "number" ? aVal : 0;
          bVal = typeof bVal === "number" ? bVal : 0;
          return desc ? bVal - aVal : aVal - bVal;
        }

        if (typeof aVal === "number" && typeof bVal === "number") {
          return desc ? bVal - aVal : aVal - bVal;
        }

        if (aVal < bVal) return desc ? 1 : -1;
        if (aVal > bVal) return desc ? -1 : 1;
        return 0;
      });
    }
    return sorted;
  }, [processedUsers, sorting]);

  const totalPages = Math.ceil(sortedUsers.length / pageSize);
  const paginatedUsers = sortedUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const table = useReactTable({
    data: paginatedUsers,
    columns: [], // defined below
    getCoreRowModel: getCoreRowModel(),
    state: {
      sorting,
      rowSelection,
    },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getRowId: (row) => row.uid,
    manualSorting: true,
    manualPagination: true,
  });

  // Update field helper
  const updateField = async (uid: string, field: string, value: any) => {
    try {
      await updateDoc(doc(db, "Users", uid), { [field]: value });
      toast.success(`${field.charAt(0).toUpperCase() + field.slice(1)} updated`);
    } catch (err) {
      toast.error("Failed to update");
    }
  };

  // Delete single user
  const deleteUser = async (uid: string) => {
    if (!confirm("Delete this user? This cannot be undone.")) return;
    try {
      await deleteDoc(doc(db, "Users", uid));
      toast.success("User deleted");
    } catch (err) {
      toast.error("Failed to delete user");
    }
  };

  // Bulk delete
  const bulkDelete = async () => {
    const selectedIds = Object.keys(rowSelection);
    if (!selectedIds.length) return;
    if (!confirm(`Delete ${selectedIds.length} user(s)?`)) return;

    try {
      const batch = writeBatch(db);
      selectedIds.forEach((uid) => {
        batch.delete(doc(db, "Users", uid));
      });
      await batch.commit();
      toast.success(`${selectedIds.length} users deleted`);
      table.resetRowSelection();
    } catch (err) {
      toast.error("Failed to delete users");
    }
  };

  // Export CSV
  const exportToCSV = () => {
    if (!sortedUsers.length) return;

    const headers = ["Name", "Email", "User Type", "Status", "Joined", "Last Login"];
    const rows = sortedUsers.map((u) => [
      u.name || "",
      u.email || "",
      u.userType || "",
      u.status || "",
      new Date(u.createdAt).toISOString(),
      u.lastLoginAt ? new Date(u.lastLoginAt).toISOString() : "Never",
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `users_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Photo upload in create modal
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image size exceeds 5MB limit");
        return;
      }
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onload = () => setPhotoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.email || !newUser.name) {
      toast.error("Name and email are required");
      return;
    }
    if (!auth.currentUser) {
      toast.error("You must be logged in as admin");
      return;
    }

    setCreating(true);
    try {
      let photoURL = "";

      if (photoFile) {
        try {
          const formData = new FormData();
          const uniqueName = `${uuidv4()}-${photoFile.name.replace(/\s+/g, "-")}`;
          formData.append("file", photoFile);
          formData.append("filename", uniqueName);

          const res = await fetch("/api/upload", { method: "POST", body: formData });
          if (!res.ok) throw new Error("Upload failed");
          const { url } = await res.json();
          photoURL = url;
        } catch (err) {
          toast.warning("Photo upload failed — continuing without photo");
        }
      }

      await addDoc(collection(db, "Users"), {
        ...newUser,
        createdAt: Date.now(),
        profile: { ...newUser.profile, photoURL: photoURL || "" },
      });

      toast.success("User created successfully");
      setCreateModalOpen(false);
      setNewUser({ name: "", email: "", userType: "customer", status: "pending", profile: { photoURL: "" } });
      setPhotoFile(null);
      setPhotoPreview(null);
    } catch (err: any) {
      toast.error(err.message || "Failed to create user");
    } finally {
      setCreating(false);
    }
  };

  // Columns
  const columns = useMemo<ColumnDef<FirebaseUser>[]>(() => [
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
      id: "avatar",
      header: "",
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="relative group">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user.profile?.photoURL} />
              <AvatarFallback>
                {(user.name?.[0] || user.email?.[0] || "?").toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <Button
              variant="ghost"
              size="icon"
              className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-background shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => {
                const input = document.createElement("input");
                input.type = "file";
                input.accept = "image/*";
                input.onchange = async (e) => {
                  const file = (e.target as HTMLInputElement).files?.[0];
                  if (!file) return;
                  if (file.size > 5 * 1024 * 1024) {
                    toast.error("Image too large (max 5MB)");
                    return;
                  }
                  try {
                    const formData = new FormData();
                    formData.append("file", file);
                    formData.append("filename", `${user.uid}-${Date.now()}.${file.name.split(".").pop()}`);

                    const res = await fetch("/api/upload", { method: "POST", body: formData });
                    if (!res.ok) throw new Error("Upload failed");

                    const { url } = await res.json();
                    await updateDoc(doc(db, "Users", user.uid), { "profile.photoURL": url });
                    toast.success("Profile photo updated");
                  } catch (err) {
                    toast.error("Failed to update photo");
                  }
                };
                input.click();
              }}
            >
              <Edit className="h-3 w-3" />
            </Button>
          </div>
        );
      },
      enableSorting: false,
    },
    // Name
    {
      accessorKey: "name",
      header: ({ column }) => {
        const sorted = column.getIsSorted();
        return (
          <Button variant="ghost" onClick={() => column.toggleSorting()} className="pl-0 hover:bg-transparent">
            Name
            {sorted === "asc" ? <ArrowUp className="ml-2 h-4 w-4" /> :
             sorted === "desc" ? <ArrowDown className="ml-2 h-4 w-4" /> :
             <ArrowUpDown className="ml-2 h-4 w-4" />}
          </Button>
        );
      },
      cell: ({ row }) => {
        const isEditing = editingCell?.rowId === row.original.uid && editingCell?.columnId === "name";
        const value = row.original.name || "";

        if (isEditing) {
          return (
            <Input
              autoFocus
              defaultValue={value}
              onBlur={async (e) => {
                const newVal = e.target.value.trim();
                if (newVal && newVal !== value) await updateField(row.original.uid, "name", newVal);
                setEditingCell(null);
              }}
              onKeyDown={(e) => e.key === "Escape" && setEditingCell(null)}
              className="w-full"
            />
          );
        }
        return (
          <div
            className="cursor-pointer py-1 px-2 hover:bg-muted rounded font-medium"
            onDoubleClick={() => setEditingCell({ rowId: row.original.uid, columnId: "name" })}
          >
            {value || "—"}
          </div>
        );
      },
    },
    // Email
    {
      accessorKey: "email",
      header: ({ column }) => {
        const sorted = column.getIsSorted();
        return (
          <Button variant="ghost" onClick={() => column.toggleSorting()} className="pl-0 hover:bg-transparent">
            Email
            {sorted === "asc" ? <ArrowUp className="ml-2 h-4 w-4" /> :
             sorted === "desc" ? <ArrowDown className="ml-2 h-4 w-4" /> :
             <ArrowUpDown className="ml-2 h-4 w-4" />}
          </Button>
        );
      },
      cell: ({ row }) => <span className="text-muted-foreground">{row.original.email || "—"}</span>,
    },
    // User Type
    {
      accessorKey: "userType",
      header: ({ column }) => {
        const sorted = column.getIsSorted();
        return (
          <Button variant="ghost" onClick={() => column.toggleSorting()} className="pl-0 hover:bg-transparent">
            Type
            {sorted === "asc" ? <ArrowUp className="ml-2 h-4 w-4" /> :
             sorted === "desc" ? <ArrowDown className="ml-2 h-4 w-4" /> :
             <ArrowUpDown className="ml-2 h-4 w-4" />}
          </Button>
        );
      },
      cell: ({ row }) => {
        const isEditing = editingCell?.rowId === row.original.uid && editingCell?.columnId === "userType";
        const value = row.original.userType || "customer";

        if (isEditing) {
          return (
            <Select value={value} onValueChange={async (newVal) => {
              await updateField(row.original.uid, "userType", newVal);
              setEditingCell(null);
            }}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {availableUserTypes.length > 0
                  ? availableUserTypes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)
                  : ["admin", "manager", "customer", "worker"].map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
              </SelectContent>
            </Select>
          );
        }
        return (
          <div className="cursor-pointer" onDoubleClick={() => setEditingCell({ rowId: row.original.uid, columnId: "userType" })}>
            {getUserTypeBadge(value)}
          </div>
        );
      },
    },
    // Status
    {
      accessorKey: "status",
      header: ({ column }) => {
        const sorted = column.getIsSorted();
        return (
          <Button variant="ghost" onClick={() => column.toggleSorting()} className="pl-0 hover:bg-transparent">
            Status
            {sorted === "asc" ? <ArrowUp className="ml-2 h-4 w-4" /> :
             sorted === "desc" ? <ArrowDown className="ml-2 h-4 w-4" /> :
             <ArrowUpDown className="ml-2 h-4 w-4" />}
          </Button>
        );
      },
      cell: ({ row }) => {
        const isEditing = editingCell?.rowId === row.original.uid && editingCell?.columnId === "status";
        const value = row.original.status || "pending";

        if (isEditing) {
          return (
            <Select value={value} onValueChange={async (newVal) => {
              await updateField(row.original.uid, "status", newVal);
              setEditingCell(null);
            }}>
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          );
        }
        return (
          <div className="cursor-pointer" onDoubleClick={() => setEditingCell({ rowId: row.original.uid, columnId: "status" })}>
            {getStatusBadge(value)}
          </div>
        );
      },
    },
    // Joined Date
    {
      accessorKey: "createdAt",
      header: ({ column }) => {
        const sorted = column.getIsSorted();
        return (
          <Button variant="ghost" onClick={() => column.toggleSorting()} className="pl-0 hover:bg-transparent">
            Joined
            {sorted === "asc" ? <ArrowUp className="ml-2 h-4 w-4" /> :
             sorted === "desc" ? <ArrowDown className="ml-2 h-4 w-4" /> :
             <ArrowUpDown className="ml-2 h-4 w-4" />}
          </Button>
        );
      },
      cell: ({ row }) => {
        const date = new Date(row.original.createdAt);
        return (
          <span className="text-sm text-muted-foreground">
            {format(date, "yyyy-MM-dd HH:mm")}
          </span>
        );
      },
    },
    // Last Login (New Column)
    {
      accessorKey: "lastLoginAt",
      header: ({ column }) => {
        const sorted = column.getIsSorted();
        return (
          <Button variant="ghost" onClick={() => column.toggleSorting()} className="pl-0 hover:bg-transparent">
            Last Login
            {sorted === "asc" ? <ArrowUp className="ml-2 h-4 w-4" /> :
             sorted === "desc" ? <ArrowDown className="ml-2 h-4 w-4" /> :
             <ArrowUpDown className="ml-2 h-4 w-4" />}
          </Button>
        );
      },
      cell: ({ row }) => {
        const lastLoginAt = row.original.lastLoginAt;
        return (
          <span className="text-sm text-muted-foreground">
            {lastLoginAt 
              ? format(new Date(lastLoginAt), "yyyy-MM-dd HH:mm")
              : "Never"}
          </span>
        );
      },
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="flex items-center justify-end gap-1">
            <Button variant="ghost" size="icon" asChild title="View">
              <Link href={`/users/${user.uid}`}>
                <Eye className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="ghost" size="icon" asChild title="Edit">
              <Link href={`/users/${user.uid}/edit`}>
                <Edit className="h-4 w-4" />
              </Link>
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="icon" title="Delete">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete user?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete {user.name || user.email}. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive hover:bg-destructive/90"
                    onClick={() => deleteUser(user.uid)}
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
  ], [editingCell, availableUserTypes]);

  table.setOptions((prev) => ({ ...prev, columns }));

  const selectedCount = Object.keys(rowSelection).length;

  const goToFirst = () => setCurrentPage(1);
  const goToLast = () => setCurrentPage(totalPages || 1);
  const goToPrev = () => setCurrentPage((p) => Math.max(1, p - 1));
  const goToNext = () => setCurrentPage((p) => Math.min(totalPages, p + 1));

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Users Management</h1>
        <Button onClick={() => setCreateModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Create User
        </Button>
      </div>

      <div className="relative w-full max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by name or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="User Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            {availableUserTypes.map((type) => (
              <SelectItem key={type} value={type}>
                {type} ({users.filter((u) => u.userType === type).length})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            {availableStatuses.map(({ status, count }) => (
              <SelectItem key={status} value={status}>
                <span className="flex items-center gap-2">
                  <span className={cn(
                    "px-2 py-0.5 rounded text-xs text-white",
                    status === "active" && "bg-green-600",
                    status === "pending" && "bg-yellow-500",
                    status === "inactive" && "bg-red-600"
                  )}>
                    {status}
                  </span>
                  <span className="text-xs text-muted-foreground">({count})</span>
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button variant="outline" onClick={exportToCSV} disabled={!sortedUsers.length}>
          <Download className="h-4 w-4 mr-2" />
          Export CSV
        </Button>

        <Button variant="outline" size="icon" onClick={() => window.location.reload()}>
          <RefreshCw className="h-4 w-4" />
        </Button>

        {selectedCount > 0 && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">
                Delete {selectedCount}
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete {selectedCount} user(s)?</AlertDialogTitle>
                <AlertDialogDescription>This action cannot be undone.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={bulkDelete}>
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12 text-muted-foreground">Loading users...</div>
      ) : (
        <>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <TableHead key={header.id}>
                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>
              <TableBody>
                {table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id} data-state={row.getIsSelected() ? "selected" : undefined}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell key={cell.id}>
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={9} className="h-24 text-center">
                      No users found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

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
            {Math.min(currentPage * pageSize, sortedUsers.length)} of{" "}
            {sortedUsers.length} users
          </div>
        </>
      )}

      {/* Create User Dialog - unchanged */}
      <Dialog open={createModalOpen} onOpenChange={setCreateModalOpen}>
        {/* ... same dialog content as before ... */}
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Create New User</DialogTitle>
            <DialogDescription>
              Fill in the details to add a new user. Profile photo is optional.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateUser} className="space-y-6 py-4">
            {/* Form fields same as before */}
            <div className="grid gap-4">
              <div className="space-y-2">
                <Label htmlFor="new-name">Full Name *</Label>
                <Input id="new-name" value={newUser.name || ""} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} placeholder="John Doe" required />
              </div>

              <div className="space-y-2">
                <Label htmlFor="new-email">Email *</Label>
                <Input id="new-email" type="email" value={newUser.email || ""} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} placeholder="user@example.com" required />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="new-type">User Type</Label>
                  <Select value={newUser.userType} onValueChange={(v) => setNewUser({ ...newUser, userType: v as any })}>
                    <SelectTrigger id="new-type"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="customer">Customer</SelectItem>
                      <SelectItem value="worker">Worker</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="new-status">Status</Label>
                  <Select value={newUser.status} onValueChange={(v) => setNewUser({ ...newUser, status: v as any })}>
                    <SelectTrigger id="new-status"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="photo-upload">Profile Photo (optional)</Label>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <Input id="photo-upload" type="file" accept="image/*" onChange={handlePhotoChange} />
                  </div>
                  {photoPreview && (
                    <div className="relative h-16 w-16 rounded-full overflow-hidden border bg-muted flex-shrink-0">
                      <Image src={photoPreview} alt="Preview" fill className="object-cover" />
                    </div>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">Supported: JPG, PNG — max 5MB.</p>
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setCreateModalOpen(false)} disabled={creating}>Cancel</Button>
              <Button type="submit" disabled={creating}>
                {creating ? "Creating..." : "Create User"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Badge helpers (unchanged)
function getUserTypeBadge(type: string) {
  const colors: Record<string, string> = {
    admin: "bg-purple-600",
    manager: "bg-blue-600",
    customer: "bg-green-600",
    worker: "bg-orange-600",
  };

  const icons = {
    admin: <ShieldCheck className="h-3.5 w-3.5 mr-1" />,
    manager: <UserCog className="h-3.5 w-3.5 mr-1" />,
    customer: <UsersIcon className="h-3.5 w-3.5 mr-1" />,
    worker: <AlertCircle className="h-3.5 w-3.5 mr-1" />,
  };

  return (
    <Badge className={colors[type] || "bg-gray-600"}>
      {icons[type as keyof typeof icons]}
      {type}
    </Badge>
  );
}

function getStatusBadge(status: string) {
  const config: Record<string, any> = {
    active: { class: "bg-green-600 text-white", icon: <CheckCircle className="h-3.5 w-3.5 mr-1" /> },
    pending: { class: "bg-yellow-500 text-white", icon: <Clock className="h-3.5 w-3.5 mr-1" /> },
    inactive: { class: "bg-red-600 text-white", icon: <XCircle className="h-3.5 w-3.5 mr-1" /> },
  };

  const item = config[status] || { class: "bg-gray-500 text-white", icon: null };

  return (
    <Badge className={item.class}>
      {item.icon}
      {status}
    </Badge>
  );
}