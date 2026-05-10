export default function AdminHeader({ admin, logout }) {
  return (
    <div className="bg-gradient-to-r from-[#0f172a] to-[#1e293b] text-white p-6 shadow-xl">
      <div className="max-w-7xl mx-auto flex justify-between items-center">

        {/* LEFT */}
        <div>
          <h1 className="text-3xl font-bold tracking-wide">Admin Dashboard</h1>
          <p className="text-gray-300 text-sm mt-1">
            Welcome, <span className="font-semibold">{admin?.username}</span>
          </p>
        </div>

        {/* RIGHT */}
        
      </div>
    </div>
  );
}
