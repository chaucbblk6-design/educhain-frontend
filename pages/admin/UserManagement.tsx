import React, { useState, useEffect } from "react";
import {
  Search,
  UserPlus,
  Edit,
  Trash2,
  X,
  Check,
  AlertTriangle,
} from "lucide-react";

interface Student {
  _id?: string;
  fullName: string;
  studentId: string;
  className: string;
  email: string;
  role: string;
}

const API_URL = "https://educhain-backend-production.up.railway.app/api/students";

const UserManagement: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [formData, setFormData] = useState<Student>({
    fullName: "",
    studentId: "",
    className: "",
    email: "",
    role: "Sinh viên",
  });

  // ✅ Load danh sách sinh viên
  const fetchStudents = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
  
      // ✅ Map lại dữ liệu để frontend luôn dùng fullName
      const mapped = data.map((s: any) => ({
        ...s,
        fullName: s.fullName || s.name || "", // ánh xạ name -> fullName
      }));
  
      setStudents(mapped);
    } catch (err) {
      console.error("Lỗi khi tải sinh viên:", err);
    }
  };
  

  useEffect(() => {
    fetchStudents();
  }, []);

  // ✅ Mở modal (sửa hoặc thêm)
  const handleOpenModal = (student?: Student) => {
    if (student) {
      setEditingStudent(student);
      setFormData(student);
    } else {
      setEditingStudent(null);
      setFormData({
        fullName: "",
        studentId: "",
        className: "",
        email: "",
        role: "Sinh viên",
      });
    }
    setIsModalOpen(true);
  };

  // ✅ Thêm hoặc cập nhật sinh viên
  const handleSave = async () => {
    try {
      const method = editingStudent ? "PUT" : "POST";
      const url = editingStudent ? `${API_URL}/${editingStudent._id}` : API_URL;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error("Không thể lưu sinh viên");

      await fetchStudents();
      setIsModalOpen(false);
      alert(editingStudent ? "Cập nhật thành công!" : "Thêm thành công!");
    } catch (err) {
      console.error(err);
      alert("Không thể lưu sinh viên!");
    }
  };

  // ✅ Xoá sinh viên
  const handleDelete = async (id?: string) => {
    if (!id || !window.confirm("Bạn có chắc muốn xoá sinh viên này?")) return;
    try {
      await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      await fetchStudents();
      alert("Đã xoá sinh viên!");
    } catch (err) {
      console.error("Lỗi xoá:", err);
      alert("Không thể xoá sinh viên!");
    }
  };

  return (
    <div className="p-8 space-y-8">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Quản lý người dùng</h1>
        <button
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700"
        >
          <UserPlus className="w-5 h-5" /> Thêm người dùng
        </button>
      </header>

      {/* 🔍 Tìm kiếm */}
      <div className="relative">
        <Search className="absolute left-3 top-3 text-gray-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Tìm kiếm sinh viên..."
          className="w-full pl-10 pr-4 py-3 border rounded-xl"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* 📋 Danh sách sinh viên */}
      <div className="overflow-x-auto bg-white shadow rounded-xl">
        <table className="w-full border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 text-left">Họ tên</th>
              <th className="p-4 text-left">MSSV</th>
              <th className="p-4 text-left">Lớp</th>
              <th className="p-4 text-left">Email</th>
              <th className="p-4 text-left">Chức vụ</th>
              <th className="p-4 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {students
              .filter((s) =>
                s.fullName.toLowerCase().includes(searchTerm.toLowerCase())
              )
              .map((s) => (
                <tr key={s._id} className="border-b hover:bg-gray-50">
                  <td className="p-4">{s.fullName}</td>
                  <td className="p-4">{s.studentId}</td>
                  <td className="p-4">{s.className}</td>
                  <td className="p-4">{s.email}</td>
                  <td className="p-4">{s.role}</td>
                  <td className="p-4 text-right flex justify-end gap-2">
                    <button
                      onClick={() => handleOpenModal(s)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(s._id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* ✏️ Modal thêm/sửa */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">
                {editingStudent ? "Sửa người dùng" : "Thêm người dùng mới"}
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X />
              </button>
            </div>

            <div className="space-y-3">
              <input
                type="text"
                placeholder="Họ tên"
                className="w-full border px-4 py-2 rounded-lg"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="MSSV"
                className="w-full border px-4 py-2 rounded-lg"
                value={formData.studentId}
                onChange={(e) =>
                  setFormData({ ...formData, studentId: e.target.value })
                }
              />
              <input
                type="text"
                placeholder="Lớp"
                className="w-full border px-4 py-2 rounded-lg"
                value={formData.className}
                onChange={(e) =>
                  setFormData({ ...formData, className: e.target.value })
                }
              />
              <input
                type="email"
                placeholder="Email"
                className="w-full border px-4 py-2 rounded-lg"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
              />
              <select
                className="w-full border px-4 py-2 rounded-lg"
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
              >
                <option value="Sinh viên">Sinh viên</option>
                <option value="Giảng viên">Giảng viên</option>
                <option value="Quản trị">Quản trị</option>
              </select>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setIsModalOpen(false)}
                className="flex-1 py-2 border rounded-lg"
              >
                Hủy
              </button>
              <button
                onClick={handleSave}
                className="flex-1 py-2 bg-blue-600 text-white rounded-lg"
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
  {students.length === 0 ? (
    <tr>
      <td colSpan={6} className="p-4 text-center text-gray-400">
        Chưa có sinh viên nào.
      </td>
    </tr>
  ) : (
    students
      .filter((s) =>
        (s.fullName || "").toLowerCase().includes(searchTerm.toLowerCase())
      )
      .map((s) => (
        <tr key={s._id} className="border-b hover:bg-gray-50">
          <td className="p-4">{s.fullName}</td>
          <td className="p-4">{s.studentId}</td>
          <td className="p-4">{s.className}</td>
          <td className="p-4">{s.email}</td>
          <td className="p-4">{s.role}</td>
          <td className="p-4 text-right flex justify-end gap-2">
            ...
          </td>
        </tr>
      ))
  )}
  
};

export default UserManagement;
