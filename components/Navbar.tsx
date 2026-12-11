"use client";
import { useRouter } from "next/navigation";
import { signOut } from "@/lib/auth";

export default function Navbar({ title, email }: { title: string; email: string }) {
  const router = useRouter();
  return (
    <header className="top">
      <h1>{title}</h1>
      <div className="who">
        <span>{email}</span>
        <button
          className="btn ghost"
          onClick={async () => {
            await signOut();
            router.replace("/login");
          }}
        >
          Keluar
        </button>
      </div>
    </header>
  );
}