
import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API = "https://student-management-rest-api-h4iy.onrender.com/api/students";

function App() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    course: "",
    phone: "",
  });

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const response = await axios.get(API);
      setStudents(response.data);
    } catch (error) {
      alert("Unable to load students.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim() ||
        !form.course.trim() || !form.phone.trim()) {
      alert("Please fill in all fields.");
      return;
    }

    try {
      if (editingId !== null) {
        await axios.put(`${API}/${editingId}`, form);
        setEditingId(null);
        alert("Student updated successfully!");
      } else {
        await axios.post(`${API}/register`, form);
        alert("Student registered successfully!");
      }

      setForm({ name: "", email: "", course: "", phone: "" });
      setSearch("");
      fetchStudents();
    } catch (error) {
      alert(error.response?.data?.message || error.message);
    }
  };

  const handleEdit = (student) => {
    setForm({
      name: student.name,
      email: student.email,
      course: student.course,
      phone: student.phone,
    });
    setEditingId(student.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this student?")) return;

    try {
      await axios.delete(`${API}/${id}`);
      alert("Student deleted successfully!");
      setSearch("");
      fetchStudents();
    } catch (error) {
      alert(error.response?.data?.message || error.message);
    }
  };

  const handleSearch = async (value) => {
    setSearch(value);

    if (!value.trim()) {
      fetchStudents();
      return;
    }

    try {
      setLoading(true);

      const response = await axios.get(`${API}/search`, {
        params: { q: value.trim() },
      });

      setStudents(response.data);
    } catch (error) {
      alert(error.response?.data?.message || "Search failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>Student Management System</h1>
        <p>Full Stack Student Management Application</p>
      </header>

      <main className="container">
        <section className="form-section">
          <h2>{editingId !== null ? "Update Student" : "Register Student"}</h2>

          <form onSubmit={handleSubmit}>
            <input name="name" placeholder="Student Name"
              value={form.name} onChange={handleChange} required />

            <input name="email" type="email" placeholder="Email Address"
              value={form.email} onChange={handleChange} required />

            <input name="course" placeholder="Course"
              value={form.course} onChange={handleChange} required />

            <input name="phone" placeholder="10 Digit Phone Number"
              value={form.phone} onChange={handleChange}
              maxLength="10" required />

            <button type="submit">
              {editingId !== null ? "Update Student" : "Register Student"}
            </button>

            {editingId !== null && (
              <button type="button" onClick={() => {
                setEditingId(null);
                setForm({ name: "", email: "", course: "", phone: "" });
              }}>
                Cancel
              </button>
            )}
          </form>
        </section>

        <section className="list-section">
          <h2>Student Records</h2>

          <input
            type="text"
            placeholder="Search by name, email or course..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />

          {loading ? (
            <p>Loading...</p>
          ) : students.length === 0 ? (
            <p>No students found.</p>
          ) : (
            <div className="student-list">
              {students.map((student) => (
                <div className="student-card" key={student.id}>
                  <h3>{student.name}</h3>
                  <p>Email: {student.email}</p>
                  <p>Course: {student.course}</p>
                  <p>Phone: {student.phone}</p>
                  <button onClick={() => handleEdit(student)}>Edit</button>
                  <button onClick={() => handleDelete(student.id)}>Delete</button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
