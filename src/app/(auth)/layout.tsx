// src/app/(auth)/layout.tsx

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-gray-50">
      {/* Brand logo উপরে */}
      <div className="flex justify-center pt-8">
        <a href="/" className="text-2xl font-bold text-blue-600 tracking-tight">
          Shop<span className="text-gray-900">Next</span>
        </a>
      </div>
      {children}
    </main>
  );
}
