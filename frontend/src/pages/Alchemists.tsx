import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { apiFetch } from "../services/api";
import { useAuth } from "../context/AuthContext";
import Footer from "../components/Footer";

interface User {
  id?: number;
  name: string;
  email: string;
  password?: string;
  specialty: string;
  role: string;
}

export default function AlchemistsManagement() {
  const { token } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [alchemists, setAlchemists] = useState<User[]>([]);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    specialty: "",
    role: "alchemist",
  });
  const [editingId, setEditingId] = useState<number | null>(null);

  // Cargar lista inicial de usuarios
  const loadData = async () => {
    try {
      const res = await apiFetch("/users", "GET", undefined, token!);
      console.log("Usuarios recibidos:", res);
      setUsers(res || []);
    } catch (error) {
      console.error("Error cargando usuarios:", error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtrar solo alquimistas
  useEffect(() => {
    const filteredAlchemists = users.filter(user => user.role === "alchemist");
    setAlchemists(filteredAlchemists);
  }, [users]);

  // Enviar formulario
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingId) {
        const updateData = { 
          name: form.name,
          email: form.email,
          specialty: form.specialty,
          role: form.role
        };

        if (form.password.trim() !== "") {
          Object.assign(updateData, { password: form.password });
        }
        
        await apiFetch(`/users/${editingId}`, "PUT", updateData, token!);
        setEditingId(null);
      } else {
        await apiFetch("/users", "POST", form, token!);
      }

      setForm({ 
        name: "", 
        email: "", 
        password: "", 
        specialty: "", 
        role: "alchemist"
      });
      await loadData();
    } catch (error) {
      console.error("Error guardando usuario:", error);
      alert("Error al guardar el usuario");
    }
  };


  const handleEdit = (user: User) => {
    if (!user.id) return;
    
    setEditingId(user.id);
    setForm({
      name: user.name || "",
      email: user.email || "",
      password: "", 
      specialty: user.specialty || "",
      role: user.role || "alchemist",
    });
  };

  // Eliminar registro
  const handleDelete = async (id: number) => {
    if (confirm("¿Seguro que quieres eliminar este alquimista?")) {
      try {
        await apiFetch(`/users/${id}`, "DELETE", undefined, token!);
        await loadData();
      } catch (error) {
        console.error("Error eliminando usuario:", error);
        alert("Error al eliminar el usuario");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="p-6 max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold mb-4 text-gray-800">
          Gestión de Alquimistas
        </h1>

        {/* Formulario */}
        <form
          onSubmit={handleSubmit}
          className="bg-white p-4 rounded shadow mb-6 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <input
            type="text"
            placeholder="Nombre completo"
            className="border p-2 rounded"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <input
            type="email"
            placeholder="Email"
            className="border p-2 rounded"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            type="password"
            placeholder={editingId ? "Nueva contraseña (dejar vacío para no cambiar)" : "Contraseña"}
            className="border p-2 rounded"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required={!editingId}
          />
          <input
            type="text"
            placeholder="Especialidad"
            className="border p-2 rounded"
            value={form.specialty}
            onChange={(e) => setForm({ ...form, specialty: e.target.value })}
            required
          />
          
          {editingId ? (
            <select
              className="border p-2 rounded"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="alchemist">Alchemist</option>
              <option value="supervisor">Supervisor</option>
            </select>
          ) : (
            <div className="border p-2 rounded bg-gray-100 text-gray-600">
              Rol: Alchemist
            </div>
          )}

          <div className="md:col-span-2">
            <button
              className="bg-blue-600 text-white rounded p-2 hover:bg-blue-700 w-full"
              type="submit"
            >
              {editingId ? "Actualizar Alquimista" : "Crear Alquimista"}
            </button>
          </div>
        </form>

        {/* Tabla de alquimistas */}
        <div className="bg-white rounded shadow overflow-hidden">
          <div className="p-4 border-b">
            <h2 className="text-lg font-semibold">
              Lista de Alquimistas ({alchemists.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-200">
                <tr>
                  <th className="p-3 text-left">ID</th>
                  <th className="p-3 text-left">Nombre</th>
                  <th className="p-3 text-left">Email</th>
                  <th className="p-3 text-left">Especialidad</th>
                  <th className="p-3 text-left">Rol</th>
                  <th className="p-3 text-left">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {alchemists.map((user) => (
                  <tr key={user.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">{user.id || "N/A"}</td>
                    <td className="p-3">{user.name || "Sin nombre"}</td>
                    <td className="p-3">{user.email || "Sin email"}</td>
                    <td className="p-3">{user.specialty || "Sin especialidad"}</td>
                    <td className="p-3">
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                        {user.role || "alchemist"}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(user)}
                          className="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600 text-sm"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => user.id && handleDelete(user.id)}
                          className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 text-sm"
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {alchemists.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-gray-500">
                      No hay alquimistas registrados
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}