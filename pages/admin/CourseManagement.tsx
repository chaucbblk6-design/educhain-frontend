import React, { useEffect, useState } from "react";
import { Search, PlusCircle, Edit, Trash2, X } from "lucide-react";

interface Course {
  _id?: string;
  name: string;
  code: string;
  credits: number;
  lecturer: string;
}

const API_URL = "https://educhain-backend-production.up.railway.app/api/courses";


const CourseManagement: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<Course | null>(null);
  const [form, setForm] = useState<Course>({ name: "", code: "", credits: 0, lecturer: "" });

  const fetchCourses = async () => {
    const res = await fetch(API_URL);
    const data = await res.json();
    setCourses(data);
  };

  useEffect(() => {
    const fetchCourses = async () => {
      const res = await fetch(API_URL);
      const data = await res.json();
      console.log("📦 Dữ liệu từ API:", data); // <--- thêm dòng này
      setCourses(data);
    };
    fetchCourses();
  }, []);
  

  const handleSave = async () => {
    const method = editing ? "PUT" : "POST";
    const url = editing ? `${API_URL}/${editing._id}` : API_URL;
    await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    fetchCourses();
    setIsModalOpen(false);
  };

  const handleDelete = async (id?: string) => {
    if (!id || !confirm("Xóa môn học này?")) return;
    await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    fetchCourses();
  };

  return (
    <div className="p-8 space-y-8">
      <header className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Quản lý môn học</h1>
        <button
          onClick={() => { setEditing(null); setForm({ name: "", code: "", credits: 0, lecturer: "" }); setIsModalOpen(true); }}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-3 rounded-xl hover:bg-blue-700"
        >
          <PlusCircle className="w-5 h-5" /> Thêm môn học
        </button>
      </header>

      <div className="relative">
        <Search className="absolute left-3 top-3 text-gray-400" />
        <input
          type="text"
          placeholder="Tìm môn học..."
          className="pl-10 pr-4 py-3 border rounded-xl w-full"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="overflow-x-auto bg-white shadow rounded-xl">
        <table className="w-full border-collapse">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-4 text-left">Mã môn</th>
              <th className="p-4 text-left">Tên môn học</th>
              <th className="p-4 text-left">Số tín chỉ</th>
              <th className="p-4 text-left">Giảng viên</th>
              <th className="p-4 text-right">Hành động</th>
            </tr>
          </thead>
          <tbody>
            {courses
              .filter((c) => c.name.toLowerCase().includes(search.toLowerCase()))
              .map((c) => (
                <tr key={c._id} className="border-b hover:bg-gray-50">
                  <td className="p-4">{c.code}</td>
                  <td className="p-4">{c.name}</td>
                  <td className="p-4">{c.credits}</td>
                  <td className="p-4">{c.lecturer}</td>
                  <td className="p-4 text-right">
                    <button onClick={() => { setEditing(c); setForm(c); setIsModalOpen(true); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(c._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-xl shadow-xl w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{editing ? "Sửa môn học" : "Thêm môn học"}</h2>
            <div className="space-y-3">
              <input placeholder="Mã môn" className="w-full border px-4 py-2 rounded-lg"
                value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} />
              <input placeholder="Tên môn học" className="w-full border px-4 py-2 rounded-lg"
                value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input type="number" placeholder="Số tín chỉ" className="w-full border px-4 py-2 rounded-lg"
                value={form.credits} onChange={(e) => setForm({ ...form, credits: +e.target.value })} />
              <input placeholder="Giảng viên" className="w-full border px-4 py-2 rounded-lg"
                value={form.lecturer} onChange={(e) => setForm({ ...form, lecturer: e.target.value })} />
            </div>
            <div className="mt-6 flex gap-3">
              <button onClick={() => setIsModalOpen(false)} className="flex-1 py-2 border rounded-lg">Hủy</button>
              <button onClick={handleSave} className="flex-1 py-2 bg-blue-600 text-white rounded-lg">Lưu</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseManagement;
