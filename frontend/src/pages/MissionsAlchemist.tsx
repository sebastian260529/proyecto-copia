import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import TableList from "../components/TableList";
import { apiFetch } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Mission } from "../types/models";
import Footer from "../components/Footer";

export default function AlchemistMissions() {
  const { token, user } = useAuth();
  const [missions, setMissions] = useState<Mission[]>([]);

  const loadData = async () => {
    if (!user) return;

    // Obtener todas las misiones
    const allMissions = await apiFetch("/missions", "GET", undefined, token!);

    // Filtrar las misiones del alquimista
    const filtered = (allMissions || []).filter(
      (m: Mission) => m.assigned_to === user.id
    );

    setMissions(filtered);
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="p-6 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-4 text-gray-800">Misiones Asignadas</h1>

        <p className="text-gray-700 mb-4">
          Estas son las misiones que te han asignado los supervisores.
        </p>

        <TableList
          columns={[
            "id",
            "title",
            "description",
            "difficulty",
            "status",
            "assigned_to",
          ]}
          data={missions}
          onEdit={(id) => console.log(`Edit mission with id: ${id}`)} 
          onDelete={(id) => console.log(`Delete mission with id: ${id}`)} 
        />
      </div>
      <Footer />
    </div>
  );
}
