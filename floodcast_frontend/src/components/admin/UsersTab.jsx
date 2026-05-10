import adminService from "../../services/adminService";

export default function UsersTab({ users = [], setUsers }) {
  const safeUsers = Array.isArray(users) ? users : [];

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      await adminService.deleteUser(id);
      setUsers((prev) => (Array.isArray(prev) ? prev.filter((u) => u._id !== id) : []));
      alert("User deleted successfully");
    } catch (err) {
      alert(`Failed to delete user: ${err.response?.data?.msg || err.message}`);
    }
  };

  return (
    <div className="p-2 md:p-4">

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-semibold tracking-tight text-gray-800">
          Manage Users
        </h2>

        <span className="text-sm px-3 py-1 bg-gray-100 rounded-full shadow-sm text-gray-600">
          Total: {safeUsers.length}
        </span>
      </div>

      {/* MAIN CARD */}
      <div className="bg-white/90 backdrop-blur-xl shadow-xl rounded-2xl border border-gray-200 overflow-hidden transition-all">

        {safeUsers.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-gray-300 text-7xl mb-4">👤</div>
            <p className="text-gray-500 text-lg font-medium">No users found</p>
            <p className="text-gray-400 text-sm mt-1">
              Users will appear once they register
            </p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50/80 backdrop-blur-lg">
              <tr>
                {["Name", "CNIC", "Phone", "Actions"].map((h) => (
                  <th
                    key={h}
                    className="px-6 py-4 text-left text-sm font-semibold text-gray-700"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {safeUsers.map((user) => (
                <tr
                  key={user._id}
                  className="hover:bg-gray-50 transition-all duration-200"
                >
                  {/* NAME */}
                  <td className="px-6 py-4">
                    <p className="font-medium text-gray-900">{user.name || "Unnamed User"}</p>
                    {user.username && (
                      <p className="text-xs text-gray-500 mt-0.5">@{user.username}</p>
                    )}
                  </td>

                  {/* CNIC */}
                  <td className="px-6 py-4">
                    <p className="font-mono text-gray-700">{user.cnic || "N/A"}</p>
                  </td>

                  {/* PHONE */}
                  <td className="px-6 py-4">
                    <p className="text-gray-700">{user.phone || "N/A"}</p>
                    {user.email && (
                      <p className="text-xs text-gray-500">{user.email}</p>
                    )}
                  </td>

                  {/* ACTIONS */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">

                      {/* VIEW BUTTON */}
                      <button
                        onClick={() =>
                          alert(
                            `User Details:\n\nName: ${user.name || "N/A"}\nCNIC: ${
                              user.cnic || "N/A"
                            }\nPhone: ${user.phone || "N/A"}`
                          )
                        }
                        className="px-4 py-1.5 text-sm rounded-full bg-gray-100 hover:bg-gray-200 
                        text-gray-700 shadow-sm transition-all"
                      >
                        View
                      </button>

                      {/* DELETE BUTTON */}
                      <button
                        onClick={() => handleDelete(user._id)}
                        className="px-4 py-1.5 text-sm rounded-full bg-red-50 hover:bg-red-100 
                        text-red-600 shadow-sm transition-all"
                      >
                        Delete
                      </button>

                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

      </div>

      {/* STATS */}
     
    </div>
  );
}
