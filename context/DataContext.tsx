
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Course, Grade, Announcement } from '../types';

// Giả sử đây là địa chỉ Backend của bạn sau khi cài đặt Node.js + MongoDB
const API_BASE_URL = 'http://localhost:5000/api';

interface DataContextType {
  users: User[];
  courses: Course[];
  grades: Grade[];
  announcements: Announcement[];
  loading: boolean;
  // Các hàm này giờ đây sẽ gọi API thay vì chỉ set state
  addUser: (user: Partial<User>) => Promise<void>;
  updateUser: (user: User) => Promise<void>;
  deleteUser: (id: string) => Promise<void>;
  addCourse: (course: Partial<Course>) => Promise<void>;
  updateCourse: (course: Course) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;
  updateGrade: (grade: Partial<Grade>) => Promise<void>;
  refreshData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  // Hàm tải dữ liệu từ MongoDB thông qua Backend
  const refreshData = async () => {
    setLoading(true);
    try {
      // Trong thực tế, bạn sẽ bỏ comment các dòng này khi có backend:
      /*
      const [usersRes, coursesRes, gradesRes, annRes] = await Promise.all([
        fetch(`${API_BASE_URL}/users`),
        fetch(`${API_BASE_URL}/courses`),
        fetch(`${API_BASE_URL}/grades`),
        fetch(`${API_BASE_URL}/announcements`)
      ]);
      
      setUsers(await usersRes.json());
      setCourses(await coursesRes.json());
      setGrades(await gradesRes.json());
      setAnnouncements(await annRes.json());
      */
      
      // Tạm thời vẫn lấy từ LocalStorage để app không bị trắng trang 
      // cho đến khi bạn chạy server Node.js của mình
      const savedUsers = localStorage.getItem('edu_db_users');
      if (savedUsers) setUsers(JSON.parse(savedUsers));
    } catch (error) {
      console.error('Lỗi khi lấy dữ liệu từ MongoDB:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const addUser = async (userData: Partial<User>) => {
    try {
      /*
      const response = await fetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
      });
      if (response.ok) refreshData();
      */
      
      // Logic tạm thời cho LocalStorage
      const newUser = { ...userData, id: `u${Date.now()}` } as User;
      const updated = [newUser, ...users];
      setUsers(updated);
      localStorage.setItem('edu_db_users', JSON.stringify(updated));
    } catch (error) {
      console.error('Lỗi thêm user:', error);
    }
  };

  const updateUser = async (user: User) => {
    try {
      /*
      await fetch(`${API_BASE_URL}/users/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(user)
      });
      refreshData();
      */
      const updated = users.map(u => u.id === user.id ? user : u);
      setUsers(updated);
      localStorage.setItem('edu_db_users', JSON.stringify(updated));
    } catch (error) {
      console.error('Lỗi cập nhật user:', error);
    }
  };

  const deleteUser = async (id: string) => {
    try {
      /*
      await fetch(`${API_BASE_URL}/users/${id}`, { method: 'DELETE' });
      refreshData();
      */
      const updated = users.filter(u => u.id !== id);
      setUsers(updated);
      localStorage.setItem('edu_db_users', JSON.stringify(updated));
    } catch (error) {
      console.error('Lỗi xóa user:', error);
    }
  };

  // Các hàm Courses và Grades thực hiện tương tự bằng cách gọi fetch(...)
  const addCourse = async (course: Partial<Course>) => {
    const updated = [{ ...course, id: `c${Date.now()}` } as Course, ...courses];
    setCourses(updated);
    localStorage.setItem('edu_db_courses', JSON.stringify(updated));
  };

  const updateCourse = async (course: Course) => {
    const updated = courses.map(c => c.id === course.id ? course : c);
    setCourses(updated);
    localStorage.setItem('edu_db_courses', JSON.stringify(updated));
  };

  const deleteCourse = async (id: string) => {
    const updated = courses.filter(c => c.id !== id);
    setCourses(updated);
    localStorage.setItem('edu_db_courses', JSON.stringify(updated));
  };

  const updateGrade = async (grade: Partial<Grade>) => {
    const exists = grades.find(g => g.studentId === grade.studentId && g.courseId === grade.courseId);
    let updated;
    if (exists) {
      updated = grades.map(g => (g.studentId === grade.studentId && g.courseId === grade.courseId) ? { ...g, ...grade } : g);
    } else {
      updated = [...grades, { ...grade, id: `g${Date.now()}` } as Grade];
    }
    setGrades(updated);
    localStorage.setItem('edu_db_grades', JSON.stringify(updated));
  };

  return (
    <DataContext.Provider value={{ 
      users, courses, grades, announcements, loading,
      addUser, updateUser, deleteUser,
      addCourse, updateCourse, deleteCourse,
      updateGrade, refreshData
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error('useData phải được dùng trong DataProvider');
  return context;
};
