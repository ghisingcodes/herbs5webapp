"use client";

import { useState, useEffect, useRef } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Edit, Check, X } from "lucide-react";
import { toast } from "sonner";
import { auth } from "@/lib/firebase";
import { cn } from "@/lib/utils";

type EditableCellProps = {
  uid: string;
  field: "userType" | "status";
  initialValue: string;
  options: string[];
  getDisplay: (val: string) => React.ReactNode;
  onOptimisticUpdate: (
    uid: string,
    field: string,
    newValue: string
  ) => void;
  onRollback: (uid: string, field: string, oldValue: string) => void;
};

export function EditableCell({
  uid,
  field,
  initialValue,
  options,
  getDisplay,
  onOptimisticUpdate,
  onRollback,
}: EditableCellProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [value, setValue] = useState(initialValue);
  const [saving, setSaving] = useState(false);
  const triggerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  const startEditing = () => setIsEditing(true);

  const cancel = () => {
    setValue(initialValue);
    setIsEditing(false);
  };

  const save = async () => {
    if (!uid) {
      toast.error("Invalid UID");
      return;
    }

    if (value === initialValue) {
      setIsEditing(false);
      return;
    }

    setSaving(true);

    // Optimistic UI update
    onOptimisticUpdate(uid, field, value);

    try {
      const token = await auth.currentUser?.getIdToken();
      if (!token) throw new Error("Not authenticated");

      const res = await fetch(`/api/admin/users/${uid}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ [field]: value }),
      });

      if (!res.ok) {
        const err = await res.text();
        throw new Error(err || "Update failed");
      }

      toast.success(
        `${field === "userType" ? "Type" : "Status"} updated`
      );
      setIsEditing(false);
    } catch (err: any) {
      console.error(err);
      toast.error(`Failed to update ${field}`);

      // rollback
      onRollback(uid, field, initialValue);
      setValue(initialValue);
    } finally {
      setSaving(false);
    }
  };

  const getStatusColor = (val: string) => {
    return cn(
      "px-2 py-0.5 rounded text-xs font-medium text-white",
      val === "active" && "bg-green-600",
      val === "pending" && "bg-yellow-500",
      val === "inactive" && "bg-red-600",
      !["active", "pending", "inactive"].includes(val) && "bg-gray-500"
    );
  };

  // ───────────────── DISPLAY MODE ─────────────────
  if (!isEditing) {
    return (
      <div
        className={cn(
          "group flex items-center justify-between px-3 py-1.5 -mx-3 rounded-md",
          "hover:bg-muted/60 cursor-pointer min-h-[38px] transition-colors"
        )}
        onClick={startEditing}
      >
        <div className="flex-1 pr-2">{getDisplay(value)}</div>

        <span
          className={cn(
            "text-xs text-muted-foreground/70 opacity-0 group-hover:opacity-100",
            "transition-opacity duration-150 flex items-center gap-1"
          )}
        >
          <Edit className="h-3.5 w-3.5" />
          Edit
        </span>
      </div>
    );
  }

  // ───────────────── EDIT MODE ─────────────────
  return (
    <div className="flex items-center gap-1 px-1 py-0.5 -mx-1 bg-background border rounded">
      <Select value={value} onValueChange={setValue} disabled={saving}>
        <SelectTrigger className="h-7 w-32">
          {field === "status" ? (
            <span className={getStatusColor(value)}>{value}</span>
          ) : (
            <SelectValue />
          )}
        </SelectTrigger>

        <SelectContent>
          {options.map((opt) => (
            <SelectItem key={opt} value={opt}>
              {field === "status" ? (
                <span className={getStatusColor(opt)}>{opt}</span>
              ) : (
                opt
              )}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Save */}
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6"
        onClick={save}
        disabled={saving}
      >
        <Check className="h-4 w-4 text-green-600" />
      </Button>

      {/* Cancel */}
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6"
        onClick={cancel}
        disabled={saving}
      >
        <X className="h-4 w-4 text-muted-foreground" />
      </Button>
    </div>
  );
}