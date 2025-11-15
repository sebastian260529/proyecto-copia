// Para el formulario de creación/edición
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { apiFetch } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { User } from "../types/models";
import Footer from "../components/Footer";

export default function MissionsManagement() {
  const { token } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    difficulty: "medium",
    status: "pending",
    assigned_to: [] as string[], // Array de emails
  });

  // Cargar usuarios
  useEffect(() => {
    const loadUsers = async () => {
      const allUsers = await apiFetch("/users", "GET", undefined, token!);
      setUsers(allUsers || []);
    };
    loadUsers();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Convertir emails a IDs para el backend
    const assignedUserIds = form.assigned_to.map(email => {
      const user = users.find(u => u.email === email);
      return user?.id;
    }).filter(id => id !== undefined); // Filtrar undefined

    const missionData = {
      ...form,
      assigned_to: assignedUserIds // Enviar array de IDs al backend
    };

    await apiFetch("/missions", "POST", missionData, token!);
    // Reset form o redireccionar
  };

  const handleEmailSelect = (email: string) => {
    setForm(prev => ({
      ...prev,
      assigned_to: prev.assigned_to.includes(email)
        ? prev.assigned_to.filter(e => e !== email) // Quitar si ya está
        : [...prev.assigned_to, email] // Agregar si no está
    }));
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="p-6 max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">Crear Misión</h1>
        
        <form onSubmit={handleSubmit} className="bg-white p-4 rounded shadow space-y-3">
          <input
            type="text"
            placeholder="Título"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="border p-2 rounded w-full"
            required
          />
          
          <textarea
            placeholder="Descripción"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="border p-2 rounded w-full"
            required
          />

          {/* Select múltiple de emails */}
          <div>
            <label className="block mb-2 font-medium">Asignar a:</label>
            <div className="border rounded p-2 max-h-40 overflow-y-auto">
              {users
                .filter(u => u.role === "alchemist")
                .map(user => (
                  <label key={user.id} className="flex items-center space-x-2 p-1">
                    <input
                      type="checkbox"
                      checked={form.assigned_to.includes(user.email)}
                      onChange={() => handleEmailSelect(user.email)}
                    />
                    <span>{user.email} - {user.name}</span>
                  </label>
                ))}
            </div>
            <div className="mt-2 text-sm text-gray-600">
              Seleccionados: {form.assigned_to.join(", ") || "Ninguno"}
            </div>
          </div>

          <button type="submit" className="bg-blue-600 text-white p-2 rounded w-full">
            Crear Misión
          </button>
        </form>
      </div>
      <Footer />
    </div>
  );
}