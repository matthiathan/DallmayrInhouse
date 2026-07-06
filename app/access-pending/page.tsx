'use client';

export default function AccessPending() {
  return (
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <div className="rounded bg-white p-8 text-center shadow">
        <h1 className="text-2xl font-bold">Access Pending</h1>
        <p className="mt-2">Your account is awaiting approval by an administrator.</p>
      </div>
    </div>
  );
}
