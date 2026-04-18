// components/admin/Footer.tsx
export default function Footer() {
  return (
    <footer className="admin-footer h-14 border-t bg-white flex items-center justify-center text-sm text-gray-500">
      © {new Date().getFullYear()} Plant Admin Panel
    </footer>
  );
}